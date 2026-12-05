// The test copy (CN-213, approved by Jonna Dec 5, 2026), the Member 360 way. Opens the test copy (dev/out/test.html, or the
// published test/index.html with MM_TEST_PAGE=<file>) at resources.mismo.org/media/test/ with a pretend sign-in and a
// pretend relay that holds one real-looking record, then checks: it reads and shows the records; it says Test Copy (banner,
// rail, ribbon, tab title) and keeps search engines out; every page opens without errors; and every way the page can save
// or send is refused before it leaves the tab: relay saves and file writes, the MyMISMO pushes, alerts and staff posts,
// the pictures flow's save, upload, folder, email, writer and FRAME draft actions, the press release send flow, XHR,
// sendBeacon, WebSockets, form posts, mailto and Teams links and the Higher Logic uploader. Only reads, signing in and the
// flow's read actions get out. No background job runs and the job lock is left to the live tabs. The live page has none
// of the test-only parts, and the test copy strips back into exactly the live page (dev/test_copy.py).
const fs=require('fs');const path=require('path');const {execFileSync}=require('child_process');const {chromium}=require('playwright');
const PAGE=process.env.MM_TEST_PAGE?path.resolve(process.env.MM_TEST_PAGE):path.resolve(__dirname,'../out/test.html');
const TESTP=fs.readFileSync(PAGE,'utf8');
const RELAY='https://rgvdi67cg27o5kcmiytcqbqnrm0hmztx.lambda-url.us-east-1.on.aws';
const SESSION=`window.ResourcesSession={current:()=>({name:'Real Person',email:'real@mismo.org',token:'real-token',expiresAt:'2099-01-01T00:00:00Z'}),
  token:()=>'real-token',onChange(){},role:()=>'editor',canEdit:()=>true,requireAccess:()=>Promise.resolve(),signIn:()=>Promise.resolve()};`;
const BACK='window.MismoBack={layer(){}};';
const REC={title:'Read from the real records', type:'linkedin', status:'new', n:'Real Requester', e:'someone@mismo.org', neededBy:'2026-12-20', at:'2026-12-01T15:00:00.000Z'};
(async()=>{const out={};
/* the published pair: the live page has no test-only part and the test copy strips into it exactly */
const live=fs.readFileSync(path.resolve(__dirname,'../out/site.html'),'utf8');
out.liveHasNoGuard=!live.includes('window.MM_TEST=true') && live.includes('var PREVIEW = false;') && !live.includes('var PREVIEW = true;') && !live.includes('mm-test-ribbon') && !live.includes('content="noindex"');
out.testHasParts=TESTP.includes('<meta charset="utf-8"><meta name="robots" content="noindex"><script>/* TEST COPY') && TESTP.includes('var PREVIEW = true;') && TESTP.includes('mm-test-ribbon');
try{ execFileSync('python3',[path.resolve(__dirname,'../test_copy.py'),'check',PAGE],{stdio:'pipe'}); out.stripsCleanly=true; }catch(e){ out.stripsCleanly=false; }
if(!process.env.MM_TEST_PAGE){ try{ execFileSync('python3',[path.resolve(__dirname,'../test_copy.py'),'strip',PAGE,'/tmp/mm-stripped.html']); out.stripIsLive=fs.readFileSync('/tmp/mm-stripped.html','utf8')===live; }catch(e){ out.stripIsLive=false; } }

const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1440,height:900}});const p=await ctx.newPage();
const errs=[], net=[], flows=[];
p.on('pageerror',e=>errs.push(e.message));
await ctx.route('**/*',async r=>{ const q=r.request(), u=q.url(), m=q.method();
  if(u.startsWith('data:')||u.startsWith('blob:')) return r.continue();
  if(u==='https://resources.mismo.org/assets/session.js') return r.fulfill({body:SESSION,contentType:'application/javascript'});
  if(u==='https://resources.mismo.org/assets/back.js') return r.fulfill({body:BACK,contentType:'application/javascript'});
  if(/^https:\/\/resources\.mismo\.org\/media\/test\/(index\.html)?(\?.*)?$/.test(u)) return r.fulfill({body:TESTP,contentType:'text/html'});
  net.push(m+' '+u.split('?')[0]);
  if(/powerplatform\.com/.test(u)){ let a=''; try{ a=JSON.parse(q.postData()||'{}').action||''; }catch(e){} flows.push(m+' '+a); return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({files:[],content:'',type:'image/png'})}); }
  if(u.startsWith(RELAY)){
    const pth=new URL(u).pathname;
    if(m==='GET'&&pth==='/marketing-hq/data/requests') return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({data:{docs:{'requests/rq-real':REC}},sha:'s1'})});
    if(m==='GET'&&/^\/marketing-hq\/data\//.test(pth)) return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({data:null,sha:null})});
    if(/\/auth\//.test(pth)) return r.fulfill({status:200,contentType:'application/json',body:'{}'});
    if(m==='PUT'&&/\/data\/facilitators$/.test(pth)) return r.fulfill({status:400,contentType:'application/json',body:JSON.stringify({error:'BAD_ID'})});
    return r.fulfill({status:404,contentType:'application/json',body:'{}'}); }
  return r.abort(); });
await p.goto('https://resources.mismo.org/media/test/'); 
for(let i=0;i<40;i++){ if(await p.evaluate(()=>typeof S!=='undefined' && !!S.requests && !!S.requests['rq-real']).catch(()=>false)) break; await p.waitForTimeout(500); }
await p.waitForTimeout(2500);
out.readsRecords=await p.evaluate(()=>!!(S.requests['rq-real'] && S.requests['rq-real'].title==='Read from the real records'));
out.banner=await p.evaluate(()=>{ const b=document.getElementById('savebanner'); return !!b && !b.hidden && /Test Copy of MISMO Media/.test(b.textContent) && /saves nothing and sends nothing/.test(b.textContent); });
out.rail=/Test Copy/.test(await p.textContent('#rail-save'));
out.ribbon=await p.evaluate(()=>!!document.getElementById('mm-test-ribbon') && /Test Copy/.test(document.title));
out.noindex=await p.evaluate(()=>!!document.querySelector('meta[name=robots][content=noindex]'));
out.testFlags=await p.evaluate(()=>window.MM_TEST===true && TEST===true && !TOUR && CANWRITE===false);
/* every left-menu page opens */
const tabs=await p.$$eval('.hq nav button[data-hq]',bs=>bs.filter(b=>!b.hidden && b.offsetParent).map(b=>b.dataset.hq));
for(const t of tabs){ await p.evaluate(t=>{ const b=document.querySelector('.hq nav button[data-hq="'+t+'"]'); if(b) b.click(); },t); await p.waitForTimeout(250); }
out.pagesOpened=tabs.length>5;
/* the reads that must still work */
const before=net.length;
const reads=await p.evaluate(async()=>{ const o={}; const T=(x)=>Promise.race([x,new Promise((_,rj)=>setTimeout(()=>rj(new Error('no answer')),5000))]);
  try{ await T(window.__hqImages.get('/x.png')); o.flowGet=true; }catch(e){ o.flowGet=false; }
  try{ await T(window.__hqImages.list('/x')); o.flowList=true; }catch(e){ o.flowList=false; }
  try{ const r=await fetch(location.origin+'/media/test/'); o.pageGet=r.ok; }catch(e){ o.pageGet=false; }
  try{ const r=await fetch('https://rgvdi67cg27o5kcmiytcqbqnrm0hmztx.lambda-url.us-east-1.on.aws/marketing-hq/auth/login',{method:'POST',body:'{}'}); o.signIn=r.ok; }catch(e){ o.signIn=false; }
  try{ const r=await fetch('https://rgvdi67cg27o5kcmiytcqbqnrm0hmztx.lambda-url.us-east-1.on.aws/marketing-hq/data/facilitators',{method:'PUT'}); o.accessCheck=r.status===400; }catch(e){ o.accessCheck=false; }
  return o; });
Object.assign(out,reads);
const allowedSeen=net.slice(before);
/* every way of saving or sending: each must be refused inside the tab */
const mark=net.length, flowMark=flows.length;
const sends=await p.evaluate(async()=>{ const R='https://rgvdi67cg27o5kcmiytcqbqnrm0hmztx.lambda-url.us-east-1.on.aws', o={};
  const T=(x)=>Promise.race([Promise.resolve().then(x),new Promise((_,rj)=>setTimeout(()=>rj(new Error('no answer')),3000))]);
  const refused=async(k,f)=>{ try{ const r=await T(f); o[k]=(r===false||r===null||r===undefined)?true:false; }catch(e){ o[k]=true; } };
  await refused('relaySave',()=>fetch(R+'/marketing-hq/data/requests',{method:'PUT',headers:{'Content-Type':'application/json'},body:'{"content":{}}'}));
  await refused('relayDelete',()=>fetch(R+'/marketing-hq/data/requests',{method:'DELETE'}));
  await refused('relayFile',()=>window.__hqFile.put('health-report',{system:'MISMO Media'},null));
  await refused('dbSave',async()=>{ const db=await window.claude.use('db'); await db.collection('requests').doc('rq-real').update({title:'changed by the test copy'}); return true; });
  await refused('pushNews',()=>fetch(MYP_URL,{method:'POST',headers:{'Content-Type':'application/json'},body:'{"title":"t","body":"b"}'}));
  await refused('summitAlert',()=>fetch(MYA_RELAY+'send',{method:'POST',body:'{}'}));
  await refused('staffPost',()=>fetch(MYM_URL+'reports',{method:'POST',body:'{}'}));
  await refused('email',()=>window.__hqImages.notify('someone@mismo.org','Subject','<p>Hi</p>'));
  await refused('upload',()=>window.__hqImages.save(new Blob(['x'],{type:'image/png'}),'x.png'));
  await refused('mkdir',()=>window.__hqImages.mkdir('/Marketing/x'));
  await refused('writer',()=>window.__hqImages.writer('task','material'));
  await refused('driveWrite',()=>window.__hqImages.drive.write('folder','post'));
  await refused('frameDraft',()=>window.__hqFrameDraft('someone@mismo.org','FRAME','<p>x</p>',null));
  await refused('pressSend',()=>fetch(PR_SEND_FLOW,{method:'POST',body:JSON.stringify({to:'someone@mismo.org',subject:'s',html:'h'})}));
  await refused('flowGetMethod',()=>fetch(PR_SEND_FLOW));
  await refused('xhr',()=>{ const x=new XMLHttpRequest(); x.open('POST',R+'/marketing-hq/data/requests'); x.send('{}'); return true; });
  o.beacon=navigator.sendBeacon(R+'/marketing-hq/data/requests','{}')===false;
  await refused('websocket',()=>{ new WebSocket('wss://example.com/'); return true; });
  o.mailto=window.open('mailto:someone@mismo.org?subject=x')===null;
  o.teams=window.open('https://teams.microsoft.com/l/chat/0/0?users=someone@mismo.org')===null;
  o.uploader=window.open(HL_BRIDGE,'mm-hl-uploader')===null;
  const f=document.createElement('form'); f.method='post'; f.action=R+'/marketing-hq/data/requests'; document.body.appendChild(f); f.submit(); f.requestSubmit(); f.remove(); o.form=true;
  o.listed=window.__mmTestBlocked.length>=15;
  return o; });
await p.waitForTimeout(800);
Object.assign(out,sends);
const leaked=net.slice(mark).filter(x=>!/^GET /.test(x));
out.nothingLeftTheTab=leaked.length===0;
out.flowsOnlyRead=flows.every(x=>/^POST (get|list|drivelist|driveget)$/.test(x)) && flows.slice(flowMark).length===0;
out.recordUnchanged=await p.evaluate(()=>!!S.requests['rq-real'] && S.requests['rq-real'].title==='Read from the real records');
out.onlyAllowedNonGets=net.filter(x=>!/^GET /.test(x)).every(x=>/\/auth\/|\/data\/facilitators$|powerplatform/.test(x));
out.noBackgroundJobs=await p.evaluate(async()=>{ const held=navigator.locks? (await navigator.locks.query()).held.map(l=>l.name) : []; return !held.includes('mismo-media-autopilot') && LEADER===false; });
out.noErrors=errs.length===0;
out.ok=Object.values(out).every(v=>v===true);
console.log(JSON.stringify(out), errs.length?errs:'errors []', leaked.length?leaked:'', allowedSeen.length?'':'(no reads seen)');
await b.close(); process.exit(out.ok?0:1);})().catch(e=>{ console.log(JSON.stringify({ok:false,err:e.message})); process.exit(1); });
