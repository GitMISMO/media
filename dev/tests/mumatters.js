// MISMO Matters Mic'd Up section (Amy, Dec 14, 2026): the pane lists each episode in the edition's window with its guest
// and company as they print, flags a missing company, and Edit Episode opens that episode. Nothing is sent.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:900}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/live.html');await p.waitForTimeout(2500);
const r=await p.evaluate(async()=>{ const wait=ms=>new Promise(r=>setTimeout(r,ms)); const out={};
  document.querySelectorAll('[id^=mn-pop]').forEach(e=>e.remove());
  const ed=curEdition()||Object.values(S.editions)[0]; out.edition=!!ed; if(!ed) return out;
  const from=add(prevPublish(ed),1), day=from>ed.dates.publish?ed.dates.publish:from;
  await put("episodes","mu-t1",{num:91,season:"9",airDate:day,title:"Test Talk",guests:"Pat Quigley",company:"",youtubeDone:true});
  await put("episodes","mu-t2",{num:92,season:"9",airDate:day,title:"Second Talk",guests:"Dana Ruiz",company:"Beta Bank",youtubeDone:true});
  go("matters"); await wait(100); openSection(ed,"micdup"); await wait(200);
  const pane=document.querySelector(".pane")||document.body, rows=[...pane.querySelectorAll(".mu-row")].map(x=>x.innerText);
  out.rows=rows.some(t=>/Pat Quigley/.test(t) && /no company/.test(t)) && rows.some(t=>/Dana Ruiz, Beta Bank/.test(t));
  const btn=pane.querySelector('[data-sec-ep="mu-t2"]'); out.button=!!btn;
  if(btn){ btn.click(); await wait(200); const c=document.getElementById("f-company"); out.opens=!!c && c.value==="Beta Bank"; }
  out.ok=Object.values(out).every(v=>v===true);
  return out; });
console.log(JSON.stringify(r), errs.length?errs:"errors []"); if(errs.length) r.ok=false;
await b.close(); process.exit(r.ok?0:1);})();
