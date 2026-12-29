// New Certifications for LinkedIn (CN-153, approved by Jonna Dec 2, 2026): each new entry in the CMS's
// new-certifications.json becomes one item on the LinkedIn page (kept by the CMS's key, newest first), with a graphic in
// two sizes (1200 x 627 and 1080 x 1080) made from the company's logo and the program's badge, and a suggested post.
// A missing picture holds the item as Needs Pictures and says which. Amy marks it Scheduled (with the date) or Skipped.
// The waiting count shows on the LinkedIn page; System Health has the row.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:900}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/live.html');await p.waitForTimeout(2500);
const r=await p.evaluate(async()=>{ const wait=ms=>new Promise(r=>setTimeout(r,ms)); const out={};
  if(typeof cpSync!=="function") return {ok:true, skipped:"no new-certification graphics in this build"};
  document.querySelectorAll('[id^=mn-pop]').forEach(e=>e.remove());
  const pic=(w,h,col)=>{ const c=document.createElement("canvas"); c.width=w; c.height=h; const g=c.getContext("2d"); g.fillStyle=col; g.fillRect(0,0,w,h); return c.toDataURL("image/png"); };
  const logo=pic(300,100,"#c33"), badge=pic(200,200,"#3a3");
  out.productBadge=/badge-product-integration-640\.png$/.test(CP_BADGE.Product.url);   /* CN-792 */
  CP_BADGE.RON.url=badge; CP_BADGE.RON.id=""; CP_BADGE.Product.url=badge;
  let provReads=0;
  const real=window.fetch; window.fetch=(u,o)=>String(u).indexOf("/mymismo/data/providers.json")>=0 ? (provReads++, Promise.resolve(new Response(JSON.stringify({providers:{acme:{slug:"acme", logo:"https://example.org/never-used.png"}}}),{status:200}))) : real(u,o);
  const d=n=>add(T(),-n);
  const list=[
    {org:"Acme Notary", slug:"acme", program:"RON", product:"Acme Sign", first:true, newProvider:true, type:"First certification", certifiedOn:d(2), logo:logo},
    {org:"Beta Docs", slug:"beta-docs", program:"Product", product:null, first:false, newProvider:false, type:"Renewal 2", certifiedOn:d(5)},
    {org:"Gamma Old", slug:"gamma", program:"RON", product:null, first:false, type:"Renewal 4", certifiedOn:d(100)}];
  Object.keys(S.certposts).forEach(k=>delete S.certposts[k]);
  await cpSync(list); await wait(400);
  await cpSync(list.concat([JSON.parse(JSON.stringify(list[0]))])); await wait(400);   /* the same entry again: still one */
  const all=cpAll();
  out.added=all.length===2 && all[0].org==="Acme Notary" && all[1].org==="Beta Docs";   /* newest first; the 100-day-old one left out */
  out.byKey=all[0].key===cnKey(list[0]) && all[0].status==="waiting";
  go("linkedin"); renderLinkedin(); await wait(1500);
  const card=()=>document.querySelector("#page-linkedin #cp-card");
  out.card=!!card() && /New Certifications/.test(card().innerText) && card().querySelector(".cnt").textContent==="2";
  out.tile=[...document.querySelectorAll("#page-linkedin .tile")].some(t=>/New Certifications/.test(t.innerText) && t.querySelector(".v").textContent==="2");
  const acme=all[0], beta=all[1];
  out.drawn=/^data:image\/png/.test((card().querySelector('[data-cpimg="'+acme.id+'"]')||{}).getAttribute?.("src")||"");
  out.missing=/Needs Pictures/.test(card().querySelector('[data-cp="'+beta.id+'"]').innerText) && /company logo/.test(card().querySelector('[data-cp="'+beta.id+'"]').innerText) && !card().querySelector('[data-cpdl^="'+beta.id+'"]');
  const size=async s=>{ const x=await cpImage(acme,s); const im=new Image(); if(!x.url) return [0,0]; await new Promise(r=>{ im.onload=r; im.onerror=r; im.src=x.url; }); return [im.width, im.height]; };
  out.sizes=JSON.stringify(await size("wide"))==="[1200,627]" && JSON.stringify(await size("square"))==="[1080,1080]";
  window.__cpPng=[(await cpImage(acme,"wide")).url, (await cpImage(acme,"square")).url];
  out.logoFromFeed=(await cpPics(acme)).L.from==="the CMS";
  const post=cpSuggest(acme);
  out.post=/#MISMO/.test(post) && post.indexOf("https://www.mismo.org/standards-resources/acme")>=0 && /first MISMO/.test(post) && /Acme Sign/.test(post) && /renewing/.test(cpSuggest(beta));
  /* the panel: both sizes, edit the post, Mark Scheduled needs a date */
  cpOpen(acme.id); await wait(1200);
  const pb=()=>document.querySelector("#pane-body");
  out.pane=pb().querySelectorAll(".cp-two img").length===2 && pb().querySelectorAll("[data-cpd]").length===2 && /#MISMO/.test(pb().querySelector("#f-post").value);
  const btn=l=>[...document.querySelectorAll("#pane-foot button")].find(x=>x.textContent===l);
  btn("Mark Scheduled").click(); await wait(300);
  out.needsDate=S.certposts[acme.id].status==="waiting" && /date/.test(document.querySelector("#pf-msg").textContent);
  pb().querySelector("#f-post").value="Edited post #MISMO"; pb().querySelector("#f-scheduledOn").value=add(T(),3);
  btn("Mark Scheduled").click(); await wait(500);
  const a2=S.certposts[acme.id];
  out.scheduled=a2.status==="scheduled" && a2.scheduledOn===add(T(),3) && a2.post==="Edited post #MISMO" && cpWaiting().length===1;
  renderLinkedin(); await wait(300);
  out.left=card().querySelector(".cnt").textContent==="1" && !card().querySelector('[data-cp="'+acme.id+'"]');
  /* Beta: a badge added by hand (a file, this tab only) makes its graphic; Skipped takes it off the list */
  CP.local[beta.id]={badge:badge}; const pv=await cpPics(beta);
  out.byHand=pv.miss.length===1 && /logo/.test(pv.miss[0]);
  CP.local[beta.id]={badge:badge, logo:logo}; out.byHand=out.byHand && (await cpImage(beta,"wide")).url!==null;
  cpOpen(beta.id); await wait(600); btn("Mark Skipped").click(); await wait(500);
  out.skipped=S.certposts[beta.id].status==="skipped" && cpWaiting().length===0;
  const h=hhCertPosts(); out.health=!!h && h.key==="cpfeed";
  out.noSend=!document.querySelector("#page-linkedin [data-cpsend]");
  Object.keys(S.certposts).forEach(k=>delete S.certposts[k]); window.fetch=real;
  out.ok=Object.values(out).every(v=>v===true); return out; });
console.log(JSON.stringify(r), errs.length?errs:"errors []"); if(errs.length) r.ok=false;
if(process.env.CP_SHOT){ const u=await p.evaluate(()=>window.__cpPng); const fs=require('fs'); u.forEach((x,i)=>fs.writeFileSync(process.env.CP_SHOT+"-"+i+".png", Buffer.from(x.split(',')[1],'base64'))); }
await b.close(); process.exit(r.ok?0:1);})();
