// The mobile shell uses the board's existing actions and conversation state.
// Use the outer viewport because the scaled iframe has a larger layout width.
window.phoneWidth = window.parent.matchMedia("(max-width: 959px) and (orientation: portrait)");
window.watchPhoneWidth = component => {
  const syncLayout = () => document.documentElement.classList.toggle("portrait-phone", phoneWidth.matches);
  syncLayout();
  const resize = () => {
    syncLayout();
    component.setState({mobileSearch:false, mobileQuery:"", navOpen:false, navShut:false});
  };
  const dismiss = e => {
    if (!phoneWidth.matches) return;
    if (component.state.navOpen && (e.key==="Escape" || !e.target.closest(".phone-dock"))) component.setState({navOpen:false});
    if (e.key==="Escape" && component.state.mobileSearch) component.setState({mobileSearch:false,mobileQuery:""});
  };
  // Focus synchronously inside the touch gesture so iOS can present its keyboard.
  const landscape = window.parent.matchMedia("(max-width:959px) and (orientation:landscape)");
  const focusComposer = event => {
    if (!landscape.matches || event.touches.length || component.state.lb === "c") return;
    const input = event.target.closest("form")?.querySelector('[data-ui="field-composerType"]');
    if (input && input !== document.activeElement) input.focus({preventScroll:true});
  };
  document.addEventListener("touchend",focusComposer,{capture:true,passive:true});
  document.addEventListener("pointerdown",dismiss);
  document.addEventListener("keydown",dismiss);
  phoneWidth.addEventListener("change", resize);
  return () => {
    phoneWidth.removeEventListener("change", resize);
    document.removeEventListener("touchend",focusComposer,true);
    document.removeEventListener("pointerdown",dismiss);
    document.removeEventListener("keydown",dismiss);
  };
};

window.phoneLayout = (component, state, out, self, allRows) => {
  out.phone = true;
  const set = patch => component.setState(patch);
  const list = state.mobileList && !state.prof;
  out.phonePane = list ? "list" : "detail";
  out.open = true;
  out.shut = false;
  out.headerEnter = out.headerLeave = () => {};
  const close = {lb:null, cmtPin:null, headerPinned:false, headerHover:false, navOpen:false, workspaceOpen:false};
  out.phoneBack = () => set({...close, mobileList:true});
  out.phoneNotes = () => set({...close, ...self, mobileList:false, mobileSearch:false, mobileQuery:""});
  out.phoneTabs = out.nav.slice(0,3);
  out.phoneMore = out.nav.slice(3);
  out.phoneMoreActive = out.phoneMore.some(n => n.selected);
  const select = n => set({...close, nav:n.id, mobileList:n.id==="inbox", mobileSearch:false, mobileQuery:""});
  out.nav.forEach(n => {
    n.phonePick = () => select(n);
    n.icon = {
      inbox:"M4 13l2.5-8h11L20 13v6H4z M4 13h5l1 2.5h4l1-2.5h5",
      calendar:"M6.5 5h11A2.5 2.5 0 0 1 20 7.5v10a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 17.5v-10A2.5 2.5 0 0 1 6.5 5z M4 10h16 M8.5 3v4 M15.5 3v4",
      boards:"M5 5h4v14H5z M10 5h4v9h-4z M15 5h4v11h-4z"
    }[n.id];
  });
  out.workspaces.forEach(w => {
    w.pick = () => set({...component._route.workspacePatch(w.id), ...close, mobileList:true, mobileQuery:"", mobileSearch:false});
  });
  out.phoneSettings = () => set({...close, settings:true});
  out.phoneDrafts = () => set({...close,lb:"c"});
  out.phoneMenu = () => set({...close, navOpen:!state.navOpen});
  out.phoneSearch = !!state.mobileSearch;
  out.phoneQuery = state.mobileQuery || "";
  out.searchStart = () => {
    set({...close, mobileSearch:true});
    requestAnimationFrame(() => document.querySelector(".phone-search input")?.focus());
  };
  out.searchEnd = () => set({mobileSearch:false, mobileQuery:""});
  out.searchType = e => set({mobileQuery:e.target.value});
  const query = out.phoneQuery.trim().toLowerCase();
  if (list && query) {
    let count = 0;
    for (const [group,rows] of Object.entries(allRows)) {
      const matches = rows.filter(row => [row.key,row.display,row.show,row.nick,row.name].some(v=>v?.toLowerCase().includes(query)));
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
