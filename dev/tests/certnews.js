// New certifications from the CMS (Nov 21, 2026): resources.mismo.org/certified/new-certifications.json becomes one
// draft line per certification (tracked by slug + program + product + certifiedOn), first certifications highlighted,
// for Jonna to approve into the Certifications section of MISMO Matters. Nothing is sent or posted.
// New providers only (Jonna, Nov 21) for first certifications: a company's first MISMO certification of any kind.
// Snapdocs' first RON certification isn't new when Snapdocs renews eVault, and Docutech isn't new when it renews eClosing.
// CN-342 (Dec 6, 2026) replaced that: a company's first certification in another program is drafted too, for the
// edition of the month it was completed in while unsent; one whose edition went out is set aside, not drafted.
// Renewals (CN-340, Dec 6, 2026): each renewal is drafted for the edition of the month it was completed in, while unsent,
// and reads as words from the CMS's renewalNumber and certifiedSince ("6th renewal · certified since September 2020").
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:900}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/live.html#matters');await p.waitForTimeout(2500);
const r=await p.evaluate(async()=>{ const wait=ms=>new Promise(r=>setTimeout(r,ms)); const out={};
  const m=document.getElementById("mn-pop"); if(m) m.remove();
  const feed={note:"x", updated:"2026-11-21", certifications:[
    {org:"Docutech",slug:"docutech",program:"eVault",product:"Solex eVault",first:true,type:"First certification",certifiedOn:"2026-11-20"},
    {org:"Aven",slug:"aven",program:"RON",product:"Aven Remote Online Notarization Software",first:false,type:"Renewal 6",renewalNumber:6,certifiedSince:"2020-09-15",certifiedOn:"2026-11-19"},
    {org:"Actualize Consulting",slug:"actualize-consulting",program:"FRAME",product:null,first:true,type:"First certification",certifiedOn:"2026-10-12"},
    {org:"Guidehouse",slug:"guidehouse",program:"Consultant",product:"Consultant",first:false,type:"Renewal 1",certifiedOn:"2026-08-07",newField:"the CMS may add fields"},
    {org:"Crittora",slug:"crittora",program:"FRAME",product:null,first:true,type:"First certification",certifiedOn:"2026-10-12"},
    {org:"Falcon Capital Advisors LLC",slug:"falcon-capital-advisors-llc",program:"FRAME",product:null,first:true,type:"First certification",certifiedOn:"2026-10-12"},
    {org:"TReX (Tidgewell Results Experience)",slug:"trex-tidgewell-results-experience",program:"FRAME",product:null,first:true,type:"First certification",certifiedOn:"2026-10-12"},
    {org:"Viant Eye",slug:"viant-eye",program:"Consultant",product:"Viant Eye",first:false,type:"Renewal",certifiedOn:"2026-08-07"},
    {org:"Docutech",slug:"docutech",program:"eClosing",product:"Solex eClosing",first:false,type:"Renewal 2",certifiedOn:"2026-09-02"},
    {org:"Snapdocs",slug:"snapdocs",program:"RON",product:"Snapdocs RON",first:true,type:"First certification",certifiedOn:"2026-11-12"},
    {org:"Snapdocs",slug:"snapdocs",program:"eVault",product:"Snapdocs eVault",first:false,type:"Renewal 1",certifiedOn:"2026-07-15"},
    {org:"Take Three Technologies",slug:"take-three-technologies",program:"RON",product:"Take Three RON",first:true,type:"First certification",certifiedOn:"2026-11-10"},
    {org:"Brand New Co",slug:"brand-new-co",program:"eNote",product:"X",first:true,newProvider:false,type:"First certification",certifiedOn:"2026-11-09"},
    {org:"Snapdocs",slug:"snapdocs",program:"eNote",product:"Snapdocs eNote",first:true,type:"First certification",certifiedOn:"2026-11-19"}]};
  const real=window.fetch; window.fetch=(u,o)=>String(u).indexOf("/certified/new-certifications.json")>=0 ? Promise.resolve(new Response(JSON.stringify(feed),{status:200,headers:{"Content-Type":"application/json"}})) : real(u,o);
  /* an edition that went out with Crittora in its Certifications list */
  const eds=editionsSorted(); const sent=eds[0]; sent.dates=Object.assign({},sent.dates,{publish:"2026-11-18"});
  S.sections[sent.month+"__cert"]=Object.assign({id:sent.month+"__cert",month:sent.month,key:"cert"},S.sections[sent.month+"__cert"]||{},{certProgram:"frame",certItems:[{name:"Crittora",path:""},{name:"Falcon Capital Advisors",path:""},{name:"Tidgewell Results eXperience",path:""},{name:"Viant Eye",path:""}]});
  LOADED.add("certnews"); CN.at=0;
  /* a renewal the old rule (Nov 21) set aside: back as a draft for the edition of its month (CN-340, Dec 6, 2026) */
  const avenId=cnId(feed.certifications[1]);
  await put("certnews",avenId,{key:cnKey(feed.certifications[1]),org:"Aven",slug:"aven",program:"RON",product:feed.certifications[1].product,first:false,type:"Renewal 6",certifiedOn:"2026-11-19",text:"Aven renewed",status:"skipped",newProvider:false,skipReason:"Renewals aren't announced; new providers only (Jonna, Nov 21, 2026)"});
  /* Snapdocs' RON drafted before Jonna said new providers only: set aside, not deleted */
  await put("certnews","cn-old-snap",{key:"snapdocs|ron|snapdocs ron|2026-11-12",org:"Snapdocs",slug:"snapdocs",program:"RON",first:true,type:"First certification",certifiedOn:"2026-11-12",text:"Snapdocs earned",status:"draft",feed:feed.certifications[9]}); await wait(200);
  /* CN-342: Snapdocs' first eNote (completed in the edition being built) that the old rule set aside comes back */
  const snapE=cnId(feed.certifications[13]);
  await put("certnews",snapE,{key:cnKey(feed.certifications[13]),org:"Snapdocs",slug:"snapdocs",program:"eNote",product:"Snapdocs eNote",first:true,type:"First certification",certifiedOn:"2026-11-19",text:"Snapdocs earned its first MISMO eNote certification, for Snapdocs eNote.",status:"skipped",newProvider:false,skipReason:"Snapdocs already holds another MISMO certification, so it isn't a new provider (Jonna, Nov 21, 2026)",feed:feed.certifications[13]});
  await cnSync(true); await wait(500);
  const xs=vals("certnews");
  const se=S.certnews[snapE];
  out.firstElsewhere=se.status==="draft" && se.newProvider===false && se.edition===(editionFor("2026-11-19")||{}).id && !se.skipReason && xs.filter(x=>x.org==="Snapdocs" && x.program==="eNote").length===1;
  out.five=xs.filter(x=>x.first && x.newProvider!==false).length===5 && xs.every(x=>x.key && x.text && x.org) && !xs.some(x=>["Guidehouse","Viant Eye","Docutech","Brand New Co"].includes(x.org));   /* their months' editions went out */
  const av=S.certnews[avenId];
  out.renewalBack=av.status==="draft" && !!av.edition && av.edition===(editionFor("2026-11-19")||{}).id && !av.skipReason && /its 6th renewal; certified since September 2020/.test(av.text) && av.certifiedSince==="2020-09-15"
    && xs.filter(x=>x.org==="Aven").length===1;
  /* renewals of a month whose edition already went out aren't drafted */
  out.oldRenewalsOut=!xs.some(x=>["Guidehouse","Viant Eye","Snapdocs"].includes(x.org) && !x.first) && !xs.some(x=>x.org==="Docutech");
  out.words=cnTypeWords(feed.certifications[1])==="6th renewal · certified since September 2020" && cnTypeWords({first:false,type:"Renewal 2"})==="2nd renewal"
    && cnTypeWords({first:false,renewalNumber:11,certifiedSince:"2015-01-02"})==="11th renewal · certified since January 2015" && cnTypeWords({first:true,renewalNumber:0})==="First certification";
  out.snapOut=S.certnews["cn-old-snap"].status==="skipped" && S.certnews["cn-old-snap"].newProvider===false && /edition has already gone out/.test(S.certnews["cn-old-snap"].skipReason) && !cnShown(S.certnews["cn-old-snap"]);
  out.rule=!cnNewProvider(feed.certifications[0],feed.certifications) && cnNewProvider(feed.certifications[11],feed.certifications) && !cnNewProvider(feed.certifications[12],feed.certifications)
    && cnNewProvider({slug:"twin",program:"RON",product:"a",first:true,certifiedOn:"2026-11-01"},[{slug:"twin",program:"eVault",product:"b",first:true,certifiedOn:"2026-11-01"}]);
  const by=o=>xs.find(x=>x.org===o)||{};
  out.covered=["Crittora","Falcon Capital Advisors LLC","TReX (Tidgewell Results Experience)"].every(o=>by(o).status==="covered") && /MISMO Matters/.test(by("Crittora").coveredBy);
  out.drafts=["Take Three Technologies","Actualize Consulting"].every(o=>by(o).status==="draft");
  out.wording=/first MISMO eVault certification, for Solex eVault/.test(cnDraft(feed.certifications[0])) && /is now a MISMO Certified FRAME Advisory Partner/.test(by("Actualize Consulting").text)
    && /renewed its MISMO Remote Online Notarization \(RON\) certification for Aven Remote Online Notarization Software \(its 6th renewal; certified since September 2020\)/.test(cnDraft(feed.certifications[1])) && !/for Consultant/.test(cnDraft(feed.certifications[3]));
  out.keyed=by("Take Three Technologies").key==="take-three-technologies|ron|take three ron|2026-11-10";
  /* again: nothing new */
  CN.at=0; await cnSync(true); await wait(300); out.noDupes=vals("certnews").length===8;
  /* the card: only Jonna approves */
  MS.sub="sections"; go("matters"); await wait(400);
  const card=document.getElementById("cn-card");
  out.card=!!card && /New Certifications from the CMS/.test(card.innerText) && card.querySelectorAll("tr[data-cn]").length===4 && /renewals and a company's first certification in another program go in the edition for the month they were completed/.test(card.innerText) && /6th renewal · certified since September 2020/.test(card.innerText) && !/Renewal 6/.test(card.innerText) && !/Snapdocs RON|Docutech/.test(card.innerText) && /Snapdocs eNote/.test(card.innerText)
    && !!document.getElementById("ms-rows") && !!(document.getElementById("ms-rows").compareDocumentPosition(card) & Node.DOCUMENT_POSITION_FOLLOWING) && /First/i.test(card.innerText);
  out.locked=card.querySelector('[data-cna="ok"]').disabled;
  window.ResourcesSession={current:()=>({name:"Jonna Critchley",email:"jcritchley@mismo.org"}), token:()=>"tok"};
  go("matters"); await wait(300);
  const okBtn=document.querySelector('#cn-card tr[data-cn="'+by("Take Three Technologies").id+'"] [data-cna="ok"]'); out.unlocked=!okBtn.disabled; okBtn.click(); await wait(500);
  const d=S.certnews[by("Take Three Technologies").id]; out.approved=d.status==="approved" && !!d.edition && d.decidedBy==="Jonna Critchley";
  /* in the edition: first certifications on top */
  const ed=S.editions[d.edition]; S.sections[ed.month+"__cert"]=Object.assign({id:ed.month+"__cert",month:ed.month,key:"cert"},S.sections[ed.month+"__cert"]||{});
  const html=buildEmail(ed), txt=buildText(ed);
  out.email=/New MISMO Certifications/.test(html) && /First Certification/.test(html) && html.indexOf("Take Three Technologies")>=0 && !/Aven|Snapdocs|Docutech/.test(html) && !/Renewed/.test(html);
  out.text=/First certification: Take Three Technologies/.test(txt) && !/Renewed:/.test(txt);
  /* a renewal Jonna approves goes in under Renewed (CN-340, Amy's ask) */
  await cnSet(avenId, {status:"approved", edition:d.edition});
  const h3=buildEmail(ed), t3=buildText(ed);
  out.renewalIn=cnFor(ed).map(x=>x.org).join()==="Take Three Technologies,Aven" && /Renewed/.test(h3) && /its 6th renewal; certified since September 2020/.test(h3) && /and to Those Who Renewed/.test(h3)
    && /Renewed:\nRemote Online Notarization \(RON\):\n• Aven renewed its (MISMO )?RON certification/.test(t3);
  /* Amy, Dec 15, 2026: renewals sit under their program's badge and name, and the long name is spelled out once */
  out.badges=/Certification-Badge-RON-Provider-400x400\.png" width="44"/.test(h3) && !/Aven renewed its (MISMO )?Remote Online Notarization/.test(h3);
  await cnSet(avenId, {status:"draft"});
  /* the panel: edit the words */
  cnOpen(by("Actualize Consulting").id); await wait(300);
  document.getElementById("f-text").value="Actualize Consulting joins MISMO's FRAME Advisory Partners."; document.getElementById("pf-save").click(); await wait(500);
  out.edited=/joins MISMO/.test(S.certnews[by("Actualize Consulting").id].text) && S.certnews[by("Actualize Consulting").id].status==="draft";
  out.health=(hhCertNews()||{}).level==="ok" && /14 certifications/.test(hhCertNews().line) && /5 new providers, 1 firsts in another program, 1 renewals/.test(hhCertNews().line);
  /* the CMS's own newProvider field (added Nov 21, 2026) decides for records already read; since CN-342 it no longer
     sets a line aside: Crittora stays Covered, just not a new provider */
  feed.certifications[4].newProvider=false; CN.at=0; await cnSync(true); await wait(400);
  out.cmsField=by("Crittora").id && S.certnews[by("Crittora").id].status==="covered" && S.certnews[by("Crittora").id].newProvider===false
    && S.certnews[by("Take Three Technologies").id].status==="approved";
  /* one Jonna puts in herself stays in, though the rule set it aside (include, Dec 2, 2026: Docutech's first eVault) */
  if(typeof cnFor==="function" && /include===true/.test(String(cnFor))){
    const cid=by("Crittora").id; S.certnews[cid]=Object.assign({}, S.certnews[cid], {include:true, status:"approved", edition:d.edition, decidedBy:"Jonna Critchley"});
    CN.at=0; await cnSync(true); await wait(400);
    const cr=S.certnews[cid]; out.included=cr.include===true && cr.status==="approved" && cnFor(ed).some(x=>x.id===cid) && buildEmail(ed).indexOf("Crittora")>=0;
  }
  /* Certification Spotlight and Certifications (Dec 2, 2026): with the Certifications section on, the approved lines
     show there (under the Certifications header) and not in the Spotlight */
  if(typeof newcertOn==="function"){
    out.names=SEC.cert.name==="Certification Spotlight" && SEC.newcert.name==="Certifications";
    S.sections[ed.month+"__newcert"]={id:ed.month+"__newcert", month:ed.month, key:"newcert", status:"in"};
    const h2=buildEmail(ed,false,"2"), t2=buildText(ed);
    const at=h2.indexOf('id="mm-newcert"'), sp=h2.indexOf('id="mm-cert"');
    out.ownSection=newcertOn(ed) && at>=0 && h2.indexOf("New MISMO Certifications")>at && (sp<0 || h2.indexOf("New MISMO Certifications")<sp || sp<at) && (h2.match(/New MISMO Certifications/g)||[]).length===1
      && h2.indexOf("mm-headers/v1/cert.jpg")>=0 && /== CERTIFICATIONS ==\n(New MISMO Certifications)/.test(t2);
    delete S.sections[ed.month+"__newcert"];
  }
  out.ok=Object.values(out).every(v=>v===true); return out; });
console.log(JSON.stringify(r), errs.length?errs:"errors []"); if(errs.length) r.ok=false;
await b.close(); process.exit(r.ok?0:1);})();
