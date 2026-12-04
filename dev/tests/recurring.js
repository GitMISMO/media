// Recurring sections in MISMO Matters (Jonna, Dec 4, 2026). + Recurring Section adds a section that is in every edition
// from that month on, empty each month, in the spot it was dragged to, until Stop After This Edition; Keep Running It
// brings it back. The copy in each edition is its own.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:900}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/live.html#matters');await p.waitForTimeout(2500);
const r=await p.evaluate(async()=>{
  window.__hqWho="Test Person"; const out={}; const wait=ms=>new Promise(r=>setTimeout(r,ms));
  const E=editionsSorted().filter(x=>!x.archived).pop()||editionsSorted().pop();
  go("matters"); MS.ed=E.id; MS.sub="sections"; renderMatters(); await wait(200);
  const pg=()=>document.getElementById("page-matters");
  pg().querySelector("#ms-recur").click(); await wait(300);
  out.newPane = /New Recurring Section/.test($("#pane-title").textContent) && /every edition from/.test($("#f-_rec").textContent) && !$("#pf-del");
  $("#f-name").value="Tech Tip of the Month"; $("#f-headline").value="December's Tip";
  $("#pf-save").click(); await wait(400);
  const rec=recList().find(x=>x.name==="Tech Tip of the Month"); const k=rec&&rec.key;
  out.saved = !!rec && rec.start===E.month && !rec.end && (S.sections[E.month+"__"+k]||{}).headline==="December's Tip" && !("name" in (S.sections[E.month+"__"+k]||{}));
  const sec=edSections(E).find(s=>s.k===k); out.inThisEdition = !!sec && sec.on && sec.meta.name==="Tech Tip of the Month";
  out.inEmail = /Tech Tip of the Month/i.test(buildEmail(E,false)) && buildEmail(E,false).includes(esc("December's Tip")) && /Tech Tip of the Month/i.test(buildText(E));
  renderMatters(); await wait(100); out.rowSays = /Tech Tip of the Month/.test(pg().innerText) && /Every month/.test(pg().innerText);
  /* dragged under the President's Vieaux Point, it keeps that spot next month */
  const ord=edSections(E).map(s=>s.k).filter(x=>x!==k); ord.splice(ord.indexOf("vieaux")+1,0,k); await patch("editions",E.id,{order:ord}); await wait(100);
  await startNextEdition(); await wait(400);
  const N=editionsSorted().pop(); const ns=edSections(N), at=ns.findIndex(s=>s.k===k);
  out.nextHasIt = N.month>E.month && at>=0 && ns[at].on && ns[at-1].k==="vieaux" && (N.order||[]).includes(k);
  out.nextEmpty = !(S.sections[N.month+"__"+k]||{}).headline && (S.sections[N.month+"__"+k]||{}).status==="waiting";
  /* renamed from next month's panel: the name changes everywhere it runs */
  openSection(N,k); await wait(200); out.nameShown = $("#f-name").value==="Tech Tip of the Month";
  $("#f-name").value="Tech Tip"; $("#pf-save").click(); await wait(300);
  out.renamed = recOf(k).name==="Tech Tip" && edSections(E).find(s=>s.k===k).meta.name==="Tech Tip";
  /* stopped after next month's edition */
  openSection(N,k); await wait(200); $("#rec-stop").click(); await wait(300);
  out.stopped = recOf(k).end===N.month && /Runs through|Keep Running/.test($("#f-_rec").textContent); closePane(true);
  await startNextEdition(); await wait(400);
  const N2=editionsSorted().pop();
  out.goneAfter = N2.month>N.month && !edSections(N2).some(s=>s.k===k) && !(N2.order||[]).includes(k) && !S.sections[N2.month+"__"+k];
  out.earlierKept = edSections(E).some(s=>s.k===k && s.on) && edSections(N).some(s=>s.k===k && s.on);
  /* brought back */
  openSection(N,k); await wait(200); $("#rec-keep").click(); await wait(300); closePane(true);
  out.back = !recOf(k).end && edSections(N2).some(s=>s.k===k && s.on);
  /* a one-off section is still just one month */
  pg().querySelector("#ms-oneoff") && (MS.ed=E.id, renderMatters()); await wait(100);
  pg().querySelector("#ms-oneoff").click(); await wait(200); $("#f-name").value="Sponsor Banner"; $("#pf-save").click(); await wait(300);
  const ok1=Object.values(S.sections).find(s=>s.name==="Sponsor Banner"); out.oneOffStill = !!ok1 && !recOf(ok1.key) && !edSections(N2).some(s=>s.k===ok1.key);
  out.ok=Object.values(out).every(v=>v===true); return out; });
console.log(JSON.stringify(r), errs.length?errs:"errors []"); if(errs.length) r.ok=false;
await b.close(); process.exit(r.ok?0:1);})();
