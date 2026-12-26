// CN-180 (approved by Jonna Dec 5, 2026): each time System Health checks, its Problems and Warnings go to the Failure
// Watcher as data/health-report.json in the watcher's format, listing only what isn't fine, with keys that stay the
// same; nothing is written in the first two minutes, from a view-only page or in practice mode, and nothing emails Jonna.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:900}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/live.html#press');await p.waitForTimeout(2500);
const r=await p.evaluate(async()=>{ const wait=ms=>new Promise(r=>setTimeout(r,ms)); const out={};
  const m=document.getElementById("mn-pop"); if(m) m.remove();
  const store={}, puts=[]; const realFile=window.__hqFile;
  window.__hqFile={ get:async n=>({data:store[n]?JSON.parse(JSON.stringify(store[n].c)):null, sha:store[n]?store[n].sha:null}),
    put:async(n,c,sha)=>{ puts.push(n); if(store[n] && store[n].sha!==sha){ const e=new Error("conflict"); e.status=409; throw e; } store[n]={c:typeof c==="string"?JSON.parse(c):c, sha:"s"+puts.length}; return {}; } };
  /* too soon after loading: nothing written */
  FIRST_LOAD=Date.now(); hhRun(); await wait(150); out.notTooSoon=!puts.length;
  /* a feed problem after loading: written in the watcher's format */
  FIRST_LOAD=Date.now()-5*6e4; HH.handedSig=null;
  PR.feedErr="HTTP 500"; PR.feed={updated:"", list:[]};
  window.__mmErrs=(window.__mmErrs||[]).concat([{at:new Date().toISOString(), kind:"error", msg:"test only", n:1}]);
  hhRun(); await wait(300);
  const rep=(store["health-report"]||{}).c||{};
  out.written=puts[0]==="health-report" && rep.system==="MISMO Media" && Math.abs(Date.parse(rep.checkedAt)-Date.now())<6e4 && Array.isArray(rep.problems);
  out.pageErrors=(rep.problems||[]).some(x=>x.key==="mm-err" && x.level==="amber" && /test only/.test(x.details));
  const pr=(rep.problems||[]).find(x=>x.key==="mm-press");
  out.format=!!pr && pr.level==="red" && /HTTP 500/.test(pr.note) && pr.name==="MMS Announcements Feed" && !!Date.parse(pr.since) && typeof pr.details==="string";
  out.onlyNotFine=(rep.problems||[]).every(x=>x.level==="red"||x.level==="amber");
  out.noOwnScreen=!(rep.problems||[]).some(x=>/^mm-(save|jobs|ver)$/.test(x.key));
  out.sameAsPanel=(rep.problems||[]).length===HH.last.rows.filter(x=>x && (x.level==="bad"||x.level==="warn") && !/^(save|jobs|ver)$/.test(x.key)).length;
  /* the same problems again within 30 minutes: not rewritten; a changed problem: rewritten, keeping its first-seen time */
  hhRun(); await wait(1500);   /* lets lines that finish loading late (the dictionary) settle */
  const n1=puts.length, since1=pr&&pr.since; hhRun(); await wait(200); out.noRepeat=puts.length===n1;
  PR.feedErr="HTTP 503"; hhRun(); await wait(300);
  const pr2=((store["health-report"]||{}).c.problems||[]).find(x=>x.key==="mm-press");
  out.changed=puts.length>n1 && !!pr2 && /HTTP 503/.test(pr2.note) && pr2.since<=since1;
  /* fixed: the problem leaves the report */
  PR.feedErr=""; PR.feed={updated:new Date().toISOString(), list:[]}; hhRun(); await wait(300);
  out.cleared=!((store["health-report"]||{}).c.problems||[]).some(x=>x.key==="mm-press");
  /* view-only or practice mode: nothing written */
  const n2=puts.length; CANWRITE=false; HH.handedSig=null; PR.feedErr="HTTP 500"; hhRun(); await wait(200); out.viewOnlyQuiet=puts.length===n2; CANWRITE=true;
  window.__hqFile=realFile; PR.feedErr=""; window.__mmErrs=[];
  return out; });
/* nothing in the page emails Jonna or opens an issue about health */
const fs=require('fs'), path=require('path'); const src=fs.readFileSync(path.join(__dirname,'..','src','app22.js'),'utf8');
const hh=src.slice(src.indexOf('System Health (Nov 7, 2026)'));
r.noAlerts=!/notify\(|\/issues|sendMail|mailto:/.test(hh);
/* short and background visits report too: a check just after the 2 minutes, and one on coming back to the tab */
r.shortVisits=/setTimeout\(hhRun, 150000\)/.test(hh) && /visibilitychange[^\n]*hhRun\(\)/.test(hh);
r.errors=errs;
r.ok=Object.keys(r).filter(k=>k!=="errors").every(k=>r[k]===true) && !errs.length;
console.log(JSON.stringify(r)); await b.close(); })();
