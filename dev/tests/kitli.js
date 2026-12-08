// Mic'd Up kit (Jonna, Dec 8, 2026): with no LinkedIn Live wording yet, the MISMO LinkedIn Live step has the box for
// Brian's post, writes MISMO's wording from it, and then shows Send to Amy for Approval. And a redraw doesn't make the
// page jump: the spelling line under a copy box is back before the screen redraws; "mismo.org" isn't flagged. MISMO's
// description and Brian's post line up side by side, and fit a phone. Amy Already Approved records an approval given
// outside MISMO Media.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:900}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/live.html#micdup');await p.waitForTimeout(4500);
const r=await p.evaluate(async()=>{ const out={}; const wait=ms=>new Promise(r=>setTimeout(r,ms));
  const id="ep-kitli-test", day=T();
  S.episodes[id]={id, season:2, num:99, title:"Test Episode", airDate:add(day,3), spFolder:"/x/S2 Ep 99 - Test", ytTitle:"MISMO Mic'd Up S2 Ep. 99: Test Episode"};
  S.kits[id]={id, spFolder:"/x/S2 Ep 99 - Test", written:{title:"MISMO Mic'd Up S2 Ep. 99: Test Episode", desc:"Learn more and get involved at mismo.org. This episoed covers data.", from:"transcript"}};
  KIT.ep=id; KIT.auto=false; go("micdup"); renderMicdup(); await wait(300);
  const q=s=>document.querySelector(s);
  out.pasteBoxHere = !!q("#kit-bp") && !q("#kit-liamy") && /Send to Amy for Approval/.test(q(".kitcard").innerText);
  /* Brian's post brought in: MISMO's wording is written straight away, then Send to Amy shows */
  window.kitRewriteLi=async()=>"MISMO welcomes a test guest to Mic'd Up. #MISMO";
  q("#kit-bp").value="Brian's own post about this episode with the guest, long enough to count as the whole post here.";
  q("#kit-bpsave").click(); await wait(600);
  out.written = S.episodes[id].linkedinCopy==="MISMO welcomes a test guest to Mic'd Up. #MISMO" && !!S.episodes[id].liEventName;
  out.sendToAmy = !!q("#kit-liamy");
  /* post in but no wording (say the writer failed): a button writes it */
  delete S.episodes[id].linkedinCopy; renderMicdup(); await wait(200);
  out.writeButton = !!q("#kit-liwrite");
  q("#kit-liwrite").click(); await wait(500); out.writeButtonWorks = !!S.episodes[id].linkedinCopy && !!q("#kit-liamy");
  /* MISMO's description and Brian's post line up: same heading row, same top and bottom; the description keeps its size on a redraw */
  const R=e=>{ const x=e.getBoundingClientRect(); return [Math.round(x.top), Math.round(x.bottom)]; };
  const hL=q("#kit-li").closest(".kcopy").querySelector(".kcopy-h"), hR=q(".kli-bp .kcopy-h"), bR=q(".kli-bpbox");
  out.lined = !!hR && !!bR && R(hL)[0]===R(hR)[0] && R(q("#kit-li"))[0]===R(bR)[0] && R(q("#kit-li"))[1]===R(bR)[1];
  const liH=q("#kit-li").getBoundingClientRect().height; renderMicdup(); out.liSteady = Math.abs(q("#kit-li").getBoundingClientRect().height-liH)<1; await wait(50);
  /* the redraw: the spelling line is there before the screen redraws, so nothing jumps */
  /* a tiny stand-in dictionary (the real one is spell/en_US.dic on the site; it doesn't load from a file) */
  const words="learn more and get involved at this covers data mismo";
  SPELL.words=spellBuild("", words.split(" ").length+"\n"+words.split(" ").join("\n")+"\n"); SPELL.state="ready";
  const desc=()=>q("#kit-desc"), line=()=>{ const n=desc().nextElementSibling; return n&&n.classList.contains("spl")&&!n.hidden ? n.innerText : ""; };
  spellCheckEl(desc()); out.flagged = /episoed/.test(line()) && !/\borg\b/.test(line());
  const step=()=>[...document.querySelectorAll(".kitcard .kstep")].find(s=>/Titles, Descriptions/.test(s.innerText));
  spellAll(); const h0=step().getBoundingClientRect().height; let same=true;
  renderMicdup(); await Promise.resolve(); await new Promise(r=>requestAnimationFrame(()=>r()));
  same = Math.abs(step().getBoundingClientRect().height-h0)<1 && /episoed/.test(line());
  out.noJump = same;
  /* Amy approved outside MISMO Media: Amy Already Approved records it (no email) */
  out.outsideBtn = !!q("#kit-liokout"); window.confirm=()=>true; q("#kit-liokout").click(); await wait(400);
  out.outsideApproved = (S.kits[id]||{}).liStatus==="approved" && /outside MISMO Media/.test((S.kits[id]||{}).liApprovedBy||"");
  out.ok=Object.values(out).every(v=>v===true); return out; });
/* on a phone the step fits the screen (Brian's heading wraps instead of running off the edge) */
await p.setViewportSize({width:390,height:844}); await p.evaluate(async()=>{ renderMicdup(); await new Promise(r=>setTimeout(r,200)); });
r.phoneFits = await p.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1);
await p.evaluate(()=>{ delete S.episodes["ep-kitli-test"]; delete S.kits["ep-kitli-test"]; });
r.ok = r.ok && r.phoneFits;
console.log(JSON.stringify(r), errs.length?errs:"errors []"); if(errs.length) r.ok=false;
await b.close(); process.exit(r.ok?0:1);})();
