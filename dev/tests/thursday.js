// MISMO Matters goes out on the third Thursday (Jonna, Dec 4, 2026). A new edition's send date is the month's third
// Thursday, every step lands on a working day, and Start the Next Edition uses it.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:900}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/live.html#matters');await p.waitForTimeout(2500);
const r=await p.evaluate(async()=>{
  window.__hqWho="Test Person"; const out={}; const wait=ms=>new Promise(r=>setTimeout(r,ms)); const dow=d=>P(d).getDay();
  /* every month of 2027: the third Thursday, and no step on a weekend or MISMO holiday */
  const bad=[];
  for(let m=0;m<12;m++){ const t=thirdThu(2027,m); const d=P(t);
    if(d.getDay()!==4 || d.getDate()<15 || d.getDate()>21) bad.push("send "+t);
    const c=cadenceFrom(workday(t,1)); Object.entries(c).forEach(([k,v])=>{ if(offDay(v)) bad.push(k+" "+v); });
    if(!(c.review<c.build && c.build<c.test && c.test<c.approve && c.approve<c.publish)) bad.push("order "+t); }
  out.everyMonth = bad.length===0; if(bad.length) out.bad=bad.join("; ");
  out.dec2026 = thirdThu(2026,11)==="2026-12-17" && thirdThu(2027,0)==="2027-01-21";
  const last=editionsSorted().pop(); await startNextEdition(); await wait(300);
  const N=editionsSorted().pop(), [y,mo]=N.month.split("-").map(Number);
  out.nextEdition = N.month>last.month && N.dates.publish===workday(thirdThu(y,mo-1),1) && (dow(N.dates.publish)===4 || offDay(thirdThu(y,mo-1)));
  out.ok=Object.entries(out).every(([k,v])=>k==="bad"||v===true); return out; });
console.log(JSON.stringify(r), errs.length?errs:"errors []"); if(errs.length) r.ok=false;
await b.close(); process.exit(r.ok?0:1);})();
