// The outer page owns history. Only encode navigation, never message or draft text.
(() => {
  const board = document.getElementById("board");
  const themes = ["GlassDark", "Glass", "MainDark", "Main"];
  const sections = ["inbox", "calendar", "board", "apps", "files"];
  const groups = {favs:"pins", projs:"projects", threads:"threads", agents:"agents", dms:"dms", sapps:"sapps"};
  const panels = {q:"notes", c:"comments", m:"account"};
  const kinds = {"#":"threads", "$":"projects", "@":"dms", "::":"sapps"};
  const kind = chat => kinds[chat.sig] || "agents";
  const key = chat => chat.sig + chat.name;
  const lookup = (dict, name) => Object.keys(dict).find(k => dict[k] === name);
  const storageKey = "sapiens4-prototype-theme";
  let saved, active, component, pending, ui;
  try { saved = localStorage.getItem(storageKey); } catch {}
  let override;
  function prefer(id) {
    saved = id;
    try { localStorage.setItem(storageKey,id); } catch {}
  }
  function theme() {
    const [route,params] = location.hash.slice(1).split("?");
    const requested = new URLSearchParams(params).get("theme");
    const legacy = route.split("/")[0];
    override = themes.includes(requested) ? requested : null;
    if (!override && themes.includes(legacy)) prefer(legacy);
    return override || (themes.includes(saved) ? saved : themes[0]);
  }
  const decode = value => { try { return decodeURIComponent(value); } catch { return ""; } };
  const dateOK = value => /^\d{4}-\d\d-\d\d$/.test(value) && Number.isFinite(Date.parse(value));
  const calKey = v => ["day","week"].includes(v) ? "tg" : v;
  const csv = (q, k) => (q.get(k) || "").split(",").filter(Boolean);
  const addList = (q,k,list) => { if (list.length) q.set(k,list.join(",")); };

  function address(c, id = override) {
    const s = c.state || {}, r = c._route;
    const nav = s.nav === "boards" ? "board" : s.nav || "inbox";
    const group = s.view && groups[s.view.sec];
    const path = [nav, group || "all"];
    const q = new URLSearchParams();
    if (!group || s.peek === false) {
      if (kind(r.chat) !== group) path.push(kind(r.chat));
      const agent = kind(r.chat) === "agents" && r.agentProfiles.find(a => "agent_"+a.n === r.chat.name);
      path.push(agent?.name || r.chat.name);
    }
    const groupLabel = name => name === "dms" ? (s.workspace === "my" ? "contacts" : "members") : name === "sapps" ? "bots" : name;
    path[1] = groupLabel(path[1]);
    if (path.length === 4) path[2] = groupLabel(path[2]);
    if (s.workspace === "my") q.set("workspace","my");
    else if (s.mySeen) q.set("seenWorkspace","my");
    if (s.workspaceOpen) q.set("switcher","open");
    if (s.collapsed) q.set("sidebar","compact");
    addList(q,"hidden",Object.keys(s.sec || {}).filter(k => s.sec[k]));
    addList(q,"full",s.fullGroups || []);
    for (const [name,closed] of Object.entries(r.fold)) {
      const normal = !group;
      if (closed !== normal) q.append(closed ? "fold" : "expand",name);
    }
    if (nav === "calendar") {
      const view = s.calView || "month";
      path.push("date",view,r.date);
      const offset = s.calRng?.[calKey(view)]?.idx;
      if (offset) q.set("offset",offset);
      if (s.calSel) { q.set("await",s.calSel); q.set("base",r.calendarBase); }
      if (s.calNew) q.set("slot",s.calNew.key);
    }
    if (nav === "files" || nav === "apps") path.push("browse",r.files.tab,...r.files.path);
    if (nav === "board" && s.tbdMenu?.startsWith(r.context+"|")) q.set("status",s.tbdMenu.split("|").slice(-2).join("-"));
    if (s.prof) path.push("profile");
    if (s.settings) path.push(s.settings === "chat" ? "chat-settings" : "settings");
    if (s.ov) {
      path.push("open",s.ov.kind,s.ov.routeId);
      if (s.ovChat === false) q.set("discussion","closed");
    }
    if (s.lb) {
      path.push(panels[s.lb]);
      if (s.lb === "m" && s.meAn) path.push("agents");
      if (s.lb === "q" && s.qAt) q.set("question",s.qAt+1);
    }
    if (s.headerPinned && !s.prof) q.set("sections","header");
    else if (s.navOpen) q.set("sections","open");
    ui.write(s,r,q);
    if (s.mobileList) q.set("pane",s.mobileSearch ? "search" : "list");
    if (id) q.set("theme",id);
    return "#/" + path.map(encodeURIComponent).join("/") + (q.size ? "?" + q : "");
  }

  function restore() {
    const c = component, r = c._route;
    const [route, params] = location.hash.slice(1).split("?");
    // Normalize old chat, account, file and sidebar links before restoring state.
    const legacy = {anons:"agents", aliases:"agents", "anon-peers-research.docx":"agent-research.docx",
      "kaomoji-for-anonymous-peers":"kaomoji-for-agents"};
    const normalizeAgent = value => value.replace(/anon_n(?=\d)/g,"agent_n");
    const parts = route.split("/").filter(Boolean).map(decode).map(part =>
      Object.hasOwn(legacy,part) ? legacy[part] : normalizeAgent(part));
    if (themes.includes(parts[0])) parts.shift();
    const q = new URLSearchParams();
    for (const [key,value] of new URLSearchParams(params)) q.append(normalizeAgent(key),normalizeAgent(value));
    const nav = sections.includes(parts[0]) ? parts.shift() : "inbox";
    const workspace = q.get("workspace") === "my" || parts[0] === "contacts" || parts[1] === "contacts" ? "my" : "ug";
    const savedState = r.workspacePatch(workspace);
    const previous = {...c.state,...savedState};
    const groupKey = name => name === "members" || name === "contacts" ? "dms" : name === "bots" ? "sapps" : name;
    parts[0] = groupKey(parts[0]);
    let sec = lookup(groups,parts[0]);
    if (sec || parts[0] === "all") parts.shift();
    parts[0] = groupKey(parts[0]);
    const category = [...Object.values(kinds),"agents"].includes(parts[0]) ? parts.shift() : groups[sec];
    // Old agent links can use agent_<name>, agent_<id> or anon_<id>.
    const agent = category === "agents" && r.agentProfiles.find(a => a.name === parts[0]?.replace(/^(agent_|ag\*)/,"ag_"));
    const chatName = agent ? "agent_"+agent.n : parts[0];
    const chat = Array.from(ui.catalog.values()).find(x => kind(x) === category && x.name === chatName);
    if (chat) parts.shift();
    if (chat && category === "agents" && sec === "dms") sec = "agents";
    const state = {
      ...savedState, workspace, workspaceOpen:q.get("switcher")==="open",
      mySeen:workspace==="my" || q.get("seenWorkspace")==="my",
      mobileList:["list","search"].includes(q.get("pane")) || (!chat && nav==="inbox" && !parts[0] && !!window.matchMedia?.("(max-width:959px)").matches),
      mobileSearch:q.get("pane")==="search", mobileQuery:"",
      nav:nav === "board" ? "boards" : nav, navOpen:q.get("sections")==="open", navShut:false,
      headerPinned:q.get("sections")==="header", headerHover:false,
      view:sec ? {sec,path:[]} : null, peek:!!sec && !chat, chat:chat || null,
      collapsed:q.get("sidebar")==="compact", sec:{}, fold:{}, prof:false, lb:null,
      ov:null, ovChat:q.get("discussion")!=="closed", meAn:false, cmtAsk:null,
      calNew:null, calSel:null, tbdMenu:null, tbdEdit:null, tbdText:""
    };
    for (const k of csv(q,"hidden")) if (Object.hasOwn(groups,k)) state.sec[k]=true;
    state.fullGroups = [...new Set(csv(q,"full"))].filter(k => Object.hasOwn(groups,k) && !state.sec[k]);
    for (const name of Object.keys(r.fold)) {
      if (q.getAll("fold").includes(name)) state.fold[name]=true;
      if (q.getAll("expand").includes(name)) state.fold[name]=false;
    }
    const context = state.peek ? "sec:"+sec : chat ? key(chat) : "#p2p-core";
    if (nav === "calendar" && parts[0] === "date") {
      const [,view,date] = parts.splice(0,3);
      state.calView = ["month","year","week","day"].includes(view) ? view : "month";
      state.calAt = dateOK(date) ? new Date(date+"T00:00:00").getTime() : null;
      const k = calKey(state.calView), n = Number(q.get("offset"));
      state.calRng = {[k]:{idx:Number.isInteger(n) && Math.abs(n)<({tg:2000,year:400,month:4000})[k] ? n : 0}};
      c._calPosd = {}; c._calWas = null;
      state.calSel = /^[su]\d+$/.test(q.get("await")) ? q.get("await") : null;
      state.calendarBase = dateOK(q.get("base")) ? new Date(q.get("base")+"T00:00:00").getTime() : null;
      const slot = q.get("slot") || "", [type,day,hour] = slot.split("|");
      if (dateOK(day) && (type==="m" || (type==="t" && /^([01]?\d|2[0-3])$/.test(hour)))) {
        state.calNew = {key:slot,day,start:type==="m" ? 10 : Number(hour)};
      }
    }
    if (nav === "board" && /^(asap|sooner|later)-\d+$/.test(q.get("status"))) {
      state.tbdMenu = context+"|"+q.get("status").replace("-","|");
    }
    if (nav === "apps" || nav === "files") {
      const browsing = parts[0] === "browse";
      const requested = browsing ? parts.splice(0,2)[1] : "";
      let tab = nav === "apps" ? "apps" :
        ["notes","my-files","my-notes"].includes(requested) ? requested : "files";
      let folder = browsing && r.catalog[tab].folders.includes(parts[0]) ? [parts.shift()] : [];
      if (["attachments","artifacts"].includes(requested)) {
        if (parts[0] === "notes") { parts.shift(); tab = "notes"; }
        if (parts[0] === "open" && parts[1] === "file") {
          const name = (parts[2] || "").replace(/^(specs|recordings|screenshots|exports|boards|decks|notes)-/,"");
          if (r.catalog.notes.files.some(f=>f[0] === name)) tab = "notes";
          folder = [];
          parts[2] = name;
        }
      }
      state.fl = {...previous.fl, [context+(nav==="apps" ? "|ap" : "")]:{tab,path:folder}};
    }
    if (parts[0] === "profile") { state.prof=true; parts.shift(); }
    state.settings = parts[0] === "chat-settings" && chat && !state.prof ? "chat" : parts[0] === "settings";
    state.chatNameDraft = null;
    state.chatSaveStatus = "";
    if (state.settings) parts.shift();
    if (parts[0] === "open") {
      const [,type,name] = parts.splice(0,3);
      pending = type + "/" + name;
    } else pending = null;
    state.lb = lookup(panels,parts[0]) || null;
    state.meAn = state.lb==="m" && parts[1]==="agents";
    if (state.lb==="q") state.qAt = Math.max(0,Math.min(3,Number(q.get("question"))-1 || 0));
    ui.read(state,q,context,previous);
    if (state.prof) Object.assign(state, r.profileSelection(state.who, state.sec));
    c.setState(state);
  }

  function withoutOffset(hash) {
    const [path,query] = hash.split("?");
    const q = new URLSearchParams(query);
    q.delete("offset");
    return path+"?"+q;
  }

  // Home Screen apps can keep the same document alive across deployments.
  // Transfer the two local workspaces only to this tab's next navigation.
  const transferKey = "corpora-auto-refresh";
  const refreshId = new URLSearchParams(location.search).get("_refresh");
  let refreshing = false;
  function refreshTab(c) {
    const url = new URL(location.href);
    const id = String(Date.now());
    url.searchParams.set("_refresh",id);
    try {
      sessionStorage.setItem(transferKey,JSON.stringify({
        id, hash:url.hash, state:c.state, workspaces:Array.from(c._workspaces || [])
      }));
    } catch {
      // Keep the running session if storage is unavailable or an upload exceeds quota.
      return;
    }
    refreshing = true;
    location.replace(url.href);
  }
  function resumeTab(c) {
    if (!refreshId || !new URLSearchParams(location.search).has("_refresh")) return false;
    const url = new URL(location.href);
    url.searchParams.delete("_refresh");
    history.replaceState(null,"",url.href);
    let data;
    try {
      const raw = sessionStorage.getItem(transferKey);
      sessionStorage.removeItem(transferKey);
      data = JSON.parse(raw);
    } catch { return false; }
    if (data?.id !== refreshId || data.hash !== location.hash) return false;
    // The workspace picker closes over this Map during the first render.
    for (const [key,value] of data.workspaces) c._workspaces.set(key,value);
    c.setState(data.state);
    return true;
  }

  let replacing = false;
  function sync(c) {
    if (refreshing || component !== c || !c._route) return;
    if (pending) {
      // Resolve previews against the newly rendered folder or board, not URL-supplied content.
      const open = c._route.previews.get(pending);
      pending = null;
      if (open) { open(); return; }
    }
    if (ui.finish(c)) return;
    const hash = address(c);
    if (hash !== location.hash) {
      const scrolled = c.state?.nav === "calendar" && withoutOffset(hash) === withoutOffset(location.hash);
      history[replacing || scrolled ? "replaceState" : "pushState"](null,"",hash);
    }
    // Only an explicit Profile pick requests a refresh. Restoring /profile never does.
    if (c._reloadOnProfile && c.state.prof) {
      c._reloadOnProfile = false;
      refreshTab(c);
    }
    replacing = false;
  }
  function navigate() {
    const id = theme();
    if (id !== active) {
      component = null;
      active = id;
      board.contentWindow.location.replace("Board.dc.html?theme="+id+"&v=account-frame" + (refreshId ? "&_refresh="+encodeURIComponent(refreshId) : ""));
    } else if (component) {
      ui.close();
      replacing = true;
      restore();
    }
  }
  window.messengerRoutes = {
    mount(c,id) {
      if (id !== active) return;
      component = c;
      ui = createUIState(board,c);
      replacing = true;
      if (!resumeTab(c)) restore();
    },
    sync,
    switchTheme(id) {
      if (!component || !themes.includes(id)) return;
      prefer(id);
      if (override) location.hash = address(component,id);
      else navigate();
    }
  };
  addEventListener("hashchange",navigate);
  navigate();
})();
