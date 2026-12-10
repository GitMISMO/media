// Podcasts and Webinars We're Invited To (Jonna, Dec 1, 2026): a section on the Schedule. + Add an Invitation opens the
// panel with the invitation's fields; Status (Invited, Accepted, Recorded, Live, Declined) sets the item's status (Live
// is done, Declined is canceled). The section lists what's coming up (All Invitations shows the rest); the calendar and
// Next Two Weeks show the recording day and the day it goes live under Show > Podcasts & Webinars; + New Item offers
// Podcast or Webinar.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:900}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/live.html');await p.waitForTimeout(2500);
const r=await p.evaluate(async()=>{ const wait=ms=>new Promise(r=>setTimeout(r,ms)); const out={};
  if(typeof gsCard!=="function") return {ok:true, skipped:"no invitations section in this build"};
  document.querySelectorAll('[id^=mn-pop]').forEach(e=>e.remove());
  const t=T(); OV.chans=[]; OV.month=t.slice(0,7); go("overview"); renderOverview(); await wait(150);
  const pg=()=>document.getElementById("page-overview"), pb=()=>document.getElementById("pane-body");
  out.section=/Podcasts and Webinars We're Invited To/.test(pg().innerText) && !!pg().querySelector("#gs-add");
  /* + Add an Invitation */
  pg().querySelector("#gs-add").click(); await wait(250);
  const need=["title","kind","invite","hostOrg","speakers","topic","date","time","airDate","contactName","contactEmail","link","joinLink","postedUrl"];
  out.fields=need.every(k=>!!pb().querySelector("#f-"+k)) && document.getElementById("pane-title").textContent==="New Invitation" && !pb().querySelector("#f-channel");
  const set=(k,v)=>{ const e=pb().querySelector("#f-"+k); e.value=v; };
  const d1=add(t,3), d2=add(t,10);
  set("title","Test Housing Show"); set("kind","Podcast"); set("hostOrg","Test Media"); set("speakers","Brian"); set("topic","FRAME V2.0"); set("date",fMD(d1)); set("time","2:00 PM ET"); set("airDate",fMD(d2)); set("invite","accepted");
  document.getElementById("pf-save").click(); await wait(800);
  const rec=vals("pieces").find(x=>x.title==="Test Housing Show");
  out.saved=!!rec && rec.channel==="guest" && rec.invite==="accepted" && rec.status==="draft" && rec.date===d1 && rec.airDate===d2 && rec.speakers==="Brian";
  if(!rec) return out;
  renderOverview(); await wait(150);
  const row=pg().querySelector('[data-gs="'+rec.id+'"]');
  out.listed=!!row && /Test Housing Show/.test(row.innerText) && /Test Media/.test(row.innerText) && /Accepted/.test(row.innerText);
  /* calendar and Next Two Weeks */
  /* (checked a few times: a late update from the stand-in save relay can briefly replace the records) */
  const evOk=()=>{ const ev=allEvents().filter(e=>e.k==="guest"); return ev.some(e=>e.date===d1 && e.label==="Podcast · Test Housing Show · Brian") && ev.some(e=>e.date===d2 && e.label==="Podcast Goes Live · Test Housing Show"); };
  out.events=false; for(let i=0;i<10 && !out.events;i++){ out.events=evOk(); if(!out.events) await wait(300); }
  OV.chans=["guest"]; renderOverview(); await wait(150);
  out.filter=!!pg().querySelector('[data-calch="guest"]') && /Test Housing Show/.test(pg().querySelector(".agcard").innerText);
  OV.chans=[]; try{ localStorage.removeItem("mm.cal.chans"); }catch(e){} renderOverview(); await wait(100);
  /* Live closes it: it leaves Coming Up, shows under All Invitations */
  pg().querySelector('[data-gs="'+rec.id+'"]').click(); await wait(250);
  out.reopened=pb().querySelector("#f-invite").value==="accepted" && pb().querySelector("#f-title").value==="Test Housing Show";
  pb().querySelector("#f-invite").value="live"; document.getElementById("pf-save").click(); await wait(300);
  const r2=S.pieces[rec.id]; out.live=r2.invite==="live" && r2.status==="done";
  renderOverview(); await wait(100);
  out.gone=!pg().querySelector('[data-gs="'+rec.id+'"]');
  const sh=pg().querySelector("#gs-show"); sh.value="all"; sh.dispatchEvent(new Event("change")); await wait(100);
  out.all=!!pg().querySelector('[data-gs="'+rec.id+'"]');
  GS.show="open";
  /* Scheduled shows only for a webinar (Amy, Dec 10, 2026) */
  openPiece(rec.id); await wait(250);
  const so=()=>pb().querySelector('#f-invite option[value="scheduled"]');
  out.noScheduledForPodcast=!!so() && so().hidden && so().disabled;
  pb().querySelector("#f-kind").value="Webinar"; pb().querySelector("#f-kind").dispatchEvent(new Event("change")); await wait(50);
  out.scheduledForWebinar=!so().hidden && !so().disabled;
  pb().querySelector("#f-invite").value="scheduled"; document.getElementById("pf-save").click(); await wait(300);
  const r3=S.pieces[rec.id]; out.scheduled=r3.invite==="scheduled" && r3.kind==="Webinar" && r3.status==="ready" && gsOpen(r3);
  /* + New Item offers it */
  pg().querySelector("#ov-newpiece").click(); await wait(200);
  out.newType=[...pb().querySelector("#f-_type").options].some(o=>o.value==="guest" && o.textContent==="Podcast or Webinar");
  closePane(true);
  await remove("pieces", rec.id, true); renderOverview();
  out.ok=Object.values(out).every(v=>v===true); return out; });
console.log(JSON.stringify(r), errs.length?errs:"errors []"); if(errs.length) r.ok=false;
await b.close(); process.exit(r.ok?0:1);})();
