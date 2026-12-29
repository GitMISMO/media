/* ================= New Certifications for LinkedIn (CN-153, approved by Jonna Dec 2, 2026, at Amy Moses's request) =================
   A LinkedIn graphic ready to schedule for every new certification. The source is the CMS's
   resources.mismo.org/certified/new-certifications.json, the same feed MISMO Matters reads (app29.js, cnSync reads it
   and hands the list to cpSync). Contract: Connections Map row "CMS (Certification Completions) → MISMO Media".
   Since CN-152 the CMS also emails Amy and Kelly when a certification is marked Certified, linking to this list.
   - One record per CMS entry, first certifications and renewals alike, in the collection certposts (marketing-hq-data
     data/certposts.json), id cp-… from the CMS's key (slug + program + product + certifiedOn, cnKey), so nothing
     appears twice. Only entries certified in the last CP_DAYS days when first read are added (the feed holds 180 days;
     older ones are too late to post). {key, org, slug, program, product, first, newProvider, type, certifiedOn, feed,
     status: waiting | scheduled | skipped, scheduledOn, post (Amy's words; empty = the suggested post), logoUrl and
     badgeUrl (pictures Amy added by hand), addedAt, decidedBy, decidedAt}.
   - The graphic, in two sizes (1200 x 627 for a post, 1080 x 1080 square), drawn on a canvas in MISMO's brand: the
     MISMO logo on a white plate, "Congratulations", the company, the product if any and the certification, with the
     company's logo and the program's badge on a white panel (logos need a light ground).
     Company logo: logoUrl (by hand), else the feed's own logo field when the CMS adds one, else MyMISMO's copy of the
     company's provider page www.mismo.org/standards-resources/<slug> (resources.mismo.org/mymismo/data/providers.json,
     providers[slug].logo, read only; Connections Map row "MyMISMO (provider logos) → MISMO Media").
     Badge: badgeUrl (by hand), else the feed's badge field, else CP_BADGE: the 400 x 400 certification badges in our
     Image Library at the Higher Logic addresses the CMS sends as service marks (CN-151). Product's badge (CN-792) is the Product Integration one from the
     website company pages; it isn't in the Image Library, so it has no id.
     A picture that's missing or won't load holds the item as Needs Pictures, saying which; no graphic is made without
     both. Amy can add it by hand (a link, saved; or a file from her computer, kept in this tab only).
   - Amy marks it Scheduled (with the date) or Skipped; either leaves the waiting list. Nothing is posted or sent from
     here. The waiting count shows on the LinkedIn page; System Health has the row "LinkedIn: New Certifications". */
const CP={busy:false, at:0, err:"", prov:null, provAt:0, provErr:"", img:{}, pic:{}, local:{}, show:"waiting"};
const CP_DAYS=45;
const CP_PROV="/mymismo/data/providers.json";
const CP_HL="https://higherlogicdownload.s3.amazonaws.com/MISMO/02543d2e-502a-4e6e-91e0-38c2c168f75a/UploadedImages/MISMO_Brand_2026/";
/* program → the Image Library badge (id) and its Higher Logic address (the same files the CMS sends, CN-151) */
const CP_BADGE={
  RON:{id:"imgsp-47", url:CP_HL+"Certification-Badge-RON-Provider-400x400.png", cert:"MISMO Certified RON Provider"},
  eVault:{id:"imgsp-49", url:CP_HL+"Certification-Badge-eVault-System-400x400.png", cert:"MISMO Certified eVault System"},
  eClosing:{id:"imgsp-51", url:CP_HL+"Certification-Badge-eClose-Provider-400x400.png", cert:"MISMO Certified eClose Provider"},
  FRAME:{id:"imgsp-50", url:CP_HL+"Certification-Badge-FRAME-Advisory-Partner-400x400.png", cert:"MISMO Certified FRAME Advisory Partner"},
  Consultant:{id:"imgsp-52", url:CP_HL+"Certification-Badge-Certified-Consultant-400x400.png", cert:"MISMO Certified Consultant"},
  "SMART Doc":{id:"imgsp-46", url:CP_HL+"Certification-Badge-SMART-Doc-System-400x400.png", cert:"MISMO Certified SMART Doc System"},
  "AI Governance":{id:"imgsp-53", url:CP_HL+"Certification-Badge-AI-Governance-400x400.png", cert:"MISMO Certified AI Governance"},
  Product:{id:"", url:"https://higherlogicdownload.s3.amazonaws.com/MISMO/b0af7660-1193-44cf-ad90-4073559f7527/UploadedImages/badge-product-integration-640.png", cert:"MISMO Certified Product"}
};
const CP_SIZES={wide:{w:1200, h:627, label:"1200 × 627", name:"Post"}, square:{w:1080, h:1080, label:"1080 × 1080", name:"Square"}};
const cpId=c=>cnId(c).replace(/^cn-/,"cp-");
const cpCert=p=>(CP_BADGE[p]||{}).cert || "MISMO "+String(p||"")+" Certification";
const cpPage=x=>"https://www.mismo.org/standards-resources/"+encodeURIComponent(String(x.slug||"").trim());
const cpHttps=u=>/^https:\/\/[^\s"'<>]+$/i.test(String(u||"").trim());
const cpPicOk=u=>cpHttps(u) || /^data:image\/(png|jpeg|gif|webp|svg\+xml)[;,]/i.test(String(u||""));   /* a picture link the canvas may draw */
function cpAll(){ return vals("certposts").filter(x=>x && x.key).sort((a,b)=>String(b.certifiedOn||"").localeCompare(String(a.certifiedOn||"")) || String(a.org||"").localeCompare(String(b.org||""))); }
const cpWaiting=()=>cpAll().filter(x=>(x.status||"waiting")==="waiting");

/* ---------- new entries from the CMS feed (called by cnSync in app29.js with the list it just read) ---------- */
async function cpSync(list, tries){
  if(!Array.isArray(list) || TOUR) return;
  if(!LOADED.has("certposts") && LIVE){ if((tries||0)<20) setTimeout(()=>cpSync(list, (tries||0)+1), 3000); return; }   /* the records aren't in yet */
  if(CP.busy || STALE.on || !CANWRITE) return;
  CP.busy=true;
  try{
    const have=new Set(vals("certposts").map(x=>x.key)), since=add(T(),-CP_DAYS);
    for(const c of list){
      if(!c || !c.slug || !c.program || !/^\d{4}-\d{2}-\d{2}/.test(String(c.certifiedOn||""))) continue;
      const key=cnKey(c), id=cpId(c);
      if(have.has(key) || S.certposts[id] || String(c.certifiedOn)<since) continue;
      await put("certposts", id, {key, org:String(c.org||""), slug:String(c.slug), program:String(c.program), product:c.product||null, first:c.first===true,
        newProvider:typeof c.newProvider==="boolean"?c.newProvider:null, type:String(c.type||""), certifiedOn:String(c.certifiedOn).slice(0,10),
        feed:c, status:"waiting", scheduledOn:"", post:"", logoUrl:"", badgeUrl:"", addedAt:new Date().toISOString()});
      have.add(key);
    }
    /* the CMS's newer copy of an entry (a logo it added, say) replaces the one kept, so the graphic follows it */
    for(const x of vals("certposts")){
      const now=list.find(c=>c && cnKey(c)===x.key);
      if(now && JSON.stringify(now)!==JSON.stringify(x.feed||{})) await put("certposts", x.id, Object.assign({}, x, {feed:now, org:String(now.org||x.org), type:String(now.type||x.type||"")}));
    }
    CP.at=Date.now(); CP.err="";
  }catch(e){ CP.err=(e&&e.code==="TOUR")?"":(e&&e.message)||"couldn't add the new certifications"; }
  finally{ CP.busy=false; }
  if(TAB==="linkedin") renderLinkedin();
}

/* ---------- the pictures ---------- */
async function cpProviders(){
  if(CP.prov && Date.now()-CP.provAt<30*60000) return CP.prov;
  if(TOUR) return {};
  try{ const r=await fetch(CP_PROV, {cache:"no-store"}); if(!r.ok) throw new Error("MyMISMO's provider list answered "+r.status);
    const j=await r.json(); CP.prov=(j && j.providers) || {}; CP.provErr=""; }
  catch(e){ CP.provErr=(e&&e.message)||"couldn't read MyMISMO's provider list"; CP.prov=CP.prov||{}; }
  CP.provAt=Date.now(); return CP.prov;
}
function cpBadgeSrc(x){
  const f=x.feed||{};
  if(cpHttps(x.badgeUrl)) return {src:x.badgeUrl.trim(), from:"added by hand"};
  if(cpPicOk(f.badge||f.badgeUrl)) return {src:String(f.badge||f.badgeUrl).trim(), from:"the CMS"};
  const b=CP_BADGE[x.program]; if(!b || !b.url) return null;
  const im=b.id && S.images && S.images[b.id];
  const hl=im && !im.archived && /^https:\/\/higherlogicdownload\.s3\.amazonaws\.com\//.test(im.hlUrl||"") ? im.hlUrl : b.url;
  return {src:hl, from:b.id?"the Image Library (the badge the CMS sends)":"the website's badge (the one the CMS uses)"};
}
async function cpLogoSrc(x){
  const f=x.feed||{};
  if(cpHttps(x.logoUrl)) return {src:x.logoUrl.trim(), from:"added by hand"};
  if(cpPicOk(f.logo||f.logoUrl)) return {src:String(f.logo||f.logoUrl).trim(), from:"the CMS"};
  const pv=(await cpProviders())[String(x.slug||"").toLowerCase()] || (await cpProviders())[x.slug];
  if(pv && cpPicOk(pv.logo)) return {src:pv.logo, from:"the company's page on mismo.org"};
  return null;
}
/* both pictures, loaded and checked (a picture that can't be drawn onto the canvas counts as missing) */
async function cpPics(x){
  const loc=CP.local[x.id]||{};
  const L=loc.logo?{src:loc.logo, from:"a file on this computer (this tab only)"}:await cpLogoSrc(x);
  const B=loc.badge?{src:loc.badge, from:"a file on this computer (this tab only)"}:cpBadgeSrc(x);
  const sig=[L&&L.src, B&&B.src].join("|");
  const have=CP.pic[x.id]; if(have && have.sig===sig) return have.p;
  const p=Promise.all([L?mlLoadImg(L.src):null, B?mlLoadImg(B.src):null]).then(([li,bi])=>{
    const miss=[]; if(!li) miss.push(L?"the company logo (it couldn't be loaded)":"the company logo"); if(!bi) miss.push(B?"the certification badge (it couldn't be loaded)":"the certification badge");
    /* a picture that didn't load isn't remembered, so the next look tries it again */
    if(miss.length && CP.pic[x.id] && CP.pic[x.id].p===p) delete CP.pic[x.id];
    return {logo:li, badge:bi, L, B, miss, sig};
  });
  CP.pic[x.id]={sig, p}; return p;
}

/* ---------- the graphic ---------- */
function cpFit(g, text, w, size, min, weight, maxLines){
  let s=size, lines;
  for(;;){ g.font=cpF(weight,s); lines=sgWrap(g, text, w); if((lines.length<=maxLines && lines.every(l=>g.measureText(l).width<=w)) || s<=min) break; s-=2; }
  return {s, lines:lines.slice(0,maxLines)};
}
const cpF=(w,s)=>w+" "+s+'px "IBM Plex Sans", "Segoe UI", Arial, sans-serif';
function cpContain(g, im, x, y, w, h){ if(!im) return; const s=Math.min(w/im.width, h/im.height), iw=im.width*s, ih=im.height*s; g.drawImage(im, x+(w-iw)/2, y+(h-ih)/2, iw, ih); }
function cpPanel(g, x, y, w, h, r){ g.fillStyle="#ffffff"; g.beginPath(); g.roundRect?g.roundRect(x,y,w,h,r):g.rect(x,y,w,h); g.fill(); }
async function cpDraw(x, size, pics){
  const Z=CP_SIZES[size], W=Z.w, H=Z.h, c=document.createElement("canvas"); c.width=W; c.height=H; const g=c.getContext("2d");
  try{ await Promise.all(["700","600","500","400"].map(w=>document.fonts.load(w+' 40px "IBM Plex Sans"'))); }catch(e){}
  const grd=g.createLinearGradient(0,0,W,H); grd.addColorStop(0,"#0d314c"); grd.addColorStop(1,"#06202f"); g.fillStyle=grd; g.fillRect(0,0,W,H);
  const glow=g.createRadialGradient(W*0.15,H*0.9,20,W*0.15,H*0.9,W*0.6); glow.addColorStop(0,"rgba(116,191,235,.22)"); glow.addColorStop(1,"rgba(116,191,235,0)"); g.fillStyle=glow; g.fillRect(0,0,W,H);
  g.fillStyle="#74bfeb"; g.fillRect(0,0,W,8);
  const logo=await sgLogo(), sq=size==="square", m=sq?64:56;
  /* MISMO's logo on a white plate */
  const pw=sq?260:230, ph=sq?68:60; cpPanel(g, m, m, pw, ph, 8);
  if(logo){ const lw=pw-40; g.drawImage(logo, m+20, m+(ph-lw*108/708)/2, lw, lw*108/708); }
  const prod=cnProduct(x), cert=cpCert(x.program), kind=x.first?"First Certification":"Certification Renewed";
  g.textBaseline="alphabetic"; g.textAlign="left";
  if(!sq){
    /* the company's logo and the badge on a white panel at the right */
    const px=744, py=56, pW=W-px-56, pH=H-py-80; cpPanel(g, px, py, pW, pH, 14);
    cpContain(g, pics.logo, px+32, py+30, pW-64, 150);
    g.fillStyle="#dde9f2"; g.fillRect(px+32, py+204, pW-64, 2);
    cpContain(g, pics.badge, px+(pW-250)/2, py+226, 250, pH-226-26);
    /* the words at the left */
    let y=200; const tw=px-m-40;
    g.fillStyle="#74bfeb"; g.font=cpF(600,34); g.fillText("Congratulations", m, y);
    g.fillRect(m, y+18, 64, 5); y+=86;
    const nm=cpFit(g, x.org||"", tw, 58, 34, 700, 2); g.fillStyle="#ffffff"; nm.lines.forEach(l=>{ g.font=cpF(700,nm.s); g.fillText(l, m, y); y+=nm.s*1.1; });
    if(prod){ const pr=cpFit(g, prod, tw, 28, 20, 500, 2); g.fillStyle="#a9d8f3"; pr.lines.forEach(l=>{ g.font=cpF(500,pr.s); g.fillText(l, m, y); y+=pr.s*1.25; }); }
    y+=14; const ce=cpFit(g, cert, tw, 30, 20, 600, 2); g.fillStyle="#ffffff"; ce.lines.forEach(l=>{ g.font=cpF(600,ce.s); g.fillText(l, m, y); y+=ce.s*1.25; });
    g.fillStyle="#74bfeb"; g.font=cpF(700,19); g.fillText(kind.toUpperCase(), m, y+12);
  }else{
    /* the company's logo and the badge side by side on a white panel, the words under it */
    const px=m, py=176, pW=W-2*m, pH=380; cpPanel(g, px, py, pW, pH, 16);
    cpContain(g, pics.logo, px+40, py+40, pW-40-340-40, pH-80);
    g.fillStyle="#dde9f2"; g.fillRect(px+pW-340-20, py+40, 2, pH-80);
    cpContain(g, pics.badge, px+pW-340+10, py+30, 300, pH-60);
    let y=py+pH+96; const tw=W-2*m;
    g.fillStyle="#74bfeb"; g.font=cpF(600,44); g.fillText("Congratulations", m, y);
    g.fillRect(m, y+20, 72, 6); y+=100;
    const nm=cpFit(g, x.org||"", tw, 72, 40, 700, 2); g.fillStyle="#ffffff"; nm.lines.forEach(l=>{ g.font=cpF(700,nm.s); g.fillText(l, m, y); y+=nm.s*1.1; });
    if(prod){ const pr=cpFit(g, prod, tw, 34, 24, 500, 1); g.fillStyle="#a9d8f3"; g.font=cpF(500,pr.s); g.fillText(pr.lines[0]||"", m, y); y+=pr.s*1.3; }
    y+=12; const ce=cpFit(g, cert, tw, 38, 24, 600, 2); g.fillStyle="#ffffff"; ce.lines.forEach(l=>{ g.font=cpF(600,ce.s); g.fillText(l, m, y); y+=ce.s*1.25; });
    g.fillStyle="#74bfeb"; g.font=cpF(700,22); g.fillText(kind.toUpperCase(), m, y+14);
  }
  g.fillStyle="rgba(116,191,235,.55)"; g.fillRect(m, H-(sq?60:48), W-2*m, 2);
  g.fillStyle="rgba(169,216,243,.85)"; g.font=cpF(500,sq?20:17); g.fillText("MISMO: Where the Industry Builds What’s Next", m, H-(sq?26:20));
  return c.toDataURL("image/png");
}
/* the graphic for one size, or null with the pictures that are missing */
async function cpImage(x, size){
  const pics=await cpPics(x); if(pics.miss.length) return {url:null, miss:pics.miss, pics};
  const sig=[pics.sig, x.org, x.product, x.program, x.first, size].join("|"), k=x.id+"|"+size, have=CP.img[k];
  if(have && have.sig===sig) return {url:await have.p, miss:[], pics};
  const p=cpDraw(x, size, pics).catch(()=>null); CP.img[k]={sig, p};
  return {url:await p, miss:[], pics};
}
const cpFile=(x,size)=>("MISMO Certification - "+(x.org||"Company")+" - "+(x.program||"")+" - "+CP_SIZES[size].label.replace(" × ","x")).replace(/[\\/:*?"<>|]+/g," ").replace(/\s+/g," ").trim().slice(0,120)+".png";
async function cpDownload(x, size){
  const r=await cpImage(x, size); if(!r.url){ toast(r.miss.length?"Missing "+r.miss.join(" and ")+".":"The graphic couldn't be drawn.", 4000); return; }
  const blob=await (await fetch(r.url)).blob(); await saveBlob(blob, cpFile(x,size));
}

/* ---------- the suggested post ---------- */
function cpSuggest(x){
  const pr=cnProg(x.program), prod=cnProduct(x), org=String(x.org||"").trim();
  const what=x.first
    ? "Congratulations to "+org+" on earning its first MISMO "+pr.label+" certification"+(prod?" for "+prod:"")+"! "+org+" is now "+pr.role+"."
    : "Congratulations to "+org+" on renewing its MISMO "+pr.label+" certification"+(prod?" for "+prod:"")+". "+org+" remains "+pr.role+".";
  return what+"\n\nMISMO certification recognizes companies whose products and services meet MISMO's industry standards. Learn more about "+org+": "+cpPage(x)+"\n\n#MISMO";
}
const cpPost=x=>String(x.post||"").trim() || cpSuggest(x);

/* ---------- the card on the LinkedIn page ---------- */
/* posted on MISMO's LinkedIn page (Jonna, Dec 6, 2026: Amy posted Aven's; "when will it show it was posted
   automatically?"): the automatic read of MISMO's page (S.linkedin, every 3 hours) has a post from the certification
   date to 90 days after that names the company and says certif…. Earliest one wins. Nothing is saved; it's read each time. */
function cpLinked(x){
  const org=String(x.org||"").trim().toLowerCase(); if(!org || !S.linkedin) return null;
  const re=new RegExp("(^|[^a-z0-9])"+org.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"($|[^a-z0-9])");
  const from=String(x.certifiedOn||"").slice(0,10), to=from?add(from,90):"";
  return Object.values(S.linkedin).filter(p=>p && p.id!=="_run" && p.text && (!from || (String(p.date||"")>=from && String(p.date||"")<=to)))
    .filter(p=>{ const t=String(p.text).replace(/@\[([^\]]+)\]\([^)]*\)/g,"$1").toLowerCase(); return re.test(t) && /certif/.test(t); })
    .sort((a,b)=>String(a.date).localeCompare(String(b.date)))[0] || null;
}
function cpState(x){
  const st=x.status||"waiting";
  if(st!=="skipped"){ const lp=cpLinked(x); if(lp) return {k:"posted", label:"Posted "+fS(String(lp.date).slice(0,10)), cls:"ok", url:lp.url||""}; }
  if(st==="scheduled") return {k:"scheduled", label:"Scheduled "+fS(x.scheduledOn), cls:"ok"};
  if(st==="skipped") return {k:"skipped", label:"Skipped", cls:"changes"};
  return {k:"waiting", label:"Waiting", cls:"review"};
}
function cpCardHtml(){
  if(!LOADED.has("certposts") && LIVE) return '';
  const all=cpAll(), wait=all.filter(x=>cpState(x).k==="waiting"), done=all.filter(x=>cpState(x).k!=="waiting");
  const shown=CP.show==="done" ? done : wait;
  const item=x=>{ const st=cpState(x);
    return '<div class="sg-i cp-i" data-cp="'+esc(x.id)+'">'+
      '<button type="button" class="sg-th cp-th" data-cpopen="'+esc(x.id)+'" title="Open it"><img alt="LinkedIn graphic for '+esc(x.org||"")+'" data-cpimg="'+esc(x.id)+'"><span class="cp-miss" hidden></span></button>'+
      '<div class="sg-t"><span class="chip '+st.cls+'">'+esc(st.label)+'</span><b>'+esc(x.org||"")+'</b><span>'+esc([cnProg(x.program).label, cnProduct(x)].filter(Boolean).join(" · "))+'</span><span>'+esc((x.first?"First certification":cnTypeWords(x))+" · certified "+fS(x.certifiedOn))+'</span></div>'+
      '<div class="sg-b"><button class="btn sm" type="button" data-cpopen="'+esc(x.id)+'">Open</button>'+(st.url?'<a class="btn sm" href="'+esc(st.url)+'" target="_blank" rel="noopener">See the Post ↗</a>':'')+(st.k==="waiting"?'<button class="btn sm" type="button" data-cpdl="'+esc(x.id)+'|wide">PNG 1200 × 627</button>':'')+'</div></div>'; };
  /* folds up to its header like the MISMO Matters posts card; each person's choice is kept in their own browser (Jonna, Dec 6, 2026) */
  let open=true; try{ open=localStorage.getItem("mmhq.cpOpen")!=="0"; }catch(e){}
  return '<div class="card cpc'+(open?'':' closed')+'" id="cp-card" style="margin-top:22px"><div class="ch"><button class="ml-tog" type="button" id="cp-tog" aria-expanded="'+(open?'true':'false')+'" aria-controls="cp-body"><svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg><h2>New Certifications</h2></button><span class="cnt">'+wait.length+'</span>'+
      '<span class="note">'+(wait.length?wait.length+' waiting to be scheduled':'nothing waiting')+' · from the CMS</span><span class="sp"></span>'+
      '<div class="subtabs cp-tabs" role="group" aria-label="Show"><button type="button" data-cpshow="waiting" aria-pressed="'+(CP.show!=="done")+'">Waiting · '+wait.length+'</button><button type="button" data-cpshow="done" aria-pressed="'+(CP.show==="done")+'">Posted, Scheduled or Skipped · '+done.length+'</button></div></div><div id="cp-body">'+
    (shown.length ? '<div class="sg-grid cp-grid">'+shown.slice(0,CP.show==="done"?30:200).map(item).join("")+'</div>'
      : '<div class="empty">'+(CP.show==="done"?'Nothing has been posted, scheduled or skipped yet.':'Every new certification has been scheduled or skipped. When the CMS adds one (Amy and Kelly get an email when it\'s marked Certified), its graphic and a suggested post appear here.')+'</div>')+
    '<p class="rs-note pad">Each new certification from the CMS gets a graphic in two sizes and a suggested post. Download the graphic, copy the post, schedule it in LinkedIn, then mark it <b>Scheduled</b> with the date, or <b>Skipped</b>. Once it&rsquo;s on MISMO&rsquo;s LinkedIn page it shows <b>Posted</b> by itself (the page is read every 3 hours). Nothing is posted from MISMO Media.</p></div></div>';
}
function cpWire(el){
  const c=$("#cp-card",el); if(!c) return;
  $$("[data-cpshow]",c).forEach(b=>b.onclick=()=>{ CP.show=b.dataset.cpshow; renderLinkedin(); });
  const tog=$("#cp-tog",c); if(tog) tog.onclick=()=>{ const open=c.classList.toggle("closed")===false; tog.setAttribute("aria-expanded", open?"true":"false"); try{ localStorage.setItem("mmhq.cpOpen", open?"1":"0"); }catch(e){} };
  $$("[data-cpimg]",c).forEach(im=>{ const x=S.certposts[im.dataset.cpimg]; if(!x) return;
    cpImage(x,"wide").then(r=>{ if(r.url){ im.src=r.url; return; } im.hidden=true; const m=im.parentNode.querySelector(".cp-miss"); if(m){ m.hidden=false; m.innerHTML='<b>Needs Pictures</b><span>Missing '+esc(r.miss.join(" and "))+'. Open it to add '+(r.miss.length>1?'them':'it')+' by hand.</span>'; }
      const d=im.closest(".cp-i") && im.closest(".cp-i").querySelector("[data-cpdl]"); if(d) d.remove(); }); });
  $$("[data-cpopen]",c).forEach(b=>b.onclick=()=>cpOpen(b.dataset.cpopen));
  $$("[data-cpdl]",c).forEach(b=>b.onclick=()=>{ const [id,size]=b.dataset.cpdl.split("|"); const x=S.certposts[id]; if(x) cpDownload(x,size); });
}

/* ---------- the panel ---------- */
async function cpSet(id, part){
  const x=S.certposts[id]; if(!x) return false;
  return put("certposts", id, Object.assign({}, x, part, {decidedBy:WHO()||"", decidedAt:new Date().toISOString()}));
}
function cpOpen(id){
  const x=S.certposts[id]; if(!x) return; const st=cpState(x);
  const facts='<div class="ro cn-facts"><b>'+esc(x.org)+'</b> · '+esc(cnProg(x.program).label)+(x.product?' · '+esc(x.product):'')+' · '+esc(x.first?"First certification":cnTypeWords(x))+' · certified '+esc(fS(x.certifiedOn))+
    '<div class="hint">From the CMS. If something here looks wrong, ask certifications@mismo.org. Provider page: <a href="'+esc(cpPage(x))+'" target="_blank" rel="noopener">'+esc(cpPage(x).replace(/^https:\/\//,""))+' ↗</a></div></div>';
  const pics='<div class="cp-pics" id="cp-pics"><span class="hint">Making the graphics…</span></div>';
  const stLine='<div class="ro"><span class="chip '+st.cls+'">'+esc(st.label)+'</span>'+(x.decidedBy&&st.k!=="waiting"?' <span class="t2">by '+esc(x.decidedBy)+' '+esc(fS(String(x.decidedAt||"").slice(0,10)))+'</span>':'')+'</div>';
  openPane({eye:"New Certification · LinkedIn", title:x.org||"New Certification", data:Object.assign({}, x, {post:cpPost(x)}), noFocus:true,
    fields:[{k:"_f",type:"html",html:()=>facts},{k:"_s",type:"html",html:()=>stLine},
      {sec:"The Graphic"},{k:"_g",type:"html",html:()=>pics},
      {sec:"The Post"},{k:"post",label:"Suggested Post (edit as you like)",type:"textarea",rows:7,wide:true},
      {k:"_c",type:"html",html:()=>'<div class="kbtns"><button type="button" class="btn sm" id="cp-copy">Copy the Post</button><button type="button" class="btn sm" id="cp-reset">Back to the Suggested Post</button></div>'},
      {sec:"Pictures Added by Hand"},
      {k:"logoUrl",label:"Company Logo Link",type:"url",ph:"https://… (only if the logo is missing or wrong)",wide:true},
      {k:"badgeUrl",label:"Certification Badge Link",type:"url",ph:"https://… (only if the badge is missing or wrong)",wide:true},
      {k:"_h",type:"html",html:()=>'<div class="hint">Paste a link to the picture (for example its Higher Logic address from the Image Library) and press Save, or use a file from your computer for this tab only: <label class="btn sm">Logo File<input type="file" accept="image/*" id="cp-flogo" hidden></label> <label class="btn sm">Badge File<input type="file" accept="image/*" id="cp-fbadge" hidden></label></div>'},
      {sec:"Scheduled or Skipped"},
      {k:"scheduledOn",label:"Scheduled For",type:"date"}],
    save: async v=>{ const keep={post:v.post===cpSuggest(x)?"":v.post, logoUrl:v.logoUrl||"", badgeUrl:v.badgeUrl||""};
      if((keep.logoUrl && !cpHttps(keep.logoUrl)) || (keep.badgeUrl && !cpHttps(keep.badgeUrl))){ const m=$("#pf-msg"); if(m) m.textContent="A picture link must start with https://."; throw new Error("link"); }
      if(v.scheduledOn && cpState(x).k==="scheduled") keep.scheduledOn=v.scheduledOn;
      await put("certposts", id, Object.assign({}, S.certposts[id], keep)); if(TAB==="linkedin") renderLinkedin(); },
    buttons:[
      st.k!=="scheduled"?{label:"Mark Scheduled", run:async v=>{ if(!v.scheduledOn){ const m=$("#pf-msg"); if(m) m.textContent="Put in the date it's scheduled for first."; return; }
        if(await cpSet(id, {status:"scheduled", scheduledOn:v.scheduledOn, post:v.post===cpSuggest(x)?"":v.post})===false) return; toast("Scheduled for "+fS(v.scheduledOn)); closePane(true); if(TAB==="linkedin") renderLinkedin(); }}:null,
      st.k!=="skipped"?{label:"Mark Skipped", run:async v=>{ if(await cpSet(id, {status:"skipped"})===false) return; toast("Skipped"); closePane(true); if(TAB==="linkedin") renderLinkedin(); }}:null,
      st.k!=="waiting"?{label:"Back to Waiting", run:async v=>{ if(await cpSet(id, {status:"waiting", scheduledOn:""})===false) return; closePane(true); if(TAB==="linkedin") renderLinkedin(); }}:null].filter(Boolean),
    after:b=>{
      const paint=async()=>{ const box=$("#cp-pics",b); if(!box) return; const cur=S.certposts[id]||x;
        const [w,s]=await Promise.all([cpImage(cur,"wide"), cpImage(cur,"square")]); if(!document.contains(box)) return;
        const src=p=>p?esc(p.from):"none found";
        if(w.miss.length){ box.innerHTML='<div class="cp-need"><b>Needs Pictures: missing '+esc(w.miss.join(" and "))+'.</b><span>No graphic is made without both. Add '+(w.miss.length>1?'them':'it')+' below by hand.</span></div>'+
          '<div class="hint">Company logo: '+src(w.pics.L)+'. Badge: '+src(w.pics.B)+'.</div>'; return; }
        box.innerHTML='<div class="cp-two"><figure><img src="'+w.url+'" alt="1200 by 627 graphic"><figcaption>1200 × 627 for a post <button type="button" class="btn sm" data-cpd="wide">Download PNG</button></figcaption></figure>'+
          '<figure><img src="'+s.url+'" alt="1080 by 1080 graphic"><figcaption>1080 × 1080 square <button type="button" class="btn sm" data-cpd="square">Download PNG</button></figcaption></figure></div>'+
          '<div class="hint">Company logo from '+src(w.pics.L)+'. Badge from '+src(w.pics.B)+'.</div>';
        $$("[data-cpd]",box).forEach(d=>d.onclick=()=>cpDownload(S.certposts[id]||x, d.dataset.cpd)); };
      paint();
      const cp=$("#cp-copy",b); if(cp) cp.onclick=()=>copyText($("#f-post",b).value, "The post");
      const rs=$("#cp-reset",b); if(rs) rs.onclick=()=>{ $("#f-post",b).value=cpSuggest(x); if(PANE) PANE.dirty=true; };
      [["cp-flogo","logo"],["cp-fbadge","badge"]].forEach(([fid,k])=>{ const f=$("#"+fid,b); if(!f) return; f.onchange=()=>{ const file=f.files&&f.files[0]; if(!file) return;
        if(file.size>8*1024*1024){ toast("That picture is over 8 MB; pick a smaller one.", 4000); return; }
        const rd=new FileReader(); rd.onload=()=>{ CP.local[id]=Object.assign({}, CP.local[id], {[k]:String(rd.result)}); paint(); if(TAB==="linkedin") renderLinkedin(); }; rd.readAsDataURL(file); }; });
    }});
}

/* ---------- System Health ---------- */
function hhCertPosts(){
  if(TOUR || !LOADED.has("certposts")) return null;
  const wait=cpWaiting().length;
  if(CN.err) return hhRow("cpfeed","LinkedIn: New Certifications","bad","Couldn't read the CMS's new certifications: "+CN.err+". No new LinkedIn graphics are made until it can be read. Questions go to certifications@mismo.org.");
  if(CP.err) return hhRow("cpfeed","LinkedIn: New Certifications","bad","Couldn't add the new certifications to the LinkedIn list: "+CP.err+".");
  if(CP.provErr) return hhRow("cpfeed","LinkedIn: New Certifications","warn","Couldn't read MyMISMO's copy of the provider pages ("+CP.provErr+"), so company logos can't be found; they can be added by hand. "+wait+" waiting.");
  if(!CN.at) return hhRow("cpfeed","LinkedIn: New Certifications","off","Reads the CMS's new certifications when MISMO Media opens.");
  return hhRow("cpfeed","LinkedIn: New Certifications","ok","CMS feed read "+hhWhen(CN.at)+(CN.feedAt?" (updated "+fS(CN.feedAt)+")":"")+": "+cpAll().length+" certification"+(cpAll().length===1?"":"s")+" on the LinkedIn list, "+wait+" waiting to be scheduled.");
}
