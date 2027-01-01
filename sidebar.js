// Resolve display roles separately from stable chat IDs, including after URL restoration.
window.chatIdentity = function (state, agents, component) {
  const owner = "@fatmah.alqaisi";
  const current = agents.find(a => a.n === state.who);
  const sender = current ? ":agent_" + current.n : owner;
  const agent = key => agents.find(a => key.endsWith(":agent_" + a.n));
  const marker = key => {
    if (key === owner) return current ? "(my)" : "(me)";
    const a = agent(key);
    if (!a) return "";
    if (current) return a === current ? "(me)" : "(peer)";
    return "(my)";
  };
  const isSelf = key => marker(key) === "(me)";
  // Display names never replace the stable IDs used for routes, history or mentions.
  const titles = component ? (component._chatTitles ||= new Map()) : new Map();
  const storageKey = chat => "corpora-chat-name-" + (state.workspace || "ug") + "-" +
    (direct(chat)?.id || chat.sig + chat.name);
  function alias(chat) {
    const key = storageKey(chat);
    if (!titles.has(key)) {
      let value = "";
      try { value = localStorage.getItem(key) || ""; } catch {}
      titles.set(key,value);
    }
    return titles.get(key);
  }
  function rename(chat, value) {
    const key = storageKey(chat);
    titles.set(key,value);
    try { localStorage.setItem(key,value); return true; } catch { return false; }
  }
  const sign = chat => chat.sig.endsWith("):") ? "@" : chat.sig;
  const profileName = a => window.agentHandle(a, state.an?.[a.n]?.name || a.name);
  const peer = chat => window.peerAgents.find(a => chat.name === "agent_" + a.n && chat.sig.endsWith("):"));
  function handle(chat) {
    const a = agent(chat.sig + chat.name) || peer(chat);
    return a ? profileName(a) : chat.name;
  }
  function suffix(chat) {
    if (chat.sig === "::") {
      const a = agents.find(a => a.n === window.botOwners[chat.name]);
      return a ? ":" + profileName(a) : "";
    }
    const external = peer(chat);
    return external ? ":" + external.owner : "";
  }
  const name = chat => alias(chat) || handle(chat);
  const token = chat => sign(chat) + handle(chat) + suffix(chat);
  const label = chat => sign(chat) + marker(chat.sig + chat.name) + name(chat) + suffix(chat);
  function direct(chat) {
    const target = chat.sig + chat.name;
    if (chat.sig !== "@" && !chat.sig.endsWith("):")) return null;
    const peer = chat.sig === "@" ? target : ":" + chat.name;
    const pair = [sender,peer].sort();
    return { self: peer === sender, pair, id: pair.join("|"), draft: sender+"|"+peer };
  }
  return {sender,marker,isSelf,label,direct,name,handle,alias,rename,agent,sign,suffix,token,profileName};
};

// Keep conversation identities independent of their sidebar labels and location.
window.chatSidebar = function (component, state, defaults, dark, identity, nav) {
  const me = "@fatmah.alqaisi";
  const data = state.sidebar || {};
  const { muted = [], archived = [], order = {} } = data;
  const id = chat => chat.sig + chat.name;
  const activeSection = state.nav || "inbox";
  const tag = section => "(" + nav.find(n => n.id === section).ab + ")";
  const pins = (data.pins || (state.workspace === "my" ? [] : defaults)).map(({sig, name, who, pinSection = "inbox"}) => ({
    pinSection,
    sig, name, who: who || (sig === "@" ? ["@" + name, me] : null)
  }));
  const originals = new Map();
  const save = (change, extra) => component.setState({sidebar: {...data, ...change}, ...extra});
  const {label, isSelf} = identity;
  const fixed = key => key === me || isSelf(key);

  // Order siblings before flattening or truncating a group, so children follow their parent.
  function group(rows, section, getChat) {
    const ranks = order[section] || [];
    const rank = row => {
      if (isSelf(row.key)) return -2;
      if (row.key === me) return -1;
      const i = ranks.indexOf(row.key);
      return i < 0 ? ranks.length : i;
    };
    const visible = rows.map(row => {
      const chat = getChat(row), key = id(chat);
      const mutedHere = muted.includes(key);
      if (mutedHere) { row.unread = 0; row.dot = false; }
      return Object.assign(row, {chat, key, display:identity.name(chat), suffix:identity.suffix(chat),
        marker:identity.marker(key), token:identity.token(chat), muted:mutedHere, menuLabel:"Actions for " + label(chat)});
    }).filter(row => fixed(row.key) || !archived.includes(row.key)).sort((a,b) => rank(a) - rank(b));
    visible.forEach((row,i) => {
      if (section !== "favs") originals.set(row.key, row);
      if (row.kids) row.kids = group(row.kids, row.key, getChat);
      row.actionId = section + "/" + row.chat.name;
      if (row.pinSection) {
        row.tag = tag(row.pinSection);
        row.menuLabel += " " + row.tag;
        if (row.pinSection !== "inbox") row.actionId += "/" + row.pinSection;
      }
      row.showActions = (anchor, confirm) => show(anchor, row, visible, i, section, confirm);
      row.actions = event => row.showActions(event.currentTarget, false);
    });
    return visible;
  }

  function show(anchor, row, rows, index, section, confirm) {
    const notify = () => {
      if (window.parent !== window) window.parent.messengerRoutes?.sync(component);
    };
    const {key, chat} = row;
    const title = label(chat);
    const pinSection = row.pinSection || activeSection;
    const matches = pin => id(pin) === key && pin.pinSection === pinSection;
    const pinned = pins.some(matches);
    const rest = pins.filter(p => !matches(p));
    const dialog = document.createElement("dialog");
    dialog.dataset.menu = row.actionId;
    dialog.className = "chat-actions" + (dark ? " dark" : "");
    dialog.setAttribute("aria-label", "Actions for " + title);
    const rect = anchor.getBoundingClientRect();
    anchor.setAttribute("aria-expanded", "true");
    dialog.onclose = () => {
      anchor.setAttribute("aria-expanded", "false");
      dialog.remove();
      if (!dialog.restoring) notify();
    };
    dialog.onclick = e => {
      if (e.target !== dialog) return;
      const box = dialog.getBoundingClientRect();
      if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) dialog.close();
    };
    const add = (tag, text) => {
      const el = document.createElement(tag);
      el.textContent = text;
      dialog.append(el);
      return el;
    };
    function action(name, run, disabled = false) {
      const button = add("button", name);
      button.type = "button";
      button.disabled = disabled;
      button.onclick = () => { dialog.close(); run(); };
      return button;
    }
    const first = rows.findIndex(r => !fixed(r.key));
    const last = rows.length - 1;
    const move = destination => {
      if (section === "favs") {
        const next = rows.map(r => ({...r.chat, pinSection:r.pinSection}));
        next.splice(destination, 0, ...next.splice(index, 1));
        return save({pins:next});
      }
      const keys = rows.map(r => r.key);
      keys.splice(index, 1);
      keys.splice(destination, 0, key);
      save({order: {...order, [section]: keys}});
    };
    const confirmArchive = () => {
      dialog.replaceChildren();
      dialog.style.removeProperty("top");
      dialog.style.removeProperty("left");
      dialog.classList.add("confirm");
      dialog.setAttribute("aria-label", "Archive " + title + "?");
      add("h2", "Archive " + title + "?");
      const collect = r => [r.key, ...(r.kids || []).flatMap(collect)];
      const hidden = collect(originals.get(key) || row);
      const target = hidden.length > 1 ? "this chat and its nested chats" : "this chat";
      add("p", "This will hide " + target + " from the sidebar, including Pins. Messages will be kept.");
      const cancel = action("cancel", () => {});
      action("archive", () => {
        const active = state.chat ? id(state.chat) : "#p2p-core";
        save({archived: [...archived, ...hidden], pins: pins.filter(p => !hidden.includes(id(p)))}, hidden.includes(active) ?
          {chat: {sig:"@", name:me.slice(1), who:[me,me]}} : {});
      }).className = "danger";
      cancel.focus();
    };
    action(pinned ? "unpin" : "pin", () => {
      const next = rest;
      if (!pinned) next.splice(next.filter(p => fixed(id(p))).length, 0, {...chat, pinSection});
      save({pins:next}, pinned ? {} : {sec:{...state.sec, favs:false}});
    });
    if (!fixed(key)) {
      action("move up", () => move(first), index <= first);
      action(row.muted ? "unmute" : "mute", () =>
        save({muted: row.muted ? muted.filter(k => k !== key) : [...muted,key]}));
      action("move down", () => move(last), index === last);
      const archive = add("button", "archive");
      archive.className = "archive";
      archive.onclick = () => { confirmArchive(); notify(); };
    }
    document.body.append(dialog);
    if (confirm && !fixed(key)) confirmArchive();
    dialog.showModal();
    if (confirm && !fixed(key)) return;
    dialog.style.left = Math.max(8, Math.min(rect.right + 6, innerWidth - dialog.offsetWidth - 8)) + "px";
    dialog.style.top = Math.max(8, Math.min(rect.top - 5, innerHeight - dialog.offsetHeight - 8)) + "px";
    if (!confirm) notify();
  }
  return {group, pins: group(pins.map(chat => ({...chat})), "favs", ({sig, name, who}) => ({sig, name, who}))};
};

// Both pickers render the same navigation entries. Only explicit opens go into history.
window.headerSections = function (component, state, out) {
  out.headerSection = out.navSel[0].ab;
  out.headerOpen = !!(state.headerPinned || state.headerHover);
  out.headerEnter = () => component.setState({headerHover:true});
  out.headerLeave = () => component.setState({headerHover:false});
  out.headerToggle = () => component.setState({
    headerPinned:!state.headerPinned, headerHover:false, navOpen:false, navShut:false
  });
  out.nav.forEach(n => {
    n.selected = n === out.navSel[0];
    n.pickHeader = () => n.pick(true);
  });
};

window.listenForSectionDismissal = function (component) {
  function dismiss(e) {
    const s = component.state || {};
    if (s.pingOpen && (e.key === "Escape" || (e.type !== "keydown" && !e.target.closest(".ping-trigger,.ping-list")))) {
      component.setState({pingOpen:false});
      if (e.key === "Escape") document.querySelector(".ping-trigger")?.focus();
    }
    if (s.workspaceOpen && (e.key === "Escape" || (e.type !== "keydown" && !e.target.closest(".workspace")))) {
      component.setState({workspaceOpen:false});
      if (e.key === "Escape") document.querySelector(".workspace .lg")?.focus();
    }
    if (!s.headerPinned && !s.headerHover) return;
    if (e.type === "keydown") {
      if (e.key !== "Escape") return;
      document.querySelector(".header-trigger")?.focus();
    } else if (e.target.closest(".header-sections")) return;
    component.setState({headerPinned:false,headerHover:false});
  }
  const events = ["pointerdown","focusin","keydown"];
  events.forEach(type => document.addEventListener(type,dismiss,true));
  return () => events.forEach(type => document.removeEventListener(type,dismiss,true));
};

// Each workspace retains its own prototype state while the board is mounted.
window.workspacePicker = function (component, state, out) {
  const current = state.workspace || "ug";
  const personal = current === "my";
  const names = component._accountNames ||= {};
  const storageKey = id => "corpora-account-name-" + id;
  const workspaces = [
    {id:"ug", code:"UG", name:"Utana Group", oid:"o_5e6c93fa71b824d0"},
    {id:"my", code:"MY", name:"Personal Corpora", oid:"o_93dc207b65a4e18f"}
  ];
  for (const w of workspaces) {
    if (!(w.id in names)) {
      names[w.id] = w.name;
      try { names[w.id] = localStorage.getItem(storageKey(w.id)) || w.name; } catch {}
    }
    w.name = names[w.id];
  }
  const saved = component._workspaces ||= new Map();
  function workspacePatch(id) {
    if (id === current) return {};
    saved.set(current, {...state, settings:false, workspaceOpen:false, lb:null, cmd:null, headerHover:false});
    // setState merges keys, so clear fields absent from the incoming workspace.
    const reset = Object.fromEntries(Object.keys(state).map(key => [key, undefined]));
    const initial = id === "my" ? {
      chat:{sig:"@",name:"fatmah.alqaisi"}, nav:"inbox"
    } : {};
    return {...reset, ...(saved.get(id) || initial), workspace:id, mySeen:true};
  }
  out.peopleTitle = personal ? "Contacts" : "Members";
  out.workspaceOpen = !!state.workspaceOpen;
  out.workspaceToggle = () => component.setState({workspaceOpen:!state.workspaceOpen, lb:null, headerPinned:false});
  // Personal Corpora starts with one update until it is opened.
  out.workspaceUnread = !personal && !state.mySeen;
  out.workspaces = workspaces.map(w => ({
    ...w, active:w.id === current ? "true" : "false", unread:w.id === "my" && out.workspaceUnread,
    pick:() => component.setState({...workspacePatch(w.id), workspaceOpen:false})
  }));
  const active = workspaces.find(w => w.id === current);
  out.workspaceLabel = active.name + ", switch workspace";
  out.workspaceCode = active.code;
  out.workspaceName = active.name;
  out.workspaceOid = active.oid;
  out.accountName = state.accountNameDraft ?? active.name;
  out.renameAccount = event => component.setState({accountNameDraft:event.target.value});
  out.finishRename = event => {
    const name = event.target.value.trim();
    if (name && name !== active.name) {
      names[current] = name;
      try { localStorage.setItem(storageKey(current), name); } catch {}
    }
    component.setState({accountNameDraft:null});
  };
  return workspacePatch;
};

// Group roles are sample data. Direct conversations only have participants.
window.chatSettings = function (component, state, out, chat, identity, contacts, speakers) {
  out.toggleChatSettings = () => component.setState({
    settings:state.settings === "chat" ? false : "chat", chatNameDraft:null, chatSaveStatus:"",
    lb:null, workspaceOpen:false, navOpen:false, headerPinned:false, headerHover:false
  });
  if (state.settings !== "chat") return;
  const dm = identity.direct(chat);
  const botOwner = chat.sig === "::" && window.botOwners[chat.name];
  const owner = botOwner ? ":agent_" + botOwner : "@fatmah.alqaisi", admin = "@yuki.amane";
  const ids = new Set(dm ? dm.pair : [owner, admin, ...speakers(), identity.sender]);
  const directory = new Map(contacts.map(c => [
    (c.kao ? ":" : "@") + (c.id || c.name), c
  ]));
  out.chatMembers = Array.from(ids, id => {
    const person = directory.get(id);
    if (!person) return null;
    const role = dm ? (id === identity.sender ? "You" : person.kao ? "Agent" : "Member")
      : id === owner ? "Owner" : id === admin ? "Admin" : "Member";
    return {...person, role, name:id === "@fatmah.alqaisi" ? out.pfU1 + "." + out.pfU2 : person.name};
  }).filter(Boolean);
  out.memberHeading = dm ? "Participants" : "Members";
  out.memberCount = out.chatMembers.length;
  out.chatPrefix = identity.sign(chat);
  out.chatHandle = identity.token(chat);
  const current = identity.name(chat);
  out.chatNameValue = state.chatNameDraft ?? current;
  out.chatSaveStatus = state.chatSaveStatus || "";
  out.editChatName = e => component.setState({chatNameDraft:e.target.value, chatSaveStatus:""});
  out.saveChatName = e => {
    e.preventDefault();
    const name = out.chatNameValue.trim();
    if (!name) return component.setState({chatSaveStatus:"Enter a chat name."});
    const saved = identity.rename(chat,name);
    component.setState({chatNameDraft:null, chatSaveStatus:saved ? "Saved" : "Saved for this session"});
  };
};

window.accountViewer = function (component, state, out, profile) {
  out.settingsOn = state.settings === true;
  out.toggleSettings = () => component.setState({
    settings:!out.settingsOn, workspaceOpen:false, lb:null,
    headerPinned:false, headerHover:false, navOpen:false
  });
  const settings = out.settingsOn, chatSettings = state.settings === "chat";
  out.fileViewer = !settings && !chatSettings && !profile;
  out.viewerLabel = chatSettings ? "Chat settings" : settings ? "Account settings" : profile ? "Profile" : "Open item";
  out.viewerCloseLabel = chatSettings ? "Close chat settings" : settings ? "Close account settings" : profile ? "Close profile" : "Close";
  if (out.fileViewer) return;
  // Settings can temporarily cover the profile without losing the selected identity.
  Object.assign(out, {
    ovOn:true, ovClose:chatSettings ? out.toggleChatSettings : settings ? out.toggleSettings : out.pfBack, ovChatFlex:"none",
    ovSig:chatSettings ? out.chatPrefix : out.workspaceCode,
    ovCtx:chatSettings ? out.chatName : out.workspaceName, ovSuffix:chatSettings ? out.chatSuffix : "", ovName:out.viewerLabel, ovMeta:"",
    ovIco:settings || chatSettings ? "M2 4h3m3 0h6M2 12h6m3 0h3M5 2v4h3V2zM8 10v4h3v-4z"
      : "M5 5a3 3 0 1 0 6 0a3 3 0 1 0 -6 0M2 14a6 5 0 0 1 12 0z",
    ovPages:[{settings, chatSettings, profile:!settings && !chatSettings, title:out.viewerLabel, minH:"0", paras:[], foot:""}]
  });
};

// Only the account's own agent profiles can receive a ping.
window.pingPicker = function(component, state, out, agents, identity) {
  const selected = agents.find(a => a.n === state.pingAgent);
  out.pingName = selected?.name || "agent";
  out.pingOpen = !!state.pingOpen;
  out.pingToggle = () => component.setState({pingOpen:!out.pingOpen});
  out.pingAgents = agents.map(a => ({
    name:a.name, face:a.kao, selected:a === selected,
    pick:() => component.setState({pingAgent:a.n,pingOpen:false})
  }));
  const texts = [...(state.notes || []), (state.qFree || "").trim()].filter(Boolean);
  out.pingChat = !!selected && !texts.length;
  out.pingAction = out.pingChat ? "open chat" : "Ping selected agent";
  out.pingIcon = out.pingChat ? "M14 7.5a6 5.5 0 0 1-6 5.5 7 7 0 0 1-2.6-.5L2 14l1.1-3.4A5.2 5.2 0 0 1 2 7.5 6 5.5 0 0 1 14 7.5Z" : "M3.5 8.5l3 3 6-7";
  out.pingStroke = out.pingChat ? 1.6 : 2;
  out.noteSend = () => {
    if (!selected) return component.setState({pingOpen:true});
    const chat = {sig:selected.sig,name:"agent_"+selected.n};
    if (out.pingChat) return component.setState({
      chat, nav:"inbox", view:null, peek:false, lb:null, pingOpen:false,
      mobileList:false, mobileSearch:false, mobileQuery:"", prof:false, settings:false, ov:null,
      sec:{...state.sec,agents:false}
    });
    const target = identity.direct(chat).id;
    const sent = state.sent || {};
    const messages = texts.map(t=>({t,at:Date.now(),sender:identity.sender}));
    component.setState({sent:{...sent,[target]:[...(sent[target]||[]),...messages]},
      notes:[],noteAsk:null,qFree:"",lb:null,pingOpen:false});
  };
};
