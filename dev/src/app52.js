/* ================= Library › Content Hub (Amy, Dec 9, 2026) =================
   "a content hub within MISMO Media where we could store artifacts like this by topic" (Amy, forwarding Ben Sherman's
   LINK one-pager). One place for one-pagers, decks, talking points, fact sheets and other pieces the team reuses in
   outreach, kept by topic.
   - Collection content (marketing-hq-data data/content.json): {title, topic, desc, from, use: internal | share, link,
     file: {name, type, size, spPath | assetId}, addedBy, addedAt, editedBy, editedAt, archived}.
   - A file is kept the way the Image Library keeps pictures (ASSETS.upload: SharePoint on resources.mismo.org); a link
     can be kept instead of, or as well as, a file.
   - The page: topics down the side with their counts, a search box, and each piece with its topic, who it came from,
     whether it's internal only, and Download / Open. Archive takes a piece off the list (Show Archived brings it back);
     nothing is deleted. Anyone with view-only access sees and downloads but can't add or change. */
const CH_TOPICS=["MISMO Link","FRAME","Certification","Membership","Sponsorship","Summits","Standards and Work Products","Boot Camp and Education","Industry and Policy","MISMO Overview"];
const CHB={topic:"", q:"", arch:false, busy:false};
const chAll=()=>vals("content").filter(x=>x && !x._deletedAt);
const chTopics=()=>{ const s=new Set(CH_TOPICS); chAll().forEach(x=>{ if(String(x.topic||"").trim()) s.add(String(x.topic).trim()); }); return [...s].sort((a,b)=>a.localeCompare(b,"en",{sensitivity:"base"})); };
const chKind=x=>{ const f=x.file||{}, n=String(f.name||"").toLowerCase(), t=String(f.type||"");
  if(/pdf/.test(t)||/\.pdf$/.test(n)) return "PDF"; if(/presentation|powerpoint/.test(t)||/\.pptx?$/.test(n)) return "Slides"; if(/word|document/.test(t)||/\.docx?$/.test(n)) return "Word";
  if(/sheet|excel/.test(t)||/\.xlsx?$|\.csv$/.test(n)) return "Spreadsheet"; if(/^image\//.test(t)) return "Image"; if(/^video\//.test(t)) return "Video"; return f.name ? "File" : x.link ? "Link" : ""; };
const chSize=b=>!b?"":b<1024*1024?Math.max(1,Math.round(b/1024))+" KB":(b/1048576).toFixed(1)+" MB";
function chShown(){
  const q=CHB.q.trim().toLowerCase();
  return chAll().filter(x=>!!x.archived===CHB.arch && (!CHB.topic || String(x.topic||"")===CHB.topic) &&
    (!q || [x.title,x.topic,x.desc,x.from,(x.file||{}).name].some(v=>String(v||"").toLowerCase().includes(q))))
    .sort((a,b)=>String(a.topic||"").localeCompare(String(b.topic||"")) || String(b.addedAt||"").localeCompare(String(a.addedAt||"")));
}
function renderContent(){
  const el=$("#page-content"); if(!el) return;
  const all=chAll().filter(x=>!x.archived), topics=chTopics().filter(t=>all.some(x=>x.topic===t)), list=chShown();
  const a=document.activeElement, keepQ=a && a.id==="ch-q";
  const row=x=>{ const k=chKind(x), f=x.file||{};
    return '<tr class="click" data-ch="'+esc(x.id)+'"><td><span class="ch-kind">'+esc(k||"—")+'</span></td>'+
      '<td><b>'+esc(x.title||f.name||"Untitled")+'</b>'+(x.desc?'<span class="t2 ch-desc">'+esc(x.desc)+'</span>':'')+'</td>'+
      '<td>'+esc(x.topic||"—")+'</td><td>'+esc(x.from||"—")+'</td>'+
      '<td>'+(x.use==="share"?'<span class="chip ok">OK to Share</span>':'<span class="chip wait">Internal</span>')+'</td>'+
      '<td class="ch-acts">'+(f.name?'<button class="btn sm" type="button" data-chdl="'+esc(x.id)+'">Download</button>':'')+(x.link?'<a class="btn sm" href="'+esc(x.link)+'" target="_blank" rel="noopener" data-stop>Open ↗</a>':'')+'</td></tr>'; };
  el.innerHTML='<div class="phead"><div><div class="eyebrow">Library</div><h1>Content Hub</h1><div class="sub">One-pagers, decks, talking points and other pieces the team reuses in outreach, kept by topic.</div></div>'+
      '<div class="tools"><button class="btn pri" type="button" id="ch-add"'+(CANWRITE?'':' disabled title="View only"')+'>+ Add Content</button></div></div>'+
    '<div class="ch-wrap"><nav class="card ch-topics" aria-label="Topics"><div class="ch-th">Topics</div>'+
      '<button type="button" data-cht=""'+(CHB.topic?'':' aria-current="true"')+'><span>All Topics</span><b>'+all.length+'</b></button>'+
      topics.map(t=>'<button type="button" data-cht="'+esc(t)+'"'+(CHB.topic===t?' aria-current="true"':'')+'><span>'+esc(t)+'</span><b>'+all.filter(x=>x.topic===t).length+'</b></button>').join("")+'</nav>'+
    '<div class="card ch-main"><div class="ch"><h2>'+esc(CHB.arch?"Archived":CHB.topic||"All Topics")+'</h2><span class="cnt">'+list.length+'</span>'+
      '<div class="r" style="flex-wrap:nowrap;gap:8px"><input type="search" class="plain" id="ch-q" placeholder="Search content" aria-label="Search titles, topics, descriptions and who it came from" value="'+esc(CHB.q)+'" style="width:260px" autocomplete="off">'+
      '<label class="ch-arch"><input type="checkbox" id="ch-arch"'+(CHB.arch?' checked':'')+'> Show Archived</label></div></div>'+
      (list.length?'<div class="tw" tabindex="0"><table class="t"><thead><tr><th style="width:96px">Kind</th><th>Content</th><th>Topic</th><th>From</th><th>Use</th><th></th></tr></thead><tbody>'+list.map(row).join("")+'</tbody></table></div>'
        :'<div class="empty">'+(LIVE&&!LOADED.has("content")?"Loading…":CHB.q?"Nothing matches that.":CHB.arch?"Nothing archived.":"Nothing here yet. Press + Add Content to keep a one-pager, deck or link here.")+'</div>')+'</div></div>';
  if(keepQ){ const n=$("#ch-q",el); if(n){ n.focus(); n.setSelectionRange(n.value.length,n.value.length); } }
  $("#ch-add",el).onclick=()=>chOpen(null);
  $$("[data-cht]",el).forEach(b=>b.onclick=()=>{ CHB.topic=b.dataset.cht; renderContent(); });
  const q=$("#ch-q",el); q.oninput=()=>{ CHB.q=q.value; clearTimeout(CHB._t); CHB._t=setTimeout(renderContent,180); };
  $("#ch-arch",el).onchange=e=>{ CHB.arch=e.target.checked; renderContent(); };
  $$("a[data-stop]",el).forEach(x=>x.addEventListener("click",e=>e.stopPropagation()));
  $$("[data-chdl]",el).forEach(b=>b.onclick=e=>{ e.stopPropagation(); chDownload(S.content[b.dataset.chdl]); });
  $$("tr[data-ch]",el).forEach(r=>r.onclick=()=>chOpen(r.dataset.ch));
}
async function chDownload(x){
  const f=(x&&x.file)||{}; if(!f.name){ toast("There's no file on this one.", 3000); return; }
  try{
    let blob=null;
    if(f.spPath && SP_IMG()) blob=await SP_IMG().get(f.spPath);
    else if(f.assetId) blob=await fetch("/_blob/"+f.assetId).then(r=>{ if(!r.ok) throw new Error("not found"); return r.blob(); });
    else if(f.url) blob=await fetch(f.url).then(r=>r.blob());
    if(!blob) throw new Error("the file isn't reachable from here");
    await saveBlob(f.type ? new Blob([blob],{type:f.type}) : blob, f.name);
  }catch(e){ toast("Couldn't download it: "+(e.message||"try again"), 4500); }
}
/* add or change a piece; the file box keeps the file chosen until Save */
function chOpen(id){
  const x=id?Object.assign({}, S.content[id]):{title:"", topic:CHB.topic||"", desc:"", from:"", use:"internal", link:""};
  let pick=null;
  const f=x.file||{};
  openPane({eye:"Content Hub", title:id?(x.title||"Untitled"):"Add Content", data:x,
    fields:[{k:"_f",type:"html",wide:true,html:()=>'<div class="field"><label for="ch-file">File</label><input type="file" id="ch-file"'+(CANWRITE?'':' disabled')+'>'+
        '<span class="hint" id="ch-fnote">'+(f.name?'Now: '+esc(f.name)+(f.size?' ('+esc(chSize(f.size))+')':'')+'. Choose another to replace it.':'A PDF, Word, PowerPoint, Excel, picture or video. Or just keep a link below.')+'</span></div>'},
      {k:"title",label:"Title",wide:true,ph:"e.g. LINK One-Pager"},
      {k:"topic",label:"Topic",list:chTopics(),ph:"Pick one or type a new topic"},
      {k:"use",label:"Use",type:"select",opts:[["internal","Internal Only"],["share","OK to Share Outside MISMO"]]},
      {k:"from",label:"From",ph:"Who it came from, e.g. Ben Sherman, Viant Eye"},
      {k:"link",label:"Link",type:"url",ph:"https://…",hint:"Optional: where it lives online"},
      {k:"desc",label:"What It's For",type:"textarea",rows:3,wide:true,ph:"What's in it and when to use it"},
      ...(id?[{k:"_who",type:"html",wide:true,html:()=>'<p class="hint">Added by '+esc(x.addedBy||"—")+(x.addedAt?' on '+esc(fS(String(x.addedAt).slice(0,10))):'')+(x.editedBy?'; last changed by '+esc(x.editedBy)+(x.editedAt?' on '+esc(fS(String(x.editedAt).slice(0,10))):''):'')+'.</p>'}]:[])],
    buttons:id?[{label:x.archived?"Bring It Back":"Archive", run:async()=>{ await put("content", id, Object.assign({}, S.content[id], {archived:!x.archived, editedBy:WHO()||"", editedAt:new Date().toISOString()})); toast(x.archived?"Back on the list.":"Archived. Show Archived brings it back.", 3500); closePane(true); renderContent(); }},
      ...(f.name?[{label:"Download", run:()=>chDownload(S.content[id])}]:[])]:[],
    after:b=>{ const fi=$("#ch-file",b); if(fi) fi.onchange=()=>{ pick=fi.files&&fi.files[0]||null; if(PANE) PANE.dirty=true;
        const t=$("#f-title",b); if(pick && t && !t.value.trim()) t.value=pick.name.replace(/\.[a-z0-9]+$/i,"").replace(/[-_]+/g," ").trim();
        $("#ch-fnote",b).textContent=pick?"Chosen: "+pick.name+" ("+chSize(pick.size)+"). It's kept when you press Save.":""; }; },
    save:CANWRITE?async v=>{
      const msg=t=>{ const m=$("#pf-msg"); if(m) m.textContent=t; return false; };
      if(!v.title && !pick && !f.name) return msg("Give it a title, or choose a file.");
      if(v.link && !/^https?:\/\/\S+$/i.test(v.link)) return msg("The link has to start with https://.");
      if(!pick && !f.name && !v.link) return msg("Choose a file or add a link.");
      let file=x.file||null;
      if(pick){
        if(!ASSETS) return msg("Files can be kept once MISMO Media is switched on.");
        if(pick.size>50*1048576) return msg("That file is over 50 MB. Keep a link to it instead.");
        const m=$("#pf-msg"); if(m) m.textContent="Saving the file…";
        try{ const r=await ASSETS.upload(pick);
          file={name:pick.name, type:r.contentType||pick.type||"", size:r.sizeBytes||pick.size, spPath:r.sp?r.id:"", assetId:/^[0-9a-f]{32}$/.test(r.id||"")?r.id:"", url:r.url||""}; }
        catch(e){ return msg("The file couldn't be saved: "+(e.message||"try again")); }
      }
      const now=new Date().toISOString(), cid=id||uid("ch");
      const rec=Object.assign({}, id?S.content[id]:{}, {title:v.title||(file&&file.name)||"Untitled", topic:String(v.topic||"").trim(), use:v.use||"internal", from:v.from||"", link:v.link||"", desc:v.desc||"", file},
        id?{editedBy:WHO()||"", editedAt:now}:{addedBy:WHO()||"", addedAt:now, archived:false});
      await put("content", cid, rec); renderContent(); }:null});
}
