// The mobile shell uses the board's existing actions and conversation state.
window.phoneWidth = window.parent.matchMedia("(max-width: 959px)");
window.watchPhoneWidth = component => {
  const syncLayout = () => document.documentElement.classList.toggle("phone", phoneWidth.matches);
  // The outer page owns the device safe area. Iframes may report zero insets.
  const syncInsets = () => {
    if (window.parent === window || !phoneWidth.matches) return;
    const outer = window.parent.getComputedStyle(window.parent.document.body);
    for (const edge of ["top","right","bottom","left"]) {
      document.documentElement.style.setProperty("--safe-"+edge,outer.getPropertyValue("padding-"+edge));
    }
  };
  syncLayout();
  syncInsets();
  window.parent.addEventListener("resize",syncInsets);
  const resize = () => {
    syncLayout();
    syncInsets();
    component.setState({mobileSearch:false, mobileQuery:"", navOpen:false, navShut:false});
  };
  const dismiss = e => {
    if (!phoneWidth.matches) return;
    if (component.state.navOpen && (e.key==="Escape" || !e.target.closest(".phone-dock"))) component.setState({navOpen:false});
    if (e.key==="Escape" && component.state.mobileSearch) component.setState({mobileSearch:false,mobileQuery:""});
  };
  const trackColumn = e => {
    const grid = e.target;
    if (!phoneWidth.matches || !grid.classList?.contains("board-columns")) return;
    const index = Math.round(grid.scrollLeft / (grid.clientWidth + 10));
    grid.nextElementSibling?.querySelectorAll("button").forEach((dot,i) =>
      dot.setAttribute("aria-pressed", String(i === index)));
  };
  document.addEventListener("scroll",trackColumn,true);
  document.addEventListener("pointerdown",dismiss);
  document.addEventListener("keydown",dismiss);
  phoneWidth.addEventListener("change", resize);
  return () => {
    window.parent.removeEventListener("resize",syncInsets);
    phoneWidth.removeEventListener("change", resize);
    document.removeEventListener("scroll",trackColumn,true);
    document.removeEventListener("pointerdown",dismiss);
    document.removeEventListener("keydown",dismiss);
  };
};

window.phoneLayout = (component, state, out, self, allRows) => {
  out.phone = true;
  const set = patch => component.setState(patch);
  const list = state.mobileList && !state.prof;
  out.phoneDock = list || out.chatFlex !== "flex";
  if (out.ttl.projs === "Projs") out.ttl.projs = "Projects";
  out.cols.forEach((col,i) => {
    col.jump = () => {
      const grid = document.querySelector(".board-columns");
      grid.scrollTo({left:i * (grid.clientWidth + 10),behavior:"smooth"});
    };
  });
  out.phonePane = list ? "list" : "detail";
  out.open = true;
  out.shut = false;
  out.headerEnter = out.headerLeave = () => {};
  const close = {lb:null, cmtPin:null, headerPinned:false, headerHover:false, navOpen:false, workspaceOpen:false};
  out.phoneBack = () => set({...close, mobileList:true});
  out.phoneNotes = () => set({...close, ...self, mobileList:false, mobileSearch:false, mobileQuery:""});
  out.phoneTabs = out.nav.slice(0,3);
  out.phoneMore = ["files","apps"].map(id => out.nav.find(n => n.id === id));
  out.phoneMoreActive = out.phoneMore.some(n => n.selected);
  const select = n => set({...close, nav:n.id, mobileList:n.id==="inbox", mobileSearch:false, mobileQuery:""});
  out.nav.forEach(n => {
    n.phonePick = () => select(n);
    n.icon = {
      inbox:"M4 13l2.5-8h11L20 13v6H4z M4 13h5l1 2.5h4l1-2.5h5",
      calendar:"M6.5 5h11A2.5 2.5 0 0 1 20 7.5v10a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 17.5v-10A2.5 2.5 0 0 1 6.5 5z M4 10h16 M8.5 3v4 M15.5 3v4",
      boards:"M3 4h18v11H9v5H3z M9 4v11 M15 4v11"
    }[n.id];
  });
  out.workspaces.forEach(w => {
    w.pick = () => set({...component._route.workspacePatch(w.id), ...close, mobileList:true, mobileQuery:"", mobileSearch:false});
  });
  out.phoneMenu = () => set({...close, navOpen:!state.navOpen});
  out.phoneSearch = !!state.mobileSearch;
  out.phoneQuery = state.mobileQuery || "";
  out.searchStart = () => {
    set({...close, mobileList:true, mobileSearch:true});
    requestAnimationFrame(() => document.querySelector(".phone-search input")?.focus());
  };
  out.searchEnd = () => set({mobileSearch:false, mobileQuery:""});
  out.searchType = e => set({mobileQuery:e.target.value});
  const query = out.phoneQuery.trim().toLowerCase();
  if (list && query) {
    let count = 0;
    for (const [group,rows] of Object.entries(allRows)) {
      const matches = rows.filter(row => [row.key, row.display + row.suffix, row.token, row.name].some(v=>v?.toLowerCase().includes(query)));
      out[group === "favs" ? "pinsShown" : group] = matches;
      out.vis[group] = !!matches.length;
      out.ex[group] = true;
      count += matches.length;
    }
    out.phoneEmpty = !count;
  }
  const selectDay = day => {
    const el = Array.from(component._historyEl.querySelectorAll(".chat-day")).find(node=>node.dataset.day===day.date);
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pin = {day:day.date,history:out.historyId,x:12,y:90,fx:12,fy:80,fw:Math.round(rect.width),fh:Math.round(rect.height)};
    set({...close,mobileList:false,mobileSearch:false,mobileQuery:"",lb:"c",cmtPin:pin,pinText:""});
  };
  out.chatDays.forEach(day => day.select = () => selectDay(day));
  const latest = out.chatDays.at(-1);
  if (out.chatFlex === "flex" && latest && !out.cmtOpen) out.cmtTap = () => selectDay(latest);
  if (out.pinOn) {
    const day = out.chatDays.find(d=>d.date===state.cmtPin.day);
    out.phoneComment = day ? "Comment on day" : "Comment";
    out.phoneDate = day ? day.label+" · "+day.messages.length+(day.messages.length===1 ? " message" : " messages") : "";
    out.cmtTap = out.phoneCancel = () => set(close);
    out.cmtOpen = false;
  }
};
