// MyMISMO: MISMO Trivia is the last tab, and the Championship Window's date boxes look like the other boxes beside them
// (same border, corners and height), in light and dark (Jonna, Dec 8, 2026). The relay is a stand-in: nothing is sent.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:900}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/live.html');await p.waitForTimeout(2500);
const r=await p.evaluate(async()=>{ const wait=ms=>new Promise(r=>setTimeout(r,ms)); const out={};
  document.querySelectorAll('[id^=mn-pop]').forEach(e=>e.remove());
  const realFetch=window.fetch;
  const trivia={month:"2026-12", quarter:"2026-Q4", boards:[{month:"2026-12", players:3, top:[{rank:1,name:"Ann A",score:90,right:9}]}], quarters:[{quarter:"2026-Q4", finalists:[], standings:null}], champ:null};
  window.fetch=(u,o)=>{ const s=String(u); const m=s.match(/\/mymismo\/staff\/(reports|trivia|stats)/);
    if(m){ const body={reports:{reports:[], open:0}, trivia}[m[1]]; return Promise.resolve(new Response(body?JSON.stringify(body):'{}',{status:body?200:404})); }
    if(/summit-agenda|\/mymismo\/push\//.test(s)) return Promise.resolve(new Response('{}',{status:404}));
    return realFetch(u,o); };
  window.ResourcesSession={token:()=>"test-token"};
  await mymLoad(true); go("mymismo"); await wait(80);
  const subs=[...document.querySelectorAll('#page-mymismo [data-mym-sub]')].map(x=>x.dataset.mymSub);
  out.tabs=subs.join(","); out.triviaLast=subs.length>1 && subs[subs.length-1]==="trivia";
  MYM.sub="trivia"; renderMyMISMO(); await wait(50);
  const look=()=>{ const q=document.getElementById('mym-cq'), o=document.getElementById('mym-co'), cs=getComputedStyle(o), qs=getComputedStyle(q);
    return {same: cs.borderTopLeftRadius===qs.borderTopLeftRadius && cs.borderTopColor===qs.borderTopColor && cs.backgroundColor===qs.backgroundColor && Math.abs(o.getBoundingClientRect().height-q.getBoundingClientRect().height)<=2,
      h:[Math.round(q.getBoundingClientRect().height),Math.round(o.getBoundingClientRect().height)].join("/")}; };
  const L=look(); out.lightSame=L.same; out.heights=L.h;
  document.documentElement.setAttribute("data-theme","dark"); await wait(30); out.darkSame=look().same; document.documentElement.removeAttribute("data-theme");
  window.fetch=realFetch; delete window.ResourcesSession;
  out.ok=out.triviaLast&&out.lightSame&&out.darkSame; return out; });
console.log(JSON.stringify(r), errs.length?errs:"errors []"); if(errs.length) r.ok=false;
await b.close(); process.exit(r.ok?0:1);})();
