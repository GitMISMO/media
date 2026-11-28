/* ================= Mailchimp numbers, read automatically (Nov 28, 2026) =================
   Jonna: "is there a mailchimp api thing like linkedin we can do?" The "Mailchimp reports" workflow in
   marketing-hq-data reads every sent campaign's report through Mailchimp's Marketing API every 6 hours (read only;
   nothing is ever sent) into data/mailchimp.json: "mailchimp/c-<campaign id>" per campaign and "mailchimp/_run".
   Here each campaign is matched to its Mailchimp record (by campaign id, or the same subject within a day) and its
   numbers are filled in; campaigns nobody logged are added, so nobody drops the export any more.
   Bots (Jonna, Nov 28, 2026: "i want the accurate numbers and the bot number separated so i can show that mailchimp
   isn't actually higher than informz because it counts bots"): Mailchimp's API counts bot opens and clicks (security
   scanners); its report screen leaves them out and the API has no way to. So the API's opens and clicks are kept in
   their own fields (opensAll, clicksAll, totalOpensAll, totalClicksAll, linksAll) and never written over the real ones
   (opens, clicks, totalOpens, totalClicks, links), which come from Mailchimp's report screen. Bots = all minus real.
   Sends, deliveries, bounces, unsubscribes and forwards aren't touched by bots and fill in by themselves. */
const MC_API={done:"", busy:false, timer:0, err:""};
function mcRun(){ return (S.mailchimp||{})._run || null; }
function mcLive(){ const r=mcRun(); return !!(r && r.ok && r.lastOk && (Date.now()-Date.parse(r.lastOk))<3*864e5); }
function mcApiCamps(){ return Object.values(S.mailchimp||{}).filter(d=>d && d.id && d.date && +d.sent); }
/* the month's Mailchimp numbers are in once a good read happened after the month ended */
function mcApiCovers(per){ const r=mcRun(); if(!r || !r.lastOk) return false; const [y,m]=per.split("-").map(Number); return r.lastOk.slice(0,10) > new Date(Date.UTC(y,m,0)).toISOString().slice(0,10); }
const mcNums=x=>({sent:+x.sent||0, delivered:+x.delivered||0, unsubs:+x.unsubs||0, bounces:+x.bounces||0, forwards:+x.forwards||0,
  opensAll:+x.opens||0, clicksAll:+x.clicks||0, totalOpensAll:+x.totalOpens||0, totalClicksAll:+x.totalClicks||0, linksAll:(x.links||[]).map(l=>[String(l[0]), +l[1]||0])});
/* a send has its real (bot-filtered) numbers once someone has brought them in from Mailchimp's report screen */
const mcHasReal=p=>p.opens!=null && p.opens!=="";
const mcSame=(rec, part)=>Object.keys(part).every(k=>JSON.stringify(rec[k]==null?"":rec[k])===JSON.stringify(part[k]==null?"":part[k]));
function mcFindPiece(x, taken){
  const ps=vals("pieces").filter(p=>p.channel==="mailchimp" && !p.archived && !taken.has(p.id));
  const exact=ps.find(p=>p.mcId===x.id); if(exact) return exact;
  const subj=String(x.subject||"").trim().toLowerCase(), resend=!!x.resend;
  return ps.find(p=>!p.mcId && String(p.title||"").trim().toLowerCase()===subj && !!(p.resend||/^resend:/i.test(p.mcName||""))===resend && p.date && Math.abs((Date.parse(p.date)-Date.parse(x.date))/864e5)<=1) || null;
}
function mcSoon(){ clearTimeout(MC_API.timer); MC_API.timer=setTimeout(mcApiSync, 3500); }
async function mcApiSync(){
  const r=mcRun();
  if(MC_API.busy || (typeof STALE!=="undefined" && STALE.on) || !CANWRITE || !r || !r.ok || !LOADED.has("mailchimp") || !LOADED.has("pieces") || !LOADED.has("unsubs") || !LOADED.has("signups")) return 0;
  if(MC_API.done===r.at) return 0;
  MC_API.busy=true; let n=0;
  try{
    const taken=new Set();
    for(const x of mcApiCamps().sort((a,b)=>String(b.at).localeCompare(String(a.at)))){
      const nums=mcNums(x), p=mcFindPiece(x, taken);
      if(p){ taken.add(p.id); const part=Object.assign({mcId:x.id}, nums, p.mcName?{}:{mcName:x.name}, p.status==="done"?{}:{status:"done"});
        if(!mcSame(p, part)){ await patch("pieces", p.id, part); n++; } continue; }
      const nid="mc-"+x.id; if(S.pieces[nid]) continue;
      await put("pieces", nid, Object.assign({channel:"mailchimp", title:x.subject||x.name||"Mailchimp campaign", mcName:x.name||"", mcId:x.id, date:x.date, sentAt:x.date,
        status:"done", kind:"Email", owner:"", segment:"", resend:!!x.resend, mcFrom:"Mailchimp (read automatically)"}, nums)); n++;
    }
    n+=await mcUnsubSync();
    MC_API.done=r.at; MC_API.err="";
  }catch(e){ MC_API.err=(e&&e.message)||"couldn't save"; }
  finally{ MC_API.busy=false; }
  return n;
}
/* Mailchimp's unsubscribes into MISMO's one unsubscribe list (Jonna, Nov 28, 2026: "what about unsubscribes for
   mailchimp do we not get those?" ... "yes"). Everyone Mailchimp has as unsubscribed is filed like an unsubscribe-page
   entry (id u-<sha1 of the email>, source Mailchimp), so they come off the subscriber list here and show under Copy for
   Higher Logic until they're opted out in Informz. Skipped: anyone already on the list, and anyone who signed up again
   on MISMO's own form after Mailchimp's date. Nothing changes in Mailchimp or Aptify. */
function mcApiUnsubs(){ const out=[]; Object.values(S.mailchimp||{}).filter(d=>d && Array.isArray(d.people)).forEach(d=>d.people.forEach(p=>out.push({e:String(p[0]||"").trim().toLowerCase(), at:String(p[1]||""), why:String(p[2]||""), list:d.list||""}))); return out; }
const mcWhy=w=>(!w || /^n\/a\b/i.test(w)) ? [] : [w];
async function mcUnsubSync(){
  if(!LOADED.has("unsubs") || !LOADED.has("signups")) return 0;
  const U=unsubMap(), back={}; vals("signups").forEach(x=>{ const e=(x.e||"").toLowerCase(); if(String(x.at||"")>String(back[e]||"")) back[e]=x.at; });
  const seen=new Set(); let n=0;
  for(const x of mcApiUnsubs()){
    if(!/^[^\s@]{1,64}@[^\s@]+\.[a-z]{2,}$/.test(x.e) || seen.has(x.e)) continue; seen.add(x.e);
    if(U[x.e]) continue;
    const at=(()=>{ const d=new Date(x.at); return isNaN(d)||d>new Date() ? new Date().toISOString() : d.toISOString(); })();
    if(back[x.e] && String(back[x.e])>at) continue;
    const id="u-"+Array.from(new Uint8Array(await crypto.subtle.digest("SHA-1",new TextEncoder().encode(x.e)))).map(b=>b.toString(16).padStart(2,"0")).join("").slice(0,12);
    if(S.unsubs[id]) continue;
    const ok=await put("unsubs",id,{e:x.e, at, firstAt:at, times:1, reasons:mcWhy(x.why), note:"", source:"Mailchimp", hl:"pending"}); if(ok===false) break; n++;
  }
  return n;
}
/* System Health */
function hhMailchimp(){
  const r=mcRun();
  if(!r) return LOADED.has("mailchimp") ? hhRow("mcapi","Mailchimp Reports","off","Not connected yet. Once a Mailchimp API key is saved as the MAILCHIMP_API_KEY secret on marketing-hq-data, every campaign's numbers come in by themselves a few times a day.") : null;
  if(r.waiting) return hhRow("mcapi","Mailchimp Reports","off",(r.error||"Not connected yet.")+" Until then, drop the Mailchimp campaigns export on Results.");
  if(!r.ok) return hhRow("mcapi","Mailchimp Reports","bad","The read failed "+hhWhen(r.at)+": "+(r.error||"no reason given")+". "+(r.lastOk?"Last good read "+hhWhen(r.lastOk)+".":"No good read yet.")+" The export can still be dropped on Results.");
  if((Date.now()-Date.parse(r.at))/36e5>20) return hhRow("mcapi","Mailchimp Reports","warn","Last read "+hhWhen(r.at)+", more than 20 hours ago (it's set for every 6 hours, and GitHub often runs it less often). The \"Mailchimp reports\" workflow in marketing-hq-data may be paused.");
  return hhRow("mcapi","Mailchimp Reports","ok","Read "+hhWhen(r.at)+": "+rsN(r.campaigns)+" campaigns from the last 120 days"+(r.unsubs!=null?" and "+rsN(r.unsubs)+" unsubscribes":"")+"."+(r.unsubsError?" The unsubscribes couldn't be read: "+r.unsubsError+".":"")+(MC_API.err?" Matching them here hit a problem: "+MC_API.err:""));
}
/* the Mailchimp sends still missing their real (bot-filtered) opens and clicks, newest first */
function mcNeedsReal(per){ return vals("pieces").filter(p=>p.channel==="mailchimp" && !p.archived && +p.sent && p.mcId && !mcHasReal(p) && (!per || String(p.date||"").slice(0,7)===per)).sort((a,b)=>String(b.date).localeCompare(String(a.date))); }
