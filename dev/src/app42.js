
/* ================= MyMISMO: Next Summit Announcement (CN-098, approved by Jonna Nov 28, 2026) =================
   Announcing the next summit moved here from Summit HQ (CN-097), beside Summit Alerts. Jonna announces it during the
   current summit's Tuesday General Sessions.
   - The next summit, read only: upcoming {id, name, city, venue, dates, first, last, register} in the public website
     agenda /summit-agenda/agenda.json (Summit HQ publishes it; read with Summit Alerts' agenda, MYA.agenda in app38.js).
   - Announce Now, Announce At (the backup: a set time, so it happens exactly then even if nobody presses the button)
     and Take Back. Saved in the collection nextsummit (marketing-hq-data data/nextsummit.json), one record per summit
     id: {summit, name, announced (ISO|null), announcedBy, announceAt (ISO|null), announceAtBy, log:[{what, at, by,
     announceAt?}]}. Take Back sets both to null and keeps the record and its log (archive, never delete).
   - Until a record exists for that summit, the card shows what the agenda still carries from Summit HQ
     (upcoming.announced/announceAt), and the Next summit workflow copies that too, so nothing flips at the hand-over.
   - The Next summit workflow (.github/workflows/next-summit.yml, every 5 minutes, .github/next-summit.mjs) publishes
     resources.mismo.org/media/next-summit.json {source:"MISMO Media", updated, summit:<upcoming.id>, announced,
     announceAt}, changed only when the announcement does. MyMISMO reads it (CN-099).
   - Write the MISMO News and Updates notification: fills Send an Update (app40.js) with a ready-made update about the
     new summit; sending is still Send to MyMISMO and a yes. Never sent on its own.
   Shown to whoever sees Summit Alerts (myaOn). Never in tour mode. Contract: Connections Map row "MISMO Media (Next
   Summit announcement) → MyMISMO". dev/tests/nextsummit.js checks it. */
const NXS={msg:null, busy:false};
function nxsUp(){ const u=MYA.agenda && MYA.agenda.upcoming; return u && typeof u==="object" && typeof u.id==="string" && u.id.trim() ? u : null; }
function nxsIso(v){ if(v==null || v==="") return null; const d=new Date(v); return isNaN(d) ? null : d.toISOString(); }
/* where the announcement stands: MISMO Media's record, or (until there is one) what the agenda carries from Summit HQ */
function nxsNow(up){
  const r=(S.nextsummit||{})[up.id], src=r||up;
  const announced=nxsIso(src.announced), announceAt=nxsIso(src.announceAt);
  const live=!!announced || (!!announceAt && new Date(announceAt)<=new Date());
  return {r, announced, announceAt, live, fromShq:!r && !!(announced||announceAt)};
}
const nxsLocal=v=>{ const t=new Date(v); if(isNaN(t)) return ""; const p=n=>String(n).padStart(2,"0"); return t.getFullYear()+"-"+p(t.getMonth()+1)+"-"+p(t.getDate())+"T"+p(t.getHours())+":"+p(t.getMinutes()); };
function nxsHtml(){
  const up=nxsUp();
  if(!up) return '<div class="card"><div class="ch"><h2>Next Summit Announcement</h2></div><div class="cb"><div class="empty">'+
    (!MYA.agendaAt?'Loading the next summit from the website agenda…'
      :!MYA.agenda?'The website agenda didn\'t load, so the next summit can\'t be shown. Try again in a minute.'
      :'The website agenda has no next summit yet. It shows here once Summit HQ has the next summit\'s dates and Registration Link filled in.')+'</div></div></div>';
  const st=nxsNow(up), m=NXS.msg, b=NXS.busy, can=myaOn();
  const reg=String(up.register||""), regOk=/^https:\/\//i.test(reg);
  let status;
  if(st.announced) status='<span class="nxs-st on">Announced</span> '+esc(mymWhen(st.announced))+(st.r&&st.r.announcedBy?' by '+esc(st.r.announcedBy):'');
  else if(st.live) status='<span class="nxs-st on">Announced</span> at the set time, '+esc(mymWhen(st.announceAt));
  else if(st.announceAt) status='<span class="nxs-st due">Set</span> to announce '+esc(mymWhen(st.announceAt))+(st.r&&st.r.announceAtBy?' (set by '+esc(st.r.announceAtBy)+')':'');
  else status='<span class="nxs-st off">Not Announced</span> MyMISMO doesn\'t show it yet.';
  const log=((st.r&&st.r.log)||[]).slice().sort((x,y)=>String(y.at).localeCompare(String(x.at))).slice(0,8);
  return '<div class="card"><div class="ch"><h2>Next Summit Announcement</h2></div><div class="cb">'+
    '<p class="mya-lede">The next summit as MyMISMO will show it, from the website agenda (Summit HQ keeps these details). The moment it\'s announced, MyMISMO shows a Next Summit card with Register Now; Jonna announces it during the current summit\'s Tuesday General Sessions.</p>'+
    '<div class="nxs-grid"><div class="nxs-facts">'+
      '<div><span>Summit</span><b>'+esc(up.name||up.id)+'</b></div>'+
      '<div><span>Dates</span><b>'+esc(up.dates||[up.first,up.last].filter(Boolean).join(" to ")||"—")+'</b></div>'+
      '<div><span>Venue</span><b>'+esc([up.venue, up.city].filter(Boolean).join(", ")||"—")+'</b></div>'+
      '<div><span>Registration Link</span><b>'+(regOk?'<a href="'+esc(reg)+'" target="_blank" rel="noopener">'+esc(reg)+'</a>':esc(reg||"—"))+'</b></div>'+
    '</div><div class="nxs-ctl">'+
      '<p class="nxs-status" id="nxs-status">'+status+'</p>'+
      (st.fromShq?'<p class="mya-note">This was set in Summit HQ before the announcement moved here. Anything you change here takes over.</p>':'')+
      (can?
        '<div class="mya-acts">'+(st.announced?'':'<button class="btn pri" type="button" id="nxs-now"'+(b?' disabled':'')+'>Announce Now</button>')+
          ((st.announced||st.announceAt)?'<button class="btn" type="button" id="nxs-back"'+(b?' disabled':'')+'>Take Back</button>':'')+'</div>'+
        '<label class="flabel" for="nxs-at">Announce At</label><p class="mya-note nxs-hint">The backup: MyMISMO shows it at exactly this time even if nobody presses Announce Now.</p>'+
        '<div class="mya-acts"><input type="datetime-local" id="nxs-at" value="'+esc(st.announceAt?nxsLocal(st.announceAt):"")+'"><button class="btn" type="button" id="nxs-set"'+(b?' disabled':'')+'>Set the Time</button>'+
          (st.announceAt&&!st.announced?'<button class="btn" type="button" id="nxs-clear"'+(b?' disabled':'')+'>Clear the Time</button>':'')+'</div>'
        :'<p class="mya-note">Only people who can save in MISMO Media can announce it.</p>')+
      '<div class="mya-msg'+(m&&m.bad?' bad':'')+'" id="nxs-msg" role="status" aria-live="polite">'+esc(m?m.t:"")+'</div>'+
      (can?'<div class="nxs-upd"><button class="btn sm" type="button" id="nxs-news">Write the MISMO News and Updates Notification…</button><small>Fills in Send an Update about '+esc(up.name||"the new summit")+'. Nothing is sent until you press Send to MyMISMO.</small></div>':'')+
    '</div></div>'+
    '<p class="mym-foot">Times are your own time zone. MISMO Media publishes the announcement for MyMISMO within about 5 minutes of a change (next-summit.json), and open MyMISMO apps check every 2 minutes; a set time is exact because MyMISMO reads it itself.</p>'+
    (log.length?'<h3 class="myu-h">History</h3><table class="t"><tbody>'+log.map(x=>'<tr><td>'+esc(mymWhen(x.at))+'</td><td>'+esc(x.what)+(x.announceAt?' · '+esc(mymWhen(x.announceAt)):'')+'</td><td><small class="t2">'+esc(x.by||"")+'</small></td></tr>').join("")+'</tbody></table>':'')+
    '</div></div>';
}
function nxsWire(el){
  const on=(id,f)=>{ const n=$("#"+id,el); if(n) n.onclick=f; };
  on("nxs-now", ()=>nxsAct("now"));
  on("nxs-back", ()=>nxsAct("back"));
  on("nxs-clear", ()=>nxsAct("clear"));
  on("nxs-set", ()=>nxsAct("at"));
  on("nxs-news", ()=>nxsNews());
}
async function nxsAct(what){
  const up=nxsUp(); if(!up || NXS.busy || !myaOn()) return;
  const say=(t,bad)=>{ NXS.msg={t, bad:!!bad}; renderMyMISMO(); };
  if(!LOADED.has("nextsummit")) return say("Saving isn't ready yet. Try again in a moment.", true);
  const st=nxsNow(up), name=up.name||up.id, now=new Date().toISOString(), by=myaEmail()||WHO();
  const cur=st.r||{}, next={summit:up.id, name, announced:st.announced, announcedBy:cur.announcedBy||"", announceAt:st.announceAt, announceAtBy:cur.announceAtBy||""};
  let entry, done;
  if(what==="now"){
    if(!window.confirm("Announce "+name+" now?\n\nMyMISMO shows its Next Summit card with Register Now within a few minutes.")) return;
    Object.assign(next, {announced:now, announcedBy:by}); entry={what:"Announced", at:now, by}; done=name+" is announced. MyMISMO shows it within a few minutes.";
  } else if(what==="back"){
    if(!window.confirm("Take back the announcement of "+name+"?\n\nMyMISMO stops showing the Next Summit card"+(st.announceAt?" and the set time is cleared":"")+".")) return;
    Object.assign(next, {announced:null, announceAt:null}); entry={what:"Taken back", at:now, by}; done="Taken back. MyMISMO stops showing "+name+" within a few minutes.";
  } else if(what==="clear"){
    Object.assign(next, {announceAt:null}); entry={what:"Set time cleared", at:now, by}; done="The set time is cleared.";
  } else {
    const v=($("#nxs-at")||{}).value||"", t=new Date(v);
    if(!v || isNaN(t)) return say("Pick the date and time to announce it.", true);
    if(t<=new Date()) return say("That time has already passed. To announce it now, press Announce Now.", true);
    Object.assign(next, {announceAt:t.toISOString(), announceAtBy:by}); entry={what:"Set to announce", at:now, by, announceAt:t.toISOString()};
    done="Set. MyMISMO shows "+name+" at "+mymWhen(t.toISOString())+", even if nobody presses Announce Now.";
  }
  next.log=((cur.log)||[]).concat([entry]).slice(-100);
  NXS.busy=true; say("Saving…");
  try{
    const ok=await put("nextsummit", up.id, Object.assign({}, cur, next));
    NXS.busy=false;
    if(ok===false) return say("That didn't save. Nothing changed; try again.", true);
    say(done);
  }catch(e){ NXS.busy=false; say("That didn't save ("+((e&&e.message)||"try again")+"). Nothing changed.", true); }
}
/* the ready-made MISMO News and Updates notification: only fills Send an Update's draft */
function nxsNews(){
  const up=nxsUp(); if(!up) return;
  const d=myuDraft();
  if((d.title.trim() || d.body.trim() || msgHas(d.msg)) && !window.confirm("Send an Update already has an update being written. Replace it with the next summit notification?")) return;
  const name=String(up.name||"The Next MISMO Summit"), where=[up.venue, up.city].filter(Boolean).join(", "), reg=String(up.register||"");
  const blocks=[{t:"h", text:name.slice(0,120)},
    {t:"p", text:("Save the date: the "+name+(up.dates?" is "+up.dates:"")+(where?" at "+where:"")+". Registration is open now.").slice(0,2000)}];
  if(/^https:\/\//i.test(reg)) blocks.push({t:"btn", label:"Register Now", url:reg});
  MYU.draft={title:("Announcing the "+name).slice(0,MYA_MAXT), body:([up.dates, where].filter(Boolean).join(" · ")+(up.dates||where?". ":"")+"Registration is open.").slice(0,MYA_MAXB),
    ref:("next-summit-"+up.id).replace(/[^A-Za-z0-9_-]/g,"").slice(0,80), refTyped:true, msg:{color:"navy", image:"", blocks}};
  MYU.again=false; MYU.msg=null; delete MSGB.myu;
  MYM.sub="update"; renderMyMISMO(); myaLoad(false);
  toast("The next summit notification is filled in on Send an Update. Check it, then press Send to MyMISMO. Nothing has been sent.", 6000);
}
(function(){
  const st=document.createElement("style");
  st.textContent='.nxs-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:32px;align-items:start}@media(max-width:900px){.nxs-grid{grid-template-columns:1fr}}'+
    '.nxs-facts{display:grid;gap:10px}.nxs-facts>div{display:grid;grid-template-columns:150px minmax(0,1fr);gap:10px;font-size:13.5px}.nxs-facts span{color:var(--ink-3)}.nxs-facts b{font-weight:600;overflow-wrap:anywhere}'+
    '.nxs-status{font-size:14px;margin:0 0 10px}.nxs-st{font-size:10.5px;letter-spacing:.08em;text-transform:uppercase;font-weight:700;border-radius:4px;padding:2px 6px;margin-right:6px}'+
    '.nxs-st.on{background:var(--good,#2e7d32);color:#fff}.nxs-st.due{background:var(--warn,#b26a00);color:#fff}.nxs-st.off{background:var(--surface-2);color:var(--ink-2);border:1px solid var(--border)}'+
    '.nxs-ctl label.flabel{display:block;margin:14px 0 5px}.nxs-hint{margin:0 0 8px}.nxs-ctl .btn{white-space:nowrap}'+
    '.nxs-upd{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:14px;padding-top:12px;border-top:1px solid var(--border)}.nxs-upd small{font-size:12px;color:var(--ink-3)}';
  document.head.appendChild(st);
})();
