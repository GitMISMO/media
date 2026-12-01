/* ================= Merch Inventory (Jonna, Dec 1, 2026) =================
   One count of MISMO's merch that Amy sees here and Bernie sees in Summit HQ's The Trunk, without a third system.
   MISMO Media keeps the items (collection merch: {id, name, kind, size, reorderAt, notes, imageLib, imageId, archived})
   and each change to the count as its own record, so two quick changes never clash (collection merchmoves: {id, item,
   at, by, qty, why ("received" or "count"), note}). Summit HQ keeps what Bernie does with the
   trunk and shares it read only (relay summit-hq/data/feed-trunk-merch: {updatedAt, moves:[{id, item, qty, kind
   ("packed", "used" or "returned"), summit, at, by, note}]}). On hand = MISMO Media's moves less what was used at
   summits; in the trunk = packed less used less returned; the rest is in storage. MISMO Media publishes the result for
   The Trunk (data/feed-merch-inventory, read only: {updatedAt, items:[{id, name, kind, size, onHand, inStorage, inTrunk,
   reorderAt, low}]}). */
const MM={trunk:null, at:0, busy:false, err:"", pubAt:"", pubErr:"", lastSig:""};
const MERCH_KINDS=["Apparel","Bags","Drinkware","Pins","Pens and Notebooks","Stickers","Tech","Other"];
function mmMoves(id){ return vals("merchmoves").filter(m=>m && m.item===id && !m._deletedAt); }
function mmItems(){ return vals("merch").filter(x=>x && !x.archived && !x._deletedAt).sort((a,b)=>String(a.name||"").localeCompare(String(b.name||""))); }
async function mmLoadTrunk(force){
  if(!window.__hqSummitFeed || MM.busy) return;
  if(!force && MM.at && Date.now()-MM.at<5*60000) return;
  MM.busy=true;
  try{ const f=await window.__hqSummitFeed("feed-trunk-merch"); MM.trunk=f&&Array.isArray(f.moves)?f:{updatedAt:(f&&f.updatedAt)||"", moves:[]}; MM.err=""; }
  catch(e){ MM.err=(e&&e.message)||"couldn't read The Trunk"; }
  MM.at=Date.now(); MM.busy=false;
  if(TAB==="orders") renderOrders();
  mmPublishSoon();
}
/* the numbers for one item */
function mmStock(it){
  const own=mmMoves(it.id).reduce((n,m)=>n+(+m.qty||0),0);
  const tm=((MM.trunk||{}).moves||[]).filter(m=>m && m.item===it.id);
  const sum=k=>tm.filter(m=>m.kind===k).reduce((n,m)=>n+Math.abs(+m.qty||0),0);
  const used=sum("used"), inTrunk=Math.max(0, sum("packed")-used-sum("returned")), onHand=own-used;
  return {onHand, inTrunk, inStorage:onHand-inTrunk, used, low:it.reorderAt!==""&&it.reorderAt!=null&&onHand<=+it.reorderAt};
}
/* the feed The Trunk reads, written only when something in it changes */
let MM_T=null;
function mmPublishSoon(){ clearTimeout(MM_T); MM_T=setTimeout(mmPublish, 1500); }
async function mmPublish(){
  if(!window.__hqFile || !LIVE || TOUR || !LOADED.has("merch") || !LOADED.has("merchmoves") || !MM.trunk) return;   /* never publish a trunk count that wasn't read */
  const items=mmItems().map(it=>{ const s=mmStock(it); return {id:it.id, name:it.name||"", kind:it.kind||"", size:it.size||"", onHand:s.onHand, inStorage:s.inStorage, inTrunk:s.inTrunk, reorderAt:it.reorderAt===""||it.reorderAt==null?null:+it.reorderAt, low:s.low}; });
  const sig=JSON.stringify(items); if(sig===MM.lastSig) return;
  try{ const cur=await window.__hqFile.get("feed-merch-inventory");
    if(cur.data && JSON.stringify(cur.data.items||[])===sig){ MM.lastSig=sig; return; }
    await window.__hqFile.put("feed-merch-inventory", JSON.stringify({updatedAt:new Date().toISOString(), source:"MISMO Media", items}), cur.sha);
    MM.lastSig=sig; MM.pubAt=new Date().toISOString(); MM.pubErr=""; }
  catch(e){ MM.pubErr=(e&&e.message)||"couldn't update the feed"; }
}
function merchCard(){
  mmLoadTrunk();
  const list=mmItems(), rows=list.map(it=>Object.assign({it}, mmStock(it)));
  const low=rows.filter(r=>r.low).length, total=rows.reduce((n,r)=>n+Math.max(0,r.onHand),0), trunk=rows.reduce((n,r)=>n+r.inTrunk,0);
  return '<div class="card mmc" style="margin-bottom:22px"><div class="ch"><h2>Merch Inventory</h2><span class="cnt">'+list.length+'</span>'+
      '<span class="note">'+total.toLocaleString()+' on hand · '+trunk.toLocaleString()+' in the trunk'+(low?' · <span style="color:var(--bad);font-weight:600">'+low+' to reorder</span>':'')+(MM.err?' · <span style="color:var(--bad)">The Trunk couldn\'t be read: '+esc(MM.err)+'</span>':'')+'</span>'+
      '<div class="r"><button class="btn sm" type="button" id="mm-add">+ Add Merch Item</button></div></div>'+
    (rows.length?'<div class="tw"><table class="t"><thead><tr><th>Item</th><th>Type</th><th class="n">On Hand</th><th class="n">In Storage</th><th class="n">In the Trunk</th><th class="n">Reorder At</th><th>Status</th></tr></thead><tbody>'+
      rows.map(r=>'<tr class="click" data-mm="'+esc(r.it.id)+'"><td><b>'+esc(r.it.name||"Untitled")+'</b>'+(r.it.size?'<span class="t2">'+esc(r.it.size)+'</span>':'')+'</td><td>'+esc(r.it.kind||"")+'</td><td class="n"><b>'+r.onHand.toLocaleString()+'</b></td><td class="n">'+r.inStorage.toLocaleString()+'</td><td class="n">'+r.inTrunk.toLocaleString()+'</td><td class="n">'+(r.it.reorderAt===""||r.it.reorderAt==null?'—':(+r.it.reorderAt).toLocaleString())+'</td><td>'+(r.low?'<span class="chip changes">Reorder</span>':'<span class="chip ok">In Stock</span>')+'</td></tr>').join("")+'</tbody></table></div>'
      :'<div class="empty">No merch listed yet. Press + Add Merch Item for each thing MISMO keeps on hand (shirts, pins, pens, bags), with how many there are now.</div>')+
    '<p class="mm-foot">Bernie sees the same numbers in Summit HQ\'s The Trunk, and what he packs, gives out at a summit and brings back comes in from there.</p></div>';
}
function wireMerch(el){
  const a=$("#mm-add",el); if(a) a.onclick=()=>openMerch(null);
  $$("[data-mm]",el).forEach(r=>r.onclick=()=>openMerch(r.dataset.mm));
}
function openMerch(id){
  const it=id?Object.assign({}, S.merch[id]):{kind:"Apparel"}; if(id && !S.merch[id]) return;
  const nid=id||uid("m"), st=id?mmStock(S.merch[id]):null;
  const tm=id?((MM.trunk||{}).moves||[]).filter(m=>m && m.item===id):[];
  const hist=mmMoves(id||"").map(m=>({at:m.at, text:(m.why==="received"?"Received":m.why==="count"?"Counted":"Changed")+" "+(+m.qty>0?"+":"")+(+m.qty||0)+(m.note?" · "+m.note:""), by:m.by}))
    .concat(tm.map(m=>({at:m.at, text:(m.kind==="packed"?"Packed into the trunk":m.kind==="used"?"Given out":"Back to storage")+" "+Math.abs(+m.qty||0)+(m.summit?" · "+m.summit:"")+(m.note?" · "+m.note:""), by:(m.by||"Bernie")+" (The Trunk)"})))
    .sort((x,y)=>String(y.at||"").localeCompare(String(x.at||"")));
  const imgDoc={imageLib:it.imageLib||"", imageId:it.imageId||"", month:(curEdition()||{}).id||""};
  const fields=[{sec:"The Item"},
    {k:"name",label:"Item",wide:true,ph:"e.g. MISMO Quarter-Zip, Navy"},
    {k:"kind",label:"Type",type:"select",opts:MERCH_KINDS},
    {k:"size",label:"Size or Color",ph:"e.g. Large, or Navy"},
    {k:"reorderAt",label:"Reorder At",type:"number",hint:"Shows Reorder when the count on hand gets this low"},
    ...(id?[]:[{k:"_start",label:"How Many Are There Now",type:"number"}]),
    {k:"_img",label:"Image",type:"html",html:()=>imageField(imgDoc, "Uploading adds the picture to the Image Library too.")},
    {k:"notes",label:"Notes",type:"textarea",rows:2,ph:"Vendor, where it's stored, anything worth knowing"}];
  if(id) fields.push({sec:"Count"},{k:"_n",type:"html",html:()=>'<div class="mm-nums"><div><b>'+st.onHand.toLocaleString()+'</b><span>On Hand</span></div><div><b>'+st.inStorage.toLocaleString()+'</b><span>In Storage</span></div><div><b>'+st.inTrunk.toLocaleString()+'</b><span>In the Trunk</span></div><div><b>'+st.used.toLocaleString()+'</b><span>Given Out</span></div></div>'},
    {k:"_qty",label:"How Many",type:"number",hint:"For Received, how many came in; for Set the Count, how many there are now"},
    {k:"_why",label:"Note",ph:"Optional, e.g. the order it came from"},
    {k:"_h",type:"html",html:()=>hist.length?'<div class="fsec">History</div><ul class="frnotes">'+hist.map(h=>'<li><b>'+esc(h.text)+'</b><br>'+esc(fS(String(h.at||"").slice(0,10)))+(h.by?' · '+esc(h.by):'')+'</li>').join("")+'</ul>':''});
  const base=()=>Object.assign({}, S.merch[nid]||it);
  const addMove=async(why)=>{ const q=+(($("#f-_qty")||{}).value||0), note=(($("#f-_why")||{}).value||"").trim();
    if(!q && why!=="count"){ toast("Put in how many.",3000); throw new Error("qty"); }
    if(why==="count" && ($("#f-_qty")||{}).value===""){ toast("Put in how many there are now.",3000); throw new Error("qty"); }
    const s=mmStock(base()), qty=why==="count"?q-s.onHand:q;
    if(why==="count" && !qty){ toast("That's already the count.",3000); return; }
    await put("merchmoves", uid("mv"), {item:nid, at:new Date().toISOString(), by:WHO()||"", qty, why, note}); toast(why==="received"?"Added "+q+" received":"Count set to "+q); mmPublishSoon(); closePane(true); if(TAB==="orders") renderOrders(); openMerch(nid); };
  openPane({eye:"Merch Inventory", title:it.name||"New Merch Item", fields, data:it,
    after:b=>{ wireImage(b, imgDoc, v=>{ imgDoc.imageId=v; }, {tags:{campaign:"other"}, note:"Uploading adds the picture to the Image Library too.", what:"this item"}); },
    save:async v=>{ const start=v._start; ["_start","_qty","_why"].forEach(k=>delete v[k]);
      const rec=Object.assign(base(), v, {imageLib:imgDoc.imageLib||"", imageId:imgDoc.imageId||""});
      delete rec.moves; await put("merch", nid, rec);
      if(!id && start!=="" && +start) await put("merchmoves", uid("mv"), {item:nid, at:new Date().toISOString(), by:WHO()||"", qty:+start, why:"count", note:"Starting count"}); mmPublishSoon(); if(TAB==="orders") renderOrders(); },
    buttons: id ? [{label:"Received", run:()=>addMove("received")},{label:"Set the Count", run:()=>addMove("count")}] : [],
    del: id ? async()=>{ await put("merch", id, Object.assign(base(), {archived:true})); mmPublishSoon(); if(TAB==="orders") renderOrders(); } : null, delLabel:"Archive" });
}
/* System Health: the two merch feeds */
function hhMerch(){
  if(!window.__hqSummitFeed || TOUR || !LOADED.has("merch")) return null;
  if(!mmItems().length) return hhRow("merch","Merch Inventory","off","No merch listed yet.");
  if(MM.err) return hhRow("merch","Merch Inventory","bad","Couldn't read what Bernie recorded in Summit HQ's The Trunk: "+MM.err+".");
  if(MM.pubErr) return hhRow("merch","Merch Inventory","bad","Couldn't update the count The Trunk reads: "+MM.pubErr+". It tries again on the next change.");
  return hhRow("merch","Merch Inventory","ok",mmItems().length+" item"+(mmItems().length===1?"":"s")+" shared with The Trunk"+(MM.trunk&&MM.trunk.updatedAt?" · The Trunk last changed "+hhWhen(MM.trunk.updatedAt):"")+".");
}
