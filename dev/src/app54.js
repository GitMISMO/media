/* ================= MyMISMO › Summit Survey › Emails and Alerts (Jonna, Dec 11, 2026; from Kelly's "2 Summit Surveys") =================
   Each summit's two surveys go out two ways at a set time: an email to everyone registered (sent by Summit HQ, which
   holds the registration list, as Kelly) and a MyMISMO phone alert. Nothing goes until Jonna approves it here; changing
   anything afterward takes the approval back. Defaults follow Kelly's instructions for every summit: the General Sessions
   survey goes out the General Sessions day at 6:00 PM (the summit's time zone), answer by two days later; the Summit
   Experience survey goes out the next day at 6:00 PM, answer by a week after that.
   - Record: collection `surveymail`, id "<summit>-<sessions|experience>" {summit, survey, sendDate, sendTime, tz, due,
     subject, intro, button, alertTitle, alertBody, approvedSig, approvedBy, approvedAt, test:{id, at, by, to},
     editedBy, editedAt}. Wording may hold {summit} and {due}.
   - Feed MISMO Media writes (save relay, marketing-hq-data data/feed-survey-mail.json, read only for Summit HQ and MyMISMO):
       {updated, summits:{<summit id>:{name, city, <sessions|experience>:{survey, sendAt (UTC ISO), sendLocal, due,
        dueText, subject, html, text, link, from:{name, email}, alert:{title, body, page}, approved, approvedBy,
        approvedAt, sig, test:{id, at, to} | null}}}}
     Summit HQ sends the email once to every registrant at sendAt when approved is true (CN for Summit HQ), and a test
     to test.to whenever test.id is new; MyMISMO sends the alert at sendAt when approved (CN for MyMISMO).
   - Feed MISMO Media reads (relay marketing-hq/data/feed-survey-mail-sent, marketing-hq-data data/feed-survey-mail-sent.json, written by MISMO Media's Survey emails job, CN-466):
       {updatedAt, summits:{<id>:{recipients, <survey>:{sent:{at, count, sig}, failed, tests:[{id, at, to, ok}]}}}}
   - The survey link opens MyMISMO's web survey page: resources.mismo.org/mymismo/survey/?summit=<id>&survey=<k>&via=email
   Approvers: SM_APPROVERS (Jonna). Never in tour mode. Contract: Connections Map rows "MISMO Media (Survey Emails and
   Alerts) → Summit HQ and MyMISMO" and "MISMO Media's Survey emails job → MISMO Media (Emails and Alerts)". dev/tests/surveymail.js. */
const SM_APPROVERS=["jcritchley@mismo.org"];
const SM_FROM={name:"Kelly Bradshaw", email:"kbradshaw@mismo.org", title:"Director, Strategic Growth, MISMO"};
const SM_LINK="https://resources.mismo.org/mymismo/survey/";
const SM_TZS=[["America/New_York","ET"],["America/Chicago","CT"],["America/Denver","MT"],["America/Los_Angeles","PT"]];
const SM_CITY=[[/new orleans|chicago|dallas|houston|nashville|st\.? louis|minneapolis|austin/i,"America/Chicago"],[/salt lake|denver|phoenix/i,"America/Denver"],[/san |los angeles|seattle|portland|las vegas/i,"America/Los_Angeles"]];
const SM_KS=["sessions","experience"];
const SM_IMG="<"+"img";   /* split so the browser's look-ahead never fetches the email logo while the page loads (the tour test counts it as a leak) */
const SM_NAMES={sessions:"General Sessions Survey", experience:"Summit Experience Survey"};
const SVM={ps:null, psAt:0, t:0, sent:null, sentAt:0, sentErr:"", busy:false, pubSig:"", pubAt:"", pubErr:"", k:"sessions", draft:{}, msg:{}};
const smCan=()=>!TOUR && typeof CANWRITE!=="undefined" && CANWRITE;
const smApprover=()=>SM_APPROVERS.includes(typeof myaEmail==="function"?myaEmail():"");
const smId=(sid,k)=>sid+"-"+k;
const smYmd=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const smAdd=(ymd,n)=>{ const d=new Date(ymd+"T12:00:00"); d.setDate(d.getDate()+n); return smYmd(d); };
/* the summit as the website agenda has it: name, city, and the General Sessions day */
function smSum(sid){
  const a=(typeof MYA!=="undefined" && MYA.agenda && MYA.agenda.summits && MYA.agenda.summits[sid])||{};
  let gs="";
  const g=a.gs && a.gs.date ? new Date(String(a.gs.date).replace(/^[A-Za-z]+,\s*/,"")) : null;
  if(g && !isNaN(g)) gs=smYmd(g);
  if(!gs && a.dates){ const m=String(a.dates).match(/([A-Za-z]+)\s+(\d{1,2})\D.*?(\d{4})/); if(m){ const d=new Date(m[1]+" "+m[2]+", "+m[3]); if(!isNaN(d)){ d.setDate(d.getDate()+1); gs=smYmd(d); } } }
  const tz=(SM_CITY.find(([re])=>re.test(a.city||""))||[0,"America/New_York"])[1];
  return {id:sid, name:a.name||(typeof mymSummit==="function"?mymSummit(sid):sid), city:a.city||"", gs, tz};
}
function smDef(sid,k){
  const s=smSum(sid), base=s.gs||smYmd(new Date());
  if(k==="sessions") return {sendDate:base, sendTime:"18:00", tz:s.tz, due:smAdd(base,2),
    subject:"Your “Top 3” From Today’s General Sessions",
    intro:"Thank you for joining us for today’s General Sessions at the {summit}.\n\nMISMO is “for the industry, by the industry,” so we’d love to know which sessions you found most valuable and what you’d like to see next time. It’s four quick questions.\n\nPlease share your thoughts by {due}.",
    button:"Rate the General Sessions", alertTitle:"Rate Today’s General Sessions", alertBody:"Pick your “Top 3” from today’s General Sessions. Four quick questions; please answer by {due}."};
  return {sendDate:smAdd(base,1), sendTime:"18:00", tz:s.tz, due:smAdd(base,8),
    subject:"How Was the {summit}?",
    intro:"Thank you for being part of the {summit}, whether you joined us in person or virtually.\n\nThe MISMO Summits are meant to serve you and your needs, and your answers shape the next one. The survey takes about five minutes, and you can enter a drawing for a $50 gift card.\n\nPlease complete it by {due}.",
    button:"Share Your Summit Experience", alertTitle:"How Was the Summit?", alertBody:"Tell us about your summit experience. About five minutes, with a drawing for a $50 gift card. Please answer by {due}."};
}
const SM_FIELDS=["sendDate","sendTime","tz","due","subject","intro","button","alertTitle","alertBody"];
function smSaved(sid,k){ return (S.surveymail||{})[smId(sid,k)]||null; }
function smDoc(sid,k){ const d=smDef(sid,k), s=smSaved(sid,k)||{}; SM_FIELDS.forEach(f=>{ if(s[f]!=null && s[f]!=="") d[f]=s[f]; }); return d; }
const smTzAbbr=tz=>(SM_TZS.find(t=>t[0]===tz)||[0,"ET"])[1];
/* a wall-clock time in a time zone, as UTC */
function smUtc(date, time, tz){
  const [y,mo,d]=String(date).split("-").map(Number), [h,mi]=String(time||"00:00").split(":").map(Number);
  if(!y||!mo||!d) return null;
  let t=Date.UTC(y,mo-1,d,h||0,mi||0);
  for(let i=0;i<2;i++){
    const p=Object.fromEntries(new Intl.DateTimeFormat("en-US",{timeZone:tz,hourCycle:"h23",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit"}).formatToParts(new Date(t)).map(x=>[x.type,x.value]));
    const seen=Date.UTC(+p.year,+p.month-1,+p.day,+p.hour%24,+p.minute);
    t+=Date.UTC(y,mo-1,d,h||0,mi||0)-seen;
  }
  return new Date(t).toISOString();
}
const smDay=ymd=>{ const d=new Date(String(ymd)+"T12:00:00"); return isNaN(d)?"":d.toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric"}); };
const smClock=t=>{ const [h,m]=String(t||"").split(":").map(Number); return isNaN(h)?"":(h%12||12)+":"+String(m||0).padStart(2,"0")+" "+(h<12?"AM":"PM"); };
const smWhenLocal=v=>smDay(v.sendDate)+" at "+smClock(v.sendTime)+" "+smTzAbbr(v.tz);
const smFill=(t,ctx)=>String(t||"").replace(/\{summit\}/g,ctx.name).replace(/\{due\}/g,ctx.due);
const smLink=(sid,k)=>SM_LINK+"?summit="+encodeURIComponent(sid)+"&survey="+k+"&via=email";
/* the email, in MISMO's standard email shell (GitMISMO.github.io assets/email-shell.html), signed by Kelly */
function smEmail(sid,k,v){
  const s=smSum(sid), ctx={name:s.name, due:smDay(v.due)}, link=smLink(sid,k);
  const e=x=>esc(x), F="font-family:Arial,Helvetica,sans-serif;";
  const paras=smFill(v.intro,ctx).split(/\n\s*\n/).map(p=>p.trim()).filter(Boolean);
  const intro=paras.map(p=>'<p style="margin:0 0 14px">'+e(p).replace(/\n/g,"<br>")+'</p>').join("");
  const sign='<p style="margin:0">'+e(SM_FROM.name)+'<br><span style="color:#456179;font-size:13px">'+e(SM_FROM.title)+'</span></p>';
  const subject=smFill(v.subject,ctx);
  const html='<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+e(subject)+'</title></head>'+
    '<body style="margin:0;padding:0;background:#f1f6fa"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f1f6fa"><tbody><tr><td align="center" style="padding:24px 12px">'+
    '<table role="presentation" width="640" cellpadding="0" cellspacing="0" style="width:100%;max-width:640px;background:#ffffff;border:1px solid #d5e2ed;border-radius:8px"><tbody>'+
    '<tr><td style="background:#0d314c;padding:16px 32px;border-radius:7px 7px 0 0"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tbody><tr>'+
      '<td valign="middle"><table role="presentation" cellpadding="0" cellspacing="0"><tbody><tr><td style="background:#ffffff;border-radius:5px;padding:8px 12px">'+SM_IMG+' width="132" height="20" alt="MISMO" style="display:block;border:0;outline:none;width:132px;height:auto" src="https://resources.mismo.org/member-360/mismo-logo-email.png"></td></tr></tbody></table></td>'+
      '<td valign="middle" align="right" style="'+F+'font-size:13px;font-weight:600;color:#a9d8f3;white-space:nowrap">'+e(s.name)+'</td></tr></tbody></table></td></tr>'+
    '<tr><td style="height:3px;line-height:3px;font-size:0;background:#74bfeb">&nbsp;</td></tr>'+
    '<tr><td style="padding:24px 32px 4px;'+F+'"><div style="font-size:22px;line-height:1.25;font-weight:700;color:#0d314c">'+e(subject)+'</div>'+
      '<div style="font-size:13px;color:#6c899f;margin-top:4px">Please answer by '+e(ctx.due)+'</div></td></tr>'+
    '<tr><td style="padding:12px 32px 4px;'+F+'font-size:15px;line-height:1.6;color:#0d314c">'+intro+'</td></tr>'+
    '<tr><td style="padding:12px 32px 22px"><table role="presentation" cellpadding="0" cellspacing="0"><tbody><tr><td align="center" bgcolor="#0d314c" style="background:#0d314c;border-radius:6px;padding:12px 20px;mso-padding-alt:12px 20px">'+
      '<a href="'+e(link)+'" style="display:inline-block;'+F+'font-size:14px;line-height:18px;font-weight:700;color:#ffffff;text-decoration:none;white-space:nowrap;min-width:max-content">'+e(v.button)+'&nbsp;&rarr;</a></td></tr></tbody></table></td></tr>'+
    '<tr><td style="padding:0 32px 26px;'+F+'font-size:15px;line-height:1.6;color:#0d314c">'+sign+'</td></tr>'+
    '<tr><td style="background:#0d314c;padding:14px 32px;border-radius:0 0 7px 7px;'+F+'font-size:12px;line-height:1.5;color:#a9d8f3">You’re getting this because you registered for the '+e(s.name)+'. Your answers don’t name you.<br>MISMO · 1919 M Street NW, 5th Floor · Washington, DC 20036 · <a href="https://www.mismo.org" style="color:#a9d8f3">mismo.org</a></td></tr>'+
    '</tbody></table></td></tr></tbody></table></body></html>';
  const text=subject+"\n\n"+paras.join("\n\n")+"\n\n"+v.button+": "+link+"\n\n"+SM_FROM.name+"\n"+SM_FROM.title;
  return {subject, html, text, link, dueText:ctx.due};
}
/* what an approval covers: everything that goes out, and when */
function smSigOf(sid,k,v){
  const m=smEmail(sid,k,v), s=JSON.stringify([m.subject,m.html,m.link,smUtc(v.sendDate,v.sendTime,v.tz),v.due,smFill(v.alertTitle,{name:"",due:m.dueText}),smFill(v.alertBody,{name:"",due:m.dueText})]);
  let h=5381; for(let i=0;i<s.length;i++) h=((h<<5)+h+s.charCodeAt(i))|0;
  return (h>>>0).toString(36)+"-"+s.length.toString(36);
}
function smState(sid,k){
  const v=smDoc(sid,k), rec=smSaved(sid,k), sig=smSigOf(sid,k,v), at=smUtc(v.sendDate,v.sendTime,v.tz);
  const out=(((SVM.sent||{}).summits||{})[sid]||{})[k]||{};
  const sent=out.sent && out.sent.at ? out.sent : null;
  const approved=!!(rec && rec.approvedSig && rec.approvedSig===sig);
  const changed=!!(rec && rec.approvedSig && rec.approvedSig!==sig);
  return {v, rec, sig, at, sent, approved, changed, past:!!at && Date.parse(at)<=Date.now(), failed:out.failed||"", tests:Array.isArray(out.tests)?out.tests:[]};
}
function smFeedEntry(sid,k){
  const st=smState(sid,k), m=smEmail(sid,k,st.v), ctx={name:smSum(sid).name, due:m.dueText};
  return {survey:k, sendAt:st.at, sendLocal:smWhenLocal(st.v), due:st.v.due, dueText:m.dueText, subject:m.subject, html:m.html, text:m.text, link:m.link,
    from:{name:SM_FROM.name, email:SM_FROM.email}, alert:{title:smFill(st.v.alertTitle,ctx).slice(0,80), body:smFill(st.v.alertBody,ctx).slice(0,300), page:"survey-"+k},
    approved:st.approved, approvedBy:st.approved?st.rec.approvedBy:"", approvedAt:st.approved?st.rec.approvedAt:"", sig:st.sig,
    test:st.rec && st.rec.test && st.rec.test.id ? {id:st.rec.test.id, at:st.rec.test.at, to:st.rec.test.to} : null};
}
function smFeed(){
  const sids=[...new Set(Object.values(S.surveymail||{}).filter(x=>x && x.summit).map(x=>x.summit))].sort(), summits={};
  sids.forEach(sid=>{ const s=smSum(sid); summits[sid]={name:s.name, city:s.city}; SM_KS.forEach(k=>{ if(smSaved(sid,k)) summits[sid][k]=smFeedEntry(sid,k); }); });
  return {summits};
}
async function smPublish(){
  if(!window.__hqFile || TOUR || !smCan() || typeof LOADED==="undefined" || !LOADED.has("surveymail")) return;
  const f=smFeed(), sig=JSON.stringify(f); if(sig===SVM.pubSig) return;
  try{ const cur=await window.__hqFile.get("feed-survey-mail");
    if(cur.data && JSON.stringify({summits:cur.data.summits||{}})===sig){ SVM.pubSig=sig; return; }
    await window.__hqFile.put("feed-survey-mail", JSON.stringify(Object.assign({updated:new Date().toISOString()}, f)), cur.sha);
    SVM.pubSig=sig; SVM.pubAt=new Date().toISOString(); SVM.pubErr=""; }
  catch(e){ SVM.pubErr=(e&&e.message)||"couldn't update the feed"; }
}
async function smLoadSent(force){
  if(!window.__hqFile || TOUR || SVM.busy) return;
  if(!force && SVM.sentAt && Date.now()-SVM.sentAt<5*60000) return;
  SVM.busy=true;
  try{ const f=(await window.__hqFile.get("feed-survey-mail-sent")).data; SVM.sent=f||{updatedAt:"", summits:{}}; SVM.sentErr=""; }
  catch(e){ SVM.sentErr=(e&&e.message)||"couldn't read what was sent"; }
  SVM.sentAt=Date.now(); SVM.busy=false;
  if(typeof MYM!=="undefined" && MYM.sub==="survey" && SVY.view==="mail" && typeof renderMyMISMO==="function" && !smDirty()) renderMyMISMO();
}
/* CN-470 (Dec 11, 2026): once MBA Relay Request 17 is live, MyMISMO sends each approved alert by itself at sendAt (relay request 32) and records it in push/survey-sent. Read only, with the person's own sign-in; 404 until then. Never sends. */
async function smLoadPush(force){
  if(TOUR || typeof mymTok!=="function" || !mymTok() || typeof MYA_RELAY==="undefined") return;
  if(!force && SVM.psAt && Date.now()-SVM.psAt<5*60000) return;
  SVM.psAt=Date.now();
  try{ const r=await fetch(MYA_RELAY+"survey-sent",{cache:"no-store",headers:{Authorization:"Bearer "+mymTok()}}); SVM.ps=r.status===200?await r.json():null; }catch(e){ SVM.ps=null; }
  if(SVM.ps && typeof MYM!=="undefined" && MYM.sub==="survey" && SVY.view==="mail" && typeof renderMyMISMO==="function" && !smDirty()) renderMyMISMO();
}
function smPushSent(sid,k){
  const j=SVM.ps; if(!j) return null;
  const a=((j.summits||j)[sid]||{})[k]; if(!a || typeof a!=="object") return null;
  const at=a.at||a.sentAt||"", n=a.count!=null?a.count:(a.sent!=null?a.sent:(a.phones!=null?a.phones:null));
  return at?{at, n}:null;
}
const smDirty=()=>Object.keys(SVM.draft).length>0;
const smWhen=iso=>{ const d=new Date(iso); return isNaN(d)?"":d.toLocaleString("en-US",{weekday:"short",month:"short",day:"numeric",hour:"numeric",minute:"2-digit",timeZoneName:"short"}); };
function smStatusHtml(sid,k,st){
  const ps=smPushSent(sid,k), psTxt=ps?' <b>The phone alert went out</b> '+esc(smWhen(ps.at))+(ps.n!=null?' to '+(+ps.n).toLocaleString()+' phones':'')+'.':'';
  const n=(((SVM.sent||{}).summits||{})[sid]||{}).recipients, who=n?n.toLocaleString()+" people registered":"everyone registered";
  if(st.sent) return '<p class="sm-st good" role="status"><b>Sent</b> '+esc(smWhen(st.sent.at))+' to '+(+st.sent.count||0).toLocaleString()+' people.'+psTxt+(st.sent.sig&&st.sent.sig!==st.sig?' The wording here has changed since.':'')+'</p>';
  if(st.failed) return '<p class="sm-st bad" role="status"><b>Not sent:</b> '+esc(st.failed)+'</p>';
  if(st.approved) return '<p class="sm-st good" role="status"><b>Approved</b> by '+esc(st.rec.approvedBy||"")+'. Goes out by itself '+esc(smWhenLocal(st.v))+', as '+esc(SM_FROM.name)+', to '+esc(who)+', and to MyMISMO phones.'+psTxt+' <span class="sm-note">The phone alert goes to phones by itself at its time once MBA Relay Request 17 is live; nobody presses Send to Phones for it. Until then, the team presses Send to Phones in Summit Alerts at that time.</span>'+(st.past?' The time has passed: MISMO Media sends it on its next check.':'')+'</p>';
  if(st.changed) return '<p class="sm-st warn" role="status"><b>Changed since it was approved.</b> It won’t go out until it’s approved again.</p>';
  return '<p class="sm-st" role="status"><b>Not approved yet.</b> Nothing goes out until '+(smApprover()?'you approve it':'Jonna approves it')+'. Then it goes '+esc(smWhenLocal(st.v))+' to '+esc(who)+'.</p>';
}
function smHtml(sid){
  if(!window.__hqFile) return '<div class="card"><div class="empty">Survey emails need the live MISMO Media.</div></div>';
  smLoadSent(false); smLoadPush(false);
  const k=SVM.k, st=smState(sid,k), d=SVM.draft[smId(sid,k)]||{}, v=Object.assign({}, st.v, d);
  const edit=smCan() && !st.sent, dis=edit?'':' disabled', m=smEmail(sid,k,v), ctx={name:smSum(sid).name, due:m.dueText};
  const f=(id,label,html,hint)=>'<div class="field"><label for="sm-'+id+'">'+label+'</label>'+html+(hint?'<div class="hint">'+hint+'</div>':'')+'</div>';
  const inp=(id,type,val,max)=>'<input id="sm-'+id+'" data-sm="'+id+'" type="'+type+'"'+(max?' maxlength="'+max+'"':'')+' value="'+esc(val)+'"'+dis+'>';
  const tests=st.tests.slice(-3).reverse().map(t=>'<li>'+esc(smWhen(t.at))+' to '+esc(t.to)+(t.ok===false?' (didn’t send)':'')+'</li>').join("");
  const tAsk=st.rec && st.rec.test && st.rec.test.id && !st.tests.some(t=>t.id===st.rec.test.id) ? '<p class="mym-foot">Test asked for '+esc(smWhen(st.rec.test.at))+'; MISMO Media sends it on its next check.</p>' : '';
  return '<div class="svy-views" role="group" aria-label="Which survey">'+SM_KS.map(x=>'<button type="button" class="btn sm" data-sm-k="'+x+'" aria-pressed="'+(k===x)+'">'+esc(SM_NAMES[x])+'</button>').join("")+'</div>'+
    '<div class="card"><div class="ch"><h2>'+esc(SM_NAMES[k])+': Email and Alert</h2><span class="note">sent by MISMO Media as '+esc(SM_FROM.name)+' · alert by MyMISMO</span></div><div class="cb">'+
      smStatusHtml(sid,k,st)+
      (SVM.msg[k]?'<p class="sm-msg" role="status">'+esc(SVM.msg[k])+'</p>':'')+
      '<div class="sm-grid"><div class="sm-form fgrid">'+
        f("sendDate","Send Date",inp("sendDate","date",v.sendDate))+
        f("sendTime","Time",inp("sendTime","time",v.sendTime))+
        f("tz","Time Zone",'<select id="sm-tz" data-sm="tz"'+dis+'>'+SM_TZS.map(t=>'<option value="'+t[0]+'"'+(t[0]===v.tz?' selected':'')+'>'+t[1]+'</option>').join("")+'</select>')+
        f("due","Answer By",inp("due","date",v.due))+
        '<div class="field wide">'+'<label for="sm-subject">Subject</label>'+inp("subject","text",v.subject,120)+'</div>'+
        '<div class="field wide"><label for="sm-intro">Message</label><textarea id="sm-intro" data-sm="intro" rows="8" maxlength="2000"'+dis+'>'+esc(v.intro)+'</textarea><div class="hint">A blank line starts a new paragraph. {summit} and {due} fill in the summit’s name and the answer-by date. Kelly’s name and title sign it.</div></div>'+
        '<div class="field wide"><label for="sm-button">Button Text</label>'+inp("button","text",v.button,40)+'</div>'+
        '<div class="field wide"><label for="sm-alertTitle">Phone Alert Title</label>'+inp("alertTitle","text",v.alertTitle,80)+'</div>'+
        '<div class="field wide"><label for="sm-alertBody">Phone Alert Message</label><textarea id="sm-alertBody" data-sm="alertBody" rows="3" maxlength="300"'+dis+'>'+esc(v.alertBody)+'</textarea></div>'+
      '</div><div class="sm-prev"><div class="flabel">Email Preview</div><iframe class="sm-frame" title="Email preview" sandbox="" srcdoc="'+esc(m.html)+'"></iframe>'+
        '<div class="flabel" style="margin-top:12px">Phone Alert Preview</div><div class="sm-push"><b>'+esc(smFill(v.alertTitle,ctx))+'</b><span>'+esc(smFill(v.alertBody,ctx))+'</span></div>'+
        '<p class="mym-foot">The button opens <a href="'+esc(m.link)+'" target="_blank" rel="noopener">MyMISMO’s web survey page</a>; in the app, the alert opens the survey itself.</p></div></div>'+
      (smCan()?'<div class="mym-btns">'+
        (edit?'<button class="btn sm" type="button" id="sm-save"'+(smDirty()?'':' disabled')+'>Save Changes</button>':'')+
        '<button class="btn sm" type="button" id="sm-test"'+(smDirty()?' disabled':'')+'>Send Me a Test</button>'+
        (smApprover() && edit && !st.approved?'<button class="btn pri sm" type="button" id="sm-ok"'+(smDirty()||st.past?' disabled':'')+'>Approve and Schedule…</button>':'')+
        (smApprover() && st.approved && !st.sent?'<button class="btn sm" type="button" id="sm-unok">Take Back Approval</button>':'')+
      '</div>':'')+
      tAsk+(tests?'<p class="mym-foot">Tests sent:</p><ul class="sm-tests">'+tests+'</ul>':'')+
      '<p class="mym-foot">MISMO Media sends the email once, to everyone registered for this summit (in person and virtual, speakers included; the MISMO Team card left out; one email per person). '+(SVM.sentErr?'<span style="color:var(--bad)">What was sent couldn’t be read: '+esc(SVM.sentErr)+'.</span>':'')+'</p>'+
    '</div></div>';
}
async function smSave(sid,k,extra){
  const id=smId(sid,k), cur=smSaved(sid,k)||{}, v=Object.assign(smDoc(sid,k), SVM.draft[id]||{});
  const rec=Object.assign({}, cur, {summit:sid, survey:k}, Object.fromEntries(SM_FIELDS.map(f=>[f,v[f]])), extra||{}, {editedBy:myaEmail(), editedAt:new Date().toISOString()});
  if(await put("surveymail", id, rec)===false) return false;
  delete SVM.draft[id];
  await smPublish();
  return true;
}
function smWire(el, sid){
  $$("[data-sm-k]",el).forEach(b=>b.onclick=()=>{ if(smDirty() && !window.confirm("Leave without saving your changes to this email?")) return; SVM.draft={}; SVM.k=b.dataset.smK; renderMyMISMO(); });
  const k=SVM.k, id=smId(sid,k);
  $$("[data-sm]",el).forEach(i=>{ const ev=i.tagName==="SELECT"||i.type==="date"||i.type==="time"?"change":"input";
    i.addEventListener(ev,()=>{ SVM.draft[id]=Object.assign(SVM.draft[id]||{}, {[i.dataset.sm]:i.value}); SVM.msg[k]="";
      clearTimeout(SVM.t); SVM.t=setTimeout(()=>{ const a=document.activeElement, fid=a&&a.id&&/^sm-/.test(a.id)?a.id:"", pos=fid&&a.selectionStart!=null?[a.selectionStart,a.selectionEnd]:null;
        renderMyMISMO(); const n=fid&&document.getElementById(fid); if(n){ n.focus(); if(pos && n.setSelectionRange) try{ n.setSelectionRange(pos[0],pos[1]); }catch(e){} } }, ev==="change"?0:450); }); });
  const sv=$("#sm-save",el); if(sv) sv.onclick=async()=>{ sv.disabled=true; const ok=await smSave(sid,k); SVM.msg[k]=ok?"Saved.":"Couldn’t save. Nothing changed."; renderMyMISMO(); };
  const ts=$("#sm-test",el); if(ts) ts.onclick=async()=>{ const me=myaEmail();
    if(!/@(mismo|mba)\.org$/.test(me)){ SVM.msg[k]="Tests go only to a MISMO or MBA address."; renderMyMISMO(); return; }
    ts.disabled=true; const ok=await smSave(sid,k,{test:{id:"t"+Date.now().toString(36), at:new Date().toISOString(), by:me, to:me}});
    SVM.msg[k]=ok?"Test asked for. MISMO Media sends it to "+me+" within a few minutes, exactly as it will go out.":"Couldn’t ask for the test."; renderMyMISMO(); };
  const ok=$("#sm-ok",el); if(ok) ok.onclick=async()=>{ const st=smState(sid,k);
    if(!window.confirm("Approve the "+SM_NAMES[k]+" email and phone alert?\n\nIt goes out by itself "+smWhenLocal(st.v)+", as "+SM_FROM.name+", to everyone registered for the "+smSum(sid).name+", and to MyMISMO phones at the same time.\n\nChanging anything afterward takes the approval back.")) return;
    ok.disabled=true; const done=await smSave(sid,k,{approvedSig:st.sig, approvedBy:myaEmail(), approvedAt:new Date().toISOString()});
    SVM.msg[k]=done?"Approved. It goes out "+smWhenLocal(st.v)+".":"Couldn’t save the approval. Nothing is scheduled."; renderMyMISMO(); };
  const un=$("#sm-unok",el); if(un) un.onclick=async()=>{ un.disabled=true; const done=await smSave(sid,k,{approvedSig:"", approvedBy:"", approvedAt:""}); SVM.msg[k]=done?"Approval taken back. Nothing will go out.":"Couldn’t take the approval back."; renderMyMISMO(); };
}
function hhSurveyMail(){
  if(TOUR || typeof LOADED==="undefined" || !LOADED.has("surveymail") || !Object.keys(S.surveymail||{}).length) return null;
  if(SVM.pubErr) return hhRow("surveymail","Survey Emails and Alerts","bad","Couldn't update what Summit HQ and MyMISMO read (feed-survey-mail): "+SVM.pubErr+". It tries again on the next change.");
  if(SVM.sentErr) return hhRow("surveymail","Survey Emails and Alerts","warn","Couldn't read what the Survey emails job sent (feed-survey-mail-sent): "+SVM.sentErr+".");
  const all=[]; Object.values(S.surveymail).forEach(r=>{ if(r && r.summit && r.survey) all.push(smState(r.summit, r.survey)); });
  const late=all.filter(s=>s.approved && !s.sent && s.at && Date.now()-Date.parse(s.at)>30*60000);
  if(late.length) return hhRow("surveymail","Survey Emails and Alerts","bad",late.length+" approved survey email"+(late.length===1?" is":"s are")+" more than 30 minutes past its send time and the Survey emails job hasn't reported it sent.");
  return hhRow("surveymail","Survey Emails and Alerts","ok",all.filter(s=>s.approved&&!s.sent).length+" approved and waiting, "+all.filter(s=>s.sent).length+" sent. The Survey emails job last reported "+(SVM.sent&&SVM.sent.updatedAt?smWhen(SVM.sent.updatedAt):"nothing yet")+".");
}
(function smCss(){ const st=document.createElement("style");
  st.textContent='.sm-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:20px;align-items:start}.sm-form{grid-template-columns:repeat(2,minmax(0,1fr))}.sm-form .wide{grid-column:1/-1}'+
    '.sm-frame{width:100%;height:520px;border:1px solid var(--border);border-radius:6px;background:#f1f6fa}.sm-push{border:1px solid var(--border);border-radius:10px;padding:10px 12px;background:var(--surface-2);display:grid;gap:2px;font-size:13px}.sm-push span{color:var(--ink-2)}'+
    '.sm-st{margin:0 0 12px;padding:9px 12px;border-radius:6px;background:var(--surface-3);font-size:13.5px}.sm-st.good{border-left:3px solid var(--good)}.sm-st.bad{border-left:3px solid var(--bad)}.sm-st.warn{border-left:3px solid var(--warn)}.sm-msg{margin:0 0 10px;font-size:13px;color:var(--ink-2)}.sm-tests{margin:4px 0 0 18px;font-size:12.5px;color:var(--ink-2)}'+
    '@media (max-width:900px){.sm-grid{grid-template-columns:1fr}.sm-form{grid-template-columns:repeat(2,minmax(0,1fr))}}';
  document.head.appendChild(st); })();
