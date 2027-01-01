// URL state for deliberate interactions. No pointer tracking or arbitrary event replay.
function createUIState(board, component) {
  const doc = board.contentDocument;
  const catalog = new Map(component._route.chats.map(chat => [chat.sig + chat.name, chat]));
  const sections = component._route.sections;
  const agents = component._route.agents.map(a => a.n);
  const getId = chat => chat.sig + chat.name;
  const account = "@fatmah.alqaisi";
  const ids = text => [...new Set((text || "").split(",").filter(id => catalog.has(id)))];
  const setList = (q,name,keys) => { if (keys.length) q.set(name,keys.join(",")); };
  const num = (text,max) => /^\d+$/.test(text) && +text <= max ? +text : null;
  const pinFields = ["x","y","fx","fy","fw","fh"];
  const openDialog = () => doc.querySelector("dialog.chat-actions[open]");
  const fields = () => Array.from(doc.querySelectorAll("[data-ui^=field-]")).filter(el => el.type !== "file" && el.getClientRects().length);
  const columns = ["asap","sooner","later"];
  // Reference built-in tasks by their original slot even after moving them.
  function taskLayout(tasks) {
    return columns.map(col => tasks[col].filter(t => t.routeIndex != null)
      .map(t => String(t.routeIndex) + t.s + (t.draft ? "d" : "")).join(".")).join("~");
  }
  function readLayout(r,prev,context,value) {
    const seed = r.seedTasks(context);
    const current = prev.tbd?.[context] || seed;
    const tasks = Object.values(current).flat().filter(t => t.routeIndex != null);
    if (!value) value = taskLayout(seed);
    const groups = value.split("~");
    if (groups.length !== 3) return current;
    const used = new Set(), result = {};
    for (const [i,col] of columns.entries()) {
      const entries = groups[i] ? groups[i].split(".") : [];
      result[col] = [];
      for (const code of entries) {
        if (!/^[0-5][0-5]d?$/.test(code) || used.has(code[0])) return current;
        used.add(code[0]);
        const task = tasks.find(t => t.routeIndex === +code[0]);
        if (!task) return current;
        result[col].push({...task,s:+code[1],draft:code.endsWith("d")});
      }
      result[col].push(...current[col].filter(t=>t.routeIndex == null));
    }
    return used.size === 6 ? result : current;
  }
  let restoring;
  function write(s,r,q) {
    const side = s.sidebar || {};
    if (side.pins && (side.pins.length || s.workspace !== "my")) q.set("pins",side.pins.map(pin => {
      const section = sections.find(n => n.id === pin.pinSection);
      return (section && section.id !== "inbox" ? section.ab + ":" : "") + getId(pin);
    }).join(","));
    setList(q,"muted",side.muted || []);
    setList(q,"archived",side.archived || []);
    for (const [name,keys] of Object.entries(side.order || {})) setList(q,"order."+name,keys);
    const dialog = openDialog();
    if (dialog) q.set(dialog.classList.contains("confirm") ? "confirm-archive" : "menu",dialog.dataset.menu);
    if (s.who) q.set("identity",s.who);
    if (s.agentEv) setList(q,"seen",agents.filter(k => k==="n204" && !s.agentEv[k]));
    for (const k of agents) {
      const face = r.faces.indexOf(s.an?.[k]?.kao);
      if (face !== -1) q.set("avatar."+k,face);
    }
    if (s.lb === "q" && s.qAt === 3) {
      if (agents.includes(s.pingAgent)) q.set("ping",s.pingAgent);
      if (s.pingOpen) q.set("picker","agents");
    }
    if (s.lb === "q" && s.qSel != null) q.set("choice",s.qSel);
    if (s.lb === "q" && s.noteAsk != null) q.set("confirm-note",s.noteAsk);
    if (s.lb === "c" && s.cmtAsk != null) q.set("confirm-comment",s.cmtAsk);
    if (s.lb === "c" && s.cmtPin) {
      q.set("marker",pinFields.map(k=>s.cmtPin[k]).join(","));
      if (s.cmtPin.day) q.set("day",s.cmtPin.day);
    }
    if (s.nav === "boards" && s.tbd?.[r.context]) {
      const layout = taskLayout(s.tbd[r.context]);
      if (layout !== taskLayout(r.seedTasks(r.context))) q.set("tasks",layout);
    }
    if (s.nav === "boards" && s.tbdEdit?.startsWith(r.context+"|")) q.set("edit",s.tbdEdit.split("|").slice(-2).join("-"));
    if (s.cmd && component._cmdEl) {
      const index = fields().indexOf(component._cmdEl);
      if (index >= 0) {
        q.set("commands",index);
        q.set("option",component._cmdSel || 0);
      }
    }
  }

  function read(s,q,context,prev) {
    const r = component._route;
    const archived = ids(q.get("archived")).filter(k=>k!==account);
    const side = {archived,muted:ids(q.get("muted")).filter(k=>k!==account),order:{}};
    if (q.has("pins")) {
      // Unprefixed entries are original inbox pins.
      const pins = new Map();
      for (const entry of q.get("pins").split(",")) {
        const section = sections.find(n => entry.startsWith(n.ab + ":"));
        const key = section ? entry.slice(section.ab.length + 1) : entry;
        if (!catalog.has(key) || archived.includes(key)) continue;
        const pinSection = section?.id || "inbox";
        pins.set(pinSection + "/" + key, {...catalog.get(key), pinSection});
      }
      side.pins = [...pins.values()].sort((a,b) => Number(getId(b)===account) - Number(getId(a)===account));
    }
    for (const [name,val] of q) {
      if (!name.startsWith("order.")) continue;
      const group = name.slice(6);
      if (["projs","threads","agents","sapps","dms"].includes(group) || catalog.has(group)) side.order[group]=ids(val);
    }
    s.sidebar = side;
    s.who = agents.includes(q.get("identity")) ? q.get("identity") : null;
    s.agentEv = q.get("seen")==="n204" ? {} : {n204:2};
    s.an = {...prev.an};
    for (const k of agents) {
      const i = num(q.get("avatar."+k),r.faces.length-1);
      if (s.an[k] || i != null) {
        s.an[k] = {...s.an[k]};
        if (i == null) delete s.an[k].kao;
        else s.an[k].kao = r.faces[i];
      }
    }
    s.pingAgent = agents.includes(q.get("ping")) ? q.get("ping") : null;
    s.pingOpen = s.lb==="q" && s.qAt===3 && q.get("picker")==="agents";
    s.qSel = num(q.get("choice"),2);
    s.noteAsk = num(q.get("confirm-note"),999);
    s.cmtAsk = num(q.get("confirm-comment"),999);
    s.cmtPin = null;
    if (s.lb==="c" && q.has("marker")) {
      const values = q.get("marker").split(",").map(Number);
      if (values.length===6 && values.every(v=>Number.isInteger(v) && Math.abs(v)<50000)) {
        s.cmtPin=Object.fromEntries(pinFields.map((k,i)=>[k,values[i]]));
        if (/^[0-9]{2}-[A-Z][a-z]{2}-[0-9]{4}$/.test(q.get("day"))) s.cmtPin.day=q.get("day");
      }
    }
    if (s.nav === "boards") {
      s.tbd = {...prev.tbd,[context]:readLayout(r,prev,context,q.get("tasks"))};
    }
    s.cmd = null;
    restoring = {q,context};
  }

  function finish(c) {
    if (!restoring) return false;
    const {q,context} = restoring;
    restoring = null;
    const menu = q.get("confirm-archive") || q.get("menu");
    if (menu) {
      const row = c._route.rows.find(r => r.actionId===menu);
      const anchor = Array.from(doc.querySelectorAll("[data-action-id]")).find(b => b.dataset.actionId===menu);
      if (row && anchor && anchor.getClientRects().length) {
        anchor.scrollIntoView({block:"nearest"});
        row.showActions(anchor,q.has("confirm-archive"));
      }
    }
    const patch = {};
    const edit = /^(asap|sooner|later)-(\d+)$/.exec(q.get("edit"));
    if (edit && c.state.nav==="boards") {
      const item = c._route.tasks.find(col=>col.name===edit[1])?.items[+edit[2]];
      if (item) {
        patch.tbdEdit = context+"|"+edit[1]+"|"+edit[2];
        patch.tbdText = c.state.tbdText || item.text;
      }
    }
    const index = num(q.get("commands"),999);
    if (index !== null) {
      const field = fields()[index];
      if (field && c._commandPosition) {
        c._cmdEl = field;
        field.focus({preventScroll:true});
        patch.cmd = {v:field.value.startsWith("/") ? field.value : "/",sel:num(q.get("option"),999)||0,...c._commandPosition(field)};
      }
    }
    if (Object.keys(patch).length) { c.setState(patch); return true; }
    return false;
  }
  return {write,read,finish,catalog,close() {
    const dialog = openDialog();
    if (dialog) { dialog.restoring=true; dialog.close(); }
  }};
}
