// A square or stacked sponsor logo (an icon over the name, like Dara's) gets about the same space as the wide logos in
// the Thank You to Our Sponsors wall, instead of a small box at the wordmark height (Jonna, Dec 6, 2026).
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:900}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/live.html#matters');await p.waitForTimeout(2500);
const r=await p.evaluate(async()=>{ const out={};
  const E=editionsSorted().filter(x=>!x.archived).pop()||editionsSorted().pop();
  const HL="https://higherlogicdownload.s3.amazonaws.com/MISMO/test/";
  S.images.sq1={id:"sq1", name:"Wide Gold Logo", w:1081, h:274, hlUrl:HL+"wide.png"};
  S.images.sq2={id:"sq2", name:"Square Silver Logo", w:150, h:150, hlUrl:HL+"square.png"};
  S.images.sq3={id:"sq3", name:"Tall Bronze Logo", w:100, h:160, hlUrl:HL+"tall.png"};
  S.images.sq4={id:"sq4", name:"Wide Silver Logo", w:425, h:76, hlUrl:HL+"wide2.png"};
  const sid=E.month+"__thanks", had=S.sections[sid];
  S.sections[sid]=Object.assign({}, had||{}, {id:sid, month:E.month, key:"thanks", logos:[{id:"sq1",name:"Wide",group:"Gold Sponsors"},{id:"sq2",name:"Square",group:"Silver Sponsors"},{id:"sq4",name:"Wide Two",group:"Silver Sponsors"},{id:"sq3",name:"Tall",group:"Bronze Sponsors"}]});
  const sec=edSections(E).find(x=>x.k==="thanks"); const html=sec?logoWall(E, Object.assign({}, sec, {doc:S.sections[sid]}), false):"";
  const d=new DOMParser().parseFromString(html,"text/html"), w=alt=>{ const i=[...d.images].find(im=>im.alt===alt); return i?+i.getAttribute("width"):0; };
  out.square = w("Square")>=50;                         // was 36 (a 36px box)
  out.wideSame = w("Wide Two")===112 && w("Wide")===132; // wide logos unchanged
  out.tall = Math.round(w("Tall")*160/100)>=50 && w("Tall")<w("Square"); // as tall as the square one, not wider
  if(had) S.sections[sid]=had; else delete S.sections[sid]; ["sq1","sq2","sq3","sq4"].forEach(k=>delete S.images[k]);
  out.widths=[w("Wide"),w("Square"),w("Wide Two"),w("Tall")].join(",");
  out.ok=out.square&&out.wideSame&&out.tall; return out; });
console.log(JSON.stringify(r), errs.length?errs:"errors []"); if(errs.length) r.ok=false;
await b.close(); process.exit(r.ok?0:1);})();
