/* ================= Channels › Podcast Planning (Amy, Dec 10, 2026) =================
   "Can we create a place in MISMO Media where we record notes about each episode and who we are talking to about it and
   if they need to reschedule or get permission, or need notes or whatever? ... I'm envisioning a workbook type thing."
   Its own page under Channels, after MISMO Mic'd Up (Jonna, Dec 10, 2026: "it's not just MISMO Mic'd Up podcasts"): a
   workbook typed straight into like a spreadsheet (each cell saves when you leave it), one row per podcast episode being
   lined up, on any show: MISMO Mic'd Up, a show that's invited someone from MISMO, off-schedule ones too.
   - Collection micplan (marketing-hq-data data/micplan.json): {show, date, topic, guests, company, who, status, off,
     notes, episode (a Mic'd Up episode id once made), piece (a Schedule item id once added), addedBy, addedAt, editedBy,
     editedAt}. Delete puts a row aside like other Deletes (System Health brings it back).
   - Status: Idea, Reaching Out, Talking, Confirmed, Needs to Reschedule, Needs Permission, Needs Notes, On the Schedule,
     Not Happening. The three "Needs" statuses are highlighted and counted.
   - A MISMO Mic'd Up row: Make It an Episode opens a new episode filled in from the row. Any other show: Add to the
     Schedule opens a Podcast or Webinar item filled in from the row. Either way, once it's saved the row links to it and
     shows On the Schedule. Download Excel gives the rows showing. View-only access sees it but can't type in it. */
const MP_STAT=[["idea","Idea"],["reaching","Reaching Out"],["talking","Talking"],["confirmed","Confirmed"],["reschedule","Needs to Reschedule"],["permission","Needs Permission"],["notes","Needs Notes"],["scheduled","On the Schedule"],["dropped","Not Happening"]];
const MP_NEEDS=["reschedule","permission","notes"];
const MP_MICDUP="MISMO Mic'd Up";
const MP={show:"open", keep:null, t:{}};
const mpAll=()=>vals("micplan").filter(x=>x && !x._deletedAt);
const mpOpen=x=>!x.archived && !["scheduled","dropped"].includes(x.status||"idea");
const mpIsMic=x=>/mic'?d up/i.test(String(x.show||MP_MICDUP));
const mpShows=()=>[...new Set([MP_MICDUP].concat(mpAll().map(x=>String(x.show||"").trim()).filter(Boolean), vals("pieces").filter(p=>p.channel==="guest"&&p.kind!=="Webinar").map(p=>String(p.title||"").trim()).filter(Boolean)))];
function mpRows(){
  const l=mpAll().filter(x=>MP.show==="archived" ? x.archived : MP.show==="open" ? mpOpen(x) : !x.archived);
  return l.sort((a,b)=>String(a.date||"9999").localeCompare(String(b.date||"9999")) || String(a.addedAt||"").localeCompare(String(b.addedAt||"")));
}
function renderPodPlan(){
  const el=$("#page-podplan"); if(!el) return;
  const all=mpAll().filter(x=>!x.archived), need=all.filter(x=>MP_NEEDS.includes(x.status)).length, open=all.filter(mpOpen).length;
  el.innerHTML='<div class="phead"><div><div class="eyebrow">Channels</div><h1>Podcast Planning</h1><div class="sub">Every podcast episode being lined up, on MISMO Mic\'d Up or any other show: who we\'re talking to, rescheduling, permissions and notes. Type straight into it like a spreadsheet.</div></div></div>'+
    mpCardHtml(open, need);
  mpWire(el);
}
function mpCardHtml(open, need){
  /* a redraw (records arriving) keeps the cell being typed in, and where in it */
  const a=document.activeElement; MP.keep = a && a.closest && a.closest("#mp-card") && a.id ? {id:a.id, s:a.selectionStart, e:a.selectionEnd, v:a.value} : null;
  const lv=(x,k)=>MP.keep && MP.keep.id==="mp-"+k+"-"+x.id && MP.keep.v!==undefined ? MP.keep.v : (x[k]||"");   /* what's being typed wins over a save still on its way */
  const rows=mpRows(), ro=!CANWRITE?" disabled":"", anyArch=mpAll().some(x=>x.archived);
  const cell=(x,k,h)=>'id="mp-'+esc(k)+'-'+esc(x.id)+'" data-mpk="'+esc(k)+'" data-mpid="'+esc(x.id)+'"'+ro+(h?' aria-label="'+esc(h)+'"':'');
  const row=x=>{ const st=x.status||"idea", mic=mpIsMic(x);
    const linked = x.episode&&S.episodes[x.episode] ? '<button class="btn sm" type="button" data-mpgo="'+esc(x.episode)+'">Open Episode</button>'
      : x.piece&&S.pieces[x.piece] ? '<button class="btn sm" type="button" data-mppc="'+esc(x.piece)+'">Open on the Schedule</button>'
      : '<button class="btn sm" type="button" data-mpep="'+esc(x.id)+'"'+ro+'>'+(mic?'Make It an Episode':'Add to the Schedule')+'</button>';
    return '<tr class="'+(MP_NEEDS.includes(st)?'mp-need':'')+(x.archived?' past':'')+'">'+
      '<td><input type="text" class="mp-show" list="mp-shows" '+cell(x,"show","Show")+' placeholder="Show" value="'+esc(lv(x,"show")||MP_MICDUP)+'">'+
        '<textarea rows="1" class="mp-topic" '+cell(x,"topic","Topic")+' placeholder="Topic">'+esc(lv(x,"topic"))+'</textarea>'+
        '<textarea rows="1" '+cell(x,"guests","Guests")+' placeholder="Guests">'+esc(lv(x,"guests"))+'</textarea>'+
        '<input type="text" class="mp-co" '+cell(x,"company","Company")+' placeholder="Company" value="'+esc(lv(x,"company"))+'"></td>'+
      '<td><input type="date" '+cell(x,"date","Target date")+' value="'+esc(x.date||"")+'">'+
        '<select '+cell(x,"who","Who's talking to them")+'><option value="">Who</option>'+PEOPLE.map(p=>'<option'+(x.who===p?' selected':'')+'>'+esc(p)+'</option>').join("")+'</select></td>'+
      '<td><select class="mp-st" '+cell(x,"status","Status")+'>'+MP_STAT.map(([v,l])=>'<option value="'+v+'"'+(st===v?' selected':'')+'>'+esc(l)+'</option>').join("")+'</select>'+
        '<label class="mp-off"><input type="checkbox" '+cell(x,"off","Off-schedule")+(x.off?' checked':'')+'> Off-schedule</label></td>'+
      '<td><textarea rows="2" '+cell(x,"notes","Notes")+' placeholder="Notes: permission, rescheduling, prep, anything">'+esc(lv(x,"notes"))+'</textarea></td>'+
      '<td><div class="mp-acts">'+linked+
        (x.archived?'<button class="btn sm" type="button" data-mparch="'+esc(x.id)+'"'+ro+'>Bring It Back</button>':'')+
        '<button class="btn sm danger" type="button" data-mpdel="'+esc(x.id)+'"'+ro+'>Delete</button></div></td></tr>'; };
  return '<div class="card" id="mp-card"><div class="ch"><h2>The Workbook</h2><span class="cnt">'+rows.length+'</span>'+
      '<span class="note">'+(need?'<b class="mp-needn">'+need+' need'+(need===1?'s':'')+' something</b> · ':'')+(open||0)+' still planning</span>'+
      '<div class="r mp-tools"><select id="mp-show" aria-label="Show" style="width:auto">'+[["open","Still Planning"],["all","All Rows"]].concat(anyArch?[["archived","Archived"]]:[]).map(([v,l])=>'<option value="'+v+'"'+(MP.show===v?' selected':'')+'>'+l+'</option>').join("")+'</select>'+
      '<button class="btn sm" type="button" id="mp-xlsx"'+(rows.length?'':' disabled')+'>Download Excel</button>'+
      '<button class="btn sm pri" type="button" id="mp-add"'+ro+'>+ Add a Row</button></div></div>'+
    '<datalist id="mp-shows">'+mpShows().map(s=>'<option value="'+esc(s)+'">').join("")+'</datalist>'+
    (rows.length?'<div class="tw" tabindex="0"><table class="t mp-t"><colgroup><col style="width:30%"><col style="width:168px"><col style="width:176px"><col><col style="width:166px"></colgroup><thead><tr><th>Show, Topic and Guests</th><th>Target Date and Who</th><th>Status</th><th>Notes</th><th></th></tr></thead><tbody>'+rows.map(row).join("")+'</tbody></table></div>'
      :'<div class="empty">'+(LIVE&&!LOADED.has("micplan")?"Loading…":MP.show==="archived"?"Nothing archived.":MP.show==="open"&&mpAll().length?"Nothing still in planning. Choose All Rows to see the rest.":"No podcast episodes being planned yet. Press + Add a Row for each one you're lining up, on any show.")+'</div>')+'</div>';
}
function mpFit(t){ t.style.height="auto"; t.style.height=Math.min(t.scrollHeight+2, 220)+"px"; }
async function mpSave(id, k, v){
  const cur=S.micplan[id]; if(!cur || !CANWRITE) return;
  if(String(cur[k]===undefined?"":cur[k])===String(v)) return;
  await put("micplan", id, Object.assign({}, cur, {[k]:v, editedBy:WHO()||"", editedAt:new Date().toISOString()}));
}
const mpRedraw=()=>{ if(TAB==="podplan") renderPodPlan(); };
function mpWire(el){
  const card=$("#mp-card",el); if(!card) return;
  $("#mp-show",card).onchange=e=>{ MP.show=e.target.value; mpRedraw(); };
  $("#mp-add",card).onclick=async()=>{ const id=uid("mp"); await put("micplan", id, {show:MP_MICDUP, date:"", topic:"", guests:"", company:"", who:WHO()||"", status:"idea", off:false, notes:"", addedBy:WHO()||"", addedAt:new Date().toISOString(), archived:false});
    mpRedraw(); const t=document.getElementById("mp-topic-"+id); if(t) t.focus(); };
  $("#mp-xlsx",card).onclick=async()=>{ try{ await loadXLSX(); }catch(e){ toast(e.message,5000); return; }
    const lab=v=>(MP_STAT.find(s=>s[0]===v)||["",""])[1];
    const aoa=[["Show","Target Date","Topic","Guests","Company","Talking to Them","Status","Off-Schedule","Notes"]].concat(mpRows().map(x=>[x.show||MP_MICDUP,x.date?fS(x.date):"",x.topic||"",x.guests||"",x.company||"",x.who||"",lab(x.status||"idea"),x.off?"Yes":"",x.notes||""]));
    const wb=XLSX.utils.book_new(), ws=XLSX.utils.aoa_to_sheet(aoa); ws["!cols"]=[22,12,36,28,24,14,20,12,60].map(w=>({wch:w}));
    XLSX.utils.book_append_sheet(wb, ws, "Podcast Planning");
    await saveBlob(new Blob([XLSX.write(wb,{bookType:"xlsx",type:"array"})],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"}), "Podcast Planning "+T()+".xlsx"); };
  $$("[data-mpk]",card).forEach(f=>{
    const k=f.dataset.mpk, id=f.dataset.mpid;
    if(f.tagName==="TEXTAREA"){ mpFit(f); f.addEventListener("input",()=>{ mpFit(f); clearTimeout(MP.t[f.id]); MP.t[f.id]=setTimeout(()=>mpSave(id,k,f.value), 900); }); }
    const now=()=>{ clearTimeout(MP.t[f.id]); mpSave(id, k, f.type==="checkbox" ? f.checked : f.value); };
    if(f.tagName==="SELECT" || f.type==="checkbox" || f.type==="date") f.addEventListener("change", now); else f.addEventListener("blur", now);
    if(f.type==="text") f.addEventListener("keydown", e=>{ if(e.key==="Enter") f.blur(); });
  });
  $$("[data-mparch]",card).forEach(b=>b.onclick=async()=>{ const x=S.micplan[b.dataset.mparch]; if(!x) return;
    await put("micplan", x.id, Object.assign({}, x, {archived:false, editedBy:WHO()||"", editedAt:new Date().toISOString()})); mpRedraw(); });
  /* Delete (Jonna, Dec 10, 2026): put aside like other Deletes; System Health brings it back */
  $$("[data-mpdel]",card).forEach(b=>b.onclick=async()=>{ const x=S.micplan[b.dataset.mpdel]; if(!x) return;
    if(!window.confirm("Delete this row"+(x.topic?" ("+x.topic+")":"")+"?")) return;
    await remove("micplan", x.id); toast("Deleted. Settings › System Health can bring it back.", 3500); mpRedraw(); });
  $$("[data-mpgo]",card).forEach(b=>b.onclick=()=>openEpisode(b.dataset.mpgo));
  $$("[data-mppc]",card).forEach(b=>b.onclick=()=>openPiece(b.dataset.mppc));
  $$("[data-mpep]",card).forEach(b=>b.onclick=()=>{ const x=S.micplan[b.dataset.mpep]; if(!x) return;
    /* once the new episode or Schedule item is saved, the row links to it and shows On the Schedule */
    const watch=(col, field)=>{ const before=new Set(Object.keys(S[col]));
      const w=setInterval(async()=>{ const made=Object.keys(S[col]).find(k=>!before.has(k));
        if(made){ clearInterval(w); const cur=S.micplan[x.id]; if(cur) await put("micplan", x.id, Object.assign({}, cur, {[field]:made, status:"scheduled", editedBy:WHO()||"", editedAt:new Date().toISOString()})); mpRedraw(); }
        else if(!PANE) clearInterval(w); }, 700); };
    if(mpIsMic(x)){
      const fri=x.date ? (micOff(nextDow(x.date,5))?nextMicFri(nextDow(x.date,5)):nextDow(x.date,5)) : nextMicFri(nextDow(T(),5)), day=x.off&&x.date?x.date:fri;
      const season=Math.max(1,...vals("episodes").map(e=>+e.season||1)), max=Math.max(0,...vals("episodes").filter(e=>(+e.season||1)===season).map(e=>+e.num||0));
      watch("episodes","episode");
      openEpisode(null, {num:max+1, season:String(season), airDate:day, linkedinDate:add(day,4), title:x.topic||"", guests:x.guests||"", company:x.company||"", notes:x.notes||""});
    } else {
      watch("pieces","piece");
      newPiece("guest", {invite:x.status==="confirmed"?"accepted":"invited", status:x.status==="confirmed"?"draft":"idea", kind:"Podcast", title:x.show||"", topic:x.topic||"", speakers:x.guests||"", hostOrg:x.company||"", date:x.date||"", owner:x.who||"", notes:x.notes||""});
    }
  });
  if(MP.keep){ const n=document.getElementById(MP.keep.id); if(n && n!==document.activeElement){ try{ n.focus(); if(MP.keep.s!=null && n.setSelectionRange) n.setSelectionRange(MP.keep.s, MP.keep.e); }catch(e){} } MP.keep=null; }
}
