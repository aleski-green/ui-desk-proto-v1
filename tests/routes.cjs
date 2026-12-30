// Run from the repository root with node tests/routes.cjs. No browser or server needed.
const fs=require('fs'), assert=require('node:assert/strict')
global.window=global;global.parent=global; global.innerHeight=900;global.innerWidth=1440
const board={contentDocument:{querySelector(){return null},querySelectorAll(){return []}},contentWindow:{location:{replace(){}}}}
global.document={addEventListener(){},querySelector(){return null},getElementById(){return board}}
global.history={pushState(a,b,h){location.hash=h},replaceState(a,b,h){location.hash=h}}
global.addEventListener=(k,fn)=>global.navigate=fn
require(process.cwd()+'/sidebar.js')
require(process.cwd()+'/files.js')
const js=f=>fs.readFileSync(f,'utf8')
for(const f of fs.readdirSync('.').filter(n=>n.endsWith('dc.html'))){
 const id=f.split('.')[0],s=js(f).split('data-dc-script')[1].split('>\n').slice(1).join('>\n').split('</script')[0]
 const C=new Function('DCLogic','return '+s)(class{props={};state={};setState(p){Object.assign(this.state,p);this.out=this.renderVals();messengerRoutes.sync(this)}})
 global.location={hash:'#'+id,pathname:'/'}
 new Function(js('ui-state.js')+'\n'+js('routes.js'))()
 const mount=()=>{const c=new C();c.out=c.renderVals();messengerRoutes.mount(c,id);return c}
 const base=mount()
 assert.equal(location.hash,'#/inbox/all/threads/p2p-core')
 location.hash='#'+id+'/files/all/threads/p2p-core/browse/attachments'
 navigate()
 assert.equal(location.hash,'#/files/all/threads/p2p-core/browse/files')
 location.hash='#/inbox/sapps/invoice-bot?theme='+id+'&sidebar=compact'
 navigate()
 assert.equal(location.hash,'#/inbox/sapps/invoice-bot?sidebar=compact&theme='+id)
 location.hash='#/inbox/sapps/invoice-bot'
 navigate()
 assert.equal(location.hash,'#/inbox/sapps/invoice-bot')
 let count=0
 function test(path,check){
  const hash='#/'+path
  location.hash=hash;const c=mount()
  assert.equal(location.hash,hash,path+' => '+location.hash)
  if(check)assert(check(c.out,c.state),path)
  count++
 }
 const root='all/threads/p2p-core'
 for(const c of base._route.chats) {
  const k={'#':'threads','@':'dms','$':'projects','::':'sapps'}[c.sig]||'anons'
  test('inbox/all/'+k+'/'+encodeURIComponent(c.name),(o,s)=>s.chat.name===c.name)
 }
 for(const section of ['projects','sapps','pins','threads','dms']) test('inbox/'+section,(o,s)=>s.peek)
 test('inbox/sapps/invoice-bot',(o,s)=>!o.controls.sapps&&s.chat.sig==='::')
 test('inbox/'+root+'?fold=fatmah.alqaisi',(o,s)=>!o.dms[0].openK)
 test('inbox/'+root+'?expand=design-system',(o,s)=>o.projs[2].depth===1)
 test('inbox/'+root+'?sidebar=compact&hidden=favs%2Cdms',(o,s)=>s.collapsed&&!o.ex.favs)
 test('inbox/'+root+'/open/file/handshake-flow.pdf?discussion=closed',(o,s)=>o.ovOn&&!s.ovChat)
 test('inbox/'+root+'/account/aliases',(o,s)=>s.meAn&&o.meOpen)
 test('inbox/'+root+'/notes?question=2&choice=1',(o,s)=>o.qOpen&&s.qSel===1)
 test('inbox/'+root+'/comments?confirm-comment=0',(o,s)=>o.cmtRows[0].asking)
 test('inbox/'+root+'/profile?identity=n712&avatar.n712=3',(o,s)=>o.pfAnon&&o.pfKaos[3].pressed==="true")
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
 console.log(id,count,'routes and board changes passed')
}
