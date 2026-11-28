/* ================= MyMISMO: Summit Survey results (CN-092 from MyMISMO, approved by Jonna Nov 28, 2026) =================
   The summit surveys moved from SurveyMonkey into MyMISMO (relay request 21, GitMISMO/mymismo _internal/relay-request-21):
   the General Sessions "Top 3" survey ('sessions') and the Summit Experience survey ('experience', in person and virtual
   in one). MyMISMO asks the questions; MISMO Media shows the results, the way the SurveyMonkey PDFs did, as charts.
       GET /mymismo/staff/survey?summit=<id>  (relay request 21; the person's own sign-in, alertSenders only)
         -> { summit, sessions: { count, responses: [{ answers, at }] }, experience: { count, responses }, drawing: [emails] }
   Answers name no one. sessions: q1 (up to 3 session titles), q2 (expectations), q3 (actionable insights), q4 (panel
   idea, text). experience: mode (In Person or Virtually), q1 (satisfaction), q2 (would recommend, Yes or No), q2why,
   q3 (virtual pros and cons), q4 ({<component>: 1-5 or 'NA'}; NA is left out of the average), q5, q6 (text).
   - MyMISMO page › Summit Survey (MYM.sub 'survey'): shows only while the route answers 200 for at least one summit of
     the website agenda (403 for anyone not in alertSenders, 404 until Perry puts relay request 21 live).
   - Download CSV: one file per survey, answers only (never the drawing emails). Cells starting = + - @ get a ' first.
   - Draw a Winner: picks one of the drawing's emails at random (crypto) and shows it only in this tab, to the person who
     pressed it. It is never saved, sent or emailed. The list of emails itself is never shown.
   - Send Survey Reminder: fills Summit Alerts (app38.js) with the survey alert and a message whose buttons open each
     survey (go pages survey-sessions and survey-experience, allowed by relay request 19). Nothing is sent until the
     person presses Send to Phones and says yes.
   - Results: the response counts on the MyMISMO card and in its panel (app37.js).
   Read when MISMO Media opens and every 5 minutes; nothing is kept in MISMO Media's records. Never in tour mode.
   Contract: Connections Map row "MyMISMO (summit survey, via the save relay) → MISMO Media". dev/tests/mysurvey.js. */
const SVY_EXP=["Exceeded Expectations","Met Expectations","Fell Short of Expectations"];
const SVY_INS=["Yes","Somewhat","No"];
const SVY_MODE=["In Person","Virtually"];
const SVY_SAT=["Very Satisfied","Satisfied","Neutral","Dissatisfied","Very Dissatisfied"];
const SVY_REC=["Yes","No"];
const SVY_RATE=["Panels","Workgroups","Networking opportunities","Collaboration with industry partners","Workshops"];
const SVY={by:{}, sid:"", busy:false, win:{}};
const svyGot=sid=>{ const x=SVY.by[sid]; return x && x.code===200 && x.data ? x.data : null; };
function svySummits(){ return (typeof myaSummits==="function"?myaSummits():[]).filter(s=>svyGot(s.id)); }
function svyOn(){ return !TOUR && svySummits().length>0; }
const svyList=(d,k)=>d && d[k] && Array.isArray(d[k].responses) ? d[k].responses.filter(r=>r && r.answers && typeof r.answers==="object") : [];
const svyCount=(d,k)=>d && d[k] ? (+d[k].count||svyList(d,k).length) : 0;
function svyDraw(d){ return d && Array.isArray(d.drawing) ? [...new Set(d.drawing.map(e=>String(e||"").trim().toLowerCase()).filter(Boolean))] : []; }
async function svyLoad(force){
  if(TOUR || SVY.busy || !mymTok()) return;
  const ids=(typeof myaSummits==="function"?myaSummits():[]).map(s=>s.id).filter(id=>force || !SVY.by[id] || Date.now()-SVY.by[id].at>5*60000);
  if(!ids.length) return;
  SVY.busy=true;
  try{
    const got=await Promise.all(ids.map(id=>mymGet("survey?summit="+encodeURIComponent(id))));
    ids.forEach((id,i)=>{ const old=SVY.by[id]||{code:0, data:null}; SVY.by[id]=Object.assign(mymKeep(old, got[i]), {at:Date.now()}); });
  } finally { SVY.busy=false; }
  if(typeof mymApply==="function") mymApply();
}
if(!TOUR){
  setTimeout(()=>svyLoad(true), 3500);
  setInterval(()=>svyLoad(false), 60000);
}
function svySid(){
  const ss=svySummits(); if(!ss.length) return "";
  if(!ss.some(s=>s.id===SVY.sid)){ const tot=s=>{ const d=svyGot(s.id); return svyCount(d,"sessions")+svyCount(d,"experience"); }; SVY.sid=ss.slice().sort((a,b)=>tot(b)-tot(a))[0].id; }
  return SVY.sid;
}
/* counts of a one-choice question, in the survey's own order, then anything else people sent */
function svyTally(rs, q, order){
  const n={}; let total=0;
  rs.forEach(r=>{ const v=r.answers[q]; if(typeof v!=="string" || !v) return; n[v]=(n[v]||0)+1; total++; });
  const keys=order.concat(Object.keys(n).filter(k=>!order.includes(k)).sort());
  return {total, rows:keys.map(k=>({l:k, v:n[k]||0}))};
}
const svyPct=(v,t)=>t?Math.round(v/t*100)+"%":"0%";
function svyBars(t, color){
  if(!t.total) return '<div class="empty">Nobody answered this one yet.</div>';
  return hbars(t.rows.map(r=>({l:r.l, v:r.v, c:color, tip:r.l+": "+rsN(r.v)+" of "+rsN(t.total)+" ("+svyPct(r.v,t.total)+")"})), v=>rsN(v)+" · "+svyPct(v,t.total));
}
function svyTexts(rs, q){
  const list=rs.filter(r=>typeof r.answers[q]==="string" && r.answers[q].trim()).slice().sort((a,b)=>(+b.at||0)-(+a.at||0));
  if(!list.length) return '<div class="empty">No answers yet.</div>';
  return '<ul class="svy-txt">'+list.map(r=>'<li>'+esc(r.answers[q].trim())+(r.at?' <small>'+esc(mymWhen(r.at))+'</small>':'')+'</li>').join("")+'</ul>';
}
const svyQ=(n,t,body,sub)=>'<div class="svy-q"><h3><span>'+esc(n)+'</span>'+esc(t)+(sub?' <small>'+sub+'</small>':'')+'</h3>'+body+'</div>';
/* Top 3: votes per session, most first */
function svyTop3(rs){
  const n={}; let who=0;
  rs.forEach(r=>{ const v=r.answers.q1; if(!Array.isArray(v) || !v.length) return; who++; [...new Set(v)].forEach(s=>{ n[s]=(n[s]||0)+1; }); });
  const rows=Object.keys(n).sort((a,b)=>n[b]-n[a] || a.localeCompare(b));
  if(!rows.length) return {who, html:'<div class="empty">No Top 3 picks yet.</div>'};
  return {who, html:hbars(rows.map(s=>({l:s, v:n[s], c:"--c1", tip:s+": "+rsN(n[s])+" vote"+(n[s]===1?"":"s")+", picked by "+svyPct(n[s],who)+" of the "+rsN(who)+" who answered"})), v=>rsN(v)+" vote"+(v===1?"":"s"))};
}
/* the five component ratings: the average of 1 to 5 (NA left out), and how many gave each */
function svyRatings(rs){
  const rows=SVY_RATE.slice();
  rs.forEach(r=>{ const v=r.answers.q4; if(v && typeof v==="object" && !Array.isArray(v)) Object.keys(v).forEach(k=>{ if(!rows.includes(k)) rows.push(k); }); });
  const st=rows.map(k=>{ const c={1:0,2:0,3:0,4:0,5:0,NA:0}; rs.forEach(r=>{ const v=r.answers.q4; const x=v && typeof v==="object" ? v[k] : undefined; if(x==="NA") c.NA++; else if(+x>=1 && +x<=5 && Math.round(+x)===+x) c[+x]++; });
    const n=c[1]+c[2]+c[3]+c[4]+c[5], sum=c[1]+2*c[2]+3*c[3]+4*c[4]+5*c[5]; return {k, c, n, avg:n?sum/n:0}; });
  if(!st.some(s=>s.n || s.c.NA)) return '<div class="empty">No ratings yet.</div>';
  return '<div class="funnel svy-rate">'+st.map(s=>'<div class="fr" data-tip="'+esc(s.k+": average "+(s.n?s.avg.toFixed(2):"—")+" from "+s.n+" rating"+(s.n===1?"":"s")+" (NA left out). 5: "+s.c[5]+", 4: "+s.c[4]+", 3: "+s.c[3]+", 2: "+s.c[2]+", 1: "+s.c[1]+", NA: "+s.c.NA)+'">'+
    '<span title="'+esc(s.k)+'">'+esc(s.k)+'</span><span class="bar"><i style="width:'+(s.n?Math.max(1,s.avg/5*100):0)+'%;background:var(--c3)"></i></span><span class="fv">'+(s.n?s.avg.toFixed(2):"—")+'</span>'+
    '<small class="svy-dist">'+[5,4,3,2,1].map(x=>x+": "+s.c[x]).join(" · ")+' · NA: '+s.c.NA+'</small></div>').join("")+'</div>'+
    '<p class="mym-foot">Average of 1 (Not valuable) to 5 (Extremely valuable), out of 5. NA is left out of the average.</p>';
}
function svyHtml(){
  const ss=svySummits(), sid=svySid(), d=svyGot(sid);
  if(!d) return '<div class="card"><div class="empty">No survey results to show yet.</div></div>';
  const name=(ss.find(s=>s.id===sid)||{}).name||mymSummit(sid);
  const sr=svyList(d,"sessions"), er=svyList(d,"experience"), sc=svyCount(d,"sessions"), ec=svyCount(d,"experience"), dr=svyDraw(d), win=SVY.win[sid];
  const pick=ss.length<2 ? '<p class="mya-sum"><b>'+esc(name)+'</b></p>' : '<label class="mya-sum"><span class="flabel">Summit</span><select id="svy-sid">'+ss.map(s=>'<option value="'+esc(s.id)+'"'+(s.id===sid?' selected':'')+'>'+esc(s.name)+'</option>').join("")+'</select></label>';
  const t3=svyTop3(sr), virt=er.filter(r=>r.answers.mode==="Virtually").length;
  return pick+
    '<div class="card"><div class="ch"><h2>Summit Survey</h2><span class="note">answers name no one · from MyMISMO</span></div><div class="cb">'+
      '<div class="svy-tiles"><div><b>'+rsN(sc)+'</b><span>General Sessions responses</span></div><div><b>'+rsN(ec)+'</b><span>Summit Experience responses</span></div><div><b>'+rsN(dr.length)+'</b><span>in the gift card drawing</span></div></div>'+
      '<div class="mym-btns"><button class="btn sm" type="button" id="svy-csv-s"'+(sr.length?'':' disabled')+'>Download General Sessions CSV</button><button class="btn sm" type="button" id="svy-csv-e"'+(er.length?'':' disabled')+'>Download Summit Experience CSV</button>'+
        (myaOn()?'<button class="btn sm" type="button" id="svy-remind">Send Survey Reminder…</button>':'')+'<button class="btn sm" type="button" id="svy-ref">Refresh</button></div>'+
      '<p class="mym-foot">Attendees answer in MyMISMO from the day before the summit to 14 days after it. The CSV files hold the answers only, never the drawing emails. MISMO Media keeps no copy.</p></div></div>'+
    '<div class="card" style="margin-top:22px"><div class="ch"><h2>General Sessions: "Top 3"</h2><span class="cnt">'+rsN(sc)+'</span></div><div class="cb">'+
      svyQ("Q1","Please select the \"Top 3\" Sessions from Tuesday that you found most valuable.", t3.html, rsN(t3.who)+' answered')+
      svyQ("Q2","How well did the event meet your expectations?", svyBars(svyTally(sr,"q2",SVY_EXP),"--c1"))+
      svyQ("Q3","Did you gain actionable insights or ideas you can use in your work?", svyBars(svyTally(sr,"q3",SVY_INS),"--c1"))+
      svyQ("Q4","If you could suggest a panel session for the Next Summit, what would it be?", svyTexts(sr,"q4"))+
    '</div></div>'+
    '<div class="card" style="margin-top:22px"><div class="ch"><h2>Summit Experience</h2><span class="cnt">'+rsN(ec)+'</span></div><div class="cb">'+
      svyQ("","How did you attend?", svyBars(svyTally(er,"mode",SVY_MODE),"--c5"))+
      svyQ("Q1","Overall, how satisfied were you with the "+name+"?", svyBars(svyTally(er,"q1",SVY_SAT),"--c5"))+
      svyQ("Q2","Would you recommend the event to a colleague?", svyBars(svyTally(er,"q2",SVY_REC),"--c5")+'<div class="mym-sub">If not, why?</div>'+svyTexts(er,"q2why"))+
      svyQ("Q3","How was the virtual experience? Please note pros/cons", svyTexts(er,"q3"), 'asked only of the '+rsN(virt)+' who attended virtually')+
      svyQ("Q4","Please rate the value of each Summit component using a scale of 1–5 (1 = Not valuable, 5 = Extremely valuable):", svyRatings(er))+
      svyQ("Q5","Which topic or workgroup is most relevant to you and the work you do for your organization?", svyTexts(er,"q5"))+
      svyQ("Q6","What could we improve for future events?", svyTexts(er,"q6"))+
    '</div></div>'+
    '<div class="card" style="margin-top:22px"><div class="ch"><h2>$50 Gift Card Drawing</h2><span class="cnt">'+rsN(dr.length)+'</span></div><div class="cb">'+
      '<p class="mya-lede">People who ticked the drawing box left an email, kept apart from their answers. <b>Draw a Winner</b> picks one at random and shows it only to you, here. It isn\'t saved or sent anywhere; copy it before you leave the page.</p>'+
      (win?'<div class="svy-win" role="status"><span>Winner</span><b id="svy-win">'+esc(win.e)+'</b><small>drawn '+esc(mymWhen(win.at))+' from '+rsN(win.of)+' entr'+(win.of===1?'y':'ies')+'</small><button class="btn sm" type="button" id="svy-copy">Copy</button></div>':'')+
      '<div class="mym-btns"><button class="btn pri sm" type="button" id="svy-draw"'+(dr.length?'':' disabled')+'>'+(win?'Draw Again':'Draw a Winner')+'</button>'+(win?'<button class="btn sm" type="button" id="svy-hide">Hide</button>':'')+'</div>'+
      (dr.length?'':'<div class="empty">Nobody has entered the drawing yet.</div>')+
    '</div></div>';
}
function svyWire(el){
  const p=$("#svy-sid",el); if(p) p.onchange=()=>{ SVY.sid=p.value; renderMyMISMO(); };
  const sid=svySid(), d=svyGot(sid); if(!d) return;
  const cs=$("#svy-csv-s",el); if(cs) cs.onclick=()=>svyCsv(sid,"sessions");
  const ce=$("#svy-csv-e",el); if(ce) ce.onclick=()=>svyCsv(sid,"experience");
  const rf=$("#svy-ref",el); if(rf) rf.onclick=async()=>{ rf.disabled=true; rf.textContent="Refreshing…"; await svyLoad(true); renderMyMISMO(); };
  const rm=$("#svy-remind",el); if(rm) rm.onclick=()=>svyRemind(sid);
  const dw=$("#svy-draw",el); if(dw) dw.onclick=()=>{ const list=svyDraw(svyGot(sid)); if(!list.length) return;
    let i=0; try{ const a=new Uint32Array(1); crypto.getRandomValues(a); i=a[0]%list.length; }catch(e){ i=Math.floor(Math.random()*list.length); }
    SVY.win[sid]={e:list[i], at:Date.now(), of:list.length}; renderMyMISMO(); };
  const hd=$("#svy-hide",el); if(hd) hd.onclick=()=>{ delete SVY.win[sid]; renderMyMISMO(); };
  const cp=$("#svy-copy",el); if(cp) cp.onclick=()=>{ const w=SVY.win[sid]; if(w) copyText(w.e,"The drawing winner's email"); };
}
/* one CSV per survey: answers only, a row a response, oldest first */
function svyCsvText(d, k){
  const rs=svyList(d,k).slice().sort((a,b)=>(+a.at||0)-(+b.at||0));
  const cols=k==="sessions"
    ? [["Top 3 Pick 1",r=>(r.q1||[])[0]],["Top 3 Pick 2",r=>(r.q1||[])[1]],["Top 3 Pick 3",r=>(r.q1||[])[2]],["Met Expectations",r=>r.q2],["Actionable Insights",r=>r.q3],["Panel Session Idea",r=>r.q4]]
    : [["Attended",r=>r.mode],["Satisfaction",r=>r.q1],["Would Recommend",r=>r.q2],["If Not, Why",r=>r.q2why],["Virtual Experience",r=>r.q3]]
        .concat(SVY_RATE.map(x=>[x+" (1-5)",r=>r.q4&&r.q4[x]]))
        .concat([["Most Relevant Topic or Workgroup",r=>r.q5],["What to Improve",r=>r.q6]]);
  const known=k==="sessions"?["q1","q2","q3","q4"]:["mode","q1","q2","q2why","q3","q4","q5","q6"];
  const extra=[...new Set(rs.flatMap(r=>Object.keys(r.answers)))].filter(q=>!known.includes(q)).sort();
  extra.forEach(q=>cols.push([q,r=>r[q]]));
  if(k==="experience"){ const more=[...new Set(rs.flatMap(r=>r.answers.q4&&typeof r.answers.q4==="object"?Object.keys(r.answers.q4):[]))].filter(x=>!SVY_RATE.includes(x)); more.forEach(x=>cols.push([x+" (1-5)",r=>r.q4&&r.q4[x]])); }
  const cell=v=>{ let s=v==null?"":Array.isArray(v)?v.join("; "):typeof v==="object"?JSON.stringify(v):String(v); if(/^[=+\-@\t\r]/.test(s)) s="'"+s; return '"'+s.replace(/"/g,'""')+'"'; };
  const when=at=>{ const t=new Date(+at); if(isNaN(t)) return ""; const p=n=>String(n).padStart(2,"0"); return t.getFullYear()+"-"+p(t.getMonth()+1)+"-"+p(t.getDate())+" "+p(t.getHours())+":"+p(t.getMinutes()); };
  return [["Answered"].concat(cols.map(c=>c[0])).map(cell).join(",")].concat(rs.map(r=>[when(r.at)].concat(cols.map(c=>c[1](r.answers))).map(cell).join(","))).join("\r\n");
}
async function svyCsv(sid, k){
  const d=svyGot(sid); if(!d) return;
  const name=((svySummits().find(s=>s.id===sid)||{}).name||sid)+" "+(k==="sessions"?"General Sessions":"Summit Experience")+" Survey";
  await saveBlob(new Blob(["﻿"+svyCsvText(d,k)],{type:"text/csv;charset=utf-8"}), name.replace(/[^\w\- ]+/g,"").trim()+".csv");
}
/* fills Summit Alerts with the survey alert; the person checks it and presses Send to Phones there */
function svyRemind(sid){
  const name=(myaSummits().find(s=>s.id===sid)||{}).name||mymSummit(sid), d=MYA.draft;
  if((d.title.trim() || d.body.trim() || msgHas(d.msg)) && !window.confirm("Summit Alerts already has an alert being written. Replace it with the survey reminder?")) return;
  MYA.sid=sid; MYA.msg=null;
  MYA.draft={title:"Tell Us How It Went", body:("Two short surveys about the "+name+". Your answers shape the next summit.").slice(0,MYA_MAXB), session:"",
    msg:{color:"navy", image:"", blocks:[{t:"h", text:"Your Opinion Really Matters"},
      {t:"p", text:"The MISMO Summits are meant to serve you and your needs, so let us know how. Each survey takes a few minutes, and you can enter the drawing for a **$50 gift card**."},
      {t:"go", label:"Rate Tuesday's General Sessions", page:"survey-sessions"},{t:"go", label:"Share Your Summit Experience", page:"survey-experience"}]}};
  MYM.sub="alerts"; renderMyMISMO(); myaLoad(false);
  toast("The survey reminder is filled in on Summit Alerts. Check it, then press Send to Phones. Nothing has been sent.", 6000);
}
(function(){
  const st=document.createElement("style");
  st.textContent='.svy-tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:12px;margin:0 0 12px}.svy-tiles div{border:1px solid var(--border);border-radius:8px;padding:10px 12px;background:var(--surface)}.svy-tiles b{display:block;font-size:26px;line-height:1.1}.svy-tiles span{font-size:12.5px;color:var(--ink-3)}'+
    '.svy-q{margin:0 0 18px}.svy-q h3{font-size:14px;margin:0 0 6px;display:flex;gap:8px;align-items:baseline;flex-wrap:wrap}.svy-q h3>span{font-size:11px;font-weight:700;color:var(--ink-3);min-width:22px}.svy-q h3 small{font-weight:400;color:var(--ink-3);font-size:12px}'+
    '.svy-q .funnel{padding:6px 0}.svy-rate .fr{grid-template-columns:minmax(0,2.2fr) minmax(0,3fr) 80px}.svy-rate .fr>span:first-child{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.svy-dist{grid-column:1/-1;color:var(--ink-3);font-size:11.5px;margin-top:-4px}'+
    '.svy-txt{margin:0;padding:0 0 0 18px;max-height:320px;overflow:auto;display:grid;gap:6px;font-size:13.5px}.svy-txt small{color:var(--ink-3);font-size:11.5px;white-space:nowrap}'+
    '.svy-win{display:flex;gap:10px;align-items:baseline;flex-wrap:wrap;border:2px solid var(--c3);border-radius:8px;padding:10px 14px;margin:8px 0;background:var(--surface)}.svy-win span{font-size:10.5px;letter-spacing:.08em;text-transform:uppercase;font-weight:700;color:var(--ink-3)}.svy-win b{font-size:17px}.svy-win small{color:var(--ink-3);font-size:12px}';
  document.head.appendChild(st);
})();
