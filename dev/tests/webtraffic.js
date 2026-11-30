// Results shows www.mismo.org traffic from Cloudflare (data/webtraffic.json), the AI answer feedback and the
// website problem reports; System Health shows the nightly pull (Nov 20, 2026).
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:900}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/live.html#results');await p.waitForTimeout(2500);
const r=await p.evaluate(async()=>{ const wait=ms=>new Promise(r=>setTimeout(r,ms)); const out={};
  /* these checks read the raw counts: bot traffic shown (Results opens without it since Nov 28, 2026) */
  if(typeof RSB!=="undefined") RSB.withBots=true;
  const day=n=>new Date(Date.now()-n*864e5).toISOString().slice(0,10);
  /* nothing yet: the section says the first pull hasn't run, Health says so too */
  RSP.range="all"; go("results"); await wait(300); rsOpen("web"); await wait(250);
  out.emptyNote=/No website numbers yet/.test(document.getElementById("rs-web").innerText);
  out.healthOff=(hhWebTraffic()||{}).level!=="bad";
  /* twelve days of numbers */
  for(let i=12;i>=1;i--) S.webtraffic["d"+i]={id:"d"+i, date:day(i), visits:100+i*7, views:250+i*11,
    pages:[["/",120,80],["/standards",40,30],["/about-mismo/<script>",9,7]], refs:[["",60,50],["www.google.com",30,25],["www.linkedin.com",12,10],["www.mismo.org",8,6]],
    countries:[["United States",90,80],["Canada",5,4]], devices:[["desktop",70,60],["mobile",30,25],["tablet",2,2]]};
  S.webtraffic._run={id:"_run", at:new Date().toISOString(), ok:true, days:[day(1)], lastOk:new Date().toISOString(), error:""};
  S.aifeedback.f1={id:"f1", assistant:"Mimi", question:"What is ULDD?", answer:"…", comment:"Missing the <b>link</b>", page:"https://www.mismo.org/x", n:"Pat Test", e:"pat@example.com", at:new Date().toISOString()};
  S.websiteproblems.p1={id:"p1", message:"The Standards page link is broken", page:"https://www.mismo.org/standards", n:"Sam", e:"sam@example.com", via:"mimi", signedIn:true, at:new Date().toISOString()};
  S.websiteproblems._dropped={id:"_dropped", total:3, byReason:{honeypot:2,"too fast":1}};
  renderResults(); await wait(300);
  const w=document.getElementById("rs-web"), t=w.innerText;
  out.kpis=/Visits/.test(t) && /Page Views/.test(t) && /Pages per Visit/.test(t);
  out.chart=w.querySelectorAll(".wt-bar").length===12 && !!w.querySelector(".wt-line");
  out.pages=/\/standards/.test(t) && /about-mismo\/<script>/.test(t) && !w.querySelector("script");
  out.refs=/Direct or not shared/.test(t) && /Google/.test(t) && /LinkedIn/.test(t) && /Another mismo\.org page/.test(t);
  out.devices=/Desktop/.test(t) && /Phone/.test(t);
  out.countries=/United States/.test(t);
  out.tile=/visits, all time/i.test(document.querySelector('[data-rs-open="web"]').innerText) && document.querySelector('[data-rs-open="web"]').classList.contains("on");
  rsOpen("voices"); await wait(250);
  const v=document.getElementById("rs-voices").innerText;
  out.feedback=/Missing the <b>link<\/b>/.test(v) && /What is ULDD\?/.test(v);
  out.problems=/Standards page link is broken/.test(v) && /From Mimi/i.test(v) && /3 spam or repeat reports were dropped/.test(v);
  /* the Results period (it replaced the section's own Days Shown menu, Nov 24, 2026) */
  rsOpen("web"); await wait(250);
  out.noOwnMenu=!document.getElementById("wt-days");
  RSP.range="custom"; RSP.from=day(7); RSP.to=day(1); renderResults(); await wait(200);
  out.pick=document.querySelectorAll("#rs-web .wt-bar").length===7;
  /* today so far (Nov 21, 2026): a lighter bar, a Today So Far figure, left out of the daily average */
  S.webtraffic.d0={id:"d0", date:new Date().toISOString().slice(0,10), partial:true, visits:40, views:90, pulledAt:new Date().toISOString(), devices:[["desktop",30,20]]};
  RSP.to=new Date().toISOString().slice(0,10); renderResults(); rsOpen("web"); await wait(250);
  const wt=document.getElementById("rs-web").innerText;
  out.today=document.querySelectorAll("#rs-web .wt-part").length===1 && /Today So Far/i.test(wt) && /today so far/i.test(wt) && /Today so far/.test(document.querySelector('[data-rs-open="web"]').innerText);
  /* Bot Traffic (CN-084, Nov 28, 2026): Jonna's days are marked; a day with the same signature is flagged by itself;
     raw counts stay in the totals, averages and busiest day leave them out */
  delete S.webtraffic.d0;
  const ds=["2026-11-20","2026-11-21","2026-11-22","2026-11-23","2026-11-24","2026-11-25","2026-11-26","2026-11-27","2026-11-28","2026-11-29","2026-11-30","2026-12-01"];
  Object.keys(S.webtraffic).filter(k=>k!=="_run").forEach(k=>delete S.webtraffic[k]);
  const ppl=(dt,v)=>({id:"b"+dt, date:dt, visits:v, views:Math.round(v*1.6), pages:[["/",v,v]], refs:[["",Math.round(v*0.6),Math.round(v*0.6)],["www.google.com",Math.round(v*0.3),Math.round(v*0.3)]], countries:[["US",Math.round(v*0.8),Math.round(v*0.8)],["SG",50,50]], devices:[["desktop",Math.round(v*0.8),Math.round(v*0.8)],["mobile",Math.round(v*0.2),Math.round(v*0.2)]]});
  const bot=(dt,v)=>({id:"b"+dt, date:dt, visits:v, views:Math.round(v*1.02), pages:[["/crawl-me",v,v]], refs:[["",Math.round(v*0.97),Math.round(v*0.97)]], countries:[["US",Math.round(v*0.98),Math.round(v*0.98)]], devices:[["desktop",Math.round(v*0.99),Math.round(v*0.99)]]});
  ds.forEach(dt=>{ const b=["2026-11-20","2026-11-21","2026-11-27","2026-11-28","2026-12-01"].includes(dt); S.webtraffic["b"+dt]=(b?bot:ppl)(dt, b?(dt==="2026-11-20"?370:7000):800); });
  /* a big but human day is not flagged */
  S.webtraffic["b2026-11-30"]=ppl("2026-11-30",5000);
  RSP.range="custom"; RSP.from="2026-11-20"; RSP.to="2026-12-01"; renderResults(); rsOpen("web"); await wait(250);
  const bw=document.getElementById("rs-web"), bt=bw.innerText;
  out.botBars=bw.querySelectorAll(".wt-bar.wt-bot").length===5 && bw.querySelectorAll(".wt-bar").length===12 && bw.querySelectorAll(".wt-botlbl").length===5;
  out.botMarked=wtBot(S.webtraffic["b2026-11-20"])==="marked" && wtBot(S.webtraffic["b2026-12-01"])==="signature" && wtBot(S.webtraffic["b2026-11-30"])==="" && wtBot(S.webtraffic["b2026-11-29"])==="";
  out.botNote=/Bot Traffic:/.test(bt) && /Nov 20/.test(bt) && /Dec 1/.test(bt) && /Bot Traffic/.test(bw.querySelector(".rs-legend").innerText);
  const raw=370+7000*4+800*6+5000;
  out.botRawTotal=bt.includes(raw.toLocaleString("en-US")) && /on bot days/.test(bt) && /without bot days/.test(bt);
  out.botAvg=bt.includes(Math.round((800*6+5000)/7).toLocaleString("en-US"));   /* visits a day: people's days only */
  out.botBusiest=/Busiest Day[\s\S]*Nov 30/.test(bt);
  out.botLists=!/crawl-me/.test(bt);
  out.botCard=/Bot traffic/.test(document.querySelector('[data-rs-open="web"]').innerText);
  /* Health */
  out.healthOk=(hhWebTraffic()||{}).level==="ok";
  S.webtraffic._run=Object.assign({}, S.webtraffic._run, {ok:false, error:"Cloudflare 401: Invalid token"});
  const bad=hhWebTraffic()||{}; out.healthBad=bad.level==="bad";
  S.webtraffic._run=Object.assign({}, S.webtraffic._run, {ok:true, at:new Date(Date.now()-50*36e5).toISOString()});
  out.healthStale=(hhWebTraffic()||{}).level==="bad";  /* CN-120: overdue is a Problem */
  RSP.range="year"; try{ localStorage.removeItem("mm.rs.period"); }catch(e){}
  out.ok=Object.values(out).every(v=>v===true);
  return out;
});
console.log(JSON.stringify(r), errs.length?errs:"errors []"); if(errs.length) r.ok=false;
await b.close(); process.exit(r.ok?0:1);})();
