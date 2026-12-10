// Schedule › + New Item › Personal Email (Amy, Dec 10, 2026): an email someone sends from their own mailbox. It's an Item
// Type of its own (A to Z), with Subject Line, From, To, Send On and Email Copy, and shows on the calendar under Show >
// Personal Emails.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:900}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/live.html');await p.waitForTimeout(2500);
const r=await p.evaluate(async()=>{ const wait=ms=>new Promise(r=>setTimeout(r,ms)); const out={};
  document.querySelectorAll('[id^=mn-pop]').forEach(e=>e.remove());
  const t=T(); OV.chans=[]; OV.month=t.slice(0,7); go("overview"); renderOverview(); await wait(150);
  const pg=()=>document.getElementById("page-overview"), pb=()=>document.getElementById("pane-body");
  pg().querySelector("#ov-newpiece").click(); await wait(200);
  const typ=pb().querySelector("#f-_type"), labels=[...typ.options].map(o=>o.textContent).filter(Boolean);
  out.inList=labels.includes("Personal Email") && labels.indexOf("Personal Email")===labels.indexOf("MISMO Matters")+1;
  typ.value="email"; typ.dispatchEvent(new Event("change")); await wait(200);
  const lab=k=>{ const e=pb().querySelector('label[for="f-'+k+'"]'); return e?e.textContent:""; };
  out.fields=lab("title")==="Subject Line" && lab("from")==="From" && lab("audience")==="To" && lab("date")==="Send On" && /Email Copy/.test(pb().textContent);
  pb().querySelector("#f-title").value="Thank you to our Winter sponsors"; pb().querySelector("#f-from").value="Amy"; pb().querySelector("#f-audience").value="Sponsor contacts";
  document.getElementById("pf-save").click(); await wait(300);
  const rec=vals("pieces").find(x=>x.title==="Thank you to our Winter sponsors");
  out.saved=!!rec && rec.channel==="email" && rec.from==="Amy" && rec.audience==="Sponsor contacts" && rec.date===t;
  out.onCalendar=allEvents().some(e=>e.k==="email" && e.date===t && /Thank you to our Winter sponsors/.test(e.label)) && CAL_CHANS.some(c=>c[0]==="email" && c[1]==="Personal Emails");
  OV.chans=["email"]; renderOverview(); await wait(150);
  out.showFilter=/Thank you to our Winter sponsors/.test(pg().textContent);
  OV.chans=[]; closePane(true); if(rec) await remove("pieces", rec.id, true); renderOverview();
  out.ok=Object.values(out).every(v=>v===true); return out; });
console.log(JSON.stringify(r), errs.length?errs:"errors []"); if(errs.length) r.ok=false;
await b.close(); process.exit(r.ok?0:1);})();
