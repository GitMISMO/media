// Certification badges the CMS sends (CN-151 from CMS & Assessors, Dec 2, 2026). The CMS emails a company its
// service mark from the Higher Logic address of a badge in the Image Library (imgsp-40 to imgsp-53, not imgsp-48).
// A badge's panel says so; changing its Higher Logic link or archiving it asks first (No keeps the panel open and
// saves nothing); System Health warns when a badge differs from what the CMS uses or a new certification badge appears.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:900}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/live.html');await p.waitForTimeout(2500);
const r=await p.evaluate(async()=>{ const wait=ms=>new Promise(r=>setTimeout(r,ms)); const out={};
  if(typeof CMS_BADGES!=="object") return {ok:true, skipped:"no CMS badges in this build"};
  const ids=Object.keys(CMS_BADGES);
  out.list=ids.length===13 && !ids.includes("imgsp-48") && ids.every(id=>/^https:\/\/higherlogicdownload\.s3\.amazonaws\.com\/MISMO\//.test(CMS_BADGES[id].url));
  /* the records as they are live: every badge at the CMS's address */
  const keep={}; ids.forEach(id=>{ keep[id]=S.images[id]; S.images[id]=Object.assign({}, S.images[id]||{id, campaign:"brand"}, {id, name:"Certification Badge: "+CMS_BADGES[id].mark, hlUrl:CMS_BADGES[id].url, archived:false}); });
  let h=hhCmsBadges(); out.healthOk=!!h && h.level==="ok" && /13 badges/.test(JSON.stringify(h));
  /* a new certification badge is noticed */
  S.images["imgtest-cms"]={id:"imgtest-cms", name:"Certification Badge: Product (400 x 400)", campaign:"brand", archived:false, type:"image/png"};
  h=hhCmsBadges(); out.newBadge=h.level==="warn" && /Product \(400 x 400\): a new certification badge/.test(JSON.stringify(h));
  delete S.images["imgtest-cms"];
  /* the panel */
  const pb=()=>document.getElementById("pane-body");
  await openImage("imgsp-46"); await wait(250);
  out.note=!!pb().querySelector("#cms-badge-note") && /SMART Doc System/.test(pb().querySelector("#cms-badge-note").innerText);
  /* No: nothing saved, panel stays */
  const was=S.images["imgsp-46"].hlUrl; let asked=0;
  window.confirm=()=>{ asked++; return false; };
  pb().querySelector("#f-hlUrl").value="https://higherlogicdownload.s3.amazonaws.com/MISMO/x/new.png";
  document.getElementById("pf-save").click(); await wait(500);
  out.no=asked===1 && S.images["imgsp-46"].hlUrl===was && !!pb().querySelector("#cms-badge-note");
  /* a save that leaves the link alone doesn't ask */
  pb().querySelector("#f-hlUrl").value=was; pb().querySelector("#f-alt").value="SMART Doc System badge";
  document.getElementById("pf-save").click(); await wait(800);
  out.quiet=asked===1 && S.images["imgsp-46"].alt==="SMART Doc System badge" && S.images["imgsp-46"].hlUrl===was;
  /* Yes: saved, and System Health warns */
  await openImage("imgsp-46"); await wait(250);
  window.confirm=()=>{ asked++; return true; };
  pb().querySelector("#f-archived").checked=true;
  document.getElementById("pf-save").click(); await wait(800);
  out.yes=asked===2 && S.images["imgsp-46"].archived===true;
  h=hhCmsBadges(); out.healthWarn=h.level==="warn" && /SMART Doc System \(400 x 400\): archived/.test(JSON.stringify(h));
  /* a picture the CMS doesn't send: no note, no question */
  await openImage("imgsp-48"); await wait(250);
  out.other=!pb().querySelector("#cms-badge-note"); closePane(true);
  ids.forEach(id=>{ if(keep[id]) S.images[id]=keep[id]; else delete S.images[id]; });
  out.ok=Object.values(out).every(v=>v===true); return out; });
console.log(JSON.stringify(r), errs.length?errs:"errors []"); if(errs.length) r.ok=false;
await b.close(); process.exit(r.ok?0:1);})();
