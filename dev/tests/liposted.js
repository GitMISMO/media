// Posted everywhere it belongs (Dec 29, 2026; Jonna: "once amy has posted something on linkedin, it's reflecting it as
// posted in all related places"): a MISMO Matters draft Amy reworded is matched to her post even after the read had
// added the post on its own (that copy is folded into the draft, not counted twice); a Mic'd Up episode with no air
// date is matched by its guest near the day YouTube published it; a summit session graphic shows Posted once the
// page has a post naming its speakers.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:900}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/live.html#linkedin');await p.waitForTimeout(2500);
const r=await p.evaluate(async()=>{ const wait=ms=>new Promise(r=>setTimeout(r,ms)); const out={};
  const m=document.getElementById("mn-pop"); if(m) m.remove();
  await put("editions","2026-11x",{month:"2026-11",dates:{publish:"2026-11-19"}});
  await put("pieces","li-mm-x-member",{channel:"linkedin",kind:"MISMO Matters",fromEdition:"2026-11x",status:"review",date:"",title:"Member Highlight",
    copy:"This month’s MISMO Matters Member Highlight features Veros Real Estate Solutions, a Corporate level MISMO member and trusted innovator in mortgage technology. Veros combines predictive analytics and data to help lenders."});
  await put("pieces","li-mm-x-cert",{channel:"linkedin",kind:"MISMO Matters",fromEdition:"2026-11x",status:"review",date:"",title:"Certifications",copy:"Certifications awarded this month across eMortgage and FRAME programs"});
  /* the read had already added Amy's post on its own */
  await put("pieces","li-900",{channel:"linkedin",kind:"Other",title:"In this month's MISMO Matters",copy:"x",status:"done",date:"2026-11-24",postedUrl:"https://www.linkedin.com/feed/update/urn:li:share:900/",liUrn:"urn:li:share:900",source:"LinkedIn page (read automatically)",impressions:10});
  await put("pieces","li-901",{channel:"linkedin",kind:"Mic'd Up",title:"What if lenders",copy:"x",status:"done",date:"2026-12-23",postedUrl:"https://www.linkedin.com/feed/update/urn:li:share:901/",liUrn:"urn:li:share:901",source:"LinkedIn page (read automatically)"});
  await put("episodes","s9ep006",{num:6,season:"9",airDate:"",title:"MCD Adoption",guests:"Jeremy Windham",youtubeUrl:"https://youtu.be/k4X9mjUNzwQ"});
  await put("episodes","s9ep007",{num:7,season:"9",airDate:"",title:"Later",guests:"Someone Else",youtubeUrl:"https://youtu.be/zzzzzzzzzzz"});
  S.feeds.youtube=Object.assign({}, S.feeds.youtube||{}, {videos:Object.assign({}, (S.feeds.youtube||{}).videos||{}, {"k4X9mjUNzwQ":{title:"Mic'd Up Ep. 6",published:"2026-12-22"}, "zzzzzzzzzzz":{title:"Later",published:"2027-03-01"}})});
  await wait(300);
  const now=new Date().toISOString();
  S.linkedin={
    "post-900":{id:"post-900",urn:"urn:li:share:900",url:"https://www.linkedin.com/feed/update/urn:li:share:900/",date:"2026-11-24",at:"2026-11-24T15:00:00Z",impressions:700,clicks:9,likes:20,comments:1,shares:2,
      text:"In this month's MISMO Matters, we're spotlighting @[Veros Real Estate Solutions](urn:li:organization:1) Veros Solutions, a Corporate Level MISMO member and a trusted innovator in mortgage technology. Veros combines predictive analytics and data for lenders."},
    "post-901":{id:"post-901",urn:"urn:li:share:901",url:"https://www.linkedin.com/feed/update/urn:li:share:901/",date:"2026-12-23",at:"2026-12-23T15:00:00Z",impressions:300,
      text:"What if lenders could test their own loans for compliance issues? On this episode of MISMO Mic'd Up, Brian Vieaux talks with @[Jeremy Windham, CMEM](urn:li:person:2) about the Mortgage Compliance Dataset."},
    "post-902":{id:"post-902",urn:"urn:li:share:902",url:"https://www.linkedin.com/feed/update/urn:li:share:902/",date:"2026-12-21",at:"2026-12-21T15:00:00Z",
      text:"What would it take to get eNotes to 25% of the market? At the MISMO Winter Summit, MISMO's Jonathan Kearns sits down with Christopher McEntee of @[ICE](urn:li:organization:3)."},
    "_run":{id:"_run",at:now,ok:true,lastOk:now,posts:3}
  };
  LOADED.add("linkedin"); LI_API.done="";
  await liSync(); await wait(600);
  const mb=S.pieces["li-mm-x-member"], ep=S.episodes.s9ep006;
  out.draftPosted=mb.status==="done" && mb.liUrn==="urn:li:share:900" && mb.impressions===700 && mb.date==="2026-11-24";
  out.copyFolded=S.pieces["li-900"].sameAs==="pieces/li-mm-x-member" && !vals("pieces").some(q=>q.id==="li-900");
  out.otherDraftUntouched=S.pieces["li-mm-x-cert"].status==="review" && !S.pieces["li-mm-x-cert"].liUrn;
  out.episode=ep.linkedinDone===true && ep.liUrn==="urn:li:share:901" && ep.linkedinDate==="2026-12-23" && /share:901/.test(ep.linkedinUrl);
  out.episodeCopyFolded=S.pieces["li-901"].sameAs==="episodes/s9ep006";
  out.otherEpisodeUntouched=!S.episodes.s9ep007.linkedinDone;
  out.notReAdded=!vals("pieces").some(q=>q.id!=="li-mm-x-member" && q.liUrn==="urn:li:share:900");
  const before=JSON.stringify(S.pieces)+JSON.stringify(S.episodes); LI_API.done=""; await liSync(); await wait(300);
  out.idempotent=JSON.stringify(S.pieces)+JSON.stringify(S.episodes)===before;
  /* session graphics */
  const ses={key:"nola|gs|1",title:"The Drive to 25: Accelerating eNote Adoption",date:"2027-01-12",sig:"a",people:[{name:"Chris McEntee",hasPhoto:true},{name:"Jonathan Kearns",hasPhoto:true}]};
  const ses2={key:"nola|gs|2",title:"Servicing Unhinged",date:"2027-01-12",sig:"b",people:[{name:"Seth Sprague",hasPhoto:true},{name:"Courtney Thompson",hasPhoto:true}]};
  const ses3={key:"nola|gs|3",title:"Quantum",date:"2027-01-12",sig:"c",people:[{name:"Dr. Daniel Conway",hasPhoto:false}]};
  const st=sgState(ses), st2=sgState(ses2);
  out.sessionPosted=st.k==="posted" && /Posted/.test(st.label) && /share:902/.test(st.url);
  out.sessionNotPosted=st2.k==="review";
  out.headshotStillWaits=sgState(ses3).k==="wait";
  out.lastName=sgLast("Dr. Daniel G. Conway")==="conway" && sgLast("Tony Turner, CMB, CML")==="turner";
  out.ok=Object.values(out).every(v=>v===true); return out; });
console.log(JSON.stringify(r), errs.length?errs:"errors []"); if(errs.length) r.ok=false;
await b.close(); process.exit(r.ok?0:1);})();
