const mentionTypes = {"@":"Users", "@>":"Agents", "#":"Threads", "$":"Projects", "::":"Bots"};

// The display name of an agent can change independently of its chat key.
window.mentionRenderer = function (component, contacts, chats) {
  const directory = new Map();
  for (const chat of chats) {
    const prefix = chat.sig.endsWith("):") ? "@>" : chat.sig;
    const contact = contacts.find(c => c.prefix === prefix && (c.id || c.name) === chat.name);
    const item = {prefix, name:chat.name, ...contact, chat};
    directory.set((prefix + item.name).toLowerCase(), item);
  }
  component.mentions = Array.from(directory.values());
  component.mentionDirectory = directory;
  return (text = "") => {
    const parts = [];
    let offset = 0;
    for (const match of text.matchAll(/(?:^|[\s([{'"“,:;!?])((?:@>?|#|\$|::)[\w-]+(?:\.[\w-]+)*)/g)) {
      const label = match[1];
      if (!directory.has(label.toLowerCase())) continue;
      const end = match.index + match[0].length;
      parts.push({plain:text.slice(offset,end-label.length),label});
      offset = end;
    }
    if (offset < text.length) parts.push({plain:text.slice(offset),label:""});
    return parts;
  };
};

// Match the mention at the caret, without treating email addresses as mentions.
function mentionAt(value, caret, directory) {
  const match = /(?:^|[\s([{'"“,:;!?])(@>?|#|\$|::)([\w.-]*)$/.exec(value.slice(0, caret));
  if (!match) return null;
  const [, prefix, query] = match;
  const start = caret - prefix.length - query.length;
  const suffix = /^[\w-]+(?:\.[\w-]+)*|^\.[\w-]+/.exec(value.slice(caret));
  const end = caret + (suffix?.[0].length || 0);
  const options = directory.filter(item => item.prefix === prefix &&
    item.name.toLowerCase().includes(query.toLowerCase()));
  return options.length ? { start, end, options } : null;
}

window.listenForMentions = function (component, dark) {
  const listeners = new AbortController();
  const listen = (target, type, fn) => target.addEventListener(type, fn, {
    capture: true, signal: listeners.signal
  });
  const preview = document.createElement("div");
  preview.className = "mention-preview header-options" + (dark ? " dark" : "");
  preview.setAttribute("aria-hidden","true");
  const linkItem = target => component.mentionDirectory.get(target.closest?.("[data-mention]")?.dataset.mention.toLowerCase());
  function showPreview(event) {
    const item = linkItem(event.target);
    if (!item) return;
    const face = document.createElement(item.img ? "img" : "span");
    if (item.img) face.src = item.img;
    else face.textContent = item.kao || item.prefix;
    const title = document.createElement("strong");
    title.textContent = item.prefix + (item.marker || "") + item.name;
    const type = document.createElement("small");
    type.textContent = "Open chat";
    const copy = document.createElement("div");
    copy.append(title,type);
    preview.replaceChildren(face,copy);
    document.body.append(preview);
    const box = event.target.closest("[data-mention]").getBoundingClientRect();
    preview.style.top = (box.top > preview.offsetHeight + 12 ? box.top - preview.offsetHeight - 8 : box.bottom + 8) + "px";
    preview.style.left = Math.max(8,Math.min(box.left,innerWidth - preview.offsetWidth - 8)) + "px";
  }
  function jump(event) {
    const item = linkItem(event.target);
    if (!item) return;
    event.preventDefault();
    event.stopPropagation();
    preview.remove();
    component.setState({chat:item.chat, nav:"inbox", view:null, peek:false, ov:null,
      prof:false, lb:null, calNew:null, navOpen:false, headerPinned:false, headerHover:false});
  }
  listen(document,"pointerover",showPreview);
  listen(document,"focusin",showPreview);
  for (const type of ["pointerout","focusout","scroll"]) listen(document,type,() => preview.remove());
  listen(document,"click",jump);
  listen(document,"keydown",event => {
    if (event.key === "Enter" || event.key === " ") jump(event);
    if (event.key === "Escape") preview.remove();
  });
  const menu = document.createElement("div");
  menu.className = "mention-menu header-options" + (dark ? " dark" : "");
  menu.id = "mentions";
  menu.setAttribute("role", "listbox");
  let field, match, active;
  function close() {
    menu.remove();
    if (!field) return;
    for (const key of ["controls","autocomplete","activedescendant"]) field.removeAttribute("aria-" + key);
    field = null;
  }
  function position() {
    if (!field) return;
    const box = field.getBoundingClientRect();
    if (!box.width || box.bottom < 0 || box.top > innerHeight) return close();
    const above = box.top > innerHeight - box.bottom;
    const space = above ? box.top : innerHeight - box.bottom;
    menu.style.maxHeight = Math.max(0, space - 16) + "px";
    menu.style.top = (above ? box.top - menu.offsetHeight - 8 : box.bottom + 8) + "px";
    menu.style.left = Math.max(8, Math.min(box.left, innerWidth - menu.offsetWidth - 8)) + "px";
  }
  function highlight(index) {
    active = index;
    Array.from(menu.children).forEach((row,i) => row.setAttribute("aria-selected", i === active));
    const row = menu.children[active];
    field.setAttribute("aria-activedescendant", row.id);
    row.scrollIntoView({block:"nearest"});
  }
  function insert(index) {
    const input = field, {start,end,options} = match;
    const item = options[index];
    const space = !input.value[end] || /[\w@]/.test(input.value[end]) ? " " : "";
    close();
    input.setRangeText(item.prefix + item.name + space, start, end, "end");
    input.dispatchEvent(new Event("input", {bubbles:true}));
  }
  function update(input) {
    if (input !== document.activeElement || input.selectionStart !== input.selectionEnd) return close();
    const result = mentionAt(input.value, input.selectionStart, component.mentions);
    if (!result) return close();
    if (field !== input) close();
    field = input;
    match = result;
    field.setAttribute("aria-controls", menu.id);
    field.setAttribute("aria-autocomplete","list");
    const trigger = match.options[0].prefix;
    menu.setAttribute("aria-label", trigger === "@" ? (component.state?.workspace === "my" ? "Contacts" : "Members") : mentionTypes[trigger]);
    menu.replaceChildren(...match.options.map((item,i) => {
      const row = document.createElement("button");
      row.type = "button";
      row.tabIndex = -1;
      row.id = "mention-" + i;
      row.setAttribute("role","option");
      const face = document.createElement(item.img ? "img" : "span");
      face.setAttribute("aria-hidden","true");
      if (item.img) face.src = item.img;
      else if (item.kao) face.textContent = item.kao;
      else {
        face.textContent = item.prefix;
        face.className = "mention-symbol";
      }
      const prefix = document.createElement("span");
      prefix.className = "header-code";
      prefix.textContent = item.marker == null ? "" : item.prefix + item.marker;
      const name = document.createElement("span");
      name.append(prefix, item.name);
      row.append(face,name);
      row.onpointerdown = event => event.preventDefault();
      row.onclick = () => insert(i);
      row.onpointermove = () => { if (active !== i) highlight(i); };
      return row;
    }));
    if (!menu.isConnected) document.body.append(menu);
    position();
    if (field) highlight(0);
  }
  const editable = 'input[type=text]:not([data-ui^="field-pfU"]):not([data-ui="field-pfAnNameType"]), textarea';
  function refresh(event) {
    const input = event.target;
    if (!event.isComposing && input.matches(editable)) queueMicrotask(() => update(input));
  }
  listen(document,"input",refresh);
  listen(document,"compositionend",refresh);
  listen(document,"click",refresh);
  listen(document,"focusout",event => { if (event.target === field) close(); });
  listen(document,"pointerdown",event => {
    if (event.target !== field && !menu.contains(event.target)) close();
  });
  listen(document,"keydown",event => {
    if (event.target !== field || event.isComposing) return;
    const key = event.key;
    if (!["ArrowUp","ArrowDown","Enter","Tab","Escape"].includes(key)) {
      if (["ArrowLeft","ArrowRight","Home","End"].includes(key)) close();
      return;
    }
    if (event.shiftKey && key === "Tab") return close();
    event.preventDefault();
    event.stopImmediatePropagation();
    if (key === "Escape") return close();
    if (key === "Enter" || key === "Tab") return insert(active);
    const n = match.options.length;
    highlight((active + (key === "ArrowDown" ? 1 : -1) + n) % n);
  });
  listen(window,"resize",position);
  listen(document,"scroll",event => { if (event.target !== menu) position(); });
  return () => { listeners.abort(); preview.remove(); close(); };
};
