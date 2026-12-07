// Company logos in MISMO Matters' Certifications section (Jonna, Dec 6, 2026: "they need the logos"), found the way the
// LinkedIn certification graphics find them: a logo added by hand on the LinkedIn graphic, else the CMS feed's logo, else
// the company's provider page (MyMISMO's provider list). And the LinkedIn tab's New Certifications card folds up.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:900}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/live.html#matters');await p.waitForTimeout(2500);
const r=await p.evaluate(async()=>{ const out={}; const wait=ms=>new Promise(r=>setTimeout(r,ms));
  const E=editionsSorted().filter(x=>!x.archived).pop()||editionsSorted().pop();
  const HL="https://higherlogicdownload.s3.amazonaws.com/MISMO/test/";
  CP.prov={"acme-docs":{logo:HL+"acme.png"}, "beta-sign":{logo:HL+"beta.png"}, "gamma":{logo:""}};
  const base={status:"approved", edition:E.id, program:"RON", certifiedOn:E.month+"-02"};
  S.certnews.tl1=Object.assign({id:"tl1", key:"k1", org:"Acme Docs", slug:"acme-docs", first:true, text:"Acme Docs earned its first MISMO RON certification."}, base);
  S.certnews.tl2=Object.assign({id:"tl2", key:"k2", org:"Beta Sign", slug:"beta-sign", first:false, renewal:true, renewalNumber:3, text:"Beta Sign renewed its MISMO RON certification (its 3rd renewal)."}, base);
  S.certnews.tl3=Object.assign({id:"tl3", key:"k3", org:"Gamma", slug:"gamma", first:false, renewal:true, renewalNumber:2, text:"Gamma renewed its MISMO RON certification (its 2nd renewal)."}, base);
  S.certnews.tl4=Object.assign({id:"tl4", key:"k4", org:"Delta", slug:"delta", first:false, renewal:true, renewalNumber:1, feed:{logo:HL+"delta-cms.png"}, text:"Delta renewed its MISMO RON certification (its 1st renewal)."}, base);
  S.certposts.tlp=Object.assign({id:"tlp", key:"k2", org:"Beta Sign", logoUrl:HL+"beta-by-hand.png"});
  const html=buildEmail(E,false), d=new DOMParser().parseFromString(html,"text/html");
  const src=org=>{ const i=[...d.images].find(im=>im.alt===org+" logo"); return i?i.getAttribute("src"):""; };
  out.providerPage = src("Acme Docs")===HL+"acme.png";
  out.byHandFirst = src("Beta Sign")===HL+"beta-by-hand.png";
  out.cmsLogo = src("Delta")===HL+"delta-cms.png";
  out.noneNoPicture = !src("Gamma") && /Gamma renewed/.test(html);
  out.sized = [...d.images].filter(im=>/ logo$/.test(im.alt)).every(im=>+im.getAttribute("width")<=110);
  out.textUnchanged = !/acme\.png/.test(String(buildText(E)));
  ["tl1","tl2","tl3","tl4"].forEach(k=>delete S.certnews[k]); delete S.certposts.tlp;
  /* the LinkedIn tab's New Certifications card folds up, and stays folded for this browser */
  try{ localStorage.removeItem("mmhq.cpOpen"); }catch(e){}
  S.certposts.tlq={id:"tlq", key:"kq", org:"Echo", slug:"echo", program:"RON", first:true, certifiedOn:T(), status:"waiting", feed:{}};
  go("linkedin"); renderLinkedin(); await wait(300);
  const card=()=>document.getElementById("cp-card"), body=()=>document.getElementById("cp-body");
  out.openFirst = !!card() && !card().classList.contains("closed") && body().offsetParent!==null;
  document.getElementById("cp-tog").click(); await wait(100);
  out.folds = card().classList.contains("closed") && body().offsetParent===null && document.getElementById("cp-tog").getAttribute("aria-expanded")==="false";
  renderLinkedin(); await wait(300); out.remembered = card().classList.contains("closed");
  document.getElementById("cp-tog").click(); await wait(100); out.opens = !card().classList.contains("closed");
  delete S.certposts.tlq;
  /* a certification post Amy put on LinkedIn by hand shows Posted by itself, from the automatic LinkedIn read */
  const day=T(); S.certposts.tla={id:"tla", key:"ka", org:"Aven", slug:"aven", program:"RON", first:false, renewalNumber:6, certifiedOn:add(day,-17), status:"waiting", feed:{}};
  S.certposts.tlb={id:"tlb", key:"kb", org:"Haven Co", slug:"haven", program:"RON", first:true, certifiedOn:add(day,-3), status:"skipped", feed:{}};
  S.linkedin.tlpost={id:"tlpost", date:add(day,-1), url:"https://www.linkedin.com/feed/update/urn:li:share:1/", text:"Congratulations to @[Aven](urn:li:organization:1) on renewing its MISMO RON certification!"};
  S.linkedin.tlold={id:"tlold", date:add(day,-40), url:"https://www.linkedin.com/feed/update/urn:li:share:2/", text:"Haven Co certification news"};
  out.postedByItself = cpState(S.certposts.tla).k==="posted" && /linkedin\.com/.test(cpState(S.certposts.tla).url);
  out.skippedStays = cpState(S.certposts.tlb).k==="skipped";
  out.wordMatchOnly = !cpLinked(Object.assign({}, S.certposts.tla, {org:"Ave"}));
  delete S.linkedin.tlold; delete S.linkedin.tlpost; delete S.certposts.tla; delete S.certposts.tlb;
  out.doneLabel = PSTAT.done[0]==="Done / Posted / Sent";
  out.ok=Object.values(out).every(v=>v===true); return out; });
console.log(JSON.stringify(r), errs.length?errs:"errors []"); if(errs.length) r.ok=false;
await b.close(); process.exit(r.ok?0:1);})();
