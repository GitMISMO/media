// MISMO Matters Mic'd Up section (Amy, Dec 14, 2026): the pane lists each episode in the edition's window with its guest
// and company as they print, flags a missing company, and Edit Episode opens that episode. Nothing is sent.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:900}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/live.html');await p.waitForTimeout(2500);
const r=await p.evaluate(async()=>{ const wait=ms=>new Promise(r=>setTimeout(r,ms)); const out={};
  document.querySelectorAll('[id^=mn-pop]').forEach(e=>e.remove());
  const ed=curEdition()||Object.values(S.editions)[0]; out.edition=!!ed; if(!ed) return out;
  const from=add(prevPublish(ed),1), day=from>ed.dates.publish?ed.dates.publish:from;
  await put("episodes","mu-t1",{num:91,season:"9",airDate:day,title:"Test Talk",guests:"Pat Quigley",company:"",youtubeDone:true});
  await put("episodes","mu-t2",{num:92,season:"9",airDate:day,title:"Second Talk",guests:"Dana Ruiz",company:"Beta Bank",youtubeDone:true});
  go("matters"); await wait(100); openSection(ed,"micdup"); await wait(200);
  const pane=document.querySelector(".pane")||document.body, rows=[...pane.querySelectorAll(".mu-row")].map(x=>x.innerText);
  out.rows=rows.some(t=>/Pat Quigley/.test(t) && /no company/.test(t)) && rows.some(t=>/Dana Ruiz, Beta Bank/.test(t));
  const btn=pane.querySelector('[data-sec-ep="mu-t2"]'); out.button=!!btn;
  if(btn){ btn.click(); await wait(200); const c=document.getElementById("f-company"); out.opens=!!c && c.value==="Beta Bank"; }
  /* Dec 15, 2026: logos the same visual size, In This Issue columns stack on their own, titles wrap full width,
     header graphics from the Image Library, and a blob: link isn't used */
  const a=cnFit(1,96), w=cnFit(4,96); out.logoFit=a.w===44 && a.h===44 && w.w===96 && w.h===24;
  await put("images","hdr-t",{name:"Test Header",w:1500,h:300,campaign:"matters",hlUrl:"https://higherlogicdownload.s3.amazonaws.com/x/hdr.png"});
  out.hdrLib=secHdr({hdrLib:"hdr-t"},false)==="https://higherlogicdownload.s3.amazonaws.com/x/hdr.png" && secHdr({hdrUrl:"blob:https://resources.mismo.org/abc"},false)==="" && hdrLibOpts("").some(o=>o[0]==="hdr-t");
  const html=buildEmail(ed,false);
  out.toc=/In This Issue<\/div><table[^>]*><tr><td width="50%" valign="top" style="padding:0 10px 0 0"><div/.test(html) && (html.match(/<tr><td width="50%" valign="top" style="padding:0 10px 0 0">/g)||[]).length===1;
  out.titles=!/<h2 style="[^"]*text-wrap:balance/.test(html) && (!/<h2 /.test(html) || /<h2 style="[^"]*text-wrap:wrap/.test(html));
  /* headshots: a tall one is no taller than a square one; a section opening with a subhead starts at the top */
  await put("images","hs-sq",{name:"Square",w:1000,h:1000,hlUrl:"https://higherlogicdownload.s3.amazonaws.com/x/sq.png"});
  await put("images","hs-tall",{name:"Tall",w:2000,h:3000,hlUrl:"https://higherlogicdownload.s3.amazonaws.com/x/tall.png"});
  const sk=(edSections(ed).find(x=>!x.meta.auto && !isLogoSec(x.k) && x.k!=="cert")||{}).k;
  await put("sections",ed.month+"__"+sk,Object.assign({},S.sections[ed.month+"__"+sk]||{},{month:ed.month,key:sk,headline:"",imageLib:"",imageId:"",quote:"",body:"**Opening Subhead**\n\nSome text.\n\n![Square](lib:hs-sq \"half\")\n\n![Tall](lib:hs-tall \"half\")"}));
  const h2=buildEmail(ed,false);
  out.headshots=/sq\.png" alt="Square" width="272"/.test(h2) && /tall\.png" alt="Tall" width="185"/.test(h2);
  out.topGap=/<h3 style="[^"]*margin:0 0 10px;[^"]*padding-top:0;[^"]*">Opening Subhead/.test(h2);
  out.ok=Object.values(out).every(v=>v===true);
  return out; });
console.log(JSON.stringify(r), errs.length?errs:"errors []"); if(errs.length) r.ok=false;
await b.close(); process.exit(r.ok?0:1);})();
