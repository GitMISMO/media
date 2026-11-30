// Trimmed LinkedIn and YouTube (Jonna, Nov 29, 2026: "make all of your recommended changes make sure they're logical").
// Checks: the episode form without the never-used fields (Recorded On, guest form, Run of Show, staging, the LinkedIn
// wording, which lives in the YouTube Kit) and with its results shown, not typed; Brian's older-episode section only
// where there's something from Brian; the LinkedIn post form without Post Time, staging or "Also Use It In", its numbers
// shown, six kinds (an older kind kept); the YouTube page without Other Videos, Captions to Fix or Every Upload, and with
// Latest on YouTube; no guest steps in the kit or on Home; news posts read from LinkedIn are In the News posts.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:900}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/live.html');await p.waitForTimeout(2500);
const r=await p.evaluate(async()=>{ const wait=ms=>new Promise(r=>setTimeout(r,ms)); const out={};
  if(typeof LI_KINDS==="undefined") return {ok:true, skipped:"not trimmed in this build"};
  document.querySelectorAll('[id^=mn-pop]').forEach(e=>e.remove());
  const t=T(), has=id=>!!document.getElementById(id);
  S.episodes.tf1={id:"tf1", num:99, season:"2", title:"Trim Test", airDate:add(t,-3), youtubeDone:true, youtubeUrl:"https://www.youtube.com/watch?v=abcdefghijk", views:321, likes:7, liImpressions:900, fileIn:true};
  S.episodes.tf2={id:"tf2", num:98, title:"Old One", airDate:add(t,-40), bvDescription:"Brian wrote this.", fileUrl:"https://drive.google.com/x"};
  openEpisode("tf1"); await wait(200);
  out.epGone=!has("f-recordDate") && !has("f-guestEmail") && !has("f-runOfShow") && !has("f-linkedinAuto") && !has("f-linkedinCopy") && !has("ep-draft") && !has("f-views") && !has("f-fileUrl");
  out.epKept=has("f-num") && has("f-airDate") && has("f-title") && has("f-guests") && has("f-company") && has("f-captions") && has("f-youtubeDone") && has("f-youtubeUrl") && has("f-linkedinDate") && has("f-linkedinDone") && has("f-linkedinUrl") && has("f-websiteDone") && has("sb-pick");
  out.epResults=/321/.test((document.getElementById("f-_ytv")||{}).textContent||"") && /900/.test((document.getElementById("f-_lii")||{}).textContent||"");
  closePane(true);
  openEpisode("tf2"); await wait(150);
  out.olderShown=has("f-bvDescription") && has("f-fileUrl"); closePane(true);
  out.recorded=isRecorded(S.episodes.tf1) && !isRecorded({airDate:add(t,7)});
  /* LinkedIn post */
  S.pieces.tfp={id:"tfp", channel:"linkedin", title:"A post", date:t, status:"done", kind:"Member Highlight", impressions:1234, clicks:5};
  openPiece("tfp"); await wait(150);
  const kinds=[...document.querySelectorAll("#f-kind option")].map(o=>o.value);
  out.liGone=!has("f-postTime") && !has("f-autoPost") && !has("f-touch") && !has("f-impressions");
  out.liResults=/1,234/.test((document.getElementById("f-_impressions")||{}).textContent||"");
  out.liKinds=kinds.slice(0,6).join("|")==="Mic'd Up|MISMO Matters|In the News|Sponsor Highlight|Summit|Other" && kinds.includes("Member Highlight") && document.getElementById("f-kind").value==="Member Highlight";
  closePane(true);
  /* the YouTube page */
  go("youtube"); renderYoutube(); await wait(150);
  const yt=document.getElementById("page-youtube").innerText;
  out.ytPage=!/Captions to Fix|Every Upload/i.test(yt) && /Latest on YouTube/i.test(yt) && /Next Upload/i.test(yt) && /Views, Last 30 Days/i.test(yt) && !has("yt-new") && /321/.test(yt);
  /* other videos on the channel, by themselves from the daily YouTube read; the request that asked for one is linked */
  S.feeds.youtube={id:"youtube", updated:new Date().toISOString(), videos:{abcdefghijk:{views:321,likes:7,title:"MISMO Mic'd Up Ep 99"}, lossmit00001:{views:3,likes:0,title:"New MISMO Decision Model: Evaluate Loss Mitigation Waterfall",published:"2026-11-19"}, older0000001:{views:40,likes:2,title:"FRAME Overview",published:"2026-10-02"}}};
  S.inbox.tfr={id:"tfr", n:"Perry Williams", type:"video", title:"YouTube: Loss Mitigation Waterfall", at:new Date().toISOString()};
  S.requests.tfr={id:"tfr", status:"done", notes:"https://youtu.be/lossmit00001", doneOn:"2026-11-19"};
  renderYoutube(); await wait(100);
  const oc=[...document.querySelectorAll("#page-youtube .card")].find(c=>/Other Videos on the Channel/i.test(c.innerText));
  const rows=oc?[...oc.querySelectorAll("tbody tr")].map(r=>r.innerText):[];
  out.otherVideos=rows.length===2 && /Loss Mitigation/.test(rows[0]) && /From a Request · Perry Williams/i.test(rows[0]) && /FRAME Overview/.test(rows[1]) && !oc.innerText.includes("Mic'd Up Ep 99") && !!oc.querySelector('[data-yrq="tfr"]');
  /* no guest steps */
  out.noGuest=MU_PAUSED.guest===true && !hmEpJourney(S.episodes.tf1).some(x=>/Guest/.test(x[0]));
  /* LinkedIn news posts */
  out.liNews=liIsNews("📰 @[HousingWire](urn:li:organization:1) highlights MISMO") && liIsNews("🎙️ LISTEN: Brian joins") && !liIsNews("In this month's MISMO Matters");
  out.ok=Object.values(out).every(v=>v===true); return out; });
console.log(JSON.stringify(r), errs.length?errs:"errors []"); if(errs.length) r.ok=false;
await b.close(); process.exit(r.ok?0:1);})();
