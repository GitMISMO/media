// The LinkedIn Live event name starts "MISMO Mic'd Up S2 Ep. 4:" once, even when the YouTube title already starts that
// way, and a long title is cut at a word within LinkedIn's 75 characters (Jonna, Dec 8, 2026).
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:900}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/live.html#micdup');await p.waitForTimeout(2500);
const r=await p.evaluate(()=>{ const out={}, e2={season:2,num:4}, e1={season:1,num:51};
  const a=liEventName("MISMO Mic'd Up S2 Ep. 4: Mortgage Compliance Data Set for Lenders", e2);
  out.once = a==="MISMO Mic'd Up S2 Ep. 4: Mortgage Compliance Data Set for Lenders";
  const b2=liEventName("MISMO MIC’D UP Season 2, Episode 4: Mortgage Compliance Data Set for Lenders and Examiners Alike Today", e2);
  out.long = b2.length<=75 && /^MISMO Mic'd Up S2 Ep\. 4: Mortgage Compliance/.test(b2) && /\w…$/.test(b2) && !/ and…$/.test(b2);
  out.plain = liEventName("Mortgage Compliance Data Set", e2)==="MISMO Mic'd Up S2 Ep. 4: Mortgage Compliance Data Set";
  out.season1 = liEventName("MISMO Mic'd Up Ep. 51: eNotes", e1)==="MISMO Mic'd Up Ep. 51: eNotes";
  out.names=[a,b2].join(" | ");
  out.ok=out.once&&out.long&&out.plain&&out.season1; return out; });
console.log(JSON.stringify(r), errs.length?errs:"errors []"); if(errs.length) r.ok=false;
await b.close(); process.exit(r.ok?0:1);})();
