// The Schedule (Jonna, Nov 27, 2026): MISMO Media opens on it and Home is gone from the menu; + New Item offers the eight
// kinds of work; the calendar, its filter and Next Two Weeks share those eight; no Next Four Weeks, no Getting Set Up,
// and housekeeping like Stats Recorded stays out of Next Two Weeks.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:900}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/live.html');await p.waitForTimeout(2500);
const r=await p.evaluate(async()=>{ const wait=ms=>new Promise(r=>setTimeout(r,ms)); const out={};
  document.querySelectorAll('[id^=mn-pop]').forEach(e=>e.remove());
  out.startsOnSchedule=TAB==="overview" && !document.getElementById("page-overview").hidden;
  out.noHome=!document.querySelector('.hq nav button[data-hq="home"]');
  go("home"); await wait(50); out.homeGoesNowhere=TAB==="overview";
  const t=T(), d1=add(t,2), d2=add(t,3);
  S.pieces.sc1={id:"sc1", channel:"linkedin", title:"Schedule LinkedIn test", date:d1, status:"idea"};
  S.pieces.sc2={id:"sc2", channel:"mailchimp", title:"Schedule Mailchimp test", date:d1, status:"idea"};
  S.pieces.sc3={id:"sc3", channel:"setup", title:"Schedule setup test", date:d1, status:"idea"};
  S.pieces.sc4={id:"sc4", channel:"events", title:"Schedule event test", date:d2, status:"idea"};
  const ed=editionsSorted().find(e=>!e.archived); ed.dates=Object.assign({},ed.dates,{stats:d2, test:d2}); ed.done=Object.assign({},ed.done,{stats:false, test:false});
  window.__hqTeamEvents=()=>Promise.resolve([{id:"events/e1", name:"Test Industry Conference", start:add(t,4), end:add(t,5)}]);
  OV.teAt=0; OV.chans=[]; OV.month=t.slice(0,7); go("overview"); renderOverview(); await wait(200);
  const pg=()=>document.getElementById("page-overview");
  out.noFourWeeks=!/Next Four Weeks/i.test(pg().innerText);
  out.noSetup=!/Getting Set Up/i.test(pg().innerText) && !pg().querySelector("#ov-newsetup");
  const fil=[...pg().querySelectorAll("[data-calch]")].map(b=>b.dataset.calch).filter(Boolean).join(",");
  /* Industry Events left Show Nov 30, 2026 (they still show under All) */
  out.filters=/^press,matters,micdup,linkedin,youtube,mailchimp,summit(,guest)?(,email)?(,events)?(,campaign)?$/.test(fil);   /* guest: podcasts and webinars, Dec 1, 2026; email: Personal Emails, Dec 10, 2026 */
  const ag=()=>pg().querySelector(".agcard").innerText;
  out.agenda=/Schedule LinkedIn test/.test(ag()) && /Schedule event test/.test(ag()) && !/Schedule setup test/.test(ag()) && !/Stats Recorded/i.test(ag()) && /Test Send/.test(ag());
  out.calNoSetup=!/Schedule setup test/.test(pg().querySelector(".cal").innerText);
  const evDay=pg().querySelector('.cal .d[data-date="'+add(t,4)+'"]'); out.teamEvent=(!evDay && add(t,4).slice(0,7)!==t.slice(0,7)) || (!!evDay && /Test Industry Conference/.test(evDay.innerText));
  /* the filter drives Next Two Weeks too */
  pg().querySelector('[data-calch="linkedin"]').click(); await wait(100);
  out.agFiltered=/Schedule LinkedIn test/.test(ag()) && !/Schedule Mailchimp test/.test(ag()) && !/Schedule event test/.test(ag()) && /like the calendar/.test(ag());
  pg().querySelector('[data-calch=""]').click(); await wait(100);
  /* + New Item opens the panel with Item Type first, A to Z, no Industry Event (Nov 30, 2026); older builds: a menu */
  let seen=[]; const kp=window.newPiece, ke=window.newEpisode;
  pg().querySelector("#ov-newpiece").click(); await wait(150);
  const typ=document.querySelector("#pane-body #f-_type"), menu=document.querySelector(".calmenu");
  if(typ){
    const labels=[...typ.options].map(o=>o.textContent).filter(Boolean);
    out.menu=labels.join("|")===[...labels].sort((a,b)=>a.localeCompare(b,"en",{sensitivity:"base"})).join("|") && labels.includes("Press Release") && labels.includes("Campaign") && !labels.includes("Industry Event");
    window.newPiece=(ch,seed)=>seen.push(["piece",ch,seed]); window.newEpisode=f=>seen.push(["ep",f]);
    typ.value="press"; typ.dispatchEvent(new Event("change")); await wait(50);
    out.press=seen[0] && seen[0][0]==="piece" && seen[0][1]==="press";
    closePane(true); window.newPiece=kp; pg().querySelector("#ov-newpiece").click(); await wait(150); window.newPiece=(ch,seed)=>seen.push(["piece",ch,seed]);
    const t2=document.querySelector("#pane-body #f-_type"); t2.value="micdup"; t2.dispatchEvent(new Event("change")); await wait(50);
    out.micdup=seen[1] && seen[1][0]==="ep" && P(seen[1][1]).getDay()===5;
  } else {
    window.newPiece=(ch,seed)=>seen.push(["piece",ch,seed]); window.newEpisode=f=>seen.push(["ep",f]);
    out.menu=!!menu; menu.querySelector('[data-k="press"]').click(); await wait(50);
    out.press=seen[0] && seen[0][0]==="piece" && seen[0][1]==="press";
    pg().querySelector("#ov-newpiece").click(); await wait(80); document.querySelector('.calmenu [data-k="micdup"]').click(); await wait(50);
    out.micdup=seen[1] && seen[1][0]==="ep" && P(seen[1][1]).getDay()===5;
  }
  window.newPiece=kp; window.newEpisode=ke;
  /* a real new Industry Event item keeps its kind */
  newPiece("events"); await wait(150); const ch=document.querySelector("#pane-body #f-channel"); out.paneKind=!!ch && ch.value==="events" && /New Industry Event/.test(document.getElementById("pane-title").textContent); closePane(true);
  newPiece("matters"); await wait(150); const ch2=document.querySelector("#pane-body #f-channel"); out.mattersKind=!!ch2 && ch2.value==="matters" && !!document.querySelector("#pane-body #f-edition"); closePane(true);
  ["sc1","sc2","sc3","sc4"].forEach(k=>delete S.pieces[k]);
  out.ok=Object.values(out).every(v=>v===true); return out; });
console.log(JSON.stringify(r), errs.length?errs:"errors []"); if(errs.length) r.ok=false;
await b.close(); process.exit(r.ok?0:1);})();
