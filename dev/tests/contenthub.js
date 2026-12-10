// Library › Content Hub (Amy, Dec 9, 2026): pieces kept by topic, with a file or a link, Internal or OK to Share; topics
// with counts, search, archive (never delete), and a file that downloads again. The file store is a stand-in here.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:900}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/live.html');await p.waitForTimeout(2500);
const r=await p.evaluate(async()=>{ const wait=ms=>new Promise(r=>setTimeout(r,ms)); const out={};
  document.querySelectorAll('[id^=mn-pop]').forEach(e=>e.remove());
  const store={}, had=ASSETS;
  ASSETS={upload:async f=>{ const id=Array.from({length:32},()=>"0123456789abcdef"[Math.floor(Math.random()*16)]).join(""); store[id]=f; return {id, sizeBytes:f.size, contentType:f.type}; }};
  const realFetch=window.fetch; window.fetch=(u,o)=>{ const m=String(u).match(/\/_blob\/([0-9a-f]{32})$/); if(m && store[m[1]]) return Promise.resolve(new Response(store[m[1]])); return realFetch(u,o); };
  let saved=null; const realSave=window.saveBlob; window.saveBlob=async(bl,name)=>{ saved={size:bl.size,name}; };
  const nav=document.querySelector('.hq nav button[data-hq="content"]');
  out.menu=!!nav && nav.closest('.navgrp').dataset.grp==="library" && /Content Hub/.test(nav.textContent);
  go("content"); await wait(150);
  const pg=()=>document.getElementById("page-content"), pb=()=>document.getElementById("pane-body");
  out.page=/Content Hub/.test(pg().querySelector("h1").textContent) && !!pg().querySelector("#ch-add");
  pg().querySelector("#ch-add").click(); await wait(200);
  const pdf=new File([new Uint8Array(3000).fill(37)], "LINK One-Pager.pdf", {type:"application/pdf"});
  const dt=new DataTransfer(); dt.items.add(pdf); const fi=pb().querySelector("#ch-file"); fi.files=dt.files; fi.dispatchEvent(new Event("change")); await wait(50);
  out.titleFromFile=pb().querySelector("#f-title").value==="LINK One Pager";
  pb().querySelector("#f-title").value="LINK One-Pager"; pb().querySelector("#f-topic").value="MISMO Link"; pb().querySelector("#f-from").value="Ben Sherman, Viant Eye"; pb().querySelector("#f-use").value="share";
  document.getElementById("pf-save").click(); await wait(400);
  const rec=vals("content").find(x=>x.title==="LINK One-Pager");
  out.saved=!!rec && rec.topic==="MISMO Link" && rec.use==="share" && rec.from==="Ben Sherman, Viant Eye" && rec.file && rec.file.name==="LINK One-Pager.pdf" && /^[0-9a-f]{32}$/.test(rec.file.assetId) && rec.archived===false;
  /* a link-only piece in another topic */
  pg().querySelector("#ch-add").click(); await wait(200);
  pb().querySelector("#f-title").value="FRAME Overview Deck"; pb().querySelector("#f-topic").value="FRAME"; pb().querySelector("#f-link").value="https://www.mismo.org/frame";
  document.getElementById("pf-save").click(); await wait(400);
  renderContent(); await wait(50);
  out.listed=pg().querySelectorAll("tr[data-ch]").length===2 && /PDF/.test(pg().textContent) && /OK to Share/.test(pg().textContent) && /Internal/.test(pg().textContent);
  out.topics=[...pg().querySelectorAll("[data-cht]")].map(x=>x.textContent).join("|")==="All Topics2|FRAME1|MISMO Link1";
  pg().querySelector('[data-cht="MISMO Link"]').click(); await wait(50);
  out.topicFilter=pg().querySelectorAll("tr[data-ch]").length===1;
  CHB.topic=""; CHB.q="viant"; renderContent(); await wait(50);
  out.search=pg().querySelectorAll("tr[data-ch]").length===1; CHB.q=""; renderContent();
  /* the file downloads again */
  pg().querySelector('[data-chdl="'+rec.id+'"]').click(); await wait(200);
  out.download=!!saved && saved.name==="LINK One-Pager.pdf" && saved.size===3000;
  /* archive, never delete */
  openPane; pg().querySelector('tr[data-ch="'+rec.id+'"]').click(); await wait(200);
  const arch=[...document.querySelectorAll('#pane button, .pane button, button')].find(x=>x.textContent.trim()==="Archive"); arch.click(); await wait(300);
  out.archived=S.content[rec.id] && S.content[rec.id].archived===true && pg().querySelectorAll("tr[data-ch]").length===1;
  out.noOverflow=document.documentElement.scrollWidth<=window.innerWidth+1;
  Object.keys(S.content).forEach(k=>delete S.content[k]); ASSETS=had; window.fetch=realFetch; window.saveBlob=realSave; closePane(true);
  out.ok=Object.values(out).every(v=>v===true); return out; });
console.log(JSON.stringify(r), errs.length?errs:"errors []"); if(errs.length) r.ok=false;
await b.close(); process.exit(r.ok?0:1);})();
