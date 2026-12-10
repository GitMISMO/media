// Channels › Podcast Planning (Amy, Dec 10, 2026; its own page, Jonna Dec 10: "not just MISMO Mic'd Up podcasts"):
// a workbook of podcast episodes being lined up on any show, typed straight into the grid; each cell saves when you leave
// it; rows that need something are highlighted and counted; a Mic'd Up row becomes an episode, any other show's row a
// Podcast or Webinar item on the Schedule; Delete asks first and puts the row aside (System Health brings it back).
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:900}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/live.html');await p.waitForTimeout(2500);
const r=await p.evaluate(async()=>{ const wait=ms=>new Promise(r=>setTimeout(r,ms)); const out={};
  document.querySelectorAll('[id^=mn-pop]').forEach(e=>e.remove());
  Object.keys(S.micplan).forEach(k=>delete S.micplan[k]);
  const nav=document.querySelector('.hq nav button[data-hq="podplan"]');
  out.menu=!!nav && nav.closest('.navgrp').dataset.grp==="channels" && nav.previousElementSibling.dataset.hq==="micdup" && /Podcast Planning/.test(nav.textContent);
  go("micdup"); await wait(150); out.notOnMicdup=!document.querySelector('#page-micdup #mp-card');
  go("podplan"); await wait(200);
  const card=()=>document.getElementById("mp-card");
  out.card=!!card() && /Podcast Planning/.test(document.querySelector('#page-podplan h1').textContent);
  card().querySelector("#mp-add").click(); await wait(400);
  const id=Object.keys(S.micplan)[0]; out.added=!!id && S.micplan[id].status==="idea" && S.micplan[id].show==="MISMO Mic'd Up";
  const f=(k,i)=>document.getElementById("mp-"+k+"-"+(i||id));
  out.focusTopic=document.activeElement===f("topic");
  f("topic").value="eNotes at the Summit"; f("topic").dispatchEvent(new Event("blur")); await wait(300);
  f("guests").value="Pat Lee"; f("guests").dispatchEvent(new Event("blur")); await wait(300);
  f("status").value="permission"; f("status").dispatchEvent(new Event("change")); await wait(300);
  f("date").value="2027-01-13"; f("date").dispatchEvent(new Event("change")); await wait(300);
  f("notes").value="Needs her company's OK to record"; f("notes").dispatchEvent(new Event("blur")); await wait(300);
  const x=S.micplan[id];
  out.saved=x.topic==="eNotes at the Summit" && x.guests==="Pat Lee" && x.status==="permission" && x.date==="2027-01-13" && /OK to record/.test(x.notes);
  renderPodPlan(); await wait(100);
  out.highlight=!!card().querySelector("tr.mp-need") && /1 needs something/.test(card().textContent);
  f("notes").focus(); f("notes").value="Needs her company's OK to record, and"; renderPodPlan(); await wait(50);
  out.keepsTyping=document.activeElement && document.activeElement.id==="mp-notes-"+id && document.activeElement.value==="Needs her company's OK to record, and";
  document.activeElement.blur(); await wait(300);
  /* a Mic'd Up row becomes an episode */
  card().querySelector('[data-mpep="'+id+'"]').click(); await wait(300);
  const pb=()=>document.getElementById("pane-body");
  out.prefilled=pb().querySelector("#f-title").value==="eNotes at the Summit" && pb().querySelector("#f-guests").value==="Pat Lee";
  document.getElementById("pf-save").click(); await wait(1800);
  const y=S.micplan[id]; out.linked=!!y.episode && !!S.episodes[y.episode] && y.status==="scheduled";
  /* another show's row goes on the Schedule as a Podcast or Webinar item */
  card().querySelector("#mp-add").click(); await wait(400);
  const id2=Object.keys(S.micplan).find(k=>k!==id);
  f("show",id2).value="Housing Finance Today"; f("show",id2).dispatchEvent(new Event("blur")); await wait(300);
  f("topic",id2).value="FRAME V2.0"; f("topic",id2).dispatchEvent(new Event("blur")); await wait(300);
  renderPodPlan(); await wait(100);
  const add2=card().querySelector('[data-mpep="'+id2+'"]'); out.otherShowButton=!!add2 && add2.textContent==="Add to the Schedule";
  add2.click(); await wait(300);
  out.guestItem=pb().querySelector("#f-title").value==="Housing Finance Today" && pb().querySelector("#f-topic").value==="FRAME V2.0";
  document.getElementById("pf-save").click(); await wait(1800);
  const z=S.micplan[id2]; out.onSchedule=!!z.piece && S.pieces[z.piece] && S.pieces[z.piece].channel==="guest" && z.status==="scheduled";
  /* Delete asks first and puts the row aside */
  card().querySelector("#mp-show").value="all"; card().querySelector("#mp-show").dispatchEvent(new Event("change")); await wait(100);
  window.confirm=()=>true; card().querySelector('[data-mpdel="'+id2+'"]').click(); await wait(400);
  out.deleted=!S.micplan[id2] && (!LIVE || !!(TRASH.micplan||{})[id2]) && !card().querySelector('[data-mpid="'+id2+'"]');
  out.noOverflow=document.documentElement.scrollWidth<=window.innerWidth+1;
  if(y.episode) delete S.episodes[y.episode]; if(z.piece) delete S.pieces[z.piece]; delete S.micplan[id]; MP.show="open"; closePane(true);
  out.ok=Object.values(out).every(v=>v===true); return out; });
console.log(JSON.stringify(r), errs.length?errs:"errors []"); if(errs.length) r.ok=false;
await b.close(); process.exit(r.ok?0:1);})();
