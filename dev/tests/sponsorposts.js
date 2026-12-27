// Sponsor Posts (Amy, through Jonna Dec 9, 2026): every approved summit sponsorship for an upcoming summit gets its own
// LinkedIn post on the LinkedIn page, with a graphic (logo, level, summit), Ready for Review for Amy; Kelly's quote goes
// into the post; a post is made once only. Session Graphics from Summit HQ also show on the LinkedIn page (CN-137).
// The Sponsorship Portal and Summit HQ are stand-ins here: nothing is read from or sent anywhere.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:900}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
/* the made-up summits are in January 2027, so the page's clock starts in December 2026 whatever today is (CN-280) */
await p.clock.install({time:new Date('2026-12-10T12:00:00-05:00')});
await p.goto('file://'+process.cwd()+'/live.html#linkedin');await p.waitForTimeout(2500);
const r=await p.evaluate(async()=>{ const wait=ms=>new Promise(r=>setTimeout(r,ms)); const out={};
  /* a logo in the Image Library for one sponsor (a small PNG drawn here) */
  const c=document.createElement("canvas"); c.width=300; c.height=120; const g=c.getContext("2d"); g.fillStyle="#1a8fe3"; g.fillRect(0,0,300,120);
  S.images["img-test-acme"]={id:"img-test-acme", name:"Acme Lending Logo", campaign:"logos", company:"Acme Lending", url:c.toDataURL("image/png"), w:300, h:120};
  const apps=[
    {id:"sp-a1", appNo:"SP-201", company:"Acme Lending", event:"Winter 2027", status:"Paid", level2027:"GOLD"},
    {id:"sp-a2", appNo:"SP-202", company:"Beta Data Co", event:"2027 Series", status:"Approved", level2027:"SILVER", custom:[{s:"Winter",tier:"GOLD"},{s:"Spring",tier:"SILVER"}]},
    {id:"sp-a3", appNo:"SP-150", company:"Old Sponsor", event:"Winter 2026", status:"Paid", level2026:"GOLD"},
    {id:"sp-a4", appNo:"SP-203", company:"Not Yet", event:"Spring 2027", status:"Submitted", level2027:"BRONZE"}];
  window.__hqSponsors=async()=>apps.map(x=>Object.assign({}, x));
  /* the picture store, so the graphic can be saved (it's switched off in the test copy) */
  const hadAssets=ASSETS; ASSETS={upload:async f=>({sizeBytes:f.size, contentType:f.type, assetId:"asset-"+Math.random().toString(36).slice(2)})};
  window.__hqSessionGraphics=async()=>({updatedAt:"2026-12-09T17:00:00Z", sessions:{"nola|gs-test":{summit:{id:"nola",name:"2027 Winter Summit",city:"New Orleans",dates:"January 11–14, 2027"}, part:"General Sessions", kind:"Presentation", day:"Tuesday", date:"2027-01-12", start:"10:00", end:"10:45", title:"Lender Roundtable: A Test", people:[{name:"Pat Example", hasPhoto:false}], sig:"s1", final:"2026-12-09T04:00:00Z"}}});
  SG.at=0; await sgLoad(true);
  delete S.settings["sponsor-posts"];
  await sppSync(true); await wait(300);
  const p1=S.pieces["li-sp-sp-a1"], p2=S.pieces["li-sp-sp-a2"];
  out.made=!!p1 && !!p2 && !S.pieces["li-sp-sp-a3"] && !S.pieces["li-sp-sp-a4"];
  out.fields=!!p1 && p1.channel==="linkedin" && p1.kind==="Sponsor Highlight" && p1.status==="review" && !p1.date && p1.owner==="Kelly" && p1.sponsorApp==="sp-a1" && p1.sponsorAppNo==="SP-201" && p1.sponsorSummit==="Winter 2027" && p2.sponsorSummit==="";
  out.words=!!p1 && /^Thank you to Acme Lending for sponsoring the 2027 Winter Summit as a Gold Sponsor!/.test(p1.copy) && /January 11–14, 2027/.test(p1.copy) && /InterContinental New Orleans/.test(p1.copy);
  out.series=!!p2 && /2027 MISMO Summit Series/.test(p2.copy) && /Gold Sponsor \(Winter\), Silver Sponsor \(Spring\)/.test(p2.copy) && /Salt Lake City/.test(p2.copy) && !/Fall/.test(p2.copy);
  const im=p1 && S.images[p1.imageId];
  out.graphic=!!im && im.campaign==="linkedin" && im.w===1080 && im.h===1080;
  out.needsLogo=!!p2 && !p2.imageId && p2.needsLogo===true;
  out.portal=(()=>{ const e=sbEntries()["li-sp-sp-a1"]; return !!e && e.appNo==="SP-201" && e.benefit==="linkedin" && e.status==="planned"; })();
  /* the card lists them; the session graphics show on the LinkedIn page too */
  go("linkedin"); await wait(300); renderLinkedin(); await wait(200);
  out.card=document.querySelectorAll('#spp-card tr[data-spprow]').length===2 && /Sponsor Posts/.test(document.querySelector('#spp-card h2').textContent);
  out.sessionCard=!!document.querySelector('#page-linkedin .sgc') && /Lender Roundtable: A Test/.test(document.querySelector('#page-linkedin .sgc').textContent) && /2027 Winter Summit/.test(document.querySelector('#page-linkedin .sgc').textContent);
  /* Kelly's quote goes into the post, and an approved post goes back to Amy */
  await put("pieces", p1.id, Object.assign({}, S.pieces[p1.id], {status:"ready", approvedBy:"Amy Moses"})); await wait(400);
  sppOpen(p1.id); await wait(300);
  out.quoteBox=!!document.querySelector('#pane-body #f-quote');
  document.querySelector('#pane-body #f-quote').value="“We're proud to support MISMO.” – Pat Lee, CEO, Acme Lending";
  document.getElementById("pf-save").click(); await wait(400);
  const q=S.pieces[p1.id];
  out.quoteIn=/We're proud to support MISMO/.test(q.copy) && /Gold Sponsor!\n\n“We're proud/.test(q.copy) && q.quote.length>10;
  out.backToAmy=q.status==="review" && !q.approvedBy;
  /* made once: a deleted post isn't made again */
  delete S.pieces["li-sp-sp-a2"]; await sppSync(true); await wait(200);
  out.notRemade=!S.pieces["li-sp-sp-a2"] && !!S.pieces["li-sp-sp-a1"];
  out.health=!!hhSponsorPosts();
  closePane(true); ASSETS=hadAssets;
  ["li-sp-sp-a1"].forEach(k=>delete S.pieces[k]); delete S.images["img-test-acme"]; delete S.settings["sponsor-posts"];
  /* the card collapses (Jonna, Dec 15, 2026: the arrow turned but the list stayed open) */
  go("linkedin"); await wait(100); renderLinkedin(); await wait(100);
  const sb=()=>document.querySelector("#spp-body"), shown=()=>!!sb() && getComputedStyle(sb()).display!=="none";
  const was=shown(); document.querySelector("#spp-tog").click(); await wait(50); const hid=!shown(); document.querySelector("#spp-tog").click(); await wait(50);
  out.collapses=was && hid && shown();
  out.ok=Object.values(out).every(v=>v===true); return out; });
console.log(JSON.stringify(r), errs.length?errs:"errors []"); if(errs.length) r.ok=false;
await b.close(); process.exit(r.ok?0:1);})();
