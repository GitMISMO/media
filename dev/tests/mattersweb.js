// MISMO Matters on the website (CN-615): once an edition is marked Sent, data/feed-matters-web.json gets its web page,
// its Vieaux Point title and one-sentence summary; .github/matters-web.mjs turns that into matters/YYYY-MM/ and
// matters/editions.json. An edition not yet Sent is never in it.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:900}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/live.html#matters');await p.waitForTimeout(2500);
const r=await p.evaluate(async()=>{ const wait=ms=>new Promise(r=>setTimeout(r,ms)); const out={};
  const m=document.getElementById("mn-pop"); if(m) m.remove();
  const store={}; let shaN=0; window.__puts=0;
  window.__hqFile={ get:async n=>({data:store[n]?JSON.parse(JSON.stringify(store[n].c)):null, sha:store[n]?store[n].sha:null}),
    put:async(n,c,sha)=>{ if(store[n] && store[n].sha!==sha){ const e=new Error("conflict"); e.status=409; throw e; } window.__puts++; store[n]={c:JSON.parse(JSON.stringify(c)), sha:"s"+(++shaN)}; return {}; } };
  const feed=()=>((store["feed-matters-web"]||{}).c||{});
  let asked=0; window.writer=async()=>{ asked++; return "Brian Vieaux explains why member companies’ votes will shape what each new Business Domain takes on first in 2027."; };
  const mo="2031-03";
  await put("editions",mo,{month:mo, dates:{publish:"2031-03-20"}, done:{}}); await wait(200);
  await put("sections",mo+"__vieaux",{month:mo,key:"vieaux",status:"approved",headline:"A Test Vieaux Point",body:"**President’s Vieaux Point**\n*By Brian Vieaux, CMB, President of MISMO*\n\nThis is the opening line of the article for the test. It goes on from there."}); await wait(300);
  MW.last=""; await mwSync(); await wait(50);
  out.notSent=!(feed().editions||{})[mo];
  await patch("editions",mo,{done:{publish:true}}); await wait(300);
  MW.last=""; await mwSync(); await wait(50);
  const e=(feed().editions||{})[mo]||{};
  out.sent=!!e.html && /^<!doctype html>/i.test(e.html) && /MISMO Matters \| March 2031/.test(e.html) && e.label==="March 2031" && e.sentOn==="2031-03-20" && !!e.version && !!e.at;
  out.vieaux=!!e.vieauxPoint && e.vieauxPoint.title==="A Test Vieaux Point" && /^Brian Vieaux explains/.test(e.vieauxPoint.summary);
  out.vieauxHtml=!!e.vieauxPoint && /^<p>This is the opening line of the article for the test\. It goes on from there\.<\/p>$/.test(e.vieauxPoint.html||"");
  out.askedOnce=asked===1;
  /* nothing changed: no new save, no new summary */
  const before=window.__puts; MW.last=""; await mwSync(); out.noRewrite=window.__puts===before && asked===1;
  /* the summary falls back to the article's opening line when it can't be written */
  window.writer=async()=>{ throw new Error("no writer"); };
  await patch("sections",mo+"__vieaux",{headline:"A Changed Vieaux Point"}); await wait(300);
  MW.last=""; await mwSync(); await wait(50);
  const f=(feed().editions||{})[mo]||{};
  out.fallback=f.vieauxPoint && f.vieauxPoint.title==="A Changed Vieaux Point" && f.vieauxPoint.summary==="This is the opening line of the article for the test.";
  out.health=typeof hhMattersWeb==="function" && !!hhMattersWeb();
  out.ok=Object.values(out).every(v=>v===true);
  return out; });
console.log(JSON.stringify(r), errs.length?errs:"errors []"); if(errs.length) r.ok=false;
await b.close(); process.exit(r.ok?0:1);})();
