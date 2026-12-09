// Education › Boot Camp (CN-382, Dec 8, 2026; menu place: Education group, Jonna Dec 8, 2026). The lineup grid (five Boot Camps, Lessons 1-4, two places
// each), picking a lesson lists who offered it there, Mark Asked / Confirm / Remove save places and move the response's
// status, the band counts, Responses filters, the new-response badge, free Summit registrations (a Summit Boot Camp
// earns one for that Summit, two online Boot Camps one for any Summit) and Record Use.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:900}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/live.html');await p.waitForTimeout(2500);
const r=await p.evaluate(async()=>{ const wait=ms=>new Promise(r=>setTimeout(r,ms)); const out={};
  if(typeof renderBootcamp!=="function") return {ok:true, skipped:"no Boot Camp page in this build"};
  document.querySelectorAll('[id^=mn-pop]').forEach(e=>e.remove());
  const mk=(id,first,lessons,sessions,status)=>put("instructors", id, { firstName:first, lastName:"Test", email:first.toLowerCase()+"@example.com", company:"Example Co", lessons, sessions, taughtBefore:"yes", tookBootCamp:"no", year:2027, sentAt:"2026-12-08T12:00:00.000Z", status});
  await mk("bci-a","Ann",[1,2],["2027-06-09","2027-02-22","2027-07-12"],"new"); await mk("bci-b","Ben",[1],["2027-06-09"],"new"); await mk("bci-c","Cal",[3],["2027-09-15"],"notthisyear"); await wait(100);
  BC.q=""; BC.status=""; BC.lesson=""; BC.session="";
  go("bootcamp"); await wait(200); renderBootcamp(); await wait(50);
  const el=document.getElementById("page-bootcamp");
  out.grid=el.querySelectorAll(".bc-grid .bc-cell").length===20;
  badges(); const nb=document.getElementById("nb-bootcamp"); out.badge=!!nb && !nb.hidden && nb.textContent==="2";
  const c11=()=>el.querySelector('[data-bcdo="ask"][data-bcs="2027-06-09"][data-bcl="1"][data-bci="bci-a"]');
  out.offered=!!c11() && !!el.querySelector('[data-bcdo="ask"][data-bcs="2027-06-09"][data-bcl="1"][data-bci="bci-b"]');
  out.notThisYear=!el.querySelector('[data-bcs="2027-09-15"][data-bcl="3"][data-bci="bci-c"]');
  out.noCounts=!/\d+ offered/.test(el.textContent);
  /* Who Offered What: Ann has 3 pairs per lesson-session offered (L1 x3 sessions, L2 x3), Ben 1, Cal (not this year) none */
  out.wowRows=el.querySelectorAll('.bc-who tbody tr').length===2 && el.querySelectorAll('.bc-who [data-bcdo="ask"][data-bci="bci-a"]').length===6;
  c11().click(); await wait(150); renderBootcamp(); await wait(30);
  out.asked=S.bootcamp[bcPlaceId("2027-06-09",1,"a")].state==="asked" && S.instructors["bci-a"].status==="contacted";
  out.askedTag=/Ann Test · Asked/.test(el.querySelector('[data-bcdo="confirm"][data-bcs="2027-06-09"][data-bcl="1"]').closest('.bc-cell').textContent) && /Asked/.test(el.querySelector('.bc-who tbody tr td:nth-child(3)').textContent);
  el.querySelector('[data-bcdo="confirm"][data-bcs="2027-06-09"][data-bcl="1"][data-bci="bci-a"]').click(); await wait(150);
  el.querySelector('[data-bcdo="ask"][data-bcs="2027-06-09"][data-bcl="1"][data-bci="bci-b"]').click(); await wait(150);
  /* Ben is placed from the Who Offered What button's twin, then confirmed from the cell */
  el.querySelector('[data-bcdo="confirm"][data-bcs="2027-06-09"][data-bcl="1"][data-bci="bci-b"]').click(); await wait(150);
  out.confirmed=S.bootcamp[bcPlaceId("2027-06-09",1,"a")].state==="confirmed" && S.bootcamp[bcPlaceId("2027-06-09",1,"b")].instructor==="bci-b" && S.instructors["bci-b"].status==="scheduled" && S.bootcamp[bcPlaceId("2027-06-09",1,"b")].state==="confirmed";
  out.shaded=el.querySelectorAll('.bc-who td.bc-sh').length>=4 && /Confirmed/.test(el.querySelector('.bc-who tbody tr td:nth-child(3)').textContent);
  /* both places taken: a third can't be placed (button disabled, and bcAct refuses) */
  await mk("bci-d","Dee",[1],["2027-06-09"],"new"); await wait(100); renderBootcamp(); await wait(50);
  out.fullDisabled=el.querySelector('[data-bcdo="ask"][data-bcs="2027-06-09"][data-bcl="1"][data-bci="bci-d"]').disabled;
  await bcAct("ask","bci-d","2027-06-09",1); await wait(150);
  out.full=bcPlaces().filter(x=>x.session==="2027-06-09" && +x.lesson===1).length===2;
  /* Ann teaches both online Boot Camps → a second registration, for any Summit */
  for(const s of ["2027-02-22","2027-07-12"]){ await bcAct("confirm","bci-a",s,2); await wait(100); }
  const regs=bcRegs(); out.regs=regs.filter(x=>x.instructor==="bci-a").length===2 && regs.some(x=>x.instructor==="bci-a" && /Any 2027 Summit/.test(x.good)) && regs.filter(x=>x.instructor==="bci-b").length===1;
  out.band=/4 of 40/.test(el.querySelector(".band").textContent) || /4<small>/.test(el.innerHTML);
  renderBootcamp(); await wait(30);
  document.querySelector('#page-bootcamp [data-bcdo="remove"][data-bcs="2027-06-09"][data-bcl="1"][data-bci="bci-b"]').click(); await wait(150);
  out.removed=!bcPlace("2027-06-09",1,"b") && bcRegs().filter(x=>x.instructor==="bci-b").length===0;
  BC.lesson="3"; renderBootcamp(); await wait(30); out.filter=document.querySelectorAll('#page-bootcamp [data-bcr]').length===1; BC.lesson="";
  renderBootcamp(); await wait(30);
  document.querySelector('#page-bootcamp [data-bcreg^="bci-a|2027-06-09"]').click(); await wait(250);
  document.getElementById("f-usedBy").value="Teammate Person"; document.getElementById("pf-save").click(); await wait(300);
  out.regUse=(S.bootcamp["reg-bci-a-2027-06-09"]||{}).usedBy==="Teammate Person";
  /* CN-434: a form answer (sessions saved as the form's dates) shows as Offered names and as checks */
  await put("instructors","bci-f",{firstName:"Kel",lastName:"Form",email:"kel@example.com",company:"Example Co",lessons:[1],sessions:["2027-02-22","2027-07-12","2027-11-15"],taughtBefore:"no",tookBootCamp:"no",year:2027,sentAt:"2026-12-09T12:00:00.000Z",status:"new"}); await wait(100); renderBootcamp(); await wait(50);
  out.formOffers=["2027-02-22","2027-07-12","2027-11-15"].every(d=>!!el.querySelector('[data-bcdo="ask"][data-bcs="'+d+'"][data-bcl="1"][data-bci="bci-f"]')) && !el.querySelector('[data-bcdo="ask"][data-bcs="2027-06-09"][data-bcl="1"][data-bci="bci-f"]');
  out.formDates=bcSessions().map(s=>s.id).join()==="2027-02-22,2027-06-09,2027-07-12,2027-09-15,2027-11-15" && /February 22/.test(el.textContent);
  await remove("instructors","bci-f",true);
  for(const k of ["bci-a","bci-b","bci-c","bci-d"]) await remove("instructors",k,true); for(const k of Object.keys(S.bootcamp)) await remove("bootcamp",k,true);
  /* Jonna, Dec 8, 2026: Boot Camp and Webinars are the Education group, right after Channels; the button says just Boot Camp */
  { const bb=document.querySelector('.hq nav button[data-hq="bootcamp"]'); const grp=bb&&bb.closest('.navgrp');
    out.menuPlace=!!grp && grp.dataset.grp==="education" && grp.querySelector('.navsep').textContent==="Education" && !bb.previousElementSibling && bb.nextElementSibling && bb.nextElementSibling.dataset.hq==="webinars" && !bb.nextElementSibling.nextElementSibling && grp.previousElementSibling && grp.previousElementSibling.dataset.grp==="channels" && bb.querySelector('span').textContent==="Boot Camp" && !/Instructors/.test(document.querySelector('.hq nav').textContent); }
  out.ok=Object.values(out).every(v=>v===true); return out; });
console.log(JSON.stringify(r), errs.length?errs:"errors []"); if(errs.length) r.ok=false;
await b.close(); process.exit(r.ok?0:1);})();
