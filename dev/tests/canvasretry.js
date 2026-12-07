// A logo the browser kept from MISMO Matters' preview can't be drawn onto a canvas; the LinkedIn certification graphics
// fetch it once more as a separate copy instead of saying it couldn't be loaded, and a failed load isn't remembered
// (Jonna, Dec 7, 2026).
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:900}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/live.html#linkedin');await p.waitForTimeout(2500);
const r=await p.evaluate(async()=>{ const out={};
  const PNG="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";
  const Real=window.Image, seen=[]; let block=true;
  /* stands in for the browser: the plain address fails like a kept non-drawable copy; the marked address works */
  window.Image=function(){ const i=new Real(); let s=""; Object.defineProperty(i,"src",{get:()=>s, set:v=>{ s=v; seen.push(v);
      if(block && !/mmcanvas=1/.test(v)) setTimeout(()=>i.onerror&&i.onerror(),0); else Real.prototype.__lookupSetter__("src").call(i,PNG); }}); return i; };
  const u="https://higherlogicdownload.s3.amazonaws.com/MISMO/test/logo.png";
  out.retried = !!(await mlLoadImg(u)) && seen.includes(u+"?mmcanvas=1");
  seen.length=0; out.queryKept = !!(await mlLoadImg(u+"?a=1")) && seen.includes(u+"?a=1&mmcanvas=1");
  seen.length=0; block=true; const failAll=window.Image;
  window.Image=function(){ const i=new Real(); let s=""; Object.defineProperty(i,"src",{get:()=>s, set:v=>{ s=v; seen.push(v); setTimeout(()=>i.onerror&&i.onerror(),0); }}); return i; };
  out.onceOnly = (await mlLoadImg(u))===null && seen.length===2;
  seen.length=0; out.dataNoRetry = (await mlLoadImg("data:image/png;base64,xx"))===null && seen.length===1;
  /* a certification graphic whose logo failed tries again next time */
  CP.prov={tstco:{logo:u}}; CP.provAt=Date.now(); S.certposts.tcr={id:"tcr", key:"kcr", org:"Test Co", slug:"tstco", program:"RON", first:true, certifiedOn:T(), status:"waiting", feed:{}};
  delete CP.pic.tcr; const a=await cpPics(S.certposts.tcr); out.failedFirst = a.miss.some(m=>/company logo/.test(m));
  window.Image=failAll; block=false; const b2=await cpPics(S.certposts.tcr); out.triesAgain = !b2.miss.some(m=>/company logo/.test(m));
  window.Image=Real; delete S.certposts.tcr; delete CP.pic.tcr;
  out.ok=Object.values(out).every(v=>v===true); return out; });
console.log(JSON.stringify(r), errs.length?errs:"errors []"); if(errs.length) r.ok=false;
await b.close(); process.exit(r.ok?0:1);})();
