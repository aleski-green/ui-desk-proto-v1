// Run from the repository root with node tests/routes.cjs. No browser or server needed.
const fs=require('fs'), assert=require('node:assert/strict')
global.window=global;global.parent=global; global.innerHeight=900;global.innerWidth=1440
const board={contentDocument:{querySelector(){return null},querySelectorAll(){return []}},contentWindow:{location:{replace(){}}}}
global.document={addEventListener(){},querySelector(){return null},getElementById(){return board}}
global.history={pushState(a,b,h){location.hash=h},replaceState(a,b,h){location.href=new URL(h,location.href).href}}
global.addEventListener=(k,fn)=>global.navigate=fn
const phoneMedia={matches:false}
global.matchMedia=()=>phoneMedia
require(process.cwd()+'/responsive.js')
require(process.cwd()+'/chat-history.js')
require(process.cwd()+'/sidebar.js')
require(process.cwd()+'/files.js')
require(process.cwd()+'/mentions.js')
const js=f=>fs.readFileSync(f,'utf8')
require(process.cwd()+'/board.js')
const template=js('Board.dc.html')
for(const id of ['GlassDark','Glass','MainDark','Main']){
 const C=createBoard(class{props={};state={};setState(p){Object.assign(this.state,p);this.out=this.renderVals();messengerRoutes.sync(this)}},id)
 const transfers=new Map(), refreshes=[]
 global.localStorage={getItem:key=>key==="sapiens4-prototype-theme"?id:null,setItem(){}}
 global.sessionStorage={setItem:(k,v)=>transfers.set(k,v),getItem:k=>transfers.get(k),removeItem:k=>transfers.delete(k)}
 global.location=new URL('https://example.test/#'+id)
 location.replace=url=>refreshes.push(url)
 new Function(js('ui-state.js')+'\n'+js('routes.js'))()
 const mount=()=>{const c=new C();c.out=c.renderVals();messengerRoutes.mount(c,id);return c}
 const base=mount()
 assert.equal(base.out.deskClass,'desk '+id)
 assert.equal(base.out.glass,id.startsWith('Glass'))
 assert.equal(base.out.threads.find(r=>r.name==="p2p-core").weight,400)
 assert.equal(base.out.threads.find(r=>r.name==="design-crit").weight,600)
 assert.equal(base.out.mentionClass,id.endsWith('Dark')?'mention dark':'mention light')
 assert(js(id+'.dc.html').includes('Board.dc.html?theme='+id))
 assert.deepEqual(base.out.groups.map(g=>g.title),['Projs','Threads','Members','Bots'])
 assert.deepEqual(base.out.groups.map(g=>g.sign),['$','#','@','::'])
 const mentionAt=new Function(js('mentions.js')+'\nreturn mentionAt')()
 const suggestions=text=>mentionAt(text,text.length,base.mentions)?.options.map(o=>o.prefix+o.name)
 assert.deepEqual(suggestions('#tea'),['#team'])
 assert.deepEqual(suggestions('$ios'),['$ios-ui'])
 assert.deepEqual(suggestions('::inv'),['::invoice-bot'])
 const render=mentionRenderer({},base.mentions,base.mentions.map(m=>m.chat))
 const sample='Hi @yuki.amane, @>agent_n13! (#team) $ios-ui ::invoice-bot. #unknown mail@yuki.amane'
 const parts=render(sample)
 assert.deepEqual(parts.map(p=>p.label).filter(Boolean),['@yuki.amane','@>agent_n13','#team','$ios-ui','::invoice-bot'])
 assert.equal(parts.map(p=>p.plain+p.label).join(''),sample)
 assert.equal(suggestions('@').length,6)
 assert.equal(suggestions('@>').length,6)
 assert.deepEqual(suggestions('Hi @YU'),['@yuki.amane'])
 assert.deepEqual(suggestions('Hi @yuki.amane @>13'),['@>agent_n13'])
 assert.equal(suggestions('email@example'),undefined)
 assert.equal(suggestions('hello@yu'),undefined)
 assert.equal(mentionAt('Hi @yuki.amane!',6,base.mentions).end,14)
 assert.equal(location.hash,'#/inbox/all/threads/p2p-core')
 location.hash='#/inbox/all/anons/anon_n712?identity=n204&seen=n204'
 navigate()
 assert.equal(location.hash,'#/inbox/all/agents/agent_chifio?identity=n204&seen=n204')
 assert.equal(base.out.headerLabel.name,'agent_chifio')
 assert.equal(base.out.headerLabel.marker,'(peer)')
 location.hash='#'+id+'/files/all/threads/p2p-core/browse/attachments'
 navigate()
 assert.equal(location.hash,'#/files/all/threads/p2p-core/browse/files')
 location.hash='#/inbox/sapps/invoice-bot?theme='+id+'&sidebar=compact'
 navigate()
 assert.equal(location.hash,'#/inbox/bots/invoice-bot?sidebar=compact&theme='+id)
 location.hash='#/inbox/bots/invoice-bot'
 navigate()
 assert.equal(location.hash,'#/inbox/bots/invoice-bot')
 let count=0
 function test(path,check){
  const hash='#/'+path
  location.hash=hash;const c=mount()
  assert.equal(location.hash,hash,path+' => '+location.hash)
  if(check)assert(check(c.out,c.state),path)
  count++
 }
 const root='all/threads/p2p-core'
 location.hash="#/inbox/all/threads/p2p-core/profile?color=e6e6e6"
 navigate()
 assert.equal(location.hash,"#/inbox/all/members/fatmah.alqaisi/profile")
 assert.equal(base.out.meImg,"./avatars/fatmah.jpg")
 assert.equal(typeof base.out.pfUpload,"function")
 assert(!template.includes('aria-label="Avatar color"'))
 const dmPath='#/inbox/all/members/fatmah.alqaisi?sections=open&identity=n204&seen=n204'
 location.hash=dmPath
 navigate()
 assert.equal(base.out.headerLabel.marker,'(my)')
 assert.equal(base.out.dms[0].my,'(me)')
 assert.equal(base.out.dms[0].display,'agent_bildly')
 assert.equal(base.out.dms[1].me,'(my)')
 assert.equal(base.out.dms[2].my,'(peer)')
 assert.deepEqual([...new Set(base.out.msgs.map(m=>m.marker))],['(me)','(my)'])
 const send=text=>{base.out.composerType({target:{value:text}});base.out.composerSend()}
 assert.equal(base.out.msgs.length,105)
 assert.equal(new Set(base.out.msgs.map(m=>m.day)).size,7)
 const dates=base.out.msgs.filter(m=>m.divider).map(m=>m.divider.split(',')[0])
 assert.deepEqual(dates,['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'])
 assert.ok(base.out.chatDays.every(d=>d.messages.length===15))
 const selectedDay=base.out.chatDays[2].date
 location.hash=dmPath.replace('?','/comments?')+'&marker=510,310,420,290,600,1000&day='+selectedDay
 navigate()
 assert.equal(base.out.chatDays[2].marked,'yes')
 assert.ok(location.hash.includes('day='+selectedDay))
 base.out.pinType({target:{value:'Review Wednesday'}})
 base.out.pinSave()
 assert.equal(base.out.chatDays[2].pins.at(-1).text,'Review Wednesday')
 assert.equal(base.out.chatDays[1].pins.length,0)
 assert.equal(base.out.commentPins.length,0)
 base.out.chatDays[2].pins.at(-1).del()
 location.hash=dmPath
 navigate()
 send('hello from n204')
 assert.equal(base.out.msgs.at(-1).divider,'Today')
 base.out.dms[0].go()
 assert.equal(base.out.headerLabel.marker,'(me)')
 assert.equal(base.out.msgs.length,0)
 send('private reminder')
 assert.deepEqual(base.out.msgs.map(m=>m.text),['private reminder'])
 location.hash='#/inbox/all/agents/agent_n204'
 navigate()
 assert.equal(location.hash,'#/inbox/all/agents/agent_bildly')
 assert.equal(base.out.msgs.at(-1).text,'hello from n204')
 assert.equal(base.out.msgs.at(-1).marker,'(my)')
 assert(!base.out.msgs.some(m=>m.text==='private reminder'))
 send('reply from Fatmah')
 location.hash=dmPath
 navigate()
 assert.equal(base.out.msgs.at(-1).text,'reply from Fatmah')
 assert.equal(base.out.msgs.at(-1).marker,'(my)')
 location.hash='#/inbox/all/threads/p2p-core'
 navigate()
 const names={agent_n712:'agent_chifio',agent_n204:'agent_bildly',agent_n38:'agent_este',agent_n561:'agent_curio'}
 const topics=['handoff','message ID','duplicate','interviews']
 for(const [i,[key,name]] of Object.entries(names).entries()){
  assert.deepEqual(suggestions('@>'+name.slice(6)),['@>'+name])
  const path='all/agents/'+name
  test('inbox/'+path,o=>o.headerLabel.name===name && o.composerPh.endsWith(name) &&
    o.msgs.some(m=>m.name===name && m.text.includes(topics[i])))
  test('board/'+path,o=>o.boardName===name && o.cols[0].items[0].text===myAgents[i].tasks[0])
  test('inbox/'+path+'/profile?identity='+key.slice(6),o=>o.pfAnName===name && o.pfAnNote.length>30)
  test('inbox/'+path+'/chat-settings',o=>o.chatHandle==='@>'+name && o.chatMembers.some(p=>p.name===name))
 }
 const currentRows=o=>[...o.threads,...o.dms,...o.pinsShown,...o.sapps,...o.projs].filter(r=>r.current==='true')
 for(const a of myAgents) for(const b of myAgents.filter(b=>b.n>a.n)){
  const exchange = (from,to) => {
   location.hash='#/inbox/all/agents/'+to.name+'?identity='+from.n
   const msgs=mount().out.msgs
   assert.equal(msgs.length,3)
   assert.deepEqual([...new Set(msgs.map(m=>m.name))],[a.name,b.name])
   return msgs.map(m=>m.text)
  }
  assert.deepEqual(exchange(a,b),exchange(b,a))
 }
 test('inbox/all/members/yuki.amane',o=>currentRows(o).length===1 && currentRows(o)[0].nick==='yuki.amane')
 test('inbox/all/bots/invoice-bot',o=>currentRows(o).length===2 && currentRows(o).every(r=>r.name==='invoice-bot'))
 test('inbox/threads',o=>!currentRows(o).length)
 for(const [suffix,target] of [['','members/fatmah.alqaisi'],['?identity=n204','agents/agent_bildly']]){
  location.hash='#/inbox/all/members/yuki.amane'+suffix
  let profile=mount()
  assert.equal(refreshes.length,0)
  profile.out.meRows.find(row=>row.name==='profile').pick()
  assert.equal(location.hash,'#/inbox/all/'+target+'/profile'+suffix)
  assert.equal(refreshes.length,1)
  location.href=refreshes.pop()
  assert(location.searchParams.has('_refresh'))
  new Function(js('ui-state.js')+'\n'+js('routes.js'))()
  profile=mount()
  assert.equal(location.search,'')
  assert.equal(transfers.size,0)
  assert.equal(refreshes.length,0)
  assert.equal(currentRows(profile.out)[0].display,target.split('/')[1])
  assert.equal(profile.out.viewerLabel,'Profile')
  assert(profile.out.ovOn && profile.out.ovPages[0].profile && !profile.out.fileViewer)
  profile.out.toggleSettings()
  assert.equal(profile.out.viewerLabel,'Account settings')
  profile.out.ovClose()
  assert.equal(profile.out.viewerLabel,'Profile')
  profile.out.ovClose()
  assert.equal(profile.out.ovOn,false)
  assert.equal(location.hash,'#/inbox/all/'+target+suffix)
  assert.equal(profile.out.headerLabel.marker,'(me)')
 }
 for(const [code,nav] of Object.entries({ca:'calendar',bo:'boards',ap:'apps',fi:'files'})){
  const pins=encodeURIComponent(code+':$relay-cutover,$relay-cutover')
  location.hash='#/inbox/all/projects/relay-cutover?pins='+pins
  const c=mount()
  const tags=()=>c.out.pinsShown.map(p=>[p.tag,p.current])
  assert.deepEqual(tags(),[['('+code+')','false'],['(in)','true']])
  c.out.pinsShown[0].go()
  assert.equal(c.state.nav,nav)
  assert.deepEqual(tags(),[['('+code+')','true'],['(in)','false']])
  assert(location.hash.includes('pins='+pins))
  c.out.pinsShown[1].go()
  assert.equal(c.state.nav,'inbox')
 }
 location.hash='#/inbox/all/dms/yuki.amane'
 const space=mount()
 assert.equal(location.hash,'#/inbox/all/members/yuki.amane')
 assert.equal(space.out.workspaceCode,'UG')
 assert.equal(space.out.peopleTitle,'Members')
 space.out.composerType({target:{value:'group only'}})
 space.out.workspaceToggle()
 assert(location.hash.endsWith('?switcher=open'))
 space.out.workspaces[1].pick()
 assert.equal(space.out.workspaceCode,'MY')
 assert.equal(space.out.peopleTitle,'Contacts')
 assert.equal(space.out.pinsShown.length,0)
 space.out.dms.find(d=>d.nick==='yuki.amane').go()
 assert.equal(space.out.composerDraft,'')
 space.out.composerType({target:{value:'personal only'}})
 const personalURL=location.hash
 assert.equal(personalURL,'#/inbox/all/contacts/yuki.amane?workspace=my')
 space.out.workspaces[0].pick()
 assert.equal(space.out.composerDraft,'group only')
 assert.equal(refreshes.length,0)
 location.hash=personalURL
 navigate()
 assert.equal(space.out.composerDraft,'personal only')
 test('inbox/contacts?workspace=my',o=>o.cardTitle==='@ Contacts' && o.pinsShown.length===0)
 test('inbox/members',o=>o.cardTitle==='@ Members')
 test('inbox/bots',o=>o.cardTitle===':: Bots')
 test('inbox/all/contacts/fatmah.alqaisi/settings?workspace=my',o=>o.settingsOn && o.peopleTitle==='Contacts')
 test('apps/bots/invoice-bot/browse/apps/settings',o=>o.settingsOn && o.ovOn && !o.fileViewer && o.ovChatFlex==='none')
 location.hash='#/files/all/threads/p2p-core/browse/files/specs'
 const settings=mount(), folder=location.hash
 settings.out.toggleSettings()
 assert.equal(location.hash,folder+'/settings')
 assert.equal(settings.out.ovPages[0].settings,true)
 assert.equal(settings.out.ovCtx,'Utana Group')
 assert.equal(settings.out.accountName,'Utana Group')
 const oid=settings.out.workspaceOid
 settings.out.finishRename({target:{value:'Test Group'}})
 assert.equal(settings.out.accountName,'Test Group')
 assert.equal(settings.out.workspaceOid,oid)
 assert.equal(settings.out.workspaces[0].name,'Test Group')
 assert.equal(settings.out.workspaces[1].name,'Personal Corpora')
 assert.notEqual(settings.out.workspaces[1].oid,oid)
 assert.equal(settings.out.pfThemes.length,4)
 settings.out.ovClose()
 assert.equal(settings.out.ovOn,false)
 assert.equal(location.hash,folder)
 assert.equal(settings.out.flFlex,'flex')
 test('inbox/all/threads/p2p-core/chat-settings',o=>o.memberHeading==='Members' && o.memberCount===6 && o.chatMembers.some(m=>m.name==='agent_n13'))
 test('inbox/all/members/yuki.amane/chat-settings',o=>o.memberHeading==='Participants' && o.memberCount===2 && o.chatMembers.every(m=>['You','Member'].includes(m.role)))
 test('inbox/all/agents/agent_bildly/chat-settings?identity=n204',o=>o.memberCount===1 && o.chatMembers[0].role==='You')
 const botURL='#/inbox/all/bots/release-notes'
 location.hash=botURL+'?workspace=my'
 const bot=mount()
 bot.out.toggleChatSettings()
 assert.equal(location.hash,botURL+'/chat-settings?workspace=my')
 assert.equal(bot.out.viewerLabel,'Chat settings')
 assert(bot.out.ovPages[0].chatSettings && !bot.out.fileViewer && bot.out.ovChatFlex==='none')
 assert.deepEqual(bot.out.chatMembers.map(p=>p.role),['Owner','Admin','Member','Member','Member'])
 assert.equal(bot.out.chatNameValue,'release-notes')
 bot.out.editChatName({target:{value:'   '}})
 bot.out.saveChatName({preventDefault(){}})
 assert.equal(bot.out.chatSaveStatus,'Enter a chat name.')
 bot.out.editChatName({target:{value:' Ship notes '}})
 bot.out.saveChatName({preventDefault(){}})
 assert.equal(bot.out.chatHandle,'::release-notes')
 assert.equal(bot.out.headerLabel.name,'Ship notes')
 assert.equal(bot.out.sapps.find(t=>t.name==='release-notes').display,'Ship notes')
 assert.equal(bot.out.msgs[0].name,'::Ship notes')
 assert.equal(bot.out.composerPh,'Message ::Ship notes')
 assert.equal(location.hash,botURL+'/chat-settings?workspace=my')
 bot.out.ovClose()
 assert.equal(location.hash,botURL+'?workspace=my')
 bot.out.workspaces[0].pick()
 assert.equal(bot.out.sapps.find(t=>t.name==='release-notes').display,'release-notes')
 for(const c of base._route.chats) {
  const k={'#':'threads','@':'members','$':'projects','::':'bots'}[c.sig]||'agents'
  test('inbox/all/'+k+'/'+encodeURIComponent(names[c.name]||c.name),(o,s)=>s.chat.name===c.name)
 }
 for(const section of ['projects','bots','pins','threads','members']) test('inbox/'+section,(o,s)=>s.peek)
 test('inbox/bots/invoice-bot',(o,s)=>!o.controls.sapps&&s.chat.sig==='::')
 test('inbox/'+root+'?fold=fatmah.alqaisi',(o,s)=>!o.dms[0].openK)
 test('inbox/'+root+'?expand=design-system',(o,s)=>o.projs[2].depth===1)
 test('inbox/'+root+'?sidebar=compact&hidden=favs%2Cdms',(o,s)=>s.collapsed&&!o.ex.favs)
 test('inbox/'+root+'/open/file/handshake-flow.pdf?discussion=closed',(o,s)=>o.ovOn&&!s.ovChat)
 test('inbox/'+root+'/account/agents',(o,s)=>s.meAn&&o.meOpen)
 test('inbox/'+root+'/notes?question=4&picker=agents',o=>o.pingOpen)
 location.hash='#/inbox/'+root+'/notes?question=4&ping=n13'
 const ping=mount()
 assert.equal(ping.out.pingName,'agent')
 assert.deepEqual(ping.out.pingAgents.map(a=>a.name),['agent_chifio','agent_bildly','agent_este','agent_curio'])
 ping.out.pingToggle()
 ping.out.pingAgents[1].pick()
 assert.equal(ping.out.pingOpen,false)
 assert.equal(ping.out.pingName,'agent_bildly')
 assert(location.hash.endsWith('question=4&ping=n204'))
 const emptyPing=mount()
 assert.equal(emptyPing.out.pingAction,'open chat')
 emptyPing.out.noteSend()
 assert.equal(location.hash,'#/inbox/all/agents/agent_bildly')
 assert.equal(emptyPing.state.lb,null)
 assert.equal(emptyPing.state.sent,undefined)
 location.hash='#/inbox/'+root+'/notes?question=4&ping=n204'
 const queued=mount()
 queued.out.qFreeType({target:{value:'Test ping'}})
 assert.equal(queued.out.pingChat,false)
 queued.out.qSend()
 assert.equal(queued.out.pingChat,false)
 queued.out.noteSend()
 queued.out.dms.find(r=>r.display==='agent_bildly').go()
 assert.equal(queued.out.msgs.at(-1).text,'Test ping')
 test('inbox/'+root+'/notes',o=>o.qAgent==='agent_bildly'&&o.qMarker==='(my)')
 test('inbox/'+root+'/notes?question=3&choice=2',o=>o.qAgent==='agent_este'&&o.qFace==='(＾▽＾)'&&o.qOpts[2].pressed==='true')
 test('inbox/'+root+'/notes?question=2&choice=1',(o,s)=>o.qOpen&&s.qSel===1&&o.qAgent==="agent_chifio")
 test('inbox/'+root+'/comments?confirm-comment=0',(o,s)=>o.cmtRows[0].asking)
 test('inbox/all/agents/agent_chifio/profile?identity=n712&avatar.n712=3',(o,s)=>o.pfAgent&&o.pfKaos[3].pressed==="true")
 test('inbox/'+root+'?pins=%40fatmah.alqaisi&muted=%23general&archived=%23relay-ops',(o,s)=>o.pinsShown[0].marker==='(me)'&&o.threads[0].muted)
 for(const view of ['day','month','year','week'])test('calendar/'+root+'/date/'+view+'/2026-12-30',(o,s)=>s.calView===view)
 test('calendar/'+root+'/date/day/2026-12-30?slot=t%7C2026-12-30%7C12',(o,s)=>s.calNew.start===12)
 test('board/'+root+'?edit=asap-1',o=>o.cols[0].items[1].editing)
 test('board/'+root+'?status=asap-0',o=>o.cols[0].items[0].menu)
 for(const col of base.out.cols) for(const [i,t] of col.items.entries()) test('board/'+root+'/open/tbd/'+col.name+'-'+i,o=>o.ovName===t.text)
 for (const tab of [...messengerFiles.tabs,'apps']) for (const folder of ['',...base._route.catalog[tab].folders]) {
  const path=(tab==='apps'?'apps':'files')+'/'+root+'/browse/'+tab+(folder?'/'+folder:'')
  location.hash='#/'+path;const c=mount()
  for (const file of c.out.flFiles)test(path+'/open/'+(tab==='apps'?'app':'file')+'/'+file.name,o=>o.ovName===file.name)
 }
 location.hash='#/board/'+root
 const c=mount()
 c.out.cols[0].items[0].opts.find(o=>o.label==='block').pick()
 assert(location.hash.includes('tasks='))
 const restored=mount();assert.equal(restored.out.cols[0].items[0].label,'blocked')
 restored.out.cols[0].items[0].opts.find(o=>o.label==='move to later').pick()
 assert.equal(mount().out.cols[2].items.length,3)
 // One board and one message store across the mobile and desktop layouts.
 phoneMedia.matches=true
 location.hash='#'+id
 const mobile=mount()
 assert.equal(mobile.out.phonePane,'list')
 assert(location.hash.endsWith('?pane=list'))
 mobile.setState({mobileSearch:true})
 assert(location.hash.endsWith('?pane=search'))
 mobile.out.searchType({target:{value:'BILDLY'}})
 assert.equal(mobile.out.dms.length,1)
 const visible=mobile.out.groups.filter(g=>g.visible)
 assert.deepEqual(visible.map(g=>g.title),['Members'])
 assert.equal(visible[0].rows,mobile.out.dms)
 assert(!location.hash.includes('BILDLY'))
 mobile.out.dms[0].go()
 assert.equal(location.hash,'#/inbox/all/agents/agent_bildly')
 assert.equal(mobile.out.phonePane,'detail')
 assert.equal(mobile.out.phoneDock,false)
 assert.equal(mobile.out.msgs.length,105)
 mobile.out.composerType({target:{value:'Cross-device layout check'}})
 mobile.out.composerSend()
 mobile.out.phoneBack()
 assert.equal(mobile.out.phonePane,'list')
 mobile.out.phoneNotes()
 assert.equal(mobile.out.headerLabel.marker,'(me)')
 assert.equal(mobile.out.msgs.length,0)
 mobile.out.phoneBack()
 mobile.out.dms.find(r=>r.display==='agent_bildly').go()
 phoneMedia.matches=false
 mobile.setState({})
 assert.equal(mobile.out.phone,undefined)
 assert.equal(mobile.out.msgs.at(-1).text,'Cross-device layout check')
 phoneMedia.matches=true
 location.hash='#/inbox/all/agents/agent_chifio?identity=n204'
 const agent=mount()
 assert.equal(agent.out.phonePane,'detail')
 agent.out.phoneBack()
 agent.out.phoneNotes()
 assert.equal(agent.out.headerLabel.name,'agent_bildly')
 assert.equal(agent.out.headerLabel.marker,'(me)')
 agent.out.phoneBack()
 agent.out.workspaces.find(w=>w.id==='my').pick()
 assert.equal(agent.out.phonePane,'list')
 assert.equal(agent.out.peopleTitle,'Contacts')
 agent.out.phoneTabs[1].phonePick()
 assert.equal(agent.out.calFlex,'flex')
 agent.out.phoneBack()
 agent.out.phoneTabs[2].phonePick()
 assert.equal(agent.out.boardFlex,'flex')
 assert.equal(agent.out.phoneDock,true)
 assert.equal(agent.out.phoneTabs.length,3)
 assert.deepEqual(agent.out.phoneMore.map(n=>n.id),["files","apps"])
 assert.equal(agent.out.cols.length,3)
 assert.equal(agent.out.ttl.projs,'Projects')
 phoneMedia.matches=false
 console.log(id,count,'routes and board changes passed')
}
