// The monthly numbers pop-up (Jonna, Dec 6, 2026). It waits until the automatic LinkedIn and Mailchimp reads (and the
// other records that tick lines off) are loaded, so it never lists something that's already in, and it takes itself
// away once everything is in.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:900}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/live.html#results');await p.waitForTimeout(2500);
const r=await p.evaluate(async()=>{ const out={}; const wait=ms=>new Promise(r=>setTimeout(r,ms));
  try{ localStorage.removeItem("mm.monthly.snooze.results"); }catch(e){}
  const per=mnPeriod(), pop=()=>!!document.getElementById("mn-pop"), clear=()=>{ const d=document.getElementById("mn-pop"); if(d) d.remove(); MN.closed={}; };
  S.monthly[per]={}; S.linkedin._run=null; clear();
  const had=LOADED.has("linkedin"); LOADED.delete("linkedin");
  mnPopup("results"); out.waitsForRecords = !pop();
  LOADED.add("linkedin"); mnPopup("results"); await wait(50);
  out.showsWhatIsDue = pop() && /LinkedIn/.test(document.getElementById("mn-pop").innerText);
  /* everything comes in: LinkedIn read after the month ended, the rest ticked */
  S.linkedin._run={ok:true, at:new Date().toISOString(), lastOk:new Date().toISOString()};
  const doc={}; mnTasks(per).forEach(x=>{ if(x.k!=="li") doc[x.k]={on:T()}; }); S.monthly[per]=doc;
  mnPopup("results"); await wait(50); out.goesAway = !pop();
  clear(); mnPopup("results"); out.staysAway = !pop();
  if(!had) LOADED.delete("linkedin");
  out.ok=Object.values(out).every(v=>v===true); return out; });
console.log(JSON.stringify(r), errs.length?errs:"errors []"); if(errs.length) r.ok=false;
await b.close(); process.exit(r.ok?0:1);})();
