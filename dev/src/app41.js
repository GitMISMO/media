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
/* The questions (relay request 28, CN-412, approved by Jonna Dec 8, 2026): each summit's two surveys are data the MISMO
   team edits here. GET /mymismo/staff/survey now also returns questions: { sessions, experience } (the summit's name
   already filled in) and edited; the charts and CSV files are built from those questions, mapping choice and row ids to
   their labels (answers to summits nobody edited still name the wording itself, so a label is taken as it is). Until the
   relay sends questions, SVY_DEF (a copy of the relay's MM28_DEFAULT, the 2026 questions word for word) stands in. */
function SVY_DEF(){
  const o=list=>list.map((t,i)=>({id:String.fromCharCode(97+i), t}));
  return {
    sessions:{title:"Rate Tuesday\u2019s General Sessions", lead:"MISMO is \"for the industry, by the industry.\" Share your \"Top 3\" favorites from Tuesday\u2019s sessions and the content you\u2019d like next time.", qs:[
      {id:"q1", kind:"top3", req:true, q:"Please select the \"Top 3\" Sessions from Tuesday that you found most valuable."},
      {id:"q2", kind:"one", req:true, q:"How well did the event meet your expectations?", opts:o(["Exceeded Expectations","Met Expectations","Fell Short of Expectations"])},
      {id:"q3", kind:"one", req:true, q:"Did you gain actionable insights or ideas you can use in your work?", opts:o(["Yes","Somewhat","No"])},
      {id:"q4", kind:"text", req:false, q:"If you could suggest a panel session for the Next Summit, what would it be?"}]},
    experience:{title:"Share Your Summit Experience", lead:"Your opinion really matters to us. The MISMO Summits are meant to serve you and your needs, so let us know how.", qs:[
      {id:"mode", kind:"one", req:true, q:"How did you attend?", opts:[{id:"in_person", t:"In Person"},{id:"virtual", t:"Virtually"}]},
      {id:"q1", kind:"one", req:true, q:"Overall, how satisfied were you with the {summit}?", opts:o(["Very Satisfied","Satisfied","Neutral","Dissatisfied","Very Dissatisfied"])},
      {id:"q2", kind:"yesno", req:true, q:"Would you recommend the event to a colleague?", opts:[{id:"yes", t:"Yes"},{id:"no", t:"No"}]},
      {id:"q2why", kind:"text", req:false, q:"If not, why?", when:["q2","no"]},
      {id:"q3", kind:"text", req:false, q:"How was the virtual experience? Please note pros/cons", when:["mode","virtual"]},
      {id:"q4", kind:"rate", req:false, q:"Please rate the value of each Summit component using a scale of 1\u20135 (1 = Not valuable, 5 = Extremely valuable):", rows:o(["Panels","Workgroups","Networking opportunities","Collaboration with industry partners","Workshops"])},
      {id:"q5", kind:"text", req:false, q:"Which topic or workgroup is most relevant to you and the work you do for your organization?"},
      {id:"q6", kind:"text", req:false, q:"What could we improve for future events?"},
      {id:"draw", kind:"draw", req:false, q:"Enter me in the drawing for a $50 gift card, awarded to a random survey respondent."}]}
  };
}
const SVY_KINDS=[["one","Pick one"],["several","Pick several"],["yesno","Yes or No"],["rate","Rate 1 to 5"],["text","Written answer"],["top3","Top 3 sessions"],["draw","Gift card drawing"]];
const SVY_NAMES={sessions:"General Sessions \u201cTop 3\u201d", experience:"Summit Experience"};
const SVY={by:{}, sid:"", busy:false, win:{}, view:"results", q:{}, k:"sessions", ed:null, msg:"", probs:[], saving:false};
const svyGot=sid=>{ const x=SVY.by[sid]; return x && x.code===200 && x.data ? x.data : null; };
function svySummits(){ return (typeof myaSummits==="function"?myaSummits():[]).filter(s=>svyGot(s.id)); }
function svyOn(){ return !TOUR && svySummits().length>0; }
const svyList=(d,k)=>d && d[k] && Array.isArray(d[k].responses) ? d[k].responses.filter(r=>r && r.answers && typeof r.answers==="object") : [];
const svyCount=(d,k)=>d && d[k] ? (+d[k].count||svyList(d,k).length) : 0;
function svyDraw(d){ return d && Array.isArray(d.drawing) ? [...new Set(d.drawing.map(e=>String(e||"").trim().toLowerCase()).filter(Boolean))] : []; }
const svyName=sid=>((typeof myaSummits==="function"?myaSummits():[]).find(s=>s.id===sid)||{}).name||mymSummit(sid);
/* the questions the answers belong to: the relay's, else the 2026 ones with the summit's name filled in */
function svyQs(d, k, name){
  const v=d && d.questions && d.questions[k];
  if(v && Array.isArray(v.qs) && v.qs.length) return v;
  return JSON.parse(JSON.stringify(SVY_DEF()[k]).replace(/\{summit\}/g, String(name||"Summit").replace(/["\\]/g,"")));
}
const svyOpt=(q,v)=>(q.opts||[]).find(o=>o.id===v)||(q.opts||[]).find(o=>o.t===v);
const svyOptL=(q,v)=>{ const o=svyOpt(q,v); return o?o.t:String(v); };
const svyRowId=(q,k)=>{ const o=(q.rows||[]).find(o=>o.id===k)||(q.rows||[]).find(o=>o.t===k); return o?o.id:k; };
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
const svyPct=(v,t)=>t?Math.round(v/t*100)+"%":"0%";
/* counts of a pick-one or Yes/No question, in the question's own order, then anything else people sent */
function svyTally(rs, q){
  const n={}; let total=0;
  rs.forEach(r=>{ const v=r.answers[q.id]; if(typeof v!=="string" || !v) return; const l=svyOptL(q,v); n[l]=(n[l]||0)+1; total++; });
  const order=(q.opts||[]).map(o=>o.t), keys=order.concat(Object.keys(n).filter(k=>!order.includes(k)).sort());
  return {total, rows:keys.map(k=>({l:k, v:n[k]||0}))};
}
/* pick several: how many picked each choice, as a share of the people who answered */
function svySeveral(rs, q){
  const n={}; let total=0;
  rs.forEach(r=>{ const v=r.answers[q.id]; if(!Array.isArray(v) || !v.length) return; total++; [...new Set(v.map(x=>svyOptL(q,x)))].forEach(l=>{ n[l]=(n[l]||0)+1; }); });
  const order=(q.opts||[]).map(o=>o.t), keys=order.concat(Object.keys(n).filter(k=>!order.includes(k)).sort());
  return {total, rows:keys.map(k=>({l:k, v:n[k]||0}))};
}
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
function svyTop3(rs, qid){
  const n={}; let who=0;
  rs.forEach(r=>{ const v=r.answers[qid]; if(!Array.isArray(v) || !v.length) return; who++; [...new Set(v)].forEach(s=>{ n[s]=(n[s]||0)+1; }); });
  const rows=Object.keys(n).sort((a,b)=>n[b]-n[a] || a.localeCompare(b));
  if(!rows.length) return {who, html:'<div class="empty">No Top 3 picks yet.</div>'};
  return {who, html:hbars(rows.map(s=>({l:s, v:n[s], c:"--c1", tip:s+": "+rsN(n[s])+" vote"+(n[s]===1?"":"s")+", picked by "+svyPct(n[s],who)+" of the "+rsN(who)+" who answered"})), v=>rsN(v)+" vote"+(v===1?"":"s"))};
}
/* a rating question: the average of 1 to 5 per row (NA left out), and how many gave each */
function svyRatings(rs, q){
  const rows=(q.rows||[]).map(o=>({id:o.id, t:o.t}));
  rs.forEach(r=>{ const v=r.answers[q.id]; if(v && typeof v==="object" && !Array.isArray(v)) Object.keys(v).forEach(k=>{ const id=svyRowId(q,k); if(!rows.some(x=>x.id===id)) rows.push({id, t:k}); }); });
  const st=rows.map(row=>{ const c={1:0,2:0,3:0,4:0,5:0,NA:0};
    rs.forEach(r=>{ const v=r.answers[q.id]; if(!v || typeof v!=="object") return; Object.keys(v).forEach(k=>{ if(svyRowId(q,k)!==row.id) return; const x=v[k]; if(x==="NA") c.NA++; else if(+x>=1 && +x<=5 && Math.round(+x)===+x) c[+x]++; }); });
    const n=c[1]+c[2]+c[3]+c[4]+c[5], sum=c[1]+2*c[2]+3*c[3]+4*c[4]+5*c[5]; return {k:row.t, c, n, avg:n?sum/n:0}; });
  if(!st.some(s=>s.n || s.c.NA)) return '<div class="empty">No ratings yet.</div>';
  return '<div class="funnel svy-rate">'+st.map(s=>'<div class="fr" data-tip="'+esc(s.k+": average "+(s.n?s.avg.toFixed(2):"—")+" from "+s.n+" rating"+(s.n===1?"":"s")+" (NA left out). 5: "+s.c[5]+", 4: "+s.c[4]+", 3: "+s.c[3]+", 2: "+s.c[2]+", 1: "+s.c[1]+", NA: "+s.c.NA)+'">'+
    '<span title="'+esc(s.k)+'">'+esc(s.k)+'</span><span class="bar"><i style="width:'+(s.n?Math.max(1,s.avg/5*100):0)+'%;background:var(--c3)"></i></span><span class="fv">'+(s.n?s.avg.toFixed(2):"—")+'</span>'+
    '<small class="svy-dist">'+[5,4,3,2,1].map(x=>x+": "+s.c[x]).join(" · ")+' · NA: '+s.c.NA+'</small></div>').join("")+'</div>'+
    '<p class="mym-foot">Average of the 1 to 5 ratings, out of 5. NA is left out of the average.</p>';
}
/* one survey's charts, question by question (the drawing question has its own card) */
function svySurveyHtml(v, rs, color){
  let n=0;
  return v.qs.filter(q=>q.kind!=="draw").map(q=>{
    n++; let sub="";
    if(q.when){ const src=v.qs.find(x=>x.id===q.when[0]), o=src&&(src.opts||[]).find(x=>x.id===q.when[1]);
      if(src && o){ const k=rs.filter(r=>{ const a=r.answers[src.id]; return a===o.id || a===o.t; }).length; sub='asked only of the '+rsN(k)+' who answered '+esc(o.t); } }
    let body;
    if(q.kind==="top3"){ const t=svyTop3(rs,q.id); body=t.html; sub=sub||rsN(t.who)+' answered'; }
    else if(q.kind==="one" || q.kind==="yesno") body=svyBars(svyTally(rs,q),color);
    else if(q.kind==="several"){ const t=svySeveral(rs,q); body=svyBars(t,color); sub=sub||(rsN(t.total)+' answered'+(q.max?', up to '+q.max+' each':'')); }
    else if(q.kind==="rate") body=svyRatings(rs,q);
    else body=svyTexts(rs,q.id);
    return svyQ("Q"+n, q.q, body, sub);
  }).join("");
}
function svyHtml(){
  const ss=svySummits(), sid=svySid(), d=svyGot(sid);
  if(!d) return '<div class="card"><div class="empty">No survey results to show yet.</div></div>';
  const name=(ss.find(s=>s.id===sid)||{}).name||mymSummit(sid);
  const pick=ss.length<2 ? '<p class="mya-sum"><b>'+esc(name)+'</b></p>' : '<label class="mya-sum"><span class="flabel">Summit</span><select id="svy-sid">'+ss.map(s=>'<option value="'+esc(s.id)+'"'+(s.id===sid?' selected':'')+'>'+esc(s.name)+'</option>').join("")+'</select></label>';
  const views='<div class="svy-views" role="group" aria-label="Summit Survey"><button type="button" class="btn sm" data-svy-view="results" aria-pressed="'+(SVY.view!=="edit"&&SVY.view!=="mail")+'">Results</button><button type="button" class="btn sm" data-svy-view="edit" aria-pressed="'+(SVY.view==="edit")+'">Edit Questions</button>'+(typeof smHtml==="function"?'<button type="button" class="btn sm" data-svy-view="mail" aria-pressed="'+(SVY.view==="mail")+'">Emails and Alerts</button>':'')+'</div>';
  if(SVY.view==="edit") return pick+views+svyEdHtml(sid);
  if(SVY.view==="mail" && typeof smHtml==="function") return pick+views+smHtml(sid);
  const sr=svyList(d,"sessions"), er=svyList(d,"experience"), sc=svyCount(d,"sessions"), ec=svyCount(d,"experience"), dr=svyDraw(d), win=SVY.win[sid];
  const vs=svyQs(d,"sessions",name), ve=svyQs(d,"experience",name);
  return pick+views+
    '<div class="card"><div class="ch"><h2>Summit Survey</h2><span class="note">answers name no one · from MyMISMO</span></div><div class="cb">'+
      '<div class="svy-tiles"><div><b>'+rsN(sc)+'</b><span>General Sessions responses</span></div><div><b>'+rsN(ec)+'</b><span>Summit Experience responses</span></div><div><b>'+rsN(dr.length)+'</b><span>in the gift card drawing</span></div></div>'+
      '<div class="mym-btns"><button class="btn sm" type="button" id="svy-csv-s"'+(sr.length?'':' disabled')+'>Download General Sessions CSV</button><button class="btn sm" type="button" id="svy-csv-e"'+(er.length?'':' disabled')+'>Download Summit Experience CSV</button>'+
        (myaOn()?'<button class="btn sm" type="button" id="svy-remind">Send Survey Reminder…</button>':'')+'<button class="btn sm" type="button" id="svy-ref">Refresh</button></div>'+
      '<p class="mym-foot">Attendees answer in MyMISMO from the day before the summit to 14 days after it. The CSV files hold the answers only, never the drawing emails. MISMO Media keeps no copy.'+(d.edited?' Questions last edited '+esc(mymWhen(d.edited))+'.':'')+'</p></div></div>'+
    '<div class="card" style="margin-top:22px"><div class="ch"><h2>General Sessions: "Top 3"</h2><span class="cnt">'+rsN(sc)+'</span></div><div class="cb">'+
      '<p class="mya-lede">'+esc(vs.title||"")+'</p>'+svySurveyHtml(vs, sr, "--c1")+
    '</div></div>'+
    '<div class="card" style="margin-top:22px"><div class="ch"><h2>Summit Experience</h2><span class="cnt">'+rsN(ec)+'</span></div><div class="cb">'+
      '<p class="mya-lede">'+esc(ve.title||"")+'</p>'+svySurveyHtml(ve, er, "--c5")+
    '</div></div>'+
    '<div class="card" style="margin-top:22px"><div class="ch"><h2>$50 Gift Card Drawing</h2><span class="cnt">'+rsN(dr.length)+'</span></div><div class="cb">'+
      '<p class="mya-lede">People who ticked the drawing box left an email, kept apart from their answers. <b>Draw a Winner</b> picks one at random and shows it only to you, here. It isn\'t saved or sent anywhere; copy it before you leave the page.</p>'+
      (win?'<div class="svy-win" role="status"><span>Winner</span><b id="svy-win">'+esc(win.e)+'</b><small>drawn '+esc(mymWhen(win.at))+' from '+rsN(win.of)+' entr'+(win.of===1?'y':'ies')+'</small><button class="btn sm" type="button" id="svy-copy">Copy</button></div>':'')+
      '<div class="mym-btns"><button class="btn pri sm" type="button" id="svy-draw"'+(dr.length?'':' disabled')+'>'+(win?'Draw Again':'Draw a Winner')+'</button>'+(win?'<button class="btn sm" type="button" id="svy-hide">Hide</button>':'')+'</div>'+
      (dr.length?'':'<div class="empty">Nobody has entered the drawing yet.</div>')+
    '</div></div>';
}
/* ---------- Edit Questions (relay request 28; people on MyMISMO's alertSenders) ----------
   GET  /mymismo/staff/survey/questions?summit=<id> -> { summit, edited, by, stored, surveys, answers, locked }
   POST /mymismo/staff/survey/questions { summit, survey, title, lead, qs } -> { ok, surveys }   (400 problems, 409 LOCKED)
   Wording may hold {summit}. Ids never change: a question keeps its id when edited, a new choice or row gets an id
   nobody has used in that question. Once a survey has answers it is locked: only the title, lead, question text and
   choice and row labels can change. 404 until MBA Relay Request 16 is live: the editor says so and Results stay as now. */
async function svyQLoad(sid, force){
  if(TOUR || !sid || !mymTok()) return;
  const cur=SVY.q[sid]; if(!force && cur && (cur.busy || Date.now()-cur.at<5*60000)) return;
  SVY.q[sid]=Object.assign(cur||{code:0, data:null}, {busy:true});
  const got=await mymGet("survey/questions?summit="+encodeURIComponent(sid));
  SVY.q[sid]=Object.assign(mymKeep(cur||{code:0, data:null}, got), {at:Date.now(), busy:false});
  if(MYM.sub==="survey" && SVY.view==="edit" && SVY.sid===sid && typeof renderMyMISMO==="function" && $("#page-mymismo") && !svyDirty()) renderMyMISMO();
}
const svyQGot=sid=>{ const x=SVY.q[sid]; return x && x.code===200 && x.data && x.data.surveys ? x.data : null; };
const svyClone=v=>JSON.parse(JSON.stringify(v||{}));
function svyDirty(){ const e=SVY.ed; return !!e && JSON.stringify(e.draft)!==e.base; }
/* the draft for this summit and survey, from what is stored (kept while it has unsaved edits) */
function svyEd(sid){
  const g=svyQGot(sid); if(!g) return null;
  const k=SVY.k, key=sid+"|"+k, stored=g.surveys[k]||SVY_DEF()[k];
  if(!SVY.ed || SVY.ed.key!==key || (!svyDirty() && SVY.ed.base!==JSON.stringify(stored))){
    const used={}; (stored.qs||[]).forEach(q=>{ used[q.id]=(q.opts||[]).concat(q.rows||[]).map(o=>o.id); });
    SVY.ed={key, sid, k, base:JSON.stringify(stored), draft:svyClone(stored), used, ids:(stored.qs||[]).map(q=>q.id)};
  }
  return SVY.ed;
}
const svyLocked=sid=>{ const g=svyQGot(sid); return !!(g && g.locked && g.locked[SVY.k]); };
function svyNewQid(e){ const have=new Set(e.draft.qs.map(q=>q.id).concat(e.ids)); let n=1; while(have.has("q"+n)) n++; return "q"+n; }
function svyNewOid(e, q, list){
  const have=new Set(list.map(o=>o.id).concat(e.used[q.id]||[]));
  for(let i=0;i<26;i++){ const c=String.fromCharCode(97+i); if(!have.has(c)) return c; }
  let n=1; while(have.has("o"+n)) n++; return "o"+n;
}
/* "show only when" may only name an earlier pick-one or Yes/No question and one of its choices */
function svyWhenOk(qs, i){ const q=qs[i]; if(!q.when) return true; const src=qs.slice(0,i).find(x=>x.id===q.when[0]); return !!(src && (src.kind==="one"||src.kind==="yesno") && (src.opts||[]).some(o=>o.id===q.when[1])); }
function svyFixWhen(qs){ qs.forEach((q,i)=>{ if(q.when && !svyWhenOk(qs,i)) delete q.when; }); }
/* the same rules the relay checks (mm28Check), in plain words, before anything is sent */
function svyCheck(v){
  const p=[];
  if(!String(v.title||"").trim()) p.push("The survey needs a title.");
  if(!v.qs.length || v.qs.length>30) p.push("A survey has 1 to 30 questions.");
  if(v.qs.filter(q=>q.kind==="draw").length>1) p.push("Only one gift card drawing question.");
  v.qs.forEach((q,i)=>{ const n="Question "+(i+1)+": ";
    if(!String(q.q||"").trim()) p.push(n+"the question needs wording.");
    if(q.kind==="one"||q.kind==="several"||q.kind==="yesno"){ const o=q.opts||[]; if(o.length<2 || o.length>20) p.push(n+"needs 2 to 20 choices."); if(o.some(x=>!String(x.t||"").trim())) p.push(n+"every choice needs wording."); }
    if(q.kind==="rate"){ const o=q.rows||[]; if(!o.length || o.length>12) p.push(n+"needs 1 to 12 things to rate."); if(o.some(x=>!String(x.t||"").trim())) p.push(n+"every row needs wording."); }
    if(!svyWhenOk(v.qs,i)) p.push(n+"\"show only when\" must name an earlier pick-one or Yes/No question and one of its choices.");
  });
  return p;
}
function svyOut(v){
  return {title:String(v.title||"").trim(), lead:String(v.lead||"").trim(), qs:v.qs.map(q=>{
    const c={id:q.id, kind:q.kind, req:q.kind!=="draw" && q.req===true, q:String(q.q||"").trim()};
    if(q.kind==="one"||q.kind==="several"||q.kind==="yesno") c.opts=(q.opts||[]).map(o=>({id:o.id, t:String(o.t||"").trim()}));
    if(q.kind==="several") c.max=Math.max(1, Math.min(+q.max||c.opts.length, c.opts.length));
    if(q.kind==="rate") c.rows=(q.rows||[]).map(o=>({id:o.id, t:String(o.t||"").trim()}));
    if(q.when) c.when=q.when.slice();
    return c; })};
}
function svyEdHtml(sid){
  const r=SVY.q[sid];
  const shell=body=>'<div class="card"><div class="ch"><h2>Edit Questions</h2><span class="note">'+esc(svyName(sid))+'</span></div><div class="cb">'+body+'</div></div>';
  if(!r || (r.busy && !r.code)) return shell('<div class="empty">Loading the questions…</div>');
  if(r.code===404) return shell('<p class="mya-lede" id="svy-ed-wait"><b>Opens when MBA Relay Request 16 is live.</b> Until then MyMISMO asks the 2026 questions and Results show them as before.</p>');
  if(r.code===403) return shell('<p class="mya-lede">Only people on MyMISMO\'s alert senders list can edit the survey questions.</p>');
  if(r.code===401) return shell('<p class="mya-lede">Please sign in again to edit the survey questions.</p>');
  const g=svyQGot(sid); if(!g) return shell('<p class="mya-lede">MyMISMO couldn\'t be reached just now. <button class="btn sm" type="button" id="svy-ed-retry">Try Again</button></p>');
  const e=svyEd(sid), v=e.draft, lock=svyLocked(sid), can=myaOn(), n=(g.answers||{})[SVY.k]||0, dis=lock||!can?' disabled':'', wdis=can?'':' disabled';
  const kinds=q=>'<select data-f="kind" aria-label="Kind of question"'+dis+'>'+SVY_KINDS.map(([id,l])=>'<option value="'+id+'"'+(q.kind===id?' selected':'')+'>'+l+'</option>').join("")+'</select>';
  const list=(q,i,key,label)=>'<div class="svy-opts">'+(q[key]||[]).map((o,j)=>'<div class="svy-opt"><input type="text" data-o="'+key+'" data-j="'+j+'" maxlength="'+(key==="rows"?80:120)+'" value="'+esc(o.t)+'" aria-label="'+label+' '+(j+1)+' of question '+(i+1)+'"'+wdis+'><small>'+esc(o.id)+'</small>'+
      (q.kind==="yesno"?'':'<button type="button" class="btn sm" data-act="odel" data-o="'+key+'" data-j="'+j+'" aria-label="Remove '+label.toLowerCase()+' '+(j+1)+'"'+dis+'>×</button>')+'</div>').join("")+
    (q.kind==="yesno"?'':'<button type="button" class="btn sm" data-act="oadd" data-o="'+key+'"'+dis+'>Add '+label+'</button>')+'</div>';
  const whens=(q,i)=>{ const opts=[]; v.qs.slice(0,i).forEach(s=>{ if(s.kind==="one"||s.kind==="yesno") (s.opts||[]).forEach(o=>opts.push([s.id+"|"+o.id, (s.q.length>50?s.q.slice(0,50)+"…":s.q)+": "+o.t])); });
    if(!opts.length && !q.when) return '';
    const cur=q.when?q.when.join("|"):"";
    return '<label class="svy-when"><span>Show only when</span><select data-f="when"'+dis+'><option value="">Always show</option>'+opts.map(([val,l])=>'<option value="'+esc(val)+'"'+(val===cur?' selected':'')+'>'+esc(l)+'</option>').join("")+'</select></label>'; };
  const qs=v.qs.map((q,i)=>'<div class="svy-eq" data-i="'+i+'"><div class="svy-eqh"><b>Question '+(i+1)+'</b><small>'+esc(q.id)+'</small>'+kinds(q)+
      (q.kind==="draw"?'':'<label class="svy-req"><input type="checkbox" data-f="req"'+(q.req?' checked':'')+dis+'> Required</label>')+
      '<span class="svy-mv"><button type="button" class="btn sm" data-act="up" aria-label="Move question '+(i+1)+' up"'+(lock||!can||!i?' disabled':'')+'>↑</button><button type="button" class="btn sm" data-act="down" aria-label="Move question '+(i+1)+' down"'+(lock||!can||i===v.qs.length-1?' disabled':'')+'>↓</button><button type="button" class="btn sm" data-act="del" aria-label="Remove question '+(i+1)+'"'+dis+'>Remove</button></span></div>'+
    '<textarea data-f="q" rows="2" maxlength="300" aria-label="Wording of question '+(i+1)+'"'+wdis+'>'+esc(q.q)+'</textarea>'+
    (q.kind==="one"||q.kind==="several"||q.kind==="yesno"?list(q,i,"opts","Choice"):'')+
    (q.kind==="several"?'<label class="svy-when"><span>Most picks allowed</span><input type="number" data-f="max" min="1" max="'+(q.opts||[]).length+'" value="'+esc(q.max||(q.opts||[]).length)+'"'+dis+'></label>':'')+
    (q.kind==="rate"?list(q,i,"rows","Row"):'')+
    (q.kind==="top3"?'<p class="mym-foot">The choices are Tuesday\'s General Sessions, from the agenda.</p>':'')+
    (q.kind==="draw"?'<p class="mym-foot">The email is kept apart from the answers, for the drawing only.</p>':'')+
    whens(q,i)+'</div>').join("");
  const probs=SVY.probs.length?'<div class="svy-probs" role="alert"><b>That can\'t be saved yet:</b><ul>'+SVY.probs.map(x=>'<li>'+esc(x)+'</li>').join("")+'</ul></div>':'';
  return shell(
    '<div class="svy-views" role="group" aria-label="Which survey">'+["sessions","experience"].map(k=>'<button type="button" class="btn sm" data-svy-k="'+k+'" aria-pressed="'+(SVY.k===k)+'">'+esc(SVY_NAMES[k])+'</button>').join("")+'</div>'+
    '<p class="mya-lede">Each summit has its own copy of both surveys; editing this one changes no other summit. Write <code>{summit}</code> where the summit\'s name should go. '+(g.stored?'Last saved '+esc(mymWhen(g.edited))+(g.by?' by '+esc(g.by):'')+'.':'Nobody has edited this summit\'s questions yet: these are the 2026 questions.')+'</p>'+
    (lock?'<p class="svy-lock" role="status"><b>Locked:</b> this survey has '+rsN(n)+' answer'+(n===1?'':'s')+', so only the wording can change (the title, the lead, question text, and choice and row labels). Questions can\'t be added, removed or reordered, and kinds, choices, Required and "show only when" stay as they are, so the answers keep their meaning.</p>':'')+
    (can?'':'<p class="mya-note">You can look at the questions here; saving needs someone signed in who can save.</p>')+
    '<div class="mya-form"><label class="flabel" for="svy-title">Title</label><input type="text" id="svy-title" maxlength="120" value="'+esc(v.title||"")+'"'+wdis+'>'+
    '<label class="flabel" for="svy-lead">Lead</label><textarea id="svy-lead" rows="2" maxlength="400"'+wdis+'>'+esc(v.lead||"")+'</textarea></div>'+
    '<div class="svy-eqs">'+qs+'</div>'+
    (lock||!can?'':'<div class="mym-btns"><button type="button" class="btn sm" id="svy-addq"'+(v.qs.length>=30?' disabled':'')+'>Add Question</button></div>')+
    probs+(SVY.msg?'<p class="mya-note" role="status" id="svy-ed-msg">'+esc(SVY.msg)+'</p>':'')+
    (can?'<div class="mym-btns"><button type="button" class="btn pri sm" id="svy-save"'+(SVY.saving?' disabled':'')+'>'+(SVY.saving?'Saving…':'Save Questions')+'</button><button type="button" class="btn sm" id="svy-undo"'+(svyDirty()?'':' disabled')+'>Undo Changes</button></div>':''));
}
function svyEdWire(el, sid){
  const re=$("#svy-ed-retry",el); if(re) re.onclick=()=>svyQLoad(sid,true);
  $$("[data-svy-k]",el).forEach(b=>b.onclick=()=>{ if(b.dataset.svyK===SVY.k) return; if(svyDirty() && !window.confirm("Leave without saving your changes to these questions?")) return; SVY.k=b.dataset.svyK; SVY.ed=null; SVY.msg=""; SVY.probs=[]; renderMyMISMO(); });
  const e=SVY.ed; if(!e || e.sid!==sid || !svyQGot(sid)) return;
  const v=e.draft, redraw=()=>{ svyFixWhen(v.qs); renderMyMISMO(); }, mark=()=>{ const u=$("#svy-undo",el); if(u) u.disabled=!svyDirty(); };
  const t=$("#svy-title",el); if(t) t.oninput=()=>{ v.title=t.value; mark(); };
  const l=$("#svy-lead",el); if(l) l.oninput=()=>{ v.lead=l.value; mark(); };
  $$(".svy-eq",el).forEach(box=>{ const i=+box.dataset.i, q=v.qs[i];
    const qt=$('[data-f="q"]',box); qt.oninput=()=>{ q.q=qt.value; mark(); };
    $$("input[data-o]",box).forEach(inp=>inp.oninput=()=>{ q[inp.dataset.o][+inp.dataset.j].t=inp.value; mark(); });
    const rq=$('[data-f="req"]',box); if(rq) rq.onchange=()=>{ q.req=rq.checked; mark(); };
    const mx=$('[data-f="max"]',box); if(mx) mx.onchange=()=>{ q.max=+mx.value||undefined; mark(); };
    const wh=$('[data-f="when"]',box); if(wh) wh.onchange=()=>{ if(wh.value) q.when=wh.value.split("|"); else delete q.when; mark(); };
    const kd=$('[data-f="kind"]',box); if(kd) kd.onchange=()=>{ const k=kd.value; q.kind=k;
      if(k==="yesno") q.opts=[{id:"yes", t:"Yes"},{id:"no", t:"No"}];
      else if(k==="one"||k==="several"){ if(!q.opts || (q.opts[0]&&q.opts[0].id==="yes")) q.opts=[]; while(q.opts.length<2) q.opts.push({id:svyNewOid(e,q,q.opts), t:""}); } else delete q.opts;
      if(k==="rate"){ if(!q.rows||!q.rows.length) q.rows=[{id:svyNewOid(e,q,[]), t:""}]; } else delete q.rows;
      if(k!=="several") delete q.max; if(k==="draw"){ q.req=false; delete q.when; }
      redraw(); };
    $$("[data-act]",box).forEach(b=>b.onclick=()=>{ const a=b.dataset.act;
      if(a==="up" && i>0){ v.qs.splice(i-1,0,v.qs.splice(i,1)[0]); }
      else if(a==="down" && i<v.qs.length-1){ v.qs.splice(i+1,0,v.qs.splice(i,1)[0]); }
      else if(a==="del"){ v.qs.splice(i,1); }
      else if(a==="oadd"){ const key=b.dataset.o; q[key]=q[key]||[]; q[key].push({id:svyNewOid(e,q,q[key]), t:""}); }
      else if(a==="odel"){ q[b.dataset.o].splice(+b.dataset.j,1); }
      redraw(); });
  });
  const aq=$("#svy-addq",el); if(aq) aq.onclick=()=>{ v.qs.push({id:svyNewQid(e), kind:"one", req:false, q:"", opts:[{id:"a", t:""},{id:"b", t:""}]}); redraw(); };
  const un=$("#svy-undo",el); if(un) un.onclick=()=>{ e.draft=JSON.parse(e.base); SVY.probs=[]; SVY.msg=""; renderMyMISMO(); };
  const sv=$("#svy-save",el); if(sv) sv.onclick=()=>svySave(sid);
}
async function svySave(sid){
  const e=SVY.ed; if(!e || e.sid!==sid || SVY.saving || !myaOn()) return;
  SVY.msg=""; SVY.probs=svyCheck(e.draft);
  if(SVY.probs.length){ renderMyMISMO(); return; }
  const body=Object.assign({summit:sid, survey:e.k}, svyOut(e.draft));
  SVY.saving=true; renderMyMISMO();
  const r=await mymPost("survey/questions", body);
  SVY.saving=false;
  const d=r.data||{};
  if(r.code===200 && d.surveys){
    const g=svyQGot(sid); if(g){ g.surveys=d.surveys; g.stored=true; g.edited=Date.now(); g.by=(window.ResourcesSession&&ResourcesSession.current&&(ResourcesSession.current()||{}).email)||g.by; }
    SVY.ed=null; SVY.msg="Saved. MyMISMO asks these questions for "+svyName(sid)+" from now on.";
    svyLoad(true); toast("The "+SVY_NAMES[e.k]+" questions are saved.", 4000);
  } else if(r.code===409) SVY.msg=d.message||"This survey has answers, so only the wording can change.";
  else if(r.code===400) SVY.probs=Array.isArray(d.problems)&&d.problems.length?d.problems.map(String):["MyMISMO didn't accept these questions. Please check each one has wording and its choices."];
  else if(r.code===404) SVY.msg="Saving opens when MBA Relay Request 16 is live. Nothing was saved.";
  else if(r.code===403) SVY.msg="Only people on MyMISMO's alert senders list can save the survey questions. Nothing was saved.";
  else if(r.code===401) SVY.msg="Please sign in again, then save. Nothing was saved.";
  else SVY.msg=d.message||"That couldn't be saved just now. Please try again.";
  renderMyMISMO();
}
function svyWire(el){
  const p=$("#svy-sid",el); if(p) p.onchange=()=>{ if(SVY.view==="edit" && svyDirty() && !window.confirm("Leave without saving your changes to these questions?")){ p.value=SVY.sid; return; } SVY.sid=p.value; SVY.ed=null; if(typeof SVM!=="undefined") SVM.draft={}; SVY.msg=""; SVY.probs=[]; renderMyMISMO(); if(SVY.view==="edit") svyQLoad(SVY.sid,false); };
  $$("[data-svy-view]",el).forEach(b=>b.onclick=()=>{ const to=b.dataset.svyView; if(to===SVY.view) return; if(SVY.view==="edit" && svyDirty() && !window.confirm("Leave without saving your changes to these questions?")) return; if(SVY.view==="mail" && typeof smDirty==="function" && smDirty()){ if(!window.confirm("Leave without saving your changes to this email?")) return; SVM.draft={}; } if(to!=="edit"){ SVY.ed=null; SVY.msg=""; SVY.probs=[]; } SVY.view=to; renderMyMISMO(); if(to==="edit") svyQLoad(svySid(),false); });
  const sid=svySid(), d=svyGot(sid); if(!d) return;
  if(SVY.view==="edit"){ svyEdWire(el, sid); return; }
  if(SVY.view==="mail" && typeof smWire==="function"){ smWire(el, sid); return; }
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
/* one CSV per survey, built from its questions: answers only, a row a response, oldest first, choice ids as labels */
function svyCols(q){
  if(q.kind==="top3") return [1,2,3].map(i=>["Top 3 Pick "+i, a=>(Array.isArray(a[q.id])?a[q.id]:[])[i-1]]);
  if(q.kind==="one"||q.kind==="yesno") return [[q.q, a=>a[q.id]==null||a[q.id]===""?"":svyOptL(q,a[q.id])]];
  if(q.kind==="several") return [[q.q, a=>Array.isArray(a[q.id])?a[q.id].map(x=>svyOptL(q,x)).join("; "):a[q.id]]];
  if(q.kind==="rate") return (q.rows||[]).map(row=>[row.t+" (1-5)", a=>{ const v=a[q.id]; if(!v||typeof v!=="object") return ""; const k=Object.keys(v).find(x=>svyRowId(q,x)===row.id); return k==null?"":v[k]; }]);
  if(q.kind==="text") return [[q.q, a=>a[q.id]]];
  return [];
}
function svyCsvText(d, k){
  const rs=svyList(d,k).slice().sort((a,b)=>(+a.at||0)-(+b.at||0));
  const v=svyQs(d,k,svyName(d.summit||SVY.sid)), cols=v.qs.flatMap(svyCols), known=v.qs.map(q=>q.id);
  const extra=[...new Set(rs.flatMap(r=>Object.keys(r.answers)))].filter(q=>!known.includes(q)).sort();
  extra.forEach(q=>cols.push([q,r=>r[q]]));
  v.qs.filter(q=>q.kind==="rate").forEach(q=>{ const more=[...new Set(rs.flatMap(r=>r.answers[q.id]&&typeof r.answers[q.id]==="object"?Object.keys(r.answers[q.id]):[]))].filter(x=>!(q.rows||[]).some(o=>o.id===svyRowId(q,x))); more.forEach(x=>cols.push([x+" (1-5)",r=>r[q.id]&&r[q.id][x]])); });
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
    '.svy-views{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 14px}.svy-views .btn[aria-pressed="true"]{background:var(--ink);color:var(--surface);border-color:transparent}'+
    '.svy-eqs{display:grid;gap:12px;margin:14px 0}.svy-eq{border:1px solid var(--border);border-radius:8px;padding:10px 12px;background:var(--surface)}.svy-eqh{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:0 0 6px}.svy-eqh small,.svy-opt small{color:var(--ink-3);font-size:11.5px}.svy-mv{margin-left:auto;display:flex;gap:4px}.svy-eq textarea{width:100%;box-sizing:border-box}'+
    '.svy-opts{display:grid;gap:4px;margin:6px 0 4px 14px}.svy-opt{display:flex;gap:6px;align-items:center}.svy-opt input{flex:1;min-width:0}.svy-when{display:flex;gap:8px;align-items:center;font-size:12.5px;color:var(--ink-2);margin:6px 0 0}.svy-when select{max-width:420px}.svy-req{font-size:12.5px}'+
    '.svy-lock{border-left:4px solid var(--c4);padding:8px 12px;background:var(--surface);font-size:13px;margin:0 0 12px}.svy-probs{border-left:4px solid var(--bad);padding:8px 12px;font-size:13px;margin:8px 0}.svy-probs ul{margin:4px 0 0 18px;padding:0}'+
    '.svy-win{display:flex;gap:10px;align-items:baseline;flex-wrap:wrap;border:2px solid var(--c3);border-radius:8px;padding:10px 14px;margin:8px 0;background:var(--surface)}.svy-win span{font-size:10.5px;letter-spacing:.08em;text-transform:uppercase;font-weight:700;color:var(--ink-3)}.svy-win b{font-size:17px}.svy-win small{color:var(--ink-3);font-size:12px}';
  document.head.appendChild(st);
})();
