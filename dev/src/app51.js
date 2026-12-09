/* ================= Sponsor Posts for LinkedIn (Amy, asked through Jonna Dec 9, 2026) =================
   The prospectus promises every summit sponsor a dedicated LinkedIn post. When a sponsorship is approved in the
   Sponsorship Portal, MISMO Media makes that post by itself, as a draft on the LinkedIn page:
   - Source: the portal's applications (window.__hqSponsors, the same read as Thank You to Our Sponsors, app20.js), only
     approved summit sponsorships (sbApproved: Approved, Pending Payment, Paid, In Kind) whose summit, or one of whose
     summits for a Series, hasn't ended. Jonna, Dec 9, 2026: every 2027 sponsorship gets one, not only new approvals.
   - One post per sponsorship, in pieces: id li-sp-<application id>, channel linkedin, kind Sponsor Highlight, status
     Ready for Review, no date, owner Kelly. It carries sponsorApp, sponsorAppNo, sponsorCompany and sponsorSummit (empty
     for a Series: it counts for every summit), so the Sponsorship Portal ticks the sponsor's dedicated LinkedIn post
     once it's marked Posted (app27.js). A post that exists in any state (Not Posting, deleted) is never made again.
   - The words are written from the portal's facts only (company, level for each summit) and the summit's dates and place
     (SUMMITS). Kelly can add the sponsor's quote: it goes into the post, and an approved post goes back to Amy.
   - The graphic, 1080 x 1080 in MISMO's colors: the MISMO logo on a white plate, Thank You to Our Sponsor, the sponsor's
     logo on a white panel, the level and the summit. The logo comes from the Image Library (campaign Logos), else from
     the logo the sponsor sent with their application (sponFetchLogo). With no logo the post waits as Needs Logo and the
     graphic is drawn once the logo is there.
   - Amy (or Jonna or Vanessa) approves it, marks it Posted or Don't Post, the same buttons as MISMO Matters posts
     (app25.js). Nothing is posted, sent or emailed from here.
   The ids made are kept in settings/sponsor-posts {made:{id:at}}, so a deleted post isn't made again.
   Runs for someone who can save, with the LinkedIn page open or every 10 minutes while MISMO Media is open. */
const SPP={busy:false, at:0, err:"", n:0, drawing:{}, tried:{}};
const SPP_SIZE=1080;
const sppId=a=>"li-sp-"+String(a.id||"").replace(/[^A-Za-z0-9_-]+/g,"");
/* the Summits record for a portal name ("Winter 2027"), or a stand-in with the year and season */
function sppSummit(name){
  const m=String(name||"").match(/^(Winter|Spring|Fall) (\d{4})$/); if(!m) return null;
  const id=m[2]+"-"+m[1].toLowerCase(), s=SUMMITS.find(x=>x.id===id);
  /* a summit we have no record of ends about when that season's summit does (summitAfter's dates) */
  return s ? Object.assign({season:m[1], portal:name}, s) : {id, season:m[1], portal:name, name:m[2]+" "+m[1]+" Summit", start:"", end:m[2]+({Winter:"-01-16",Spring:"-06-12",Fall:"-09-18"})[m[1]], where:"", guess:true};
}
function sppSummits(a){ return sbSummitsOf(a).map(sppSummit).filter(Boolean); }
/* still to come: a summit of the sponsorship hasn't ended */
function sppUpcoming(a){ const t=T(); return sppSummits(a).some(s=>s.end>=t); }
/* the level for each summit ("Gold"), from the portal: per summit for a custom Series, else the year's level */
function sppTiers(a){ return sppSummits(a).map(s=>{ const t=sponTier(a, {name:s.season+" "+s.id.slice(0,4), year:+s.id.slice(0,4)}); return {s, tier:t ? t.charAt(0)+t.slice(1).toLowerCase() : ""}; }); }
function sppSeries(a){ return /^\d{4} Series$/.test(String(a.event||"").trim()); }
const sppWhere=s=>String(s.where||"").split(" · ")[0].trim();
function sppDates(s){
  if(!s.start || s.guess) return "";
  const a=P(s.start), b=P(s.end||s.start); if(!a||!b) return "";
  return a.getMonth()===b.getMonth() ? MONL[a.getMonth()]+" "+a.getDate()+"–"+b.getDate()+", "+a.getFullYear() : MONL[a.getMonth()]+" "+a.getDate()+"–"+MONL[b.getMonth()]+" "+b.getDate()+", "+b.getFullYear();
}
/* the level line on the graphic and in the post: "Gold Sponsor", or "Gold Sponsor (Winter), Silver Sponsor (Spring)" */
function sppLevel(a){
  const t=sppTiers(a), all=[...new Set(t.map(x=>x.tier).filter(Boolean))];
  if(!all.length) return "Sponsor";
  if(all.length===1) return all[0]+" Sponsor";
  return t.filter(x=>x.tier).map(x=>x.tier+" Sponsor ("+x.s.season+")").join(", ");
}
function sppWhat(a){
  const ss=sppSummits(a);
  if(sppSeries(a)) return "the "+String(a.event).slice(0,4)+" MISMO Summit Series";
  return "the "+(ss[0]?ss[0].name:String(a.event||""));
}
/* the post, from the portal's facts and the summit's dates and place only; the quote is Kelly's, word for word */
function sppText(a, quote){
  const co=String(a.company||"").trim(), lv=sppLevel(a), ss=sppSummits(a), q=String(quote||"").trim();
  const one=/^[A-Z][a-z]+ Sponsor$/.test(lv) || lv==="Sponsor";
  let t="Thank you to "+co+" for sponsoring "+sppWhat(a)+(one ? (lv==="Sponsor"?"!":" as a "+lv+"!") : "! "+co+" is our "+lv+".");
  if(q) t+="\n\n"+q;
  if(sppSeries(a)){
    const places=ss.map(s=>"the "+s.season+" Summit"+(sppWhere(s)?" in "+sppWhere(s):"")+(sppDates(s)?" ("+sppDates(s)+")":""));
    if(places.length) t+="\n\nSee them at "+(places.length>1?places.slice(0,-1).join(", ")+" and "+places[places.length-1]:places[0])+".";
  } else if(ss[0] && (sppDates(ss[0])||sppWhere(ss[0]))){
    t+="\n\nSee them at the "+ss[0].name+(sppDates(ss[0])?", "+sppDates(ss[0]):"")+(sppWhere(ss[0])?", at "+sppWhere(ss[0]):"")+".";
  }
  return t;
}
/* every sponsorship that should have a post, and its post if there is one */
function sppList(){ return sbApproved(SB.apps||SPN.apps||[]).filter(sppUpcoming).map(a=>({a, p:(S.pieces||{})[sppId(a)]||null})); }
function sppPosts(){ return vals("pieces").filter(p=>p && /^li-sp-/.test(p.id||"") && !p.archived); }

/* ---------- the graphic ---------- */
async function sppLogoImg(a){
  let im=sponLogo(a);
  if(!im){ try{ im=await sponFetchLogo(a, sponGroup(String(sppTiers(a)[0]&&sppTiers(a)[0].tier||"").toUpperCase())); }catch(e){ im=null; } }
  if(!im) return {im:null, img:null};
  try{ await imgEnsure(im); }catch(e){}
  return {im, img:await mlLoadImg(imgSrc(im))};
}
async function sppDraw(a, logoImg){
  const W=SPP_SIZE, H=SPP_SIZE, c=document.createElement("canvas"); c.width=W; c.height=H; const g=c.getContext("2d");
  try{ await Promise.all(["700","600","500","400"].map(w=>document.fonts.load(w+' 40px "IBM Plex Sans"'))); }catch(e){}
  const F=(w,s)=>w+" "+s+'px "IBM Plex Sans", "Segoe UI", Arial, sans-serif';
  const grd=g.createLinearGradient(0,0,W,H); grd.addColorStop(0,"#0d314c"); grd.addColorStop(1,"#06202f"); g.fillStyle=grd; g.fillRect(0,0,W,H);
  const glow=g.createRadialGradient(W-100,120,20,W-100,120,480); glow.addColorStop(0,"rgba(116,191,235,.28)"); glow.addColorStop(1,"rgba(116,191,235,0)"); g.fillStyle=glow; g.fillRect(0,0,W,H);
  g.fillStyle="#74bfeb"; g.fillRect(0,0,W,10);
  /* the MISMO logo on a white plate (it needs a light ground) */
  const mlogo=await sgLogo(); const px=64, py=60, pw=280, ph=72; g.fillStyle="#ffffff"; g.beginPath(); g.roundRect?g.roundRect(px,py,pw,ph,10):g.rect(px,py,pw,ph); g.fill();
  if(mlogo) g.drawImage(mlogo, px+20, py+(ph-36)/2, pw-40, (pw-40)*108/708);
  /* the summit, top right */
  const ss=sppSummits(a), s0=ss[0]||{};
  g.textAlign="right"; g.fillStyle="#a9d8f3"; g.font=F(600,22);
  g.fillText((sppSeries(a) ? String(a.event).slice(0,4)+" MISMO SUMMIT SERIES" : String(s0.name||"").toUpperCase()), W-64, 92);
  g.font=F(400,20); g.fillStyle="rgba(169,216,243,.85)";
  g.fillText(sppSeries(a) ? ss.map(s=>s.season).join(" · ") : [sppWhere(s0), sppDates(s0)].filter(Boolean).join(" · "), W-64, 122);
  g.textAlign="center";
  /* the headline */
  g.fillStyle="#74bfeb"; g.font=F(700,26); g.fillText("THANK YOU TO OUR SPONSOR", W/2, 246);
  g.fillRect(W/2-36, 264, 72, 5);
  /* the sponsor's logo on a white panel */
  const bx=110, by=316, bw=W-220, bh=420; g.fillStyle="#ffffff"; g.beginPath(); g.roundRect?g.roundRect(bx,by,bw,bh,14):g.rect(bx,by,bw,bh); g.fill();
  if(logoImg){ const pad=56, s=Math.min((bw-pad*2)/logoImg.width, (bh-pad*2)/logoImg.height), iw=logoImg.width*s, ih=logoImg.height*s; g.drawImage(logoImg, bx+(bw-iw)/2, by+(bh-ih)/2, iw, ih); }
  else { g.fillStyle="#0d314c"; let z=64; g.font=F(700,z); const co=String(a.company||"").trim(); while(z>28 && g.measureText(co).width>bw-80){ z-=2; g.font=F(700,z); } g.fillText(co, W/2, by+bh/2+z/3); }
  /* the level, on a squared tag, and the company's name under the panel */
  const lv=sppLevel(a).toUpperCase(); let lz=30; g.font=F(700,lz); while(lz>16 && g.measureText(lv).width>W-260){ lz-=1; g.font=F(700,lz); }
  const lw=g.measureText(lv).width+56, ly=by+bh+56; g.fillStyle="#74bfeb"; g.beginPath(); g.roundRect?g.roundRect(W/2-lw/2, ly, lw, lz+30, 5):g.rect(W/2-lw/2, ly, lw, lz+30); g.fill();
  g.fillStyle="#06202f"; g.fillText(lv, W/2, ly+lz+6);
  g.fillStyle="#ffffff"; let cz=34; g.font=F(600,cz); const nm=String(a.company||"").trim(); while(cz>20 && g.measureText(nm).width>W-160){ cz-=1; g.font=F(600,cz); }
  if(logoImg) g.fillText(nm, W/2, ly+lz+30+62);
  g.textAlign="left";
  g.fillStyle="rgba(116,191,235,.55)"; g.fillRect(64, H-56, W-128, 2);
  g.fillStyle="rgba(169,216,243,.85)"; g.font=F(500,19); g.fillText("MISMO® · The Mortgage Industry Standards Maintenance Organization", 64, H-24);
  return await new Promise(res=>c.toBlob(res, "image/png"));
}
/* draw (or redraw) a post's graphic; false while there's no logo */
async function sppGraphic(a, force){
  const id=sppId(a); if(SPP.drawing[id]) return false;
  const p=S.pieces[id]; if(!p) return false;
  if(p.imageId && !force) return true;
  SPP.drawing[id]=true;
  try{
    const lg=await sppLogoImg(a);
    if(!lg.img){ if(!p.needsLogo) await put("pieces", id, Object.assign({}, S.pieces[id], {needsLogo:true})); return false; }
    const blob=await sppDraw(a, lg.img); if(!blob) return false;
    const co=String(a.company||"").trim(), nm=("Sponsor-"+co+"-"+String(a.event||"")).replace(/[^A-Za-z0-9]+/g,"-").replace(/^-+|-+$/g,"")+"-linkedin.png";
    const made=await addImages([new File([blob], nm, {type:"image/png"})], {name:"LinkedIn: Thank You to "+co+" ("+String(a.event||"")+")", campaign:"linkedin", edition:"", company:co, alt:"Thank you to our sponsor "+co+", "+sppLevel(a)}, true);
    if(!made[0]) return false;
    const cur=S.pieces[id]||p, old=cur.imageId;
    await put("pieces", id, Object.assign({}, cur, {imageId:made[0].id, needsLogo:false, logoId:lg.im?lg.im.id:""}));
    if(old && old!==made[0].id && S.images[old]) await put("images", old, Object.assign({}, S.images[old], {archived:true}));
    return true;
  } finally { delete SPP.drawing[id]; }
}

/* ---------- making the posts ---------- */
async function sppSync(force){
  if(SPP.busy || STALE.on || !CANWRITE || !window.__hqSponsors || !LOADED.has("pieces") || !LOADED.has("images") || !LOADED.has("settings")) return;
  if(!force && Date.now()-SPP.at<10*60000) return;
  SPP.busy=true; SPP.at=Date.now(); SPP.err="";
  try{
    SB.apps=await window.__hqSponsors(); SB.at=Date.now();
    const list=sppList(); SPP.n=list.length; let made=0;
    const had=Object.assign({}, ((S.settings||{})["sponsor-posts"]||{}).made||{}), now={};
    for(const {a} of list){
      const id=sppId(a); if((S.pieces||{})[id] || had[id]) continue;   /* made once; a post set aside or deleted isn't made again */
      await put("pieces", id, {channel:"linkedin", kind:"Sponsor Highlight", title:"Sponsor: "+String(a.company).trim()+" ("+sppLevel(a)+", "+String(a.event)+")",
        copy:sppText(a,""), quote:"", link:"", date:"", owner:"Kelly", status:"review", sponsorApp:a.id, sponsorAppNo:String(a.appNo||""), sponsorCompany:String(a.company||"").trim(),
        sponsorSummit:sppSeries(a)?"":sppSummits(a).map(s=>s.portal)[0]||"", sponsorBy:"MISMO Media (approved in the Sponsorship Portal)", sponsorAt:T(),
        imageId:"", needsLogo:false, madeAt:new Date().toISOString(), approvedBy:"", approvedAt:"", archived:false});
      made++; now[id]=new Date().toISOString();
    }
    if(made) await put("settings", "sponsor-posts", Object.assign({}, (S.settings||{})["sponsor-posts"]||{}, {made:Object.assign(had, now)}));
    /* graphics: new posts, and posts that were waiting for a logo (each tried once a session unless the logo appears) */
    for(const {a, p} of sppList()){
      const cur=S.pieces[sppId(a)]; if(!cur || cur.imageId || cur.archived || cur.status==="canceled") continue;
      if(SPP.tried[cur.id] && !sponLogo(a)) continue; SPP.tried[cur.id]=1;
      try{ await sppGraphic(a); }catch(e){}
    }
    if(made) sbSoon();
  }catch(e){ SPP.err=(e&&e.message)||"couldn't read the Sponsorship Portal"; }
  finally{ SPP.busy=false; if(TAB==="linkedin") renderLinkedin(); }
}
setInterval(()=>{ if(document.visibilityState!=="hidden") sppSync(); }, 120000);

/* ---------- the card on the LinkedIn page ---------- */
function sppOpenState(){ try{ return localStorage.getItem("mmhq.sppOpen")!=="0"; }catch(e){ return true; } }
function sppCardHtml(){
  if(!window.__hqSponsors) return "";
  sppSync();
  const posts=sppPosts().sort((a,b)=>String(a.sponsorCompany||"").localeCompare(String(b.sponsorCompany||"")));
  const waiting=posts.filter(p=>p.status==="review").length, approved=posts.filter(p=>["ready","staged"].includes(p.status)).length, posted=posts.filter(p=>p.status==="done").length, logo=posts.filter(p=>!p.imageId && p.needsLogo && p.status!=="canceled").length;
  const row=p=>{ const im=p.imageId&&S.images&&S.images[p.imageId];
    if(im) imgEnsure(im).then(()=>{ const t=document.querySelector('[data-sppimg="'+p.id+'"]'); if(t && imgSrc(im)) t.src=imgSrc(im); }).catch(()=>{});
    const st=p.status==="canceled" ? '<span class="chip changes">Not Posting</span>' : chip(PSTAT,p.status||"review");
    return '<tr class="click'+(p.status==="canceled"?" cxrow":"")+'" data-spprow="'+esc(p.id)+'">'+
      '<td class="ml-tcell">'+(im?'<img class="ml-tn" alt="" data-sppimg="'+esc(p.id)+'" src="'+esc(imgSrc(im)||"")+'">':'<span class="ml-tn ml-tn0">'+esc(String(p.sponsorCompany||"?").slice(0,2).toUpperCase())+'</span>')+'</td>'+
      '<td><b>'+esc(p.sponsorCompany||"")+'</b><span class="t2 ml-one">'+esc(String(p.title||"").replace(/^Sponsor: [^(]*\(/,"").replace(/\)$/,""))+(p.quote?' · has a quote':'')+(!p.imageId&&p.needsLogo?' · needs their logo':'')+'</span></td>'+
      '<td>'+st+'</td><td>'+esc(p.date?fS(p.date):"")+'</td></tr>'; };
  const open=sppOpenState();
  return '<div class="card'+(open?'':' closed')+'" id="spp-card" style="margin-top:22px"><div class="ch"><button class="ml-tog" type="button" id="spp-tog" aria-expanded="'+(open?'true':'false')+'" aria-controls="spp-body"><svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg><h2>Sponsor Posts</h2></button><span class="cnt">'+posts.length+'</span>'+
      '<span class="note">'+(SPP.err?'<span style="color:var(--bad)">Couldn\'t read the Sponsorship Portal: '+esc(SPP.err)+'</span>':'one for every approved summit sponsor, from the Sponsorship Portal')+'</span></div>'+
    '<div id="spp-body"><div class="ml-sub">'+(posts.length?'<b>'+waiting+'</b> waiting for Amy, <b>'+approved+'</b> approved'+(posted?', <b>'+posted+'</b> posted':'')+(logo?', <b>'+logo+'</b> waiting for the sponsor\'s logo':'')+'. Kelly can add the sponsor\'s quote; Amy approves. Click a post to read it, see its graphic and work on it. Nothing posts by itself.'
      :(SPP.busy||!SB.apps?'Reading the Sponsorship Portal…':'No approved summit sponsor for an upcoming summit yet. When a sponsorship is approved in the Sponsorship Portal, its post appears here.'))+'</div>'+
    (posts.length?'<div class="tw" tabindex="0"><table class="t"><thead><tr><th style="width:56px"></th><th>Sponsor</th><th>Status</th><th>Date</th></tr></thead><tbody>'+posts.map(row).join("")+'</tbody></table></div>':'')+'</div></div>';
}
function sppWire(el){
  if(!$("#spp-card",el)) return;
  const tog=$("#spp-tog",el); if(tog) tog.onclick=()=>{ const card=$("#spp-card",el), open=card.classList.toggle("closed")===false;
    tog.setAttribute("aria-expanded", open?"true":"false"); try{ localStorage.setItem("mmhq.sppOpen", open?"1":"0"); }catch(e){} };
  $$("[data-spprow]",el).forEach(r=>r.onclick=()=>sppOpen(r.dataset.spprow));
}
/* the post in the panel: the graphic, the quote, the words, and Amy's buttons */
function sppOpen(id){
  const p=S.pieces[id]; if(!p) return;
  const a=sbApproved(SB.apps||SPN.apps||[]).find(x=>x.id===p.sponsorApp)||null;
  const im=p.imageId&&S.images&&S.images[p.imageId], amy=mlIsAmy();
  const st=p.status==="canceled" ? '<span class="chip changes">Not Posting</span>' : chip(PSTAT,p.status||"review");
  const acts='<div class="ml-acts">'+
    (p.status==="review"?'<button class="btn sm pri" type="button" data-spa="ok"'+(amy?'':' disabled title="'+ML_WHO+' approve"')+'>Approve</button>':'')+
    (["review","ready","staged"].includes(p.status)?'<button class="btn sm" type="button" data-spa="posted"'+(amy?'':' disabled title="'+ML_WHO+' mark it posted"')+'>Mark Posted</button>':'')+
    (["review","ready"].includes(p.status)?'<button class="btn sm" type="button" data-spa="skip"'+(amy?'':' disabled title="'+ML_WHO+' decide this"')+'>Don\'t Post</button>':'')+
    (p.status==="canceled"?'<button class="btn sm" type="button" data-spa="back"'+(amy?'':' disabled title="'+ML_WHO+' decide this"')+'>Bring It Back</button>':'')+
    '<button class="btn sm" type="button" data-spa="copy">Copy Post</button>'+
    (im?'<button class="btn sm" type="button" data-spa="dl">Download Graphic</button>':'')+
    (a?'<button class="btn sm" type="button" data-spa="draw">'+(im?'Redraw Graphic':'Make the Graphic')+'</button>':'')+'</div>'+
    (amy||!["review","ready","canceled"].includes(p.status)?'':'<div class="t2 ml-who">Approve, Mark Posted and Don\'t Post are for Amy, Jonna and Vanessa, so they\'re greyed out for everyone else.</div>');
  const pv=im ? '<img alt="" id="spp-pvimg" src="'+esc(imgSrc(im)||"")+'">'
    : '<div class="ro">'+(p.needsLogo?'Waiting for '+esc(p.sponsorCompany||"the sponsor")+'\'s logo. Add it to the Image Library (campaign Logos, with the company\'s name), then press Make the Graphic.':'The graphic is being made.')+'</div>';
  openPane({eye:"Sponsor Post · LinkedIn", title:p.sponsorCompany||"Sponsor", data:Object.assign({}, p), noFocus:true,
    fields:[{k:"_g",type:"html",html:()=>'<div class="ml-pv">'+pv+'</div><div class="ml-pst">'+st+(p.approvedBy?'<span class="t2">Approved by '+esc(p.approvedBy)+'</span>':'')+(p.status==="done"&&p.postedUrl?'<a class="t2" href="'+esc(p.postedUrl)+'" target="_blank" rel="noopener">See the live post ↗</a>':'')+'</div>'+acts},
      {k:"quote",label:"The Sponsor's Quote",type:"textarea",rows:3,wide:true,ph:"“…” – Name, Title, Company",hint:"Kelly: paste the quote with who said it. It goes into the post; if Amy already approved the post, it goes back to her."},
      {k:"copy",label:"Post",type:"textarea",rows:10,wide:true},
      {k:"link",label:"Link in the Post",type:"url",wide:true},
      {k:"date",label:"Post Date",type:"date"},{k:"owner",label:"Owner",type:"select",opts:PEOPLE,blank:true},
      {k:"postedUrl",label:"Link to the Live Post",type:"url",wide:true,ph:"https://www.linkedin.com/feed/update/…",hint:"Once it's up. Saving with this link marks the post Posted."}],
    save:async v=>{ const cur=S.pieces[id]||p;
      if(mlLive(v.link) && !mlLive(cur.link) && !v.postedUrl){ v.postedUrl=v.link; v.link=cur.link; }
      /* a new quote goes into the post, unless someone rewrote the post by hand (then they place it) */
      if(String(v.quote||"").trim()!==String(cur.quote||"").trim() && a && String(v.copy||"").trim()===String(cur.copy||"").trim()){
        const auto=sppText(a, cur.quote||""); if(String(cur.copy||"").trim()===auto.trim()) v.copy=sppText(a, v.quote);
      }
      const changed=String(v.copy||"").trim()!==String(cur.copy||"").trim() || String(v.quote||"").trim()!==String(cur.quote||"").trim();
      if(changed && ["ready","staged"].includes(cur.status)){ Object.assign(v, {status:"review", approvedBy:"", approvedAt:""}); toast("Changed, so it's back with Amy to approve.", 4000); }
      if(v.postedUrl && !["done","canceled"].includes(cur.status)){
        if(mlIsAmy()) Object.assign(v, {status:"done", date:v.date||T(), postedBy:mlMe(), postedAt:new Date().toISOString(), autoPost:false});
        else toast("Saved. Amy, Jonna or Vanessa marks it Posted.", 4000);
      }
      await put("pieces", id, Object.assign({}, cur, v)); sbSoon(); renderLinkedin(); },
    after:b=>{
      if(im) imgEnsure(im).then(()=>{ const t=$("#spp-pvimg",b); if(t && imgSrc(im)) t.src=imgSrc(im); }).catch(()=>{});
      const go2=async fn=>{ await fn(); sbSoon(); closePane(true); renderLinkedin(); sppOpen(id); };
      $$("[data-spa]",b).forEach(btn=>btn.onclick=async()=>{ const k=btn.dataset.spa;
        if(k==="ok") return go2(()=>mlApprove(id));
        if(k==="skip") return go2(()=>mlSkip(id));
        if(k==="back") return go2(()=>mlUnskip(id));
        if(k==="posted"){ const u=($("#f-postedUrl",b)||{}).value||"", l=($("#f-link",b)||{}).value||""; return go2(()=>mlPosted(id, u.trim()||(mlLive(l)?l.trim():""), parseDateIn(($("#f-date",b)||{}).value||"")||"")); }
        if(k==="copy") return copyText($("#f-copy",b).value||p.copy||"","The post");
        if(k==="dl"){ try{ await imgEnsure(im); const blob=await fetch(imgSrc(im)).then(r=>r.blob()); await saveBlob(blob, imgFileName(im)); }catch(e){ toast("Couldn't download it: "+(e.message||"try again"), 4000); } return; }
        if(k==="draw"){ toast("Drawing the graphic…", 30000); let ok=false; try{ ok=await sppGraphic(a, true); }catch(e){}
          toast(ok ? "Graphic saved." : (S.pieces[id]||{}).needsLogo ? "There's no logo for "+(p.sponsorCompany||"this sponsor")+" yet." : "It didn't work. Try again.", 4000); closePane(true); renderLinkedin(); sppOpen(id); }
      });
    }});
}
/* System Health */
function hhSponsorPosts(){
  if(!window.__hqSponsors || !LOADED.has("pieces")) return null;
  const posts=sppPosts(), w=posts.filter(p=>p.status==="review").length, lg=posts.filter(p=>!p.imageId && p.needsLogo && p.status!=="canceled").length;
  if(SPP.err) return hhRow("sponsorposts","LinkedIn: Sponsor Posts","bad","Couldn't read the Sponsorship Portal: "+SPP.err+".");
  return hhRow("sponsorposts","LinkedIn: Sponsor Posts","ok",posts.length+" sponsor post"+(posts.length===1?"":"s")+(w?", "+w+" waiting for Amy":"")+(lg?", "+lg+" waiting for a logo":"")+".");
}
