// Campaigns (Amy and Jonna, Nov 30, 2026): small campaigns (FRAME V2.0, the elections, summit comms) live on the Schedule,
// not a page. + New Item asks what it is and starts it straight away, Amy's other channels included (Brian LinkedIn Post,
// Amy LinkedIn Post, Vieaux Point, Crisman, Email, MISMO Connect Email). Any item can be Part of a Campaign; the calendar
// reads "campaign · where · what"; Show > Campaigns shows those; each item lists everything in its campaign with
// + Add to This Campaign. Industry Events are not in Show.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:900}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/live.html');await p.waitForTimeout(2500);
const r=await p.evaluate(async()=>{ const wait=ms=>new Promise(r=>setTimeout(r,ms)); const out={};
  if(typeof CAMP_VIA==="undefined" || typeof CAL_FIL==="undefined") return {ok:true, skipped:"no campaigns in this build"};
  document.querySelectorAll('[id^=mn-pop]').forEach(e=>e.remove());
  const t=T(); OV.chans=[]; OV.month=t.slice(0,7); go("overview"); renderOverview(); await wait(150);
  const pg=()=>document.getElementById("page-overview");
  /* + New Item: pick what it is, and it opens ready to work */
  pg().querySelector("#ov-newpiece").click(); await wait(80);
  const menu=document.querySelector(".calmenu"), kinds=[...menu.querySelectorAll("[data-k]")].map(b=>b.textContent.trim());
  out.menu=["MISMO LinkedIn Post","Brian LinkedIn Post","Amy LinkedIn Post","Vieaux Point","Crisman","Email","MISMO Connect Email"].every(k=>kinds.includes(k)) && !kinds.includes("Campaign Item");
  menu.querySelector('[data-k="c:Brian LinkedIn"]').click(); await wait(200);
  const pb=()=>document.getElementById("pane-body");
  out.startsWorking=/New Brian LinkedIn Post/.test(document.getElementById("pane-title").textContent) && pb().querySelector("#f-via").value==="Brian LinkedIn" && !!pb().querySelector("#f-campaign") && /What It Is/.test(pb().textContent);
  closePane(true); await wait(50);
  /* a MISMO LinkedIn post can be part of a campaign too */
  newPiece("linkedin"); await wait(150); out.liHasCampaign=!!pb().querySelector("#f-campaign"); closePane(true);
  /* two in one campaign (one a LinkedIn post), one in another, one in none */
  S.pieces.cmp1={id:"cmp1", channel:"campaign", campaign:"FRAME V2.0 Announcement", via:"Brian LinkedIn", title:"Brian's post", date:add(t,1), status:"idea"};
  S.pieces.cmp2={id:"cmp2", channel:"linkedin", campaign:"frame v2.0 announcement ", title:"Company page post", date:add(t,3), status:"idea"};
  S.pieces.cmp3={id:"cmp3", channel:"campaign", campaign:"Elections", via:"Email", title:"Call for nominations", date:add(t,2), status:"idea"};
  S.pieces.cmp4={id:"cmp4", channel:"linkedin", title:"Plain post", date:add(t,2), status:"idea"};
  out.names=campNames().length===2 && campNames().includes("Elections");
  const ev=allEvents();
  out.calendar=ev.some(e=>e.label==="FRAME V2.0 Announcement · Brian LinkedIn · Brian's post") && ev.some(e=>e.label==="frame v2.0 announcement · LinkedIn · Company page post" || e.label==="FRAME V2.0 Announcement · LinkedIn · Company page post") && ev.some(e=>e.label==="Elections · Email · Call for nominations");
  /* Show: no Industry Events; Campaigns shows campaign items of any kind, not the plain post */
  out.noEventsFilter=!pg().querySelector('[data-calch="events"]') && !!pg().querySelector('[data-calch="campaign"]');
  OV.chans=["campaign"]; OV.month=add(t,1).slice(0,7); renderOverview(); await wait(150);
  const ag=pg().querySelector(".agcard").innerText;
  out.filter=/Brian's post/.test(ag) && /Company page post/.test(ag) && !/Plain post/.test(ag);
  OV.chans=[]; try{ localStorage.removeItem("mm.cal.chans"); }catch(e){} renderOverview();
  /* one item lists its campaign, not the other one */
  openPiece("cmp1"); await wait(200);
  const box=pb().querySelector(".campbox");
  out.list=!!box && /Everything in FRAME V2.0 Announcement/.test(box.innerText) && /Company page post/.test(box.innerText) && /MISMO LinkedIn/.test(box.innerText) && !/Call for nominations/.test(box.innerText) && box.querySelectorAll("[data-campgo]").length===2;
  out.nameList=[...pb().querySelectorAll("#f-campaign-dl option")].map(o=>o.value).includes("Elections");
  /* + Add to This Campaign: pick what it is; it starts with the campaign filled in */
  box.querySelector("[data-campadd]").click(); await wait(80);
  const m2=document.querySelector(".calmenu"); out.addMenu=!!m2 && /Add to FRAME V2.0 Announcement/.test(m2.innerText);
  m2.querySelector('[data-k="c:Vieaux Point"]').click(); await wait(200);
  out.addTo=pb().querySelector("#f-via").value==="Vieaux Point" && pb().querySelector("#f-campaign").value==="FRAME V2.0 Announcement";
  closePane(true); ["cmp1","cmp2","cmp3","cmp4"].forEach(k=>delete S.pieces[k]); renderOverview();
  out.ok=Object.values(out).every(v=>v===true); return out; });
console.log(JSON.stringify(r), errs.length?errs:"errors []"); if(errs.length) r.ok=false;
await b.close(); process.exit(r.ok?0:1);})();
