const mentionTypes = {"#":"Threads", "$":"Projects", "::":"Bots"};

// Keep old mentions clickable without offering duplicate entries in the picker.
window.mentionRenderer = function (component, contacts, chats, identity) {
  const directory = new Map();
  component.mentions = chats.map(chat => {
    const prefix = identity.sign(chat);
    const contact = contacts.find(c => c.prefix === prefix && (c.id || c.name) === chat.name);
    const name = identity.handle(chat), suffix = identity.suffix(chat);
    const title = prefix + name, label = title + suffix;
    const item = {...contact, prefix, name, suffix, title, label, chat};
    directory.set(label.toLowerCase(), item);
    if (suffix) directory.set(title.toLowerCase(), item);
    if (label.includes("ag*")) {
      directory.set(label.replace("ag*", "ag_"), item);
      directory.set(title.replace("ag*", "ag_"), item);
    }
    if (contact?.kao) {
      directory.set("@>" + chat.name, item);
      directory.set("@>" + name.replace(/^ag[_*]/,"agent_"), item);
    }
    return item;
  });
  component.mentionDirectory = directory;
  return (text = "") => {
    const parts = [];
    let offset = 0;
    for (const match of text.matchAll(/(?:^|[\s([{'"“,:;!?])((?:@>?|#|\$|::)(?:ag\*)?[\w-]+(?:\.[\w-]+)*(?::(?:ag\*)?[\w-]+(?:\.[\w-]+)*)?)/gi)) {
      const item = directory.get(match[1].toLowerCase());
      if (!item) continue;
      const end = match.index + match[0].length;
      parts.push({plain:text.slice(offset,end-match[1].length),label:item.label,title:item.title,suffix:item.suffix});
      offset = end;
    }
    if (offset < text.length) parts.push({plain:text.slice(offset),label:""});
    return parts;
  };
};

// Match the mention at the caret, without treating email addresses as mentions.
function mentionAt(value, caret, directory) {
  const match = /(?:^|[\s([{'"“,:;!?])(@|#|\$|::)([\w.*-]*(?::[\w.*-]*)?)$/.exec(value.slice(0, caret));
  if (!match) return null;
  const [, prefix, query] = match;
  const start = caret - prefix.length - query.length;
  const suffix = /^[\w*-]*(?:\.[\w-]+)*(?::[\w*-]+(?:\.[\w-]+)*)?/.exec(value.slice(caret));
  const end = caret + suffix[0].length;
  const term = query.toLowerCase();
  const options = directory.filter(item => {
    if (item.prefix !== prefix) return false;
    const text = (term.includes(":") ? item.name + item.suffix : item.name).toLowerCase();
    return text.includes(term) || text.replace("ag*", "ag_").includes(term);
  });
  return options.length ? { start, end, options } : null;
}

function appendMentionName(element, item) {
  element.append(item.name);
  if (!item.suffix) return;
  const owner = document.createElement("span");
  owner.className = "owner-suffix";
  owner.textContent = item.suffix;
  element.append(owner);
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
    title.textContent = item.prefix + (item.marker || "");
    appendMentionName(title,item);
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
    input.setRangeText(item.label + space, start, end, "end");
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
    menu.setAttribute("aria-label", trigger === "@" ? (component.state?.workspace === "my" ? "Agents and contacts" : "Agents and members") : mentionTypes[trigger]);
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
      name.append(prefix);
      appendMentionName(name,item);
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
