// Merch Inventory (Jonna, Dec 1, 2026; two-way since CN-141): a card on Orders that Amy and Bernie both keep. Each system
// keeps its own record (here merch and merchmoves; Summit HQ's feed-trunk-merch {items, moves}) and both add up the two
// records with the same sums: all moves oldest first by at (then id); count sets storage to qty less the trunk (the trunk
// cut to qty if it held more); added adds to storage; removed takes from it; packed moves storage to trunk; used takes from
// the trunk; returned moves trunk to storage. The result and Amy's moves are published for The Trunk
// (feed-merch-inventory) only after Summit HQ's record was read.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:900}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/live.html');await p.waitForTimeout(2500);
const r=await p.evaluate(async()=>{ const wait=ms=>new Promise(r=>setTimeout(r,ms)); const out={};
  if(typeof merchCard!=="function") return {ok:true, skipped:"no merch inventory in this build"};
  document.querySelectorAll('[id^=mn-pop]').forEach(e=>e.remove());
  let trunk={updatedAt:new Date().toISOString(), items:[], moves:[]}; const pub=[];
  window.__hqSummitFeed=()=>Promise.resolve(JSON.parse(JSON.stringify(trunk)));
  const realFile=window.__hqFile; window.__hqFile={get:()=>Promise.resolve({data:pub.length?JSON.parse(pub[pub.length-1]):null, sha:"x"}), put:(n,c)=>{ if(n==="feed-merch-inventory") pub.push(c); return Promise.resolve({}); }};
  MM.trunk=null; MM.at=0; MM.lastSig="";
  go("orders"); renderOrders(); await wait(300);
  const card=()=>document.querySelector("#page-orders .mmc"), pb=()=>document.getElementById("pane-body");
  const btn=t=>[...document.querySelectorAll("#pane-foot button")].find(x=>x.textContent===t);
  out.card=!!card() && /Merch Inventory/.test(card().innerText);
  /* Amy adds an item with a starting count: a count move */
  card().querySelector("#mm-add").click(); await wait(250);
  pb().querySelector("#f-name").value="Test Quarter-Zip"; pb().querySelector("#f-size").value="Large"; pb().querySelector("#f-reorderAt").value="95"; pb().querySelector("#f-_start").value="100";
  document.getElementById("pf-save").click(); await wait(600);
  const it=vals("merch").find(x=>x.name==="Test Quarter-Zip");
  out.saved=!!it && mmMoves(it.id).length===1 && mmMoves(it.id)[0].kind==="count" && mmMoves(it.id)[0].qty===100 && !("_start" in it) && !("moves" in it);
  if(!it) return out;
  const t0=Date.parse(mmMoves(it.id)[0].at), at=ms=>new Date(t0+ms).toISOString();   /* Bernie's moves come just after Amy's starting count */
  /* Bernie's record: his own item with a starting count, and trunk moves on Amy's item */
  trunk.items=[{id:"hq-pins", name:"Test MISMO Pin", kind:"Pins", size:"", reorderAt:20, at:at(1), by:"Bernie"}];
  trunk.moves=[
    {id:"t0", item:"hq-pins", qty:50, kind:"count", summit:"", at:at(1), by:"Bernie", note:"Starting count"},
    {id:"t1", item:it.id, qty:40, kind:"packed", summit:"2026-winter", at:at(2), by:"Bernie"},
    {id:"t2", item:it.id, qty:10, kind:"used", summit:"2026-winter", at:at(3), by:"Bernie"},
    {id:"t3", item:it.id, qty:5, kind:"returned", summit:"2026-winter", at:at(4), by:"Bernie"},
    {id:"t4", item:"hq-pins", qty:30, kind:"packed", summit:"2026-winter", at:at(2), by:"Bernie"},
    {id:"t5", item:"hq-pins", qty:20, kind:"count", summit:"", at:at(5), by:"Bernie", note:"Recount"},   /* cuts the trunk from 30 to 20, storage 0 */
    {id:"t6", item:"hq-pins", qty:3, kind:"removed", summit:"", at:at(6), by:"Bernie"}];
  await mmLoadTrunk(true); await wait(200);
  let s=mmStock(S.merch[it.id]); out.stock=s.onHand===90 && s.inTrunk===25 && s.inStorage===65 && s.used===10 && s.low===true;
  const pins=mmStock(trunk.items[0]); out.bernieSums=pins.onHand===17 && pins.inTrunk===20 && pins.inStorage===-3 && pins.low===true;
  /* oldest first by at, then id */
  const all=mmAllMoves(); out.order=all.every((m,i)=>!i || Date.parse(all[i-1].at)<=Date.parse(m.at)) && all.findIndex(m=>m.id==="t1")<all.findIndex(m=>m.id==="t4");
  const row=card().querySelector('[data-mm="'+it.id+'"]'); out.row=!!row && /Reorder/.test(row.innerText) && /90/.test(row.innerText);
  const hrow=card().querySelector('[data-mm="hq-pins"]'); out.bernieRow=!!hrow && /Test MISMO Pin/.test(hrow.innerText) && /Summit HQ/.test(hrow.innerText) && /17/.test(hrow.innerText);
  /* Bernie's item opens read only: no Save, no Archive, but Amy can record moves on it */
  hrow.click(); await wait(250);
  out.bernieOpen=!document.getElementById("pf-save") && !document.getElementById("pf-del") && !!btn("Added") && /Counted: 20/.test(pb().innerText) && /Summit HQ/.test(pb().innerText);
  pb().querySelector("#f-_qty").value="10"; btn("Added").click(); await wait(800);
  out.addedToBernie=false; for(let i=0;i<20 && !out.addedToBernie;i++){ out.addedToBernie=mmStock(trunk.items[0]).onHand===27 && mmMoves("hq-pins").some(m=>m.kind==="added" && m.qty===10) && !S.merch["hq-pins"]; if(!out.addedToBernie) await wait(300); }
  closePane(true); renderOrders(); await wait(200);
  /* Added 20 on Amy's item */
  card().querySelector('[data-mm="'+it.id+'"]').click(); await wait(250); out.history=/Given Out 10/.test(pb().innerText) && /Packed into the trunk 40/.test(pb().innerText) && /Counted: 100/.test(pb().innerText);
  pb().querySelector("#f-_qty").value="20"; btn("Added").click(); await wait(1500);   /* let the stand-in save relay's own update land first */
  s=mmStock(S.merch[it.id]); out.added=s.onHand===110 && s.inStorage===85 && !s.low;
  /* Taken Out 5 */
  pb().querySelector("#f-_qty").value="5"; btn("Taken Out").click(); await wait(600);
  out.removed=false; for(let i=0;i<20 && !out.removed;i++){ s=mmStock(S.merch[it.id]); out.removed=s.onHand===105 && mmMoves(it.id).some(m=>m.kind==="removed" && m.qty===5); if(!out.removed) await wait(300); }
  /* Taken Out more than in storage is refused */
  const n0=mmMoves(it.id).length; pb().querySelector("#f-_qty").value="999"; btn("Taken Out").click(); await wait(500); out.refused=mmMoves(it.id).length===n0;
  /* Set the Count to 100: a count move with how many there are now */
  pb().querySelector("#f-_qty").value="100"; btn("Set the Count").click(); await wait(600);
  out.counted=false; for(let i=0;i<25 && !out.counted;i++){ s=mmStock(S.merch[it.id]); out.counted=s.onHand===100 && s.inTrunk===25 && s.inStorage===75 && mmMoves(it.id).some(m=>m.qty===100 && m.kind==="count" && m.note!=="Starting count"); if(!out.counted) await wait(300); }
  closePane(true);
  /* a move from before CN-141 (no kind, qty the change) still counts as added or removed */
  S.merchmoves["mvlegacy"]={id:"mvlegacy", item:it.id, at:"2099-01-01T00:00:00Z", by:"Amy", qty:-4, why:"count", note:""};
  s=mmStock(S.merch[it.id]); out.legacy=s.onHand===96 && mmNorm(S.merchmoves["mvlegacy"]).kind==="removed" && mmNorm(S.merchmoves["mvlegacy"]).qty===4;
  delete S.merchmoves["mvlegacy"];
  /* published: Amy's items with the totals, and Amy's moves in the shared shape (never Bernie's) */
  await mmPublish(); const last=pub.length?JSON.parse(pub[pub.length-1]):null; const li=last&&last.items.find(x=>x.id===it.id);
  out.published=!!li && li.onHand===100 && li.inTrunk===25 && li.inStorage===75 && li.low===false && li.reorderAt===95 && !last.items.some(x=>x.id==="hq-pins");
  out.pubMoves=!!last && Array.isArray(last.moves) && last.moves.filter(m=>m.item===it.id).length===4 && last.moves.some(m=>m.item==="hq-pins" && m.kind==="added" && m.qty===10)
    && !last.moves.some(m=>/^t\d$/.test(m.id)) && last.moves.every(m=>Object.keys(m).sort().join()==="at,by,id,item,kind,note,qty,summit");
  /* System Health names Bernie's items and his move kinds */
  const hh=hhMerch(); out.health=!!hh && /2 items/.test(JSON.stringify(hh)) && /1 Bernie added/.test(JSON.stringify(hh)) && /counted/.test(JSON.stringify(hh)) && /taken out/.test(JSON.stringify(hh));
  /* never publishes before The Trunk was read */
  const n=pub.length; MM.trunk=null; MM.lastSig=""; await mmPublish(); out.waitsForTrunk=pub.length===n;
  window.__hqFile=realFile; mmMoves(it.id).concat(mmMoves("hq-pins")).forEach(m=>delete S.merchmoves[m.id]); delete S.merch[it.id]; MM.trunk=null;
  out.ok=Object.values(out).every(v=>v===true); return out; });
console.log(JSON.stringify(r), errs.length?errs:"errors []"); if(errs.length) r.ok=false;
await b.close(); process.exit(r.ok?0:1);})();
