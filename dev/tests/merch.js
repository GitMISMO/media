// Merch Inventory (Jonna, Dec 1, 2026): a card on Orders that Amy keeps and Bernie sees in Summit HQ's The Trunk. Items
// and their counts live here; what Bernie packs, gives out and brings back comes from The Trunk (feed-trunk-merch).
// On hand = received and counted here less given out; in the trunk = packed less given out less returned. The result is
// published for The Trunk (feed-merch-inventory) only after The Trunk's feed was read.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:900}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/live.html');await p.waitForTimeout(2500);
const r=await p.evaluate(async()=>{ const wait=ms=>new Promise(r=>setTimeout(r,ms)); const out={};
  if(typeof merchCard!=="function") return {ok:true, skipped:"no merch inventory in this build"};
  document.querySelectorAll('[id^=mn-pop]').forEach(e=>e.remove());
  let trunk={updatedAt:new Date().toISOString(), moves:[]}; const pub=[];
  window.__hqSummitFeed=()=>Promise.resolve(JSON.parse(JSON.stringify(trunk)));
  const realFile=window.__hqFile; window.__hqFile={get:()=>Promise.resolve({data:pub.length?JSON.parse(pub[pub.length-1]):null, sha:"x"}), put:(n,c)=>{ if(n==="feed-merch-inventory") pub.push(c); return Promise.resolve({}); }};
  MM.trunk=null; MM.at=0; MM.lastSig="";
  go("orders"); renderOrders(); await wait(300);
  const card=()=>document.querySelector("#page-orders .mmc"), pb=()=>document.getElementById("pane-body");
  out.card=!!card() && /Merch Inventory/.test(card().innerText);
  card().querySelector("#mm-add").click(); await wait(250);
  pb().querySelector("#f-name").value="Test Quarter-Zip"; pb().querySelector("#f-size").value="Large"; pb().querySelector("#f-reorderAt").value="95"; pb().querySelector("#f-_start").value="100";
  document.getElementById("pf-save").click(); await wait(600);
  const it=vals("merch").find(x=>x.name==="Test Quarter-Zip");
  out.saved=!!it && mmMoves(it.id).length===1 && mmMoves(it.id)[0].qty===100 && !("_start" in it) && !("moves" in it);
  if(!it) return out;
  trunk.moves=[{id:"t1", item:it.id, qty:40, kind:"packed", summit:"2027-winter", at:"2027-01-10T12:00:00Z", by:"Bernie"},{id:"t2", item:it.id, qty:10, kind:"used", summit:"2027-winter", at:"2027-01-12T12:00:00Z", by:"Bernie"},{id:"t3", item:it.id, qty:5, kind:"returned", at:"2027-01-15T12:00:00Z", by:"Bernie"}];
  await mmLoadTrunk(true); await wait(200);
  let s=mmStock(S.merch[it.id]); out.stock=s.onHand===90 && s.inTrunk===25 && s.inStorage===65 && s.low===true;
  const row=card().querySelector('[data-mm="'+it.id+'"]'); out.row=!!row && /Reorder/.test(row.innerText) && /90/.test(row.innerText);
  /* Received 20 */
  row.click(); await wait(250); out.history=/Given out 10/.test(pb().innerText) && /Packed into the trunk 40/.test(pb().innerText);
  pb().querySelector("#f-_qty").value="20"; [...document.querySelectorAll("#pane-foot button")].find(x=>x.textContent==="Received").click(); await wait(1500);   /* let the stand-in save relay's own update land first */
  s=mmStock(S.merch[it.id]); out.received=s.onHand===110 && !s.low;
  /* Set the Count to 100 */
  pb().querySelector("#f-_qty").value="100"; [...document.querySelectorAll("#pane-foot button")].find(x=>x.textContent==="Set the Count").click(); await wait(600);
  out.counted=false; for(let i=0;i<25 && !out.counted;i++){ s=mmStock(S.merch[it.id]); out.counted=s.onHand===100 && mmMoves(it.id).some(m=>m.qty===-10 && m.why==="count"); if(!out.counted) await wait(300); }
  closePane(true);
  await mmPublish(); const last=pub.length?JSON.parse(pub[pub.length-1]):null; const li=last&&last.items.find(x=>x.id===it.id);
  out.published=!!li && li.onHand===100 && li.inTrunk===25 && li.inStorage===75 && li.low===false;
  /* never publishes before The Trunk was read */
  const n=pub.length; MM.trunk=null; MM.lastSig=""; await mmPublish(); out.waitsForTrunk=pub.length===n;
  window.__hqFile=realFile; mmMoves(it.id).forEach(m=>delete S.merchmoves[m.id]); delete S.merch[it.id]; MM.trunk=null;
  out.ok=Object.values(out).every(v=>v===true); return out; });
console.log(JSON.stringify(r), errs.length?errs:"errors []"); if(errs.length) r.ok=false;
await b.close(); process.exit(r.ok?0:1);})();
