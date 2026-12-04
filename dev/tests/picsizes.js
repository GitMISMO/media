// Picture sizes and the Image Library picker's filters (Jonna, Dec 4, 2026).
// A picture in body copy can be Small (a third, for logos), Half Width, Large (three quarters) or Full Width; the size
// is kept in the saved text ("small", "half", "large"; full has none) and the email draws it at 180, 272, 408 or 544 px.
// Pick from Image Library shows All Pictures, This Edition, each Library section, Brand Kit and Member & Sponsor Logos
// with counts, plus a search, and picking a tile puts that picture in.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:900}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/live.html');await p.waitForTimeout(2500);
const r=await p.evaluate(async()=>{ const wait=ms=>new Promise(r=>setTimeout(r,ms)); const out={};
  if(typeof libPicker!=="function" || typeof RT_SIZES==="undefined") return {ok:false, why:"missing libPicker or RT_SIZES"};
  const add=(id,o)=>{ S.images[id]=Object.assign({id, name:"Test "+id, archived:false, at:"2026-12-01T12:00:00Z", url:"", hlUrl:"https://example.org/"+id+".png", spPath:"", assetId:""}, o); };
  add("tp-logo",{campaign:"logos", company:"Acme Lending"});
  add("tp-li",{campaign:"linkedin", name:"Test LinkedIn graphic"});
  add("tp-kit",{campaign:"brand", name:"Test brand mark"});
  add("tp-file",{campaign:"brand", kind:"file", name:"Test brand file"});
  add("tp-old",{campaign:"linkedin", archived:true});

  /* the picker on its own */
  const box=document.createElement("div"); document.body.appendChild(box); let picked=null;
  LPK.cat=""; LPK.q=""; LPK.more=false;
  libPicker(box, null, im=>{ picked=im.id; });
  const labels=[...box.querySelectorAll("[data-lpcat]")].map(x=>x.firstChild.textContent);
  out.cats = labels[0]==="All Pictures" && labels.includes("LinkedIn Posts") && labels.includes("Brand Kit") && labels.includes("Member & Sponsor Logos") && !labels.some(l=>/^This Edition/.test(l));
  const ids=()=>[...box.querySelectorAll("[data-pick]")].map(x=>x.dataset.pick);
  out.allHasLogo = ids().includes("tp-logo") || box.querySelector("[data-lpmore]")!==null;
  out.noFilesOrArchived = !ids().includes("tp-file") && !ids().includes("tp-old");
  box.querySelector('[data-lpcat="logos"]').click(); await wait(20);
  out.logosOnly = ids().length>0 && ids().every(i=>S.images[i].campaign==="logos") && ids().includes("tp-logo") && box.querySelector('[data-lpcat="logos"]').getAttribute("aria-pressed")==="true";
  box.querySelector('[data-lpcat="linkedin"]').click(); await wait(20);
  out.sectionOnly = ids().includes("tp-li") && !ids().includes("tp-logo");
  box.querySelector('[data-lpcat=""]').click(); await wait(20);
  const q=box.querySelector(".lpk-q"); q.value="acme lending"; q.dispatchEvent(new Event("input")); await wait(20);
  out.search = ids().length===1 && ids()[0]==="tp-logo";
  box.querySelector('[data-pick="tp-logo"]').click();
  out.pick = picked==="tp-logo";
  q.value=""; q.dispatchEvent(new Event("input")); box.remove(); LPK.q="";

  /* the sizes in the text box */
  const md='Intro\n\n![H](lib:tp-li "headshot")\n\n![A](lib:tp-li "small")\n\n![B](lib:tp-li "half")\n\n![C](lib:tp-li "large")\n\n![D](lib:tp-li)';
  const host=document.createElement("div"); host.innerHTML=rtField("t-rt", md, "", 4, true); document.body.appendChild(host); rtWire(host);
  const ed=document.getElementById("t-rt");
  out.roundTrip = ed.value===md;
  const figs=[...ed.querySelectorAll("figure")];
  out.figSizes = figs.map(f=>f.dataset.size).join()==="headshot,small,half,large,full" && figs.every(f=>f.querySelector('select[data-fig="size"]')) && figs[0].classList.contains("headshot") && figs[0].querySelector("select").options[0].textContent==="Headshot Size";
  const sel=figs[4].querySelector("select"); sel.value="small"; sel.dispatchEvent(new Event("change",{bubbles:true})); await wait(20);
  out.change = /!\[D\]\(lib:tp-li "small"\)/.test(ed.value) && figs[4].classList.contains("small");
  sel.value="full"; sel.dispatchEvent(new Event("change",{bubbles:true})); await wait(20);
  out.backToFull = /!\[D\]\(lib:tp-li\)$/.test(ed.value) && !figs[4].className.match(/small|half|large/);
  out.oldTextSame = rtImgMd("x","lib:a","full")==="![x](lib:a)" && rtImgMd("x","lib:a","half")==='![x](lib:a "half")';

  /* picking from the library in the text box */
  host.querySelector('[data-rt="img"]').click(); await wait(20);
  host.querySelector('[data-rti="lib"]').click(); await wait(20);
  host.querySelector('.rt-imstrip [data-lpcat="logos"]').click(); await wait(20);
  host.querySelector('.rt-imstrip [data-pick="tp-logo"]').click(); await wait(30);
  out.editorPick = /lib:tp-logo/.test(ed.value);
  host.remove();

  /* the email draws each size */
  const edn=editionsSorted().find(e=>!e.archived && edSections(e).some(x=>x.on && !isLogoSec(x.k) && x.doc));
  if(edn){ const s=edSections(edn).find(x=>x.on && !isLogoSec(x.k) && x.doc); const keep=s.doc.body; s.doc.body=md;
    const key=edn.month+"__"+s.k, rec=S.sections[key], keepRec=rec&&rec.body; if(rec) rec.body=md;
    const html=buildEmail(edn, false); s.doc.body=keep; if(rec) rec.body=keepRec;
    const ws=[...html.matchAll(/example\.org\/tp-li\.png" alt="[A-DH]" width="(\d+)"/g)].map(m=>m[1]).join();
    out.email = ws==="140,180,272,408,544";
    if(!out.email) out.emailWidths=ws;
  } else out.email="no edition to try";
  out.ok = Object.entries(out).every(([k,v])=>v===true || k==="emailWidths" || v==="no edition to try");
  return out; });
r.errors=errs; if(errs.length) r.ok=false;
console.log(JSON.stringify(r));
await b.close();})();
