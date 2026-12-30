// Sample entries are shared by all themes. The "my" tabs filter these same entries.
window.messengerFiles = (() => {
  const tabs = ["files","notes","my-files","my-notes"];
  const label = tab => tab.replace("-", " ");
  const files = [
    ["handshake-flow.pdf","pdf"], ["release-checklist.xlsx","sheet",true],
    ["peer-list.png","png",true], ["standup-recording.m4a","m4a"],
    ["messenger-e2e-logs.zip","zip"], ["onboarding-copy.docx","doc",true],
    ["key-exchange-screen.png","png"], ["relay-cutover-plan.pdf","pdf"],
    ["anon-peers-research.docx","doc",true], ["messenger-concepts","canvas",true],
    ["relay-cutover-plan","doc"], ["standup-digest","sheet"],
    ["launch-review","deck"], ["tbdone-overview","canvas",true], ["release-notes-draft","doc"]
  ];
  const notes = [
    ["relay-mailbox-notes.md","md",false,"On the hotel network, two messages waited in the relay mailbox. Both arrived in order after reconnecting."],
    ["kaomoji-for-anonymous-peers","note",true,"Use the same face for an alias in the sidebar and in chat. Keep the account name out of anonymous message headers."],
    ["handshake-review","note",false,"Check the one-time key expiry on page two. The fallback diagram still needs a second review."],
    ["peer-list-feedback","note",true,"Keep my aliases expanded when I open DMs. Group other aliases under their account in the sidebar."],
    ["launch-follow-up","note",false,"Collect feedback from the mobile beta before the next release review."],
    ["design-crit-actions","note",true,"Check the contrast of the menu on both glass themes and compare the spacing of the chat signs."]
  ];
  const catalog = {
    files:{folders:["specs","recordings","screenshots","exports","boards","decks"], files},
    notes:{folders:[],files:notes},
    "my-files":{folders:[], files:files.filter(f=>f[2])},
    "my-notes":{folders:[], files:notes.filter(f=>f[2])}
  };
  const noteText = new Map(notes.map(n=>[n[0],n[3]]));
  const folders = {
    specs:[files[0],files[1],files[6],files[7]],
    recordings:[files[3]], screenshots:[files[2],files[6]],
    exports:[files[4],files[8],files[11]], boards:[files[9],files[13]], decks:[files[12]]
  };
  catalog["my-files"].folders = catalog.files.folders.filter(n => folders[n].some(f=>f[2]));
  function contents(tab,folder) {
    if (!folder) return catalog[tab].files;
    const items = folders[folder] || [];
    return tab === "my-files" ? items.filter(f=>f[2]) : items;
  }
  function date(entry) {
    const list = entry[3] ? notes : files;
    return (28 - list.indexOf(entry)) + " Nov";
  }
  return {tabs,label,catalog,contents,noteText,date};
})();
