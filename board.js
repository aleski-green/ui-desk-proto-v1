// Shared by all four themes. The runtime supplies DCLogic when the board mounts.
window.createBoard = function (DCLogic, theme) {
const dark = theme.endsWith("Dark");
const glass = theme.startsWith("Glass");
return class Component extends DCLogic {
componentDidMount() {
this._stopPhone = window.watchPhoneWidth(this);
this._stopMentions = window.listenForMentions(this, dark);
this._dismissSections = window.listenForSectionDismissal(this);
if (window.parent !== window) window.parent.messengerRoutes?.mount(this, theme);
let still = false;
try { still = window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}
if (still) return;
this._faceTimer = setInterval(() => {
const s = this.state || {};
if (s.faceHold) return;
const cur = s.face || 1;
let n = cur;
while (n === cur) n = 1 + Math.floor(Math.random() * 9);
this.setState({ face: n });
}, 2400);
}
componentWillUnmount() { this._stopPhone?.(); this._stopMentions?.(); this._dismissSections?.(); clearInterval(this._faceTimer); }
componentDidUpdate() {
if (this._historyEl && this._historyKey !== this._lastHistoryKey) {
  this._historyEl.scrollTop = 0;
  this._lastHistoryKey = this._historyKey;
}
if (window.parent !== window) window.parent.messengerRoutes?.sync(this);
const marker = this.state.lb === "c" && this.state.cmtPin;
if (marker?.day && marker !== this._lastDayMarker && (!marker.history || window.phoneWidth?.matches) && this._historyEl) {
  const target = Array.from(this._historyEl.querySelectorAll("[data-day]")).find(el => el.dataset.day === marker.day);
  if (target) this._historyEl.scrollTop += target.getBoundingClientRect().top - this._selEl.parentElement.getBoundingClientRect().top - (window.phoneWidth?.matches ? 80 : marker.fy);
}
this._lastDayMarker = marker;
const v = this._calShow, refs = this._calRefs || {};
if (v !== this._calWas) { this._calWas = v; if (v) this._calPosd = Object.assign(this._calPosd || {}, { [v]: false }); }
if (v && refs[v] && !(this._calPosd || {})[v]) { this._calPosd = Object.assign(this._calPosd || {}, { [v]: true }); refs[v].scrollTop = (this._calGeo || {})[v] || 0; }
}
renderVals() {
const p2 = (n) => String(n).padStart(2, "0"), MON3 = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
this._clk = (ms) => { const d = ms ? new Date(ms) : new Date(); return p2(d.getHours()) + ":" + p2(d.getMinutes()); };
this._day = (ms) => { const d = ms ? new Date(ms) : new Date(); return p2(d.getDate()) + "-" + MON3[d.getMonth()] + "-" + d.getFullYear(); };
const F = Object.fromEntries(["fatmah","haruto","yuki","ren","hinata","sora"].map(name => [name, "./avatars/" + name + ".jpg"]));
const st = this.state || {};
const propShut = this.props.collapsed === true || this.props.collapsed === "true";
const shut = st.collapsed === undefined ? propShut : st.collapsed;
const FACES = [{ pre: "(⌐", core: "■_■", post: ")" }, { pre: "(", core: "・ω・", post: ")" }, { pre: "(", core: "・o・", post: ")" }, { pre: "(", core: "・へ・", post: ")" }, { pre: "φ(", core: "・ω・", post: ")" }, { pre: "|", core: "・ω・", post: ")" }, { pre: "(", core: "＾▽＾", post: ")b" }, { pre: "(", core: "・∀・", post: ")ノ" }, { pre: "(", core: "；ω；", post: ")" }, { pre: "(", core: "－ω－", post: ")" }];
const fi = st.faceHold ? 0 : (st.face || 1);
const sec = st.sec || {};
const view = st.view || null;
const fold = Object.assign({ "fatmah.alqaisi": false }, st.fold);
["design-system", "design-mobile", "design-pc", "general", "yuki.amane"].forEach((n) => { if (fold[n] === undefined) fold[n] = !view; });
const leaf = (n, kids) => ({ name: n, unread: 0, weight: 400, kids: kids });
const flat = (list, depth, word, search = false) => list.reduce((acc, t) => {
const has = !!(t.kids && t.kids.length), shutK = !!fold[t.name];
acc.push(Object.assign({}, t, { row: true, depth, gt: ">".repeat(depth), tog: shutK ? ">" : "<", has: has, openK: has && !shutK, carLabel: (shutK ? "Expand " : "Collapse ") + t.name + " " + word, flip: () => this.setState({ fold: Object.assign({}, fold, { [t.name]: !shutK }) }) }));
return has && (!shutK || search) ? acc.concat(flat(t.kids, depth + 1, word, search)) : acc;
}, []);
const ex = {}, tg = {};
const out = {
  deskClass: "desk " + theme, glass,
  mentionClass: dark ? "mention dark" : "mention light",
  tipClass: dark ? "section-tip dark" : "section-tip",
  headerClass: dark ? "header-options dark" : "header-options",
  workspaceClass: dark ? "workspace-options header-options dark" : "workspace-options header-options",
  pingTipClass: dark ? "ping-tip header-options dark" : "ping-tip header-options",
ex, tg,
navOpen: !!st.navOpen, navCls: st.navShut ? "nl off" : st.navOpen ? "nl on" : "nl", navTap: () => this.setState({ navOpen: st.navShut ? true : !st.navOpen, navShut: false }), navOut: () => { if (st.navShut) this.setState({ navShut: false }); },
open: !shut,
shut: shut,
toggle: () => this.setState({ collapsed: !shut }),
facePre: FACES[fi].pre, faceCore: FACES[fi].core, facePost: FACES[fi].post,
faceIn: () => this.setState({ faceHold: true }), faceOut: () => this.setState({ faceHold: false }),
nav: [
{ id: "inbox", ab: "in", title: "inbox", label: "inbox, 4 unread", dot: true },
{ id: "calendar", ab: "ca", title: "calendar", label: "calendar", dot: false },
{ id: "boards", ab: "bo", title: "board", label: "board", dot: false },
{ id: "apps", ab: "ap", title: "apps", label: "apps", dot: false },
{ id: "files", ab: "fi", title: "files", label: "files", dot: false }
].map((n) => { const on = (st.nav || "inbox") === n.id; return Object.assign(n, { cls: on ? "nb on" : "nb", bg: on ? "var(--nav-active)" : "var(--rail)", ink: on ? "var(--ink)" : "var(--muted)", pick: (header) => { this.setState({ nav: n.id, navOpen: false, navShut: header !== true, headerPinned:false, headerHover:false, settings:false, prof: false }); if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); } }); }),
me: F.fatmah,
pins: [
{ sig: "#", name: "launch-room", meta: "12 new" },
{ sig: "$", name: "Relay cutover checklist", meta: "5 of 8" },
{ sig: "@", name: "Hinata Mizuno", meta: "typing" },
{ sig: "::", name: "invoice-bot", meta: "" },
{ sig: "::", name: "meeting-notes", meta: "" }
],
projs: [
{ name: "onboarding-flow", unread: 0, weight: 400 },
{ name: "design-system", unread: 0, weight: 400, kids: [
leaf("design-mobile", [leaf("ios-ui"), leaf("android-ui")]),
leaf("design-pc", [leaf("windows-ui"), leaf("macos-ui"), leaf("design-other-os")])
] },
{ name: "relay-cutover", unread: 2, weight: 600 },
{ name: "mobile-beta", unread: 0, weight: 400 },
leaf("p2p-relay"), leaf("docs-site")
],
sapps: [
{ name: "invoice-bot", unread: 0, weight: 400 },
{ name: "meeting-notes", unread: 0, weight: 400 },
{ name: "standup-digest", unread: 0, weight: 400 },
{ name: "release-notes", unread: 1, weight: 600 },
leaf("deploy-watch"), leaf("time-off")
],
threads: [
{ name: "relay-ops", unread: 0, weight: 400 },
{ name: "general", unread: 0, weight: 400, kids: [leaf("team"), leaf("offtop")] },
{ name: "p2p-core", unread: 0, weight: 600 },
{ name: "design-crit", unread: 3, weight: 600 },
leaf("launch-room"), leaf("qa-triage"), leaf("support-desk"), leaf("random")
],
dms: [
{ name: "Haruto Kanzaki", art: F.haruto, tint: "#d6ecfb", state: "online" },
{ name: "Yuki Amane", art: F.yuki, tint: "#fbe58a", state: "online" },
{ name: "Ren Kurosawa", art: F.ren, tint: "#ffffff", state: "away" }
],
peers: [
{ name: "agent·7f3a", kaoLong: "^・ω・^", tint: "#ffffff", route: "direct" },
{ name: "agent·c21e", kaoLong: "◎ω◎", tint: "#d6ecfb", route: "relay" }
],
msgs: [
{ face: true, peer: false, name: "Haruto Kanzaki", time: "10:02", art: F.haruto, tint: "#d6ecfb", text: "Direct links have held at three hops since the mailbox change. Is anyone still falling back to the relay on mobile?" },
{ face: true, peer: false, name: "Yuki Amane", time: "10:05", art: F.yuki, tint: "#fbe58a", text: "Only on hotel wifi. The relay mailbox kept two messages for me overnight and delivered them in order this morning.", react: true },
{ face: true, peer: false, name: "Fatmah AQ", time: "10:09", art: F.fatmah, tint: "var(--rose)", text: "Good. I left a note on the peer list so we can settle how agents look.", note: true },
{ face: true, peer: false, name: "Ren Kurosawa", time: "10:14", art: F.ren, tint: "#ffffff", text: "Agreed. I will take the key exchange screen, the draft is attached.", file: true },
{ face: false, peer: true, name: "agent·7f3a", time: "10:20", kao: "・ω・", tint: "#ffffff", text: "Joining from outside the org. Is this room sealed end to end?" },
{ face: true, peer: false, name: "Hinata Mizuno", time: "10:22", art: F.hinata, tint: "var(--rose)", text: "Yes. Keys stay on your device and the relay only ever holds sealed envelopes." }
]
};
const workspacePatch = window.workspacePicker(this, st, out);
const sx = {}, scar = {}; out.sx = sx; out.scar = scar;
const groupNames = { projs: "Projs", threads: "Threads", dms: out.peopleTitle, sapps: "Bots" };
out.ttl = {...groupNames};
out.vis = {}; out.bk = {}; out.controls = {};
for (const k of ["favs", "projs", "threads", "dms", "sapps"]) {
  const focused = view?.sec === k;
  out.vis[k] = !view || focused;
  out.bk[k] = focused;
  out.controls[k] = !view;
  ex[k] = focused || (!view && !sec[k]);
  sx[k] = () => this.setState({sec:{...sec, [k]:!sec[k]}});
  scar[k] = sec[k] ? ">" : "<";
  const parent = focused && view.path.length ? {sec:k, path:view.path.slice(0,-1)} : null;
  tg[k] = () => this.setState({settings:false, prof:false, peek:true, view:focused ? parent : {sec:k, path:[]}});
  if (parent && (k === "projs" || k === "threads")) out.ttl[k] = view.path.at(-1);
}
const slug = (s) => s === "Fatmah AQ" ? "fatmah.alqaisi" : s.toLowerCase().split(" ").join(".");
out.pins.forEach((p) => { if (p.sig === "@") p.name = slug(p.name); });
const agentNo = { "7f3a": "n13", "c21e": "n27" };
const MYA = window.myAgents;
const agentEv = st.agentEv || { n204: 2 }, anS = st.an || {};
const anOf = a => ({...a, ...anS[a.n]});
const identity = window.chatIdentity(st, MYA, this);
const sender = identity.sender;
const sidebar = window.chatSidebar(this, st, out.pins, dark, identity, out.nav);
out.pins = sidebar.pins;
out.pins.forEach(p => {
  const agent = p.sig.endsWith("):");
  p.sign = agent ? "@>" : p.sig;
  p.marker = identity.marker(p.key);
});
for (const [section, sig] of Object.entries({projs:"$", threads:"#", sapps:"::"})) {
  out[section] = sidebar.group(out[section], section, r => ({sig, name:r.name}));
}
const fz = !!out.bk.favs;
Object.assign(out, {
  favPad: fz ? "0" : "4px", favBg: fz ? "transparent" : "var(--pin-bg)",
  favSh: fz ? "none" : "var(--pin-shadow)", favH: fz ? "32px" : "34px",
  favPx: fz ? "14px" : "10px", favFs: fz ? "13px" : "14px", favInk: fz ? "var(--muted)" : "inherit"
});
out.pins.forEach((p) => { p.row = true; p.rowCls = fz ? "lr" : "fr"; p.rowPad = fz ? "14px" : "10px"; p.rowWt = fz ? 400 : 500; p.rowMt = fz ? "0" : "2px"; });
const rawT = { projs: out.projs, threads: out.threads, sapps: out.sapps };
out.projs = flat(out.projs, 0, "subprojects"); out.threads = flat(out.threads, 0, "subthreads"); out.sapps = flat(out.sapps, 0, "");
out.peers.forEach((p) => { p.id = p.name.split("·")[1]; p.kao = p.kaoLong.replace(/[\^｀´]/g, ""); });
const pinNav = (n) => n.cls === "nb on";
out.navSel = out.nav.filter(pinNav);
out.navRest = out.nav.filter((n) => !pinNav(n));
window.headerSections(this, st, out);
out.pins.forEach((p) => { p.ab = p.name.slice(0, 2); });
out.dms.forEach((d) => { d.unread = d.name === "Yuki Amane" ? 1 : 0; });
out.peers.forEach((p) => { p.unread = p.name === "agent·c21e" ? 2 : 0; });
const mk = (list, sig, nm) => list.filter((x) => x.unread).map((x) => ({ sig: sig, ab: (nm ? nm(x) : x.name).slice(0, 2), unread: x.unread }));
const host = "yuki.amane";
out.msgs.forEach((m) => { m.kao = m.peer ? "(" + m.kao + ")" : ""; m.name = m.peer ? ":agent_" + agentNo[m.name.split("·")[1]] : "@" + slug(m.name); });
out.dms.unshift({ name: "Fatmah AQ", self: true, art: F.fatmah, tint: (out.msgs.find((m) => m.art === F.fatmah) || {}).tint || "#fde3ec" });
const tintOf = (art, dflt) => (out.msgs.find((m) => m.art === art) || {}).tint || dflt;
out.dms.push({ name: "Hinata Mizuno", art: F.hinata, tint: tintOf(F.hinata, "#fde3ec") }, { name: "Sora Takeda", art: F.sora, tint: tintOf(F.sora, "#d6ecfb") });
const contacts = [
  ...out.dms.map(d => ({prefix:"@", name:slug(d.name), marker:identity.marker("@"+slug(d.name)), img:d.self && st.pf?.img || d.art})),
  ...MYA.map(a => ({prefix:"@>", id:"agent_"+a.n, name:anOf(a).name || "agent_"+a.n, marker:identity.marker(":agent_"+a.n), kao:anOf(a).kao})),
  ...out.peers.map(p => ({prefix:"@>", name:"agent_"+agentNo[p.id], marker:"", kao:"("+p.kao+")"}))
];
out.dms = sidebar.group(out.dms, "dms", d => ({sig:"@", name:slug(d.name), who:["@" + slug(d.name), "@fatmah.alqaisi"]}));
const dmCards = [], dmRows = [];
out.dms = out.dms.reduce((acc, d) => {
const nm = slug(d.name), has = nm === host || !!d.self, shutA = !!fold[nm];
acc.push(Object.assign(d, { name: "@" + nm, at: "@", me: identity.marker(d.key), nick: nm, real: true, agent: false, has: has, tog: shutA ? ">" : "<", openK: has && !shutA, carLabel: (shutA ? "Expand " : "Collapse ") + nm + " agents", flip: () => this.setState({ fold: Object.assign({}, fold, { [nm]: !shutA }) }) }));
const agents = has ? (d.self ? MYA.map((a) => ({ name: "agent_" + a.n, show: anOf(a).name, colon: "", my: identity.marker(":agent_" + a.n), kao: a.kao, real: false, agent: true, dot: !!agentEv[a.n] })) : out.peers.map((p) => Object.assign({}, p, { name: "agent_" + agentNo[p.id], show: "agent_" + agentNo[p.id], colon: "", my: "", kao: "(" + p.kao + ")", real: false, agent: true }))) : [];
const children = sidebar.group(agents, d.key, r => ({sig:r.kao + ":", name:r.name, who:[r.kao + ":" + r.name, d.key]}));
const self = children.find(r => identity.isSelf(r.key));
if (self) {
  children.splice(children.indexOf(self), 1);
  self.dot = false;
  acc.unshift(self);
  dmCards.unshift(self.chat);
}
d.kids = children;
dmRows.push(d, ...children);
dmCards.push(d.chat, ...children.map(r => r.chat));
if (!children.length) d.has = false;
return shutA ? acc : acc.concat(children);
}, []);
out.unreadAll = [
  ...mk(out.projs, "$"), ...mk(out.threads, "#"),
  ...mk(dmRows.filter(r => r.real), "@", r => r.nick),
  ...mk(dmRows.filter(r => r.agent), ":", r => r.display.replace(/^agent_/, "").replace(/^n(?=\d)/, "")),
  ...mk(out.sapps, "::")
];
const cap = (rows, isTop, sec) => { if (view) return rows; let n = 0, cut = -1; rows.forEach((r, i) => { if (isTop(r)) { n += 1; if (n === 5 && cut < 0) cut = i; } }); return cut < 0 ? rows : rows.slice(0, cut).concat({ dots: true, row: false, real: false, agent: false, open: tg[sec] }); };
const top = (r) => r.depth === 0;
out.pinsShown = cap(out.pins, () => true, "favs");
out.projs = cap(out.projs, top, "projs"); out.threads = cap(out.threads, top, "threads"); out.sapps = cap(out.sapps, top, "sapps");
out.dms = cap(out.dms, (r) => r.real, "dms");
const peek = !!view && st.peek !== false;
const drafts = st.drafts || {}, sent = st.sent || {};
const chat = st.chat || { sig: "#", name: "p2p-core" };
const keyOf = (c) => c.sig + c.name;
const POOLS = {
"$": ["Updated the board: the open cards moved to review.", "Spec draft is in the project folder, section two still needs detail.", "Blocked on the token export, can someone from design-system take a look?", "Milestone review is Thursday. I will post the agenda tonight.", "Merged the spacing fixes, please pull before you continue.", "QA found regressions on the settings screen, all logged.", "Can we split this into two smaller tasks?", "Handoff notes are ready, ping me if anything is unclear."],
"#": ["Morning all. Anything blocking today?", "Sharing the recording from yesterday's call here.", "Reminder: the retro moves to the afternoon this week.", "Has anyone seen the relay timeout on the staging build?", "Good catch, I can reproduce it on my side too.", "Posting the summary so nobody has to scroll back.", "Let's keep this thread for decisions and move chatter to offtop.", "Thanks everyone, closing this one out."],
"::": ["Daily digest is ready for your projects.", "The latest run finished without errors.", "Reminder: items are waiting for your approval.", "Synced the records from your last session.", "A new version is available. Restart the app to update.", "The scheduled report was sent to the team thread.", "Connection restored after a short interruption.", "Nothing new since your last visit."],
"@": ["Do you have five minutes for a quick call?", "Sent you the file, let me know if it opens.", "Sure, I will take a look this afternoon.", "Thanks for covering the review yesterday.", "Running late, start without me.", "That works. See you at the sync.", "Can you double check the wording on the invite?", "Done. I left one comment at the end."],
":": ["Hi, I got the invite link. Is this the right place to ask?", "Thanks, that answers it.", "Can I share this room with a colleague?", "I’ll use this agent for now if that is fine.", "Got it, keys stay on my device.", "Appreciate the quick reply.", "Is the history visible to people who join later?", "Understood, I will read the pinned note first."]
};
const WHO = ["@haruto.kanzaki", "@yuki.amane", "@ren.kurosawa", "@hinata.mizuno"];
const base = out.msgs;
const faceOf = (who) => { const k = who.slice(1).split(".")[0]; const src = base.find((m) => m.art === F[k]); return F[k] ? { face: true, peer: false, art: F[k], tint: src ? src.tint : "#ffffff" } : { face: false, peer: true, kao: "", tint: "transparent" }; };
const conversation = c => identity.direct(c)?.id || keyOf(c);
const draftKey = c => identity.direct(c)?.draft || keyOf(c);
const titleOf = identity.label;
const hist = (c) => {
  if (keyOf(c) === "#p2p-core") return base.map(m => ({ who:m.kao+m.name, time:m.time, text:m.text }));
  const dm = identity.direct(c);
  if (dm?.self) return [];
  const history = dm && window.agentHistory(dm.pair, identity, this._day);
  if (history) return history;
  const h = conversation(c).split("").reduce((a,ch) => a + ch.charCodeAt(0),0);
  const pool = dm ? POOLS[dm.pair.some(p => p.startsWith(":")) ? ":" : "@"] : POOLS[c.sig] || POOLS[":"];
  const who = dm ? dm.pair : c.sig === "::" ? ["::"+c.name] : WHO;
  return [0,1,2,3,4].map(i => ({ who:who[(h+i)%who.length], time:"09:"+String(5+i*11+h%9).padStart(2,"0"), text:pool[(h+i*3)%pool.length] }));
};
const additions = c => (sent[conversation(c)] || []).map(o => ({who:o.sender, time:this._clk(o.at), day:this._day(o.at), text:o.t}));
const last2 = c => hist(c).concat(additions(c)).slice(-2);
const SIG = { projs: "$", threads: "#", sapps: "::" };
const lin = (list) => list.reduce((a, t) => a.concat([t], lin(t.kids || [])), []);
const chatList = [...dmCards, ...Object.values(rawT).flatMap(rows => lin(rows).map(r => r.chat))];
const richText = window.mentionRenderer(this, contacts, chatList);
let items = [];
if (peek) {
if (view.sec === "favs") items = out.pins.map(p => ({...p.chat, pinSection:p.pinSection, tag:p.tag}));
else if (view.sec === "dms") items = dmCards;
else items = lin(rawT[view.sec] || []).map((t) => ({ sig: SIG[view.sec], name: t.name }));
}
const openChat = (c, text, destination = c.pinSection) => { const k = conversation(c); this.setState({ mobileList:false, mobileQuery:"", mobileSearch:false, prof: false, settings:false, peek: false, nav: destination || st.nav || "inbox", chat: { sig: c.sig, name: c.name, who: c.who || null }, drafts: text ? Object.assign({}, drafts, { [draftKey(c)]: "" }) : drafts, sent: text ? Object.assign({}, sent, { [k]: (sent[k] || []).concat({ t: text, at: Date.now(), sender }) }) : sent }); };
out.cards = items.map((c) => { const k = draftKey(c), d = drafts[k] || ""; return { sig: c.sig.endsWith("):") ? "@>" : c.sig, marker: (c.tag || "") + identity.marker(keyOf(c)), name: identity.name(c), msgs: last2(c).map((m) => Object.assign({ name: m.who, kao: "" }, m, faceOf(m.who))), draft: d, hasDraft: !!d, ph: "Message " + titleOf(c), openLabel: "Open " + (c.tag || "") + titleOf(c), open: () => openChat(c), type: (e) => this.setState({ drafts: Object.assign({}, drafts, { [k]: e.target.value }) }), send: (e) => { if (e && e.preventDefault) e.preventDefault(); if (d.trim()) openChat(c, d.trim()); } }; });
out.cardTitle = peek ? ({ favs: "* Pins", projs: "$ Projs", threads: "# Threads", dms: "@ " + out.peopleTitle, sapps: ":: Bots" })[view.sec] : "";
out.cardCount = out.cards.length + " recent chats";
out.chatFlex = peek ? "none" : "flex"; out.cardFlex = peek ? "flex" : "none";
const ck = keyOf(chat);
out.hasChat = !peek;
out.chatSig = chat.sig; out.chatName = identity.name(chat);
if (ck !== "#p2p-core") out.msgs = hist(chat).map((m) => Object.assign({ name: m.who, day: m.day, label: m.label, time: m.time, text: m.text, kao: "" }, faceOf(m.who)));
out.msgs = out.msgs.concat(additions(chat).map(m => Object.assign({name:m.who, kao:""},m,faceOf(m.who))));
out.historyId = draftKey(chat);
this._historyKey = out.historyId + "/" + out.msgs.length;
out.historyRef = el => { this._historyEl = el; };
const draftId = draftKey(chat);
out.composerLabel = "Message " + titleOf(chat);
out.composerPh = window.phoneWidth?.matches && identity.agent(ck) ? titleOf(chat) : out.composerLabel;
out.composerDraft = drafts[draftId] || "";
out.composerText = out.composerDraft || out.composerPh;
out.composerType = e => this.setState({drafts:{...drafts,[draftId]:e.target.value}});
out.composerSend = e => { if (e && e.preventDefault) e.preventDefault(); const d = out.composerDraft.trim(); if (d) openChat(chat,d); };
const boardOn = (st.nav || "inbox") === "boards";
const bKey = peek ? "sec:" + view.sec : ck;
const RING = "M8 2.5a5.5 5.5 0 1 0 0 11a5.5 5.5 0 0 0 0-11z";
const STAT = [{ label: "new", tint: "#e6e6e6", d: RING }, { label: "progress", tint: "#d6ecfb", d: RING + " M8 5v3l2 1.5" }, { label: "submitted", tint: "#fbe58a", d: "M2.5 8l11-5-4 11-2-4.5z" }, { label: "blocked", tint: "#f9bdd0", d: RING + " M4.2 4.2l7.6 7.6" }, { label: "done", tint: "#c5f773", d: RING + " M5.2 8.2l2 2 3.6-4" }];
const GLASS = { tint: "rgba(255,255,255,0.14)", ink: "inherit", ring: "inset 0 1px 0 rgba(255,255,255,0.35), inset 0 0 0 1px rgba(128,128,128,0.35)" };
STAT.forEach((s, i) => { s.ink = "#111111"; s.ring = "none"; if (i === 0) Object.assign(s, GLASS); });
STAT.push({ label: "cancelled", d: RING + " M5.6 5.6l4.8 4.8 M10.4 5.6l-4.8 4.8", tint: GLASS.tint, ink: GLASS.ink, ring: GLASS.ring });
const TODO = ["Review the handshake flow draft", "Reply to the open questions", "Update the spec with the new states", "Check the relay fallback on mobile", "Collect feedback from the last call", "Clean up stale items", "Prepare notes for the sync", "Confirm the release checklist", "Write the summary for the team", "Test the empty state", "Sort out naming for the new section", "Archive what is finished"];
const COLS = ["asap", "sooner", "later"];
const allTbd = st.tbd || {};
const seedTbd = k => {
  const h = k.split("").reduce((a, ch) => a + ch.charCodeAt(0), 0);
  const tasks = identity.agent(k)?.tasks;
  return Object.fromEntries(COLS.map((cn, i) => [cn, [0,1].map(j => {
    const routeIndex = i * 2 + j;
    return {routeIndex, text:tasks?.[routeIndex] ?? TODO[(h + i * 4 + j) % TODO.length], s:(h + i + j * 2) % 5};
  })]));
};
const myTbd = allTbd[bKey] || seedTbd(bKey);
const ICON = { edit: "M3 13l.7-3 6.8-6.8 2.3 2.3L6 12.3z M9.4 4.3l2.3 2.3", move: "M3 8h10 M9 4l4 4-4 4" };
const waitAll = st.tbdWait || {};
const putTbd = (next, extra) => this.setState(Object.assign({ tbdMenu: null, tbd: Object.assign({}, allTbd, { [bKey]: next }) }, extra || {}));
out.cols = COLS.map((cn) => {
const wk = bKey + "|" + cn, list = myTbd[cn];
const withCol = (l) => Object.assign({}, myTbd, { [cn]: l });
const setAt = (i, patch) => withCol(list.map((x, xi) => xi === i ? Object.assign({}, x, patch) : x));
return { name: cn, addLabel: "Add a tbd to " + cn,
draft: !waitAll[wk] && list.some((x) => x.draft), waiting: !!waitAll[wk],
submit: () => { this.setState({ tbdWait: Object.assign({}, waitAll, { [wk]: true }), tbdMenu: null }); setTimeout(() => { const s2 = this.state || {}; const all2 = s2.tbd || {}; const b2 = all2[bKey] || myTbd; this.setState({ tbdWait: Object.assign({}, s2.tbdWait, { [wk]: false }), tbd: Object.assign({}, all2, { [bKey]: Object.assign({}, b2, { [cn]: (b2[cn] || []).map((x) => Object.assign({}, x, { draft: false })) }) }) }); }, 2200); },
newText: (st.tbdNew || {})[wk] || "", typeNew: (e) => this.setState({ tbdNew: Object.assign({}, st.tbdNew, { [wk]: e.target.value }) }),
add: (e) => { if (e && e.preventDefault) e.preventDefault(); const v = ((st.tbdNew || {})[wk] || "").trim(); if (!v) return; putTbd(withCol(list.concat({ text: v, s: 0, draft: true })), { tbdNew: Object.assign({}, st.tbdNew, { [wk]: "" }) }); },
items: list.map((t, i) => { const mk = wk + "|" + i, open = st.tbdMenu === mk, editing = st.tbdEdit === mk, sd = STAT[t.s];
const act = (label, d, look, pick) => ({ label: label, d: d, tint: look.tint, ink: look.ink, ring: look.ring, weight: 400, pick: pick });
return { text: t.text || "New tbd", parts:richText(t.text), d: sd.d, tint: sd.tint, ink: sd.ink, ring: sd.ring, label: sd.label, statusLabel: "Status: " + sd.label + ". Open actions", menu: open, view: !editing, editing: editing, isDraft: !!t.draft && !editing, deco: t.s === 5 ? "line-through" : "none", fade: t.s === 5 ? 0.55 : 1,
editText: editing ? (st.tbdText || "") : "",
type: (e) => this.setState({ tbdText: e.target.value }),
save: (e) => { if (e && e.preventDefault) e.preventDefault(); putTbd(setAt(i, { text: (st.tbdText || "").trim() || t.text || "New tbd", draft: true }), { tbdEdit: null, tbdText: "" }); },
next: () => this.setState({ tbdMenu: open ? null : mk }),
opts: [
act("edit", ICON.edit, GLASS, () => this.setState({ tbdMenu: null, tbdEdit: mk, tbdText: t.text || "" })),
act("mark as done", STAT[4].d, STAT[4], () => putTbd(setAt(i, { s: 4 }))),
act("block", STAT[3].d, STAT[3], () => putTbd(setAt(i, { s: 3 }))),
act("cancel", STAT[5].d, GLASS, () => putTbd(setAt(i, { s: 5 })))
].concat(COLS.filter((x) => x !== cn).map((oc) => act("move to " + oc, ICON.move, GLASS, () => putTbd(Object.assign({}, myTbd, { [cn]: list.filter((x, xi) => xi !== i), [oc]: myTbd[oc].concat(t) }))))) }; }) }; });
out.boardSig = peek ? out.cardTitle.split(" ")[0] : chat.sig; out.boardName = peek ? out.cardTitle.split(" ").slice(1).join(" ") : out.chatName;
if (peek) { out.chatSig = out.boardSig; out.chatName = out.boardName; }
out.boardFlex = boardOn ? "flex" : "none";
if (boardOn) { out.chatFlex = "none"; out.cardFlex = "none"; }
const POPBG = "var(--popup)", PINKTXT = dark ? "#f08fb0" : "#b03a6b";
const calOn = (st.nav || "inbox") === "calendar";
const pad2 = (n) => String(n).padStart(2, "0");
const ymd = (d) => d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate());
const addD = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const nowD = new Date(); const today = new Date(nowD.getFullYear(), nowD.getMonth(), nowD.getDate()); const tKey = ymd(today);
const at = st.calAt ? new Date(st.calAt) : today;
const cv = st.calView || "month";
const MON = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const WD = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const dow = (d) => (d.getDay() + 6) % 7;
const hm = (h) => pad2(Math.floor(h)) + ":" + (h % 1 ? "30" : "00");
const dayLabel = (d) => WD[dow(d)] + " " + d.getDate() + " " + MON[d.getMonth()].slice(0, 3);
const AW = ["Await review from @haruto.kanzaki", "Await reply on the relay spec", "Await sign-off on the release checklist", "Await build from ::deploy-watch", "Await answer from @>agent_n13", "Await feedback from #design-crit"];
const allAw = st.awaits || {};
const seedDay = st.calendarBase ? new Date(st.calendarBase) : today;
const seedAw = (k) => { const tasks = identity.agent(k)?.tasks; const h = k.split("").reduce((a, ch) => a + ch.charCodeAt(0), 0); return [[-3, 10], [0, 14], [2, 9], [9, 16]].map((p, i) => ({ id: "s" + i, title: tasks?.[i] ?? AW[(h + i * 5) % AW.length], day: ymd(addD(seedDay, p[0])), start: p[1], dur: 1 })); };
const myAw = allAw[bKey] || seedAw(bKey);
const byDay = {}; myAw.forEach((a) => { (byDay[a.day] = byDay[a.day] || []).push(a); });
const selAw = myAw.find((a) => a.id === st.calSel) || null;
const nw = st.calNew || null;
const popFor = (key, when, right) => nw && nw.key === key ? { pop: true, popBg: POPBG, popL: right ? "auto" : "4px", popR: right ? "4px" : "auto", popWhen: when, popTitle: st.calTitle || "", popType: (e) => this.setState({ calTitle: e.target.value }), popCancel: () => this.setState({ calNew: null, calTitle: "" }), popAdd: (e) => { if (e && e.preventDefault) e.preventDefault(); const v = (st.calTitle || "").trim() || "New await"; this.setState({ calNew: null, calTitle: "", awaits: Object.assign({}, allAw, { [bKey]: myAw.concat({ id: "u" + myAw.length, title: v, day: nw.day, start: nw.start, dur: 1 }) }) }); } } : { pop: false };
const openNew = (day, start, key) => () => this.setState({ calNew: nw && nw.key === key ? null : { key: key, day: day, start: start }, calTitle: "" });
const awView = (a) => ({ title: a.title, parts:richText(a.title), time: hm(a.start), pick: () => this.setState({ calSel: a.id }) });
const m0 = new Date(at.getFullYear(), at.getMonth(), 1);
const gridStart = addD(m0, -dow(m0));
const RH = 44;
const wkStart = addD(at, -dow(at));
out.calWd = WD.map((w, i) => ({ w: w, op: i > 4 ? 0.6 : 1 }));
out.selTitle = selAw ? selAw.title : "No await selected";
out.selWhen = selAw ? dayLabel(new Date(selAw.day + "T00:00:00")) + " · " + hm(selAw.start) + "–" + hm(selAw.start + selAw.dur) : "";
out.calFlex = calOn ? "flex" : "none";
out.calMonth = cv === "month" ? "flex" : "none"; out.calGrid = cv === "week" || cv === "day" ? "flex" : "none"; out.calYearD = cv === "year" ? "block" : "none"; out.calSide = cv === "day" ? "flex" : "none";
if (calOn) { out.chatFlex = "none"; out.cardFlex = "none"; out.boardFlex = "none"; }
const WKH = 104, DBH = 24 * RH + 32, YRH = 580;
const rng = st.calRng || {};
const HRS = Array.from({ length: 24 }, (x, i) => ({ label: hm(i) }));
const colOf = (d, ci) => { const k = ymd(d), isT = k === tKey; return { head: WD[dow(d)] + " " + d.getDate() + " " + MON[d.getMonth()].slice(0, 3), hInk: isT ? "#111111" : "inherit", hBg: isT ? "#f08fb0" : "transparent", bg: dow(d) > 4 ? "rgba(128,128,128,0.07)" : "transparent", slots: Array.from({ length: 24 }, (x, i) => { const key = "t|" + k + "|" + i; return Object.assign({ label: "New await " + dayLabel(d) + " " + hm(i), pick: openNew(k, i, key) }, popFor(key, dayLabel(d) + " · " + hm(i) + "–" + hm(i + 1), ci > 3)); }), awaits: (byDay[k] || []).map((a) => Object.assign(awView(a), { top: (a.start * RH + 2) + "px", h: (a.dur * RH - 4) + "px" })) }; };
{
const HALF = { month: 4000, tg: 2000, year: 400 }, UH = { month: WKH, tg: DBH, year: YRH }, SPAN = { month: [3, 11], tg: [1, 2], year: [1, 2] };
const ix = (k) => (rng[k] && rng[k].idx) || 0;
const vk = cv === "month" ? "month" : cv === "year" ? "year" : "tg";
const win = (k) => ({ lo: ix(k) - SPAN[k][0], hi: ix(k) + SPAN[k][1] });
const pads = (k) => { const w = win(k); return [((w.lo + HALF[k]) * UH[k]) + "px", ((HALF[k] - w.hi - 1) * UH[k]) + "px"]; };
const onScr = (k) => (e) => { const i = Math.floor(e.currentTarget.scrollTop / UH[k]) - HALF[k]; if (i !== ix(k)) this.setState({ calRng: Object.assign({}, rng, { [k]: { idx: i } }) }); };
const refOf = (k) => (el) => { if (el) this._calRefs = Object.assign(this._calRefs || {}, { [k]: el }); };
const reset = (k) => { this._calPosd = Object.assign(this._calPosd || {}, { [k]: false }); };
this._calShow = calOn ? vk : null;
this._calGeo = { month: (ix("month") + HALF.month) * WKH, tg: (ix("tg") + HALF.tg) * DBH + 308, year: (ix("year") + HALF.year) * YRH };
const wM = win("month"), wT = win("tg"), wY = win("year"), iT = ix("tg");
const fo = addD(gridStart, ix("month") * 7 + 10), fm = fo.getMonth();
out.calWeeks = cv === "month" ? Array.from({ length: wM.hi - wM.lo + 1 }, (x, j) => { const w = wM.lo + j; return { days: [0, 1, 2, 3, 4, 5, 6].map((i) => { const d = addD(gridStart, w * 7 + i), k = ymd(d), isT = k === tKey, key = "m|" + k; return Object.assign({ n: d.getDate() === 1 ? "1 " + MON[d.getMonth()].slice(0, 3) : d.getDate(), op: d.getMonth() === fm ? 1 : 0.38, bg: i > 4 ? "rgba(128,128,128,0.07)" : "transparent", nBg: isT ? "#f08fb0" : "transparent", nInk: isT ? "#111111" : "inherit", label: "New await on " + dayLabel(d), pick: openNew(k, 10, key), awaits: (byDay[k] || []).map(awView) }, popFor(key, dayLabel(d) + " · 10:00–11:00", i > 3)); }) }; }) : [];
out.calBlocks = vk === "tg" ? Array.from({ length: wT.hi - wT.lo + 1 }, (x, j) => { const bi = wT.lo + j; const ds = cv === "day" ? [addD(at, bi)] : [0, 1, 2, 3, 4, 5, 6].map((i) => addD(wkStart, bi * 7 + i)); return { hdBg: POPBG, hours: HRS, cols: ds.map(colOf) }; }) : [];
out.calYears = cv === "year" ? Array.from({ length: wY.hi - wY.lo + 1 }, (x, j) => { const yr = at.getFullYear() + wY.lo + j; return { name: String(yr), months: MON.map((nm, mi) => { const f = new Date(yr, mi, 1), gs = addD(f, -dow(f)); return { name: nm, ink: PINKTXT, pick: () => { reset("month"); this.setState({ calView: "month", calAt: f.getTime(), calRng: Object.assign({}, rng, { month: null }) }); }, cells: Array.from({ length: 42 }, (x2, i) => { const d = addD(gs, i), isT = ymd(d) === tKey && d.getMonth() === mi; return { n: d.getDate(), op: d.getMonth() === mi ? 1 : 0.3, bg: isT ? "#f08fb0" : "transparent", ink: isT ? "#111111" : "inherit" }; }) }; }) }; }) : [];
out.calHead = vk === "tg" ? (cv === "day" ? [addD(at, iT)] : [0, 1, 2, 3, 4, 5, 6].map((i) => addD(wkStart, iT * 7 + i))).map((d) => { const isT = ymd(d) === tKey; return { wd: WD[dow(d)], num: d.getDate(), hBg: isT ? "#f08fb0" : "transparent", hInk: isT ? "#111111" : "inherit" }; }) : [];
const pm = pads("month"), pt = pads("tg"), py = pads("year");
out.calPadT = pm[0]; out.calPadB = pm[1]; out.tgPadT = pt[0]; out.tgPadB = pt[1]; out.yrPadT = py[0]; out.yrPadB = py[1];
out.calScroll = onScr("month"); out.tgScroll = onScr("tg"); out.yrScroll = onScr("year");
out.mRef = refOf("month"); out.tgRef = refOf("tg"); out.yRef = refOf("year");
const fD = cv === "day" ? addD(at, iT) : addD(wkStart, iT * 7 + 3), fY = at.getFullYear() + ix("year");
out.calT1 = cv === "year" ? "" : cv === "month" ? MON[fm] : cv === "day" ? fD.getDate() + " " + MON[fD.getMonth()] : MON[fD.getMonth()];
out.calT2 = String(cv === "year" ? fY : cv === "month" ? fo.getFullYear() : fD.getFullYear());
const jmp = (d) => () => { reset(vk); this.setState({ calAt: d.getTime(), calNew: null, calRng: Object.assign({}, rng, { [vk]: null }) }); };
const stp = (dir) => cv === "year" ? new Date(fY + dir, 0, 1) : cv === "month" ? new Date(fo.getFullYear(), fm + dir, 1) : cv === "week" ? addD(wkStart, (iT + dir) * 7) : addD(at, iT + dir);
out.calPrev = jmp(stp(-1)); out.calNext = jmp(stp(1)); out.calToday = jmp(today);
out.calViews = [["day", "Day"], ["week", "Week"], ["month", "Month"], ["year", "Year"]].map((v) => ({ label: v[1], bg: cv === v[0] ? "rgba(128,128,128,0.32)" : "transparent", weight: cv === v[0] ? 600 : 400, pick: () => { reset("tg"); this.setState({ calView: v[0], calNew: null, calRng: Object.assign({}, rng, { tg: null }) }); } }));
}
const profileSelection = (who, sections) => {
  const active = window.chatIdentity({who}, MYA);
  const self = dmCards.find(c => active.isSelf(keyOf(c)));
  return {mobileList:false, mobileSearch:false, mobileQuery:"", chat:self, nav:"inbox", view:null, peek:false, sec:{...sections, dms:false}};
};
this._route = {
  profileSelection, workspacePatch, sections:out.nav, agents:MYA,
  chat, fold, previews: new Map(), date: ymd(at), calendarBase: ymd(seedDay), rows:[...out.pinsShown,...out.projs,...out.threads,...out.dms,...out.sapps],
  chats: [...chatList, ...sidebar.pins.map(p => p.chat)]
};
{
this._route.tasks = out.cols;
this._route.seedTasks = seedTbd;
this._route.context = bKey;
const ov = st.ov || null;
const ovGeo = () => { let g = { l: 80, t: 8, r: 8, b: 8 }; try { const a = document.querySelector("aside[aria-label^='Conversations']"), m = document.querySelector("main"), b = a.parentElement.getBoundingClientRect(), ar = a.getBoundingClientRect(), mr = m.getBoundingClientRect(); g = { l: Math.round(ar.left - b.left), t: Math.round(ar.top - b.top), r: Math.round(b.right - mr.right), b: Math.round(b.bottom - mr.bottom) }; } catch (err) {} return g; };
const previews = this._route.previews;
const ovItem = (it, routeId = it.name) => {
  const open = () => this.setState({ ov: Object.assign({routeId}, it, ovGeo()), ovText: "" });
  previews.set(it.kind + "/" + routeId, open);
  return open;
};
this._ovItem = ovItem;
const ovOpen = ovItem({ name: "handshake-flow.pdf", kind: "file", ext: "pdf" });
out.msgs = (out.msgs || []).map((m) => m.file ? Object.assign({}, m, { openFile: ovOpen }) : m);
(out.cols || []).forEach((col) => (col.items || []).forEach((t, index) => { t.open = ovItem({ name: t.text, kind: "tbd", status: t.label, col: col.name }, col.name + "-" + index); t.openLabel = "Open tbd: " + t.text; }));
out.ovOn = !!ov; out.ovClose = () => this.setState({ ov: null });
out.ovL = (ov ? ov.l : 80) + "px"; out.ovT = (ov ? ov.t : 8) + "px"; out.ovR = (ov ? ov.r : 8) + "px"; out.ovB = (ov ? ov.b : 8) + "px";
out.ovBg = dark ? "rgba(24,25,32,0.72)" : "rgba(255,255,255,0.72)";
const ovNm = ov ? ov.name : "", ovK = ov ? ov.kind || "file" : "file", ovExt = ov ? ov.ext || "" : "", ovHs = ovNm === "handshake-flow.pdf";
const ovSlug = ovNm.toLowerCase().replace(/[^a-z0-9.]+/g, "-").replace(/^-+|-+$/g, "");
const ovH = ovNm.split("").reduce((a, ch) => a + ch.charCodeAt(0), 0);
out.ovSig = ovK === "tbd" && out.boardSig ? out.boardSig : out.chatSig; out.ovCtx = ovK === "tbd" && out.boardName ? out.boardName : out.chatName; out.ovName = ovNm; out.ovThread = "file-chat-" + ovSlug; out.ovPh = "Message #" + out.ovThread;
const OVICO = { file: "M4 2h5l3 3v9H4z M9 2v3h3", tbd: "M8 2.5a5.5 5.5 0 1 0 0 11a5.5 5.5 0 0 0 0-11z M5.2 8.2l2 2 3.6-4", app: "M2.5 2.5h4.5v4.5h-4.5z M9 2.5h4.5v4.5H9z M2.5 9h4.5v4.5h-4.5z M9 9h4.5v4.5H9z" };
out.ovIco = OVICO[ovK] || OVICO.file;
const ovChatOn = st.ovChat !== false;
out.ovChatFlex = ovChatOn ? "flex" : "none"; out.ovChatTap = () => this.setState({ ovChat: !ovChatOn }); out.ovChatLabel = ovChatOn ? "Collapse file chat" : "Expand file chat"; out.ovChatExp = ovChatOn ? "true" : "false"; out.ovChatBg = ovChatOn ? "rgba(128,128,128,0.26)" : "transparent";
const ovFace = (w) => typeof faceOf === "function" ? faceOf(w) : { face: false, peer: true, art: "", tint: "transparent" };
const ovSentAll = st.ovSent && !Array.isArray(st.ovSent) ? st.ovSent : {}, ovMine = ovSentAll[ovNm] || [];
const ovSeed = ovHs ? [["@ren.kurosawa", "10:14", "Draft of the handshake flow. Page 2 is the part I am least sure about."], ["@yuki.amane", "10:19", "The hello step reads well. Can the one-time key expire after a day?"], ["@haruto.kanzaki", "10:26", "Relay fallback needs a diagram like the one on page 1."], ["@hinata.mizuno", "10:31", "Agreed. I will add it and mark the open questions."]]
: ovK === "tbd" ? [["@haruto.kanzaki", "09:40", "I can pick this one up."], ["@yuki.amane", "09:52", "Thanks. It is " + (ov ? ov.status : "") + " in " + (ov ? ov.col : "") + " for now."]]
: ovK === "app" ? [["@hinata.mizuno", "11:05", "Added this app to the space."], ["@ren.kurosawa", "11:12", "Tried it once, works for me."]]
: [["@ren.kurosawa", "10:14", "Uploaded " + ovNm + "."], ["@yuki.amane", "10:19", "Thanks, I will look at it today."]];
const ovTh = ovSeed.concat(ovMine.map((t) => { const o = typeof t === "string" ? { t: t, at: null } : t; return [o.sender || "@fatmah.alqaisi", this._clk(o.at), o.t, this._day(o.at)]; }));
out.ovMsgs = ovTh.map((m) => Object.assign({ name: m[0], time: m[1], text: m[2], day: m[3] }, ovFace(m[0])));
out.ovText = st.ovText || ""; out.ovType = (e) => this.setState({ ovText: e.target.value });
out.ovSend = (e) => { if (e && e.preventDefault) e.preventDefault(); const t = (st.ovText || "").trim(); if (t) this.setState({ ovSent: Object.assign({}, ovSentAll, { [ovNm]: ovMine.concat([{ t: t, at: Date.now(), sender }]) }), ovText: "" }); };
const ovTints = ["#fde3ec", "#d6ecfb", "#fbe58a", "#c5f773"];
const ovTitle = (n) => { const b = n.replace(/\.[a-z0-9]+$/i, "").replace(/[-_]+/g, " "); return b.charAt(0).toUpperCase() + b.slice(1); };
const ovGrid = (rows) => rows.reduce((acc, r, ri) => acc.concat(r.map((t) => ({ t: t, wt: ri === 0 ? 600 : 400, bg: ri === 0 ? "#f2f2f2" : "transparent" }))), []);
const ovPg = (o) => Object.assign({ t: "", p: [], s: null, minH: "800px" }, o);
const OVTINT = { pdf: "#f9bdd0", doc: "#d6ecfb", md: "#d6ecfb", note: "#d6ecfb", sheet: "#c5f773", png: "#fbe58a", deck: "#fbe58a", m4a: "#e6e6e6", zip: "#e6e6e6", canvas: "#fde3ec", sapp: "#d6ecfb" };
const APPS = { "invoice-bot": "Drafts invoices from a thread and posts them for approval.", "meeting-notes": "Turns a call into notes with decisions and owners.", "standup-digest": "Collects standup replies and posts one summary each morning.", "relay-monitor": "Shows relay mailbox size and delivery delay for this space.", "key-rotator": "Reminds devices to rotate their keys and tracks who has.", "poll-maker": "Posts a quick poll in the chat and counts the answers.", "expense-tracker": "Collects receipts from the thread into one sheet.", "translate": "Translates a message in place for anyone who asks.", "kaomoji-picker": "Picks a kaomoji for agents.", "release-train": "Tracks what ships in the next release and who signs off.", "time-zones": "Shows the local time of everyone in the chat.", "whiteboard": "A shared board for quick sketches during a call." };
const ovMB = ((ovH % 38) + 2) / 10 + " MB";
let ovRaw;
if (ovHs) {
ovRaw = [
ovPg({ t: "Handshake flow", p: ["How two Sapiens4 devices agree on keys before the first message, and what the relay is allowed to see along the way.", "The flow has four steps. Each one is described on the following pages."], s: ["Device A sends a hello with a one-time key", "The relay stores it as a sealed envelope", "Device B answers with its own key", "Both devices derive the session keys"] }),
ovPg({ t: "1. Hello", p: ["Device A creates a one-time key pair and sends the public half together with its identity key. Nothing in the hello is readable by the relay.", "If both devices are online, the hello travels over a direct link. Otherwise it is left in the relay mailbox of device B.", "A hello that is not answered within a day is dropped and the one-time key is discarded."] }),
ovPg({ t: "2. Relay fallback", p: ["The relay only ever holds sealed envelopes. It knows which mailbox an envelope belongs to and when it arrived, and nothing else.", "When device B comes back online it collects its mailbox in order, answers each hello, and the relay deletes the delivered envelopes.", "Direct links are retried in the background; once one holds for three hops the relay is no longer used for that pair."] }),
ovPg({ t: "3. Open questions", p: ["Should a one-time key expire sooner on mobile, where devices sleep for long periods?", "How is an agent shown while the handshake is still in progress?", "Who owns the rollback decision if the relay cutover fails halfway?"] })
];
out.ovMeta = "2.4 MB · 4 pages";
} else if (ovK === "tbd") {
ovRaw = [ovPg({ t: ovNm, minH: "0", p: ["Replies about this tbd go in the chat on the right."], rows: [["Field", "Value"], ["Status", ov ? ov.status : ""], ["Column", ov ? ov.col : ""], ["Space", out.ovSig + out.ovCtx], ["Owner", "@fatmah.alqaisi"]], cols: "140px 1fr" })];
out.ovMeta = "tbd · " + (ov ? ov.status : "");
} else if (ovK === "app") {
const base = ovNm.replace(/\.sapp$/, "");
ovRaw = [ovPg({ t: base, minH: "0", p: [APPS[base] || "An app for this space."], img: "::" + base, imgH: "220px", rows: [["Field", "Value"], ["Installed in", out.ovSig + out.ovCtx], ["Can read", "Messages in this space"], ["Can post", "As the app, marked ::"]], cols: "140px 1fr" })];
out.ovMeta = "app";
} else if (ovExt === "png" || ovExt === "canvas") {
ovRaw = [ovPg({ t: ovTitle(ovNm), minH: "0", img: ovNm, imgH: "420px" })];
out.ovMeta = ovExt === "canvas" ? "canvas" : ovMB;
} else if (ovExt === "sheet") {
ovRaw = [ovPg({ t: ovTitle(ovNm), minH: "0", rows: [["Item", "Owner", "Status"], ["Key exchange screen", "@yuki.amane", "progress"], ["Relay fallback", "@haruto.kanzaki", "submitted"], ["Handshake flow", "@ren.kurosawa", "done"], ["Agents", "@hinata.mizuno", "new"], ["Release notes", "@fatmah.alqaisi", "blocked"]], cols: "1.4fr 1fr 0.8fr" })];
out.ovMeta = ovMB + " · 1 sheet";
} else if (ovExt === "deck") {
ovRaw = [ovTitle(ovNm), "Where we are", "Next steps"].map((t, i) => ovPg({ t: t, minH: "0", img: "Slide " + (i + 1), imgH: "300px" }));
out.ovMeta = ovMB + " · 3 slides";
} else if (ovExt === "m4a") {
ovRaw = [ovPg({ t: ovTitle(ovNm), minH: "0", p: ["Recording, 12 min 40 s."], img: "00:00 / 12:40", imgH: "120px" })];
out.ovMeta = ovMB + " · 12:40";
} else if (window.messengerFiles.noteText.has(ovNm)) {
ovRaw = [ovPg({ t: ovTitle(ovNm), p: [window.messengerFiles.noteText.get(ovNm)] })];
out.ovMeta = "note";
} else if (ovExt === "zip") {
ovRaw = [ovPg({ t: ovTitle(ovNm), minH: "0", rows: [["Name", "Size"], ["device-a.log", "1.2 MB"], ["device-b.log", "1.1 MB"], ["relay.log", "0.6 MB"], ["README.txt", "2 KB"]], cols: "1fr 120px" })];
out.ovMeta = ovMB + " · 4 files";
} else {
ovRaw = [ovPg({ t: ovTitle(ovNm), p: ["Preview of " + ovNm + ".", "Reply in the chat on the right to discuss it with the space."] })];
out.ovMeta = ovMB + " · 1 page";
}
out.ovPages = ovRaw.map((p, i, a) => ({ title: p.t, minH: p.minH, paras: p.p.map((t) => ({ t: t })), hasSteps: !!p.s, steps: (p.s || []).map((t, j) => ({ n: j + 1, t: t, tint: ovTints[j % 4] })), hasImg: !!p.img, imgTxt: p.img || "", imgLabel: "Preview of " + (p.img || ""), imgH: p.imgH || "200px", imgBg: OVTINT[ovExt] || OVTINT.sapp, hasRows: !!p.rows, cells: p.rows ? ovGrid(p.rows) : [], gridCols: p.cols || "1fr", foot: ovNm + " · " + (i + 1) + " / " + a.length }));
}
{
const lb = st.lb || null, lbSet = (p) => this.setState(p);
const drafts = (st.cmtDrafts || ["Who owns the rollback decision?", "Add a health check before switching the relay.", "Pin the runbook in #launch-room."]).map((d) => typeof d === "string" ? { t: d } : d);
const QS = window.agentQuestions;
const qAt = st.qAt || 0, q = QS[qAt] || null, qSel = st.qSel == null ? -1 : st.qSel;
out.lbOpen = lb === "q"; out.lbClose = () => lbSet({ lb: null, cmtAsk: null }); out.lbBg = POPBG;
out.cmtOpen = lb === "c"; out.qOpen = lb === "q";
out.cmtCls = lb === "c" ? "ps on" : "ps";
out.cmtTap = () => lbSet({ lb: lb === "c" ? null : "c", cmtAsk: null });
out.faceTap = () => lbSet({ faceHold: true, lb: lb === "q" ? null : "q", cmtAsk: null });
out.cmtCount = drafts.length; out.cmtBadgeOn = drafts.length > 0;
out.cmtRows = drafts.map((d, i) => { const t = d.t, asking = st.cmtAsk === i; return { day:d.day, history:d.history, n: i + 1, text: t, parts:richText(t), asking: asking, idle: !asking, label: "Delete draft: " + t, pink: PINKTXT, ask: () => lbSet({ cmtAsk: i }), keep: () => lbSet({ cmtAsk: null }), del: () => lbSet({ cmtDrafts: drafts.filter((_, j) => j !== i), cmtAsk: null }) }; });
out.cmtText = st.cmtText || ""; out.cmtType = (e) => lbSet({ cmtText: e.target.value });
out.cmtAdd = (e) => { if (e && e.preventDefault) e.preventDefault(); const t = (st.cmtText || "").trim(); if (t) lbSet({ cmtDrafts: drafts.concat([{ t: t }]), cmtText: "" }); };
out.cmtSend = () => lbSet({ cmtDrafts: [], cmtAsk: null, cmtText: "", cmtPin: null, lb: null });
const selOn = lb === "c", pin = selOn ? (st.cmtPin || null) : null;
this._selOn = selOn;
this._selectionHistory = out.historyId;
out.selectDays = selOn ? "yes" : "no";
out.selRef = this._selRefFn || (this._selRefFn = (el) => { if (el) this._selEl = el; });
if (!selOn && this._selEl) this._selEl.style.display = "none";
out.pinRef = this._pinRefFn || (this._pinRefFn = (el) => { if (el && this._pinFocus) { this._pinFocus = false; el.focus(); } });
if (!this._selInit) {
this._selInit = true;
const skip = (el) => (window.phoneWidth?.matches && this.state.cmtPin?.day) || !el || !el.closest || !!el.closest("nav[aria-label='Sections'], .cu");
const dayTarget = t => !t.closest(".chat-message") && t.closest(".chat-day");
const pickEl = (t) => { const sv = t.closest("svg"); return t.closest("button, article, input, textarea") || (sv ? sv.parentElement : t); };
document.addEventListener("mousemove", (e) => { const f = this._selEl, root = f && f.parentElement; if (!f) return; if (!this._selOn || skip(e.target) || dayTarget(e.target) || !root.contains(e.target) || e.target === root) { f.style.display = "none"; return; } const r = pickEl(e.target).getBoundingClientRect(), b = root.getBoundingClientRect(); f.style.display = "block"; f.style.left = (r.left - b.left) + "px"; f.style.top = (r.top - b.top) + "px"; f.style.width = r.width + "px"; f.style.height = r.height + "px"; }, true);
document.addEventListener("click", (e) => { const f = this._selEl, root = f && f.parentElement; if (!this._selOn || !root || skip(e.target) || !root.contains(e.target) || e.target === root) return; e.preventDefault(); e.stopPropagation(); const day = dayTarget(e.target); const r = (day || pickEl(e.target)).getBoundingClientRect(), b = root.getBoundingClientRect(); this._pinFocus = true; this.setState({ pinText: "", cmtPin: { ...(day && {day:day.dataset.day, history:this._selectionHistory}), x: Math.round(Math.min(e.clientX - b.left, b.width - 250)), y: Math.round(Math.max(e.clientY - b.top, 24)), fx: Math.round(r.left - b.left), fy: Math.round(r.top - b.top), fw: Math.round(r.width), fh: Math.round(r.height) } }); }, true);
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && this._selOn) this.setState(this.state.cmtPin ? { cmtPin: null } : { lb: null }); });
}
const px = (v) => v + "px";
out.commentPins = drafts.map((d, i) => ({ d: d, n: i + 1 })).filter((p) => p.d.x != null && !p.d.day).map((p) => ({ n: p.n, label: "Comment " + p.n + ": " + p.d.t, left: px(p.d.x), top: px(p.d.y - 20), fl: px(p.d.fx), ft: px(p.d.fy), fw: px(p.d.fw), fh: px(p.d.fh), frame: selOn ? "block" : "none" }));
out.pinOn = !!pin; out.pinFrame = pin?.day ? "none" : "block"; out.pinN = drafts.length + 1;
out.pinLeft = px(pin ? pin.x : 0); out.pinTop = px(pin ? pin.y - 20 : 0); out.pinFl = px(pin ? pin.fx : 0); out.pinFt = px(pin ? pin.fy : 0); out.pinFw = px(pin ? pin.fw : 0); out.pinFh = px(pin ? pin.fh : 0);
out.pinText = st.pinText || ""; out.pinType = (e) => lbSet({ pinText: e.target.value });
out.pinSave = (e) => { if (e && e.preventDefault) e.preventDefault(); if (!pin) return; const t = (st.pinText || "").trim(); if (!t) { lbSet({ cmtPin: null }); return; } lbSet({ cmtDrafts: drafts.concat([Object.assign({ t: t }, pin, {history:out.historyId})]), cmtPin: null, pinText: "", ...(out.phone && {lb:null}) }); };
if (q) {
  const agent = anOf(MYA.find(a => a.n === q.from));
  out.qFace = agent.kao;
  out.qMarker = identity.marker(":agent_" + q.from);
  out.qAgent = agent.name;
}
out.qLeft = Math.max(0, QS.length - qAt); out.qBadgeOn = out.qLeft > 0; out.qHas = !!q; out.qNone = !q; out.qTitle = q ? q.t : "";
out.qOpts = q ? q.o.concat(["Skip"]).map((l, i) => { const on = qSel === i; return { label: l, key: i === q.o.length ? "" : "ABCD".charAt(i), bg: on ? "rgba(240,143,176,0.25)" : "rgba(128,128,128,0.16)", ring: on ? "inset 0 0 0 1.5px #f08fb0" : "none", pressed: on ? "true" : "false", pick: () => lbSet({ qSel: i }) }; }) : [];
const notes = st.notes || [];
out.noteCount = notes.length;
window.pingPicker(this, st, out, MYA.map(a => ({...a,...anOf(a),sig:a.kao+":"})), identity);
out.noteRows = notes.map((t, i) => { const asking = st.noteAsk === i; return { text: t, parts:richText(t), asking: asking, idle: !asking, label: "Delete draft: " + t, pink: PINKTXT, ask: () => lbSet({ noteAsk: i }), keep: () => lbSet({ noteAsk: null }), del: () => lbSet({ notes: notes.filter((_, j) => j !== i), noteAsk: null }) }; });
if (!q) { out.qLeft = notes.length; out.qBadgeOn = notes.length > 0; }
out.qFree = st.qFree || ""; out.qFreeType = (e) => lbSet({ qFree: e.target.value });
out.qText = st.qText || ""; out.qType = (e) => lbSet({ qText: e.target.value });
out.qSend = (e) => { if (e && e.preventDefault) e.preventDefault(); if (!q) { const t = (st.qFree || "").trim(); if (t) lbSet({ notes: notes.concat([t]), qFree: "" }); return; } if (qSel < 0) return; lbSet({ qAt: qAt + 1, qSel: null, qText: "", lb: qAt + 1 >= QS.length ? null : "q" }); };
}
{
const flAp = (st.nav || "inbox") === "apps", flOn = flAp || (st.nav || "inbox") === "files", flK = bKey + (flAp ? "|ap" : "");
const flD = flAp ? "M2.5 2.5h5l6 6-5 5-6-6z M5 5.5a.5.5 0 1 0 1 0a.5.5 0 1 0-1 0" : "M2 5a1.5 1.5 0 0 1 1.5-1.5h3l1.5 2h4.5A1.5 1.5 0 0 1 14 7v4.5a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 2 11.5z";
const APT = ["#f9bdd0", "#d6ecfb", "#c5f773", "#fbe58a", "#fde3ec"];
const flAll = st.fl || {}, flS = flAll[flK] || { tab: flAp ? "apps" : "files", path: [] };
const flSet = (patch) => this.setState({ fl: Object.assign({}, flAll, { [flK]: Object.assign({}, flS, patch) }) });
const TINT = { pdf: "#f9bdd0", doc: "#d6ecfb", md: "#d6ecfb", note: "#d6ecfb", sheet: "#c5f773", png: "#fbe58a", deck: "#fbe58a", m4a: "#e6e6e6", zip: "#e6e6e6", canvas: "#fde3ec" };
const library = window.messengerFiles;
const FL = {
...library.catalog,
apps: { folders: ["bots", "automation", "finance", "design-tools"], files: ["invoice-bot", "meeting-notes", "standup-digest", "relay-monitor", "key-rotator", "poll-maker", "expense-tracker", "translate", "kaomoji-picker", "release-train", "time-zones", "whiteboard"].map((n) => [n, "sapp"]) },
};
this._route.files = flS; this._route.catalog = FL;
const flRoot = FL[flS.tab] || FL.files, inFolder = flS.path.length > 0, flCur = inFolder ? flS.path[flS.path.length - 1] : flS.tab;
const hF = (bKey + flCur).split("").reduce((a, ch) => a + ch.charCodeAt(0), 0);
const flRaw = flAp ? (inFolder ? [0,1,2,3].map(i => flRoot.files[(hF + i * 3) % flRoot.files.length]) : flRoot.files)
  : library.contents(flS.tab, flS.path[0]);
out.flFolders = inFolder ? [] : flRoot.folders.map((n) => ({ name: n, d: flD, label: (flAp ? "Open category " : "Open folder ") + n, open: () => flSet({ path: [n] }) }));
out.flTabsDisp = flAp ? "none" : "flex";
out.flFiles = flRaw.map((f, i) => { const nm = flAp ? f[0] + ".sapp" : f[0]; return { name: nm, ext: f[1], tint: flAp ? APT[(hF + i) % 5] : TINT[f[1]] || "#e6e6e6", meta: flAp ? (28 - hF % 4 - i * 2) + " Nov" : library.date(f), openLabel: "Open " + nm, open: this._ovItem ? this._ovItem({ name: nm, kind: flAp ? "app" : "file", ext: f[1] }) : () => {} }; });
out.flName = library.label(flCur); out.flBack = () => { if (inFolder) flSet({ path: flS.path.slice(0, -1) }); }; out.flBackOp = inFolder ? 1 : 0.3;
out.flTabs = library.tabs.map(tab => {
  const selected = flS.tab === tab;
  return { label: library.label(tab), pressed: selected ? "true" : "false",
    bg: selected ? "rgba(128,128,128,0.32)" : "transparent", weight: selected ? 600 : 400,
    pick: () => flSet({tab, path:[]}) };
});
out.flFlex = flOn ? "flex" : "none";
if (flOn) { out.chatFlex = "none"; out.cardFlex = "none"; out.boardFlex = "none"; out.calFlex = "none"; }
}
{
const meLb = (st.lb || null) === "m", who = st.who || null, pf = st.pf || {};
const alone = /\.dc\.html$/.test(location.pathname);
const profOn = st.prof === undefined ? (alone && location.hash === "#profile") : !!st.prof;
const u1 = pf.u1 === undefined ? "fatmah" : pf.u1, u2 = pf.u2 === undefined ? "alqaisi" : pf.u2, uname = u1 + "." + u2;
const meA = MYA.find((a) => a.n === who) || null, anyEv = MYA.some((a) => agentEv[a.n]), anOpen = !!st.meAn;
const meP = meA ? anOf(meA) : null;
const pfSet = (patch) => this.setState({ pf: Object.assign({}, pf, patch) });
out.lbOpen = out.lbOpen || meLb; out.meOpen = meLb;
out.meTap = () => this.setState({ lb: meLb ? null : "m", cmtAsk: null });
out.mePic = !meA; out.meImg = pf.img || F.fatmah; out.meAgent = !!meA; out.meKao = meP ? meP.kao : ""; out.meDot = anyEv;
out.meLabel = (meP ? meP.name : uname) + ", account menu";
const SANS = "'DM Sans', system-ui, sans-serif", MONO = "'DM Mono', monospace";
const row = (o) => Object.assign({ pre: "", my: "", dot: false, tog: "", font: SANS, weight: 400 }, o);
out.meRows = [row({ name: "profile", pick: () => {
  this._reloadOnProfile = true;
  this.setState({ ...profileSelection(who, sec), prof: true, settings:false, ov:null, lb: null });
} })]
.concat(meA ? [row({ name: "login as @" + uname, pick: () => this.setState({ ...(profOn && profileSelection(null, sec)), who: null, lb: null }) })] : [])
.concat([row({ name: "login as agent", tog: anOpen ? "<" : ">", dot: !anOpen && anyEv, pick: () => this.setState({ meAn: !anOpen }) })])
.concat(anOpen ? MYA.map((a) => row({ pre: "@>", my: identity.marker(":agent_" + a.n), name: anOf(a).name, font: MONO, weight: a.n === who ? 600 : 400, dot: !!agentEv[a.n], pick: () => this.setState({ ...(profOn && profileSelection(a.n, sec)), who: a.n, agentEv: Object.assign({}, agentEv, { [a.n]: 0 }), lb: null }) })) : []);
out.pfBack = () => this.setState({ ...profileSelection(who, sec), prof: false });
out.pfUpload = (e) => { const f = e.target.files && e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => this.setState({ pf: Object.assign({}, (this.state || {}).pf, { img: r.result }) }); r.readAsDataURL(f); };
const thNow = st.theme || theme;
out.pfThemes = [["Main", "Mochi light"], ["MainDark", "Mochi dark"], ["Glass", "Glass light"], ["GlassDark", "Glass dark"]].map((v) => { const on = thNow === v[0]; return { mode:v[0], label: v[1], bg: on ? "rgba(128,128,128,0.32)" : "transparent", weight: on ? 600 : 400, pressed: on ? "true" : "false", pick: () => { if (alone && v[0] !== theme) { if (window.parent !== window && window.parent.messengerRoutes) return window.parent.messengerRoutes.switchTheme(v[0]); location.href = "Board.dc.html?theme=" + v[0] + "#profile"; return; } this.setState({ theme: v[0] }); } }; });
out.pfUser = !meA; out.pfAgent = !!meA;
const AID = { n712: "a_2c9e41f07ab35d18", n204: "a_91b7d3e62f0c4a55", n38: "a_5e08c7a1b9d2463f", n561: "a_d47a20f8e1c6b93a" };
out.pfIdLabel = meA ? "aid" : "uid"; out.pfCopyLabel = meA ? "Copy aid" : "Copy uid";
out.pfUid = meA ? AID[meA.n] : "u_7f3a9c21e4b8d056";
const anSet = (patch) => { if (meA) this.setState({ an: Object.assign({}, anS, { [meA.n]: Object.assign({}, anS[meA.n], patch) }) }); };
out.pfKaos = ["(⌐■_■)", "(・ω・)", "(＾▽＾)", "(－ω－)", "(・o・)", "(・∀・)", "(；ω；)", "(・へ・)"].map((k, i) => { const on = !!meP && meP.kao === k; return { kao: k, label: "Agent avatar " + (i + 1), pressed: on ? "true" : "false", ring: on ? "0 0 0 2px " + POPBG + ", 0 0 0 4px #f08fb0" : "inset 0 0 0 1px rgba(128,128,128,0.5)", pick: () => anSet({ kao: k }) }; });
this._route.faces = out.pfKaos.map(item => item.kao);
out.pfAnName = meP ? meP.name : ""; out.pfAnNameType = (e) => anSet({ name: e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, "") });
out.pfAnNote = meP ? meP.note : ""; out.pfAnNoteType = (e) => anSet({ note: e.target.value });
out.pfCopyText = st.pfCopied ? "copied" : "copy";
out.pfCopy = () => { try { if (navigator.clipboard) navigator.clipboard.writeText(out.pfUid).catch(() => {}); } catch (e) {} this.setState({ pfCopied: true }); clearTimeout(this._pfT); this._pfT = setTimeout(() => this.setState({ pfCopied: false }), 1600); };
const clean = (v) => v.toLowerCase().replace(/[^a-z0-9_-]/g, "");
out.pfU1 = u1; out.pfU2 = u2; out.pfU1Type = (e) => pfSet({ u1: clean(e.target.value) }); out.pfU2Type = (e) => pfSet({ u2: clean(e.target.value) });
window.chatSettings(this, st, out, chat, identity, contacts, () => [
  ...WHO, ...(ck === "#p2p-core" ? [":agent_n13"] : []),
  ...(sent[conversation(chat)] || []).map(m => m.sender)
]);
window.accountViewer(this, st, out, profOn);
}
{
const cmdMine = st.cmdMine || ["mark_as_read"];
const CMD = ["rename", "move", "archive", "trash"].concat(cmdMine.map((n) => "_" + n)).concat(["add_command"]);
const cs = st.cmd || null, raw = cs ? cs.v : "", sp = raw.indexOf(" ");
const head = (sp < 0 ? raw.slice(1) : raw.slice(1, sp)).toLowerCase();
const shown = cs && sp < 0 ? CMD.filter((n) => n.indexOf(head) >= 0) : [];
const addMode = !!cs && sp >= 0 && head === "add_command";
const sel = shown.length ? Math.min(Math.max((cs && cs.sel) || 0, 0), shown.length - 1) : 0;
this._cmdShown = shown; this._cmdSel = sel; this._cmdAll = CMD;
const fill = (n) => { const el = this._cmdEl; if (!el) return; const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype; Object.getOwnPropertyDescriptor(proto, "value").set.call(el, n == null ? "" : "/" + n + " "); el.dispatchEvent(new Event("input", { bubbles: true })); el.focus(); };
this._cmdFill = fill;
this._route.commands = CMD;
out.cmdOn = shown.length > 0 || addMode;
out.cmdX = cs ? cs.x : "0px"; out.cmdTop = cs ? cs.top : "auto"; out.cmdBot = cs ? cs.bot : "auto";
out.cmdRows = addMode ? [{ item: false, note: true, text: "Type a name, then Enter adds /_name" }] : shown.map((n, i) => ({ item: true, note: false, name: "/" + n, on: i === sel ? "true" : "false", bg: i === sel ? "rgba(240,143,176,0.25)" : "transparent", pick: (e) => { if (e && e.preventDefault) e.preventDefault(); fill(n); } }));
const tst = st.cmdToast || null;
out.cmdToastOn = !!tst && !out.cmdOn; out.cmdToast = tst ? tst.t : ""; out.cmdTX = tst ? tst.x : "0px"; out.cmdTTop = tst ? tst.top : "auto"; out.cmdTBot = tst ? tst.bot : "auto";
if (!this._cmdInit) {
this._cmdInit = true;
const isField = (el) => !!el && (el.tagName === "TEXTAREA" || (el.tagName === "INPUT" && (el.getAttribute("type") || "text") === "text"));
const inRoot = (el) => { const r = this._selEl && this._selEl.parentElement; return !!r && r.contains(el); };
const geo = (el) => { const root = this._selEl.parentElement, r = el.getBoundingClientRect(), b = root.getBoundingClientRect(); const x = Math.round(Math.max(8, Math.min(r.left - b.left, b.width - 248))); const below = r.bottom - b.top + 250 < b.height; return { x: x + "px", top: below ? Math.round(r.bottom - b.top + 6) + "px" : "auto", bot: below ? "auto" : Math.round(b.bottom - r.top + 6) + "px" }; };
this._commandPosition = geo;
const sync = (el) => { const s = this.state || {}; if (isField(el) && inRoot(el) && el.value.charAt(0) === "/") { this._cmdEl = el; const prev = s.cmd || {}; this.setState({ cmd: Object.assign({ v: el.value, sel: prev.v === el.value ? prev.sel || 0 : 0 }, geo(el)) }); } else if (s.cmd && (!isField(el) || el === this._cmdEl)) this.setState({ cmd: null }); };
const onKey = (e) => {
const el = e.currentTarget, s = this.state || {}, v = el.value, list = this._cmdShown || [];
if (s.cmd && list.length && (e.key === "ArrowDown" || e.key === "ArrowUp")) { e.preventDefault(); const n = list.length, cur = this._cmdSel || 0; this.setState({ cmd: Object.assign({}, s.cmd, { sel: (cur + (e.key === "ArrowDown" ? 1 : n - 1)) % n }) }); return; }
if (e.key === "Escape" && s.cmd) { e.preventDefault(); e.stopPropagation(); this.setState({ cmd: null }); return; }
if ((e.key === "Enter" || e.key === "Tab") && s.cmd && list.length && v.indexOf(" ") < 0) { const n = list[this._cmdSel || 0]; if (e.key === "Tab" || "/" + n !== v) { e.preventDefault(); e.stopPropagation(); this._cmdFill(n); return; } }
if (e.key !== "Enter") return;
const m = /^\/(\S+)\s*(.*)$/.exec(v.trim());
if (!m || (this._cmdAll || []).indexOf(m[1]) < 0) return;
e.preventDefault(); e.stopPropagation();
const g = geo(el); let t;
if (m[1] === "add_command") {
const nm = m[2].toLowerCase().replace(/[^a-z0-9_]+/g, "_").replace(/^_+|_+$/g, "");
if (!nm) return;
const mine = s.cmdMine || ["mark_as_read"], has = mine.indexOf(nm) >= 0;
t = has ? "/_" + nm + " already exists" : "Added /_" + nm;
if (!has) this.setState({ cmdMine: mine.concat(nm) });
} else t = "Ran /" + m[1] + (m[2] ? " " + m[2] : "");
this._cmdFill(null);
this.setState({ cmd: null, cmdToast: Object.assign({ t: t }, g) });
clearTimeout(this._cmdT); this._cmdT = setTimeout(() => this.setState({ cmdToast: null }), 2000);
};
document.addEventListener("input", (e) => { const el = e.target; setTimeout(() => sync(el), 0); });
document.addEventListener("focusin", (e) => { const el = e.target; if (isField(el) && inRoot(el) && !el._cmdKeys) { el._cmdKeys = true; el.addEventListener("keydown", onKey); } setTimeout(() => sync(el), 0); }, true);
document.addEventListener("focusout", () => { setTimeout(() => { if (document.activeElement !== this._cmdEl && (this.state || {}).cmd) this.setState({ cmd: null }); }, 0); }, true);
}
}
for (const r of [...out.projs, ...out.threads, ...out.sapps, ...out.pinsShown, ...out.dms]) {
  if (r.dots) continue;
  r.go = () => openChat(r.chat, null, r.pinSection);
  r.current = !peek && keyOf(r.chat) === ck && (!r.pinSection || r.pinSection === (st.nav || "inbox")) ? "true" : "false";
  if (r.depth !== undefined) r.weight = r.unread ? 600 : 400;
}
{ const td = this._day();
const fx = (m) => {
  const msg = Object.assign({ prefix: "", marker: "", authorFont: "inherit", prefixOpacity: 1 }, m);
  if (m.name?.startsWith("::")) msg.name = "::" + identity.name({sig:"::",name:m.name.slice(2)});
  if (m.name === "@fatmah.alqaisi") return Object.assign(msg, { art:out.meImg, prefix: "@", marker: identity.marker(m.name), name: out.pfU1 + "." + out.pfU2 });
  const match = /^(?!@)(.*?):agent_(\w+)$/.exec(m.name || "");
  if (!match) return msg;
  const mine = identity.agent(m.name);
  const profile = mine && anOf(mine);
  let av = profile ? profile.kao : m.kao || match[1] || "(・ω・)";
  if (av.charAt(0) !== "(") av = "(" + av + ")";
  Object.assign(msg, { face: false, peer: false, agent: true, av, kao: "" });
  return Object.assign(msg, {
    prefix: "@>", prefixOpacity: 0.6, marker: identity.marker(m.name),
    name: profile ? profile.name : "agent_" + match[2], authorFont: "'DM Mono', monospace"
  });
};
const headerIsDM = !peek && !!identity.direct(chat);
out.headerSigDisplay = headerIsDM ? "none" : "inline";
out.headerLabel = headerIsDM ? fx({name:ck}) : {name:out.chatName};
if (headerIsDM && identity.alias(chat)) {
  out.headerLabel.name = (chat.sig === "@" && ck !== "@fatmah.alqaisi" ? "@" : "") + identity.alias(chat);
}
const dd = (l) => (l || []).map((m) => Object.assign(fx(m), { parts: richText(m.text), day: m.day || td }));
out.msgs = dd(out.msgs);
out.msgs.forEach((m,i,list) => {
  m.divider = list[i-1]?.day === m.day ? "" : m.day === td ? "Today" : m.label || m.day;
});
out.chatDays = window.groupChatDays(out, st);
if (window.phoneWidth?.matches) {
  const matches = st.mobileQuery && st.mobileList ? {
    favs:out.pins, dms:dmRows, projs:flat(rawT.projs,0,"subprojects",true), threads:flat(rawT.threads,0,"subthreads",true), sapps:flat(rawT.sapps,0,"",true)
  } : {};
  window.phoneLayout(this, st, out, profileSelection(st.who, sec), matches);
  if (out.phone && st.mobileQuery) for (const row of Object.values(matches).flat()) row.go = () => openChat(row.chat,null,row.pinSection);
}
out.ovMsgs = dd(out.ovMsgs); (out.cards || []).forEach((c) => { c.msgs = dd(c.msgs); }); }
// Search and mobile layout may replace rows or change group visibility.
out.groups = Object.entries({projs:"$", threads:"#", dms:"@", sapps:"::"}).map(([key,sign]) => ({
  sign, rows:out[key], title:out.ttl[key], visible:out.vis[key], back:out.bk[key],
  controls:out.controls[key], focus:tg[key], expanded:ex[key], toggle:sx[key], arrow:scar[key],
  label:"Expand or collapse " + groupNames[key]
}));
return out;
}
};
};
