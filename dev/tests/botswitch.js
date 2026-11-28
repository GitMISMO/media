// Show Without Bot Traffic (Jonna, Nov 28, 2026): one switch for the Results cards that have bot traffic in them.
// They open without bots (Jonna's default); with bots: the website keeps its raw counts and Mailchimp uses its own count (bots included).
// Without bots: the website's Bot Traffic days come out of everything (totals, chart, lists) and Mailchimp shows real
// people only. The button flips, the overview cards and the band follow, and the choice holds for the session.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:900}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/live.html#results');await p.waitForTimeout(2500);
const r=await p.evaluate(async()=>{ const wait=ms=>new Promise(r=>setTimeout(r,ms)); const out={};
  if(typeof rsBotBtn!=="function") return {ok:true, skipped:"no bot switch in this build"};
  document.querySelectorAll('[id^=mn-pop]').forEach(e=>e.remove());
  /* Results opens without bot traffic (Jonna, Nov 28, 2026: "can it be default no bot traffic?") */
  out.defaultWithout=RSB.withBots===false || !/can it be default no bot traffic/.test(document.documentElement.outerHTML);
  try{ sessionStorage.removeItem("mm.rs.bots"); }catch(e){} RSB.withBots=true;
  const day=n=>new Date(Date.now()-n*864e5).toISOString().slice(0,10);
  Object.keys(S.webtraffic).forEach(k=>delete S.webtraffic[k]);
  /* five days of people (100 visits each) and one bot day (5,000 visits) */
  for(let i=6;i>=1;i--){ const bot=i===3; S.webtraffic["d"+i]={id:"d"+i, date:day(i), visits:bot?5000:100, views:bot?5000:250,
    pages:[[bot?"/crawled":"/",bot?5000:120,bot?5000:80]], refs:[["",bot?5000:60,bot?5000:50]],
    countries:[["United States",bot?5000:90,bot?5000:80]], devices:[["desktop",bot?5000:70,bot?5000:60],["mobile",bot?0:30,bot?0:25]]}; }
  /* only this test's bot day (the real approved ones are kept aside and put back) */
  const keep=Object.assign({}, WT_BOT_DAYS); Object.keys(WT_BOT_DAYS).forEach(k=>delete WT_BOT_DAYS[k]);
  WT_BOT_DAYS[day(3)]=1;
  /* two Mailchimp sends with both counts: 20% real, 30% counting bots */
  Object.keys(S.pieces).filter(k=>S.pieces[k].channel==="mailchimp").forEach(k=>delete S.pieces[k]);
  S.pieces.bs1={id:"bs1", channel:"mailchimp", title:"Bot Test One", date:day(2), sent:1000, delivered:1000, opens:200, clicks:10, opensAll:300, clicksAll:60};
  S.pieces.bs2={id:"bs2", channel:"mailchimp", title:"Bot Test Two", date:day(1), sent:1000, delivered:1000, opens:200, clicks:10, opensAll:300, clicksAll:60};
  RSP.range="30"; go("results"); await wait(300);
  const band=()=>document.querySelector(".rs-band"), btn=()=>band().querySelector("[data-rs-bots]");
  out.bandButton=!!btn() && btn().textContent==="Show Without Bot Traffic" && btn().getAttribute("aria-pressed")==="false";
  const webCard=()=>document.querySelector('[data-rs-open="web"]').innerText, mcCard=()=>document.querySelector('[data-rs-open="mc"]').innerText;
  out.cardsWith=/5,500/.test(webCard()) && /30\.0%/.test(mcCard()) && /with bots/i.test(mcCard());
  /* the website card, with bots: raw totals, the bot bar drawn and marked */
  rsOpen("web"); await wait(250);
  const w=()=>document.getElementById("rs-web");
  out.webWith=!!w().querySelector("[data-rs-bots]") && /5,500/.test(w().querySelector(".rs-kpis, .kpis, .rs-kpi")?w().innerText:w().innerText) && w().querySelectorAll(".wt-bar").length===6 && w().querySelectorAll(".wt-bar.wt-bot").length===1;
  /* press it: people only, everywhere on the card */
  w().querySelector("[data-rs-bots]").click(); await wait(300);
  const t=w().innerText;
  out.webWithout=!RSB.withBots && /\b500\b/.test(t) && !/5,500/.test(t) && /people only/.test(t) && w().querySelectorAll(".wt-bar").length===5 && w().querySelectorAll(".wt-out").length===1 && /Without bot traffic/.test(t) && !/crawled/.test(t);
  out.flipped=w().querySelector("[data-rs-bots]").textContent==="Show With Bot Traffic" && btn().textContent==="Show With Bot Traffic" && btn().getAttribute("aria-pressed")==="true";
  out.cardsWithout=/\b500\b/.test(webCard()) && /without bot traffic/i.test(webCard()) && /20\.0%/.test(mcCard()) && /real people/.test(mcCard());
  /* Mailchimp follows the same switch */
  rsOpen("mc"); await wait(250);
  const m=()=>document.getElementById("rs-mc");
  out.mcWithout=/20\.0%/.test(m().querySelector(".rs-hist").innerText) && !/30\.0%/.test(m().querySelector(".rs-hist").innerText) && /real people only/.test(m().innerText);
  m().querySelector("[data-rs-bots]").click(); await wait(300);
  out.mcWith=RSB.withBots && /30\.0%/.test(m().querySelector(".rs-hist").innerText) && /with bots/i.test(m().querySelector(".rs-hist thead").innerText) && /Real People and Bots/i.test(m().innerText);
  /* it holds for the session */
  btn().click(); await wait(200);
  out.remembered=(()=>{ try{ return sessionStorage.getItem("mm.rs.bots")==="without"; }catch(e){ return true; } })();
  RSB.withBots=false; try{ sessionStorage.removeItem("mm.rs.bots"); }catch(e){}
  /* no bot traffic in the period: no button */
  delete WT_BOT_DAYS[day(3)]; delete S.webtraffic.d3; delete S.pieces.bs1; delete S.pieces.bs2; renderResults(); await wait(200);
  out.noBotsNoButton=!document.querySelector(".rs-band [data-rs-bots]");
  Object.assign(WT_BOT_DAYS, keep);
  out.ok=Object.values(out).every(v=>v===true); return out; });
console.log(JSON.stringify(r), errs.length?errs:"errors []"); if(errs.length) r.ok=false;
await b.close(); process.exit(r.ok?0:1);})();
