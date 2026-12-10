/* ================= Mic'd Up › Episode Planning (Amy, Dec 10, 2026) =================
   "Can we create a place in MISMO Media where we record notes about each episode and who we are talking to about it and
   if they need to reschedule or get permission, or need notes or whatever? ... I'm envisioning a workbook type thing."
   A workbook on the Mic'd Up page, for episodes before they're on The Weekly Run, off-schedule ones included: one row per
   planned episode, typed straight into the grid like a spreadsheet (each cell saves when you leave it).
   - Collection micplan (marketing-hq-data data/micplan.json): {date, topic, guests, company, who, status, off, notes,
     episode (the episode id once it's made), addedBy, addedAt, editedBy, editedAt, archived}.
   - Status: Idea, Reaching Out, Talking, Confirmed, Needs to Reschedule, Needs Permission, Needs Notes, On the Schedule,
     Not Happening. The three "Needs" statuses are highlighted, and the count of them shows in the card's header.
   - Make It an Episode opens a new episode with the date, topic, guests, company and notes filled in; the row then shows
     On the Schedule. Archive takes a row off (Show Archived brings it back); nothing is deleted. Download Excel gives
     exactly the rows showing. Anyone with view-only access sees the workbook but can't type in it. */
const MP_STAT=[["idea","Idea"],["reaching","Reaching Out"],["talking","Talking"],["confirmed","Confirmed"],["reschedule","Needs to Reschedule"],["permission","Needs Permission"],["notes","Needs Notes"],["scheduled","On the Schedule"],["dropped","Not Happening"]];
const MP_NEEDS=["reschedule","permission","notes"];
const MP={show:"open", keep:null, t:{}};
const mpAll=()=>vals("micplan").filter(x=>x && !x._deletedAt);
const mpOpen=x=>!x.archived && !["scheduled","dropped"].includes(x.status||"idea");
function mpRows(){
  const l=mpAll().filter(x=>MP.show==="archived" ? x.archived : MP.show==="open" ? mpOpen(x) : !x.archived);
  return l.sort((a,b)=>String(a.date||"9999").localeCompare(String(b.date||"9999")) || String(a.addedAt||"").localeCompare(String(b.addedAt||"")));
}
function mpCardHtml(){
  /* a redraw (records arriving) keeps the cell being typed in, and where in it */
  const a=document.activeElement; MP.keep = a && a.closest && a.closest("#mp-card") && a.id ? {id:a.id, s:a.selectionStart, e:a.selectionEnd, v:a.value} : null;
  const lv=(x,k)=>MP.keep && MP.keep.id==="mp-"+k+"-"+x.id && MP.keep.v!==undefined ? MP.keep.v : (x[k]||"");   /* what's being typed wins over a save still on its way */
  const rows=mpRows(), need=mpAll().filter(x=>!x.archived && MP_NEEDS.includes(x.status)).length, ro=!CANWRITE?" disabled":"";
  const cell=(x,k,h)=>'id="mp-'+esc(k)+'-'+esc(x.id)+'" data-mpk="'+esc(k)+'" data-mpid="'+esc(x.id)+'"'+ro+(h?' aria-label="'+esc(h)+'"':'');
  const row=x=>{ const st=x.status||"idea";
    return '<tr class="'+(MP_NEEDS.includes(st)?'mp-need':'')+(x.archived?' past':'')+'">'+
      '<td><textarea rows="1" class="mp-topic" '+cell(x,"topic","Topic")+' placeholder="Topic">'+esc(lv(x,"topic"))+'</textarea>'+
        '<textarea rows="1" '+cell(x,"guests","Guests")+' placeholder="Guests">'+esc(lv(x,"guests"))+'</textarea>'+
        '<input type="text" class="mp-co" '+cell(x,"company","Company")+' placeholder="Company" value="'+esc(lv(x,"company"))+'"></td>'+
      '<td><input type="date" '+cell(x,"date","Target date")+' value="'+esc(x.date||"")+'">'+
        '<select '+cell(x,"who","Who's talking to them")+'><option value="">Who</option>'+PEOPLE.map(p=>'<option'+(x.who===p?' selected':'')+'>'+esc(p)+'</option>').join("")+'</select></td>'+
      '<td><select class="mp-st" '+cell(x,"status","Status")+'>'+MP_STAT.map(([v,l])=>'<option value="'+v+'"'+(st===v?' selected':'')+'>'+esc(l)+'</option>').join("")+'</select>'+
        '<label class="mp-off"><input type="checkbox" '+cell(x,"off","Off-schedule")+(x.off?' checked':'')+'> Off-schedule</label></td>'+
      '<td><textarea rows="2" '+cell(x,"notes","Notes")+' placeholder="Notes: permission, rescheduling, prep, anything">'+esc(lv(x,"notes"))+'</textarea></td>'+
      '<td><div class="mp-acts">'+(x.episode&&S.episodes[x.episode]?'<button class="btn sm" type="button" data-mpgo="'+esc(x.episode)+'">Open Episode</button>':
        '<button class="btn sm" type="button" data-mpep="'+esc(x.id)+'"'+ro+'>Make It an Episode</button>')+
        '<button class="btn sm" type="button" data-mparch="'+esc(x.id)+'"'+ro+'>'+(x.archived?'Bring It Back':'Archive')+'</button></div></td></tr>'; };
  return '<div class="card" id="mp-card"><div class="ch"><h2>Episode Planning</h2><span class="cnt">'+rows.length+'</span>'+
      '<span class="note">'+(need?'<b class="mp-needn">'+need+' need'+(need===1?'s':'')+' something</b> · ':'')+'who we\'re talking to, rescheduling, permissions and notes, before an episode is on The Weekly Run</span>'+
      '<div class="r mp-tools"><select id="mp-show" aria-label="Show" style="width:auto">'+[["open","Still Planning"],["all","All Rows"],["archived","Archived"]].map(([v,l])=>'<option value="'+v+'"'+(MP.show===v?' selected':'')+'>'+l+'</option>').join("")+'</select>'+
      '<button class="btn sm" type="button" id="mp-xlsx"'+(rows.length?'':' disabled')+'>Download Excel</button>'+
      '<button class="btn sm pri" type="button" id="mp-add"'+ro+'>+ Add a Row</button></div></div>'+
    (rows.length?'<div class="tw" tabindex="0"><table class="t mp-t"><colgroup><col style="width:30%"><col style="width:168px"><col style="width:176px"><col><col style="width:146px"></colgroup><thead><tr><th>Episode and Guests</th><th>Target Date and Who</th><th>Status</th><th>Notes</th><th></th></tr></thead><tbody>'+rows.map(row).join("")+'</tbody></table></div>'
      :'<div class="empty">'+(LIVE&&!LOADED.has("micplan")?"Loading…":MP.show==="archived"?"Nothing archived.":MP.show==="open"&&mpAll().length?"Nothing still in planning. Choose All Rows to see the rest.":"No planned episodes yet. Press + Add a Row for each episode you're lining up, on the schedule or off it.")+'</div>')+'</div>';
}
function mpFit(t){ t.style.height="auto"; t.style.height=Math.min(t.scrollHeight+2, 220)+"px"; }
async function mpSave(id, k, v){
  const cur=S.micplan[id]; if(!cur || !CANWRITE) return;
  if(String(cur[k]===undefined?"":cur[k])===String(v)) return;
  const part={[k]:v, editedBy:WHO()||"", editedAt:new Date().toISOString()};
  if(k==="status" && v==="scheduled" && !cur.episode) part.status="scheduled";
  await put("micplan", id, Object.assign({}, cur, part));
}
function mpWire(el){
  const card=$("#mp-card",el); if(!card) return;
  $("#mp-show",card).onchange=e=>{ MP.show=e.target.value; renderMicdup(); };
  $("#mp-add",card).onclick=async()=>{ const id=uid("mp"); await put("micplan", id, {date:"", topic:"", guests:"", company:"", who:WHO()||"", status:"idea", off:false, notes:"", addedBy:WHO()||"", addedAt:new Date().toISOString(), archived:false});
    renderMicdup(); const t=document.getElementById("mp-topic-"+id); if(t) t.focus(); };
  $("#mp-xlsx",card).onclick=async()=>{ try{ await loadXLSX(); }catch(e){ toast(e.message,5000); return; }
    const lab=v=>(MP_STAT.find(s=>s[0]===v)||["",""])[1];
    const aoa=[["Target Date","Topic","Guests","Company","Talking to Them","Status","Off-Schedule","Notes"]].concat(mpRows().map(x=>[x.date?fS(x.date):"",x.topic||"",x.guests||"",x.company||"",x.who||"",lab(x.status||"idea"),x.off?"Yes":"",x.notes||""]));
    const wb=XLSX.utils.book_new(), ws=XLSX.utils.aoa_to_sheet(aoa); ws["!cols"]=[12,36,28,24,14,20,12,60].map(w=>({wch:w}));
    XLSX.utils.book_append_sheet(wb, ws, "Episode Planning");
    await saveBlob(new Blob([XLSX.write(wb,{bookType:"xlsx",type:"array"})],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"}), "Mic'd Up Episode Planning "+T()+".xlsx"); };
  $$("[data-mpk]",card).forEach(f=>{
    const k=f.dataset.mpk, id=f.dataset.mpid;
    if(f.tagName==="TEXTAREA"){ mpFit(f); f.addEventListener("input",()=>{ mpFit(f); clearTimeout(MP.t[f.id]); MP.t[f.id]=setTimeout(()=>mpSave(id,k,f.value), 900); }); }
    const now=()=>{ clearTimeout(MP.t[f.id]); mpSave(id, k, f.type==="checkbox" ? f.checked : f.value); };
    if(f.tagName==="SELECT" || f.type==="checkbox" || f.type==="date") f.addEventListener("change", now); else f.addEventListener("blur", now);
    if(f.type==="text") f.addEventListener("keydown", e=>{ if(e.key==="Enter") f.blur(); });
  });
  $$("[data-mparch]",card).forEach(b=>b.onclick=async()=>{ const x=S.micplan[b.dataset.mparch]; if(!x) return;
    await put("micplan", x.id, Object.assign({}, x, {archived:!x.archived, editedBy:WHO()||"", editedAt:new Date().toISOString()}));
    toast(x.archived?"Back in the workbook.":"Archived. Show › Archived brings it back.", 3500); renderMicdup(); });
  $$("[data-mpgo]",card).forEach(b=>b.onclick=()=>openEpisode(b.dataset.mpgo));
  $$("[data-mpep]",card).forEach(b=>b.onclick=()=>{ const x=S.micplan[b.dataset.mpep]; if(!x) return;
    const fri=x.date ? (micOff(nextDow(x.date,5))?nextMicFri(nextDow(x.date,5)):nextDow(x.date,5)) : nextMicFri(nextDow(T(),5));
    const season=Math.max(1,...vals("episodes").map(e=>+e.season||1)), max=Math.max(0,...vals("episodes").filter(e=>(+e.season||1)===season).map(e=>+e.num||0));
    const before=new Set(Object.keys(S.episodes));
    openEpisode(null, {num:max+1, season:String(season), airDate:x.off&&x.date?x.date:fri, linkedinDate:add(x.off&&x.date?x.date:fri,4), title:x.topic||"", guests:x.guests||"", company:x.company||"", notes:x.notes||""});
    /* once the new episode is saved, the row points at it and shows On the Schedule */
    const wait=setInterval(async()=>{ const made=Object.keys(S.episodes).find(k=>!before.has(k));
      if(made){ clearInterval(wait); const cur=S.micplan[x.id]; if(cur) await put("micplan", x.id, Object.assign({}, cur, {episode:made, status:"scheduled", editedBy:WHO()||"", editedAt:new Date().toISOString()})); if(TAB==="micdup") renderMicdup(); }
      else if(!PANE) clearInterval(wait); }, 700); });
  if(MP.keep){ const n=document.getElementById(MP.keep.id); if(n && n!==document.activeElement){ try{ n.focus(); if(MP.keep.s!=null && n.setSelectionRange) n.setSelectionRange(MP.keep.s, MP.keep.e); }catch(e){} } MP.keep=null; }
}
