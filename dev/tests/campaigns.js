// Campaigns (Amy, Nov 30, 2026): small campaigns (FRAME V2.0, the elections, summit comms) are Schedule items, not a page.
// + New Item offers Campaign Item; each item names its campaign (a list of names already in use) and where it goes
// (Email, MISMO LinkedIn, Brian LinkedIn, Amy LinkedIn, Vieaux Point, Crisman, MISMO Connect Email, MISMO Matters).
// The calendar shows "campaign · where · what", Show has Campaigns, and each item lists everything in its campaign
// with + Add to This Campaign.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:900}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/live.html');await p.waitForTimeout(2500);
const r=await p.evaluate(async()=>{ const wait=ms=>new Promise(r=>setTimeout(r,ms)); const out={};
  if(typeof CAMP_VIA==="undefined") return {ok:true, skipped:"no campaigns in this build"};
  document.querySelectorAll('[id^=mn-pop]').forEach(e=>e.remove());
  out.inMenu=CAL_ADD.some(c=>c[0]==="campaign" && c[1]==="Campaign Item") && CAL_CHANS.some(c=>c[0]==="campaign");
  out.vias=CAMP_VIA.join("|")==="Email|MISMO LinkedIn|Brian LinkedIn|Amy LinkedIn|Vieaux Point|Crisman|MISMO Connect Email|MISMO Matters";
  /* a new campaign item: the form */
  const t=T(); newItem("campaign", add(t,1)); await wait(200);
  const pb=()=>document.getElementById("pane-body");
  const via=pb().querySelector("#f-via"), camp=pb().querySelector("#f-campaign");
  out.form=!!camp && !!via && via.options.length===9 && /What It Is/.test(pb().textContent) && !/Also Use It In/.test(pb().textContent) && /Campaign Item/.test(document.getElementById("pane-title").textContent);
  closePane(true); await wait(50);
  /* two in one campaign, one in another */
  S.pieces.cmp1={id:"cmp1", channel:"campaign", campaign:"FRAME V2.0 Announcement", via:"Brian LinkedIn", title:"Brian's post", date:add(t,1), status:"idea"};
  S.pieces.cmp2={id:"cmp2", channel:"campaign", campaign:"frame v2.0 announcement ", via:"MISMO Matters", title:"Newsletter story", date:add(t,3), status:"idea"};
  S.pieces.cmp3={id:"cmp3", channel:"campaign", campaign:"Elections", via:"Email", title:"Call for nominations", date:add(t,2), status:"idea"};
  out.names=campNames().length===2 && campNames().includes("Elections");
  const ev=allEvents().filter(e=>e.k==="campaign");
  out.calendar=ev.some(e=>e.label==="FRAME V2.0 Announcement · Brian LinkedIn · Brian's post") && ev.some(e=>e.label==="Elections · Email · Call for nominations");
  OV.chans=["campaign"]; OV.month=add(t,1).slice(0,7); go("overview"); renderOverview(); await wait(200);
  const pg=document.getElementById("page-overview");
  out.filter=!!pg.querySelector('[data-calch="campaign"]') && /Brian's post/.test(pg.innerText);
  OV.chans=[]; try{ localStorage.removeItem("mm.cal.chans"); }catch(e){}
  /* one item lists its campaign, not the other one */
  openPiece("cmp1"); await wait(200);
  const box=pb().querySelector(".campbox");
  out.list=!!box && /Everything in FRAME V2.0 Announcement/.test(box.innerText) && /Newsletter story/.test(box.innerText) && !/Call for nominations/.test(box.innerText) && box.querySelectorAll("[data-campgo]").length===2;
  out.nameList=[...pb().querySelectorAll("#f-campaign-dl option")].map(o=>o.value).includes("Elections");
  let seed=null; const np=window.newPiece; window.newPiece=(ch,s)=>{ seed=[ch,s]; };
  box.querySelector("[data-campadd]").click(); window.newPiece=np;
  out.addTo=!!seed && seed[0]==="campaign" && seed[1].campaign==="FRAME V2.0 Announcement";
  closePane(true); renderOverview(); delete S.pieces.cmp1; delete S.pieces.cmp2; delete S.pieces.cmp3;
  out.ok=Object.values(out).every(v=>v===true); return out; });
console.log(JSON.stringify(r), errs.length?errs:"errors []"); if(errs.length) r.ok=false;
await b.close(); process.exit(r.ok?0:1);})();
