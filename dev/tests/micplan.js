// Mic'd Up › Episode Planning (Amy, Dec 10, 2026): a workbook of planned episodes typed straight into the grid; each cell
// saves when you leave it; rows that need something are highlighted and counted; Make It an Episode starts the episode
// from the row and the row then points at it; Archive (never delete); Show filters.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:900}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/live.html');await p.waitForTimeout(2500);
const r=await p.evaluate(async()=>{ const wait=ms=>new Promise(r=>setTimeout(r,ms)); const out={};
  document.querySelectorAll('[id^=mn-pop]').forEach(e=>e.remove());
  Object.keys(S.micplan).forEach(k=>delete S.micplan[k]);
  go("micdup"); await wait(200);
  const card=()=>document.getElementById("mp-card");
  out.card=!!card() && /Episode Planning/.test(card().querySelector("h2").textContent) && !!card().querySelector("#mp-add");
  card().querySelector("#mp-add").click(); await wait(400);
  const id=Object.keys(S.micplan)[0]; out.added=!!id && S.micplan[id].status==="idea";
  const f=k=>document.getElementById("mp-"+k+"-"+id);
  out.focusTopic=document.activeElement===f("topic");
  f("topic").value="Off-schedule: eNotes at the Summit"; f("topic").dispatchEvent(new Event("blur")); await wait(300);
  f("guests").value="Pat Lee"; f("guests").dispatchEvent(new Event("blur")); await wait(300);
  f("status").value="permission"; f("status").dispatchEvent(new Event("change")); await wait(300);
  f("off").checked=true; f("off").dispatchEvent(new Event("change")); await wait(300);
  f("date").value="2027-01-13"; f("date").dispatchEvent(new Event("change")); await wait(300);
  f("notes").value="Needs her company's OK to record"; f("notes").dispatchEvent(new Event("blur")); await wait(300);
  const x=S.micplan[id];
  out.saved=x.topic==="Off-schedule: eNotes at the Summit" && x.guests==="Pat Lee" && x.status==="permission" && x.off===true && x.date==="2027-01-13" && /OK to record/.test(x.notes);
  renderMicdup(); await wait(100);
  out.highlight=!!card().querySelector("tr.mp-need") && /1 needs something/.test(card().textContent);
  /* typing survives a redraw */
  f("notes").focus(); f("notes").value="Needs her company's OK to record, and"; renderMicdup(); await wait(50);
  out.keepsTyping=document.activeElement && document.activeElement.id==="mp-notes-"+id && document.activeElement.value==="Needs her company's OK to record, and";
  document.activeElement.blur(); await wait(300);
  /* Make It an Episode: the episode panel opens filled in, and the row points at the saved episode */
  card().querySelector('[data-mpep="'+id+'"]').click(); await wait(300);
  const pb=document.getElementById("pane-body");
  out.prefilled=!!pb.querySelector("#f-title") && pb.querySelector("#f-title").value==="Off-schedule: eNotes at the Summit" && pb.querySelector("#f-guests").value==="Pat Lee";
  document.getElementById("pf-save").click(); await wait(1800);
  const y=S.micplan[id]; out.linked=!!y.episode && !!S.episodes[y.episode] && y.status==="scheduled";
  renderMicdup(); await wait(100);
  out.leavesPlanning=!card().querySelector('tr [data-mpid="'+id+'"]');
  card().querySelector("#mp-show").value="all"; card().querySelector("#mp-show").dispatchEvent(new Event("change")); await wait(100);
  out.allShows=!!card().querySelector('[data-mpgo="'+y.episode+'"]');
  card().querySelector('[data-mparch="'+id+'"]').click(); await wait(300);
  out.archived=S.micplan[id].archived===true && !!S.micplan[id];
  out.noOverflow=document.documentElement.scrollWidth<=window.innerWidth+1;
  if(y.episode) delete S.episodes[y.episode]; delete S.micplan[id]; MP.show="open"; closePane(true);
  out.ok=Object.values(out).every(v=>v===true); return out; });
console.log(JSON.stringify(r), errs.length?errs:"errors []"); if(errs.length) r.ok=false;
await b.close(); process.exit(r.ok?0:1);})();
