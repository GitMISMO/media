/* ================= Session Graphics for LinkedIn (CN-137 from Summit HQ, approved by Jonna Dec 1, 2026) =================
   Amy marks a General Session or Workshop segment Final in Summit HQ; Summit HQ lists it in its read-only feed
   (relay summit-hq/data/feed-session-graphics: {updatedAt, sessions:{"<summit>|<gs or wk>-<segment>": {summit:{id,name,
   city,dates}, part, day, date, start, end, kind, title, sponsor (the first), sponsors (every name, in order; CN-431), people:[{id,name,title,company,role,photo,photoUrl,
   hasPhoto}], sig, final, finalBy}}}). For each entry MISMO Media draws a 1200 x 1200 LinkedIn graphic in MISMO's
   branding on the Summit's page: the title, the summit, the day, date and time, and each speaker's headshot, name, title
   and company (and role, e.g. Moderator). It's drawn from the feed every time, so a change in Summit HQ (a new sig) shows
   at once, and an entry taken out of the feed is no longer shown. A speaker without a headshot holds the graphic as
   waiting for it. Amy reviews it, presses Approve and downloads it; nothing is posted from here. Approvals are kept in
   settings/session-graphics {approved:{key:{sig,title,by,at}}}: one approved for an older sig shows as Changed. */
const SG={feed:null, at:0, busy:false, err:"", img:{}, photo:{}};
async function sgLoad(force){
  if(!window.__hqSessionGraphics || SG.busy) return;
  if(!force && SG.at && Date.now()-SG.at<5*60000) return;
  SG.busy=true;
  try{ const f=await window.__hqSessionGraphics(); SG.feed=f||{updatedAt:"", sessions:{}}; SG.err=""; }
  catch(e){ SG.err=(e&&e.message)||"couldn't read Summit HQ's feed"; }
  SG.at=Date.now(); SG.busy=false;
  if(TAB==="summits") renderSummits(); else if(TAB==="linkedin") renderLinkedin();
}
function sgSummitOf(x){ const s=(x&&x.summit)||{}; const id=typeof spSummitId==="function"?spSummitId({summit:s.id||s.name||""}):String(s.id||"");
  return SUMMITS.some(z=>z.id===id) ? id : (SUMMITS.find(z=>String(s.name||"").toLowerCase()===z.name.toLowerCase())||{}).id||id; }
function sgEntries(sid){
  const ss=((SG.feed||{}).sessions)||{};
  return Object.keys(ss).map(k=>Object.assign({key:k}, ss[k])).filter(x=>x && x.final!==false && (!sid || sgSummitOf(x)===sid))
    .sort((a,b)=>String(a.date||"").localeCompare(String(b.date||"")) || String(a.start||"").localeCompare(String(b.start||"")));
}
const sgApproved=()=>((S.settings["session-graphics"]||{}).approved)||{};
/* posted on MISMO's LinkedIn page (Jonna, Dec 29, 2026: "once amy has posted something on linkedin, it's reflecting it as
   posted in all related places"; she posted six of the Winter Summit sessions without pressing Approve here): the
   automatic read of the page (S.linkedin, every 3 hours) has a post from 60 days before the session up to its day that
   names its speakers (two of them by last name, or the only one), or reads like its title. Earliest one wins. Nothing is saved. */
function sgLast(n){ const w=String(n||"").replace(/,.*$/,"").replace(/\b(dr|mr|mrs|ms|jr|sr|iii|ii)\.?(?=\s|$)/gi," ").trim().split(/\s+/).filter(Boolean); return (w[w.length-1]||"").toLowerCase(); }
function sgLinked(x){
  if(!S.linkedin) return null;
  const day=String(x.date||"").slice(0,10), from=day?add(day,-60):"";
  const last=(x.people||[]).map(p=>sgLast(p.name)).filter(w=>w.length>2), need=Math.min(2, last.length);
  return Object.values(S.linkedin).filter(p=>p && p.urn && p.text && (!day || (String(p.date||"")>=from && String(p.date||"")<=day)))
    .filter(p=>{ const t=String(p.text).replace(/@\[([^\]]+)\]\([^)]*\)/g,"$1").toLowerCase();
      const named=last.filter(w=>new RegExp("(^|[^a-z])"+w.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"($|[^a-z])").test(t)).length;
      return (need && named>=need) || (x.title && liSim(x.title, p.text)>=0.8); })
    .sort((a,b)=>String(a.date).localeCompare(String(b.date)))[0] || null;
}
function sgState(x){
  const lp=sgLinked(x); if(lp) return {k:"posted", label:"Posted "+fS(String(lp.date).slice(0,10)), cls:"ok", url:lp.url||"", a:sgApproved()[x.key]};
  const miss=(x.people||[]).filter(p=>!p.hasPhoto);
  if(miss.length) return {k:"wait", label:"Waiting for Headshot"+(miss.length>1?"s":""), cls:"wait", miss};
  const a=sgApproved()[x.key];
  if(a && a.sig===x.sig) return {k:"ok", label:"Approved", cls:"ok", a};
  if(a) return {k:"changed", label:"Changed Since Approved", cls:"review", a};
  return {k:"review", label:"Ready to Review", cls:"in"};
}
function sgWhen(x){
  const d=P(String(x.date||"").slice(0,10)), day=x.day || (d?["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"][d.getDay()]:"");
  const date=d?MONL[d.getMonth()]+" "+d.getDate()+", "+d.getFullYear():"";
  const time=[x.start,x.end].filter(Boolean).join("–");
  return [day&&date?day+", "+date:(day||date), time].filter(Boolean).join(" · ");
}
/* the speakers' headshots, read from Summit HQ through the relay (a link only when that's all Summit HQ holds) */
function sgPhoto(p){
  const k=p.photo||p.photoUrl||""; if(!k) return Promise.resolve(null);
  if(SG.photo[k]) return SG.photo[k];
  const src = p.photo && window.__hqSummitPhoto ? window.__hqSummitPhoto(p.photo) : Promise.resolve(p.photoUrl||null);
  SG.photo[k]=src.then(u=>u?new Promise(res=>{ const im=new Image(); if(!/^data:/.test(u)) im.crossOrigin="anonymous"; im.onload=()=>res(im); im.onerror=()=>res(null); im.src=u; }):null, ()=>null);
  return SG.photo[k];
}
let SG_LOGO=null;
function sgLogo(){
  if(SG_LOGO) return SG_LOGO;
  const sym=document.getElementById("mismo-logo"); if(!sym) return Promise.resolve(null);
  const inner=sym.innerHTML.replace(/var\(\s*--logo-body\s*,\s*([^)]+)\)/g,"$1").replace(/var\(\s*--logo-s\s*,\s*([^)]+)\)/g,"$1");
  const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+(sym.getAttribute("viewBox")||"0 0 708 108")+'">'+inner+'</svg>';
  SG_LOGO=new Promise(res=>{ const im=new Image(); im.onload=()=>res(im); im.onerror=()=>res(null); im.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg); });
  return SG_LOGO;
}
function sgWrap(ctx, text, max){
  const words=String(text||"").split(/\s+/).filter(Boolean), lines=[]; let cur="";
  words.forEach(w=>{ const t=cur?cur+" "+w:w; if(ctx.measureText(t).width>max && cur){ lines.push(cur); cur=w; } else cur=t; });
  if(cur) lines.push(cur); return lines;
}
/* every sponsor of a segment, in order (CN-431): sponsors, else the one sponsor */
function sgSponsors(x){
  const a=Array.isArray(x&&x.sponsors)?x.sponsors.map(v=>String(v||"").trim()).filter(Boolean):[];
  if(a.length) return a;
  const one=String((x&&x.sponsor)||"").trim(); return one?[one]:[];
}
/* the graphic: 1200 x 1200, navy, the logo on a white plate, the title, when, and the speakers */
async function sgDraw(x){
  const W=1200, H=1200, c=document.createElement("canvas"); c.width=W; c.height=H; const g=c.getContext("2d");
  try{ await Promise.all(["700","600","500","400"].map(w=>document.fonts.load(w+' 40px "IBM Plex Sans"'))); }catch(e){}
  const F=(w,s)=>w+" "+s+'px "IBM Plex Sans", "Segoe UI", Arial, sans-serif';
  const grd=g.createLinearGradient(0,0,W,H); grd.addColorStop(0,"#0d314c"); grd.addColorStop(1,"#06202f"); g.fillStyle=grd; g.fillRect(0,0,W,H);
  const glow=g.createRadialGradient(W-120,140,20,W-120,140,520); glow.addColorStop(0,"rgba(116,191,235,.28)"); glow.addColorStop(1,"rgba(116,191,235,0)"); g.fillStyle=glow; g.fillRect(0,0,W,H);
  g.fillStyle="#74bfeb"; g.fillRect(0,0,W,10);
  /* the logo on a white plate (MISMO's logo needs a light ground) */
  const logo=await sgLogo(); g.fillStyle="#ffffff"; const px=70, py=66, pw=300, ph=78; g.beginPath(); g.roundRect?g.roundRect(px,py,pw,ph,10):g.rect(px,py,pw,ph); g.fill();
  if(logo) g.drawImage(logo, px+22, py+(ph-38)/2, pw-44, (pw-44)*108/708);
  const sm=x.summit||{};
  g.textAlign="right"; g.fillStyle="#a9d8f3"; g.font=F(600,24); g.fillText(String(sm.name||"").toUpperCase(), W-70, 100);
  g.font=F(400,22); g.fillStyle="rgba(169,216,243,.85)"; g.fillText([sm.city,sm.dates].filter(Boolean).join(" · "), W-70, 132);
  g.textAlign="left";
  /* what it is */
  let y=250; g.fillStyle="#74bfeb"; g.font=F(700,26); g.fillText(String(x.part||"General Session").replace(/s$/,"").toUpperCase()+(x.kind&&!/general|workshop/i.test(x.kind)?" · "+String(x.kind).toUpperCase():""), 70, y);
  g.fillStyle="#74bfeb"; g.fillRect(70, y+22, 64, 5);
  g.fillStyle="#ffffff"; let ts=66; g.font=F(700,ts); let tl=sgWrap(g, x.title, W-140);
  if(tl.length>3){ ts=54; g.font=F(700,ts); tl=sgWrap(g, x.title, W-140); }
  if(tl.length>4) tl=tl.slice(0,4);
  y+=96; tl.forEach(l=>{ g.fillText(l, 70, y); y+=ts*1.12; });
  y+=10; g.fillStyle="#a9d8f3"; g.font=F(500,30); g.fillText(sgWhen(x), 70, y);
  const sps=sgSponsors(x);
  if(sps.length){ g.fillStyle="rgba(169,216,243,.9)"; g.font=F(400,24); const sl=sgWrap(g, "Sponsored by "+sps.join(", "), W-140).slice(0,2); sl.forEach(l=>{ y+=34; g.fillText(l, 70, y); }); y+=10; }
  /* the speakers, in running order */
  const ppl=(x.people||[]).slice(0,8), n=ppl.length;
  if(n){
    const perRow=n<=4?n:Math.ceil(n/2), rows=Math.ceil(n/perRow);
    /* the speakers sit in the middle of the space left under the title, so there's no empty band */
    const anyRole=ppl.some(p=>p.role), textH=(anyRole?28:0)+30+52+10;
    const free=H-90-(y+50), dMax=rows>1?150:(n<=2?230:n===3?210:175), d=Math.max(90, Math.min(dMax, free/rows-textH-24));
    const cellH=d+textH+24, top=y+50+Math.max(0,(free-cellH*rows)/2);
    const imgs=await Promise.all(ppl.map(sgPhoto));
    ppl.forEach((p,i)=>{ const r=Math.floor(i/perRow), inRow=r<rows-1?perRow:n-perRow*(rows-1), col=i-r*perRow;
      const cw=(W-140)/inRow, cx=70+cw*col+cw/2, cy=top+r*cellH+d/2+12;
      g.save(); g.beginPath(); g.arc(cx,cy,d/2,0,Math.PI*2); g.closePath(); g.fillStyle="#14486e"; g.fill(); g.clip();
      const im=imgs[i]; if(im){ const s=Math.max(d/im.width,d/im.height), iw=im.width*s, ih=im.height*s; g.drawImage(im, cx-iw/2, cy-ih/2, iw, ih); }
      g.restore(); g.beginPath(); g.arc(cx,cy,d/2+3,0,Math.PI*2); g.strokeStyle="#74bfeb"; g.lineWidth=4; g.stroke();
      g.textAlign="center"; let ty=cy+d/2+40; const mw=cw-16;
      const fit=(t,w,s,min)=>{ let z=s; g.font=F(w,z); while(z>min && g.measureText(t).width>mw){ z-=1; g.font=F(w,z); } return z; };
      if(p.role){ fit(String(p.role).toUpperCase(),700,18,13); g.fillStyle="#74bfeb"; g.fillText(String(p.role).toUpperCase(), cx, ty-2); }
      if(anyRole) ty+=28;   /* names line up whether or not a speaker has a role */
      fit(p.name||"",700,28,18); g.fillStyle="#ffffff"; g.fillText(p.name||"", cx, ty); ty+=30;
      [p.title,p.company].filter(Boolean).forEach(t=>{ fit(t,400,21,14); g.fillStyle="#a9d8f3"; g.fillText(t, cx, ty); ty+=26; });
      g.textAlign="left"; });
  }
  g.fillStyle="rgba(116,191,235,.55)"; g.fillRect(70, H-56, W-140, 2);
  g.fillStyle="rgba(169,216,243,.85)"; g.font=F(500,20); g.fillText("MISMO: Where the Industry Builds What’s Next", 70, H-24);
  return c.toDataURL("image/png");
}
function sgImage(x){
  const have=SG.img[x.key];
  if(have && have.sig===x.sig) return have.p;
  const p=sgDraw(x).then(u=>{ SG.img[x.key].url=u; return u; }, e=>{ SG.img[x.key].err=e.message||"couldn't draw it"; return null; });
  SG.img[x.key]={sig:x.sig, p, url:null}; return p;
}
const sgFile=x=>("MISMO "+((x.summit||{}).name||"Summit")+" - "+(x.title||"Session")).replace(/[\\/:*?"<>|]+/g," ").replace(/\s+/g," ").trim().slice(0,120)+".png";
/* the card on the Summit's page; with no summit, every summit's, for the LinkedIn page (Jonna, Dec 9, 2026: Amy looked
   for them there), shown only once there's one to see */
function sessionGraphicsCard(s){
  if(!window.__hqSessionGraphics) return '';
  sgLoad();
  const list=sgEntries(s?s.id:undefined), ap=sgApproved(), keys=new Set(sgEntries().map(x=>x.key));
  if(!s && !list.length && !SG.err) return '';
  const aside=s ? Object.keys(ap).filter(k=>!keys.has(k) && String(k).split("|")[0] && (ap[k].summit||"")===s.id) : [];
  const ready=list.filter(x=>sgState(x).k==="review"||sgState(x).k==="changed").length, waiting=list.filter(x=>sgState(x).k==="wait").length, posted=list.filter(x=>sgState(x).k==="posted").length;
  return '<div class="card sgc" style="margin-top:22px"><div class="ch"><h2>'+(s?'Session Graphics for LinkedIn':'Session Graphics from Summit HQ')+'</h2><span class="cnt">'+list.length+'</span>'+
      '<span class="note">'+(SG.err?'<span style="color:var(--bad)">Couldn\'t read Summit HQ: '+esc(SG.err)+'</span>':!SG.feed?'Reading Summit HQ…':[posted?posted+' posted':'', ready?ready+' to review':'', waiting?waiting+' waiting for headshots':'', list.length&&!ready&&!waiting&&posted<list.length?(posted?'the rest approved':'all approved'):''].filter(Boolean).join(' · '))+'</span></div>'+
    (list.length ? '<div class="sg-grid">'+list.map(x=>{ const st=sgState(x);
        return '<div class="sg-i" data-sg="'+esc(x.key)+'">'+
          (st.k==="wait" ? '<div class="sg-wait"><b>Waiting for '+esc(st.miss.map(p=>p.name||"a speaker").join(", "))+'\'s headshot</b><span>The graphic is made once Summit HQ has '+(st.miss.length>1?'their headshots':'it')+'.</span></div>'
            : '<button type="button" class="sg-th" data-sgview="'+esc(x.key)+'" title="See it full size"><img alt="LinkedIn graphic for '+esc(x.title||"")+'" data-sgimg="'+esc(x.key)+'"></button>')+
          '<div class="sg-t"><span class="chip '+st.cls+'">'+esc(st.label)+'</span><b>'+esc(x.title||"Untitled")+'</b><span>'+esc([s?'':((SUMMITS.find(z=>z.id===sgSummitOf(x))||{}).name||(x.summit||{}).name||''), x.part, sgWhen(x)].filter(Boolean).join(" · "))+'</span><span>'+esc((x.people||[]).map(p=>p.name).filter(Boolean).join(", ")||"No speakers listed")+'</span></div>'+
          (st.k==="wait" ? '' : '<div class="sg-b"><button class="btn sm" type="button" data-sgdl="'+esc(x.key)+'">Download</button>'+
            (st.k==="posted" ? (st.url?'<a class="btn sm" href="'+esc(st.url)+'" target="_blank" rel="noopener">See the Post ↗</a>':'') : st.k==="ok" ? '<span class="t2">Approved by '+esc(st.a.by||"")+' '+esc(fS(String(st.a.at||"").slice(0,10)))+'</span>' : '<button class="btn sm pri" type="button" data-sgok="'+esc(x.key)+'">Approve</button>')+'</div>')+
          '</div>'; }).join("")+'</div>'
      : '<div class="empty">'+(SG.err?"Summit HQ's session list couldn't be read.":!SG.feed?"Reading Summit HQ…":"No session for this summit is marked Final in Summit HQ yet. When Amy marks a General Session or Workshop segment Final there, its LinkedIn graphic appears here.")+'</div>')+
    (aside.length?'<p class="sg-aside">No longer Final in Summit HQ, so set aside: '+esc(aside.map(k=>ap[k].title||k).join(", "))+'.</p>':'')+'</div>';
}
function wireSessionGraphics(el){
  $$("[data-sgimg]",el).forEach(im=>{ const x=sgEntries().find(e=>e.key===im.dataset.sgimg); if(!x) return; sgImage(x).then(u=>{ if(u) im.src=u; else im.alt="The graphic couldn't be drawn."; }); });
  $$("[data-sgdl]",el).forEach(b=>b.onclick=async()=>{ const x=sgEntries().find(e=>e.key===b.dataset.sgdl); if(!x) return; const u=await sgImage(x); if(!u){ toast("The graphic couldn't be drawn.",4000); return; }
    const blob=await (await fetch(u)).blob(); await saveBlob(blob, sgFile(x)); });
  $$("[data-sgview]",el).forEach(b=>b.onclick=async()=>{ const x=sgEntries().find(e=>e.key===b.dataset.sgview); if(!x) return; const u=await sgImage(x); if(!u) return;
    openPane({eye:"Session Graphic · "+((x.summit||{}).name||""), title:x.title||"Untitled", data:{}, noFocus:true,
      fields:[{k:"_g",type:"html",html:()=>'<img src="'+u+'" alt="" style="width:100%;border-radius:6px;display:block">'+'<p class="hint" style="margin-top:10px">1200 × 1200 PNG for LinkedIn. Made from Summit HQ; change the session there and this graphic is made again.</p>'}],
      buttons:[{label:"Download", run:async()=>{ const blob=await (await fetch(u)).blob(); await saveBlob(blob, sgFile(x)); }}] }); });
  $$("[data-sgok]",el).forEach(b=>b.onclick=async()=>{ const x=sgEntries().find(e=>e.key===b.dataset.sgok); if(!x) return; b.disabled=true;
    const cur=Object.assign({}, sgApproved()); cur[x.key]={sig:x.sig, title:x.title||"", summit:sgSummitOf(x), by:WHO()||"", at:new Date().toISOString()};
    try{ await put("settings","session-graphics",{approved:cur}); toast("Approved: "+(x.title||"the graphic")); }catch(e){ b.disabled=false; return; }
    if(TAB==="linkedin") renderLinkedin(); else renderSummits(); });
}
/* System Health: when Summit HQ's list of final sessions last changed */
function hhSessionGraphics(){
  if(!window.__hqSessionGraphics || TOUR) return null;
  if(!SG.feed && !SG.err){ sgLoad(); return null; }
  if(SG.err && /^Not signed in|^Sign in /i.test(SG.err)) return hhRow("sessiongfx","Session Graphics from Summit HQ","off","Not signed in on this screen, so Summit HQ's final sessions can't be checked here.");
  if(SG.err) return hhRow("sessiongfx","Session Graphics from Summit HQ","bad","Couldn't read Summit HQ's final sessions: "+SG.err+".");
  const n=sgEntries().length;
  if(!n) return hhRow("sessiongfx","Session Graphics from Summit HQ","off","No General Session or Workshop segment is marked Final in Summit HQ yet.");
  return hhRow("sessiongfx","Session Graphics from Summit HQ","ok",n+" final session"+(n===1?"":"s")+" from Summit HQ"+(SG.feed.updatedAt?" · last changed "+hhWhen(SG.feed.updatedAt):"")+".");
}
