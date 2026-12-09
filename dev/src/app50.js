/* ================= Education › Webinars (CN-399, Dec 8, 2026, from Perry; in Channels until Jonna moved it to Education, Dec 8; mock-up designs/webinar-signup-mockup.html step 6) =================
   MISMO-hosted webinars and who signed up for them. Staff add a webinar once, in the collection `webinars`
   (marketing-hq-data data/webinars.json, id = the webinar's slug, which names its calendar file and is what the
   website's sign-up pop-up sends): {title, date (YYYY-MM-DD), start, end (HH:MM, 24-hour, Eastern), description,
   zoomAccount, meetingId, joinUrl, postedOn, host "MISMO", seq (raised when the time changes, so calendars update),
   archived, slug}. slug (CN-402, Dec 8, 2026, from Perry) is the short name in the webinar's shareable sign-up link,
   https://www.mismo.org/events/education#signup-<slug>, which the Website opens with that webinar's sign-up (CN-401);
   it is published with the rest of the record in webinars.json (slug, signupUrl). A record without one uses its id
   without a leading "mismo-".
   Sign-ups come from the website's pop-up (CN-400): form "webinar-signup" {webinar, email, page, website (honeypot)}
   to the Subscribe form's flow; marketing-hq-data .github/add-webinar.mjs files one row per person per webinar in the
   collection `webinarsignups` (data/webinarsignups.json, written only by the workflows; read only here), and its
   Webinar emails workflow sends the email (details, Join the Webinar, Add to Your Calendar, the invitation attached)
   and sets mailSentAt, mailTimes, invite, or mailError. Coming Up also lists the MBA.org webinars from the website's
   /webinars/webinars.json (read only; they register on MBA.org). Each MISMO webinar's public calendar file is
   published by this repository's Webinar calendars workflow at WB_ICS<id>.ics, with webinars.json beside it.
   Staff edit; a view-only person sees the same page and saves nothing (put() refuses). Nothing is sent from here. */
const WB_FEED="/webinars/webinars.json", WB_ICS="https://resources.mismo.org/media/webinars/", WB_PER=25;
const WB={mba:null, mbaAt:0, mbaErr:"", open:"", page:0, q:"", busy:false};
const WB_TIMES=(()=>{ const o=[]; for(let h=7;h<=19;h++) for(const m of [0,15,30,45]){ const v=String(h).padStart(2,"0")+":"+String(m).padStart(2,"0"); o.push([v,(h%12||12)+":"+String(m).padStart(2,"0")+" "+(h<12?"AM":"PM")]); } return o; })();
const wbCanEdit=()=>typeof CANWRITE==="undefined" || CANWRITE;
const wbClock=t=>{ const [h,m]=String(t||"").split(":").map(Number); return isNaN(h)?"":(h%12||12)+":"+String(m||0).padStart(2,"0")+" "+(h<12?"AM":"PM"); };
const wbTime=w=>{ const a=wbClock(w.start), b=wbClock(w.end); if(!a) return ""; return b ? (a.slice(-2)===b.slice(-2)?a.slice(0,-3):a)+"–"+b+" ET" : a+" ET"; };
const wbShort=d=>{ const x=P(String(d||"").slice(0,10)); return x?MON[x.getMonth()].slice(0,3)+" "+x.getDate():"—"; };
const wbStamp=ts=>{ const d=new Date(ts); return isNaN(d)?"—":MON[d.getMonth()].slice(0,3)+" "+d.getDate()+", "+d.toLocaleTimeString("en-US",{hour:"numeric",minute:"2-digit",timeZone:"America/New_York"}); };
const wbSlug=t=>String(t||"").toLowerCase().replace(/[’']/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,60).replace(/-+$/,"");
const WB_SIGNUP="https://www.mismo.org/events/education#signup-";
const wbOkSlug=s=>/^[a-z0-9][a-z0-9-]{1,59}$/.test(String(s||""));
const wbSu=w=>wbOkSlug(w&&w.slug)?w.slug:String((w&&w.id)||"").replace(/^mismo-/,"");
const wbSuUrl=w=>WB_SIGNUP+wbSu(w);
const wbOkId=id=>/^[a-z0-9][a-z0-9-]{1,79}$/.test(String(id||""));
const wbAll=()=>vals("webinars").filter(w=>w && w.title && !w._deletedAt).sort((a,b)=>(a.date+a.start).localeCompare(b.date+b.start));
const wbMine=()=>wbAll().filter(w=>!w.archived);
const wbIcs=id=>WB_ICS+encodeURIComponent(id)+".ics";
function wbSignups(id){ return vals("webinarsignups").filter(s=>s && s.webinar===id && !s._deletedAt).sort((a,b)=>String(b.at).localeCompare(String(a.at))); }
function wbNext(){ const t=T(); return wbMine().find(w=>w.date>=t) || null; }
/* the email row: Sent (and when), Waiting, or Not Sent with the reason */
function wbMail(s){
  if(s.mailDue && !s.mailError) return {k:"wait", t:"Waiting", c:"review"};
  if(s.mailDue && s.mailError) return {k:"retry", t:"Trying Again", c:"review", why:s.mailError};
  if(s.mailSentAt) return {k:"sent", t:"Sent "+wbStamp(s.mailSentAt)+((s.mailTimes||1)>1?" ("+s.mailTimes+" times)":""), c:"ok"};
  if(s.mailError) return {k:"no", t:"Not Sent", c:"bad", why:s.mailError};
  return {k:"wait", t:"Waiting", c:"review"};
}
/* MBA.org webinars, read only, from the website's list (every 15 minutes while the page is open) */
async function wbLoadMba(force){
  if(TOUR || WB.busy || (!force && WB.mbaAt && Date.now()-WB.mbaAt<15*60e3)) return;
  WB.busy=true;
  try{ const r=await fetch(WB_FEED+"?t="+Date.now(),{cache:"no-store"}); if(!r.ok) throw new Error("answered "+r.status); const j=await r.json(); WB.mba=Array.isArray(j.mismo)?j.mismo:[]; WB.mbaErr=""; }
  catch(e){ WB.mbaErr=String(e.message||e); if(!WB.mba) WB.mba=[]; }
  WB.mbaAt=Date.now(); WB.busy=false; if(TAB==="webinars") renderWebinars();
}
function wbComing(){
  const t=T(), out=wbMine().filter(w=>w.date>=t).map(w=>({mine:true, w, date:w.date, sort:w.date+" "+w.start}));
  (WB.mba||[]).filter(m=>m && m.date>=t).forEach(m=>out.push({mine:false, m, date:m.date, sort:m.date+" "+(m.start||"")}));
  return out.sort((a,b)=>a.sort.localeCompare(b.sort));
}
function wbWaitingCount(){ return vals("webinarsignups").filter(s=>s && !s._deletedAt && s.mailDue).length; }

function renderWebinars(){
  const el=$("#page-webinars"); if(!el) return;
  if(!WB.mbaAt) wbLoadMba();
  const ed=wbCanEdit(), mine=wbMine(), t=T(), coming=wbComing(), next=wbNext();
  if(!WB.open || !(S.webinars||{})[WB.open]) WB.open=next ? next.id : (mine.slice(-1)[0]||{}).id || "";
  const cur=WB.open ? Object.assign({id:WB.open}, S.webinars[WB.open]) : null;
  const nextSu=next?wbSignups(next.id):[], nextSent=nextSu.filter(s=>s.invite||s.mailSentAt).length, waiting=wbWaitingCount();
  const row=x=>x.mine
    ? '<tr class="click'+(x.w.id===WB.open?" on":"")+'" data-wbo="'+esc(x.w.id)+'"><td>'+esc(wbShort(x.date))+'</td><td><b>'+esc(x.w.title)+'</b><span class="t2">'+esc(wbTime(x.w))+'</span></td><td><span class="chip ok">MISMO</span></td><td>'+esc((x.w.zoomAccount||"").replace(/\s*\(.*\)$/,"")||"—")+'</td><td class="r">'+wbSignups(x.w.id).length+'</td></tr>'
    : '<tr><td>'+esc(wbShort(x.date))+'</td><td><b>'+esc(x.m.title||x.m.fullTitle||"")+'</b><span class="t2">'+esc([x.m.start,x.m.end].filter(Boolean).join("–"))+(x.m.start?" ET":"")+'</span></td><td><span class="chip">MBA.org</span></td><td>MBA</td><td class="r">'+(x.m.url?'<a href="'+esc(x.m.url)+'" target="_blank" rel="noopener">On MBA.org&nbsp;↗</a>':'On MBA.org')+'</td></tr>';
  let detail="";
  if(cur){
    const su=wbSignups(cur.id), q=WB.q.trim().toLowerCase(), list=su.filter(s=>!q||String(s.email).includes(q));
    const pages=Math.max(1,Math.ceil(list.length/WB_PER)); WB.page=Math.min(WB.page,pages-1); const shown=list.slice(WB.page*WB_PER,(WB.page+1)*WB_PER);
    const past=cur.date<t;
    detail='<div class="card" id="wb-detail"><div class="ch"><h2>'+esc(cur.title)+'</h2><span class="cnt">'+su.length+'</span>'+(past?'<span class="chip">Past</span>':'')+(cur.archived?'<span class="chip">Archived</span>':'')+'<div class="r">'+
        '<button class="btn sm pri" type="button" id="wb-sucopy"'+(cur.archived?" disabled":"")+'>Copy Sign-Up Link</button>'+
        '<button class="btn sm" type="button" id="wb-copy"'+(cur.joinUrl?"":" disabled")+'>Copy Join Link</button>'+
        '<button class="btn sm" type="button" id="wb-mail"'+(su.length?"":" disabled")+'>Email Everyone</button>'+
        '<button class="btn sm" type="button" id="wb-xlsx"'+(su.length?"":" disabled")+'>Download Excel</button>'+
        '<button class="btn sm" type="button" id="wb-edit">'+(ed?"Edit":"Details")+'</button></div></div>'+
      /* the details sit in the card's padding, not against its edge (Jonna, Dec 8, 2026) */
      '<div class="cb"><dl class="kv" style="overflow-wrap:anywhere"><dt>When</dt><dd>'+esc(lbDay(cur.date)+", "+wbTime(cur))+'</dd>'+
      '<dt>Zoom</dt><dd>'+esc([cur.zoomAccount,cur.meetingId].filter(Boolean).join(" · ")||"—")+'</dd>'+
      '<dt>Posted On</dt><dd>'+esc(cur.postedOn||"—")+'</dd>'+
      '<dt>Sign-Up Link</dt><dd>'+esc(wbSuUrl(cur).replace("https://",""))+' <span class="t2">opens the Education page with this webinar\'s sign-up already open; use it in emails and posts</span></dd>'+
      '<dt>Calendar File</dt><dd><a href="'+esc(wbIcs(cur.id))+'" target="_blank" rel="noopener">'+esc(wbIcs(cur.id).replace("https://",""))+'</a></dd>'+
      '<dt>Sign-Up Id</dt><dd>'+esc(cur.id)+' <span class="t2">what the website\'s pop-up sends as <b>webinar</b></span></dd></dl></div>'+
      (su.length?'<div class="ch" style="border:0;padding-top:0"><span class="note">Email and Invitation: '+su.filter(s=>wbMail(s).k==="sent").length+' sent, '+su.filter(s=>["wait","retry"].includes(wbMail(s).k)).length+' waiting, '+su.filter(s=>wbMail(s).k==="no").length+' not sent</span><div class="r"><input type="search" class="plain" id="wb-q" placeholder="Search emails" value="'+esc(WB.q)+'" style="width:200px" autocomplete="off"></div></div>'+
        '<div class="tw" tabindex="0"><table class="t"><thead><tr><th>Email</th><th>Signed Up</th><th>Times</th><th>Email and Invitation</th></tr></thead><tbody>'+
        shown.map(s=>{ const m=wbMail(s); return '<tr><td>'+esc(s.email)+'</td><td>'+esc(wbStamp(s.at))+'</td><td>'+(s.times||1)+'</td><td><span class="chip '+m.c+'"'+(m.why?' title="'+esc(m.why)+'"':'')+'>'+esc(m.t)+'</span>'+(m.why?'<span class="t2">'+esc(m.why)+'</span>':'')+'</td></tr>'; }).join("")+'</tbody></table></div>'+
        (pages>1?'<div class="ch" style="border:0"><div class="r"><button class="btn sm" type="button" id="wb-prev"'+(WB.page?"":" disabled")+'>←&nbsp;Previous</button> <span class="note">Page '+(WB.page+1)+' of '+pages+'</span> <button class="btn sm" type="button" id="wb-next"'+(WB.page<pages-1?"":" disabled")+'>Next&nbsp;→</button></div></div>':'')
       :'<div class="empty">'+(LIVE&&!LOADED.has("webinarsignups")?"Loading…":"No sign-ups yet. They arrive from the website's sign-up pop-up.")+'</div>')+'</div>';
  }
  const pastList=wbAll().filter(w=>w.date<t || w.archived).reverse();
  el.innerHTML='<div class="phead"><div><div class="eyebrow">Education</div><h1>Webinars</h1><div class="sub">MISMO-hosted webinars: where each one is posted, its Zoom room, and everyone who signed up. MBA.org webinars still register on MBA.org and show here read-only.</div></div>'+
      '<div class="tools"><button class="btn pri" type="button" id="wb-add"'+(ed?"":" disabled")+'>+ Add a Webinar</button></div></div>'+
    '<div class="band"><div class="today">Webinars</div><div class="say">'+(next?'Next MISMO webinar: '+esc(next.title)+', '+esc(wbShort(next.date))+'.':'No MISMO-hosted webinar coming up.')+(waiting?' <span class="hot">'+waiting+' email'+(waiting>1?"s":"")+' waiting to go.</span>':'')+'</div>'+
      '<div class="tiles"><div class="tile"><div class="v">'+mine.filter(w=>w.date>=t).length+'</div><div class="k">MISMO-Hosted Coming Up</div><div class="s">'+(WB.mba?WB.mba.filter(m=>m.date>=t).length+" more on MBA.org":"")+'</div></div>'+
      '<div class="tile"><div class="v sky">'+nextSu.length+'</div><div class="k">Sign-Ups'+(next?" for "+esc(wbShort(next.date)):"")+'</div><div class="s">'+(next?esc(next.title).slice(0,40):"—")+'</div></div>'+
      '<div class="tile"><div class="v">'+nextSent+'</div><div class="k">Invitations Sent</div><div class="s">'+(next?"for the next webinar":"—")+'</div></div>'+
      '<div class="tile"><div class="v'+(waiting?" hot":"")+'">'+waiting+'</div><div class="k">Emails Waiting</div><div class="s">all webinars</div></div></div></div>'+
    '<div class="card"><div class="ch"><h2>Coming Up</h2><span class="cnt">'+coming.length+'</span>'+(WB.mbaErr?'<span class="note">MBA.org webinars couldn\'t be read just now.</span>':'')+'</div>'+
      (coming.length?'<div class="tw" tabindex="0"><table class="t"><thead><tr><th>Date</th><th>Webinar</th><th>Hosted</th><th>Zoom</th><th class="r">Sign-Ups</th></tr></thead><tbody>'+coming.map(row).join("")+'</tbody></table></div>'
        :'<div class="empty">'+(LIVE&&!LOADED.has("webinars")?"Loading…":"Nothing coming up. Add a webinar to start taking sign-ups.")+'</div>')+'</div>'+
    detail+
    (pastList.length?'<div class="card"><div class="ch"><h2>Past and Archived</h2><span class="cnt">'+pastList.length+'</span></div><div class="tw" tabindex="0"><table class="t"><thead><tr><th>Date</th><th>Webinar</th><th class="r">Sign-Ups</th></tr></thead><tbody>'+
      pastList.map(w=>'<tr class="click'+(w.id===WB.open?" on":"")+'" data-wbo="'+esc(w.id)+'"><td>'+esc(lbDay(w.date))+'</td><td><b>'+esc(w.title)+'</b>'+(w.archived?'<span class="t2">Archived</span>':'')+'</td><td class="r">'+wbSignups(w.id).length+'</td></tr>').join("")+'</tbody></table></div></div>':'')+
    '<p class="foot">People sign up from the website\'s pop-up with just their email; within minutes they get the details, a Join the Webinar button, Add to Your Calendar and a calendar invitation they can accept from the email. Signing up again sends the same email again. Nobody is added to MISMO Matters.</p>';
  $("#wb-add",el).onclick=()=>wbEdit(null);
  $$("[data-wbo]",el).forEach(r=>r.onclick=()=>{ WB.open=r.dataset.wbo; WB.page=0; WB.q=""; renderWebinars(); const d=$("#wb-detail"); if(d) d.scrollIntoView({block:"nearest"}); });
  if(cur){
    const su=wbSignups(cur.id);
    $("#wb-sucopy",el).onclick=()=>copyText(wbSuUrl(cur),"Sign-up link");
    $("#wb-copy",el).onclick=()=>copyText(cur.joinUrl,"Join link");
    $("#wb-mail",el).onclick=()=>wbEmailAll(cur, su);
    $("#wb-xlsx",el).onclick=()=>wbExcel(cur, su);
    $("#wb-edit",el).onclick=()=>wbEdit(cur.id);
    const pv=$("#wb-prev",el), nx=$("#wb-next",el); if(pv) pv.onclick=()=>{ WB.page--; renderWebinars(); }; if(nx) nx.onclick=()=>{ WB.page++; renderWebinars(); };
    const qi=$("#wb-q",el); if(qi) qi.oninput=()=>{ WB.q=qi.value; WB.page=0; clearTimeout(WB._t); WB._t=setTimeout(()=>{ renderWebinars(); const n=$("#wb-q"); if(n){ n.focus(); n.setSelectionRange(n.value.length,n.value.length); } },180); };
  }
}
/* Email Everyone: opens the person's own mail with everyone in Bcc (nothing is sent from MISMO Media). A long list is
   copied instead, to paste into Bcc. */
function wbEmailAll(w, su){
  const emails=[...new Set(su.map(s=>s.email).filter(Boolean))], href="mailto:?bcc="+encodeURIComponent(emails.join(";"))+"&subject="+encodeURIComponent(w.title);
  if(href.length>1900){ copyText(emails.join("; "),emails.length+" emails (paste them into Bcc)"); return; }
  const a=document.createElement("a"); a.href=href; a.rel="noopener"; document.body.appendChild(a); a.click(); a.remove();
}
async function wbExcel(w, su){
  try{ await loadXLSX(); }catch(e){ toast(e.message,5000); return; }
  const aoa=[["Email","Signed Up (ET)","First Signed Up (ET)","Times","Email and Invitation","Email Sent (ET)"]].concat(su.map(s=>[s.email, wbStamp(s.at), wbStamp(s.firstAt), s.times||1, wbMail(s).t.replace(/^Sent .*/,"Sent")+(wbMail(s).why?" ("+wbMail(s).why+")":""), s.mailSentAt?wbStamp(s.mailSentAt):""]));
  const wb=XLSX.utils.book_new(), ws=XLSX.utils.aoa_to_sheet(aoa); ws["!cols"]=[34,20,20,8,24,20].map(x=>({wch:x}));
  XLSX.utils.book_append_sheet(wb, ws, "Sign-Ups");
  await saveBlob(new Blob([XLSX.write(wb,{bookType:"xlsx",type:"array"})],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"}), "Webinar sign-ups "+w.id+" "+T()+".xlsx");
}
/* add or change a webinar (the id is set once, from the title, and can't change: it names the calendar file and is
   what the website's pop-up sends) */
function wbEdit(id){
  const old=id ? Object.assign({id}, S.webinars[id]) : null, ed=wbCanEdit();
  const data=old ? {title:old.title, slug:old.id, date:old.date, start:old.start, end:old.end, description:old.description||"", suSlug:wbSu(old), zoomAccount:old.zoomAccount||"", meetingId:old.meetingId||"", joinUrl:old.joinUrl||"", postedOn:old.postedOn||"", archived:!!old.archived}
    : {title:"", slug:"", suSlug:"", date:"", start:"12:00", end:"13:00", description:"", zoomAccount:"", meetingId:"", joinUrl:"", postedOn:"Education page pop-up, with Sign Up", archived:false};
  openPane({eye:"Webinars", title:old?old.title:"Add a Webinar", data,
    /* short labels, with the explanations under the boxes, so labels don't wrap or run into the next box (Jonna, Dec 8, 2026) */
    fields:[{k:"title",label:"Title",wide:true},
      {k:"date",label:"Date",type:"date"},{k:"start",label:"Starts (ET)",type:"select",opts:WB_TIMES},{k:"end",label:"Ends (ET)",type:"select",opts:WB_TIMES},
      old?{k:"slug",label:"Sign-Up Id",type:"ro",half:true,hint:"Names the calendar file, so it can't change."}:{k:"slug",label:"Sign-Up Id",half:true,ph:"mismo-new-structure-2027",hint:"Made from the title if left blank. It names the calendar file and can't change later."},
      {k:"suSlug",label:"Sign-Up Link Name",half:true,ph:"new-structure-2027",hint:"The end of the link www.mismo.org/events/education#signup-… Made from the sign-up id if left blank. Changing it breaks links already shared."},
      {k:"description",label:"Description",type:"textarea",rows:4},
      {k:"zoomAccount",label:"Zoom Account",ph:"MISMO 4 (membership@mismo.org)"},{k:"meetingId",label:"Meeting ID",ph:"824 5227 4446"},{k:"joinUrl",label:"Join Link",type:"url"},
      {k:"postedOn",label:"Where It Is Posted"},
      {k:"archived",label:"Archived (off the website's list; no more emails)",type:"cb",wide:true}],
    save:ed?async v=>{
      const msg=t=>{ const m=$("#pf-msg"); if(m) m.textContent=t; return false; };
      if(!v.title) return msg("Give the webinar a title.");
      if(!/^\d{4}-\d{2}-\d{2}$/.test(v.date||"")) return msg("Give the webinar a date.");
      if(v.end<=v.start) return msg("The end time has to be after the start.");
      if(v.joinUrl && !/^https:\/\/[^\s]+$/.test(v.joinUrl)) return msg("The join link has to start with https://.");
      const wid=old ? old.id : (wbSlug(v.slug||v.title));
      if(!old){ if(!wbOkId(wid)) return msg("The sign-up id can use only lowercase letters, numbers and dashes."); if((S.webinars||{})[wid]) return msg("There's already a webinar with the id "+wid+"."); }
      const su=v.suSlug ? wbSlug(v.suSlug) : wid.replace(/^mismo-/,"");
      if(!wbOkSlug(su)) return msg("The sign-up link name can use only lowercase letters, numbers and dashes.");
      if(wbAll().some(w=>w.id!==wid && wbSu(w)===su)) return msg("Another webinar already uses the sign-up link name "+su+".");
      const moved=old && (old.date!==v.date || old.start!==v.start || old.end!==v.end);
      const rec=Object.assign({}, old?S.webinars[wid]:{}, {title:v.title, date:v.date, start:v.start, end:v.end, description:v.description, zoomAccount:v.zoomAccount, meetingId:v.meetingId, joinUrl:v.joinUrl, postedOn:v.postedOn, slug:su, host:"MISMO", archived:!!v.archived, seq:(+((old||{}).seq)||0)+(moved?1:0)});
      if(await put("webinars", wid, rec)===false) return false;
      WB.open=wid; renderWebinars();
    }:null});
}
/* System Health: sign-up emails waiting more than 15 minutes, or given up on */
function hhWebinars(){
  if(TOUR || !LOADED.has("webinarsignups")) return null;
  const su=vals("webinarsignups").filter(s=>s && !s._deletedAt), now=Date.now();
  if(!su.length) return hhRow("webinars","Webinar Sign-Up Emails","off","No webinar sign-ups yet.");
  const late=su.filter(s=>s.mailDue && now-Date.parse(s.at||0)>15*60e3), failed=su.filter(s=>!s.mailDue && s.mailError && !s.mailSentAt && !/ended|archived|not found/.test(s.mailError));
  if(failed.length) return hhRow("webinars","Webinar Sign-Up Emails","bad",failed.length+" webinar email"+(failed.length>1?"s":"")+" couldn't be sent: "+failed[0].mailError+".");
  if(late.length) return hhRow("webinars","Webinar Sign-Up Emails","bad",late.length+" webinar email"+(late.length>1?"s have":" has")+" waited more than 15 minutes (the Webinar emails workflow or its flow).");
  const last=su.map(s=>s.mailSentAt).filter(Boolean).sort().pop();
  return hhRow("webinars","Webinar Sign-Up Emails","ok",su.length+" sign-up"+(su.length>1?"s":"")+(last?" · last email sent "+hhWhen(last):"")+".");
}
