
/* ================= Education › Boot Camp (CN-382, Dec 8, 2026, asked for by Perry; called Boot Camp Instructors under Channels until
   Jonna moved it, with Webinars, into its own Education group on Dec 8, 2026) =================
   People offer to teach MISMO Boot Camp through the public form (BC_FORM, built by Forms and shared pages). The form
   posts form "bootcamp-instructor" to the Subscribe form's flow; marketing-hq-data .github/add-instructor.mjs files
   each person once in the collection `instructors` (data/instructors.json, id bci-<sha1 of email>): firstName,
   lastName, email, company, title, phone, lessons [1-4], sessions [session ids], taughtBefore, tookBootCamp ("yes"|"no"),
   note, year, sentAt (first arrival), lastSentAt, times, status (new | contacted | scheduled | notthisyear).
   Staff keep everything else in the collection `bootcamp` (data/bootcamp.json):
     sessions-<year>  {year, sessions:[{id, label, kind:"summit"|"online", date}]}  (BC_SESSIONS until someone edits them)
     place-<year>-<session>-<lesson>-<slot>  {year, session, lesson, slot (a|b), instructor (instructors id), state: asked|confirmed, at, by}
     reg-<instructor>-<key>  {instructor, key, usedBy, usedFor, usedOn, note}  (who used a free Summit registration)
   Free Summit registrations are worked out from confirmed places only (bcRegs): a Summit Boot Camp earns one for that
   Summit; every two online Boot Camps earn one for any Summit. Either can go to a teammate, recorded on reg-….
   Staff edit; a view-only person sees the same page and saves nothing (put() refuses). Nothing is sent from here. */
const BC_FORM="https://www.mismo.org/events/bootcamp-instructor";
const BC_YEAR=2027, BC_LESSONS=[1,2,3,4], BC_SLOTS=["a","b"];
const BC_SESSIONS=[
  {id:"summit-1", label:"Spring Summit Boot Camp", kind:"summit", date:""},
  {id:"online-1", label:"Online Boot Camp 1", kind:"online", date:""},
  {id:"summit-2", label:"Summer Summit Boot Camp", kind:"summit", date:""},
  {id:"online-2", label:"Online Boot Camp 2", kind:"online", date:""},
  {id:"summit-3", label:"Fall Summit Boot Camp", kind:"summit", date:""}];
const BC_STATUS=[["new","New"],["contacted","Contacted"],["scheduled","Scheduled"],["notthisyear","Not This Year"]];
const BC = {pick:null, q:"", status:"", lesson:"", session:""};
const bcStatusName=s=>(BC_STATUS.find(x=>x[0]===s)||BC_STATUS[0])[1];
const bcSessions=()=>{ const r=(S.bootcamp||{})["sessions-"+BC_YEAR]; return (r && Array.isArray(r.sessions) && r.sessions.length) ? r.sessions : BC_SESSIONS; };
const bcSession=id=>bcSessions().find(s=>s.id===id);
const bcPeople=()=>vals("instructors").filter(r=>r && r.email && !r._deletedAt && (+r.year||BC_YEAR)===BC_YEAR).sort((a,b)=>String(b.sentAt).localeCompare(String(a.sentAt)));
const bcName=r=>r?([r.firstName,r.lastName].filter(Boolean).join(" ")||r.email||"—"):"Someone removed";
const bcPlaceId=(s,l,slot)=>"place-"+BC_YEAR+"-"+s+"-"+l+"-"+slot;
const bcPlace=(s,l,slot)=>{ const p=(S.bootcamp||{})[bcPlaceId(s,l,slot)]; return p && p.instructor ? p : null; };
const bcPlaces=()=>vals("bootcamp").filter(p=>p && p.instructor && +p.year===BC_YEAR && /^place-/.test(p.id||""));
const bcOffers=(s,l)=>bcPeople().filter(r=>r.status!=="notthisyear" && (r.lessons||[]).map(Number).includes(+l) && (r.sessions||[]).includes(s));
const bcCanEdit=()=>typeof CANWRITE==="undefined" || CANWRITE;
function bcNext(){
  const t=T(), ss=bcSessions(), dated=ss.filter(s=>s.date && s.date>=t).sort((a,b)=>a.date.localeCompare(b.date));
  return dated[0] || ss.find(s=>!s.date) || ss[0];
}
/* free Summit registrations earned, from confirmed places only */
function bcRegs(){
  const by={}, out=[];
  bcPlaces().filter(p=>p.state==="confirmed").forEach(p=>{ (by[p.instructor]=by[p.instructor]||{summit:new Set(), online:new Set()}); const s=bcSession(p.session); if(s) by[p.instructor][s.kind==="online"?"online":"summit"].add(s.id); });
  Object.keys(by).forEach(iid=>{
    by[iid].summit.forEach(sid=>out.push({instructor:iid, key:sid, why:"Taught at "+(bcSession(sid)||{}).label, good:"This Summit: "+(bcSession(sid)||{}).label}));
    const on=[...by[iid].online].sort(); for(let i=0;i+1<on.length;i+=2) out.push({instructor:iid, key:"online-"+(i/2+1), why:"Taught two online Boot Camps ("+on.slice(i,i+2).map(x=>(bcSession(x)||{}).label).join(", ")+")", good:"Any "+BC_YEAR+" Summit"});
  });
  out.forEach(r=>{ r.use=(S.bootcamp||{})["reg-"+r.instructor+"-"+r.key]||null; r.person=(S.instructors||{})[r.instructor]; });
  return out.sort((a,b)=>bcName(a.person).localeCompare(bcName(b.person)));
}
function bcNewCount(){ return bcPeople().filter(r=>(r.status||"new")==="new").length; }

function renderBootcamp(){
  const el=$("#page-bootcamp"); if(!el) return;
  const ss=bcSessions(), people=bcPeople(), places=bcPlaces(), conf=places.filter(p=>p.state==="confirmed"), asked=places.filter(p=>p.state==="asked");
  const total=ss.length*BC_LESSONS.length*BC_SLOTS.length, nx=bcNext(), nxConf=nx?conf.filter(p=>p.session===nx.id).length:0, regs=bcRegs(), nNew=bcNewCount(), ed=bcCanEdit();
  const cell=(s,l)=>{
    const sel=BC.pick && BC.pick.s===s.id && BC.pick.l===l, offers=bcOffers(s.id,l), placed=BC_SLOTS.map(x=>bcPlace(s.id,l,x)).filter(Boolean);
    const others=offers.filter(r=>!placed.some(p=>p.instructor===r.id)).length;
    return '<td><button type="button" class="bc-cell'+(sel?" on":"")+'" data-bcs="'+esc(s.id)+'" data-bcl="'+l+'" aria-pressed="'+(sel?"true":"false")+'" aria-label="'+esc(s.label)+', Lesson '+l+'">'+
      BC_SLOTS.map(x=>{ const p=bcPlace(s.id,l,x); return p ? '<span class="chip '+(p.state==="confirmed"?"ok":"review")+'">'+esc(bcName((S.instructors||{})[p.instructor]))+' · '+(p.state==="confirmed"?"Confirmed":"Asked")+'</span>'
        : '<span class="chip">Open'+(others?' · '+others+' offered':'')+'</span>'; }).join("")+'</button></td>';
  };
  let pick="";
  if(BC.pick){ const s=bcSession(BC.pick.s), l=BC.pick.l, offers=bcOffers(BC.pick.s,l), placed=BC_SLOTS.map(x=>bcPlace(BC.pick.s,l,x)).filter(Boolean);
    const ids=new Set(offers.map(r=>r.id).concat(placed.map(p=>p.instructor)));
    const rows=[...ids].map(id=>(S.instructors||{})[id]||{id}).map(r=>{ const p=placed.find(q=>q.instructor===r.id);
      return '<tr><td><b>'+esc(bcName(r))+'</b>'+(r.company?'<span class="t2">'+esc(r.company)+'</span>':'')+'</td><td>'+(r.taughtBefore==="yes"?"Taught before":"New instructor")+'</td><td>'+
        (p?'<span class="chip '+(p.state==="confirmed"?"ok":"review")+'">'+(p.state==="confirmed"?"Confirmed":"Asked")+'</span>':'<span class="chip">Offered</span>')+'</td><td class="r">'+
        (!p?'<button class="btn sm" type="button" data-bca="ask" data-bci="'+esc(r.id)+'"'+(ed?"":" disabled")+'>Mark Asked</button> ':'')+
        (!p||p.state!=="confirmed"?'<button class="btn sm pri" type="button" data-bca="confirm" data-bci="'+esc(r.id)+'"'+(ed?"":" disabled")+'>Confirm</button> ':'')+
        (p?'<button class="btn sm" type="button" data-bca="remove" data-bci="'+esc(r.id)+'"'+(ed?"":" disabled")+'>Remove</button>':'')+'</td></tr>'; }).join("");
    pick='<div class="card" id="bc-pick"><div class="ch"><h2>'+esc(s?s.label:BC.pick.s)+' · Lesson '+l+'</h2><span class="cnt">'+ids.size+'</span><span class="note">'+placed.length+' of 2 places taken</span><div class="r"><button class="btn sm" type="button" id="bc-close">Close</button></div></div>'+
      (rows?'<div class="tw" tabindex="0"><table class="t"><thead><tr><th>Who</th><th>Experience</th><th>Place</th><th></th></tr></thead><tbody>'+rows+'</tbody></table></div>':'<div class="empty">Nobody has offered to teach this lesson at this Boot Camp yet.</div>')+'</div>';
  }
  const q=BC.q.trim().toLowerCase();
  const list=people.filter(r=>(!BC.status||(r.status||"new")===BC.status) && (!BC.lesson||(r.lessons||[]).map(Number).includes(+BC.lesson)) && (!BC.session||(r.sessions||[]).includes(BC.session)) &&
    (!q||[bcName(r),r.email,r.company,r.title].join(" ").toLowerCase().includes(q)));
  const sesNames=r=>(r.sessions||[]).map(x=>(bcSession(x)||{label:x}).label).join(", ");
  el.innerHTML='<div class="phead"><div><div class="eyebrow">Education</div><h1>Boot Camp</h1><div class="sub">Who offered to teach MISMO Boot Camp in '+BC_YEAR+', the lineup, and the free Summit registrations instructors earn.</div></div>'+
      '<div class="tools"><a class="btn" href="'+BC_FORM+'" target="_blank" rel="noopener">Open Form&nbsp;↗</a><button class="btn" type="button" id="bc-link">Copy Form Link</button><button class="btn" type="button" id="bc-ses"'+(ed?"":" disabled")+'>Edit Sessions</button></div></div>'+
    '<div class="band"><div class="today">'+BC_YEAR+' Boot Camp</div><div class="say">'+conf.length+' of '+total+' places confirmed. '+(nNew?'<span class="hot">'+nNew+' new response'+(nNew>1?"s":"")+'.</span>':'No new responses.')+'</div>'+
      '<div class="tiles"><div class="tile"><div class="v">'+conf.length+'<small> / '+total+'</small></div><div class="k">Places Confirmed</div><div class="s">all sessions</div></div>'+
      '<button class="tile" type="button" data-bcst="new"><div class="v'+(nNew?" hot":"")+'">'+people.length+'</div><div class="k">Responses</div><div class="s">'+nNew+' new</div></button>'+
      '<div class="tile"><div class="v">'+asked.length+'</div><div class="k">Asked, Waiting</div><div class="s">not confirmed yet</div></div>'+
      '<div class="tile"><div class="v sky">'+nxConf+'<small> / '+(BC_LESSONS.length*BC_SLOTS.length)+'</small></div><div class="k">Next Boot Camp</div><div class="s">'+esc(nx?nx.label+(nx.date?", "+lbDay(nx.date):""):"—")+'</div></div>'+
      '<div class="tile"><div class="v">'+regs.length+'</div><div class="k">Free Registrations</div><div class="s">'+regs.filter(r=>r.use&&r.use.usedBy).length+' used</div></div></div></div>'+
    '<div class="card"><div class="ch"><h2>'+BC_YEAR+' Lineup</h2><span class="note">Two places per lesson. Pick a lesson to see who can teach it.</span></div>'+
      '<div class="tw" tabindex="0"><table class="t bc-grid"><thead><tr><th>Session</th>'+BC_LESSONS.map(l=>'<th>Lesson '+l+'</th>').join("")+'</tr></thead><tbody>'+
      ss.map(s=>'<tr><td><b>'+esc(s.label)+'</b><span class="t2">'+(s.kind==="online"?"Online":"At the Summit")+(s.date?" · "+esc(lbDay(s.date)):"")+'</span></td>'+BC_LESSONS.map(l=>cell(s,l)).join("")+'</tr>').join("")+'</tbody></table></div></div>'+
    pick+
    '<div class="card"><div class="ch"><h2>Responses</h2><span class="cnt">'+list.length+'</span><div class="r">'+
      '<select id="bc-fs" aria-label="Status"><option value="">Every Status</option>'+BC_STATUS.map(([v,l])=>'<option value="'+v+'"'+(BC.status===v?" selected":"")+'>'+l+'</option>').join("")+'</select>'+
      '<select id="bc-fl" aria-label="Lesson"><option value="">Every Lesson</option>'+BC_LESSONS.map(l=>'<option value="'+l+'"'+(String(BC.lesson)===String(l)?" selected":"")+'>Lesson '+l+'</option>').join("")+'</select>'+
      '<select id="bc-fe" aria-label="Session"><option value="">Every Session</option>'+ss.map(s=>'<option value="'+esc(s.id)+'"'+(BC.session===s.id?" selected":"")+'>'+esc(s.label)+'</option>').join("")+'</select>'+
      '<input type="search" class="plain" id="bc-q" placeholder="Name, email or company" value="'+esc(BC.q)+'" style="width:200px" autocomplete="off">'+
      '<button class="btn sm" type="button" id="bc-xlsx">Download Excel</button></div></div>'+
    (list.length?'<div class="tw" tabindex="0"><table class="t"><thead><tr><th>Name</th><th>Email</th><th>Company</th><th>Lessons</th><th>Sessions</th><th>Taught Before</th><th>Took Boot Camp</th><th>Sent</th><th>Status</th></tr></thead><tbody>'+
      list.map(r=>'<tr class="click" data-bcr="'+esc(r.id)+'"><td><b>'+esc(bcName(r))+'</b>'+(r.title?'<span class="t2">'+esc(r.title)+'</span>':'')+'</td><td>'+esc(r.email)+'</td><td>'+esc(r.company||"")+'</td><td>'+esc((r.lessons||[]).join(", "))+'</td><td>'+esc(sesNames(r))+'</td><td>'+esc(r.taughtBefore==="yes"?"Yes":r.taughtBefore==="no"?"No":"—")+'</td><td>'+esc(r.tookBootCamp==="yes"?"Yes":r.tookBootCamp==="no"?"No":"—")+'</td><td>'+esc(lbDay(r.sentAt))+'</td><td><span class="chip'+({new:" review",contacted:" in",scheduled:" ok"}[r.status||"new"]||"")+'">'+esc(bcStatusName(r.status||"new"))+'</span></td></tr>').join("")+'</tbody></table></div>'
      :'<div class="empty">'+(LIVE&&!LOADED.has("instructors")?"Loading…":people.length?"Nobody matches that.":"No responses yet. They arrive from the Boot Camp instructor form.")+'</div>')+'</div>'+
    '<div class="card"><div class="ch"><h2>Free Summit Registrations</h2><span class="cnt">'+regs.length+'</span><span class="note">Teaching at a Summit Boot Camp earns a free registration for that Summit; teaching two online Boot Camps earns one for any Summit. Either can go to a teammate.</span></div>'+
    (regs.length?'<div class="tw" tabindex="0"><table class="t"><thead><tr><th>Instructor</th><th>Earned For</th><th>Good For</th><th>Used By</th><th></th></tr></thead><tbody>'+
      regs.map(r=>'<tr><td><b>'+esc(bcName(r.person))+'</b>'+(r.person&&r.person.company?'<span class="t2">'+esc(r.person.company)+'</span>':'')+'</td><td>'+esc(r.why)+'</td><td>'+esc(r.good)+'</td><td>'+(r.use&&r.use.usedBy?esc(r.use.usedBy)+(r.use.usedFor?'<span class="t2">'+esc(r.use.usedFor)+'</span>':''):'<span class="chip">Not used yet</span>')+'</td><td class="r"><button class="btn sm" type="button" data-bcreg="'+esc(r.instructor+"|"+r.key)+'"'+(ed?"":" disabled")+'>Record Use</button></td></tr>').join("")+'</tbody></table></div>'
      :'<div class="empty">None yet. They appear as places are confirmed.</div>')+'</div>'+
    '<p class="foot">The form is at <a href="'+BC_FORM+'" target="_blank" rel="noopener">'+esc(BC_FORM.replace("https://",""))+'</a>. Answers come in by themselves; nobody is added to MISMO Matters and nothing is sent from here.</p>';
  $("#bc-link",el).onclick=()=>copyText(BC_FORM,"Boot Camp instructor form link");
  $("#bc-ses",el).onclick=bcEditSessions;
  $$("[data-bcs]",el).forEach(b=>b.onclick=()=>{ const s=b.dataset.bcs, l=+b.dataset.bcl; BC.pick=(BC.pick&&BC.pick.s===s&&BC.pick.l===l)?null:{s,l}; renderBootcamp(); const k=$("#bc-pick"); if(k) k.scrollIntoView({block:"nearest"}); });
  const cl=$("#bc-close",el); if(cl) cl.onclick=()=>{ BC.pick=null; renderBootcamp(); };
  $$("[data-bca]",el).forEach(b=>b.onclick=()=>bcAct(b.dataset.bca, b.dataset.bci));
  $$("[data-bcst]",el).forEach(b=>b.onclick=()=>{ BC.status=BC.status===b.dataset.bcst?"":b.dataset.bcst; renderBootcamp(); });
  [["bc-fs","status"],["bc-fl","lesson"],["bc-fe","session"]].forEach(([i,k])=>{ const s=$("#"+i,el); s.onchange=()=>{ BC[k]=s.value; renderBootcamp(); }; });
  const qi=$("#bc-q",el); qi.oninput=()=>{ BC.q=qi.value; clearTimeout(BC._t); BC._t=setTimeout(()=>{ renderBootcamp(); const n=$("#bc-q"); if(n){ n.focus(); n.setSelectionRange(n.value.length,n.value.length); } },180); };
  $("#bc-xlsx",el).onclick=()=>bcExcel(list);
  $$("[data-bcr]",el).forEach(r=>r.onclick=()=>bcOpen(r.dataset.bcr));
  $$("[data-bcreg]",el).forEach(b=>b.onclick=()=>{ const [i,k]=b.dataset.bcreg.split("|"); bcRegOpen(i,k); });
}
/* Mark Asked, Confirm and Remove for the lesson picked */
async function bcAct(what, iid){
  if(!BC.pick) return; const s=BC.pick.s, l=BC.pick.l, r=(S.instructors||{})[iid];
  const slot=BC_SLOTS.find(x=>{ const p=bcPlace(s,l,x); return p && p.instructor===iid; });
  if(what==="remove"){ if(!slot) return; if(await put("bootcamp", bcPlaceId(s,l,slot), {year:BC_YEAR, session:s, lesson:l, slot, instructor:"", state:"", at:new Date().toISOString(), by:WHO()})===false) return; toast(bcName(r)+" taken off Lesson "+l); renderBootcamp(); return; }
  const at=slot || BC_SLOTS.find(x=>!bcPlace(s,l,x));
  if(!at){ toast("Both places for this lesson are taken. Remove someone first.", 4000); return; }
  const state=what==="confirm"?"confirmed":"asked";
  if(await put("bootcamp", bcPlaceId(s,l,at), {year:BC_YEAR, session:s, lesson:l, slot:at, instructor:iid, state, at:new Date().toISOString(), by:WHO()})===false) return;
  /* the response's status follows: asked → Contacted, confirmed → Scheduled (never back from Scheduled) */
  if(r){ const st=r.status||"new", to=state==="confirmed"?"scheduled":(st==="new"?"contacted":st); if(to!==st) await put("instructors", iid, Object.assign({}, r, {status:to})); }
  toast(bcName(r)+(state==="confirmed"?" confirmed for ":" marked asked for ")+"Lesson "+l); renderBootcamp();
}
function bcOpen(id){
  const r=(S.instructors||{})[id]; if(!r) return;
  const mine=bcPlaces().filter(p=>p.instructor===id).map(p=>(bcSession(p.session)||{label:p.session}).label+", Lesson "+p.lesson+" ("+(p.state==="confirmed"?"Confirmed":"Asked")+")");
  openPane({eye:"Boot Camp", title:bcName(r), data:{status:r.status||"new", staffNote:r.staffNote||""},
    fields:[{k:"_d",type:"html",html:()=>'<dl class="kv"><dt>Email</dt><dd>'+esc(r.email)+'</dd><dt>Company</dt><dd>'+esc(r.company||"—")+'</dd><dt>Title</dt><dd>'+esc(r.title||"—")+'</dd>'+(r.phone?'<dt>Phone</dt><dd>'+esc(r.phone)+'</dd>':'')+
      '<dt>Lessons</dt><dd>'+esc((r.lessons||[]).map(l=>"Lesson "+l).join(", ")||"—")+'</dd><dt>Sessions</dt><dd>'+esc((r.sessions||[]).map(x=>(bcSession(x)||{label:x}).label).join(", ")||"—")+'</dd>'+
      '<dt>Taught Before</dt><dd>'+esc(r.taughtBefore==="yes"?"Yes":r.taughtBefore==="no"?"No":"—")+'</dd><dt>Took Boot Camp</dt><dd>'+esc(r.tookBootCamp==="yes"?"Yes":r.tookBootCamp==="no"?"No":"—")+'</dd>'+
      '<dt>Sent</dt><dd>'+esc(lbDay(r.sentAt))+((r.times||1)>1?" (sent "+r.times+" times, last "+esc(lbDay(r.lastSentAt))+")":"")+'</dd>'+(r.note?'<dt>Their Note</dt><dd>'+esc(r.note)+'</dd>':'')+
      '<dt>In the Lineup</dt><dd>'+esc(mine.join("; ")||"Not yet")+'</dd></dl>'},
      {k:"status",label:"Status",type:"select",opts:BC_STATUS},
      {k:"staffNote",label:"Team Note",type:"textarea",rows:3,ph:"Only the team sees this"}],
    save:async v=>put("instructors", id, Object.assign({}, S.instructors[id]||r, {status:v.status, staffNote:v.staffNote}))});
}
function bcRegOpen(iid, key){
  const reg=bcRegs().find(r=>r.instructor===iid && r.key===key); if(!reg) return; const u=reg.use||{};
  openPane({eye:"Free Summit Registration", title:bcName(reg.person), data:{usedBy:u.usedBy||"", usedFor:u.usedFor||(bcSession(key)?bcSession(key).label:""), usedOn:u.usedOn||"", note:u.note||""},
    fields:[{k:"_d",type:"html",html:()=>'<p class="hint" style="margin:0">'+esc(reg.why)+'. Good for: '+esc(reg.good)+'. It can go to the instructor or a teammate.</p>'},
      {k:"usedBy",label:"Used By (the instructor or a teammate)",ph:bcName(reg.person)},{k:"usedFor",label:"For Which Summit"},{k:"usedOn",label:"Registered On",type:"date"},{k:"note",label:"Note",type:"textarea",rows:2}],
    save:async v=>put("bootcamp", "reg-"+iid+"-"+key, {instructor:iid, key, usedBy:v.usedBy, usedFor:v.usedFor, usedOn:v.usedOn, note:v.note})});
}
function bcEditSessions(){
  const ss=bcSessions(), data={}; ss.forEach((s,i)=>{ data["l"+i]=s.label; data["d"+i]=s.date||""; });
  openPane({eye:"Boot Camp "+BC_YEAR, title:"Sessions", data,
    fields:[{k:"_d",type:"html",html:()=>'<p class="hint" style="margin:0">The five '+BC_YEAR+' Boot Camps. The form uses the same session ids ('+esc(ss.map(s=>s.id).join(", "))+'), so only the names and dates change here.</p>'}]
      .concat(...ss.map((s,i)=>[{k:"l"+i,label:(s.kind==="online"?"Online":"Summit")+" Boot Camp ("+s.id+")"},{k:"d"+i,label:"Date",type:"date"}])),
    save:async v=>put("bootcamp", "sessions-"+BC_YEAR, {year:BC_YEAR, sessions:ss.map((s,i)=>({id:s.id, kind:s.kind, label:String(v["l"+i]||"").trim()||s.label, date:v["d"+i]||""}))})});
}
async function bcExcel(rows){
  try{ await loadXLSX(); }catch(e){ toast(e.message,5000); return; }
  const aoa=[["Name","Email","Company","Title","Lessons","Sessions","Taught Before","Took Boot Camp","Sent","Status","Their Note"]].concat(rows.map(r=>[bcName(r),r.email,r.company||"",r.title||"",(r.lessons||[]).join(", "),(r.sessions||[]).map(x=>(bcSession(x)||{label:x}).label).join(", "),r.taughtBefore||"",r.tookBootCamp||"",String(r.sentAt||"").slice(0,10),bcStatusName(r.status||"new"),r.note||""]));
  const wb=XLSX.utils.book_new(), ws=XLSX.utils.aoa_to_sheet(aoa); ws["!cols"]=[24,30,28,24,12,40,12,12,12,14,40].map(w=>({wch:w}));
  XLSX.utils.book_append_sheet(wb, ws, "Boot Camp");
  await saveBlob(new Blob([XLSX.write(wb,{bookType:"xlsx",type:"array"})],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"}), "Boot Camp "+BC_YEAR+" "+T()+".xlsx");
}
