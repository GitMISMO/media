/* ================= Merch Inventory (Jonna, Dec 1, 2026; two-way since CN-141) =================
   One count of MISMO's merch that Amy sees here and Bernie sees in Summit HQ's The Trunk, without a third system.
   Each system keeps its own record of what it did, and both add up the two records with the same sums (CN-141).
   MISMO Media's record: the items Amy adds (collection merch: {id, name, kind, size, reorderAt, notes, imageLib, imageId,
   archived}) and every change she makes as its own move (collection merchmoves: {id, item, qty, kind, summit, at, by,
   note}; kind count (qty = how many there are now, trunk included), added, removed (Taken Out), and packed, used,
   returned, which only Bernie records today). Moves from before CN-141 have no kind ({why: received or count, qty = the
   change}); they count as added (or removed when qty is below 0), which keeps the totals they made.
   Summit HQ's record, read only (relay summit-hq/data/feed-trunk-merch): {updatedAt, items:[{id (hq-…), name, kind,
   size, reorderAt, at, by}], moves:[{id, item, qty, kind, summit, at, by, note}]}. Bernie's items show here next to
   Amy's, with their own ids, and are never renamed or removed here.
   The sums (mmCalc), for every item from nothing, all moves from both records oldest first by at (then id): count sets
   storage to qty less what is in the trunk (the trunk is cut to qty if it held more); added adds to storage; removed
   takes from storage; packed moves storage to trunk; used takes from the trunk; returned moves trunk to storage;
   on hand = storage + trunk; low when on hand is at or below reorderAt.
   MISMO Media publishes its record and the totals for The Trunk (data/feed-merch-inventory, read only: {updatedAt,
   source, items:[{id, name, kind, size, onHand, inStorage, inTrunk, reorderAt, low}], moves:[…the shape above]}). */
const MM={trunk:null, at:0, busy:false, err:"", pubAt:"", pubErr:"", lastSig:""};
const MERCH_KINDS=["Apparel","Bags","Drinkware","Pins","Pens and Notebooks","Stickers","Tech","Other"];
const MM_KINDS=["count","added","removed","packed","used","returned"];
const MM_SAY={count:"Counted", added:"Added", removed:"Taken Out", packed:"Packed into the trunk", used:"Given Out", returned:"Back to storage"};
/* one of Amy's moves in the shared shape (older moves without a kind become added or removed) */
function mmNorm(m){
  if(!m) return null;
  let kind=m.kind, qty=+m.qty||0;
  if(!kind){ kind=qty<0?"removed":"added"; qty=Math.abs(qty); }
  return {id:m.id, item:m.item, qty, kind, summit:m.summit||"", at:m.at||"", by:m.by||"", note:m.note||""};
}
function mmOwnMoves(){ return vals("merchmoves").filter(m=>m && m.item && !m._deletedAt).map(mmNorm); }
function mmTrunkMoves(){ return ((MM.trunk||{}).moves||[]).filter(m=>m && m.item); }
function mmTrunkItems(){ return ((MM.trunk||{}).items||[]).filter(x=>x && x.id && !(S.merch[x.id])); }
function mmMoves(id){ return vals("merchmoves").filter(m=>m && m.item===id && !m._deletedAt); }
function mmItems(){ return vals("merch").filter(x=>x && !x.archived && !x._deletedAt).sort((a,b)=>String(a.name||"").localeCompare(String(b.name||""))); }
/* Amy's items and Bernie's together, for the card */
function mmAllItems(){
  return mmItems().map(it=>Object.assign({}, it, {_hq:false}))
    .concat(mmTrunkItems().map(it=>Object.assign({}, it, {_hq:true})))
    .sort((a,b)=>String(a.name||"").localeCompare(String(b.name||"")));
}
async function mmLoadTrunk(force){
  if(!window.__hqSummitFeed || MM.busy) return;
  if(!force && MM.at && Date.now()-MM.at<5*60000) return;
  MM.busy=true;
  try{ const f=await window.__hqSummitFeed("feed-trunk-merch");
    MM.trunk={updatedAt:(f&&f.updatedAt)||"", items:f&&Array.isArray(f.items)?f.items:[], moves:f&&Array.isArray(f.moves)?f.moves:[]}; MM.err=""; }
  catch(e){ MM.err=(e&&e.message)||"couldn't read The Trunk"; }
  MM.at=Date.now(); MM.busy=false;
  if(TAB==="orders") renderOrders();
  mmPublishSoon();
}
/* both records, oldest first by at, then id */
function mmAllMoves(){
  const t=s=>{ const n=Date.parse(s||""); return isNaN(n)?0:n; };
  return mmOwnMoves().map(m=>Object.assign({}, m, {_hq:false})).concat(mmTrunkMoves().map(m=>Object.assign({}, m, {_hq:true})))
    .sort((a,b)=>(t(a.at)-t(b.at)) || (String(a.id||"")<String(b.id||"")?-1:String(a.id||"")>String(b.id||"")?1:0));
}
/* the sums (CN-141), for every item at once */
function mmCalc(){
  const out={};
  for(const m of mmAllMoves()){
    const s=out[m.item]||(out[m.item]={storage:0, trunk:0, used:0}), q=Math.abs(+m.qty||0);
    if(m.kind==="count"){ const n=Math.max(0,+m.qty||0); s.trunk=Math.min(s.trunk, n); s.storage=n-s.trunk; }
    else if(m.kind==="added") s.storage+=q;
    else if(m.kind==="removed") s.storage-=q;
    else if(m.kind==="packed"){ s.storage-=q; s.trunk+=q; }
    else if(m.kind==="used"){ s.trunk-=q; s.used+=q; }
    else if(m.kind==="returned"){ s.trunk-=q; s.storage+=q; }
  }
  return out;
}
const mmReorder=it=>it.reorderAt===""||it.reorderAt==null||isNaN(+it.reorderAt)?null:+it.reorderAt;
/* the numbers for one item */
function mmStock(it, calc){
  const c=(calc||mmCalc())[it.id]||{storage:0, trunk:0, used:0}, onHand=c.storage+c.trunk, r=mmReorder(it);
  return {onHand, inTrunk:c.trunk, inStorage:c.storage, used:c.used, low:r!=null && onHand<=r};
}
/* the feed The Trunk reads, written only when something in it changes */
let MM_T=null;
function mmPublishSoon(){ clearTimeout(MM_T); MM_T=setTimeout(mmPublish, 1500); }
function mmFeed(){
  const calc=mmCalc();
  const items=mmItems().map(it=>{ const s=mmStock(it, calc); return {id:it.id, name:it.name||"", kind:it.kind||"", size:it.size||"", onHand:s.onHand, inStorage:s.inStorage, inTrunk:s.inTrunk, reorderAt:mmReorder(it), low:s.low}; });
  const moves=mmOwnMoves().sort((a,b)=>String(a.at).localeCompare(String(b.at))||String(a.id).localeCompare(String(b.id)));
  return {items, moves};
}
async function mmPublish(){
  if(!window.__hqFile || !LIVE || TOUR || !LOADED.has("merch") || !LOADED.has("merchmoves") || !MM.trunk) return;   /* never publish totals before Summit HQ's record was read */
  const f=mmFeed(), sig=JSON.stringify(f); if(sig===MM.lastSig) return;
  try{ const cur=await window.__hqFile.get("feed-merch-inventory");
    if(cur.data && JSON.stringify({items:cur.data.items||[], moves:cur.data.moves||[]})===sig){ MM.lastSig=sig; return; }
    await window.__hqFile.put("feed-merch-inventory", JSON.stringify({updatedAt:new Date().toISOString(), source:"MISMO Media", items:f.items, moves:f.moves}), cur.sha);
    MM.lastSig=sig; MM.pubAt=new Date().toISOString(); MM.pubErr=""; }
  catch(e){ MM.pubErr=(e&&e.message)||"couldn't update the feed"; }
}
function merchCard(){
  mmLoadTrunk();
  const calc=mmCalc(), list=mmAllItems(), rows=list.map(it=>Object.assign({it}, mmStock(it, calc)));
  const low=rows.filter(r=>r.low).length, total=rows.reduce((n,r)=>n+Math.max(0,r.onHand),0), trunk=rows.reduce((n,r)=>n+r.inTrunk,0);
  return '<div class="card mmc" style="margin-bottom:22px"><div class="ch"><h2>Merch Inventory</h2><span class="cnt">'+list.length+'</span>'+
      '<span class="note">'+total.toLocaleString()+' on hand · '+trunk.toLocaleString()+' in the trunk'+(low?' · <span style="color:var(--bad);font-weight:600">'+low+' to reorder</span>':'')+(MM.err?' · <span style="color:var(--bad)">The Trunk couldn\'t be read: '+esc(MM.err)+'</span>':'')+'</span>'+
      '<div class="r"><button class="btn sm" type="button" id="mm-add">+ Add Merch Item</button></div></div>'+
    (rows.length?'<div class="tw" tabindex="0"><table class="t"><thead><tr><th>Item</th><th>Type</th><th class="n">On Hand</th><th class="n">In Storage</th><th class="n">In the Trunk</th><th class="n">Reorder At</th><th>Status</th></tr></thead><tbody>'+
      rows.map(r=>{ const ro=mmReorder(r.it); return '<tr class="click" data-mm="'+esc(r.it.id)+'"><td><b>'+esc(r.it.name||"Untitled")+'</b>'+(r.it.size?'<span class="t2">'+esc(r.it.size)+'</span>':'')+(r.it._hq?'<span class="t2">Added in Summit HQ'+(r.it.by?' by '+esc(r.it.by):'')+'</span>':'')+'</td><td>'+esc(r.it.kind||"")+'</td><td class="n"><b>'+r.onHand.toLocaleString()+'</b></td><td class="n">'+r.inStorage.toLocaleString()+'</td><td class="n">'+r.inTrunk.toLocaleString()+'</td><td class="n">'+(ro==null?'—':ro.toLocaleString())+'</td><td>'+(r.low?'<span class="chip changes">Reorder</span>':'<span class="chip ok">In Stock</span>')+'</td></tr>'; }).join("")+'</tbody></table></div>'
      :'<div class="empty">No merch listed yet. Press + Add Merch Item for each thing MISMO keeps on hand (shirts, pins, pens, bags), with how many there are now. Items Bernie adds in Summit HQ show here too.</div>')+
    '<p class="mm-foot">Bernie sees the same numbers in Summit HQ\'s The Trunk. What he adds, counts, takes out, packs, gives out at a summit and brings back shows here, and what you change here shows there.</p></div>';
}
function wireMerch(el){
  const a=$("#mm-add",el); if(a) a.onclick=()=>openMerch(null);
  $$("[data-mm]",el).forEach(r=>r.onclick=()=>openMerch(r.dataset.mm));
}
function openMerch(id){
  const hq=id?mmTrunkItems().find(x=>x.id===id):null;
  if(id && !S.merch[id] && !hq) return;
  const it=hq?Object.assign({}, hq):id?Object.assign({}, S.merch[id]):{kind:"Apparel"};
  const nid=id||uid("m"), st=id?mmStock(hq||S.merch[id]):null;
  const hist=id?mmAllMoves().filter(m=>m.item===id).map(m=>({at:m.at, by:m._hq?(m.by||"Bernie")+" (Summit HQ)":m.by,
      text:(MM_SAY[m.kind]||m.kind||"Changed")+(m.kind==="count"?": "+(Math.max(0,+m.qty||0)).toLocaleString():" "+Math.abs(+m.qty||0).toLocaleString())+(m.summit?" · "+m.summit:"")+(m.note?" · "+m.note:"")}))
    .reverse():[];
  const imgDoc={imageLib:it.imageLib||"", imageId:it.imageId||"", month:(curEdition()||{}).id||""};
  const ro=mmReorder(it);
  const fields=hq?[{sec:"The Item"},
      {k:"_hqn",label:"Item",type:"ro",wide:true,get:()=>it.name||"Untitled"},
      {k:"_hqk",label:"Type",type:"ro",get:()=>it.kind||""},
      {k:"_hqs",label:"Size or Color",type:"ro",get:()=>it.size||""},
      {k:"_hqr",label:"Reorder At",type:"ro",get:()=>ro==null?"":ro.toLocaleString()},
      {k:"_hqb",label:"Added",type:"ro",get:()=>"In Summit HQ"+(it.by?" by "+it.by:"")+(it.at?", "+fS(String(it.at).slice(0,10)):"")+". Bernie changes its name and details there."}]
    :[{sec:"The Item"},
      {k:"name",label:"Item",wide:true,ph:"e.g. MISMO Quarter-Zip, Navy"},
      {k:"kind",label:"Type",type:"select",opts:MERCH_KINDS},
      {k:"size",label:"Size or Color",ph:"e.g. Large, or Navy"},
      {k:"reorderAt",label:"Reorder At",type:"number",hint:"Shows Reorder when the count on hand gets this low"},
      ...(id?[]:[{k:"_start",label:"How Many Are There Now",type:"number"}]),
      {k:"_img",label:"Image",type:"html",html:()=>imageField(imgDoc, "Uploading adds the picture to the Image Library too.")},
      {k:"notes",label:"Notes",type:"textarea",rows:2,ph:"Vendor, where it's stored, anything worth knowing"}];
  if(id) fields.push({sec:"Count"},{k:"_n",type:"html",html:()=>'<div class="mm-nums"><div><b>'+st.onHand.toLocaleString()+'</b><span>On Hand</span></div><div><b>'+st.inStorage.toLocaleString()+'</b><span>In Storage</span></div><div><b>'+st.inTrunk.toLocaleString()+'</b><span>In the Trunk</span></div><div><b>'+st.used.toLocaleString()+'</b><span>Given Out</span></div></div>'},
    {k:"_qty",label:"How Many",type:"number",hint:"For Added or Taken Out, how many; for Set the Count, how many there are now, the trunk included"},
    {k:"_why",label:"Note",ph:"Optional, e.g. the order it came from"},
    {k:"_h",type:"html",html:()=>hist.length?'<div class="fsec">History</div><ul class="frnotes">'+hist.map(h=>'<li><b>'+esc(h.text)+'</b><br>'+esc(fS(String(h.at||"").slice(0,10)))+(h.by?' · '+esc(h.by):'')+'</li>').join("")+'</ul>':''});
  const base=()=>Object.assign({}, S.merch[nid]||it);
  /* every change Amy makes is a new move; a mistake is put right with another move, never an edit */
  const addMove=async(kind)=>{ const raw=($("#f-_qty")||{}).value, q=+(raw||0), note=(($("#f-_why")||{}).value||"").trim();
    if(raw==="" || isNaN(q) || q<0 || (kind!=="count" && !q)){ toast(kind==="count"?"Put in how many there are now.":"Put in how many.",3000); throw new Error("qty"); }
    const s=mmStock(hq||base());
    if(kind==="count" && q===s.onHand){ toast("That's already the count.",3000); return; }
    if(kind==="removed" && q>s.inStorage){ toast("Only "+s.inStorage.toLocaleString()+" are in storage. Set the Count if that's wrong.",4000); throw new Error("qty"); }
    if(await put("merchmoves", uid("mv"), {item:nid, kind, qty:q, summit:"", at:new Date().toISOString(), by:WHO()||"", note})===false) return;
    toast(kind==="added"?"Added "+q:kind==="removed"?"Took out "+q:"Count set to "+q); mmPublishSoon(); closePane(true); if(TAB==="orders") renderOrders(); openMerch(nid); };
  const buttons=id?[{label:"Added", run:()=>addMove("added")},{label:"Taken Out", run:()=>addMove("removed")},{label:"Set the Count", run:()=>addMove("count")}]:[];
  openPane({eye:hq?"Merch Inventory · From Summit HQ":"Merch Inventory", title:it.name||"New Merch Item", fields, data:hq?{}:it,
    after:b=>{ if(!hq) wireImage(b, imgDoc, v=>{ imgDoc.imageId=v; }, {tags:{campaign:"other"}, note:"Uploading adds the picture to the Image Library too.", what:"this item"}); },
    save:hq?null:async v=>{ const start=v._start; ["_start","_qty","_why"].forEach(k=>delete v[k]);
      const rec=Object.assign(base(), v, {imageLib:imgDoc.imageLib||"", imageId:imgDoc.imageId||""});
      delete rec.moves; delete rec._hq; await put("merch", nid, rec);
      if(!id && start!=="" && start!=null && !isNaN(+start) && +start>=0) await put("merchmoves", uid("mv"), {item:nid, kind:"count", qty:+start, summit:"", at:new Date().toISOString(), by:WHO()||"", note:"Starting count"}); mmPublishSoon(); if(TAB==="orders") renderOrders(); },
    buttons,
    del: id && !hq ? async()=>{ await put("merch", id, Object.assign(base(), {archived:true})); mmPublishSoon(); if(TAB==="orders") renderOrders(); } : null, delLabel:"Archive" });
}
/* System Health: the two merch feeds */
function hhMerch(){
  if(!window.__hqSummitFeed || TOUR || !LOADED.has("merch")) return null;
  const own=mmItems().length, hq=mmTrunkItems().length;
  if(!own && !hq && !MM.err) return hhRow("merch","Merch Inventory","off","No merch listed yet, here or in Summit HQ.");
  if(MM.err) return hhRow("merch","Merch Inventory","bad","Couldn't read what Bernie recorded in Summit HQ's The Trunk (feed-trunk-merch): "+MM.err+". The numbers here leave out his items and moves until it can be read, and the count The Trunk reads isn't updated.");
  if(MM.pubErr) return hhRow("merch","Merch Inventory","bad","Couldn't update the record The Trunk reads (feed-merch-inventory): "+MM.pubErr+". It tries again on the next change.");
  const tm=mmTrunkMoves(), known=new Set(mmAllItems().map(x=>x.id).concat(vals("merch").map(x=>x&&x.id)));
  const odd=tm.filter(m=>!MM_KINDS.includes(m.kind)), lost=tm.filter(m=>!known.has(m.item));
  const by={}; tm.forEach(m=>{ if(MM_KINDS.includes(m.kind)) by[m.kind]=(by[m.kind]||0)+1; });
  const kinds=MM_KINDS.filter(k=>by[k]).map(k=>by[k]+" "+(MM_SAY[k]||k).toLowerCase().replace("packed into the trunk","packed").replace("back to storage","returned")).join(", ");
  const say=(own+hq)+" item"+(own+hq===1?"":"s")+" shared with The Trunk, both ways ("+own+" added here, "+hq+" Bernie added in Summit HQ). Summit HQ's record: "+tm.length+" move"+(tm.length===1?"":"s")+(kinds?" ("+kinds+")":"")+(MM.trunk&&MM.trunk.updatedAt?", last changed "+hhWhen(MM.trunk.updatedAt):"")+".";
  if(odd.length || lost.length) return hhRow("merch","Merch Inventory","warn",say+(odd.length?" "+odd.length+" move"+(odd.length===1?" has a kind":"s have kinds")+" MISMO Media doesn't know ("+[...new Set(odd.map(m=>String(m.kind)))].join(", ")+"), left out of the numbers; ask for a Change Notice.":"")+(lost.length?" "+lost.length+" move"+(lost.length===1?" is":"s are")+" for an item that isn't listed here or in Summit HQ.":""));
  return hhRow("merch","Merch Inventory","ok",say);
}
// Merch Inventory (Jonna, Dec 1, 2026; two-way since CN-141): a card on Orders that Amy and Bernie both keep. Each system
// keeps its own items and moves (here merch and merchmoves; Summit HQ's feed-trunk-merch {items, moves}) and both add up
// the two records with the same sums (mmCalc). MISMO Media publishes its moves and its items' totals for The Trunk
// (feed-merch-inventory) only after Summit HQ's record was read.
