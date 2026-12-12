
/* ================= Library Downloads and FRAME Regulators (CN-133, approved by Jonna Dec 1, 2026) =================
   Two pages under People & Lists.
   Library Downloads: Jonna's Library Entry Access History, rebuilt. The Higher Logic Library Report job (run as
   systems@mismo.org on Mondays, Wednesday backup) writes marketing-hq-data data/member-360/library/<YYYY-MM>.json
   {month, updated, from, to, cols, rows:[[accessedOn, library, folder, title, files, createdOn, name, company, aptifyId,
   action, count]]} and index.json {updated, from, to, cols, months:[{month, rows, downloads, from, to}]}. Read here
   through window.__hqLibrary (dev/shim.html): the index first, then only the months in the dates picked. Read only.
   Month parts (CN-333, approved by Jonna Dec 6, 2026): each index months[] entry has parts, the files to read for that
   month (['<YYYY-MM>.json'] when it fits, else ['<YYYY-MM>-1.json', '<YYYY-MM>-2.json', ...], each under 600,000
   bytes, same shape plus part and parts, rows oldest first). lbMonth reads every part and joins their rows in order;
   an entry without parts falls back to <YYYY-MM>.json.
   FRAME shows the library's FRAME entries (titles with FRAME in capitals, not "Framework"), the website's FRAME
   downloads (wpdl) and the FRAME Regulator Requests together, each marked with where it came from.
   FRAME Regulators: the MISMO FRAME for Regulators form (resources.mismo.org/forms/frame-regulators/), filed by the
   sign-up workflow in data/frameregs.json (MFFR00031 on; the 30 Smartsheet requests MFFR00001-30 imported as sent).
   A new request shows on the Schedule's band and as a number beside FRAME Regulators until it is sent.
   Member 360 reads data/member-360/regulators.json, which marketing-hq-data's workflows make from data/frameregs.json. */
const LB = {idx:null, months:{}, loading:{}, err:"", at:0, range:"90", from:"", to:"", lib:"", folder:"", action:"Download", q:"", page:0, frame:false};
const LB_COLS=["accessedOn","library","folder","title","files","createdOn","name","company","aptifyId","action","count"];
const LB_RANGES=[["week","Last 7 Days"],["month","This Month"],["last","Last Month"],["90","Last 90 Days"],["year","This Year"],["lastyear","Last Year"],["all","All Time"],["custom","Pick Dates"]];
const LB_PAGE=50;
const lbFrame=t=>/\bFRAME\b/.test(String(t||""));            /* capitals only: "MISMO FRAME Artifacts", not "Framework" */
const lbDay=s=>{ const d=P(String(s||"").slice(0,10)); return d?MON[d.getMonth()]+" "+d.getDate()+", "+d.getFullYear():"—"; };
function lbRange(){
  const t=T(), y=t.slice(0,4), r=LB.range;
  if(r==="week") return [add(t,-6),t];
  if(r==="month") return [t.slice(0,7)+"-01",t];
  if(r==="last"){ const f=add(t.slice(0,7)+"-01",-1).slice(0,7)+"-01"; return [f, add(t.slice(0,7)+"-01",-1)]; }
  if(r==="90") return [add(t,-89),t];
  if(r==="year") return [y+"-01-01",t];
  if(r==="lastyear") return [(+y-1)+"-01-01",(+y-1)+"-12-31"];
  if(r==="custom") return [LB.from||"0000-01-01", LB.to||"9999-12-31"];
  return ["0000-01-01","9999-12-31"];
}
/* the index, then the months the dates need (each read once) */
async function lbIndex(force){
  if(!window.__hqLibrary) return null;
  if(LB.idx && !force) return LB.idx;
  if(LB.loading.index) return LB.loading.index;
  LB.loading.index=window.__hqLibrary("index").then(j=>{ LB.idx=j||{months:[]}; LB.err=""; LB.at=Date.now(); return LB.idx; },
    e=>{ LB.err=(e&&e.message)||"couldn't read the library report"; return null; }).then(v=>{ delete LB.loading.index; return v; });
  return LB.loading.index;
}
/* the files to read for a month: index months[].parts (CN-333), else the whole month file */
function lbParts(m){
  const e=((LB.idx&&LB.idx.months)||[]).find(x=>x&&x.month===m), ps=e&&Array.isArray(e.parts)?e.parts.map(String):[];
  const ok=ps.length && ps.every(p=>/^\d{4}-\d{2}(-\d{1,3})?\.json$/.test(p) && p.slice(0,7)===m);
  return ok?ps.map(p=>p.replace(/\.json$/,"")):[m];
}
function lbRowsOf(j){ const cols=(j&&j.cols)||LB_COLS, ix={}; cols.forEach((c,i)=>ix[c]=i);
  return ((j&&j.rows)||[]).map(r=>{ const o={}; LB_COLS.forEach(c=>{ o[c]=ix[c]==null?"":r[ix[c]]; }); o.count=+o.count||1; return o; }); }
async function lbMonth(m){
  if(LB.months[m]) return LB.months[m];
  if(!LB.loading[m]) LB.loading[m]=Promise.all(lbParts(m).map(p=>window.__hqLibrary(p))).then(js=>{
      if(js.length>1 && js.some(j=>!j)) throw new Error("a part of "+m+" is missing");
      LB.months[m]=[].concat(...js.map(lbRowsOf)); return LB.months[m]; },
    e=>{ LB.err=(e&&e.message)||"couldn't read "+m; return []; }).then(v=>{ delete LB.loading[m]; return v; });
  return LB.loading[m];
}
function lbMonthsIn(f,t){ return ((LB.idx&&LB.idx.months)||[]).map(x=>x.month).filter(m=>m>=f.slice(0,7) && m<=t.slice(0,7)); }
function lbLoaded(){ const [f,t]=lbRange(); return lbMonthsIn(f,t).every(m=>LB.months[m]); }
async function lbLoadRange(){ const [f,t]=lbRange(); await Promise.all(lbMonthsIn(f,t).map(lbMonth)); }
/* the rows the filters pick, plus the website's and the regulators' FRAME rows when FRAME is on */
function lbRows(){
  const [f,t]=lbRange(), q=LB.q.trim().toLowerCase();
  let rows=[]; lbMonthsIn(f,t).forEach(m=>{ (LB.months[m]||[]).forEach(r=>{ if(r.accessedOn>=f && r.accessedOn<=t) rows.push(r); }); });
  if(LB.frame) rows=rows.filter(r=>lbFrame(r.title));
  if(LB.lib) rows=rows.filter(r=>r.library===LB.lib);
  if(LB.folder) rows=rows.filter(r=>r.folder===LB.folder);
  if(LB.action) rows=rows.filter(r=>r.action===LB.action);
  rows=rows.map(r=>Object.assign({from:"Library"}, r));
  if(LB.frame){
    vals("wpdl").filter(d=>!d._deletedAt && lbFrame(d.product||d.file)).forEach(d=>{ const day=localDay(d.at); if(day>=f && day<=t)
      rows.push({from:"Website", accessedOn:day, library:"Website download", folder:"", title:d.product||"", files:d.file||"", name:d.n||d.e||"", company:d.o||"", action:"Download", count:+d.times||1}); });
    vals("frameregs").filter(r=>!r._deletedAt).forEach(r=>{ const day=String(r.requestedAt||"").slice(0,10); if(day>=f && day<=t)
      rows.push({from:"Regulator Request", accessedOn:day, library:"FRAME for Regulators", folder:r.num||"", title:"MISMO FRAME", files:r.status==="sent"?"sent "+lbDay(r.sentAt):"not sent yet", name:[r.firstName,r.lastName].filter(Boolean).join(" ")||r.email, company:r.agency||"", action:"Request", count:1}); });
  }
  if(q) rows=rows.filter(r=>[r.name,r.company,r.title,r.files].join(" ").toLowerCase().includes(q));
  return rows.sort((a,b)=>String(b.accessedOn).localeCompare(String(a.accessedOn)) || String(a.name).localeCompare(String(b.name)));
}
function renderLibrary(){
  const el=$("#page-library"); if(!el) return;
  if(!window.__hqLibrary){ el.innerHTML='<div class="phead"><div><div class="eyebrow">Higher Logic Library</div><h1>Library Downloads</h1></div></div><div class="empty">The library report is read on resources.mismo.org with your sign-in.</div>'; return; }
  if(!LB.idx){ el.innerHTML='<div class="ld-wait" role="status"><span class="ld-dot"></span><span class="ld-dot"></span><span class="ld-dot"></span><b>Reading the library report…</b></div>'+(LB.err?'<div class="empty">'+esc("Couldn't read the library report: "+LB.err)+'</div>':'');
    if(!LB.err) lbIndex().then(()=>{ if(TAB==="library") renderLibrary(); }); return; }
  if(!lbLoaded()){ el.innerHTML='<div class="ld-wait" role="status"><span class="ld-dot"></span><span class="ld-dot"></span><span class="ld-dot"></span><b>Reading the months you picked…</b></div>';
    lbLoadRange().then(()=>{ if(TAB==="library") renderLibrary(); }); return; }
  const [f,t]=lbRange(), all=[]; lbMonthsIn(f,t).forEach(m=>(LB.months[m]||[]).forEach(r=>all.push(r)));
  const libs=[...new Set(all.map(r=>r.library).filter(Boolean))].sort();
  const folders=[...new Set(all.filter(r=>!LB.lib||r.library===LB.lib).map(r=>r.folder).filter(Boolean))].sort();
  const actions=[...new Set(all.map(r=>r.action).filter(Boolean))].sort();
  const rows=lbRows(), dls=rows.reduce((n,r)=>n+(+r.count||1),0);
  const people=new Set(rows.map(r=>(r.name+"|"+r.company).toLowerCase())).size, cos=new Set(rows.map(r=>String(r.company||"").toLowerCase()).filter(Boolean)).size;
  const pages=Math.max(1,Math.ceil(rows.length/LB_PAGE)); if(LB.page>=pages) LB.page=pages-1;
  const shown=rows.slice(LB.page*LB_PAGE,(LB.page+1)*LB_PAGE), idx=LB.idx;
  const opt=(v,l,cur)=>'<option value="'+esc(v)+'"'+(v===cur?" selected":"")+'>'+esc(l)+'</option>';
  const word=LB.action?(LB.action==="Download"?"Downloads":LB.action+"s"):"Actions";
  el.innerHTML='<div class="phead"><div><div class="eyebrow">Higher Logic Library</div><h1>Library Downloads</h1><div class="sub">Who opened and downloaded what in MISMO\'s Higher Logic libraries, from the library report that comes in every Monday.</div></div>'+
      '<div class="tools"><button class="btn'+(LB.frame?" pri":"")+'" type="button" id="lb-frame" aria-pressed="'+LB.frame+'">'+(LB.frame?"Showing FRAME":"FRAME")+'</button><button class="btn" type="button" id="lb-xlsx"'+(rows.length?"":" disabled")+'>Download to Excel</button></div></div>'+
    '<div class="band"><div class="today">'+esc(lbDay(f==="0000-01-01"?idx.from:f))+' to '+esc(lbDay(t==="9999-12-31"?idx.to:t))+(LB.frame?" · FRAME":"")+'</div><div class="say">'+(rows.length?'<em>'+dls.toLocaleString()+'</em> '+esc(word.toLowerCase())+' by <em>'+people.toLocaleString()+'</em> '+(people===1?"person":"people")+' from '+cos.toLocaleString()+' compan'+(cos===1?"y":"ies")+'.':'Nothing matches these filters.')+'</div>'+
      '<div class="tiles"><div class="tile"><div class="v sky">'+dls.toLocaleString()+'</div><div class="k">'+esc(word)+'</div><div class="s">'+rows.length.toLocaleString()+' row'+(rows.length===1?"":"s")+'</div></div>'+
      '<div class="tile"><div class="v">'+people.toLocaleString()+'</div><div class="k">People</div><div class="s">by name and company</div></div>'+
      '<div class="tile"><div class="v">'+cos.toLocaleString()+'</div><div class="k">Companies</div><div class="s">in these rows</div></div>'+
      '<div class="tile"><div class="v" style="font-size:19px;line-height:1.25">'+esc(lbDay(idx.to))+'</div><div class="k">Report Covers Through</div><div class="s">updated '+esc(lbDay(String(idx.updated||"").slice(0,10)))+'</div></div></div></div>'+
    '<div class="card"><div class="ch"><h2>'+(LB.frame?"Who Has Had FRAME":"Library Activity")+'</h2><span class="cnt">'+rows.length.toLocaleString()+'</span>'+
      '<div class="r lbfil"><select id="lb-range" aria-label="When">'+LB_RANGES.map(([v,l])=>opt(v,l,LB.range)).join("")+'</select>'+
      (LB.range==="custom"?'<input type="date" id="lb-from" aria-label="From" value="'+esc(LB.from)+'"><span class="t2">to</span><input type="date" id="lb-to" aria-label="To" value="'+esc(LB.to)+'">':'')+
      '<select id="lb-lib" aria-label="Library">'+opt("","All Libraries",LB.lib)+libs.map(l=>opt(l,l,LB.lib)).join("")+'</select>'+
      '<select id="lb-folder" aria-label="Folder">'+opt("","All Folders",LB.folder)+folders.map(l=>opt(l,l,LB.folder)).join("")+'</select>'+
      '<select id="lb-action" aria-label="Action">'+opt("","All Actions",LB.action)+actions.map(l=>opt(l,l,LB.action)).join("")+'</select>'+
      '<input type="search" class="plain" id="lb-q" placeholder="Person, company, entry or file" value="'+esc(LB.q)+'" style="width:220px" autocomplete="off"></div></div>'+
    (shown.length?'<div class="tw" tabindex="0"><table class="t"><thead><tr><th>Date</th><th>Person</th><th>Company</th><th>Library</th><th>Folder</th><th>Entry</th><th>Files</th><th>Action</th><th class="n">Count</th>'+(LB.frame?'<th>From</th>':'')+'</tr></thead><tbody>'+
      shown.map(r=>'<tr><td><b>'+esc(lbDay(r.accessedOn))+'</b></td><td>'+esc(r.name||"—")+'</td><td>'+esc(r.company||"")+'</td><td>'+esc(r.library||"")+'</td><td>'+esc(r.folder||"")+'</td><td>'+esc(r.title||"")+'</td><td class="lbfiles">'+esc(r.files||"")+'</td><td>'+esc(r.action||"")+'</td><td class="n">'+(+r.count||1).toLocaleString()+'</td>'+(LB.frame?'<td><span class="chip '+(r.from==="Library"?"in":r.from==="Website"?"ok":"review")+'">'+esc(r.from)+'</span></td>':'')+'</tr>').join("")+
      '</tbody></table></div>'+(pages>1?'<div class="cb lbpager"><button class="btn sm" type="button" id="lb-prev"'+(LB.page?"":" disabled")+'>&larr; Previous</button><span class="t2">Page '+(LB.page+1)+' of '+pages.toLocaleString()+'</span><button class="btn sm" type="button" id="lb-next"'+(LB.page<pages-1?"":" disabled")+'>Next &rarr;</button></div>':'')
    :'<div class="empty">Nothing in these dates'+(LB.q.trim()||LB.lib||LB.folder?" that matches":"")+'.</div>')+'</div>'+
    '<p class="foot">From Higher Logic\'s Library Entry Access History report, read every Monday (Wednesday as a backup) for the last 14 days, back to January 2025. Repeats are merged. '+(LB.frame?'FRAME picks entries with FRAME in capitals in the title, and adds the website\'s FRAME downloads and the FRAME Regulator Requests. ':'')+'This page is for the MISMO team only.</p>';
  const re=()=>{ LB.page=0; renderLibrary(); };
  const on=(id,fn,ev)=>{ const x=$("#"+id,el); if(x) x[ev||"onchange"]=fn; };
  on("lb-range",e=>{ LB.range=e.target.value; if(LB.range==="custom" && !LB.from){ LB.from=T().slice(0,7)+"-01"; LB.to=T(); } re(); });
  on("lb-from",e=>{ LB.from=e.target.value; re(); }); on("lb-to",e=>{ LB.to=e.target.value; re(); });
  on("lb-lib",e=>{ LB.lib=e.target.value; LB.folder=""; re(); }); on("lb-folder",e=>{ LB.folder=e.target.value; re(); }); on("lb-action",e=>{ LB.action=e.target.value; re(); });
  const qi=$("#lb-q",el); if(qi) qi.oninput=()=>{ LB.q=qi.value; clearTimeout(LB._t); LB._t=setTimeout(()=>{ re(); const n=$("#lb-q"); if(n){ n.focus(); n.setSelectionRange(n.value.length,n.value.length); } },200); };
  on("lb-prev",()=>{ LB.page=Math.max(0,LB.page-1); renderLibrary(); },"onclick"); on("lb-next",()=>{ LB.page++; renderLibrary(); },"onclick");
  on("lb-frame",()=>{ LB.frame=!LB.frame; if(LB.frame){ LB.lib=""; LB.folder=""; LB.action=""; } else LB.action="Download"; re(); },"onclick");
  on("lb-xlsx",()=>lbExcel(lbRows()),"onclick");
}
/* exactly the rows the filters pick, as an Excel file */
async function lbExcel(rows){
  try{ await loadXLSX(); }catch(e){ toast(e.message,5000); return; }
  const head=["Date","Person","Company","Library","Folder","Entry","Files","Action","Count"].concat(LB.frame?["From"]:[]);
  const aoa=[head].concat(rows.map(r=>[r.accessedOn,r.name,r.company,r.library,r.folder,r.title,r.files,r.action,+r.count||1].concat(LB.frame?[r.from]:[])));
  const wb=XLSX.utils.book_new(), ws=XLSX.utils.aoa_to_sheet(aoa); ws["!cols"]=[12,24,28,24,24,40,40,12,8,18].map(w=>({wch:w}));
  XLSX.utils.book_append_sheet(wb, ws, LB.frame?"FRAME":"Library Downloads");
  const [f,t]=lbRange(), name=(LB.frame?"MISMO FRAME downloads":"Library downloads")+" "+(f==="0000-01-01"?"all":f)+" to "+(t==="9999-12-31"?T():t)+".xlsx";
  await saveBlob(new Blob([XLSX.write(wb,{bookType:"xlsx",type:"array"})],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"}), name);
}
/* System Health: the library report is late after 9 days (it runs every Monday) */
function hhLibrary(){
  if(!window.__hqLibrary || TOUR) return null;
  if(!LB.idx && !LB.err && !LB.loading.index && Date.now()-LB.at>60000){ LB.at=Date.now(); lbIndex().then(()=>{ if(typeof hhRun==="function" && HH.last) hhRun(); }); return null; }
  if(LB.err && !LB.idx && /^Not signed in|^Sign in /i.test(LB.err)) return hhRow("library","Library Downloads","off","Not signed in on this screen, so the library report can't be checked here."); /* signed out is one screen's state, not a broken report: never reported to the watcher */
  if(LB.err && !LB.idx) return hhRow("library","Library Downloads","bad","Couldn't read the library report: "+LB.err+".");
  if(!LB.idx) return null;
  const up=String(LB.idx.updated||""), days=up?(Date.now()-Date.parse(up))/864e5:99;
  if(days>9) return hhRow("library","Library Downloads","warn","The library report last came in "+hhWhen(up)+", more than 9 days ago (it runs every Monday, Wednesday as a backup).");
  return hhRow("library","Library Downloads","ok","Library report in "+hhWhen(up)+", through "+lbDay(LB.idx.to)+".");
}

/* ---------------- FRAME Regulator Requests ---------------- */
const FR = {q:"", show:"all"};
const frList=()=>vals("frameregs").filter(r=>r && r.num && !r._deletedAt).sort((a,b)=>String(b.requestedAt).localeCompare(String(a.requestedAt))||String(b.num).localeCompare(String(a.num)));
const frToSend=()=>frList().filter(r=>r.status!=="sent");
const frName=r=>[r.firstName,r.lastName].filter(Boolean).join(" ")||r.email||"—";
function renderFrameReg(){
  const el=$("#page-framereg"); if(!el) return;
  const all=frList(), todo=all.filter(r=>r.status!=="sent"), y=T().slice(0,4);
  const yr=all.filter(r=>String(r.requestedAt).slice(0,4)===y).length, agencies=new Set(all.map(r=>String(r.agency||"").toLowerCase()).filter(Boolean)).size;
  const q=FR.q.trim().toLowerCase();
  const rows=all.filter(r=>(FR.show==="all"||(FR.show==="todo"?r.status!=="sent":r.status==="sent")) && (!q||[r.num,frName(r),r.email,r.agency,r.title].join(" ").toLowerCase().includes(q)));
  el.innerHTML='<div class="phead"><div><div class="eyebrow">MISMO FRAME for Regulators</div><h1>FRAME Regulators</h1><div class="sub">Regulators who asked for MISMO FRAME through the form at resources.mismo.org/forms/frame-regulators/, and when it was sent.</div></div>'+
      '<div class="tools"><button class="btn" type="button" id="fr-link">Copy Form Link</button></div></div>'+
    '<div class="band"><div class="today">FRAME for Regulators</div><div class="say">'+(todo.length?'<span class="hot">'+todo.length+' request'+(todo.length>1?"s":"")+' waiting to be sent.</span> ':'Every request has been sent. ')+all.length+' requests from '+agencies+' agencies so far.</div>'+
      '<div class="tiles"><button class="tile" type="button" data-frs="todo"><div class="v'+(todo.length?" hot":"")+'">'+todo.length+'</div><div class="k">To Send</div><div class="s">new requests</div></button>'+
      '<button class="tile" type="button" data-frs="sent"><div class="v">'+all.filter(r=>r.status==="sent").length+'</div><div class="k">Sent</div><div class="s">FRAME emailed</div></button>'+
      '<div class="tile"><div class="v sky">'+yr+'</div><div class="k">Requests in '+y+'</div><div class="s">since January 1</div></div>'+
      '<div class="tile"><div class="v">'+agencies+'</div><div class="k">Agencies</div><div class="s">all time</div></div></div></div>'+
    '<div class="card"><div class="ch"><h2>Requests</h2><span class="cnt">'+rows.length+'</span><div class="r"><select id="fr-show" aria-label="Show">'+[["all","All Requests"],["todo","To Send"],["sent","Sent"]].map(([v,l])=>'<option value="'+v+'"'+(FR.show===v?" selected":"")+'>'+l+'</option>').join("")+'</select>'+
      '<input type="search" class="plain" id="fr-q" placeholder="Name, email, agency or number" value="'+esc(FR.q)+'" style="width:240px" autocomplete="off"></div></div>'+
    (rows.length?'<div class="tw" tabindex="0"><table class="t"><thead><tr><th>Request</th><th>Requested</th><th>Name</th><th>Agency</th><th>Email</th><th>Status</th></tr></thead><tbody>'+
      rows.map(r=>'<tr class="click" data-fr="'+esc(r.num)+'"><td><b>'+esc(r.num)+'</b></td><td>'+esc(lbDay(r.requestedAt))+'</td><td>'+esc(frName(r))+(r.title?'<span class="t2">'+esc(r.title)+'</span>':'')+'</td><td>'+esc(r.agency||"")+'</td><td>'+esc(r.email||"")+'</td><td>'+
        (r.status==="sent"?'<span class="chip ok">Sent '+esc(lbDay(r.sentAt))+'</span>':r.draftedAt?'<span class="chip in">Drafted</span>':'<span class="chip review">To Send</span>')+'</td></tr>').join("")+'</tbody></table></div>'
      :'<div class="empty">'+(LIVE&&!LOADED.has("frameregs")?"Loading…":all.length?"Nobody matches that.":"No requests yet. They arrive from the MISMO FRAME for Regulators form.")+'</div>')+'</div>'+
    '<p class="foot">MFFR00001 to MFFR00030 came from the Smartsheet form and were all sent from there. Someone is added to MISMO Matters only if they ticked it on the form. Member 360 sees each regulator (read only).</p>';
  $("#fr-link",el).onclick=()=>copyText("https://resources.mismo.org/forms/frame-regulators/","FRAME for Regulators form link");
  const sh=$("#fr-show",el); sh.onchange=()=>{ FR.show=sh.value; renderFrameReg(); };
  $$("[data-frs]",el).forEach(b=>b.onclick=()=>{ FR.show=b.dataset.frs; renderFrameReg(); });
  const qi=$("#fr-q",el); qi.oninput=()=>{ FR.q=qi.value; clearTimeout(FR._t); FR._t=setTimeout(()=>{ renderFrameReg(); const n=$("#fr-q"); if(n){ n.focus(); n.setSelectionRange(n.value.length,n.value.length); } },180); };
  $$("[data-fr]",el).forEach(r=>r.onclick=()=>openFrameReg(r.dataset.fr));
}
function openFrameReg(num){
  const r=S.frameregs[num]; if(!r) return; const id=num;
  const notes=(r.notes||[]).map(n=>'<li><b>'+esc(n.by||"")+'</b> '+esc(n.at||"")+'<br>'+esc(n.text||"")+'</li>').join("");
  openPane({eye:"FRAME Regulators · "+r.num, title:frName(r), data:{},
    fields:[{k:"_d",type:"html",html:()=>'<dl class="kv"><dt>Agency</dt><dd>'+esc(r.agency||"—")+'</dd><dt>Title</dt><dd>'+esc(r.title||"—")+'</dd><dt>Email</dt><dd>'+esc(r.email||"—")+'</dd>'+
      '<dt>Requested</dt><dd>'+esc(lbDay(r.requestedAt))+'</dd><dt>Status</dt><dd>'+(r.status==="sent"?"Sent "+esc(lbDay(r.sentAt))+(r.sentBy?" ("+esc(r.sentBy)+")":""):r.draftedAt?"Drafted "+esc(lbDay(r.draftedAt))+", not sent yet":"Not sent yet")+'</dd>'+
      '<dt>MISMO Matters</dt><dd>'+(r.consent?"Asked to receive it":"Didn't ask; not added")+'</dd>'+(r.note?'<dt>Their Note</dt><dd>'+esc(r.note)+'</dd>':'')+'<dt>From</dt><dd>'+(r.source==="smartsheet"?"The Smartsheet form":"The website form")+'</dd></dl>'+
      (notes?'<div class="fsec">Notes</div><ul class="frnotes">'+notes+'</ul>':'')}],
    buttons: r.status==="sent" ? [] : [{label:r.draftedAt?"Draft It Again":"Draft FRAME Email", run:async()=>frDraft(id)},{label:"Mark as Sent", run:async()=>{ await put("frameregs", id, Object.assign({}, S.frameregs[id]||r, {status:"sent", sentAt:T(), sentBy:WHO()||""})); toast(r.num+" marked as sent"); closePane(true); renderFrameReg(); }}],
    extra: r.status==="sent" ? '' : '<div class="fsec">The FRAME Email</div><p class="hint" style="margin:0 0 8px">'+(r.draftedAt?'Drafted '+esc(lbDay(r.draftedAt))+(r.draftedBy?' by '+esc(r.draftedBy):'')+'. It\'s in Jonna\'s Outlook Drafts: send it from there, then press <b>Mark as Sent</b>.':'<b>Draft FRAME Email</b> puts this email, with the FRAME artifacts zip attached, in Jonna\'s Outlook Drafts. Nothing is sent until Jonna sends it from Outlook. Then press <b>Mark as Sent</b>.')+'</p>'+
      '<div class="frmail">'+frEmail(r, FR.art).html+'</div>' });
  if(r.status!=="sent" && !FR.art && window.__hqFrameArt) window.__hqFrameArt().then(a=>{ if(a){ FR.art=a; const box=$("#pane-body .frmail"); if(box) box.innerHTML=frEmail(r, a).html; } }, ()=>{});
}
/* Jonna's FRAME email (from the one she sent Erin at the Idaho Department of Finance), with her Dec 1, 2026 changes: no
   workshop line, MISMO Matters links to the subscribe form, the FRAME videos link and the internal-use sentence kept. */
const FR_VIDEOS="https://www.mismo.org/standards-resources/mismo-product/mismo-frame";
function frEmail(r, art){
  const v=(art&&art.version)||"1.0", F='font-family:Calibri,Arial,sans-serif;font-size:15px;line-height:1.5;color:#000;margin:0 0 12px';
  const items=["MISMO FRAME Overview","Getting Started Guide","AI Governance Policy Template","System Risk Assessment","AI System Inventory","Implementation Guide"];
  const html='<div style="'+F+'">Good Day '+esc(r.firstName||frName(r))+',</div>'+
    '<div style="'+F+'">Thank you for your interest in MISMO FRAME. Attached you will find:</div>'+
    '<ul style="'+F+'">'+items.map(x=>'<li>'+esc(x)+'</li>').join("")+'</ul>'+
    '<div style="'+F+'">MISMO has released FRAME v'+esc(v)+'. These materials are expected to be updated frequently, so please subscribe to <a href="https://resources.mismo.org/forms/subscribe/">MISMO Matters</a>, our monthly newsletter, to stay updated.</div>'+
    '<div style="'+F+'">We also welcome feedback to help make FRAME more useful for MISMO members; please reply to this email to share your comments. FRAME is for internal use only and should not be distributed to other organizations without prior approval from MISMO.</div>'+
    '<div style="'+F+'">To learn more:</div>'+
    '<ul style="'+F+'"><li>Watch videos explaining the FRAME artifacts here: <a href="'+FR_VIDEOS+'">'+FR_VIDEOS+'</a></li></ul>'+
    '<div style="'+F+'">We look forward to your feedback and engagement!<br>Reach out with any questions.</div>'+
    '<div style="'+F+'">Thanks,<br>Jonna Critchley<br>Director, Programs and Operations, MISMO</div>';
  return {subject:"MISMO FRAME for Regulators", html};
}
/* Draft FRAME Email: the email and the current zip into Jonna's Outlook Drafts, nothing sent; the request notes when */
async function frDraft(id){
  const r=S.frameregs[id]; if(!r) return;
  if(!window.__hqFrameDraft){ toast("The FRAME email is drafted from resources.mismo.org.", 4000); throw new Error("no draft"); }
  const m=$("#pf-msg"); if(m) m.textContent="Putting the FRAME email in Jonna's Outlook Drafts…";
  try{ const art=FR.art || await window.__hqFrameArt(); if(!art) throw new Error("The FRAME files aren't there yet");
    FR.art=art; const e=frEmail(r, art);
    await window.__hqFrameDraft(r.email, e.subject, e.html, art);
  }catch(e){ if(m) m.textContent=""; toast("The draft wasn't made: "+(e.message||"try again"), 6000); throw e; }
  await put("frameregs", id, Object.assign({}, S.frameregs[id]||r, {draftedAt:new Date().toISOString(), draftedBy:WHO()||""}));
  toast("The FRAME email is in Jonna's Outlook Drafts. Send it from there, then press Mark as Sent.", 6000);
  closePane(true); renderFrameReg(); openFrameReg(id);
}
