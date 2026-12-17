/* ================= MISMO Matters on the website, by itself (CN-615 from the Website, approved by Jonna Dec 17, 2026) =================
   The website's Newsletter Editions pop-up and the About MISMO "President's Vieaux Point" card read
   resources.mismo.org/media/matters/editions.json, and each edition's web version lives at media/matters/YYYY-MM/.
   Once an edition is marked Sent, MISMO Media writes data/feed-matters-web.json in its own project (marketing-hq):
     {updatedAt, editions:{"YYYY-MM":{month, label, sentOn, version, vieauxPoint:{title, summary}, html, at}}}
   html is the edition's web page (buildWebPage, the same newsletter that was sent). The "MISMO Matters on the website"
   workflow in GitMISMO/media (.github/matters-web.mjs) reads it every 15 minutes, writes matters/YYYY-MM/index.html and
   puts the edition, newest first, in matters/editions.json. Public content only. The Vieaux Point summary is one
   sentence drawn from Brian's article (written once per article; the article's opening line if that can't be done).
   An edition sent and then corrected in MISMO Media goes out again with the new version. The last three Sent editions
   are kept in the feed. Like the other feeds, it's written by whoever has MISMO Media open with saving rights. */
const MW_FILE="feed-matters-web", MW_KEEP=3, MW_FROM="2026-12";   /* November and earlier were put on the website by hand and stay as they are */
const MW={busy:false, last:"", err:"", savedAt:"", n:0, sum:{}};
/* Sent editions, newest first */
function mwSent(){ return vals("editions").filter(e=>e && /^\d{4}-\d{2}$/.test(e.month||"") && e.month>=MW_FROM && e.done && e.done.publish && !e.archived)
  .sort((a,b)=>String(b.month).localeCompare(String(a.month))).slice(0, MW_KEEP); }
function mwVieaux(ed){
  const s=edSections(ed).find(x=>x.on && x.k==="vieaux"); const d=s && s.doc;
  if(!d) return null;
  const title=String(d.headline||"").trim();
  const text=mdPlain(String(d.body||"")).replace(/\s+/g," ").trim()
    .replace(/^President[’']s Vieaux Point\s*/i,"").replace(/^By Brian Vieaux[^.]*?President of MISMO\s*/i,"").trim();
  return title ? {title, text} : null;
}
/* the article's opening sentence, when no summary can be written */
function mwFirst(text){ const m=String(text||"").match(/^(.{40,260}?[.!?])(\s|$)/); return (m?m[1]:String(text||"").slice(0,220)).trim(); }
async function mwSummary(month, v, prev){
  const sig=teHash(v.title+"|"+v.text);
  if(prev && prev.sig===sig && prev.summary) return prev;
  if(MW.sum[sig]) return MW.sum[sig];
  let summary="";
  try{
    const raw=await writer("Write ONE sentence (25 to 40 words) summing up this President's Vieaux Point article by Brian Vieaux, MISMO President, "+
      "for a card on MISMO's website. Third person (Brian Vieaux explains ...). Use only what the article says; never add or guess facts, names or numbers. "+
      "American spelling, plain text, no quotation marks around it. Return only the sentence.", "TITLE: "+v.title+"\n\n"+v.text.slice(0,6000));
    summary=String(raw||"").replace(/^["“]|["”]$/g,"").replace(/\s+/g," ").trim();
    if(summary.length<30 || summary.length>320) summary="";
  }catch(e){ summary=""; }
  const out={summary:summary||mwFirst(v.text), sig}; MW.sum[sig]=out; return out;
}
async function mwSync(){
  if(MW.busy || TOUR || STALE.on || !CANWRITE || !window.__hqFile || !LIVE || !LOADED.has("editions") || !LOADED.has("sections")) return;
  const eds=mwSent(); if(!eds.length) return;
  if(!eds.every(ed=>typeof cnReady!=="function" || cnReady(ed))) return;   /* the certification logos are in first */
  const pages={}; eds.forEach(ed=>{ pages[ed.month]=buildWebPage(ed); });
  const key=eds.map(ed=>ed.month+"|"+(pages[ed.month].match(/version (\w+)/)||[])[1]+"|"+((ed.dates||{}).publish||"")).join(";");
  if(key===MW.last) return;
  MW.busy=true;
  try{
    for(let i=0;i<5;i++){
      const got=await window.__hqFile.get(MW_FILE), cur=((got&&got.data)||{}).editions||{};
      const now=new Date().toISOString(), editions={};
      for(const ed of eds){
        const html=pages[ed.month], version=(html.match(/version (\w+)/)||[])[1]||"", c=cur[ed.month]||null, v=mwVieaux(ed);
        const sum=v ? await mwSummary(ed.month, v, c && c.vieauxPoint && {summary:c.vieauxPoint.summary, sig:c.vieauxSig}) : null;
        const e={month:ed.month, label:monthName(ed.month), sentOn:String((ed.dates||{}).publish||"").slice(0,10), version};
        if(v) e.vieauxPoint={title:v.title, summary:sum.summary};
        if(v) e.vieauxSig=sum.sig;
        e.html=html;
        const same=c && c.version===version && c.sentOn===e.sentOn && JSON.stringify(c.vieauxPoint||null)===JSON.stringify(e.vieauxPoint||null) && c.html===html;
        editions[ed.month]=Object.assign(e, {at: same ? c.at : now});
      }
      const changed=Object.keys(editions).some(m=>!cur[m] || cur[m].at!==editions[m].at) || Object.keys(cur).length!==Object.keys(editions).length;
      if(!changed){ MW.last=key; MW.n=eds.length; MW.err=""; break; }
      try{ await window.__hqFile.put(MW_FILE, {updatedAt:now, editions}, got&&got.sha); MW.last=key; MW.n=eds.length; MW.savedAt=now; MW.err=""; break; }
      catch(e){ if(!(e && e.status===409) || i===4) throw e; await new Promise(r=>setTimeout(r, 400*(i+1)+Math.random()*400)); }
    }
  }catch(e){ MW.err=(e&&e.message)||"couldn't save"; }
  finally{ MW.busy=false; }
}
setInterval(()=>{ if(document.visibilityState!=="hidden") mwSync(); }, 180000);
setTimeout(()=>{ mwSync(); }, 45000);
/* System Health */
function hhMattersWeb(){
  if(!LOADED.has("editions")) return null;
  const n=mwSent().length;
  if(MW.err) return hhRow("mwfeed","MISMO Matters on the Website","bad","Couldn't update what the website reads for the newsletter editions: "+MW.err+". It tries again every three minutes while MISMO Media is open.");
  if(!n) return hhRow("mwfeed","MISMO Matters on the Website","off","No edition marked Sent yet.");
  return hhRow("mwfeed","MISMO Matters on the Website","ok","The last "+n+" Sent edition"+(n===1?"":"s")+" shared with the website"+(MW.savedAt?" · last changed "+hhWhen(MW.savedAt):"")+". The website shows a new one within about 15 minutes of it being marked Sent.");
}
