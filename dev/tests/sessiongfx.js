// Session Graphics for LinkedIn (CN-137 from Summit HQ, Dec 1, 2026): each General Session or Workshop segment marked
// Final in Summit HQ (feed-session-graphics) gets a 1200 x 1200 LinkedIn graphic on its Summit's page. A speaker without
// a headshot holds it as waiting. Approve records the sig; a new sig shows as Changed. Entries leave when Summit HQ
// takes them out. System Health lists the feed.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:900}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/live.html');await p.waitForTimeout(2500);
const r=await p.evaluate(async()=>{ const wait=ms=>new Promise(r=>setTimeout(r,ms)); const out={};
  if(typeof sessionGraphicsCard!=="function") return {ok:true, skipped:"no session graphics in this build"};
  document.querySelectorAll('[id^=mn-pop]').forEach(e=>e.remove());
  const dot="data:image/gif;base64,R0lGODlhAQABAIAAAHS/6wAAACwAAAAAAQABAAACAkQBADs=";
  const sm={id:"2027-winter", name:"2027 Winter Summit", city:"New Orleans", dates:"January 11–14, 2027"};
  const feed={updatedAt:new Date().toISOString(), sessions:{
    "2027-winter|gs-a":{summit:sm, part:"General Sessions", day:"Tuesday", date:"2027-01-12", start:"9:00 AM", end:"10:00 AM", kind:"Panel", title:"AI Governance in Practice", sponsor:"Test Sponsor", sponsors:["Test Sponsor","Second Sponsor"],
      people:[{id:"p1",name:"Pat Lee",title:"Chief Data Officer",company:"Acme Lending",role:"Moderator",photo:"photo-p1",hasPhoto:true},{id:"p2",name:"Sam Roe",title:"VP",company:"Beta Bank",photo:"photo-p2",hasPhoto:true}], sig:"s1", final:true},
    "2027-winter|wk-b":{summit:sm, part:"Workshop", day:"Monday", date:"2027-01-11", start:"1:00 PM", end:"2:00 PM", title:"FRAME Hands-On", people:[{id:"p3",name:"Kim Doe",title:"Director",company:"Gamma",hasPhoto:false}], sig:"t1", final:true}}};
  window.__hqSessionGraphics=()=>Promise.resolve(JSON.parse(JSON.stringify(feed)));
  window.__hqSummitPhoto=()=>Promise.resolve(dot);
  SG.feed=null; SG.at=0; SG.img={}; SG.photo={}; delete S.settings["session-graphics"];
  SM.id="2027-winter"; go("summits"); renderSummits(); await wait(600); renderSummits(); await wait(1500);
  const card=()=>document.querySelector("#page-summits .sgc");
  out.card=!!card() && /Session Graphics for LinkedIn/.test(card().innerText);
  const items=()=>[...card().querySelectorAll(".sg-i")];
  out.order=items().length===2 && /FRAME Hands-On/.test(items()[0].innerText);   /* by date */
  out.waiting=/Waiting for Kim Doe's headshot/.test(items()[0].innerText) && !items()[0].querySelector("[data-sgdl]");
  const im=card().querySelector('[data-sgimg="2027-winter|gs-a"]');
  out.drawn=!!im && /^data:image\/png/.test(im.getAttribute("src")||"") && /Ready to Review/.test(items()[1].innerText);
  const u=await sgImage(sgEntries().find(x=>x.key==="2027-winter|gs-a")); const img=new Image(); await new Promise(r=>{ img.onload=r; img.src=u; }); out.size=img.width===1200 && img.height===1200;
  out.sponsors=typeof sgSponsors==='function' && sgSponsors({sponsors:['A','B'],sponsor:'A'}).join('|')==='A|B' && sgSponsors({sponsor:'A'}).join('|')==='A' && sgSponsors({sponsors:[],sponsor:'A'}).join('|')==='A' && !sgSponsors({}).length;
  window.__sgPng=u;
  card().querySelector('[data-sgok="2027-winter|gs-a"]').click(); await wait(400);
  const ap=((S.settings["session-graphics"]||{}).approved||{})["2027-winter|gs-a"];
  out.approved=!!ap && ap.sig==="s1" && /Approved by/.test(card().innerText);
  /* a change in Summit HQ: new sig, made again, Changed Since Approved */
  feed.sessions["2027-winter|gs-a"].sig="s2"; feed.sessions["2027-winter|gs-a"].title="AI Governance in Practice, Updated";
  await sgLoad(true); await wait(800);
  out.changed=/Changed Since Approved/.test(card().innerText) && /Updated/.test(card().innerText);
  /* taken out in Summit HQ: gone from the list, listed as set aside */
  delete feed.sessions["2027-winter|gs-a"]; await sgLoad(true); await wait(500); renderSummits(); await wait(100);
  /* (checked a few times: a late update from the stand-in save relay can briefly replace the settings) */
  out.gone=false; for(let i=0;i<10 && !out.gone;i++){ renderSummits(); await wait(150); out.gone=items().length===1 && /set aside/.test(card().innerText); if(!out.gone) await wait(250); }
  /* System Health */
  const h=hhSessionGraphics(); out.health=!!h && h.level==="ok";
  delete S.settings["session-graphics"];
  out.ok=Object.values(out).every(v=>v===true); return out; });
console.log(JSON.stringify(r), errs.length?errs:"errors []"); if(errs.length) r.ok=false;
if(process.env.SG_SHOT){ const u=await p.evaluate(()=>window.__sgPng); require('fs').writeFileSync(process.env.SG_SHOT, Buffer.from(u.split(',')[1],'base64')); }
await b.close(); process.exit(r.ok?0:1);})();
