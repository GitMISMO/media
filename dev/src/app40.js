/* ================= MyMISMO messages and Send an Update (CN-086, approved by Jonna Nov 28, 2026) =================
   A MyMISMO notification can carry a message: a full, email-style page MyMISMO opens when the notification is tapped and
   keeps in its Notifications list (the phone's own notification stays the short title and line). Relay request 19
   (GitMISMO/mymismo _internal/relay-request-19) adds an optional msg to POST /mymismo/push/send (Summit Alerts, app38.js)
   and POST /mymismo/push/news (Push to MyMISMO, app34.js, and Send an Update below, kind 'update').
   The message is built from blocks, never pasted HTML:
     msg: { color?: navy|sky|orange|gold|green|magenta, image?: <picture>, blocks: [
       {t:'h', text} heading (120) · {t:'p', text} paragraph (3,000; **bold**, [words](https://...)) · {t:'img', src, alt}
       picture (description 200) · {t:'btn', label, url} button to a web page (40; https) · {t:'go', label, page} button to
       a place in the app · {t:'list', items} bulleted list (1 to 12, 300 each) · {t:'quote', text, by?} pull quote
       (600; by 80) · {t:'hr'} divider ] }  (40 blocks and 30,000 characters at most)
   Pictures only from resources.mismo.org, www.mismo.org, higherlogicdownload.s3.amazonaws.com or i.ytimg.com (MSG_IMG,
   the relay's MM19_IMG). msgCheck() is the relay's mm19msg check, so problems show beside their block before sending;
   the relay's own 400 problems ("Block 3: ...") are shown beside the block they name too (msgRelayProbs).
   The preview copies MyMISMO's own message page (msgSheet in GitMISMO/mymismo index.html: MSG_TONE, .mg-*), in light
   and dark, next to the lock-screen notification (MyMISMO, title, first line).
   Send an Update: year-round MISMO news to the MISMO News and Updates opt-in list, POST /mymismo/push/news {kind:'update',
   ref, title (80), body (300), msg}. Only when a person presses Send and says yes; never on a timer. What was sent is
   the collection mymismoupdates (one record an update: {ref, title, body, msg, at, by, sent, failed, again}).
   dev/tests/mymsg.js checks it. */
const MSG_IMG=/^https:\/\/(resources\.mismo\.org|www\.mismo\.org|higherlogicdownload\.s3\.amazonaws\.com|i\.ytimg\.com)\/[^\s"'<>()]*$/;
const MSG_HTTPS=/^https:\/\/[a-z0-9.-]+\.[a-z]{2,}(\/[^\s"'<>]*)?$/i;
const MSG_COLORS=[["navy","Navy"],["sky","Sky"],["orange","Orange"],["gold","Gold"],["green","Green"],["magenta","Magenta"]];
const MSG_TONE={navy:["#14486e","#0d314c","#06202f"], sky:["#74bfeb","#2477b8","#14486e"], orange:["#f08a5d","#eb6834","#c94c1c"], gold:["#f6cd66","#e0a83c","#a2701a"], green:["#3cc79a","#1baf7a","#0f7b5c"], magenta:["#ee9bbb","#d55181","#a83a63"]};
const MSG_PAGES=[["dash","My Dashboard (dash)"],["home","Summit Home (home)"],["agenda","Agenda (agenda)"],["mine","My Schedule (mine)"],["people","People (people)"],["explore","Explore (explore)"],["webinars","Webinars (webinars)"],["news","News (news)"],["matters","MISMO Matters (matters)"],["micdup","Mic'd Up (micdup)"],["groups","Groups (groups)"],["certs","Certifications (certs)"],["trivia","MISMO Trivia (trivia)"],["sponsors","Sponsors (sponsors)"],["map","Map (map)"],["survey-sessions","General Sessions Survey (survey-sessions)"],["survey-experience","Summit Experience Survey (survey-experience)"]];
const MSG_KINDS=[["h","Heading"],["p","Paragraph"],["img","Picture"],["btn","Button to a Web Page"],["go","Button to a Place in the App"],["list","Bulleted List"],["quote","Pull Quote"],["hr","Divider"]];
const MSG_NAME=Object.fromEntries(MSG_KINDS);
const MSG_DOW=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"], MSG_MON=["January","February","March","April","May","June","July","August","September","October","November","December"];
const MSGB={};   /* each builder's state by its key: {m, probs:{head:[], b:{<index>:[...]}}, shown, theme, pick} */
function msgNew(){ return {color:"navy", image:"", blocks:[]}; }
function msgState(key, m){ const s=MSGB[key]||(MSGB[key]={m:m||msgNew(), probs:{head:[], b:{}}, shown:false, theme:"", pick:null}); if(m && s.m!==m){ s.m=m; s.probs={head:[], b:{}}; s.shown=false; } return s; }
function msgHas(m){ return !!(m && Array.isArray(m.blocks) && m.blocks.length); }
function msgTxt(v){ return typeof v==="string" ? v.replace(/\r\n?/g,"\n").replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g,"").trim() : ""; }
function msgItems(b){ return (Array.isArray(b.items)?b.items:[]).map(msgTxt).filter(Boolean); }
/* what is sent: only the fields each block kind has, words trimmed; null when there are no blocks */
function msgOut(m){
  if(!msgHas(m)) return null;
  const out={blocks:m.blocks.map(b=>{
    const t=b.t;
    if(t==="h"||t==="p") return {t, text:msgTxt(b.text)};
    if(t==="img") return {t, src:msgTxt(b.src), alt:msgTxt(b.alt)};
    if(t==="btn") return {t, label:msgTxt(b.label), url:msgTxt(b.url)};
    if(t==="go") return {t, label:msgTxt(b.label), page:b.page||""};
    if(t==="list") return {t, items:msgItems(b)};
    if(t==="quote"){ const by=msgTxt(b.by); return by?{t, text:msgTxt(b.text), by}:{t, text:msgTxt(b.text)}; }
    return {t:"hr"};
  })};
  out.color=MSG_TONE[m.color]?m.color:"navy";
  if(msgTxt(m.image)) out.image=msgTxt(m.image);
  return out;
}
/* the relay's check (mm19msg), worded the same way, so the person sees it before pressing Send */
function msgCheck(m){
  const p={head:[], b:{}}; if(!msgHas(m)) return p;
  const add=(i,t)=>{ (p.b[i]=p.b[i]||[]).push(t); };
  if(m.color && !MSG_TONE[m.color]) p.head.push("Unknown message color.");
  if(msgTxt(m.image) && !MSG_IMG.test(msgTxt(m.image))) p.head.push("The header picture must be on MISMO's own sites (resources.mismo.org, www.mismo.org, Higher Logic's picture store or a YouTube thumbnail).");
  if(m.blocks.length>40) p.head.push("A message can have at most 40 blocks.");
  m.blocks.slice(0,40).forEach((b,i)=>{
    const t=b.t, len=(v,max)=>{ const x=msgTxt(v); return x && x.length<=max; };
    if(t==="h"){ if(!len(b.text,120)) add(i,"A heading needs words (120 at most)."); }
    else if(t==="p"){ if(!len(b.text,3000)) add(i,"A paragraph needs words (3,000 at most)."); else if([...msgTxt(b.text).matchAll(/\]\(([^)\s]*)\)/g)].some(z=>!MSG_HTTPS.test(z[1]))) add(i,"Links must start with https://."); }
    else if(t==="img"){ if(!MSG_IMG.test(msgTxt(b.src))) add(i,"Pictures must be on MISMO's own sites (resources.mismo.org, www.mismo.org, Higher Logic's picture store or a YouTube thumbnail)."); else if(!len(b.alt,200)) add(i,"A picture needs a description (200 at most)."); }
    else if(t==="btn"){ if(!len(b.label,40)) add(i,"A button needs words (40 at most)."); else if(!MSG_HTTPS.test(msgTxt(b.url))) add(i,"A button's link must start with https://."); }
    else if(t==="go"){ if(!len(b.label,40)) add(i,"A button needs words (40 at most)."); else if(!MSG_PAGES.some(x=>x[0]===b.page)) add(i,"Pick the place in the app."); }
    else if(t==="list"){ const raw=(Array.isArray(b.items)?b.items:[]).map(msgTxt).filter(Boolean); if(!raw.length || raw.length>12 || raw.some(v=>v.length>300)) add(i,"A list needs 1 to 12 items (300 each)."); }
    else if(t==="quote"){ if(!len(b.text,600) || msgTxt(b.by).length>80) add(i,"A quote needs words (600 at most; who said it 80)."); }
    else if(t!=="hr") add(i,"Unknown kind of block.");
  });
  const o=msgOut(m); if(o && JSON.stringify(o).length>30000) p.head.push("The message is too long (30,000 characters at most).");
  return p;
}
function msgProbCount(p){ return p.head.length+Object.values(p.b).reduce((n,l)=>n+l.length,0); }
/* the relay's 400 problems: "Block 3: ..." goes beside block 3, a message-wide one above the blocks, anything else back */
function msgRelayProbs(list){
  const p={head:[], b:{}}, other=[];
  (Array.isArray(list)?list:[]).forEach(x=>{ const s=String(x||""), m=s.match(/^Block (\d+): (.*)$/);
    if(m){ const i=+m[1]-1, t=m[2].charAt(0).toUpperCase()+m[2].slice(1); (p.b[i]=p.b[i]||[]).push(t); }
    else if(/message|header picture|blocks/i.test(s)) p.head.push(s);
    else other.push(s); });
  return {p, other};
}
/* inline words as MyMISMO shows them: escaped first, then only **bold** and [words](https://...) */
function msgInline(t){ return esc(t).replace(/\*\*([^*\n]+)\*\*/g,"<b>$1</b>").replace(/\[([^\]\n]+)\]\((https:\/\/[^\s)"'<>]+)\)/g,(m,w,u)=>'<a href="'+u+'" target="_blank" rel="noopener">'+w+'</a>'); }
const MSG_SVG={bell:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20.5a2 2 0 0 0 4 0" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/></svg>',
  mail:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="m3.5 6.5 8.5 6.5 8.5-6.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
  chev:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  link:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'};
function msgBlockView(b){
  const t=b.t;
  if(t==="h") return msgTxt(b.text)?'<h3 class="mg-h">'+esc(msgTxt(b.text))+'</h3>':'';
  if(t==="p") return msgTxt(b.text).split(/\n{2,}/).filter(Boolean).map(p=>'<p>'+msgInline(p).replace(/\n/g,"<br>")+'</p>').join("");
  if(t==="img") return MSG_IMG.test(msgTxt(b.src))?'<img class="mg-img" src="'+esc(msgTxt(b.src))+'" alt="'+esc(msgTxt(b.alt))+'">':'<div class="mg-ph">Picture</div>';
  if(t==="btn") return msgTxt(b.label)?'<span class="mg-btn" title="'+esc(msgTxt(b.url))+'">'+MSG_SVG.link+esc(msgTxt(b.label))+'</span>':'';
  if(t==="go") return msgTxt(b.label)?'<span class="mg-btn">'+esc(msgTxt(b.label))+MSG_SVG.chev+'</span>':'';
  if(t==="list"){ const it=msgItems(b); return it.length?'<ul class="mg-list">'+it.map(i=>'<li>'+msgInline(i)+'</li>').join("")+'</ul>':''; }
  if(t==="quote") return msgTxt(b.text)?'<blockquote class="mg-q"><p>'+msgInline(msgTxt(b.text))+'</p>'+(msgTxt(b.by)?'<cite>'+esc(msgTxt(b.by))+'</cite>':'')+'</blockquote>':'';
  if(t==="hr") return '<hr class="mg-hr">';
  return "";
}
function msgKindLabel(kind){ return kind==="alert"?"Summit Alert":kind==="matters"?"MISMO Matters":kind==="micdup"?"Mic'd Up":"From the MISMO Team"; }
/* the preview column: the lock-screen notification, then the message as MyMISMO shows it, with Light and Dark */
function msgPrevHtml(pfx, key){
  const s=msgState(key), th=s.theme||((document.documentElement.getAttribute("data-theme")||(window.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"))==="dark"?"dark":"light");
  s.theme=th;
  return '<div class="mp-col" data-mp="'+esc(key)+'"><div class="mp-bar"><span class="mp-lbl">Preview</span><span class="mp-th" role="group" aria-label="Preview in light or dark mode">'+
    '<button type="button" data-mp-th="light" aria-pressed="'+(th==="light")+'">Light</button><button type="button" data-mp-th="dark" aria-pressed="'+(th==="dark")+'">Dark</button></span></div>'+
    '<div class="mp-lock" aria-label="The notification on the lock screen"><div class="mp-clock">9:41</div><div class="mp-pn"><div class="mp-app"><span>MyMISMO</span><span>now</span></div><b id="'+pfx+'-pt"></b><p id="'+pfx+'-pb"></p></div><div class="mp-tap" id="'+pfx+'-tap"></div></div>'+
    '<div class="mp-phone mp-'+th+'" id="'+pfx+'-mp" aria-label="The message in MyMISMO"></div></div>';
}
/* d = {kind: alert|matters|micdup|update, title, body, tap (words under the lock screen)} */
function msgPrevPaint(pfx, key, d){
  const s=msgState(key), m=s.m, set=(id,t)=>{ const n=document.getElementById(pfx+"-"+id); if(n) n.textContent=t; };
  set("pt", d.title||"Your title"); set("pb", d.body||"Your message shows here.");
  const ph=document.getElementById(pfx+"-mp"); if(!ph) return;
  const has=msgHas(m);
  set("tap", has?"Tapping it opens the message.":(d.tap||""));
  ph.className="mp-phone mp-"+(s.theme||"light");
  if(!has && d.kind!=="update"){ ph.innerHTML='<div class="mp-none">No message. Add blocks to give this notification a full page in MyMISMO.</div>'; return; }
  const mm=has?m:{blocks:[{t:"p", text:d.body||""}]}, tone=MSG_TONE[mm.color]||MSG_TONE.navy, now=new Date();
  ph.innerHTML='<div class="mp-sheet"><div class="mp-grab"></div><div class="mp-st">'+esc(msgKindLabel(d.kind))+'</div></div><article class="mg" style="--m1:'+tone[0]+';--m2:'+tone[1]+';--m3:'+tone[2]+'"><header class="mg-hero"><span class="mg-glow" aria-hidden="true"></span>'+
    '<span class="mg-k">'+(d.kind==="alert"?MSG_SVG.bell:MSG_SVG.mail)+esc(msgKindLabel(d.kind))+'</span><h2>'+esc(d.title||"Your title")+'</h2><span class="mg-when">'+esc(MSG_DOW[now.getDay()]+", "+MSG_MON[now.getMonth()]+" "+now.getDate())+'</span></header>'+
    (MSG_IMG.test(msgTxt(mm.image))?'<img class="mg-banner" src="'+esc(msgTxt(mm.image))+'" alt="">':'')+
    '<div class="mg-body">'+mm.blocks.map(msgBlockView).join("")+'</div></article>';
}
function msgWirePrev(root, pfx, key, paint){
  $$("[data-mp-th]", root).forEach(b=>b.onclick=()=>{ msgState(key).theme=b.dataset.mpTh; $$("[data-mp-th]", root).forEach(x=>x.setAttribute("aria-pressed", String(x===b))); paint(); });
}
/* the Image Library's pictures that are already on one of MISMO's own sites */
function msgLibPics(q){
  const t=String(q||"").toLowerCase().trim();
  let all=[]; try{ all=vals("images"); }catch(e){}
  return all.filter(im=>!im.archived && !(typeof isFile==="function" && isFile(im))).map(im=>({im, src:[im.hlUrl, im.url].map(msgTxt).find(u=>MSG_IMG.test(u))||""}))
    .filter(x=>x.src && (!t || [x.im.name, x.im.file, x.im.alt, x.im.company].join(" ").toLowerCase().includes(t)))
    .sort((a,b)=>String(b.im.createdAt||b.im.at||"").localeCompare(String(a.im.createdAt||a.im.at||""))).slice(0,60);
}
/* ---- the builder ---- */
function msgBlockFields(b, i){
  const inp=(f,lbl,max,ph,type)=>'<label class="mb-f"><span>'+lbl+'</span><input type="'+(type||"text")+'" data-mb-f="'+f+'" data-mb-i="'+i+'"'+(max?' maxlength="'+max+'"':'')+' value="'+esc(b[f]||"")+'"'+(ph?' placeholder="'+esc(ph)+'"':'')+'></label>';
  const ta=(f,lbl,max,rows,ph,v)=>'<label class="mb-f"><span>'+lbl+'</span><textarea data-mb-f="'+f+'" data-mb-i="'+i+'" rows="'+rows+'"'+(max?' maxlength="'+max+'"':'')+(ph?' placeholder="'+esc(ph)+'"':'')+'>'+esc(v!=null?v:(b[f]||""))+'</textarea></label>';
  const t=b.t;
  if(t==="h") return inp("text","Heading",120,"What's new");
  if(t==="p") return ta("text","Paragraph <small>**bold** · [words](https://…) for a link · a blank line starts a new paragraph</small>",3000,4,"");
  if(t==="img") return '<div class="mb-two">'+inp("src","Picture link",600,"https://resources.mismo.org/…","url")+'<button type="button" class="btn sm" data-mb-lib="'+i+'">From the Image Library</button></div>'+inp("alt","Description <small>for people who can't see it (required)</small>",200,"");
  if(t==="btn") return '<div class="mb-two">'+inp("label","Button words",40,"Register Now")+inp("url","Web page",600,"https://www.mismo.org/…","url")+'</div>';
  if(t==="go") return '<div class="mb-two">'+inp("label","Button words",40,"See the Agenda")+'<label class="mb-f"><span>Place in the app</span><select data-mb-f="page" data-mb-i="'+i+'"><option value="">Pick one</option>'+MSG_PAGES.map(p=>'<option value="'+p[0]+'"'+(b.page===p[0]?' selected':'')+'>'+esc(p[1])+'</option>').join("")+'</select></label></div>';
  if(t==="list") return ta("items","Items <small>one a line, up to 12</small>",0,4,"",(Array.isArray(b.items)?b.items:[]).join("\n"));
  if(t==="quote") return ta("text","Quote",600,2,"")+inp("by","Who said it <small>optional</small>",80,"");
  return '<div class="mb-hr" aria-hidden="true"></div>';
}
function msgBuilderHtml(key){
  const s=msgState(key), m=s.m, p=s.probs, n=m.blocks.length;
  const probs=l=>l&&l.length?'<ul class="mb-prob" role="alert">'+l.map(x=>'<li>'+esc(x)+'</li>').join("")+'</ul>':'';
  return '<div class="mb-head"><div class="mb-f"><span>Header color</span><div class="mb-sw" role="radiogroup" aria-label="Header color">'+
    MSG_COLORS.map(c=>'<button type="button" role="radio" aria-checked="'+((m.color||"navy")===c[0])+'" data-mb-color="'+c[0]+'" title="'+c[1]+'" style="--sw:'+MSG_TONE[c[0]][1]+'"><span class="vh">'+c[1]+'</span></button>').join("")+'</div></div>'+
    '<div class="mb-two"><label class="mb-f"><span>Header picture <small>optional</small></span><input type="url" data-mb-f="image" data-mb-i="-1" maxlength="600" value="'+esc(m.image||"")+'" placeholder="https://resources.mismo.org/…"></label><button type="button" class="btn sm" data-mb-lib="-1">From the Image Library</button></div>'+
    probs(p.head)+'</div>'+
    '<div class="mb-pick" '+(s.pick===null?'hidden':'')+'><div class="mb-two"><input type="search" data-mb-q placeholder="Search the Image Library" aria-label="Search the Image Library"><button type="button" class="btn sm" data-mb-pickx>Close</button></div><div class="mb-strip"></div><div class="mb-hint">Only pictures already on resources.mismo.org, www.mismo.org, Higher Logic or YouTube can go in a message. Paste a picture\'s Higher Logic link on it in the Image Library to make it one of them.</div></div>'+
    (n?'<ol class="mb-blocks">'+m.blocks.map((b,i)=>'<li class="mb-blk'+(p.b[i]&&p.b[i].length?' bad':'')+'" data-mb-blk="'+i+'"><div class="mb-bh"><b>'+(i+1)+'. '+esc(MSG_NAME[b.t]||b.t)+'</b><span>'+
      '<button type="button" data-mb-up="'+i+'" aria-label="Move block '+(i+1)+' up"'+(i?'':' disabled')+'>↑</button><button type="button" data-mb-dn="'+i+'" aria-label="Move block '+(i+1)+' down"'+(i<n-1?'':' disabled')+'>↓</button><button type="button" data-mb-rm="'+i+'" aria-label="Remove block '+(i+1)+'">×</button></span></div>'+
      msgBlockFields(b,i)+probs(p.b[i])+'</li>').join("")+'</ol>':'<p class="mb-empty">No blocks yet. Add a heading, a paragraph or any block below to give this notification a full page in MyMISMO.</p>')+
    '<div class="mb-add"><span>Add</span>'+MSG_KINDS.map(k=>'<button type="button" class="btn sm" data-mb-add="'+k[0]+'"'+(n>=40?' disabled':'')+'>'+esc(k[1])+'</button>').join("")+'</div>';
}
/* mounts a builder in el; changed() repaints the host's preview (and its Send) on every keystroke */
function msgMount(el, key, changed){
  if(!el) return;
  const s=msgState(key), draw=()=>{ el.innerHTML=msgBuilderHtml(key); el.className="mb"; if(s.pick!==null) msgPickDraw(el, key, ""); };
  const recheck=()=>{ if(s.shown){ s.probs=msgCheck(s.m); s.shown=msgProbCount(s.probs)>0; } };
  draw();
  el.oninput=e=>{
    const f=e.target.dataset && e.target.dataset.mbF; if(f==null) return;
    if(e.target.hasAttribute("data-mb-q")) return;
    const i=+e.target.dataset.mbI, v=e.target.value;
    if(i<0) s.m.image=v; else { const b=s.m.blocks[i]; if(!b) return; if(f==="items") b.items=v.split("\n"); else b[f]=v; }
    if(s.shown){ const had=JSON.stringify(s.probs); recheck(); if(JSON.stringify(s.probs)!==had) msgProbPaint(el, key); }
    changed();
  };
  el.addEventListener("input", e=>{ if(e.target.hasAttribute && e.target.hasAttribute("data-mb-q")) msgPickDraw(el, key, e.target.value); });
  el.onclick=e=>{
    const b=e.target.closest && e.target.closest("button"); if(!b || !el.contains(b)) return;
    const d=b.dataset, B=s.m.blocks;
    if(d.mbColor){ s.m.color=d.mbColor; $$("[data-mb-color]",el).forEach(x=>x.setAttribute("aria-checked", String(x===b))); changed(); return; }
    if(d.mbAdd){ if(B.length>=40) return; const nb={t:d.mbAdd}; if(d.mbAdd==="list") nb.items=[]; B.push(nb); recheck(); draw(); changed(); const f=el.querySelector('[data-mb-blk="'+(B.length-1)+'"] input,[data-mb-blk="'+(B.length-1)+'"] textarea,[data-mb-blk="'+(B.length-1)+'"] select'); if(f) try{ f.focus(); }catch(x){} return; }
    if(d.mbRm!=null){ B.splice(+d.mbRm,1); recheck(); draw(); changed(); return; }
    if(d.mbUp!=null){ const i=+d.mbUp; if(i>0){ [B[i-1],B[i]]=[B[i],B[i-1]]; recheck(); draw(); changed(); } return; }
    if(d.mbDn!=null){ const i=+d.mbDn; if(i<B.length-1){ [B[i+1],B[i]]=[B[i],B[i+1]]; recheck(); draw(); changed(); } return; }
    if(d.mbLib!=null){ s.pick=+d.mbLib; const pk=el.querySelector(".mb-pick"); pk.hidden=false; msgPickDraw(el, key, ""); const q=pk.querySelector("[data-mb-q]"); if(q){ q.value=""; try{ q.focus(); }catch(x){} } return; }
    if(d.mbPickx!=null){ s.pick=null; el.querySelector(".mb-pick").hidden=true; return; }
    if(d.mbSrc){ const src=d.mbSrc, alt=d.mbAlt||"";
      if(s.pick<0) s.m.image=src; else if(B[s.pick]){ B[s.pick].src=src; if(!msgTxt(B[s.pick].alt) && alt) B[s.pick].alt=alt; }
      s.pick=null; recheck(); draw(); changed(); return; }
  };
}
function msgPickDraw(el, key, q){
  const st=el.querySelector(".mb-strip"); if(!st) return;
  const l=msgLibPics(q);
  st.innerHTML=l.length?l.map(x=>'<button type="button" data-mb-src="'+esc(x.src)+'" data-mb-alt="'+esc(x.im.alt||"")+'" title="'+esc(x.im.name||x.im.file||"")+'"><img src="'+esc(x.src)+'" alt="'+esc(x.im.alt||x.im.name||"")+'" loading="lazy"></button>').join("")
    :'<div class="mb-hint">No pictures in the Image Library are on MISMO\'s own sites yet'+(q?' that match':'')+'. Paste a link from resources.mismo.org, www.mismo.org or Higher Logic instead.</div>';
}
/* puts the problems beside their blocks without redrawing what's being typed */
function msgProbPaint(el, key){
  const s=msgState(key), p=s.probs, ul=l=>{ const u=document.createElement("ul"); u.className="mb-prob"; u.setAttribute("role","alert"); l.forEach(x=>{ const li=document.createElement("li"); li.textContent=x; u.appendChild(li); }); return u; };
  $$(".mb-prob", el).forEach(x=>x.remove());
  const hd=el.querySelector(".mb-head"); if(hd && p.head.length) hd.appendChild(ul(p.head));
  $$("[data-mb-blk]", el).forEach(li=>{ const l=p.b[+li.dataset.mbBlk]; li.classList.toggle("bad", !!(l&&l.length)); if(l&&l.length) li.appendChild(ul(l)); });
}
/* before sending: true when the message is fine (or empty); otherwise the problems show beside their blocks */
function msgReady(el, key){
  const s=msgState(key); s.probs=msgCheck(s.m); s.shown=msgProbCount(s.probs)>0;
  if(el) msgProbPaint(el, key);
  if(s.shown){ const f=el && el.querySelector(".mb-blk.bad, .mb-prob"); if(f && f.scrollIntoView) try{ f.scrollIntoView({block:"center"}); }catch(e){} }
  return !s.shown;
}
/* after a 400: the relay's problems beside the blocks they name; returns the ones that aren't about the message */
function msgShowRelay(el, key, problems){
  const s=msgState(key), r=msgRelayProbs(problems);
  if(msgProbCount(r.p)){ s.probs=r.p; s.shown=true; if(el) msgProbPaint(el, key); }
  return {other:r.other, aboutMsg:msgProbCount(r.p)>0};
}
const MSG_RULES='<ul class="mb-rules"><li>News and information only.</li><li>No ads, offers or promotions.</li><li>No personal or sensitive information.</li></ul><p class="mb-note">Apple (4.5.4) and Google Play rules for notifications. Nothing is sent until you press Send.</p>';

/* ================= Send an Update (year-round MISMO news) ================= */
const MYU={draft:null, busy:false, msg:null, again:false};
function myuDraft(){ return MYU.draft||(MYU.draft={title:"", body:"", ref:"", refTyped:false, msg:msgNew()}); }
function myuSlug(t){ return String(t||"").toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,48).replace(/-+$/,""); }
function myuAutoRef(d){ return ("update-"+T()+(myuSlug(d.title)?"-"+myuSlug(d.title):"")).slice(0,80); }
function myuRef(d){ return msgTxt(d.refTyped?d.ref:myuAutoRef(d)).slice(0,80); }
function myuCanSend(){ return !!MYA.ready && myaSender(); }
function myuHtml(){
  const d=myuDraft(), tl=d.title.length, bl=d.body.length;
  let act;
  if(MYA.ready===null) act='<span class="mya-note">Checking whether MyMISMO notifications are switched on…</span>';
  else if(!MYA.ready) act='<span class="mya-note">MyMISMO notifications aren\'t switched on yet. You can write an update; Send shows once they\'re on.</span>';
  else if(!myaSender()) act='<span class="mya-note">Only the people Jonna named in MyMISMO can send updates.</span>';
  else act='<button class="btn pri" type="button" id="myu-send"'+(myuOff()?' disabled':'')+'>'+(MYU.again?'Send Again':'Send to MyMISMO')+'</button>';
  const m=MYU.msg;
  const sent=vals("mymismoupdates").filter(u=>u&&u.at).sort((a,b)=>String(b.at).localeCompare(String(a.at)));
  return '<div class="mya-grid"><div class="card"><div class="ch"><h2>Send an Update</h2></div><div class="cb">'+
    '<p class="mya-lede">Year-round news from the MISMO team (webinars, new standards, membership and other news) for MyMISMO. The phone shows the title and the short line; tapping it opens your message, which stays in the app\'s Notifications list.</p>'+
    '<div class="myu-row"><div class="mya-form">'+
    '<label class="flabel" for="myu-t">Title <small id="myu-tc" class="'+(tl>MYA_MAXT?'over':'')+'">'+tl+' of '+MYA_MAXT+'</small></label><input type="text" id="myu-t" maxlength="'+MYA_MAXT+'" value="'+esc(d.title)+'" placeholder="New: MISMO Version 3.7 Is Out">'+
    '<label class="flabel" for="myu-b">Short line <small id="myu-bc" class="'+(bl>MYA_MAXB?'over':'')+'">'+bl+' of '+MYA_MAXB+' · the phone shows about the first 100</small></label><textarea id="myu-b" rows="2" maxlength="'+MYA_MAXB+'" placeholder="See what changed and how to get it.">'+esc(d.body)+'</textarea>'+
    '<label class="flabel" for="myu-r">Reference <small>your own name for it, such as the item\'s id; filled in from the title</small></label><input type="text" id="myu-r" maxlength="80" value="'+esc(myuRef(d))+'">'+
    '<h3 class="myu-h">Message</h3><div id="myu-mb"></div>'+
    '<p class="myp-who">This goes to everyone who turned on MISMO News and Updates in MyMISMO.</p>'+MSG_RULES+
    '<div class="mya-acts">'+act+'</div><div class="mya-msg'+(m&&m.bad?' bad':'')+'" id="myu-msg" role="status" aria-live="polite">'+esc(m?m.t:"")+'</div></div>'+
    msgPrevHtml("myu","myu")+'</div></div></div>'+
    '<div class="card"><div class="ch"><h2>Updates Sent</h2><span class="cnt">'+sent.length+'</span></div><div class="cb">'+
    (sent.length?'<table class="t"><thead><tr><th>Sent</th><th>Update</th><th class="num">Phones</th></tr></thead><tbody>'+sent.map(u=>'<tr><td>'+esc(mymWhen(u.at))+'<br><small class="t2">'+esc(u.by||"")+'</small></td><td><b>'+esc(u.title)+'</b><br><small>'+esc(u.body)+'</small><br><small class="t2">'+esc(u.ref||"")+(u.msg&&u.msg.blocks?' · message with '+u.msg.blocks.length+' block'+(u.msg.blocks.length===1?'':'s'):'')+(u.again?' · sent again':'')+'</small></td><td class="num">'+rsN(+u.sent||0)+(u.failed?'<br><small class="t2">'+rsN(u.failed)+' not reached</small>':'')+'</td></tr>').join("")+'</tbody></table>'
      :'<div class="empty">No updates sent yet.</div>')+'</div></div></div>';
}
function myuOff(){ const d=myuDraft(); return !!MYU.busy||!d.title.trim()||!d.body.trim()||!myuRef(d)||d.title.length>MYA_MAXT||d.body.length>MYA_MAXB; }
function myuPaint(keep){
  const d=myuDraft(), set=(id,t,over)=>{ const n=$("#"+id); if(n){ n.textContent=t; if(over!=null) n.className=over?"over":""; } };
  set("myu-tc", d.title.length+" of "+MYA_MAXT, d.title.length>MYA_MAXT); set("myu-bc", d.body.length+" of "+MYA_MAXB+" · the phone shows about the first 100", d.body.length>MYA_MAXB);
  const r=$("#myu-r"); if(r && !d.refTyped && document.activeElement!==r) r.value=myuRef(d);
  const b=$("#myu-send"); if(b) b.disabled=myuOff();
  msgPrevPaint("myu","myu",{kind:"update", title:d.title.trim(), body:d.body.trim()});
  if(keep!==true && MYU.msg && !MYU.busy){ MYU.msg=null; set("myu-msg",""); }
}
function myuWire(el){
  const d=myuDraft(), t=$("#myu-t",el), b=$("#myu-b",el), r=$("#myu-r",el);
  msgState("myu", d.msg);
  if(t) t.oninput=()=>{ d.title=t.value; if(MYU.again){ MYU.again=false; const s=$("#myu-send"); if(s) s.textContent="Send to MyMISMO"; } myuPaint(); };
  if(b) b.oninput=()=>{ d.body=b.value; myuPaint(); };
  if(r) r.oninput=()=>{ d.ref=r.value; d.refTyped=true; MYU.again=false; myuPaint(); };
  msgMount($("#myu-mb",el), "myu", myuPaint);
  msgWirePrev(el, "myu", "myu", ()=>myuPaint(true));
  const go=$("#myu-send",el); if(go) go.onclick=()=>myuSend();
  myuPaint(true);
}
async function myuSend(){
  const d=myuDraft(), title=d.title.trim(), body=d.body.trim(), ref=myuRef(d), again=MYU.again;
  const say=(t,bad)=>{ MYU.msg={t, bad:!!bad}; const n=$("#myu-msg"); if(n){ n.textContent=t; n.className="mya-msg"+(bad?" bad":""); } };
  if(!title || !body || !ref) return say("An update needs a title, a short line and a reference.", true);
  if(MYU.busy || !myuCanSend()) return;
  if(!msgReady($("#myu-mb"), "myu")) return say("Fix what's marked in the message first. Nothing was sent.", true);
  const tok=mymTok(); if(!tok) return say("Sign in to resources.mismo.org first. Nothing was sent.", true);
  const msg=msgOut(d.msg);
  if(!window.confirm("Send this update now to everyone who turned on MISMO News and Updates in MyMISMO?\n\n"+title+"\n"+body+(msg?"\n\nWith a message of "+msg.blocks.length+" block"+(msg.blocks.length===1?"":"s")+".":"")+"\n\nIt can't be taken back once sent.")) return;
  const payload={kind:"update", ref, title, body}; if(msg) payload.msg=msg; if(again) payload.again=true;
  MYU.busy=true; say("Sending…"); const sb=$("#myu-send"); if(sb) sb.disabled=true;
  let res=null, j={};
  try{ res=await fetch(MYP_URL,{method:"POST", cache:"no-store", headers:{"Authorization":"Bearer "+tok, "Content-Type":"application/json"}, body:JSON.stringify(payload)}); j=await res.json().catch(()=>({})); }catch(e){ res=null; }
  MYU.busy=false;
  if(res && res.ok && j && j.ok!==false){
    const n=+j.sent||0, failed=+j.failed||0, id=String(j.id||uid("N"));
    const rec={ref, title, body, msg:msg||null, at:new Date().toISOString(), by:myaEmail()||WHO(), sent:n, failed, again:!!again};
    let note="Sent to "+rsN(n)+" phone"+(n===1?"":"s")+(failed?" ("+rsN(failed)+" couldn't be reached)":"")+".";
    if(j.warning) note+=" "+j.warning;
    MYU.draft=null; MYU.again=false; delete MSGB.myu;
    try{ if(await put("mymismoupdates", id.replace(/[^A-Za-z0-9_-]/g,""), rec)===false) note+=" (It wasn't added to the list here.)"; }
    catch(e){ note+=" (It wasn't added to the list here: "+((e&&e.message)||"try again")+".)"; }
    MYU.msg={t:note, bad:false}; renderMyMISMO(); return;
  }
  const st=res?res.status:0, probs=(j&&j.problems)||[];
  if(st===409 || (j&&j.error==="ALREADY_SENT")){ MYU.again=true; if(sb){ sb.textContent="Send Again"; sb.disabled=false; } return say("An update with this reference was already sent"+(j.at?" on "+fS(localDay(j.at)):"")+". Send it again only to correct it, or change the reference.", true); }
  if(st===404) MYA.ready=false;
  let t;
  if(!res) t="Couldn't reach the save relay. Nothing was sent; try again.";
  else if(st===400 && probs.some(p=>/kind must be matters or micdup/.test(p))) t="MyMISMO can't take updates yet: relay request 19 isn't live on the save relay. Nothing was sent.";
  else if(st===400){ const r=msgShowRelay($("#myu-mb"), "myu", probs); t=(r.aboutMsg?"MyMISMO didn't accept the message; what to fix is marked beside the block. ":"")+r.other.join(" ")+(r.other.length||r.aboutMsg?"":(probs.join(" ")||"MyMISMO didn't accept that update."))+(msg&&!r.aboutMsg&&!r.other.length?" MyMISMO may not take messages yet (relay request 19).":"")+" Nothing was sent."; }
  else if(st===403) t=((j&&j.message)||"Only the people Jonna named can send updates.")+" Nothing was sent.";
  else if(st===401) t="Your sign-in has run out. Sign in again and send it again. Nothing was sent.";
  else if(st===404) t="MyMISMO notifications aren't switched on yet. Nothing was sent.";
  else if(st===429) t=(j&&j.message)||"That's a lot of notifications in an hour. Please wait.";
  else t="The relay answered "+st+". It may or may not have gone out; check MyMISMO before sending again.";
  say(t.replace(/\s+/g," ").trim(), true); if(sb) sb.disabled=myuOff();
}
(function(){
  const st=document.createElement("style");
  st.textContent=
    /* builder */
    '.mb{display:block}.mb-head{display:grid;gap:8px;padding:10px 12px;border:1px solid var(--border);border-radius:6px;background:var(--surface-2);margin-bottom:10px}'+
    '.mb-f{display:block;min-width:0}.mb-f>span{display:block;font-size:12.5px;font-weight:600;color:var(--ink-2);margin:0 0 4px}.mb-f small{font-weight:500;color:var(--ink-3)}'+
    '.mb input,.mb textarea,.mb select{width:100%;box-sizing:border-box;margin:0}.mb-two{display:flex;gap:8px;align-items:flex-end;flex-wrap:wrap}.mb-two>.mb-f{flex:1 1 200px}.mb-two>.btn{flex:none}'+
    '.mb-sw{display:flex;gap:8px;flex-wrap:wrap}.mb-sw button{width:30px;height:30px;border-radius:50%;border:2px solid var(--surface);background:var(--sw);box-shadow:0 0 0 1px var(--border);cursor:pointer;padding:0}.mb-sw button[aria-checked="true"]{box-shadow:0 0 0 3px var(--ink)}'+
    '.vh{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}'+
    '.mb-blocks{list-style:none;margin:0;padding:0;display:grid;gap:8px}.mb-blk{border:1px solid var(--border);border-left:3px solid var(--sky);border-radius:6px;padding:8px 10px;display:grid;gap:6px;background:var(--surface)}.mb-blk.bad{border-left-color:var(--bad)}'+
    '.mb-bh{display:flex;justify-content:space-between;align-items:center;font-size:12.5px}.mb-bh span{display:flex;gap:4px}.mb-bh button{background:var(--surface-2);border:1px solid var(--border);border-radius:4px;min-width:28px;height:26px;cursor:pointer;color:var(--ink)}.mb-bh button:disabled{opacity:.4;cursor:default}'+
    '.mb-hr{height:1px;background:var(--border);margin:6px 0}.mb-prob{margin:2px 0 0;padding-left:18px;font-size:12.5px;color:var(--bad)}.mb-empty{font-size:13px;color:var(--ink-3);margin:6px 0}'+
    '.mb-add{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:10px 0 4px}.mb-add>span{font-size:12.5px;font-weight:600;color:var(--ink-2);margin-right:2px}'+
    '.mb-pick{border:1px solid var(--border);border-radius:6px;padding:8px;margin:0 0 10px;background:var(--surface-2)}.mb-strip{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0;max-height:220px;overflow:auto}.mb-strip button{padding:0;border:1px solid var(--border);border-radius:4px;background:var(--surface);cursor:pointer;width:96px;height:72px;overflow:hidden}.mb-strip img{width:100%;height:100%;object-fit:cover;display:block}.mb-hint{font-size:12px;color:var(--ink-3)}'+
    '.mb-rules{margin:8px 0 4px;padding-left:18px;font-size:12px;color:var(--ink-2)}.mb-note{font-size:11.5px;color:var(--ink-3);margin:0 0 8px}'+
    '.myu-row{display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:32px;align-items:start}@media(max-width:900px){.myu-row{grid-template-columns:1fr}}.myu-h{font-size:15px;margin:16px 0 8px}'+
    /* preview: MyMISMO's own colors (light and dark) and its message page */
    '.mp-col{position:sticky;top:calc(var(--hq-h) + 12px);display:grid;gap:10px;width:340px;max-width:100%}.mp-bar{display:flex;justify-content:space-between;align-items:center}.mp-lbl{font-size:10.5px;letter-spacing:.1em;text-transform:uppercase;font-weight:700;color:var(--ink-3)}'+
    '.mp-th{display:inline-flex;border:1px solid var(--border);border-radius:5px;overflow:hidden}.mp-th button{border:0;background:var(--surface);color:var(--ink-2);font:inherit;font-size:12px;padding:4px 10px;cursor:pointer}.mp-th button[aria-pressed="true"]{background:var(--ink);color:var(--surface)}'+
    '.mp-lock{background:linear-gradient(160deg,#14486e,#06202f);border-radius:18px;padding:10px 12px 12px;color:#fff}.mp-clock{text-align:center;font-size:24px;font-weight:300;margin:0 0 8px}'+
    '.mp-pn{background:rgba(255,255,255,.92);color:#0d314c;border-radius:12px;padding:9px 11px}.mp-pn b{display:block;font-size:13px;margin:2px 0;overflow-wrap:anywhere}.mp-pn p{margin:0;font-size:12.5px;line-height:1.35;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}'+
    '.mp-app{display:flex;justify-content:space-between;font-size:10.5px;letter-spacing:.06em;text-transform:uppercase;color:#4a6378}.mp-tap{font-size:11px;color:#a9cbe2;margin-top:6px;text-align:center;min-height:1em}'+
    '.mp-phone{--surface:#fff;--surface-2:#f6fafd;--border:#d5e2ed;--ink:#0d314c;--ink-2:#456179;--link:#14486e;--acc:#0d314c;--acc-ink:#fff;color-scheme:light;height:560px;overflow:auto;border:8px solid #0b1b26;border-radius:28px;background:var(--surface);color:var(--ink);font-family:"IBM Plex Sans",-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}'+
    '.mp-phone.mp-dark{--surface:#0d2837;--surface-2:#123143;--border:#1f4a63;--ink:#e9f4fb;--ink-2:#a6c5d9;--link:#74bfeb;--acc:#74bfeb;--acc-ink:#06202f;color-scheme:dark}'+
    '.mp-none{padding:40px 22px;text-align:center;font-size:13px;color:var(--ink-2)}.mp-sheet{padding:6px 14px 8px;border-bottom:1px solid var(--border)}.mp-grab{width:36px;height:4px;border-radius:2px;background:var(--border);margin:0 auto 6px}.mp-st{font-size:13px;font-weight:700;text-align:center}'+
    '.mp-phone .mg{margin:0}.mp-phone .mg-hero{position:relative;overflow:hidden;isolation:isolate;padding:20px 16px 18px;color:#fff;background:radial-gradient(80% 120% at 100% 0%,color-mix(in srgb,var(--m1) 80%,#fff 20%),transparent 60%),linear-gradient(155deg,var(--m1),var(--m2) 50%,var(--m3))}'+
    '.mp-phone .mg-glow{position:absolute;right:-60px;bottom:-90px;width:240px;height:240px;border-radius:50%;z-index:-1;background:radial-gradient(circle,rgba(255,255,255,.22),transparent 65%)}'+
    '.mp-phone .mg-k{display:inline-flex;align-items:center;gap:6px;padding:4px 9px 4px 7px;border-radius:6px;background:rgba(0,0,0,.18);border:1px solid rgba(255,255,255,.35);font-size:11.5px;font-weight:700}.mp-phone .mg-k svg{width:14px;height:14px}'+
    '.mp-phone .mg-hero h2{font-family:"IBM Plex Sans Condensed","IBM Plex Sans",sans-serif;font-size:26px;line-height:1.05;margin:12px 0 0;color:#fff;overflow-wrap:anywhere}.mp-phone .mg-when{display:block;margin-top:6px;font-size:12.5px;font-weight:600;color:rgba(255,255,255,.85)}'+
    '.mp-phone .mg-banner{display:block;width:100%;max-height:180px;object-fit:cover;background:var(--surface-2)}.mp-phone .mg-body{padding:14px 16px 22px;font-size:14px;line-height:1.55;color:var(--ink);overflow-wrap:anywhere}'+
    '.mp-phone .mg-body>p{margin:0 0 12px}.mp-phone .mg-body a{color:var(--link);font-weight:600}.mp-phone .mg-h{font-family:"IBM Plex Sans Condensed","IBM Plex Sans",sans-serif;font-size:19px;line-height:1.15;margin:18px 0 6px;color:var(--ink)}.mp-phone .mg-body>.mg-h:first-child{margin-top:2px}'+
    '.mp-phone .mg-img{display:block;width:100%;border-radius:10px;margin:4px 0 14px;border:1px solid var(--border)}.mp-phone .mg-ph{display:grid;place-items:center;height:90px;border:1px dashed var(--border);border-radius:10px;margin:4px 0 14px;font-size:12px;color:var(--ink-2)}'+
    '.mp-phone .mg-list{margin:0 0 12px;padding-left:20px}.mp-phone .mg-list li{margin:3px 0}.mp-phone .mg-list li::marker{color:var(--m2)}'+
    '.mp-phone .mg-q{margin:6px 0 16px;padding:12px 14px;border-left:4px solid var(--m2);border-radius:0 10px 10px 0;background:color-mix(in srgb,var(--m2) 9%,var(--surface))}.mp-phone .mg-q p{margin:0;font-style:italic;font-size:15px}.mp-phone .mg-q cite{display:block;margin-top:5px;font-style:normal;font-size:12.5px;font-weight:700;color:var(--ink-2)}'+
    '.mp-phone .mg-hr{border:0;height:1px;background:var(--border);margin:16px 0}.mp-phone .mg-btn{display:flex;gap:6px;align-items:center;justify-content:center;width:100%;box-sizing:border-box;margin:4px 0 10px;padding:10px 12px;border-radius:8px;background:var(--acc);color:var(--acc-ink);font-weight:600;font-size:14px}.mp-phone .mg-btn svg{width:16px;height:16px}'+
    '@media(max-width:900px){.mp-col{position:static;width:100%}}';
  document.head.appendChild(st);
})();
