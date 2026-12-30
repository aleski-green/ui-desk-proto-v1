// Keep conversation identities independent of their sidebar labels and location.
window.chatSidebar = function (component, state, defaults, dark) {
  const me = "@fatmah.alqaisi";
  const data = state.sidebar || {};
  const { muted = [], archived = [], order = {} } = data;
  const id = chat => chat.sig + chat.name;
  const pins = (data.pins || defaults).map(({sig, name, who}) => ({
    sig, name, who: who || (sig === "@" ? ["@" + name, me] : null)
  }));
  const originals = new Map();
  const save = (change, extra) => component.setState({sidebar: {...data, ...change}, ...extra});
  const label = chat => id(chat) === me ? "@(me)" + chat.name :
    chat.sig.endsWith("):") ? "@>" + (chat.who[1] === me ? "(my)" : "") + chat.name : id(chat);

  // Order siblings before flattening or truncating a group, so children follow their parent.
  function group(rows, section, getChat) {
    const ranks = order[section] || [];
    const rank = row => {
      if (row.key === me) return -1;
      const i = ranks.indexOf(row.key);
      return i < 0 ? ranks.length : i;
    };
    const visible = rows.map(row => {
      const chat = getChat(row), key = id(chat);
      const mutedHere = muted.includes(key);
      if (mutedHere) { row.unread = 0; row.dot = false; }
      return Object.assign(row, {chat, key, muted: mutedHere, menuLabel: "Actions for " + label(chat)});
    }).filter(row => !archived.includes(row.key)).sort((a,b) => rank(a) - rank(b));
    visible.forEach((row,i) => {
      if (section !== "favs") originals.set(row.key, row);
      if (row.kids) row.kids = group(row.kids, row.key, getChat);
      row.actionId = section + "/" + row.chat.name;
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
    const pinned = pins.some(p => id(p) === key);
    const rest = pins.filter(p => id(p) !== key);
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
    const first = rows[0].key === me ? 1 : 0;
    const last = rows.length - 1;
    const move = destination => {
      const keys = rows.map(r => r.key);
      keys.splice(index, 1);
      keys.splice(destination, 0, key);
      if (section === "favs") save({pins: keys.map(k => pins.find(p => id(p) === k))});
      else save({order: {...order, [section]: keys}});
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
      if (!pinned) next.splice(next.length && id(next[0]) === me ? 1 : 0, 0, chat);
      save({pins:next}, pinned ? {} : {sec:{...state.sec, favs:false}});
    });
    if (key !== me) {
      action("move up", () => move(first), index === first);
      action(row.muted ? "unmute" : "mute", () =>
        save({muted: row.muted ? muted.filter(k => k !== key) : [...muted,key]}));
      action("move down", () => move(last), index === last);
      const archive = add("button", "archive");
      archive.className = "archive";
      archive.onclick = () => { confirmArchive(); notify(); };
    }
    document.body.append(dialog);
    if (confirm && key !== me) confirmArchive();
    dialog.showModal();
    if (confirm && key !== me) return;
    dialog.style.left = Math.max(8, Math.min(rect.right + 6, innerWidth - dialog.offsetWidth - 8)) + "px";
    dialog.style.top = Math.max(8, Math.min(rect.top - 5, innerHeight - dialog.offsetHeight - 8)) + "px";
    if (!confirm) notify();
  }
  return {group, pins: group(pins.map(chat => ({...chat})), "favs", ({sig, name, who}) => ({sig, name, who}))};
};
