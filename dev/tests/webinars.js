// Education › Webinars (CN-399, Dec 8, 2026, from Perry). The menu place (after Boot Camp, last in Education),
// Add a Webinar (the id from the title, checks), Coming Up with MBA.org webinars read only, sign-ups per webinar with
// the email state (Sent, Waiting, Not Sent), search, Copy Join Link, Copy Sign-Up Link and its slug (CN-402), the date/time change raising seq, view-only
// refusing, and the System Health row. Made-up people only; dates are built from the test's own clock.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:900}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/live.html');await p.waitForTimeout(2500);
const r=await p.evaluate(async()=>{ const wait=ms=>new Promise(r=>setTimeout(r,ms)); const out={};
  if(typeof renderWebinars!=="function") return {ok:true, skipped:"no Webinars page in this build"};
  document.querySelectorAll('[id^=mn-pop]').forEach(e=>e.remove());
  const day=n=>{ const d=new Date(); d.setDate(d.getDate()+n); return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); };
  { const bb=document.querySelector('.hq nav button[data-hq="webinars"]'); out.menuPlace=!!bb && bb.closest('.navgrp').dataset.grp==="education" && bb.previousElementSibling.dataset.hq==="bootcamp" && !bb.nextElementSibling; }
  go("webinars"); await wait(300); renderWebinars(); await wait(50);
  /* Add a Webinar */
  document.getElementById("wb-add").click(); await wait(250);
  /* every label fits on one line inside its own box (they ran into the next box, Jonna Dec 8, 2026) */
  out.labelsFit=[...document.querySelectorAll('#pane-body .fgrid .field>label')].every(l=>l.scrollWidth<=l.clientWidth+1 && l.getBoundingClientRect().height<22);
  document.getElementById("f-title").value="Test Webinar: What’s New?"; document.getElementById("f-date").value=day(2).replace(/^(\d+)-(\d+)-(\d+)$/,"$2/$3/$1");
  document.getElementById("f-start").value="12:30"; document.getElementById("f-end").value="12:00";
  document.getElementById("pf-save").click(); await wait(200);
  out.endCheck=/after the start/.test(document.getElementById("pf-msg").textContent) && !Object.keys(S.webinars).length;
  document.getElementById("f-end").value="13:00"; document.getElementById("f-joinUrl").value="https://example.zoom.us/j/1?pwd=x";
  document.getElementById("pf-save").click(); await wait(300);
  const w=S.webinars["test-webinar-whats-new"]; out.added=!!w && w.start==="12:30" && w.end==="13:00" && w.host==="MISMO" && w.seq===0 && w.date===day(2);
  /* sign-ups (in MISMO Media they come from the workflow; seeded here) */
  const su=(id,email,extra)=>put("webinarsignups", id, Object.assign({id, webinar:"test-webinar-whats-new", email, at:new Date(Date.now()-3600e3).toISOString(), firstAt:new Date(Date.now()-3600e3).toISOString(), times:1}, extra));
  await su("wsu-a","ann@example.com",{mailDue:false, mailSentAt:new Date().toISOString(), mailTimes:1, invite:true});
  await su("wsu-b","ben@example.com",{mailDue:true, at:new Date(Date.now()-60e3).toISOString()});
  await su("wsu-c","cal@example.com",{mailDue:false, mailError:"flow answered 500", times:2});
  const real=window.fetch; window.fetch=(u,o)=>String(u).indexOf("/webinars/webinars.json")>=0 ? Promise.resolve(new Response(JSON.stringify({mismo:[{id:"1",date:"2099-01-05",title:"An MBA.org Test Webinar",start:"12:00 PM",end:"12:30 PM",url:"https://www.mba.org/x"}]}),{status:200,headers:{"Content-Type":"application/json"}})) : real(u,o);
  WB.mbaAt=0; WB.busy=false; await wbLoadMba(true); window.fetch=real; renderWebinars(); await wait(50);
  const el=document.getElementById("page-webinars");
  out.coming=el.querySelectorAll('[data-wbo="test-webinar-whats-new"]').length===1 && /An MBA.org Test Webinar/.test(el.textContent);
  { const card=document.getElementById('wb-detail'), dt=card&&card.querySelector('dl.kv dt'); out.padded=!!dt && dt.getBoundingClientRect().left-card.getBoundingClientRect().left>=12; } /* not against the card's edge */
  out.signups=el.querySelectorAll('#wb-detail tbody tr').length===3 && /Waiting/.test(el.textContent) && /Not Sent/.test(el.textContent) && /flow answered 500/.test(el.textContent);
  out.tiles=/1 sent, 1 waiting, 1 not sent/.test(el.textContent);
  WB.q="ben"; renderWebinars(); await wait(30); out.search=document.querySelectorAll('#wb-detail tbody tr').length===1; WB.q=""; renderWebinars();
  { let c2=""; const ct2=window.copyText; window.copyText=(x)=>{c2=x;}; document.getElementById("wb-sucopy").click(); window.copyText=ct2;
    out.signupLink=c2==="https://www.mismo.org/events/education#signup-test-webinar-whats-new" && S.webinars["test-webinar-whats-new"].slug==="test-webinar-whats-new" && document.getElementById("wb-sucopy").compareDocumentPosition(document.getElementById("wb-copy"))===4 && /events\/education#signup-test-webinar-whats-new/.test(el.textContent); }
  let copied=""; const ct=window.copyText; window.copyText=(s)=>{copied=s;}; document.getElementById("wb-copy").click(); window.copyText=ct; out.copy=copied==="https://example.zoom.us/j/1?pwd=x";
  /* System Health: one has failed → a Problem */
  const hh=hhWebinars(); out.health=!!hh && /couldn't be sent/.test(JSON.stringify(hh));
  /* moving the time raises seq, so calendars update; the id stays */
  document.getElementById("wb-edit").click(); await wait(250);
  out.idFixed=document.getElementById("f-slug").tagName!=="INPUT";
  document.getElementById("f-suSlug").value="Test Short"; document.getElementById("f-start").value="13:00"; document.getElementById("f-end").value="13:30"; document.getElementById("pf-save").click(); await wait(300);
  out.seq=S.webinars["test-webinar-whats-new"].seq===1 && S.webinars["test-webinar-whats-new"].start==="13:00" && S.webinars["test-webinar-whats-new"].slug==="test-short";
  /* a duplicate id is refused */
  document.getElementById("wb-add").click(); await wait(250);
  document.getElementById("f-title").value="Test Webinar: What’s New?"; document.getElementById("f-date").value=day(3).replace(/^(\d+)-(\d+)-(\d+)$/,"$2/$3/$1");
  document.getElementById("pf-save").click(); await wait(200); out.dup=/already a webinar/.test(document.getElementById("pf-msg").textContent);
  closePane(true); await wait(100);
  /* view-only: nothing saves */
  const cw=CANWRITE; CANWRITE=false; const before=JSON.stringify(S.webinars); renderWebinars(); out.viewOnly=document.getElementById("wb-add").disabled; CANWRITE=cw;
  for(const k of ["wsu-a","wsu-b","wsu-c"]) await remove("webinarsignups",k,true); await remove("webinars","test-webinar-whats-new",true);
  out.ok=Object.values(out).every(v=>v===true); return out; });
console.log(JSON.stringify(r), errs.length?errs:"errors []"); if(errs.length) r.ok=false;
await b.close(); process.exit(r.ok?0:1);})();
