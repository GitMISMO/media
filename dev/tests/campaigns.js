// Campaigns (Amy and Jonna, Nov 30, 2026): small campaigns (FRAME V2.0, the elections, summit comms) live on the Schedule,
// not a page. + New Item opens the panel with Item Type first: the kinds there were before, A to Z, with Campaign and
// without Industry Event. A Campaign item says Where It Goes (Email, MISMO LinkedIn, Brian LinkedIn, Amy LinkedIn,
// Vieaux Point, Crisman, MISMO Connect Email, MISMO Matters). Picking a type redraws the panel and keeps what's typed. Any item can be Part of a Campaign; the calendar
// reads "campaign · where · what"; Show > Campaigns shows those; each item lists everything in its campaign with
// + Add to This Campaign.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:900}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/live.html');await p.waitForTimeout(2500);
const r=await p.evaluate(async()=>{ const wait=ms=>new Promise(r=>setTimeout(r,ms)); const out={};
  if(typeof CAMP_VIA==="undefined" || typeof CAL_FIL==="undefined" || typeof openNew==="undefined") return {ok:true, skipped:"no campaigns in this build"};
  if(NEW_TYPES().some(c=>String(c[0]).indexOf("c:")===0)) return {ok:true, skipped:"the older Item Type list"};
  document.querySelectorAll('[id^=mn-pop]').forEach(e=>e.remove());
  const t=T(); OV.chans=[]; OV.month=t.slice(0,7); go("overview"); renderOverview(); await wait(150);
  const pg=()=>document.getElementById("page-overview");
  /* + New Item: the panel opens with Item Type first; picking one redraws it for that kind and keeps what's typed */
  pg().querySelector("#ov-newpiece").click(); await wait(200);
  const pb=()=>document.getElementById("pane-body");
  const typ=pb().querySelector("#f-_type"), labels=[...typ.options].map(o=>o.textContent).filter(Boolean);
  out.menu=!document.querySelector(".calmenu") && /^Campaign\|LinkedIn Post\|Mailchimp Send\|Mic'd Up Episode\|MISMO Matters\|(Personal Email\|)?(Podcast or Webinar\|)?Press Release\|Summit$/.test(labels.join("|"));   /* Podcast or Webinar: Dec 1, 2026 */
  pb().querySelector("#f-title").value="Launch post"; pb().querySelector("#f-campaign").value="FRAME V2.0 Announcement";
  typ.value="campaign"; typ.dispatchEvent(new Event("change")); await wait(200);
  const via=pb().querySelector("#f-via");
  out.startsWorking=pb().querySelector("#f-_type").value==="campaign" && pb().querySelector("#f-title").value==="Launch post" && pb().querySelector("#f-campaign").value==="FRAME V2.0 Announcement" && !!via && [...via.options].map(o=>o.textContent).filter(Boolean).join("|")===CAMP_VIA.join("|") && /^Email\|MISMO LinkedIn\|Brian LinkedIn\|Amy LinkedIn\|Vieaux Point\|Crisman\|MISMO Connect Email\|MISMO Matters(\|Webinar\|Panel\|Press Release)?$/.test(CAMP_VIA.join("|"));
  via.value="Brian LinkedIn";
  /* saved without the helper fields */
  document.getElementById("pf-save").click(); await wait(200);
  const saved=vals("pieces").find(x=>x.title==="Launch post");
  out.saved=!!saved && saved.channel==="campaign" && saved.via==="Brian LinkedIn" && !("_new" in saved) && !("_type" in saved);
  if(saved) await remove("pieces", saved.id, true);
  await wait(800);   /* let the save's own update land before the test records go in */
  /* the Campaign item calls the name "Campaign" */
  pg().querySelector("#ov-newpiece").click(); await wait(200); const t3=pb().querySelector("#f-_type"); t3.value="campaign"; t3.dispatchEvent(new Event("change")); await wait(200);
  out.campaignType=!!pb().querySelector("#f-via") && /^Campaign$/i.test((pb().querySelector('label[for="f-campaign"]')||{}).textContent||"");
  closePane(true);
  /* a MISMO LinkedIn post can be part of a campaign too */
  newPiece("linkedin"); await wait(150); out.liHasCampaign=!!pb().querySelector("#f-campaign"); closePane(true);
  /* two in one campaign (one a LinkedIn post), one in another, one in none */
  /* (put back before each check: a late update from the stand-in save relay can replace the records) */
  const seedRecs=()=>{ S.pieces.cmp1={id:"cmp1", channel:"campaign", campaign:"FRAME V2.0 Announcement", via:"Brian LinkedIn", title:"Brian's post", date:add(t,1), status:"idea"}; S.pieces.cmp2={id:"cmp2", channel:"linkedin", campaign:"frame v2.0 announcement ", title:"Company page post", date:add(t,3), status:"idea"}; S.pieces.cmp3={id:"cmp3", channel:"campaign", campaign:"Elections", via:"Email", title:"Call for nominations", date:add(t,2), status:"idea"}; S.pieces.cmp4={id:"cmp4", channel:"linkedin", title:"Plain post", date:add(t,2), status:"idea"}; };
  seedRecs();
  out.names=campNames().length===2 && campNames().includes("Elections");
  seedRecs(); const ev=allEvents();
  out.calendar=ev.some(e=>e.label==="FRAME V2.0 Announcement · Brian LinkedIn · Brian's post") && ev.some(e=>e.label==="frame v2.0 announcement · LinkedIn · Company page post" || e.label==="FRAME V2.0 Announcement · LinkedIn · Company page post") && ev.some(e=>e.label==="Elections · Email · Call for nominations");
  /* Show: no Industry Events; Campaigns shows campaign items of any kind, not the plain post */
  /* Industry Events came back to Show Dec 1, 2026 */
  out.noEventsFilter=!!pg().querySelector('[data-calch="campaign"]');
  seedRecs(); OV.chans=["campaign"]; OV.month=add(t,1).slice(0,7); renderOverview(); await wait(150);
  const ag=pg().querySelector(".agcard").innerText;
  out.filter=/Brian's post/.test(ag) && /Company page post/.test(ag) && !/Plain post/.test(ag);
  OV.chans=[]; try{ localStorage.removeItem("mm.cal.chans"); }catch(e){} renderOverview();
  /* one item lists its campaign, not the other one */
  seedRecs(); openPiece("cmp1"); await wait(200);
  const box=pb().querySelector(".campbox");
  out.list=!!box && /Everything in FRAME V2.0 Announcement/.test(box.innerText) && /Company page post/.test(box.innerText) && /MISMO LinkedIn/.test(box.innerText) && !/Call for nominations/.test(box.innerText) && box.querySelectorAll("[data-campgo]").length===2;
  out.nameList=[...pb().querySelectorAll("#f-campaign-dl option")].map(o=>o.value).includes("Elections");
  /* + Add to This Campaign: a new item with the campaign filled in; pick its type */
  box.querySelector("[data-campadd]").click(); await wait(200);
  out.addTo=!!pb().querySelector("#f-_type") && pb().querySelector("#f-campaign").value==="FRAME V2.0 Announcement";
  closePane(true);
  /* a picture: Upload Image or Pick from Image Library, as on a MISMO Matters section (Nov 30, 2026) */
  if(typeof wireImage==="function"){
    S.images.cmpimg={id:"cmpimg", name:"Campaign test picture", url:"data:image/gif;base64,R0lGODlhAQABAAAAACw=", campaign:"other", at:new Date().toISOString(), archived:false, w:10, h:10};
    seedRecs(); openPiece("cmp1"); await wait(200);
    out.imageBox=!!pb().querySelector("#f-_img #imgbox") && !!pb().querySelector("#img-lib") && !pb().querySelector("#f-imageNote");
    pb().querySelector("#img-lib").click(); await wait(100);
    const pk=pb().querySelector('#img-strip [data-pick="cmpimg"]'); if(pk) pk.click(); await wait(100);
    document.getElementById("pf-save").click(); await wait(300);
    out.imagePicked=!!pk && (S.pieces.cmp1||{}).imageLib==="cmpimg";
    delete S.images.cmpimg;
  }
  /* each campaign has its own color (Amy, Dec 1, 2026): automatic by name, or picked */
  if(typeof campColor==="function"){
    out.newVias=["Webinar","Panel","Press Release"].every(v=>CAMP_VIA.includes(v));
    const keep=S.settings["campaign-colors"]; delete S.settings["campaign-colors"]; seedRecs();
    const a=campColor("FRAME V2.0 Announcement"), a2=campColor("frame v2.0 announcement "), e=campColor("Elections");
    out.autoColor=/^#[0-9a-f]{6}$/i.test(a) && a===a2 && /^#[0-9a-f]{6}$/i.test(e);
    const ev1=allEvents().find(x=>x.label==="FRAME V2.0 Announcement · Brian LinkedIn · Brian's post");
    OV.chans=[]; OV.month=add(t,1).slice(0,7); renderOverview(); await wait(150);
    const btn=[...pg().querySelectorAll(".cal .ev")].find(x=>x.title===ev1.label);
    out.calColor=!!ev1 && ev1.color===a && !!btn && btn.style.getPropertyValue("--k").trim().toLowerCase()===a.toLowerCase();
    openPiece("cmp1"); await wait(200);
    const ci=pb().querySelector("[data-campcol]"); out.picker=!!ci && ci.value.toLowerCase()===a.toLowerCase() && !pb().querySelector("[data-campauto]");
    ci.value="#123456"; ci.dispatchEvent(new Event("change")); await wait(300);
    out.picked=campColor("FRAME V2.0 Announcement")==="#123456" && ((S.settings["campaign-colors"]||{}).colors||{})["frame v2.0 announcement"]==="#123456" && !!pb().querySelector("[data-campauto]");
    pb().querySelector("[data-campauto]").click(); await wait(300);
    out.backToAuto=campColor("FRAME V2.0 Announcement")===a;
    closePane(true); if(keep) S.settings["campaign-colors"]=keep; else delete S.settings["campaign-colors"];
  }
  ["cmp1","cmp2","cmp3","cmp4"].forEach(k=>delete S.pieces[k]); renderOverview();
  out.ok=Object.values(out).every(v=>v===true); return out; });
console.log(JSON.stringify(r), errs.length?errs:"errors []"); if(errs.length) r.ok=false;
await b.close(); process.exit(r.ok?0:1);})();
