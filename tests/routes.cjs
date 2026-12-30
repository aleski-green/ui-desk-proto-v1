// Run from the repository root with node tests/routes.cjs. No browser or server needed.
const fs=require('fs'), assert=require('node:assert/strict')
global.window=global;global.parent=global; global.innerHeight=900;global.innerWidth=1440
const board={contentDocument:{querySelector(){return null},querySelectorAll(){return []}},contentWindow:{location:{replace(){}}}}
global.document={addEventListener(){},querySelector(){return null},getElementById(){return board}}
global.history={pushState(a,b,h){location.hash=h},replaceState(a,b,h){location.hash=h}}
global.addEventListener=(k,fn)=>global.navigate=fn
const phoneMedia={matches:false}
global.matchMedia=()=>phoneMedia
require(process.cwd()+'/responsive.js')
require(process.cwd()+'/chat-history.js')
require(process.cwd()+'/sidebar.js')
require(process.cwd()+'/files.js')
require(process.cwd()+'/mentions.js')
const js=f=>fs.readFileSync(f,'utf8')
for(const f of fs.readdirSync('.').filter(n=>n.endsWith('dc.html'))){
 const id=f.split('.')[0],s=js(f).split('data-dc-script')[1].split('>\n').slice(1).join('>\n').split('</script')[0]
 const C=new Function('DCLogic','return '+s)(class{props={};state={};setState(p){Object.assign(this.state,p);this.out=this.renderVals();messengerRoutes.sync(this)}})
 global.location={hash:'#'+id,pathname:'/'}
 new Function(js('ui-state.js')+'\n'+js('routes.js'))()
 const mount=()=>{const c=new C();c.out=c.renderVals();messengerRoutes.mount(c,id);return c}
 const base=mount()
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
 assert.equal(location.hash,'#/inbox/all/agents/agent_n712?identity=n204&seen=n204')
 assert.equal(base.out.headerLabel.name,'agent_n712')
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
 assert(!s.includes('aria-label="Avatar color"'))
 const dmPath='#/inbox/all/members/fatmah.alqaisi?sections=open&identity=n204&seen=n204'
 location.hash=dmPath
 navigate()
 assert.equal(base.out.headerLabel.marker,'(my)')
 assert.equal(base.out.dms[0].my,'(me)')
 assert.equal(base.out.dms[0].name,'agent_n204')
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
 const currentRows=o=>[...o.threads,...o.dms,...o.pinsShown,...o.sapps,...o.projs].filter(r=>r.current==='true')
 test('inbox/all/members/yuki.amane',o=>currentRows(o).length===1 && currentRows(o)[0].nick==='yuki.amane')
 test('inbox/all/bots/invoice-bot',o=>currentRows(o).length===2 && currentRows(o).every(r=>r.name==='invoice-bot'))
 test('inbox/threads',o=>!currentRows(o).length)
 for(const [suffix,target] of [['','members/fatmah.alqaisi'],['?identity=n204','agents/agent_n204']]){
  location.hash='#/inbox/all/members/yuki.amane'+suffix
  const profile=mount()
  profile.out.meRows.find(row=>row.name==='profile').pick()
  assert.equal(location.hash,'#/inbox/all/'+target+'/profile'+suffix)
  assert.equal(currentRows(profile.out)[0].chat.name,target.split('/')[1])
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
 for(const c of base._route.chats) {
  const k={'#':'threads','@':'members','$':'projects','::':'bots'}[c.sig]||'agents'
  test('inbox/all/'+k+'/'+encodeURIComponent(c.name),(o,s)=>s.chat.name===c.name)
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
 assert.deepEqual(ping.out.pingAgents.map(a=>a.name),['agent_n712','agent_n204','agent_n38','agent_n561'])
 ping.out.pingToggle()
 ping.out.pingAgents[1].pick()
 assert.equal(ping.out.pingOpen,false)
 assert.equal(ping.out.pingName,'agent_n204')
 assert(location.hash.endsWith('question=4&ping=n204'))
 const emptyPing=mount()
 assert.equal(emptyPing.out.pingAction,'open chat')
 emptyPing.out.noteSend()
 assert.equal(location.hash,'#/inbox/all/agents/agent_n204')
 assert.equal(emptyPing.state.lb,null)
 assert.equal(emptyPing.state.sent,undefined)
 location.hash='#/inbox/'+root+'/notes?question=4&ping=n204'
 const queued=mount()
 queued.out.qFreeType({target:{value:'Test ping'}})
 assert.equal(queued.out.pingChat,false)
 queued.out.qSend()
 assert.equal(queued.out.pingChat,false)
 queued.out.noteSend()
 queued.out.dms.find(r=>r.name==='agent_n204').go()
 assert.equal(queued.out.msgs.at(-1).text,'Test ping')
 test('inbox/'+root+'/notes',o=>o.qAgent==='agent_n204'&&o.qMarker==='(my)')
 test('inbox/'+root+'/notes?question=3&choice=2',o=>o.qAgent==='agent_n38'&&o.qFace==='(＾▽＾)'&&o.qOpts[2].pressed==='true')
 test('inbox/'+root+'/notes?question=2&choice=1',(o,s)=>o.qOpen&&s.qSel===1&&o.qAgent==="agent_n712")
 test('inbox/'+root+'/comments?confirm-comment=0',(o,s)=>o.cmtRows[0].asking)
 test('inbox/all/agents/agent_n712/profile?identity=n712&avatar.n712=3',(o,s)=>o.pfAgent&&o.pfKaos[3].pressed==="true")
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
 mobile.out.searchType({target:{value:'N204'}})
 assert.equal(mobile.out.dms.length,1)
 assert(!location.hash.includes('N204'))
 mobile.out.dms[0].go()
 assert.equal(location.hash,'#/inbox/all/agents/agent_n204')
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
 mobile.out.dms.find(r=>r.name==='agent_n204').go()
 phoneMedia.matches=false
 mobile.setState({})
 assert.equal(mobile.out.phone,undefined)
 assert.equal(mobile.out.msgs.at(-1).text,'Cross-device layout check')
 phoneMedia.matches=true
 location.hash='#/inbox/all/agents/agent_n712?identity=n204'
 const agent=mount()
 assert.equal(agent.out.phonePane,'detail')
 agent.out.phoneBack()
 agent.out.phoneNotes()
 assert.equal(agent.out.headerLabel.name,'agent_n204')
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
