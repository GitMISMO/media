// MyMISMO › Next Summit (CN-098, approved by Jonna Nov 28, 2026; moved from Summit HQ). The website agenda and the
// relay are stand-ins here: nothing is sent anywhere. Checks: the next summit shows read only from upcoming; no
// upcoming = a plain note; Summit HQ's carried value shows until MISMO Media has a record; Announce Now, Announce At
// (future only) and Take Back save the collection nextsummit {summit, announced, announceAt, who, log}; Take Back keeps
// the record; Cancel on the question changes nothing; the ready-made MISMO News and Updates notification only fills
// Send an Update (nothing is sent); the card is the same as what .github/next-summit.mjs publishes.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:900}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/live.html');await p.waitForTimeout(2500);
const r=await p.evaluate(async()=>{ const wait=ms=>new Promise(r=>setTimeout(r,ms)); const out={};
  document.querySelectorAll('[id^=mn-pop]').forEach(e=>e.remove());
  const pg=document.getElementById('page-mymismo');
  const UP={id:"spring-2027", name:"2027 Spring Summit", city:"Salt Lake City", venue:"Grand America Hotel", dates:"May 3–6, 2027", first:"2027-05-03", last:"2027-05-06", register:"https://www.mismo.org/events/spring-2027", announced:null, announceAt:null};
  const agenda={updated:"2026-11-25T00:00:00Z", summits:{nola:{name:"2027 Winter Summit", dates:"January 11–14, 2027", grid:{sessions:[]}}}};
  const calls=[]; const realFetch=window.fetch;
  window.fetch=(u,o)=>{ const s=String(u);
    if(/summit-agenda\/agenda\.json$/.test(s)) return Promise.resolve(new Response(JSON.stringify(agenda),{status:200}));
    if(/\/mymismo\/push\/ready$/.test(s)) return Promise.resolve(new Response('{"ok":true}',{status:200}));
    if(/\/mymismo\/push\//.test(s)){ calls.push(s); return Promise.resolve(new Response('{"ok":true,"sent":1}',{status:200})); }
    if(/\/mymismo\/staff\//.test(s)) return Promise.resolve(new Response('{"error":"NOT_ALLOWED"}',{status:403}));
    return realFetch(u,o); };
  window.ResourcesSession={token:()=>"test-token", current:()=>({email:"jcritchley@mismo.org"})};
  await mymLoad(true); await myaLoad(true);
  go("mymismo"); await wait(60);
  out.tab=!!pg.querySelector('[data-mym-sub="next"]');
  MYM.sub="next"; renderMyMISMO(); await wait(20);
  out.noUpcoming=/has no next summit yet/.test(pg.innerText) && !document.getElementById('nxs-now');
  /* Summit HQ publishes upcoming (it still carries an Announce At from before the move) */
  agenda.upcoming=Object.assign({}, UP, {announceAt:"2030-02-23T15:30:00Z"}); await myaLoad(true); await wait(40);
  const txt=()=>pg.innerText;
  out.facts=/2027 Spring Summit/.test(txt()) && /May 3–6, 2027/.test(txt()) && /Grand America Hotel, Salt Lake City/.test(txt()) && !!pg.querySelector('a[href="https://www.mismo.org/events/spring-2027"]') && !pg.querySelector('.nxs-facts input');
  out.carried=/Set/.test(document.getElementById('nxs-status').textContent) && /set in Summit HQ/.test(txt());
  /* Cancel on the question: nothing changes */
  window.confirm=()=>false; document.getElementById('nxs-now').click(); await wait(80);
  out.cancelKeeps=!S.nextsummit["spring-2027"];
  /* Announce Now */
  window.confirm=()=>true; document.getElementById('nxs-now').click(); await wait(300);
  const rec=()=>S.nextsummit["spring-2027"];
  out.announced=!!rec() && !!rec().announced && rec().announcedBy==="jcritchley@mismo.org" && rec().announceAt==="2030-02-23T15:30:00.000Z" && rec().summit==="spring-2027" && rec().log.length===1 && rec().log[0].what==="Announced" && !!__MOCK.D.nextsummit && !!__MOCK.D.nextsummit["spring-2027"];
  out.shownAnnounced=/Announced/.test(document.getElementById('nxs-status').textContent) && !document.getElementById('nxs-now') && !!document.getElementById('nxs-back') && /is announced/.test(document.getElementById('nxs-msg').textContent);
  /* Take Back: both cleared, the record and its log kept */
  document.getElementById('nxs-back').click(); await wait(300);
  out.takenBack=!!rec() && rec().announced===null && rec().announceAt===null && rec().log.length===2 && rec().log[1].what==="Taken back" && /Not Announced/.test(document.getElementById('nxs-status').textContent) && !document.getElementById('nxs-back');
  /* Announce At: a time already past is refused; a future time is saved */
  const at=document.getElementById('nxs-at'); at.value="2020-01-01T09:00"; document.getElementById('nxs-set').click(); await wait(80);
  out.pastRefused=rec().announceAt===null && /already passed/.test(document.getElementById('nxs-msg').textContent);
  document.getElementById('nxs-at').value="2031-05-04T10:15"; document.getElementById('nxs-set').click(); await wait(300);
  out.setAt=rec().announceAt===new Date("2031-05-04T10:15").toISOString() && rec().announced===null && rec().announceAtBy==="jcritchley@mismo.org" && /Set/.test(document.getElementById('nxs-status').textContent) && !!document.getElementById('nxs-clear') && !!document.getElementById('nxs-now');
  /* a set time that has passed counts as announced (MyMISMO reads the time itself) */
  out.passedLive=nxsNow({id:"x", announceAt:"2020-01-01T00:00:00Z"}).live===true && nxsNow({id:"x"}).live===false;
  document.getElementById('nxs-clear').click(); await wait(300);
  out.cleared=rec().announceAt===null && rec().log.length===4 && /History/.test(txt());
  /* the ready-made notification only fills Send an Update */
  document.getElementById('nxs-news').click(); await wait(120);
  const d=MYU.draft;
  out.newsDraft=MYM.sub==="update" && d.title==="Announcing the 2027 Spring Summit" && /Registration is open/.test(d.body) && d.ref==="next-summit-spring-2027" && d.msg.blocks.some(x=>x.t==="btn" && x.url===UP.register) && document.getElementById('myu-t').value===d.title && msgCheck(d.msg).head.length===0;
  out.nothingSent=calls.length===0;
  window.fetch=realFetch; delete window.ResourcesSession;
  out.ok=Object.values(out).every(v=>v===true); return out; });
console.log(JSON.stringify(r), errs.length?errs:"errors []"); if(errs.length) r.ok=false;
await b.close(); process.exit(r.ok?0:1);})();
