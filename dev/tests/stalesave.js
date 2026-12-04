// A panel in a tab that can't save (Kelly, Dec 4, 2026). When MISMO Media has been updated since the page opened, Save
// keeps the panel open, never says "Saved", writes nothing, and keeps what was typed; after the refresh, opening the
// same panel brings it back, and Save then keeps it.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:900}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/live.html#matters');await p.waitForTimeout(2500);
const ed=await p.evaluate(()=>{ const e=editionsSorted().filter(x=>!x.archived).pop()||editionsSorted().pop(); return e.id; });
const r1=await p.evaluate(async(edId)=>{
  window.__hqWho="Test Person"; const out={}; const W=__MOCK.W; const wait=ms=>new Promise(r=>setTimeout(r,ms));
  const toasts=[]; const t0=window.toast; window.toast=function(m){ toasts.push(String(m)); return t0.apply(this,arguments); };
  try{ sessionStorage.removeItem("mm.paneDraft"); }catch(e){}
  const E=S.editions[edId]; openSection(E,"summit"); await wait(300);
  $("#f-headline").value="Winter Summit Is Almost Here"; $("#f-headline").dispatchEvent(new Event("input",{bubbles:true}));
  STALE.on=true; W.length=0; $("#pf-save").click(); await wait(300);
  out.stayedOpen = !!PANE && $("#pane").classList.contains("open");
  out.noSavedToast = !toasts.includes("Saved");
  out.saidWhy = /Not saved/.test($("#pf-msg").textContent);
  out.nothingWritten = W.length===0 && (S.sections[E.month+"__summit"]||{}).headline!=="Winter Summit Is Almost Here";
  out.kept = /Winter Summit Is Almost Here/.test(sessionStorage.getItem("mm.paneDraft")||"");
  /* the other buttons are held the same way */
  const amy=[...document.querySelectorAll("#pane-foot button")].find(x=>/Send to Amy/.test(x.textContent)); toasts.length=0; amy.click(); await wait(300);
  out.buttonsHeld = !!PANE && W.length===0 && !toasts.some(t=>/Sent to Amy/.test(t));
  return {out, edId};
}, ed);
/* the refresh */
await p.reload(); await p.waitForTimeout(2500);
const r2=await p.evaluate(async(edId)=>{
  window.__hqWho="Test Person"; const out={}; const W=__MOCK.W; const wait=ms=>new Promise(r=>setTimeout(r,ms));
  const E=S.editions[edId]; openSection(E,"summit"); await wait(300);
  out.cameBack = $("#f-headline").value==="Winter Summit Is Almost Here" && /is back/.test($("#pf-msg").textContent) && PANE.dirty===true;
  out.usedOnce = !sessionStorage.getItem("mm.paneDraft");
  W.length=0; $("#pf-save").click(); await wait(400);
  out.savedAfter = !PANE && (S.sections[E.month+"__summit"]||{}).headline==="Winter Summit Is Almost Here" && W.length>0;
  /* another panel doesn't pick it up */
  openSection(E,"vieaux"); await wait(200); out.otherClean = !/is back/.test($("#pf-msg").textContent); closePane(true);
  return out;
}, ed);
const out=Object.assign({}, r1.out, r2); out.ok=Object.values(out).every(v=>v===true);
console.log(JSON.stringify(out), errs.length?errs:"errors []"); if(errs.length) out.ok=false;
await b.close(); process.exit(out.ok?0:1);})();
