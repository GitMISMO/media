// CN-120 (approved by Jonna Nov 30, 2026): no pop-ups, bars or notes about problems in the background on the pages
// people work in. A feed that can't be read, an overdue workflow or a failed Mic'd Up autopilot step is a Problem line
// on System Health (with since when); there is no red bar across the top; the System Health dot shows only for Jonna;
// a save that is retrying is a calm note that never names GitHub, the relay, a flow, a job or a feed.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:900}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/live.html#press');await p.waitForTimeout(2500);
const r=await p.evaluate(async()=>{ const wait=ms=>new Promise(r=>setTimeout(r,ms)); const out={};
  const m=document.getElementById("mn-pop"); if(m) m.remove();
  const who={email:"amy@mismo.org"}; const rs=window.ResourcesSession;
  if(rs) rs.current=()=>who; else window.ResourcesSession={current:()=>who};
  /* the MMS feed can't be read: nothing on Press Releases, a Problem on System Health */
  PR.feedErr="HTTP 500"; PR.feed={updated:"", list:[]}; renderPress(); await wait(100);
  const press=document.getElementById("page-press").textContent;
  out.pressQuiet=!/Can't read|HTTP 500|couldn't read/i.test(press);
  /* the CMS feed can't be read: nothing on MISMO Matters */
  if(typeof CN!=="undefined"){ CN.err="HTTP 502"; LOADED.add("certnews"); renderMatters(); await wait(100);
    out.mattersQuiet=!/Couldn't read the CMS feed|HTTP 502/.test(document.getElementById("page-matters").textContent); } else out.mattersQuiet=true;
  /* a Mic'd Up autopilot step that failed by itself */
  KIT.bgErr.wtest={at:new Date().toISOString(), why:"Episode 9: Couldn't write it: no answer"};
  LOADED.add("chat");
  const h=hhRun(); const pr=h.rows.find(x=>x && x.key==="press"), cn=h.rows.find(x=>x && x.key==="cnfeed");
  out.pressProblem=!!pr && pr.level==="bad" && /HTTP 500/.test(pr.line) && !!pr.since;
  out.cnProblem=!cn || (cn.level==="bad" && !!cn.since);
  /* no red bar, and no coloured dot for anyone but Jonna */
  out.noBar=!document.getElementById("hh-bar");
  out.noDotForStaff=HH.dot && /\bnone\b/.test(HH.dot.className) && !/\bbad\b/.test(HH.dot.className) && HH.btn.getAttribute("aria-label")==="System Health";
  who.email="jcritchley@mismo.org"; hhPaint();
  out.dotForJonna=HH.dot && /\bbad\b/.test(HH.dot.className) && /needs attention/.test(HH.btn.getAttribute("aria-label"));
  /* the panel says Problem and since when */
  hhOpen(); await wait(200);
  const body=document.querySelector("#hh-modal").textContent;
  out.panel=/Problem/.test(body) && /Since /.test(body) && /couldn't finish 1 kit/.test(body);
  document.querySelector("#hh-modal .hh-hd .btn").click();
  /* the feed only changes when an announcement does, so an old update time is NOT a Problem (false alarm fixed Dec 6, 2026) */
  PR.feedErr=""; PR.feed={updated:new Date(Date.now()-6*36e5).toISOString(), list:[]};
  const h2=hhRun(); const pr2=h2.rows.find(x=>x && x.key==="press"); out.overdueProblem=!!pr2 && pr2.level==="ok";
  delete KIT.bgErr.wtest; PR.feedErr="";
  return out; });
/* the save note: calm, and never names GitHub or the relay */
const shim=require('fs').readFileSync(require('path').join(__dirname,'..','shim.html'),'utf8');
const fn=shim.slice(shim.indexOf('function problem(e, lost)'), shim.indexOf('function saved()'));
r.calmSave=!/GitHub|relay|flow|workflow|feed|'bad'/.test(fn.replace(/\/\*[\s\S]*?\*\//g,''));
r.errors=errs;
r.ok=Object.keys(r).filter(k=>k!=="errors").every(k=>r[k]===true) && !errs.length;
console.log(JSON.stringify(r)); await b.close(); })();
