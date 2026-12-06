/* ================= Results: the website =================
   Added Nov 20, 2026 (website note). www.mismo.org sends cookie-free visit counts to Cloudflare Web Analytics
   (site admins aren't counted); the "Web traffic" workflow in marketing-hq-data pulls them every 3 hours, with today so far (Nov 21, 2026), into
   data/webtraffic.json: one record per day ("webtraffic/<YYYY-MM-DD>": visits, views, pages, refs, countries,
   devices, each list as [name, page views, visits]) and "webtraffic/_run" for the last pull. Counting started
   Nov 20, 2026; Higher Logic's Site Traffic report stays the source for anything before that.
   Beside it: the "Not helpful" comments on Mimi and Ask MISMO answers (data/aifeedback.json) and the website
   problem reports (data/websiteproblems.json), both filed only by the sign-up workflow. */
const WT = {days:30};
const WT_START = "2026-11-20", WT_TOKEN_EXPIRES = "2027-11-20";
/* today's record holds the numbers so far (partial: true) until the day is over */
/* when the website numbers were last brought in (Jonna, Nov 23, 2026: "a time stamp of last time updated"): the last good
   pull from Cloudflare, e.g. "Nov 23, 2:49 AM ET" */
function wtStamp(iso){ const d=new Date(iso||""); if(isNaN(d)) return ""; return d.toLocaleString("en-US",{timeZone:"America/New_York",month:"short",day:"numeric",hour:"numeric",minute:"2-digit"})+" ET"; }
function wtUpdated(){ const r=wtRun(); return r ? wtStamp(r.lastOk||(r.ok?r.at:"")) : ""; }
function wtTime(iso){ const d=new Date(iso||""); return isNaN(d)?"":d.toLocaleTimeString("en-US",{timeZone:"America/New_York",hour:"numeric",minute:"2-digit"})+" ET"; }
function wtRun(){ return (S.webtraffic||{})._run || null; }
function wtDays(){ return Object.values(S.webtraffic||{}).filter(d=>d && /^\d{4}-\d\d-\d\d$/.test(d.date||"")).sort((a,b)=>a.date.localeCompare(b.date)); }
/* Bot Traffic (CN-084, approved by Jonna Nov 28, 2026). Some days on Cloudflare are mostly an automated crawler, not people:
   about 98% US, 99% desktop, 97% no referrer, 1.0 pages per visit, pages hit evenly. The website stopped loading its beacon
   for browsers that say they are automated from Nov 28, 2026, but days already counted can't be cleaned in Cloudflare.
   So: the raw counts stay (bars, tooltips, totals), each bot day is marked Bot Traffic, and bot days are left out of
   the averages, the busiest day and the top pages, sources, devices and countries. WT_BOT_DAYS are the days Jonna
   approved; any other day with the same signature is flagged the same way by wtBotSig. */
const WT_BOT_DAYS = {"2026-11-20":1, "2026-11-21":1, "2026-11-27":1, "2026-11-28":1};
const WT_BOT_FLOOR = 1650; /* normal days run about 550 to 1,100 visits; "well above" is at least 1.5 times the top of that */
function wtShare(list, test, total){ let n=0; (list||[]).forEach(r=>{ if(test(String(r[0]||"").toLowerCase())) n+=(+r[2]||0); }); return total>0 ? n/total : 0; }
/* the same signature as CN-084: US 95%+, desktop 95%+, direct 95%+, 1.1 pages per visit or less, and well above the usual range */
function wtBotSig(d, high){
  const v=+d.visits||0, pv=+d.views||0; if(!v || !d.countries || !d.devices || !d.refs) return false;
  return wtShare(d.countries, k=>k==="us"||k==="united states", v)>=0.95 && wtShare(d.devices, k=>k==="desktop", v)>=0.95 &&
    wtShare(d.refs, k=>k==="", v)>=0.95 && pv/v<=1.1 && v>=high;
}
/* "well above the usual range": twice the median of the whole days that aren't bot days, and never under WT_BOT_FLOOR */
function wtBotHigh(all){
  const v=(all||wtDays()).filter(d=>!d.partial && !WT_BOT_DAYS[d.date]).map(d=>+d.visits||0).sort((a,b)=>a-b);
  const med=v.length ? (v.length%2 ? v[(v.length-1)/2] : (v[v.length/2-1]+v[v.length/2])/2) : 0;
  return Math.max(WT_BOT_FLOOR, 2*med);
}
/* "" for a day of people; "marked" for a day Jonna approved as bot traffic; "signature" for a day flagged by the signature */
function wtBot(d, high){ if(!d) return ""; if(WT_BOT_DAYS[d.date]) return "marked"; return wtBotSig(d, high==null?wtBotHigh():high) ? "signature" : ""; }
function wtBotTip(d, why){ return "Bot Traffic: mostly an automated crawler, not people"+(why==="marked"?" (CN-084)":" (same signature as CN-084: US and desktop 95%+, no referrer 95%+, about 1 page per visit, well above the usual range)")+". The raw count is kept; it's left out of averages."; }
/* split some days into people's days and bot days */
function wtSplit(days){ const high=wtBotHigh(); const bot=[], real=[]; days.forEach(d=>{ const w=wtBot(d,high); (w?bot:real).push(w?Object.assign({}, d, {_bot:w}):d); }); return {bot, real, high, isBot:d=>!!wtBot(d,high)}; }
function wtList(dates){ const a=dates.map(d=>fS(d)); return a.length<=1 ? a.join("") : a.slice(0,-1).join(", ")+" and "+a[a.length-1]; }
/* add up [name, views, visits] lists over some days */
function wtSum(days, key){
  const m={}; days.forEach(d=>(d[key]||[]).forEach(r=>{ const k=String(r[0]||""); const x=m[k]||(m[k]={k, views:0, visits:0}); x.views+=+r[1]||0; x.visits+=+r[2]||0; }));
  return Object.values(m).sort((a,b)=>b.views-a.views);
}
function wtRefName(h){ h=String(h||"").toLowerCase(); if(!h) return "Direct or not shared";
  if(/(^|\.)mismo\.org$/.test(h)) return "Another mismo.org page ("+h+")";
  if(/google\./.test(h)) return "Google"; if(/bing\.com$/.test(h)) return "Bing"; if(/linkedin\.com$|lnkd\.in$/.test(h)) return "LinkedIn";
  if(/duckduckgo/.test(h)) return "DuckDuckGo"; if(/yahoo\./.test(h)) return "Yahoo"; if(/chatgpt\.com$|openai\.com$/.test(h)) return "ChatGPT"; if(/perplexity/.test(h)) return "Perplexity";
  if(/mba\.org$/.test(h)) return "MBA ("+h+")"; if(/higherlogic|informz/.test(h)) return "MISMO Matters email ("+h+")";
  return h.replace(/^www\./,""); }
function wtDevice(d){ d=String(d||"").toLowerCase(); return d==="desktop"?"Desktop":d==="mobile"?"Phone":d==="tablet"?"Tablet":d?d.charAt(0).toUpperCase()+d.slice(1):"Not known"; }
/* visits as bars and page views as a line, one shared count axis */
function wtChart(days, o){
  o=o||{}; const U=o.unit||"visits", Uc=U.charAt(0).toUpperCase()+U.slice(1);
  if(!days.length) return '';
  const W=760, H=210, L=48, R=12, Tp=14, B=28, n=days.length;
  const isBot=o.bot||(()=>""), out=d=>!!o.hideBot && !!isBot(d);
  const top=Math.max(10, ...days.filter(d=>!out(d)).map(d=>Math.max(+d.views||0,+d.visits||0)));
  const step=Math.pow(10, Math.floor(Math.log10(top))), nice=Math.ceil(top/step)*step;
  const bw=(W-L-R)/n, X=i=>L+i*bw+bw/2, Y=v=>Tp+(1-v/nice)*(H-Tp-B);
  let g=''; for(let k=0;k<=4;k++){ const v=nice*k/4; g+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+Y(v)+'" y2="'+Y(v)+'" class="rs-grid"/><text x="'+(L-8)+'" y="'+(Y(v)+4)+'" class="rs-ax" text-anchor="end">'+rsN(Math.round(v))+'</text>'; }
  const every=Math.max(1, Math.ceil(n/8));
  days.forEach((d,i)=>{ if(i%every===0 || i===n-1){ const dt=P(d.date); g+='<text x="'+X(i)+'" y="'+(H-8)+'" class="rs-ax" text-anchor="middle">'+MON[dt.getMonth()]+' '+dt.getDate()+'</text>'; } });
  const bars=days.map((d,i)=>{ const v=+d.visits||0, w=Math.max(2,Math.min(26,bw*0.62)), b=isBot(d);
    if(out(d)) return '<rect class="wt-out" x="'+(X(i)-w/2)+'" y="'+(Y(0)-3)+'" width="'+w+'" height="3" data-tip="'+esc(fS(d.date)+"\nBot Traffic day, left out ("+rsN(v)+" "+U+" counted)")+'"/><text class="rs-ax wt-botlbl" x="'+X(i)+'" y="'+(Y(0)-7)+'" text-anchor="middle">Bot</text>';
    return '<rect class="wt-bar'+(d.partial?' wt-part':'')+(b?' wt-bot':'')+'" x="'+(X(i)-w/2)+'" y="'+Y(v)+'" width="'+w+'" height="'+Math.max(0,Y(0)-Y(v))+'" rx="2" data-tip="'+esc(fS(d.date)+(d.partial?" so far (as of "+wtTime(d.pulledAt)+")":"")+"\n"+rsN(v)+" "+U+" · "+rsN(d.views)+" page views"+(b?"\n"+wtBotTip(d,b):""))+'"/>'+
    (b?'<text class="rs-ax wt-botlbl" x="'+X(i)+'" y="'+Math.max(Tp+9,Y(v)-4)+'" text-anchor="middle">Bot</text>':''); }).join("");
  const anyBot=days.some(d=>isBot(d));
  const line=n>1?'<polyline class="wt-line" points="'+days.map((d,i)=>out(d)?null:X(i)+","+Y(+d.views||0)).filter(Boolean).join(" ")+'"/>':'';
  const dots=days.map((d,i)=>out(d)?'':'<circle class="wt-dot" cx="'+X(i)+'" cy="'+Y(+d.views||0)+'" r="'+(n>60?2:3.5)+'" data-tip="'+esc(fS(d.date)+"\n"+rsN(d.views)+" page views · "+rsN(d.visits)+" "+U)+'"/>').join("");
  /* a dashed line where something changed (the new site going live) */
  const mi=o.mark?days.findIndex(d=>d.date===o.mark.date):-1;
  const mark=mi>=0?'<line class="wt-mark" x1="'+(X(mi)-bw/2)+'" x2="'+(X(mi)-bw/2)+'" y1="'+Tp+'" y2="'+(H-B)+'" stroke="currentColor" stroke-dasharray="4 4" opacity=".55"/><text x="'+(X(mi)-bw/2+6)+'" y="'+(Tp+12)+'" class="rs-ax">'+esc(o.mark.label)+'</text>':'';
  return '<div class="rs-chart"><div class="rs-legend"><span><i class="rs-k wt-kb"></i>'+Uc+'</span><span><i class="rs-k wt-kl"></i>Page views</span>'+(anyBot?'<span><i class="rs-k wt-kbot"></i>'+(o.hideBot?'Bot Traffic, left out':'Bot Traffic')+'</span>':'')+'</div>'+
    '<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+esc(o.aria||"Visits and page views on www.mismo.org each day")+'">'+g+mark+bars+line+dots+'</svg></div>';
}
/* Before Cloudflare: Higher Logic's own count (Jonna, Nov 23, 2026: "why are the website stats from the 20th?").
   Cloudflare only counts from Nov 20, 2026. Higher Logic's Microsite Traffic report (Admin › Reports › Site Traffic and Ads)
   keeps the last 31 days, so the days before Nov 20 were copied once by Claude into settings/webtraffic-hl:
   {source, copiedAt, from, to, launch, days:{"YYYY-MM-DD":{viewsIn, viewsOut, visIn, visOut}}, pages:[[name, views]], refs:[[host, views]]}.
   Higher Logic counts every page load, signed-in staff and robots included, so its numbers run several times Cloudflare's
   and the two are shown apart, never added together. */
function wtHL(){ const h=(S.settings||{})["webtraffic-hl"]; return h && h.days ? h : null; }
function wtHLDays(h){ return Object.keys(h.days).sort().map(d=>{ const x=h.days[d]||{}; return {date:d, views:(+x.viewsIn||0)+(+x.viewsOut||0), visits:(+x.visIn||0)+(+x.visOut||0), viewsIn:+x.viewsIn||0, visIn:+x.visIn||0}; }); }
function rsWebsiteHL(){
  const h=wtHL(); if(!h) return "";
  /* only the days in the Results period */
  const days=wtHLDays(h).filter(d=>typeof rsIn!=="function" || rsIn(d.date)); if(!days.length) return "";
  const live=days.filter(d=>!h.launch || d.date>=h.launch), before=days.filter(d=>h.launch && d.date<h.launch);
  const sum=(L,k)=>L.reduce((n,d)=>n+(+d[k]||0),0);
  const kp=[];
  if(live.length) kp.push({v:rsN(sum(live,"visits")),k:"Visitors",s:fS(live[0].date)+" to "+fS(live[live.length-1].date)},{v:rsN(sum(live,"views")),k:"Page Views",s:"since the new site went live"},
    {v:rsN(Math.round(sum(live,"visits")/live.length)),k:"Visitors a Day",s:"on average, "+live.length+" day"+(live.length===1?"":"s")},
    {v:pct(sum(live,"viewsIn")/Math.max(1,sum(live,"views"))),k:"Signed In",s:"share of page views"});
  if(before.length) kp.push({v:rsN(Math.round(sum(before,"visits")/before.length)),k:"Visitors a Day Before",s:fS(before[0].date)+" to "+fS(before[before.length-1].date)});
  const pages=(h.pages||[]).slice().sort((x,y)=>(+y[1]||0)-(+x[1]||0)).slice(0,10).map(r=>({l:String(r[0]),v:+r[1]||0,c:"--c1",tip:r[0]+"\n"+rsN(r[1])+" page views"}));
  const refs=(h.refs||[]).filter(r=>!/^not specified$/i.test(r[0])).sort((x,y)=>(+y[1]||0)-(+x[1]||0)).slice(0,9).map(r=>({l:wtRefName(r[0]),v:+r[1]||0,c:"--c4",tip:wtRefName(r[0])+" · "+rsN(r[1])+" page views"}));
  return '<div class="rs-box"><h3>Before Nov 20: Higher Logic\'s Count</h3>'+rsKpis(kp)+
    wtChart(days,{unit:"visitors", mark:h.launch?{date:h.launch,label:"New site live"}:null, aria:"Visitors and page views on the new www.mismo.org each day, counted by Higher Logic"})+
    '<p class="rs-note">From Higher Logic\'s Microsite Traffic report, copied '+esc(fS(String(h.copiedAt||"").slice(0,10)))+'. Higher Logic counts every page load, signed-in staff and robots included, so its numbers run several times Cloudflare\'s: read them on their own, not against the days above. '+
    (h.launch?'The new site went live '+esc(fS(h.launch))+'; before that, www.mismo.org was the old site and these are visits to the new one while it was being built. ':'')+'Higher Logic keeps only 31 days, and the old site\'s numbers aren\'t kept anywhere MISMO Media can reach.</p>'+
    ((pages.length||refs.length)?'<div class="rs-g2"><div class="rs-box"><h3>Top Pages, '+esc(fS(h.from))+' to '+esc(fS(h.windowTo||h.to))+'</h3>'+hbars(pages,v=>rsN(v)+" views")+'</div><div class="rs-box"><h3>Where Visitors Came From</h3>'+hbars(refs,v=>rsN(v)+" views")+'</div></div>':'')+
  '</div>';
}
function rsWebsite(){
  const all=wtDays(), run=wtRun();
  let btn='';
  const head=()=>'<div class="ch"><h2>Website · www.mismo.org</h2>'+btn+'<span class="note">'+(wtUpdated()?'<b>Updated '+esc(wtUpdated())+'</b> · ':'')+'counted by Cloudflare Web Analytics since Nov 20, 2026 · no cookies · site admins not counted · refreshed a few times a day</span></div>';
  if(!all.length) return '<div class="card rs-sec" id="rs-web">'+head()+'<div class="empty">'+'No website numbers yet. They arrive every few hours, with today so far; numbers start with Nov 20, 2026.'+
    (wtHL()?'':' For traffic before Nov 20, use Higher Logic\'s Site Traffic report.')+'</div>'+rsWebsiteHL()+'</div>';
  /* the days in the Results period */
  const days=all.filter(d=>typeof rsIn!=="function" || rsIn(d.date));
  if(!days.length) return '<div class="card rs-sec" id="rs-web">'+head()+'<div class="empty">No website counts '+esc(rsPerIn())+'. Cloudflare\'s count starts Nov 20, 2026.</div>'+rsWebsiteHL()+'</div>';
  /* Bot Traffic (CN-084): raw counts stay in the totals; averages, the busiest day and the lists use people's days only */
  const sp=wtSplit(days), people=sp.real.length?sp.real:days, withLists=people.filter(d=>d.pages);
  const sumV=(L,k)=>L.reduce((n,d)=>n+(+d[k]||0),0);
  /* Show Without Bot Traffic (Jonna, Nov 28, 2026): bot days come out of everything on the card, totals and chart too */
  if(sp.bot.length) btn=rsBotBtn();
  const hide=!RSB.withBots && sp.bot.length>0, base=hide?sp.real:days;
  if(hide && !sp.real.length) return '<div class="card rs-sec" id="rs-web">'+head()+'<div class="empty">Every day '+esc(rsPerIn())+' is a Bot Traffic day, so there\'s nothing to show without it. Show With Bot Traffic puts the raw counts back.</div>'+rsWebsiteHL()+'</div>';
  const visits=sumV(base,"visits"), views=sumV(base,"views"), last=base[base.length-1], botV=sumV(sp.bot,"visits"), botPV=sumV(sp.bot,"views");
  const pv=sumV(people,"visits"), pp=sumV(people,"views");
  const full=sp.real.filter(d=>!d.partial), bestOf=full.length?full:people, best=bestOf.reduce((b,d)=>(+d.visits||0)>(+b.visits||0)?d:b, bestOf[0]);
  const lastBot=sp.isBot(last);
  const pages=wtSum(withLists,"pages").slice(0,10).map(x=>({l:x.k||"/",v:x.views,c:"--c1",tip:(x.k||"/")+"\n"+rsN(x.views)+" page views · "+rsN(x.visits)+" visits"}));
  const refsM={}; wtSum(withLists,"refs").forEach(x=>{ const k=wtRefName(x.k); const r=refsM[k]||(refsM[k]={l:k,v:0}); r.v+=x.visits||x.views; });
  const refs=Object.values(refsM).sort((a,b)=>b.v-a.v).slice(0,9).map(r=>Object.assign(r,{c:"--c4",tip:r.l+" · "+rsN(r.v)+" visits"}));
  const countries=wtSum(withLists,"countries").slice(0,8).map(x=>({l:x.k||"Not known",v:x.visits||x.views,c:"--c3",tip:(x.k||"Not known")+" · "+rsN(x.visits||x.views)+" visits"}));
  const dev=wtSum(base,"devices"), devT=dev.reduce((n,x)=>n+(x.visits||x.views),0)||1, devC=["--c1","--c2","--c3","--c4","--c5"];
  const devices=dev.length?'<div class="rs-stack">'+dev.map((x,i)=>'<i style="flex:'+(x.visits||x.views)+' 1 0;background:var('+devC[i%5]+')" data-tip="'+esc(wtDevice(x.k)+": "+rsN(x.visits||x.views)+" visits ("+pct((x.visits||x.views)/devT)+")")+'"></i>').join("")+'</div>'+
    '<div class="rs-legend col">'+dev.map((x,i)=>'<span><i class="rs-k" style="background:var('+devC[i%5]+')"></i>'+esc(wtDevice(x.k))+'<b>'+pct((x.visits||x.views)/devT)+'</b></span>').join("")+'</div>':'<div class="empty sm">No device counts yet.</div>';
  const span=typeof rsPerText==="function"?rsPerText():'since Nov 20';
  return '<div class="card rs-sec" id="rs-web">'+head()+
    rsKpis([hide?{v:rsN(visits),k:"Visits",s:"people only · "+rsN(botV)+" on bot days left out",tip:"Without the "+rsN(botV)+" visits on Bot Traffic days ("+wtList(sp.bot.map(d=>d.date))+"). With them: "+rsN(visits+botV)+"."}:{v:rsN(visits),k:"Visits",s:botV?rsN(visits-botV)+" without bot days · "+rsN(botV)+" on bot days":span,tip:botV?"Includes "+rsN(botV)+" visits on Bot Traffic days ("+wtList(sp.bot.map(d=>d.date))+"), mostly an automated crawler. Without them: "+rsN(visits-botV)+".":""},
      {v:rsN(views),k:"Page Views",s:span+(botPV?" · "+rsN(botPV)+" on bot days"+(hide?" left out":""):"")},
      {v:pv?(pp/pv).toFixed(1):"—",k:"Pages per Visit",s:"page views ÷ visits"+(sp.bot.length&&sp.real.length?", bot days left out":"")},
      {v:full.length?rsN(Math.round(sumV(full,"visits")/full.length)):"—",k:"Visits a Day",s:full.length?"on average, whole days"+(sp.bot.length?", bot days left out":""):"after the first whole day"},
      last.partial?{v:rsN(last.visits),k:"Today So Far",s:"as of "+wtTime(last.pulledAt)+" · "+rsN(last.views)+" views"+(lastBot?" · Bot Traffic":"")}:{v:rsN(last.visits),k:"Latest Day",s:fS(last.date)+" · "+rsN(last.views)+" views"+(lastBot?" · Bot Traffic":"")},
      {v:rsN(best.visits),k:"Busiest Day",s:fS(best.date)+(sp.bot.length&&sp.real.length?", bot days left out":"")}])+
    '<div class="rs-box"><h3>Visits and Page Views Each Day</h3>'+wtChart(days,{bot:sp.isBot, hideBot:hide})+
    (hide?'<p class="rs-note wt-botnote"><b>Without bot traffic:</b> '+esc(wtList(sp.bot.map(d=>d.date)))+(sp.bot.length===1?' is':' are')+' left out of everything on this card: the totals, the chart, the averages and the lists. <b>Show With Bot Traffic</b> puts the raw counts back.</p>':'')+
    (sp.bot.length&&!hide?'<p class="rs-note wt-botnote"><b>Bot Traffic:</b> '+esc(wtList(sp.bot.map(d=>d.date)))+(sp.bot.length===1?' is':' are')+' mostly an automated crawler, not people (about 98% US, 99% desktop, no referrer, 1 page per visit). The bars and totals keep the raw counts; the averages, busiest day, pages per visit and the lists below leave '+(sp.bot.length===1?'it':'them')+' out'+(sp.real.length?'':' (every day picked is a bot day, so the lists show them)')+'. It isn\'t a MISMO system, and since Nov 28, 2026 the website no longer counts browsers that say they are automated.</p>':'')+
    '<p class="rs-note">Days run midnight to midnight Eastern time.'+(last.partial?' The lighter bar is today so far: Cloudflare\'s count as of '+esc(wtTime(last.pulledAt))+', refreshed every 3 hours.':'')+(wtHL()?' Days before Nov 20 are further down, from Higher Logic.':' For anything before Nov 20, 2026, use Higher Logic\'s Site Traffic report.')+'</p></div>'+
    '<div class="rs-g2"><div class="rs-box"><h3>Top Pages</h3>'+(pages.length?hbars(pages,v=>rsN(v)+" views"):'<div class="empty sm">No pages counted for these days.</div>')+'</div>'+
      '<div class="rs-box"><h3>Where Visitors Come From</h3>'+(refs.length?hbars(refs,v=>rsN(v)+" visits"):'<div class="empty sm">No referrers counted for these days.</div>')+'<p class="rs-note">"Direct or not shared" is people who typed the address, used a bookmark, or came from an app or email that doesn\'t say where they came from.</p></div></div>'+
    '<div class="rs-g2"><div class="rs-box"><h3>Devices</h3>'+devices+'</div>'+
      '<div class="rs-box"><h3>Countries</h3>'+(countries.length?hbars(countries,v=>rsN(v)+" visits"):'<div class="empty sm">No countries counted for these days.</div>')+'</div></div>'+
    rsWebsiteHL()+
  '</div>';
}
/* what people on the website told MISMO: "Not helpful" comments on AI answers, and problem reports */
/* full: everything (the right-hand panel on Results); otherwise the newest 6 */
function rsVoices(full){
  const lim=full?300:6, inP=x=>!full || typeof rsIn!=="function" || rsIn(x.at);
  const since=new Date(Date.now()-30*864e5).toISOString();
  const fb=vals("aifeedback").filter(x=>x.at && x.comment && inP(x)).sort((a,b)=>String(b.at).localeCompare(String(a.at)));
  const pr=vals("websiteproblems").filter(x=>x.at && x.message && inP(x)).sort((a,b)=>String(b.at).localeCompare(String(a.at)));
  const drop=(S.websiteproblems||{})._dropped||null;
  const pg=u=>{ u=String(u||""); const s=u.replace(/^https?:\/\/(www\.)?/,"").replace(/[?#].*$/,""); return /^https:\/\//.test(u)?'<a href="'+esc(u)+'" target="_blank" rel="noopener">'+esc(s||u)+'</a>':esc(s); };
  const who=x=>x.e?esc(x.n||x.e)+' · <a href="mailto:'+esc(x.e)+'">'+esc(x.e)+'</a>':'anonymous'+(x.reply?' · left <a href="mailto:'+esc(x.reply)+'">'+esc(x.reply)+'</a>':'');
  /* the answer they got (Jonna, Dec 6, 2026: "what the result was they received"). The website's feedback box has been
     saving its own words after the answer ("What was wrong or missing … Skip Send"), so those are left off here. */
  const ans=x=>{ let a=String(x.answer||"").replace(/\s*What was wrong or missing[\s\S]*$/i,"").replace(/\s*(Skip\s*)?Send\s*$/i,"").trim(); return a.length>700 ? a.slice(0,700).replace(/\s+\S*$/,"")+"…" : a; };
  const fbRows=fb.slice(0,lim).map(x=>'<li class="vo-i"><div class="vo-h"><span class="rs-tag">'+esc(x.assistant||"AI")+'</span><span>'+esc(fS(x.at.slice(0,10)))+'</span></div><div class="vo-q">“'+esc(x.comment)+'”</div><div class="vo-m">Asked: '+esc(String(x.question||"").slice(0,180))+'</div>'+(ans(x)?'<div class="vo-a"><b>'+esc(x.assistant||"The AI")+' Answered</b>'+esc(ans(x))+'</div>':'')+'<div class="vo-m">'+(x.page?pg(x.page)+' · ':'')+who(x)+'</div></li>').join("");
  const prRows=pr.slice(0,lim).map(x=>'<li class="vo-i"><div class="vo-h"><span class="rs-tag">'+(x.via==="mimi"?"From Mimi":"Page Link")+'</span><span>'+esc(fS(x.at.slice(0,10)))+'</span></div><div class="vo-q">“'+esc(String(x.message).slice(0,400))+'”</div><div class="vo-m">'+(x.page?pg(x.page)+' · ':'')+who(x)+(x.signedIn?' · signed in':'')+'</div></li>').join("");
  const n30=a=>a.filter(x=>x.at>=since).length;
  return '<div class="grid2 rs-row" id="rs-voices"><div class="card"><div class="ch"><h2>AI Answer Feedback</h2><span class="cnt">'+fb.length+'</span><span class="note">"Not helpful" on Mimi and Ask MISMO · '+(full?esc(rsPerIn()):n30(fb)+' in the last 30 days')+'</span></div>'+
      (fbRows?'<ul class="vo-list">'+fbRows+'</ul>':full&&vals("aifeedback").some(x=>x.at&&x.comment)?'<div class="empty">No comments '+esc(rsPerIn())+'.</div>':'<div class="empty">No comments yet. They arrive when someone marks a Mimi or Ask MISMO answer "Not helpful" and says why.</div>')+
      (fb.length>lim?'<p class="rs-note pad">The newest '+lim+' of '+fb.length+'. Vanessa gets each day\'s in the morning email, with Jonna copied.</p>':'')+'</div>'+
    '<div class="card"><div class="ch"><h2>Website Problems</h2><span class="cnt">'+pr.length+'</span><span class="note">reported from a page or through Mimi · '+(full?esc(rsPerIn()):n30(pr)+' in the last 30 days')+'</span></div>'+
      (prRows?'<ul class="vo-list">'+prRows+'</ul>':full&&vals("websiteproblems").some(x=>x.at&&x.message)?'<div class="empty">No problem reports '+esc(rsPerIn())+'.</div>':'<div class="empty">No problem reports yet. They arrive from the website\'s report-a-problem form and from Mimi.</div>')+
      (drop&&drop.total?'<p class="rs-note pad">'+rsN(drop.total)+' spam or repeat report'+(drop.total===1?' was':'s were')+' dropped and never kept'+(drop.byReason?' ('+Object.entries(drop.byReason).map(([k,v])=>esc(k)+' '+v).join(', ')+')':'')+'.</p>':'')+'</div></div>';
}
function wtWire(el){ const s=$("#wt-days",el); if(s) s.onchange=()=>{ WT.days=+s.value; renderResults(); }; }
/* System Health: the nightly pull and the token's end date */
function hhWebTraffic(){
  const r=wtRun();
  if(!r) return LOADED.has("webtraffic")? hhRow("cfwa","Cloudflare Web Analytics","off","Hasn't run yet. It pulls www.mismo.org's visit counts a few times a day, with today so far.") : null;
  const left=Math.ceil((Date.parse(WT_TOKEN_EXPIRES+"T00:00:00Z")-Date.now())/864e5);
  const tok=left<=30 ? " The Cloudflare token "+(left<=0?"expired":"expires")+" Nov 20, 2027"+(left>0?" (in "+left+" day"+(left===1?"":"s")+")":"")+": ask for a new read-only one and put it in the CLOUDFLARE_ANALYTICS_TOKEN secret on marketing-hq-data." : "";
  if(!r.ok) return hhRow("cfwa","Cloudflare Web Analytics","bad","The nightly pull failed "+hhWhen(r.at)+": "+(r.error||"no reason given")+". "+(r.lastOk?"Last good pull "+hhWhen(r.lastOk)+".":"No good pull yet.")+tok);
  if(left<=30) return hhRow("cfwa","Cloudflare Web Analytics","warn",tok.trim());
  const hrs=(Date.now()-Date.parse(r.at))/36e5;
  if(hrs>16) return hhRow("cfwa","Cloudflare Web Analytics","bad","Last pulled "+hhWhen(r.at)+", more than 16 hours ago (it's set for every 3 hours, and GitHub usually runs it two or three times a day). The \"Web traffic\" workflow in marketing-hq-data may be paused; GitHub pauses scheduled runs after 60 days without changes.");
  const d=wtDays(), last=d[d.length-1];
  return hhRow("cfwa","Cloudflare Web Analytics","ok","Pulled "+hhWhen(r.at)+"."+(last?" "+fS(last.date)+": "+rsN(last.visits)+" visits, "+rsN(last.views)+" page views.":""));
}
