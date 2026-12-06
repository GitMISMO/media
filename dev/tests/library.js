// Library Downloads and FRAME Regulators (CN-133, Dec 1, 2026; month parts CN-333, Dec 6, 2026). Library Downloads reads the Higher Logic library report
// (index first, then only the months in range) and filters by dates, library, folder and action (Download by default),
// searches, totals and pages it; FRAME brings in the library's FRAME entries (capital FRAME only), the website's FRAME
// downloads and the regulator requests, each marked with where it came from. FRAME Regulators lists the requests, the
// ones to send show on the Schedule band and beside the menu item, and Mark as Sent records it. System Health warns
// when the report is more than 9 days old.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:900}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/live.html');await p.waitForTimeout(2500);
const r=await p.evaluate(async()=>{ const wait=ms=>new Promise(r=>setTimeout(r,ms)); const out={};
  if(typeof renderLibrary!=="function") return {ok:true, skipped:"no Library Downloads in this build"};
  document.querySelectorAll('[id^=mn-pop]').forEach(e=>e.remove());
  const t=T(), m0=t.slice(0,7), d1=add(t,-1), old=add(t,-200), mOld=old.slice(0,7);
  const row=(day,lib,folder,title,files,name,co,action,count)=>[day,lib,folder,title,files,"2026-01-01",name,co,"1",action,count];
  const months={}; months[m0]={rows:[row(d1,"AI CoP","","MISMO FRAME Artifacts","FRAME.zip","Pat Lee","Acme","Download",2), row(d1,"AI CoP","","Framework notes","fw.docx","Sam Roe","Beta","Download",1),
    row(d1,"AWG","Folder A","Glossary","g.xlsx","Pat Lee","Acme","View",1)]};
  for(let i=0;i<60;i++) months[m0].rows.push(row(t,"AWG","Folder A","Entry "+i,"e"+i+".pdf","Person "+i,"Co "+(i%7),"Download",1));
  months[mOld]={rows:[row(old,"AWG","Folder B","Old entry","old.pdf","Old Person","Old Co","Download",1)]};
  const reads=[];
  window.__hqLibrary=name=>{ reads.push(name); if(name==="index") return Promise.resolve({updated:new Date().toISOString(), from:old, to:t, cols:["accessedOn","library","folder","title","files","createdOn","name","company","aptifyId","action","count"],
      months:Object.keys(months).sort().map(m=>m===m0?{month:m, rows:months[m].rows.length, parts:[m+"-1.json", m+"-2.json"]}:{month:m, rows:months[m].rows.length})});
    const C=["accessedOn","library","folder","title","files","createdOn","name","company","aptifyId","action","count"], all=months[m0].rows;   /* CN-333: the current month in two parts */
    if(name===m0+"-1") return Promise.resolve({month:m0, part:1, parts:2, cols:C, rows:all.slice(0,30)});
    if(name===m0+"-2") return Promise.resolve({month:m0, part:2, parts:2, cols:C, rows:all.slice(30)});
    if(name===m0) return Promise.resolve({month:m0, cols:C, rows:[]});   /* the whole file must not be read when there are parts */
    return Promise.resolve(months[name]?{month:name, cols:C, rows:months[name].rows}:null); };
  LB.idx=null; LB.months={}; LB.err=""; LB.range="90"; LB.frame=false; LB.action="Download"; LB.lib=""; LB.folder=""; LB.q=""; LB.page=0;
  S.frameregs.MFFR00031={num:"MFFR00031", agency:"Idaho Department of Finance", firstName:"Kim", lastName:"Doe", email:"kim@idaho.gov", requestedAt:t+"T12:00:00.000Z", status:"new", source:"form", notes:[]};
  S.frameregs.MFFR00030={num:"MFFR00030", agency:"Illinois IDFPR", firstName:"Kari", lastName:"Beyer", email:"kari@illinois.gov", requestedAt:"2026-10-16T00:00:00", status:"sent", sentAt:"2026-10-16", sentBy:"Smartsheet", source:"smartsheet", notes:[{at:"x",by:"Jonna",text:"Bounce note"}]};
  S.wpdl.frtest={id:"frtest", e:"web@x.com", n:"Web Person", o:"WebCo", product:"MISMO FRAME", file:"frame.zip", at:t+"T10:00:00.000Z", times:1};
  go("library"); await wait(400); renderLibrary(); await wait(200);
  const pg=()=>document.getElementById("page-library"), txt=()=>pg().innerText;
  out.onlyNeeded=reads[0]==="index" && reads.includes(m0+"-1") && reads.includes(m0+"-2") && !reads.includes(m0) && !reads.includes(mOld);
  out.downloadsDefault=pg().querySelector(".tile .v").textContent.trim()==="63" && !/Glossary/.test(txt());   /* 2 + 1 + 60, the View left out */
  out.paged=pg().querySelectorAll("tbody tr").length===50 && /Page 1 of 2/.test(txt());
  pg().querySelector("#lb-next").click(); await wait(100); out.page2=pg().querySelectorAll("tbody tr").length===12;
  const sel=(id,v)=>{ const s=pg().querySelector("#"+id); s.value=v; s.dispatchEvent(new Event("change")); };
  sel("lb-action",""); await wait(100); out.allActions=lbRows().some(r=>r.title==="Glossary") && /All Actions/.test(txt());   /* oldest rows sit on page 2 */
  sel("lb-lib","AI CoP"); await wait(100); out.library=pg().querySelectorAll("tbody tr").length===2;
  sel("lb-lib",""); sel("lb-action","Download");
  const qi=pg().querySelector("#lb-q"); qi.value="acme"; qi.dispatchEvent(new Event("input")); await wait(350);
  out.search=pg().querySelectorAll("tbody tr").length===1 && /Pat Lee/.test(txt());
  LB.q=""; sel("lb-range","all"); await wait(300); out.allTime=reads.includes(mOld) && lbRows().some(r=>r.name==="Old Person");
  pg().querySelector("#lb-frame").click(); await wait(200);
  const rows=[...pg().querySelectorAll("tbody tr")].map(r=>r.innerText);
  out.frame=rows.length===4 && rows.some(r=>/MISMO FRAME Artifacts/.test(r) && /Library/.test(r)) && !rows.some(r=>/Framework/.test(r)) &&
    rows.some(r=>/Web Person/.test(r) && /Website/.test(r)) && rows.filter(r=>/Regulator Request/.test(r)).length===2;
  out.excel=typeof lbExcel==="function" && !!pg().querySelector("#lb-xlsx");
  /* System Health */
  out.healthOk=hhLibrary().level==="ok";
  LB.idx.updated=new Date(Date.now()-12*864e5).toISOString(); out.healthLate=hhLibrary().level==="warn";
  /* FRAME Regulators */
  go("framereg"); await wait(200); renderFrameReg(); await wait(100);
  const fp=document.getElementById("page-framereg");
  out.frList=/MFFR00031/.test(fp.innerText) && /MFFR00030/.test(fp.innerText) && /1 request waiting to be sent/.test(fp.innerText);
  badges(); const nb=document.getElementById("nb-framereg"); out.badge=!!nb && !nb.hidden && nb.textContent==="1";
  go("overview"); renderOverview(); await wait(150); out.band=/1 FRAME request from regulators to send/.test(document.querySelector("#page-overview .band").innerText);
  go("framereg"); renderFrameReg(); await wait(100);
  document.querySelector('#page-framereg [data-fr="MFFR00030"]').click(); await wait(200);
  out.pane=/Bounce note/.test(document.getElementById("pane-body").innerText) && !/Mark as Sent/.test(document.getElementById("pane-foot").innerText);
  closePane(true);
  /* the FRAME email: shown in the panel, and Draft FRAME Email hands it and the zip over (nothing sent from here) */
  let drafted=null;
  if(typeof frDraft==="function"){
    FR.art=null; window.__hqFrameArt=()=>Promise.resolve({name:"MISMO FRAME Artifacts Version 1.0.zip", version:"1.0", b64:"UEsFBgAAAAAAAAAAAAAAAAAAAAAAAA=="});
    window.__hqFrameDraft=(to,subject,html,art)=>{ drafted={to,subject,html,art}; return Promise.resolve({ok:true}); };
    document.querySelector('#page-framereg [data-fr="MFFR00031"]').click(); await wait(300);
    const mail=document.querySelector("#pane-body .frmail");
    out.emailShown=!!mail && /Good Day Kim/.test(mail.innerText) && !/workshop/i.test(mail.innerText) && /internal use only/.test(mail.innerText) && !!mail.querySelector('a[href="https://resources.mismo.org/forms/subscribe/"]') && !!mail.querySelector('a[href="https://www.mismo.org/standards-resources/mismo-product/mismo-frame"]');
    const db=[...document.querySelectorAll("#pane-foot button")].find(x=>/Draft FRAME Email/.test(x.textContent)); db.click(); await wait(400);
    out.drafted=!!drafted && drafted.to==="kim@idaho.gov" && drafted.subject==="MISMO FRAME for Regulators" && drafted.art.name==="MISMO FRAME Artifacts Version 1.0.zip" && !!S.frameregs.MFFR00031.draftedAt && S.frameregs.MFFR00031.status!=="sent";
    closePane(true);
  }
  document.querySelector('#page-framereg [data-fr="MFFR00031"]').click(); await wait(200);
  const mk=[...document.querySelectorAll("#pane-foot button")].find(x=>/Mark as Sent/.test(x.textContent)); mk.click(); await wait(300);
  out.marked=S.frameregs.MFFR00031.status==="sent" && S.frameregs.MFFR00031.sentAt===t;
  delete S.frameregs.MFFR00031; delete S.frameregs.MFFR00030; delete S.wpdl.frtest;
  out.ok=Object.values(out).every(v=>v===true); return out; });
console.log(JSON.stringify(r), errs.length?errs:"errors []"); if(errs.length) r.ok=false;
await b.close(); process.exit(r.ok?0:1);})();
