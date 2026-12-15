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
  /* each column is its own list, and a wrapped title lines up under its first word: the number has its own cell */
  out.toc=/In This Issue<\/div><table[^>]*><tr><td width="50%" valign="top" style="padding:0 10px 0 0"><table[^>]*><tr><td width="24" valign="top"[^>]*><a href="#mm-[^"]+"[^>]*>01<\/a><\/td><td valign="top"/.test(html) && (html.match(/<tr><td width="50%" valign="top" style="padding:0 10px 0 0">/g)||[]).length===1;
  out.titles=!/<h2 style="[^"]*text-wrap:balance/.test(html) && (!/<h2 /.test(html) || /<h2 style="[^"]*text-wrap:wrap/.test(html));
  /* headshots: a tall one is no taller than a square one; a section opening with a subhead starts at the top */
  await put("images","hs-sq",{name:"Square",w:1000,h:1000,hlUrl:"https://higherlogicdownload.s3.amazonaws.com/x/sq.png"});
  await put("images","hs-tall",{name:"Tall",w:2000,h:3000,hlUrl:"https://higherlogicdownload.s3.amazonaws.com/x/tall.png"});
  const sk=(edSections(ed).find(x=>!x.meta.auto && !isLogoSec(x.k) && x.k!=="cert")||{}).k;
  await put("sections",ed.month+"__"+sk,Object.assign({},S.sections[ed.month+"__"+sk]||{},{month:ed.month,key:sk,headline:"",imageLib:"",imageId:"",quote:"",body:"**Opening Subhead**\n\nSome text.\n\n![Square](lib:hs-sq \"half\")\n\n![Tall](lib:hs-tall \"half\")"}));
  const h2=buildEmail(ed,false);
  out.headshots=/sq\.png" alt="Square" width="272"/.test(h2) && /tall\.png" alt="Tall" width="185"/.test(h2);
  out.topGap=/<h3 style="[^"]*margin:0 0 10px;[^"]*padding-top:0;[^"]*">Opening Subhead/.test(h2);
  /* Dec 15, 2026: Outlook's line break before a picture only when a picture floats above it (it made a big gap) */
  out.noBlankLine=!/\[if mso\]><br clear="all">/.test(h2);
  /* a small picture sits in its own column beside the text that fits next to it; nothing wraps under it, and a subhead
     starts the full-width part below ("can about ice go to the next row under the logo?") */
  const sp=sideSplit("Each month we recognize a member that supports MISMO through sponsorship. This month we celebrate ICE, a Chair Champion Member and a Platinum Summit Sponsor for many years.\n\n**ABOUT ICE**\n\nWith a long history of navigating rate cycles, ICE delivers solutions.", 1);
  out.sideSplit=/^Each month/.test(sp.side) && !/ABOUT ICE/.test(sp.side) && /^\*\*ABOUT ICE\*\*/.test(sp.rest) && sideSplit("![Pic](lib:x)\n\nText.",1).side==="";
  const sk2=(edSections(ed).find(x=>!x.meta.auto && !isLogoSec(x.k) && x.k!=="cert" && x.k!==sk)||{}).k;
  await put("sections",ed.month+"__"+sk2,{month:ed.month,key:sk2,status:"approved",headline:"",quote:"",imageLib:"hs-sq",imageSize:"small",body:"A first paragraph beside the picture, long enough to run four or five lines in the narrow column next to the picture, the way the sponsor and president sections do each month.\n\n**Next Subhead**\n\nMore text below."});
  const h3=buildEmail(ed,false);
  out.sideTable=/<td class="mm-sp" width="162" valign="top"[^>]*><img src="https:\/\/higherlogicdownload\.s3\.amazonaws\.com\/x\/sq\.png"[^>]*><\/td><td class="mm-st" valign="top" style="padding:0"><p[^>]*>A first paragraph beside the picture[^<]*<\/p><\/td><\/tr><\/table><h3[^>]*>Next Subhead/.test(h3) && !/float:left/.test(h3.split("A first paragraph")[0].slice(-600))
    && /@media only screen and \(max-width:480px\)\{td\.mm-sp,td\.mm-st\{display:block!important/.test(emailForSend(ed));
  /* membership levels run Executive, Associate, Corporate whatever order the logos were added in; sponsor tiers keep theirs */
  out.groupOrder=logoGroups([{group:"Corporate Member"},{group:"Executive Champion"},{group:"Platinum"},{group:"Associate Champion"},{group:"Gold"}]).map(g=>g.k).join("|")==="Executive Champion|Associate Champion|Corporate Member|Platinum|Gold";
  /* a byline at the top goes above the picture and the article starts beside it */
  const sb=sideSplit("**President's VieauxPoint**\n*By Brian Vieaux, CMB, President of MISMO*\n\nWe recently introduced MISMO's eight Business Domains.",1.2);
  out.byline=/^\*\*President/.test(sb.top) && /^We recently/.test(sb.side);
  /* the text copy lists new certifications once, in the Certifications section when it's on, and quotes once */
  const tx=buildText(ed); out.textOnce=!newcertOn(ed) || (tx.match(/New MISMO Certifications/g)||[]).length<=1;
  const sk3=(edSections(ed).find(x=>x.on && !x.meta.auto && !isLogoSec(x.k) && !["cert","vieaux","summit",sk,sk2].includes(x.k))||{}).k;
  await put("sections",ed.month+"__"+sk3,Object.assign({},S.sections[ed.month+"__"+sk3]||{},{month:ed.month,key:sk3,status:"approved",headline:"Quote Test",body:"Some text.",quote:'"Standards matter."',quoteBy:"Pat Lee , Acme"}));
  const tq=buildText(ed); out.textQuote=/"Standards matter\." — Pat Lee , Acme/.test(tq) && !/“"Standards/.test(tq);
  out.ok=Object.values(out).every(v=>v===true);
  return out; });
console.log(JSON.stringify(r), errs.length?errs:"errors []"); if(errs.length) r.ok=false;
await b.close(); process.exit(r.ok?0:1);})();
