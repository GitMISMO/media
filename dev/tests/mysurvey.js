// MyMISMO Summit Survey results (CN-092, Nov 28, 2026; relay request 21). The relay and the website agenda are
// stand-ins: nothing is sent anywhere. Checks: hidden on 403/404 and without a sign-in; GET /mymismo/staff/survey?summit=
// with the person's own sign-in; the charts (Top 3 votes per session, expectations, insights, panel ideas; mode,
// satisfaction, recommend with why, virtual pros and cons, the five ratings with averages that leave NA out, q5, q6);
// the CSV (answers only, never the drawing emails; formula cells defused); Draw a Winner shows one entry, only here, and
// sends nothing; Send Survey Reminder only fills Summit Alerts; the counts on Results.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:900}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/live.html');await p.waitForTimeout(2500);
const r=await p.evaluate(async()=>{ const wait=ms=>new Promise(r=>setTimeout(r,ms)); const out={};
  document.querySelectorAll('[id^=mn-pop]').forEach(e=>e.remove());
  const pg=document.getElementById('page-mymismo');
  const agenda={updated:"2026-11-28T00:00:00Z", summits:{"2027-winter":{name:"2027 Winter Summit", dates:"January 11–14, 2027", grid:{sessions:[]}}}};
  const T=Date.parse("2027-01-13T15:00:00Z");
  const survey={summit:"2027-winter",
    sessions:{count:3, responses:[
      {answers:{q1:["Opening General Session","AI Panel","Keynote"], q2:"Exceeded Expectations", q3:"Yes", q4:"=HYPERLINK(\"x\") more on data"}, at:T},
      {answers:{q1:["AI Panel","Keynote"], q2:"Met Expectations", q3:"Somewhat"}, at:T+1000},
      {answers:{q1:["AI Panel"], q2:"Met Expectations", q3:"Yes", q4:"A panel on \"eNotes\", please"}, at:T+2000}]},
    experience:{count:2, responses:[
      {answers:{mode:"In Person", q1:"Very Satisfied", q2:"Yes", q4:{Panels:5, Workgroups:4, "Networking opportunities":"NA", "Collaboration with industry partners":3, Workshops:4}, q5:"Data Standards COP", q6:"More coffee"}, at:T},
      {answers:{mode:"Virtually", q1:"Neutral", q2:"No", q2why:"Audio dropped out", q3:"Pro: no travel. Con: audio", q4:{Panels:3, Workgroups:"NA", "Networking opportunities":"NA", "Collaboration with industry partners":5, Workshops:2}}, at:T+5000}]},
    drawing:["win.one@example.com","Win.One@example.com","second@example.com"]};
  let code=403; const calls=[], sends=[]; const realFetch=window.fetch;
  window.fetch=(u,o)=>{ const s=String(u);
    if(/summit-agenda\/agenda\.json$/.test(s)) return Promise.resolve(new Response(JSON.stringify(agenda),{status:200}));
    if(/\/mymismo\/staff\/survey\?/.test(s)){ calls.push({u:s, method:(o&&o.method)||"GET", auth:o&&o.headers&&o.headers.Authorization}); return Promise.resolve(new Response(code===200?JSON.stringify(survey):'{"error":"NOT_ALLOWED"}',{status:code})); }
    if(/\/mymismo\//.test(s)){ if(o && o.method==="POST") sends.push(s); return Promise.resolve(new Response('{"error":"NOT_FOUND"}',{status:404})); }
    return realFetch(u,o); };
  const tabBtn=()=>pg.querySelector('[data-mym-sub="survey"]');
  /* no sign-in: nothing is asked */
  delete window.ResourcesSession; await svyLoad(true); out.noTokenNoCall=calls.length===0 && !svyOn();
  window.ResourcesSession={token:()=>"test-token", current:()=>({email:"jcritchley@mismo.org"})};
  await myaLoad(true); await wait(50);
  /* 403 (not in alertSenders) and 404 (relay request 21 not live): hidden */
  await svyLoad(true); go("mymismo"); await wait(60); renderMyMISMO();
  out.hidden403=!svyOn() && !tabBtn() && calls.length===1 && /survey\?summit=2027-winter$/.test(calls[0].u) && calls[0].auth==="Bearer test-token";
  code=404; await svyLoad(true); renderMyMISMO(); out.hidden404=!svyOn() && !tabBtn();
  go("results"); await wait(100); out.noCard=!document.querySelector('[data-rs-open="mymismo"]') || !!MYM.stats.data;
  /* live */
  code=200; await svyLoad(true); go("mymismo"); await wait(60);
  out.tab=!!tabBtn(); tabBtn().click(); await wait(80);
  const txt=pg.innerText;
  out.tiles=/3\s*General Sessions responses/.test(txt) && /2\s*Summit Experience responses/.test(txt) && /2\s*in the gift card drawing/.test(txt);
  const bars=[...pg.querySelectorAll('.svy-q')].map(q=>q.innerText);
  out.top3=/AI Panel\s+3 votes/.test(bars[0]) && /Keynote\s+2 votes/.test(bars[0]) && /Opening General Session\s+1 vote\b/.test(bars[0]) && bars[0].indexOf("AI Panel")<bars[0].indexOf("Keynote");
  out.q2=/Exceeded Expectations\s+1 · 33%/.test(bars[1]) && /Met Expectations\s+2 · 67%/.test(bars[1]) && /Fell Short of Expectations\s+0 · 0%/.test(bars[1]);
  out.q3=/Somewhat\s+1 · 33%/.test(bars[2]);
  out.q4list=/eNotes/.test(bars[3]) && /HYPERLINK/.test(bars[3]);
  out.mode=/In Person\s+1 · 50%/.test(bars[4]) && /Virtually\s+1 · 50%/.test(bars[4]);
  out.sat=/Very Satisfied\s+1/.test(bars[5]) && /Neutral\s+1/.test(bars[5]) && /2027 Winter Summit/.test(bars[5]);
  out.rec=/No\s+1 · 50%/.test(bars[6]) && /Audio dropped out/.test(bars[6]);
  out.virt=/Pro: no travel/.test(bars[7]);
  out.ratings=/Panels\s+4\.00/.test(bars[8]) && /Workgroups\s+4\.00/.test(bars[8]) && /Networking opportunities\s+—/.test(bars[8]) && /Collaboration with industry partners\s+4\.00/.test(bars[8]) && /Workshops\s+3\.00/.test(bars[8]) && /NA is left out of the average/.test(bars[8]);
  out.q5q6=/Data Standards COP/.test(bars[9]) && /More coffee/.test(bars[10]);
  out.noEmailsShown=!/example\.com/.test(pg.innerText);
  /* CSV */
  const csvS=svyCsvText(survey,"sessions"), csvE=svyCsvText(survey,"experience");
  out.csv=csvS.split("\r\n").length===4 && /^"Answered","Top 3 Pick 1"/.test(csvS) && /"'=HYPERLINK\(""x""\) more on data"/.test(csvS) && /"A panel on ""eNotes"", please"/.test(csvS)
    && /"Panels \(1-5\)"/.test(csvE) && /"NA"/.test(csvE) && !/example\.com/.test(csvS+csvE);
  let saved=null; const realSave=window.saveBlob; window.saveBlob=async(bl,name)=>{ saved={name, text:await bl.text()}; };
  document.getElementById('svy-csv-e').click(); await wait(80);
  out.csvFile=!!saved && saved.name==="2027 Winter Summit Summit Experience Survey.csv" && /Audio dropped out/.test(saved.text);
  /* Draw a Winner: one entry (duplicates folded), shown only here, nothing sent */
  const before=sends.length, nCalls=calls.length;
  document.getElementById('svy-draw').click(); await wait(40);
  const w=document.getElementById('svy-win'); out.draw=!!w && ["win.one@example.com","second@example.com"].includes(w.textContent) && /from 2 entries/.test(pg.innerText) && sends.length===before && calls.length===nCalls;
  out.drawNotStored=!JSON.stringify(S).includes(w.textContent) && !JSON.stringify(localStorage).includes(w.textContent);
  document.getElementById('svy-hide').click(); await wait(30); out.hide=!document.getElementById('svy-win');
  /* Send Survey Reminder fills Summit Alerts; nothing is sent */
  document.getElementById('svy-remind').click(); await wait(120);
  out.remind=MYM.sub==="alerts" && document.getElementById('mya-t').value==="Tell Us How It Went" && /2027 Winter Summit/.test(document.getElementById('mya-b').value)
    && MYA.draft.msg.blocks.some(x=>x.t==="go" && x.page==="survey-sessions") && MYA.draft.msg.blocks.some(x=>x.t==="go" && x.page==="survey-experience")
    && msgProbCount(msgCheck(MYA.draft.msg))===0 && sends.length===before;
  /* Results: the counts */
  go("results"); await wait(120);
  const card=document.querySelector('[data-rs-open="mymismo"]'); out.card=!!card && /5/.test(card.innerText) && /survey/i.test(card.innerText);
  card.click(); await wait(200); const pb=document.getElementById('pane-body').innerText;
  out.rail=/Summit Survey Responses/.test(pb) && /2027 Winter Summit\s+3\s+2\s+2/.test(pb);
  closePane(true);
  /* access taken away: hidden again */
  code=403; await svyLoad(true); await wait(40); go("mymismo"); await wait(40); out.hiddenAgain=!svyOn() && !tabBtn() && RS_ORDER.indexOf("mymismo")<0;
  window.saveBlob=realSave; window.fetch=realFetch; delete window.ResourcesSession;
  out.ok=Object.values(out).every(v=>v===true); return out; });
console.log(JSON.stringify(r), errs.length?errs:"errors []"); if(errs.length) r.ok=false;
await b.close(); process.exit(r.ok?0:1);})();
