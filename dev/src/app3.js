
/* ================= MISMO Mic'd Up ================= */
function tk(on, due, label){ return '<span class="tk'+(on?" on":(due?" due":""))+'" title="'+esc(label)+'">'+(on?"✓":"·")+'</span>'; }
function renderMicdup(){
  const el=$("#page-micdup"), t=T();
  const fri=nextDow(t,5), ep=epOn(fri), off=ep?"":micOff(fri);
  const lastFri = add(fri,-7), lastEp=epOn(lastFri);
  const eps=epsSorted();
  const ytDue=vals("episodes").filter(e=>owes(e)&&e.airDate&&e.airDate<=t&&!e.youtubeDone);
  const notRec=vals("episodes").filter(e=>e.airDate&&e.airDate>=t&&e.airDate<=add(t,14)&&!isRecorded(e));
  const liDue=vals("episodes").filter(e=>owes(e)&&liDate(e)&&liDate(e)<=add(t,6)&&!liClosed(e));
  const webMissing=vals("episodes").filter(e=>owes(e)&&e.youtubeDone&&!e.websiteDone);
  const slots=fridays(add(t,-21),12).filter(f=>{ if(f>=t) return true; const e=epOn(f); return !!(e && owes(e) && !(e.youtubeDone&&liClosed(e)&&e.websiteDone)); }).slice(0,9);  // past Fridays only while their episode still has work left
  const run = slots.map(f=>{ const e=epOn(f); const past=f<t;
    if(!e && micOff(f)) return '<tr class="slot off"><td><b>'+esc(fD(f))+'</b></td><td colspan="2"><span style="color:var(--ink-3)">No episode · '+esc(micOff(f))+'</span></td><td></td><td></td><td></td><td></td><td></td><td></td>'+(MU_PAUSED.spotify?'':'<td></td>')+'</tr>';
    if(!e) return '<tr class="click slot" data-new="'+f+'"><td><b>'+esc(fD(f))+'</b></td><td colspan="2">'+(f<MICDUP_START?'Before the new routine':'<span style="color:'+(past?"var(--bad)":"var(--ink-3)")+'">No episode yet · press to add it</span>')+'</td><td></td><td></td><td></td><td></td><td></td><td></td>'+(MU_PAUSED.spotify?'':'<td></td>')+'</tr>';
    const ed=editionFor(f);
    return '<tr class="click'+(past&&e.youtubeDone&&liClosed(e)?" past":"")+'" data-ep="'+esc(e.id)+'"><td><b>'+esc(fD(f))+'</b></td><td><b>'+esc(epTag(e))+'</b> '+esc(e.title||"")+'</td><td>'+esc(e.guests||"")+(e.company?'<span class="t2">'+esc(e.company)+'</span>':'')+'</td>'+
      '<td class="ck">'+tk(isRecorded(e), f<=add(t,7), e.recordDate?"Recorded "+fS(e.recordDate):isRecorded(e)?"Recorded":"Not recorded yet")+'</td><td class="ck">'+tk(e.captions, past, "Captions proofed and uploaded")+'</td>'+(MU_PAUSED.spotify?'':'<td class="ck">'+tk(e.spotifyDone, past, "On Spotify Friday 6:30 AM")+'</td>')+'</td><td class="ck">'+tk(e.youtubeDone, past, "On YouTube Friday afternoon")+'</td><td class="ck">'+tk(e.linkedinDone, liDate(e)<t, "MISMO LinkedIn Live Tuesday "+fS(liDate(e)))+'</td><td class="ck">'+tk(e.websiteDone, false, "On the website's episode list")+'</td><td>'+(ed?esc(MONL[+ed.month.slice(5)-1]):"—")+'</td></tr>';
  }).join("");
  const all = eps.map(e=>'<tr class="click" data-ep="'+esc(e.id)+'"><td class="n"><b>'+esc(e.num||"")+'</b></td><td>'+esc(e.title||"(title needed)")+(e.notes?'<span class="t2">'+esc(mdPlain(e.notes))+'</span>':'')+'</td><td>'+esc(e.guests||"")+(e.company?'<span class="t2">'+esc(e.company)+'</span>':'')+'</td><td>'+esc(e.airDate?fS(e.airDate):"—")+'</td><td class="ck">'+tk(e.youtubeDone,false,"YouTube")+'</td><td class="ck">'+tk(e.linkedinDone,false,"LinkedIn")+'</td><td class="ck">'+tk(e.websiteDone,false,"Website")+'</td></tr>').join("");
  el.innerHTML='<div class="phead"><div><div class="eyebrow">Weekly Podcast</div><h1>MISMO Mic\'d Up</h1><div class="sub">Recorded in Riverside a week or two ahead. Live Friday at 8:30 AM ET on Brian\'s LinkedIn'+(MU_PAUSED.spotify?'':' and Spotify (6:30 AM)')+', on YouTube that afternoon, MISMO\'s LinkedIn Live Tuesday at 1:00 PM ET, then the next MISMO Matters.</div></div><div class="tools"><a class="btn" href="https://www.youtube.com/@MISMOStandards/videos" target="_blank" rel="noopener">Open the Channel →</a><button class="btn pri" type="button" id="mu-new">+ Add Episode</button></div></div>'+
    '<div class="band"><div class="onair"><div><span class="lbl"><i></i>'+(ep?"On Air":off?"No Episode":"Open Slot")+' · Friday 8:30 AM ET</span><div class="epn">'+(ep?"Episode "+esc(ep.num||"?"):off?"Off This Week":"Episode "+(Math.max(0,...vals("episodes").map(e=>+e.num||0))+1))+'<small>'+esc(fD(fri))+'</small></div><div class="ept">'+esc(ep&&ep.title?ep.title:(ep?"Title to come":off?"No Mic\'d Up on "+off+". Next one runs "+fD(nextMicFri(fri))+".":"Waiting on the file and Brian\'s description"))+'</div><div class="epg">'+esc(ep?[ep.guests,ep.company].filter(Boolean).join(", "):off?"":"Press the first box below to add it")+'</div></div>'+waveHtml(!!ep)+'</div><div class="say" style="font-size:14.5px">'+(ep?'<em>Episode '+esc(ep.num||"?")+'</em>'+(ep.title?': '+esc(ep.title):'')+(ep.guests?' with '+esc(ep.guests):'')+'.':'<span class="hot">No episode is set for this Friday yet.</span> Add it once Brian sends the file and his description.')+(ytDue.length?' <span class="hot">'+ytDue.length+' episode'+(ytDue.length>1?"s":"")+' still need to go up on YouTube.</span>':'')+'</div><div class="tiles">'+
      '<button class="tile" type="button" data-tile="fri"><div class="v'+(ep||off?"":" hot")+'">'+(ep?esc(epTag(ep)):off?"No Episode":"Needed")+'</div><div class="k">This Friday</div><div class="s">'+esc(fS(fri))+(off&&!ep?" · "+esc(off):' · 8:30 AM ET')+'</div></button>'+
      '<div class="tile"><div class="v'+(notRec.length?" hot":"")+'">'+notRec.length+'</div><div class="k">Not Recorded Yet</div><div class="s">running in the next two weeks</div></div>'+
      '<div class="tile"><div class="v'+(ytDue.length?" hot":"")+'">'+ytDue.length+'</div><div class="k">Waiting for YouTube</div><div class="s">aired, not uploaded</div></div>'+
      '<div class="tile"><div class="v">'+liDue.length+'</div><div class="k">LinkedIn Posts Due</div><div class="s">Tuesday after each episode</div></div>'+
      '<div class="tile"><div class="v'+(webMissing.length?" hot":"")+'">'+webMissing.length+'</div><div class="k">Missing from Website</div><div class="s">on YouTube, not on the site\'s list</div></div>'+
      '<div class="tile"><div class="v">'+eps.length+'</div><div class="k">Episodes Logged</div><div class="s">'+(eps[0]?"latest: Ep "+esc(eps[0].num):"")+'</div></div>'+
    '</div></div>'+
    '<div class="flow"><div class="st"><div class="when">1–2 Weeks Ahead</div><b>Recorded</b><small>Brian records with the guest in Riverside</small></div>'+
      '<div class="st"><div class="when">Friday · 8:30 AM ET</div><b>Live</b><small>LinkedIn Live on Brian\'s profile'+(MU_PAUSED.spotify?'':'; Spotify at 6:30 AM')+'</small></div>'+
      '<div class="st"><div class="when">Friday Afternoon</div><b>YouTube</b><small>Upload with Brian\'s description and proofed captions</small></div>'+
      '<div class="st"><div class="when">Tuesday · 1:00 PM ET</div><b>MISMO LinkedIn Live</b><small>Streamed from Riverside to MISMO\'s page, once Amy approves the wording</small></div>'+
      '<div class="st"><div class="when">Next MISMO Matters</div><b>Mic\'d Up Section</b><small>Listed automatically once it\'s on YouTube</small></div></div>'+
    kitCardHtml()+
    '<div class="card"><div class="ch"><h2>The Weekly Run</h2><span class="note">Recorded · Captions · '+(MU_PAUSED.spotify?'':'Spotify · ')+'YouTube · LinkedIn · Website</span></div><div class="tw" tabindex="0"><table class="t"><thead><tr><th>Friday</th><th>Episode</th><th>Guest</th><th class="ck">Recorded</th><th class="ck">Captions</th>'+(MU_PAUSED.spotify?'':'<th class="ck">Spotify</th>')+'<th class="ck">YouTube</th><th class="ck">LinkedIn</th><th class="ck">Website</th><th>MISMO Matters</th></tr></thead><tbody>'+run+'</tbody></table></div></div>'+
    '<div class="card"><div class="ch"><h2>All Episodes</h2><span class="cnt">'+eps.length+'</span></div>'+(all?'<div class="tw" tabindex="0"><table class="t"><thead><tr><th class="n">Ep</th><th>Title</th><th>Guest</th><th>Friday</th><th class="ck">YouTube</th><th class="ck">LinkedIn</th><th class="ck">Website</th></tr></thead><tbody>'+all+'</tbody></table></div>':'<div class="empty">'+(LIVE&&!LOADED.has("episodes")?"Loading episodes…":"No episodes logged yet. Add the first one above.")+'</div>')+'</div>';
  $("#mu-new",el).onclick=()=>newEpisode(nextMicFri(fri));
  $$("[data-ep]",el).forEach(r=>r.onclick=()=>openEpisode(r.dataset.ep));
  $$("[data-new]",el).forEach(r=>r.onclick=()=>newEpisode(r.dataset.new));
  const tf=$('[data-tile="fri"]',el); if(tf) tf.onclick=()=>ep?openEpisode(ep.id):newEpisode(nextMicFri(fri));
  wireKit(el);
}
/* recorded: the date it was recorded (filled in when the video lands in the folder), or the files are in, or it's up */
function isRecorded(e){ return !!((e.recordDate && e.recordDate<=T()) || e.fileIn || e.youtubeDone); }
function newEpisode(fri){
  const season = Math.max(1,...vals("episodes").map(e=>+e.season||1));
  const max = Math.max(0,...vals("episodes").filter(e=>(+e.season||1)===season).map(e=>+e.num||0));
  openEpisode(null, {num:max+1, season:String(season), airDate:fri, linkedinDate:add(fri,4)});
}
function openEpisode(id, seed){
  const e = id ? Object.assign({}, S.episodes[id]) : Object.assign({}, seed||{});
  const ed = e.airDate ? editionFor(e.airDate) : null;
  const fields=[
    {sec:"The Episode"},
    {k:"num",label:"Episode Number",type:"number"},
    {k:"season",label:"Season",type:"select",opts:[["1","Season 1"],["2","Season 2"],["3","Season 3"]]},
    {k:"airDate",label:"Friday It Runs",type:"date"},
    {k:"title",label:"Title",wide:true,ph:"e.g. Beyond the Next Loan: Building Trust, Community, and Influence"},
    {k:"guests",label:"Guests",ph:"e.g. Steve Manente and Mike Hallman"},
    {k:"company",label:"Company",ph:"e.g. DocsDirect"},
    {sec:"Sponsor Guest"},
    {k:"_sponsor",type:"html",html:()=>sbPickerHtml(e,"micdup")},
    ...(MU_PAUSED.guest?[]:[{sec:"Guest and Run of Show"},
    {k:"guestEmail",label:"Guest's Email",ph:"For the guest form and the share kit"},
    {k:"_guest",type:"html",html:()=>guestPaneHtml(id?S.episodes[id]:e, id)},
    {k:"runOfShow",label:"Run of Show",type:"rich",rows:9,ph:"Drafted from the guest's answers, for Brian to use as his guide"}]),
    {k:"_folder",type:"html",html:()=>e.spFolder?'<div class="ro">Episode folder in SharePoint: <a href="'+esc(spFolderUrl(e.spFolder))+'" target="_blank" rel="noopener">'+esc(e.spFolder.split("/").pop())+' ↗</a></div>':'<div class="ro">The SharePoint folder is made automatically once the episode has a number.</div>'},
    /* only on the older episodes that came from Brian's Google Drive (the kit does this now) */
    ...(!(e.fileUrl||e.bvDescription)?[]:[{sec:"From Brian (Older Episodes)"},
    {k:"_paste",type:"html",html:()=>'<label class="flabel" for="ep-paste">Paste Brian\'s Message</label><textarea id="ep-paste" rows="3" placeholder="Paste the whole message from Teams. The Google Drive link and his description are pulled out for you."></textarea><span class="hint" id="ep-paste-msg"></span>'},
    {k:"fileUrl",label:"Episode File (Google Drive Link)",type:"url",ph:"https://drive.google.com/…",wide:true},
    {k:"fileIn",label:"File received from Brian",type:"cb"},
    {k:"bvDescription",label:"Brian's Description",type:"textarea",rows:7,ph:"Paste Brian's description. It goes on YouTube as is, and the LinkedIn post is written from it."}]),
    ...(MU_PAUSED.spotify?[]:[{sec:"Spotify · Friday 6:30 AM"},
    {k:"spotifyDone",label:"On Spotify",type:"cb"},
    {k:"spotifyUrl",label:"Spotify Link",type:"url",ph:"https://open.spotify.com/episode/…"}]),
    {sec:"YouTube · Friday Afternoon"},
    {k:"captions",label:"Captions uploaded and names proofed (MISMO spelled right, no burned-in captions)",type:"cb",wide:true},
    {k:"youtubeDone",label:"Posted to YouTube",type:"cb"},
    {k:"youtubeUrl",label:"YouTube Link",type:"url",ph:"https://www.youtube.com/watch?v=…"},
    {sec:"MISMO LinkedIn Live · Tuesday 1:00 PM ET"},
    {k:"_cx",type:"html",html:()=>id?cxBox("ep",id,"LinkedIn Post"):""},
    {k:"linkedinDate",label:"LinkedIn Post Date",type:"date",hint:"The Tuesday after the episode"},
    {k:"linkedinTime",label:"Time",ph:"e.g. 1:00 PM ET"},
    {k:"linkedinDone",label:"Posted on LinkedIn",type:"cb"},
    {k:"linkedinUrl",label:"LinkedIn Link",type:"url",hint:"Filled in by itself once the LinkedIn page read finds it"},
    {k:"_liwords",type:"html",html:()=>'<div class="ro">The LinkedIn Live wording is written, sent to Amy and approved in the YouTube Kit on this page.</div>'},
    /* filled in by themselves: YouTube once a day, LinkedIn a few times a day (Nov 29, 2026: shown, not typed) */
    {sec:"Results"},
    {k:"_ytv",label:"YouTube Views",type:"ro",get:d=>ytStat(d,"views")?rsN(ytStat(d,"views")):"—"},{k:"_ytl",label:"YouTube Likes",type:"ro",get:d=>ytStat(d,"likes")?rsN(ytStat(d,"likes")):"—"},
    {k:"_ytw",label:"Watch Time (Hours)",type:"ro",get:d=>+d.watchHours?rsN(d.watchHours):"—"},
    ...(MU_PAUSED.spotify?[]:[{k:"spotifyPlays",label:"Spotify Plays",type:"number"}]),
    {k:"_lii",label:"LinkedIn Impressions",type:"ro",get:d=>+d.liImpressions?rsN(d.liImpressions):"—"},{k:"_lic",label:"LinkedIn Clicks",type:"ro",get:d=>+d.liClicks?rsN(d.liClicks):"—"},{k:"_lir",label:"LinkedIn Reactions",type:"ro",get:d=>+d.liReactions?rsN(d.liReactions):"—"},
    {sec:"Website and MISMO Matters"},
    {k:"websiteDone",label:"On the website's Mic'd Up list",type:"cb"},
    {k:"_ed",type:"html",html:()=>'<div class="ro">'+(ed?"Lands in the "+esc(monthName(ed.month))+" MISMO Matters (goes out "+esc(fS(ed.dates.publish))+")":"No MISMO Matters edition covers this date yet.")+'</div>'},
    {k:"notes",label:"Notes",type:"rich",rows:2}
  ];
  const nid = id || uid("ep");
  openPane({eye:"MISMO Mic'd Up", title: e.num?(epWord(e)+(e.title?": "+e.title:"")):"New Episode", fields, data:e,
    save:async v=>{ if(!v.linkedinDate && v.airDate) v.linkedinDate=add(v.airDate,4); const sp=sbRead($("#pane-body"), e); if(sp) Object.assign(v, sp); const r=Object.assign({},e,v); if(r.linkedinUrl && !r.linkedinDone && liDate(r) && liDate(r)<=T()) r.linkedinDone=true; await put("episodes",nid,r); sbSoon(); },
    del: id ? async()=>remove("episodes",id) : null,
    after:b=>{ wireCx(b); if(!MU_PAUSED.guest) wireGuestPane(b, id); sbWirePicker(b, e, "");
      const pa=$("#ep-paste",b); if(pa) pa.addEventListener("input",()=>{ const txt=pa.value; const urls=txt.match(/https?:\/\/[^\s<>"')\]]+/g)||[]; const drive=urls.find(u=>/drive\.google|docs\.google|sharepoint|onedrive|1drv/.test(u))||urls[0];
        const msg=$("#ep-paste-msg",b); let said=[];
        if(drive){ $("#f-fileUrl",b).value=drive; $("#f-fileIn",b).checked=true; said.push("file link"); }
        const rest=txt.replace(/https?:\/\/[^\s<>"')\]]+/g,"").replace(/[ \t]+\n/g,"\n").trim();
        const desc=$("#f-bvDescription",b); if(rest.length>40 && !desc.value.trim()){ desc.value=rest; said.push("description"); }
        const m=txt.match(/ep(?:isode)?\.?\s*#?\s*(\d{1,3})/i); if(m && !$("#f-num",b).value) $("#f-num",b).value=m[1];
        msg.textContent = said.length ? "Pulled in the "+said.join(" and ")+". Check them, then Save." : "No link found in that text."; if(PANE) PANE.dirty=true; }); }
  });
}
async function draftLinkedIn(b){
  const msg=$("#ep-draft-msg",b), desc=$("#f-bvDescription",b).value.trim(), title=$("#f-title",b).value.trim(), num=$("#f-num",b).value, guests=$("#f-guests",b).value, co=$("#f-company",b).value, url=$("#f-youtubeUrl",b).value.trim();
  if(!desc){ msg.textContent="Paste Brian's description first."; return; }
  msg.textContent="Writing…";
  try{
    const r = await SAMPLE("Write a LinkedIn post for MISMO's company page (MISMO is the Mortgage Industry Standards Maintenance Organization) announcing a new episode of the weekly podcast MISMO Mic'd Up. "+
      "Base it on the host's description below, but write in MISMO's institutional voice, not first person as Brian. 90 to 150 words. One short hook line, two or three sentences on what listeners learn, tag-style mentions written plainly (no @), then a line driving people to watch on YouTube with the link. Add 3 to 5 relevant hashtags including #MISMOMicdUp. American spelling. Plain text only, no markdown.\n\n"+
      "Episode "+num+": "+title+"\nGuests: "+guests+(co?", "+co:"")+"\nYouTube link: "+(url||"[YouTube link]")+"\n\nBrian's description:\n"+desc, {modelTier:"default", onText:({text})=>{ $("#f-linkedinCopy",b).value=text; }});
    $("#f-linkedinCopy",b).value = r.text.trim(); if(PANE) PANE.dirty=true; msg.textContent="Drafted. Read it over, then Save.";
  }catch(e){ msg.textContent = e.code==="not_granted" ? "Claude drafting isn't allowed on this page." : "Couldn't draft: "+(e.message||e.code); }
}

/* ================= generic items (LinkedIn, YouTube, Mailchimp, Summit, Setup) ================= */
function pieceFields(ch){
  if(ch==="guest" && typeof gsFields==="function") return gsFields();   /* podcasts and webinars we're invited to (app44.js) */
  const base=[{sec:"The Item"},
    {k:"title",label:ch==="mailchimp"?"Campaign / Subject Line":ch==="email"?"Subject Line":ch==="setup"?"What Needs Doing":ch==="campaign"?"What It Is":"Title",wide:true},
    /* any item can be part of a small campaign (FRAME V2.0, the elections, summit comms); optional */
    ...(ch!=="setup"?[{k:"campaign",label:"Part of a Campaign",wide:true,ph:"Optional, e.g. FRAME V2.0 Announcement",list:campNames(),hint:"Pick one already started or type a new name. Everything with the same campaign lists together, and Show > Campaigns shows it on the calendar."}]:[]),
    ...(ch==="campaign"?[{k:"via",label:"Where It Goes",type:"select",opts:CAMP_VIA,blank:true}]:[]),
    {k:"date",label:ch==="linkedin"?"Post Date":(ch==="mailchimp"||ch==="email")?"Send On":"Date",type:"date"},
    {k:"owner",label:"Owner",type:"select",opts:PEOPLE,blank:true},
    {k:"status",label:"Status",type:"select",opts:Object.entries(PSTAT).map(([v,[l]])=>[v,l])},
    {k:"channel",label:"Channel",type:"select",opts:Object.entries(CH).filter(([k])=>!["micdup","news","orders"].includes(k) && (!["setup","community","request","other","youtube","campaign","guest"].includes(k) || k===ch))}];
  /* Nov 29, 2026 (Jonna: trim what isn't used): no Post Time or automatic posting (never used; posts go up by hand),
     and the kinds that mean something here: Mic'd Up, MISMO Matters, In the News (goes in the newsletter), Sponsor
     Highlight (counts for the sponsor), Summit, Other. A post that already has another kind keeps it (openPiece). */
  if(ch==="campaign") base.splice(base.findIndex(f=>f.k==="channel"),1);   /* Where It Goes is its channel; no half-empty row */
  if(ch==="linkedin") base.push({k:"kind",label:"Kind of Post",type:"select",opts:LI_KINDS});
  if(ch==="summit") base.push({k:"summit",label:"Summit",type:"select",opts:SUMMITS.map(s=>[s.id,s.name])},{k:"phase",label:"When",type:"select",opts:[["before","Before the Summit"],["at","At the Summit"],["after","After the Summit"]]},{k:"via",label:"Where It Goes",type:"select",opts:SUMMIT_VIA});
  if(ch==="mailchimp") base.push({k:"sendTime",label:"Send Time",ph:"e.g. 10:00 AM ET"},{k:"audience",label:"Audience",ph:"e.g. Compliance list, Tech list"});
  /* a Personal Email (Amy, Dec 10, 2026): an email someone sends from their own mailbox, not through Mailchimp or Higher Logic */
  if(ch==="email") base.push({k:"from",label:"From",type:"select",opts:PEOPLE,blank:true,hint:"Whose mailbox it goes out from"},{k:"audience",label:"To",ph:"e.g. Sponsor contacts, the Board, one person"});
  if(ch==="events") base.push({k:"eventName",label:"Event",ph:"e.g. MBA Annual Convention"},{k:"eventLink",label:"Event Link",type:"url",ph:"https://…"});
  if(ch==="matters") base.push({k:"edition",label:"Edition",type:"select",opts:editionsSorted().filter(e=>!e.archived).map(e=>[e.id,monthName(e.month)]),blank:true});
  if(ch==="youtube") base.push({k:"kind",label:"Kind of Video",type:"select",opts:["FRAME","MISMO Initiatives Series","Webinar Recording","Summit","Special Content","Other"]});
  if(ch!=="setup") base.push({sec:"Copy and Links"},{k:"copy",label:(ch==="mailchimp"||ch==="email")?"Email Copy":"Copy",type:(ch==="linkedin"||ch==="youtube")?"textarea":"rich",rows:7},(ch==="mailchimp"?{k:"reviewLink",label:"Review Link",type:"url",ph:"Paste the Mailchimp preview or share link",hint:"Where the reviewer can open the campaign and look it over before it sends. It shows as a Review button on the Mailchimp page."}:{k:"link",label:"Link It Points To",type:"url"}),{k:"postedUrl",label:ch==="linkedin"?"Link to the Live Post":ch==="mailchimp"?"Link to the Sent Campaign":"Link Once Live",type:"url"},{k:"imageNote",label:"Image",ph:"Where the image is, or reuse from a MISMO Matters section"});
  /* LinkedIn's numbers come in by themselves from the LinkedIn page read (or the export, if it ever stops): shown, not typed */
  if(ch==="linkedin") base.push({sec:"Results"},...[["impressions","Impressions"],["clicks","Clicks"],["reactions","Reactions"],["comments","Comments"],["reposts","Reposts"]].map(([k,l])=>({k:"_"+k,label:l,type:"ro",get:d=>d[k]!=null&&d[k]!==""?rsN(d[k]):"—"})));
  if(ch==="youtube") base.push({sec:"Results"},{k:"views",label:"Views",type:"number"},{k:"watchHours",label:"Watch Time (Hours)",type:"number"});
  if(ch==="community") base.push({sec:"Results"},{k:"views",label:"Views",type:"number"},{k:"replies",label:"Replies",type:"number"});
  if(ch==="mailchimp") base.push({sec:"Results"},{k:"sent",label:"Sent To",type:"number"},{k:"opens",label:"Unique Opens",type:"number",hint:"Real people: the opened count on Mailchimp's report screen, bot filtering on"},{k:"clicks",label:"Unique Clicks",type:"number",hint:"Real people: the clicked count, bot filtering on"},{k:"unsubs",label:"Unsubscribes",type:"number"},{k:"opensAll",label:"Opens Counting Bots",type:"number",hint:"Filled in from Mailchimp automatically"},{k:"clicksAll",label:"Clicks Counting Bots",type:"number",hint:"Filled in from Mailchimp automatically"});
  if(ch!=="linkedin" && ch!=="campaign") base.push({sec:"Also Use It In"},{k:"touch",label:"Other places this goes",type:"checks",opts:[["matters","MISMO Matters"],["linkedin","LinkedIn"],["youtube","YouTube"],["mailchimp","Mailchimp"],["website","Website"]]});
  base.push({k:"notes",label:"Notes",type:"rich",rows:3});
  return base;
}
const LI_KINDS=["Mic'd Up","MISMO Matters","In the News","Sponsor Highlight","Summit","Other"];
/* Campaigns (Amy, Nov 30, 2026: "indicate if it's email, MISMO LI, Brian LI, Amy LI, Vieaux Point, Crisman, MISMO Connect
   email, MISMO Matters") */
/* where a campaign item goes, in Amy's order */
const CAMP_VIA=["Email","MISMO LinkedIn","Brian LinkedIn","Amy LinkedIn","Vieaux Point","Crisman","MISMO Connect Email","MISMO Matters","Webinar","Panel","Press Release"];   /* the last three: Amy, Dec 1, 2026 */
/* each campaign's color on the calendar (Amy, Dec 1, 2026: "Can each campaign have a different color?"; Jonna: "auto color
   select, but also give her an option to color pick"). Picked colors are kept in settings/campaign-colors {colors:{name:hex}};
   otherwise one of these, chosen by the campaign's name, so it stays the same every time. */
const CAMP_PAL=["#2477b8","#eb6834","#1baf7a","#eda100","#e87ba4","#008300","#7b5cd6","#c0392f","#0f8f8a","#8a6d3b"];
function campPicked(name){ const c=((S.settings["campaign-colors"]||{}).colors||{})[campKey(name)]; return /^#[0-9a-f]{6}$/i.test(c||"") ? c : ""; }
function campColor(name){ const k=campKey(name); if(!k) return ""; const p=campPicked(name); if(p) return p; let h=0; for(const ch of k) h=(h*31+ch.charCodeAt(0))>>>0; return CAMP_PAL[h%CAMP_PAL.length]; }
async function setCampColor(name, color){ const k=campKey(name); if(!k) return; const cur=Object.assign({}, (S.settings["campaign-colors"]||{}).colors||{}); if(color) cur[k]=color; else delete cur[k]; await put("settings","campaign-colors",{colors:cur}); if(TAB==="overview") renderOverview(); }
const campKey=n=>String(n||"").trim().toLowerCase();
/* campaign names in use, the most recent first */
function campNames(){ const seen={}; vals("pieces").filter(p=>String(p.campaign||"").trim()).sort((a,b)=>String(b.date||"").localeCompare(String(a.date||""))).forEach(p=>{ const k=campKey(p.campaign); if(!seen[k]) seen[k]=String(p.campaign).trim(); }); return Object.values(seen); }
const campWhere=x=>x.channel==="campaign" ? (x.via||"Campaign") : x.channel==="linkedin" ? "MISMO LinkedIn" : (CH[x.channel]||"Item");
/* everything in one campaign, by date, shown at the top of each of its items */
function campBox(p){
  if(!p.id || !String(p.campaign||"").trim()) return '';
  const all=vals("pieces").filter(x=>campKey(x.campaign)===campKey(p.campaign)).sort((a,b)=>String(a.date||"").localeCompare(String(b.date||"")));
  const col=campColor(p.campaign), picked=!!campPicked(p.campaign);
  return '<div class="campbox"><div class="cb-h"><i class="dot" style="background:'+esc(col)+'"></i><b>Everything in '+esc(String(p.campaign).trim())+'</b><span>'+all.length+' item'+(all.length===1?'':'s')+'</span>'+
    '<label class="cb-col" title="This campaign\'s color on the calendar">Color <input type="color" data-campcol value="'+esc(col)+'"></label>'+(picked?'<button class="btn sm" type="button" data-campauto>Automatic Color</button>':'')+
    '<button class="btn sm" type="button" data-campadd="1">+ Add to This Campaign</button></div>'+
    '<div class="cb-l">'+all.map(x=>'<button type="button" class="cb-r'+(x.id===p.id?' on':'')+(pClosed(x)?' past':'')+'" data-campgo="'+esc(x.id)+'"><span>'+esc(fS(x.date)||"No date")+'</span><span>'+esc(campWhere(x))+'</span><span>'+esc(x.title||"Untitled")+'</span><span>'+chip(PSTAT,x.status||"idea")+'</span></button>').join("")+'</div></div>';
}
/* Item Type changed on a new item: redraw the panel for that kind, keeping what's been typed */
function wireType(b){
  const sel=$("#f-_type",b); if(!sel) return;
  sel.onchange=()=>{ const g=k=>{ const e=$("#f-"+k,b); return e ? String(e.value||"").trim() : ""; };
    const keep={}; ["title","campaign","owner","status"].forEach(k=>{ const v=g(k); if(v) keep[k]=v; });
    const d=parseDateIn(g("date")); if(d) keep.date=d;
    newOfType(sel.value, keep); };
}
function newPiece(ch, seed){ openPiece(null, Object.assign({channel:ch, status:ch==="setup"?"draft":"idea", date:T()}, seed||{})); }
function openPiece(id, seed){
  const p = id ? Object.assign({}, S.pieces[id]) : Object.assign({}, seed);
  const ch = p.channel||"other"; const nid=id||uid("p");
  /* a new item from + New Item: Item Type first; with none picked yet, only what every kind has */
  const isNew=!id && !!p._new, untyped=isNew && !p.channel;
  p._type = untyped ? "" : ch;
  const typeLabel=(NEW_TYPES().find(c=>c[0]===p._type)||[])[1]||"";
  const typeField={k:"_type",label:"Item Type",type:"select",wide:true,blank:untyped,opts:NEW_TYPES(),hint:untyped?"Pick what this is, and its details appear below.":""};
  if(untyped){
    const flds=[{sec:"The Item"},typeField,{k:"title",label:"What It Is",wide:true},
      {k:"campaign",label:"Part of a Campaign",wide:true,ph:"Optional, e.g. FRAME V2.0 Announcement",list:campNames()},
      {k:"date",label:"Date",type:"date"},{k:"owner",label:"Owner",type:"select",opts:PEOPLE,blank:true},{k:"status",label:"Status",type:"select",opts:Object.entries(PSTAT).map(([v,[l]])=>[v,l])}];
    openPane({eye:"New Item", title:"New Item", fields:flds, data:p, after:b=>wireType(b), save:async()=>{ toast("Pick the Item Type first.", 3500); throw new Error("type"); }});
    return;
  }
  const cxWhat = ch==="linkedin"?"This Post":ch==="mailchimp"?"This Campaign":"This Item";
  const fields = (id && ch!=="guest" ? [{k:"_cx",type:"html",html:()=>cxBox("piece",id,cxWhat)}] : []).concat(id && String(p.campaign||"").trim() ? [{k:"_camp",type:"html",html:()=>campBox(Object.assign({id},p))}] : []).concat(pieceFields(ch));
  /* the picture: upload one or pick from the Image Library (Jonna, Nov 30, 2026), as on a MISMO Matters section.
     "Where the image is" stays only on items that already have a note in it. */
  const imgDoc={imageLib:p.imageLib||"", imageId:p.imageId||"", month:(curEdition()||{}).id||""};
  const ni=fields.findIndex(f=>f.k==="imageNote");
  if(ni>=0){ fields.splice(ni,0,{k:"_img",label:"Image",type:"html",html:()=>imageField(imgDoc, "Uploading adds the picture to the Image Library too, so it can be reused.")}); if(!p.imageNote) fields.splice(ni+1,1); }
  if(isNew){ fields.splice(fields.findIndex(f=>f.sec==="The Item"||f.sec==="The Invitation")+1,0,typeField);   /* right under "The Item" */
    /* Item Type says what it is, so the Channel box isn't repeated */
    const ci=fields.findIndex(f=>f.k==="channel"); if(ci>=0) fields.splice(ci,1); }
  /* on a Campaign item, the campaign's name is the point */
  if(ch==="campaign"){ const cf=fields.find(f=>f.k==="campaign"); if(cf){ cf.label="Campaign"; cf.ph="e.g. FRAME V2.0 Announcement"; } }
  /* an item for one of the other channels keeps a channel no longer in the list */
  const vf=fields.find(f=>f.k==="via"); if(vf && p.via && !vf.opts.includes(p.via)) vf.opts=vf.opts.concat([p.via]);
  /* a post that already has a kind no longer in the list (from a MISMO Matters section, or an older choice) keeps it */
  const kf=fields.find(f=>f.k==="kind" && f.type==="select"); if(kf && p.kind && !kf.opts.some(o=>(Array.isArray(o)?o[0]:o)===p.kind)) kf.opts=kf.opts.concat([p.kind]);
  /* the sponsor this post recognizes, for the Sponsorship Portal's benefits (Nov 21, 2026): Sponsor Highlight posts and
     the Summits sponsor thank-you post */
  const sbCan = ch==="linkedin" || (ch==="summit" && /sponsor/i.test(p.title||""));
  if(sbCan){ const at=fields.findIndex(f=>f.sec==="Copy and Links"); fields.splice(at<0?fields.length:at, 0, {sec:"Sponsor"}, {k:"_sponsor",type:"html",html:()=>sbPickerHtml(p,"linkedin")}); }
  const sbShow=b=>{ const box=$("#sb-pick",b); if(!box) return; const k=$("#f-kind",b), via=$("#f-via",b);
    const on = ch==="linkedin" ? (k && k.value==="Sponsor Highlight") : (!via || via.value==="LinkedIn");
    box.hidden=!on; const sec=box.closest(".field"); const head=sec && sec.parentElement && sec.parentElement.previousElementSibling; if(sec) sec.hidden=!on; if(head && head.classList.contains("fsec")) head.hidden=!on; };
  openPane({eye:ch==="campaign"?"Campaign":CH[ch]||"Item", title:p.title||(id?"Untitled":ch==="guest"?"New Invitation":"New "+(typeLabel||(CH[ch]&&ch!=="setup"?CH[ch]+" Item":"Setup Item"))), fields, data:p,
    after:b=>{ wireCx(b); if(isNew) wireType(b); if(ch==="guest" && typeof gsWireKind==="function") gsWireKind(b);
      if($("#f-_img",b)) wireImage(b, imgDoc, v=>{ imgDoc.imageId=v; }, {tags:{campaign:IMG_CAMP[ch]&&ch!=="events"?ch:"other"}, note:"Uploading adds the picture to the Image Library too, so it can be reused.", what:"this item"});
      { $$("[data-campgo]",b).forEach(x=>x.onclick=()=>{ if(x.dataset.campgo!==id) openPiece(x.dataset.campgo); });
        const redrawCamp=()=>{ const box=$("#f-_camp",b); if(box){ box.innerHTML=campBox(Object.assign({id},p)); wireCampColor(); } };
        const wireCampColor=()=>{ const ci=$("[data-campcol]",b), au=$("[data-campauto]",b);
          if(ci){ ci.addEventListener("input",e=>e.stopPropagation()); ci.onchange=async()=>{ await setCampColor(p.campaign, ci.value); toast("Campaign color saved"); redrawCamp(); }; }
          if(au) au.onclick=async()=>{ await setCampColor(p.campaign, ""); toast("Campaign color set back to automatic"); redrawCamp(); };
          $$("[data-campgo]",b).forEach(x=>x.onclick=()=>{ if(x.dataset.campgo!==id) openPiece(x.dataset.campgo); });
          const ca2=$("[data-campadd]",b); if(ca2) ca2.onclick=()=>{ if(PANE) PANE.dirty=false; openNew("", {campaign:String(p.campaign||"").trim()}); }; };
        wireCampColor();
        const ca=$("[data-campadd]",b); if(ca) ca.onclick=()=>{ if(PANE) PANE.dirty=false; openNew("", {campaign:String(p.campaign||"").trim()}); }; }
      if(sbCan){ sbShow(b); const k=$("#f-kind",b), via=$("#f-via",b); if(k) k.addEventListener("change",()=>sbShow(b)); if(via) via.addEventListener("change",()=>sbShow(b)); sbWirePicker(b, p, ch==="summit"?sbSummitName(p.summit):""); } },
    save:async v=>{ if(ch==="guest"){ v.invite=GSTAT[v.invite]?v.invite:gsStat(p); if(v.invite==="scheduled" && v.kind!=="Webinar") v.invite="accepted"; v.status=GS_TO_P[v.invite]; }
      if(ch==="linkedin"){ if(p.autoPost) v.autoPost=false; if(v.status==="staged") v.status="ready"; }
      if(sbCan){ const sp=sbRead($("#pane-body"), p); if(sp) Object.assign(v, sp); }
      if(v.status==="done" && p.status!=="done") v.postedBy=WHO();
      const rec=Object.assign({},p,v,{imageLib:imgDoc.imageLib||"", imageId:imgDoc.imageId||""}); delete rec._new; delete rec._type;
      await put("pieces",nid,rec); sbSoon(); },
    del: id ? async()=>remove("pieces",id) : null });
}
function pieceRows(list, cols){
  return list.map(p=>'<tr class="click'+(pClosed(p)?" past":"")+(p.status==="canceled"?" cxrow":"")+'" data-pc="'+esc(p.id||"")+'"'+(p._ep?' data-epi="'+esc(p._ep)+'"':'')+(p._sec?' data-sec="'+esc(p._sec)+'"':'')+'><td><b>'+esc(fD(p.date))+'</b>'+(p.date&&pOpen(p)&&p.date<T()?'<span class="t2" style="color:var(--bad)">past due</span>':'')+'</td><td>'+esc(p.title||"Untitled")+(cols.includes("review")&&p.reviewLink?' <a class="revlink" href="'+esc(p.reviewLink)+'" target="_blank" rel="noopener" data-stop="1">Review ↗</a>':'')+(p.status==="canceled"&&p.cancelReason?'<span class="t2 cxwhy">Canceled: '+esc(p.cancelReason.slice(0,120))+'</span>':p.notes?'<span class="t2">'+esc(mdPlain(p.notes).slice(0,90))+'</span>':'')+'</td>'+
    (cols.includes("kind")?'<td>'+esc(p.kind||p.via||"")+'</td>':'')+(cols.includes("aud")?'<td>'+esc(p.audience||"")+'</td>':'')+
    '<td>'+esc(p.owner||"")+'</td><td>'+chip(PSTAT,p.status||"idea")+'</td>'+
    (cols.includes("stats")?'<td class="n">'+(p.sent&&p.opens!=null&&p.opens!==""?pct((+p.opens||0)/p.sent):"—")+'</td><td class="n">'+(p.sent&&p.opens!=null&&p.opens!==""?pct((+p.clicks||0)/p.sent):"—")+'</td>':'')+'</tr>').join("");
}
function wirePieceRows(el){
  $$("a[data-stop]",el).forEach(a=>a.addEventListener("click",e=>e.stopPropagation()));
  $$("tr[data-pc]",el).forEach(r=>r.onclick=()=>{ if(r.dataset.epi) openEpisode(r.dataset.epi); else if(r.dataset.sec){ const [m,k]=r.dataset.sec.split("__"); openSection(S.editions[m],k); } else openPiece(r.dataset.pc); });
}

/* ================= LinkedIn ================= */
function renderLinkedin(){
  const el=$("#page-linkedin"), t=T(), wk=add(t,6);
  const own=vals("pieces").filter(p=>p.channel==="linkedin" && !liIsDay(p));
  const fromEp=vals("episodes").filter(e=>liDate(e) && (owes(e)||liDone(e))).map(e=>({id:"", _ep:e.id, date:liDate(e), title:"Mic'd Up "+epWord(e)+(e.title?": "+e.title:""), kind:"Mic'd Up", owner:"Vanessa", cancelReason:e.liCancelReason||"", status:liDone(e)?"done":e.liCanceled?"canceled":(e.linkedinAuto&&e.linkedinCopy?"staged":(e.linkedinCopy?"ready":(e.bvDescription?"draft":"idea"))), notes:e.linkedinCopy?"":"Written from Brian's description"}));
  const fromSum=vals("pieces").filter(p=>p.channel==="summit" && p.via==="LinkedIn");
  const all=own.concat(fromEp).concat(fromSum);
  const upcoming=all.filter(p=>pOpen(p) && p.date && p.date<=add(t,45)).sort((a,b)=>a.date<b.date?-1:1);
  const posted=all.filter(p=>pClosed(p)).sort((a,b)=>a.date<b.date?1:-1).slice(0,15);
  const thisWeek=all.filter(p=>pOpen(p)&&p.date>=t&&p.date<=wk).length;
  const noCopy=all.filter(p=>p.status==="idea").length;
  const postedMonth=all.filter(p=>p.status==="done"&&p.date&&p.date.slice(0,7)===t.slice(0,7)).length;
  const ed=curEdition(); const reuse = ed ? edSections(ed).filter(s=>s.on && s.doc.reuse && s.doc.reuse.linkedin) : [];
  const newsTodo = newsAll().filter(n=>!n.linkedinDone && n.date>=add(t,-30)).sort((a,b)=>a.date<b.date?1:-1);
  const certWait = typeof cpWaiting==="function" ? cpWaiting().length : 0;   /* new certifications waiting to be scheduled (CN-153) */
  el.innerHTML='<div class="phead"><div><div class="eyebrow">MISMO Company Page</div><h1>LinkedIn</h1><div class="sub">Tuesday Mic\'d Up posts, MISMO in the News, summit pushes and anything reused from MISMO Matters.</div></div><div class="tools"><button class="btn pri" type="button" id="li-new">+ New Post</button></div></div>'+mnCard("li")+
    '<div class="band">'+linkedinHero(all)+'<div class="say">'+(thisWeek?'<em>'+thisWeek+' post'+(thisWeek>1?"s":"")+'</em> going up this week. ':'Nothing is set for this week yet. ')+(newsTodo.length?newsTodo.length+' news mention'+(newsTodo.length>1?"s haven't":" hasn't")+' been shared yet. ':'')+(certWait?certWait+' new certification'+(certWait>1?'s are':' is')+' waiting to be scheduled.':'')+'</div><div class="tiles">'+
      '<div class="tile"><div class="v sky">'+thisWeek+'</div><div class="k">Posting This Week</div><div class="s">through '+esc(fS(wk))+'</div></div>'+
      '<div class="tile"><div class="v">'+upcoming.length+'</div><div class="k">Coming Up</div><div class="s">next six weeks</div></div>'+
      '<div class="tile"><div class="v'+(noCopy?" hot":"")+'">'+noCopy+'</div><div class="k">Waiting on Copy</div><div class="s">still at the idea stage</div></div>'+
      '<div class="tile"><div class="v">'+postedMonth+'</div><div class="k">Posted This Month</div><div class="s">'+esc(MONL[today().getMonth()])+'</div></div>'+
      '<div class="tile"><div class="v'+(certWait?" hot":"")+'">'+certWait+'</div><div class="k">New Certifications</div><div class="s">waiting to be scheduled</div></div>'+
    '</div></div>'+
    '<div class="card"><div class="ch"><h2>Coming Up</h2><span class="cnt">'+upcoming.length+'</span></div>'+(upcoming.length?'<div class="tw" tabindex="0"><table class="t"><thead><tr><th>Date</th><th>Post</th><th>Kind</th><th>Owner</th><th>Status</th></tr></thead><tbody>'+pieceRows(upcoming,["kind"])+'</tbody></table></div>':'<div class="empty">Nothing scheduled. Mic\'d Up posts appear here by themselves once an episode is added.</div>')+'</div>'+
    (typeof cpCardHtml==="function"?cpCardHtml():"")+   /* New Certifications from the CMS, with their graphics (CN-153) */
    (typeof sppCardHtml==="function"?sppCardHtml():"")+   /* a post for every approved summit sponsor (Amy, Dec 9, 2026) */
    (typeof sessionGraphicsCard==="function"?sessionGraphicsCard(null):"")+   /* Summit HQ's Final sessions, every summit (CN-137; also on each Summit's page) */
    (typeof mlCardHtml==="function"?mlCardHtml():"")+
    '<div class="grid2" style="margin-top:22px"><div class="card"><div class="ch"><h2>Ready to Reuse from MISMO Matters</h2><span class="cnt">'+reuse.length+'</span></div>'+(reuse.length?'<div class="checks">'+reuse.map(s=>'<div class="chk"><span class="ct"><b>'+esc(s.doc.headline||s.meta.name)+'</b><small>'+esc(s.meta.name)+' · '+esc(monthName(ed.month))+'</small></span><button class="btn sm" type="button" data-mk="'+esc(s.id)+'">Make a Post</button></div>').join("")+'</div>':'<div class="empty">Tick <b>LinkedIn</b> under "Also Use It In" on a MISMO Matters section and it lands here.</div>')+'</div>'+
    '<div class="card"><div class="ch"><h2>News to Share</h2><span class="cnt">'+newsTodo.length+'</span></div>'+(newsTodo.length?'<div class="checks">'+newsTodo.map(n=>'<div class="chk"><span class="ct"><b>'+esc(n.headline||"")+'</b><small>'+esc((n.outlet||"")+" · "+fS(n.date))+'</small></span><button class="btn sm" type="button" data-nw="'+esc(n.id)+'">Make a Post</button></div>').join("")+'</div>':'<div class="empty">Articles added on the In the News page that haven\'t been shared show up here.</div>')+'</div></div>'+
    '<div class="card" style="margin-top:22px"><div class="ch"><h2>'+(posted.some(p=>p.status==="canceled")?"Posted and Canceled":"Posted")+'</h2><span class="cnt">'+posted.length+'</span></div>'+(posted.length?'<div class="tw" tabindex="0"><table class="t"><thead><tr><th>Date</th><th>Post</th><th>Kind</th><th>Owner</th><th>Status</th></tr></thead><tbody>'+pieceRows(posted,["kind"])+'</tbody></table></div>':'<div class="empty">Nothing marked posted yet.</div>')+'</div>';
  $("#li-new",el).onclick=()=>newPiece("linkedin");
  mnWire(el,"li"); if(LOADED.has("monthly") || !LIVE) setTimeout(()=>{ if(TAB==="linkedin") mnPopup("linkedin"); },400);
  wireLinkedinHero(el);
  wirePieceRows(el);
  if(typeof mlWire==="function") mlWire(el);
  if(typeof cpWire==="function") cpWire(el);
  if(typeof sppWire==="function") sppWire(el);
  if(typeof wireSessionGraphics==="function") wireSessionGraphics(el);
  $$("[data-mk]",el).forEach(b=>b.onclick=()=>{ const sd=S.sections[b.dataset.mk]||{}; newPiece("linkedin",{title:sd.headline||"", copy:sd.body?mdPlain(sd.body).slice(0,600):"", kind:(SEC[sd.key]||{}).name||"MISMO Matters", imageNote:sd.imageNote||"", date:add(T(),1), touch:{matters:true}}); });
  $$("[data-nw]",el).forEach(b=>b.onclick=()=>{ const n=newsGet(b.dataset.nw); newPiece("linkedin",{title:(n.outlet?n.outlet+": ":"")+(n.headline||""), link:n.url||"", kind:"In the News", date:add(T(),1), touch:{matters:true}, notes:"news:"+n.id}); });
}

/* ================= YouTube ================= */
/* Trimmed Nov 29, 2026 (Jonna: "super complicated for no reason"): the Other Videos list and + Other Video (nothing was
   ever logged), the Captions to Fix count and the static Every Upload checklist (its reminders are on the YouTube Kit's
   Post on YouTube step) are gone. Upload Queue sits beside the latest episodes on YouTube with their views. */
/* the channel's other videos (not Mic'd Up), from the daily YouTube read (Jonna, Nov 29, 2026: the loss mitigation video
   Vanessa posted from Perry's request should be on here). The request that asked for one is linked when its notes or
   reply hold the video's link. */
const YT={all:false};
function ytOthers(){
  const f=feed("youtube"), v=(f&&f.videos)||{}, mine=new Set(vals("episodes").map(e=>ytId(e.youtubeUrl)).filter(Boolean));
  const reqs=typeof requests==="function"?requests().filter(r=>r.type==="video"):[];
  return Object.entries(v).filter(([id,x])=>x && !mine.has(id) && !/mic['’]?d up/i.test(x.title||"")).map(([id,x])=>{
    const rq=reqs.find(r=>[r.notes,r.reply,r.links,r.details].join(" ").indexOf(id)>=0)||null;
    return {id, title:String(x.title||"").trim()||"Untitled video", views:+x.views||0, likes:+x.likes||0, date:String(x.published||(rq&&rq.doneOn)||"").slice(0,10), rq};
  }).sort((a,b)=>String(b.date).localeCompare(String(a.date)) || b.views-a.views);
}
function renderYoutube(){
  const el=$("#page-youtube"), t=T();
  const queue=vals("episodes").filter(e=>owes(e) && !e.youtubeDone && e.airDate && e.airDate<=add(t,7)).sort((a,b)=>a.airDate<b.airDate?-1:1);
  const onYT=vals("episodes").filter(e=>e.youtubeDone && ytId(e.youtubeUrl)).sort((a,b)=>String(b.airDate||"").localeCompare(String(a.airDate||"")) || (+b.num||0)-(+a.num||0));
  const latest=onYT.slice(0,8), v30=onYT.filter(e=>e.airDate && e.airDate>=add(t,-30)).reduce((n,e)=>n+ytStat(e,"views"),0), vAll=onYT.reduce((n,e)=>n+ytStat(e,"views"),0);
  const next=vals("episodes").filter(e=>owes(e) && !e.youtubeDone && e.airDate).sort((a,b)=>a.airDate<b.airDate?-1:1)[0];
  const others=ytOthers(), oShown=YT.all?others:others.slice(0,8);
  el.innerHTML='<div class="phead"><div><div class="eyebrow">@MISMOStandards</div><h1>YouTube</h1><div class="sub">Mic\'d Up goes up Friday afternoon. Its title, description and steps are in the YouTube Kit on the Mic\'d Up page.</div></div><div class="tools"><a class="btn" href="https://www.youtube.com/@MISMOStandards/videos" target="_blank" rel="noopener">Open the Channel →</a></div></div>'+
    '<div class="band">'+youtubeHero(queue)+'<div class="say">'+(queue.length?'<em>'+queue.length+' upload'+(queue.length>1?"s":"")+'</em> in the queue, next on '+esc(fD(queue[0].airDate))+'.':'Nothing waiting to upload.')+'</div><div class="tiles">'+
      '<div class="tile"><div class="v'+(queue.filter(e=>e.airDate<=t).length?" hot":" sky")+'">'+queue.length+'</div><div class="k">Upload Queue</div><div class="s">aired or airing this week</div></div>'+
      '<div class="tile"><div class="v'+(next&&next.airDate<t?" hot":"")+'">'+(next?esc(fS(next.airDate)):"—")+'</div><div class="k">Next Upload</div><div class="s">'+(next?esc(epWord(next)):"nothing booked")+'</div></div>'+
      '<div class="tile"><div class="v">'+rsN(v30)+'</div><div class="k">Views, Last 30 Days</div><div class="s">episodes aired then · '+rsN(vAll)+' in all</div></div>'+
      '<div class="tile"><div class="v">'+onYT.length+'</div><div class="k">Mic\'d Up on YouTube</div><div class="s">episodes up</div></div>'+
    '</div></div>'+
    '<div class="card"><div class="ch"><h2>Upload Queue</h2><span class="cnt">'+queue.length+'</span></div>'+(queue.length?'<div class="tw" tabindex="0"><table class="t"><thead><tr><th>Friday</th><th>Episode</th><th class="ck">Captions</th></tr></thead><tbody>'+queue.map(e=>'<tr class="click" data-ep="'+esc(e.id)+'"><td><b>'+esc(fD(e.airDate))+'</b></td><td>'+esc(epWord(e))+' '+esc(e.title||"")+'</td><td class="ck">'+tk(e.captions, e.airDate<=t, "Captions")+'</td></tr>').join("")+'</tbody></table></div>':'<div class="empty">Nothing to upload. The next episode shows here the week it airs.</div>')+'</div>'+
    '<div class="card" style="margin-top:22px"><div class="ch"><h2>Latest on YouTube</h2><span class="cnt">'+onYT.length+'</span><span class="note">views come in once a day</span></div>'+(latest.length?'<div class="tw" tabindex="0"><table class="t"><thead><tr><th>Aired</th><th>Episode</th><th class="n">Views</th><th class="n">Likes</th></tr></thead><tbody>'+latest.map(e=>'<tr class="click" data-ep="'+esc(e.id)+'"><td class="nw">'+esc(e.airDate?fS(e.airDate):"—")+'</td><td><a href="'+esc(e.youtubeUrl)+'" target="_blank" rel="noopener" data-stop="1">'+esc(epWord(e))+'</a> '+esc(e.title||"")+'</td><td class="n">'+(ytStat(e,"views")?rsN(ytStat(e,"views")):"—")+'</td><td class="n">'+(ytStat(e,"likes")?rsN(ytStat(e,"likes")):"—")+'</td></tr>').join("")+'</tbody></table></div>':'<div class="empty">No episodes on YouTube yet.</div>')+'</div>'+
    '<div class="card" style="margin-top:22px"><div class="ch"><h2>Other Videos on the Channel</h2><span class="cnt">'+others.length+'</span><span class="note">read from YouTube once a day · posted from a request shows the request</span></div>'+
      (others.length?'<div class="tw" tabindex="0"><table class="t"><thead><tr><th>Posted</th><th>Video</th><th class="n">Views</th><th class="n">Likes</th></tr></thead><tbody>'+oShown.map(o=>'<tr'+(o.rq?' class="click" data-yrq="'+esc(o.rq.id)+'"':'')+'><td class="nw">'+esc(o.date?fS(o.date):"—")+'</td><td><a href="https://www.youtube.com/watch?v='+esc(o.id)+'" target="_blank" rel="noopener" data-stop="1">'+esc(o.title)+'</a>'+(o.rq?' <span class="rs-tag" title="'+esc(o.rq.title||"")+'">From a Request · '+esc(o.rq.n||"")+'</span>':'')+'</td><td class="n">'+rsN(o.views)+'</td><td class="n">'+rsN(o.likes)+'</td></tr>').join("")+'</tbody></table></div>'+
        (others.length>8?'<div class="rs-more"><button class="btn sm" type="button" id="yt-oall">'+(YT.all?"Show the Latest 8":"Show All "+others.length)+'</button></div>':'')
      :'<div class="empty">No other videos read from the channel yet. The daily YouTube read lists them here by themselves.</div>')+'</div>';
  wireYoutubeHero(el);
  $$("a[data-stop]",el).forEach(a=>a.addEventListener("click",ev=>ev.stopPropagation()));
  $$("[data-ep]",el).forEach(r=>r.onclick=()=>openEpisode(r.dataset.ep));
  $$("[data-yrq]",el).forEach(r=>r.onclick=()=>openRequest(r.dataset.yrq));
  const oa=$("#yt-oall",el); if(oa) oa.onclick=()=>{ YT.all=!YT.all; renderYoutube(); };
}

/* ================= Mailchimp ================= */
function renderMailchimp(){
  const el=$("#page-mailchimp"), t=T();
  const list=vals("pieces").filter(p=>p.channel==="mailchimp").sort((a,b)=>(a.date||"")<(b.date||"")?1:-1);
  const up=list.filter(pOpen), done=list.filter(p=>p.status==="done"), cxd=list.filter(p=>p.status==="canceled");
  const month=list.filter(p=>p.date&&p.date.slice(0,7)===t.slice(0,7)).length;
  const sent=done.filter(p=>+p.sent && p.opens!=null && p.opens!=="");   /* only sends with their real (bot-filtered) opens in */ const avgOpen = sent.length ? sent.reduce((n,p)=>n+(+p.opens||0)/(+p.sent),0)/sent.length : 0;
  el.innerHTML='<div class="phead"><div><div class="eyebrow">Marketing Email</div><h1>Mailchimp</h1><div class="sub">Campaign sends while marketing email moves into Higher Logic. Unsubscribes from here go into the one unsubscribe list.</div></div><div class="tools"><button class="btn pri" type="button" id="mc-new">+ New Campaign</button></div></div>'+
    '<div class="band">'+mailchimpHero(list)+'<div class="say">'+(up.length?'<em>'+up.length+' campaign'+(up.length>1?"s":"")+'</em> in the works. ':'No campaigns in the works. ')+'Mailchimp\'s unsubscribes come into the one unsubscribe list by themselves.</div><div class="tiles">'+
      '<div class="tile"><div class="v sky">'+up.length+'</div><div class="k">In the Works</div><div class="s">not sent yet</div></div>'+
      '<div class="tile"><div class="v">'+month+'</div><div class="k">This Month</div><div class="s">'+esc(MONL[today().getMonth()])+'</div></div>'+
      '<div class="tile"><div class="v">'+done.length+'</div><div class="k">Sent</div><div class="s">logged here</div></div>'+
      '<div class="tile"><div class="v">'+(sent.length?pct(avgOpen):"—")+'</div><div class="k">Average Open Rate</div><div class="s">across sends with results</div></div>'+
    '</div></div>'+
    (typeof mcbCard==="function"?mcbCard():"")+   /* Email Builder: type it in, Outlook-safe HTML, test and schedule through Mailchimp (Dec 15, 2026) */
    '<div class="card"><div class="ch"><h2>Campaigns</h2><span class="cnt">'+list.length+'</span></div>'+(list.length?'<div class="tw" tabindex="0"><table class="t"><thead><tr><th>Send On</th><th>Campaign</th><th>Audience</th><th>Owner</th><th>Status</th><th class="n">Opens</th><th class="n">Clicks</th></tr></thead><tbody>'+pieceRows(up.concat(done,cxd),["aud","stats","review"])+'</tbody></table></div>':'<div class="empty">No campaigns logged. Mailchimp audiences built so far include the compliance list and the tech list.</div>')+'</div>';
  $("#mc-new",el).onclick=()=>newPiece("mailchimp");
  wireMailchimpHero(el);
  if(typeof wireMcb==="function"){ wireMcb(el); mcbTidy(); }
  wirePieceRows(el);
}

/* ================= Summits ================= */
const SM={id:null};
function renderSummits(){
  const el=$("#page-summits"), t=T();
  if(!SM.id){ SM.id=(SUMMITS.find(s=>s.end>=t)||SUMMITS[0]).id; }
  const s=SUMMITS.find(x=>x.id===SM.id);
  const tasks=vals("pieces").filter(p=>p.channel==="summit"&&p.summit===s.id).sort((a,b)=>(a.date||"")<(b.date||"")?-1:1);
  const done=tasks.filter(p=>p.status==="done").length, due14=tasks.filter(p=>pOpen(p)&&p.date>=t&&p.date<=add(t,14)).length, over=tasks.filter(p=>pOpen(p)&&p.date&&p.date<t).length;
  const col=(ph,label,sub)=>{ const l=tasks.filter(p=>(p.phase||"before")===ph); return '<div class="card"><div class="ch"><h2>'+label+'</h2><span class="cnt">'+l.filter(pOpen).length+' open</span></div>'+(l.length?'<div class="checks">'+l.map(p=>'<div class="chk'+(p.status==="done"?" done":"")+'"><input type="checkbox" data-done="'+esc(p.id)+'"'+(p.status==="done"?" checked":"")+' aria-label="Done"><button type="button" class="lnk ct" data-open="'+esc(p.id)+'"><b>'+esc(p.title)+'</b><small>'+esc(p.via||"")+(p.owner?" · "+esc(p.owner):"")+'</small></button><div class="meta'+(p.status!=="done"&&p.date&&p.date<t?" late":"")+'">'+esc(fS(p.date))+'</div></div>').join("")+'</div>':'<div class="empty">'+esc(sub)+'</div>')+'</div>'; };
  el.innerHTML='<div class="phead"><div><div class="eyebrow">Summit Marketing</div><h1>'+esc(s.name)+'</h1><div class="sub">'+esc(s.where)+' · '+esc(fS(s.start))+'–'+esc(fS(s.end))+', '+esc(s.start.slice(0,4))+'</div></div><div class="tools"><div class="field"><label for="sm-pick">Summit</label><select id="sm-pick">'+SUMMITS.map(x=>'<option value="'+x.id+'"'+(x.id===s.id?" selected":"")+'>'+esc(x.name)+'</option>').join("")+'</select></div>'+
    (tasks.length?'':'<button class="btn" type="button" id="sm-plan">Load the Standard Summit Plan</button>')+'<button class="btn pri" type="button" id="sm-new">+ New Task</button></div></div>'+
    '<div class="band">'+summitHero(s,tasks)+'<div class="say">'+(diff(s.start,t)>0?'<em>'+diff(s.start,t)+' days</em> to the summit. ':'')+(tasks.length?(over?'<span class="hot">'+over+' marketing task'+(over>1?"s are":" is")+' past due.</span> ':'')+due14+' due in the next two weeks.':'No marketing plan yet. Load the standard plan to lay out the posts and emails before, during and after.')+'</div><div class="tiles">'+
      '<div class="tile"><div class="v">'+tasks.length+'</div><div class="k">Marketing Tasks</div><div class="s">before, at and after</div></div>'+
      '<div class="tile"><div class="v">'+(tasks.length?Math.round(done/tasks.length*100):0)+'%</div><div class="k">Done</div><div class="s">'+done+' of '+tasks.length+'</div></div>'+
      '<div class="tile"><div class="v">'+due14+'</div><div class="k">Due Next 14 Days</div><div class="s">open tasks</div></div>'+
      '<div class="tile"><div class="v'+(over?" hot":"")+'">'+over+'</div><div class="k">Past Due</div><div class="s">not marked done</div></div>'+
    '</div></div>'+
    '<div class="phase">'+col("before","Before the Summit","Announcements, registration, early-bird, agenda, countdown.")+col("at","At the Summit","Live posts, photos, Newcomer Orientation, award winners.")+col("after","After the Summit","Thank-you and survey, recap, recordings, the MISMO Matters recap.")+'</div>'+
    summitOrdersCard(s)+
    (typeof summitPhotosCard==="function"?summitPhotosCard(s):"")+
    (typeof sessionGraphicsCard==="function"?sessionGraphicsCard(s):"")+   /* LinkedIn graphics from Summit HQ's final sessions (CN-137) */
    '<p class="foot">Planning, the agenda and the Run of Show stay in Summit HQ. This page is only the marketing: what gets posted and sent, and when.</p>';
  $("#sm-pick",el).onchange=e=>{ SM.id=e.target.value; renderSummits(); };
  wireSummitOrders(el,s);
  wireSummitHero(el,s);
  if(typeof wireSessionGraphics==="function") wireSessionGraphics(el);
  $("#sm-new",el).onclick=()=>newPiece("summit",{summit:s.id, phase:"before", via:"LinkedIn", date:T()});
  const pl=$("#sm-plan",el); if(pl) pl.onclick=async()=>{ let n=0, skipped=0; for(const [off,ph,via,title] of SUMMIT_PLAN){ const date=add(s.start,off); if(date<T()){ skipped++; continue; } await put("pieces",uid("p"),{channel:"summit",summit:s.id,phase:ph,via,title,date,status:"idea",owner:via==="Onsite"?"Amy":"Kelly"}); n++; } toast(n+" tasks added"+(skipped?" · "+skipped+" already past were skipped":""),4000); };
  wireChecks(el);
}

/* ================= In the News ================= */
/* In the News, a month at a time (Nov 7, 2026): this month and last month stay open; once a month is over and its
   newsletter has gone out, it folds into the Archive (still there, one click away). Stories come from three places:
   the team, Brittney's emails, and the daily web search. */
const NW = {open:{}};
function renderNews(){
  const el=$("#page-news"), t=T(), thisMo=t.slice(0,7);
  const list=newsAll().sort((a,b)=>(a.date||"")<(b.date||"")?1:-1);
  const ed=curEdition(); const forEd = ed? newsInWindow(ed) : [];
  const month=list.filter(n=>n.date&&n.date.slice(0,7)===thisMo).length;
  const unshared=list.filter(n=>!n.linkedinDone && n.kind!=="press").length;
  const toCheck=list.filter(n=>n.auto && n.viaWeb).length;
  const run=newsWebRun();
  /* a month stays open until its edition has been sent (the edition sent the next month carries it) */
  const sentThrough = editionsSorted().filter(e=>e.archived || (e.done&&e.done.publish)).map(e=>e.dates&&e.dates.publish).filter(Boolean).sort().slice(-1)[0]||"";
  const isArch = mo => mo < thisMo && ((mo+"-31") <= sentThrough || mo < add(t,-62).slice(0,7));
  const byMo={}; list.forEach(n=>{ const mo=(n.date||"").slice(0,7)||"undated"; (byMo[mo]=byMo[mo]||[]).push(n); });
  const months=Object.keys(byMo).sort().reverse(), live=months.filter(m=>m==="undated"||!isArch(m)), arch=months.filter(m=>m!=="undated"&&isArch(m));
  const moName=mo=>mo==="undated"?"No Date":monthName(mo);
  const row=n=>{ const e=newsEdition(n); return '<tr class="click" data-nw="'+esc(n.id)+'"><td><b>'+esc(fS(n.date))+'</b></td><td>'+esc(n.headline||"")+(n.auto?' <span class="chip review" title="'+(n.viaWeb&&n.li?"Shared on MISMO’s LinkedIn page. Check it; press Remove in its panel if it isn’t right.":n.viaWeb?"Found by the daily web search ("+esc(n.found||"news search")+"). Check it; press Remove in its panel if it isn’t about MISMO.":"Came in by email. Check it, then untick the box.")+'">'+(n.viaWeb&&n.li?"From LinkedIn":n.viaWeb?"Found on the Web":"Found Automatically")+'</span>':'')+'</td><td>'+esc(n.outlet||"")+'</td><td>'+(n.kind==="press"?'<span class="chip in">Press Release</span>':'<span class="chip">In the News</span>')+'</td><td>'+(n.linkedinDone?'<span class="chip done">Shared</span>':(n.kind==="press"?'':'<span class="chip waiting">Not Yet</span>'))+'</td><td>'+(e?esc(monthName(e.month)):'<span class="t2">no edition</span>')+'</td></tr>'; };
  const table=items=>'<div class="tw" tabindex="0"><table class="t"><thead><tr><th>Date</th><th>Headline</th><th>Outlet</th><th>Kind</th><th>LinkedIn</th><th>MISMO Matters</th></tr></thead><tbody>'+items.map(row).join("")+'</tbody></table></div>';
  el.innerHTML='<div class="phead"><div><div class="eyebrow">Source for MISMO Matters and LinkedIn</div><h1>In the News</h1><div class="sub">Press releases and articles that mention MISMO, a month at a time. Each one feeds the In the News section of that month’s MISMO Matters and the LinkedIn queue.</div></div><div class="tools"><button class="btn pri" type="button" id="nw-new">+ Add an Article</button></div></div>'+
    '<div class="band"><div class="today">In the News</div><div class="say">'+(ed?'<em>'+forEd.length+'</em> item'+(forEd.length===1?"":"s")+' headed to the '+esc(monthName(ed.month))+' MISMO Matters so far. ':'')+'MISMO Media searches Google News and Bing News for MISMO every morning'+(run&&run.at?' (last search '+esc(fS(localDay(run.at)))+')':'')+', and Brittney’s FYI emails come in by themselves. Check anything marked <b>Found on the Web</b>; Remove what isn’t about MISMO.</div><div class="tiles">'+
      '<div class="tile"><div class="v sky">'+forEd.length+'</div><div class="k">For the Next Edition</div><div class="s">'+(ed?esc(fS(add(prevPublish(ed),1)))+' to '+esc(fS(ed.dates.publish)):"")+'</div></div>'+
      '<div class="tile"><div class="v">'+month+'</div><div class="k">This Month</div><div class="s">'+esc(MONL[today().getMonth()])+'</div></div>'+
      '<div class="tile"><div class="v'+(toCheck?" hot":"")+'">'+toCheck+'</div><div class="k">Found on the Web</div><div class="s">waiting for a look</div></div>'+
      '<div class="tile"><div class="v'+(unshared?" hot":"")+'">'+unshared+'</div><div class="k">Not on LinkedIn</div><div class="s">mentions not shared yet</div></div>'+
    '</div></div>'+
    (list.length? live.map(mo=>'<div class="card nw-mo"><div class="ch"><h2>'+esc(moName(mo))+'</h2><span class="cnt">'+byMo[mo].length+'</span>'+(mo===thisMo?'<span class="note">this month</span>':'')+'</div>'+table(byMo[mo])+'</div>').join("")
      +(arch.length?'<div class="card nw-arch"><div class="ch"><h2>Archive</h2><span class="cnt">'+arch.reduce((a,m)=>a+byMo[m].length,0)+'</span><span class="note">past months, after their MISMO Matters went out</span></div><div class="cb">'+
        arch.map(mo=>'<details class="nw-old"'+(NW.open[mo]?' open':'')+' data-mo="'+esc(mo)+'"><summary><b>'+esc(moName(mo))+'</b> <span class="t2">'+byMo[mo].length+' item'+(byMo[mo].length===1?'':'s')+'</span></summary>'+table(byMo[mo])+'</details>').join("")+'</div></div>':'')
      :'<div class="card"><div class="empty"><b>Nothing yet.</b> The daily web search, Brittney’s emails and anything you add land here by month, and in that month’s MISMO Matters.</div></div>');
  $("#nw-new",el).onclick=()=>openNews(null);
  $$("[data-nw]",el).forEach(r=>r.onclick=()=>openNews(r.dataset.nw));
  $$("details.nw-old",el).forEach(d=>d.addEventListener("toggle",()=>{ NW.open[d.dataset.mo]=d.open; }));
}
function openNews(id){
  const src=id?newsGet(id):null, viaEmail=!!(id && !S.news[id] && (S.newsin[id] || S.newsweb[id]));
  const n=id?Object.assign({},src, viaEmail?{auto:true}:{}):{date:T(),kind:"mention"}; const nid=id||uid("n");
  const fromWeb = src && S.newsweb[id] && src.li ? '<div class="ro nw-mail"><b>Shared on MISMO\'s LinkedIn page'+(src.foundAt?' (added '+esc(fS(localDay(src.foundAt)))+')':'')+'</b><div>Picked up because the post shares news coverage of MISMO (📰, LISTEN, WATCH or In the News). <a href="'+esc(src.li)+'" target="_blank" rel="noopener">Open the LinkedIn post</a>. Check the headline, outlet and link; if it isn\'t right, press Remove and it won\'t come back.</div></div>'
    : src && S.newsweb[id] ? '<div class="ro nw-mail"><b>Found by the daily web search ('+esc(src.found||"news search")+(src.foundAt?', '+esc(fS(localDay(src.foundAt))):'')+')</b><div>Open the link to check it\'s about MISMO. If it isn\'t, press Remove and it won\'t come back.</div></div>' : '';
  const fromMail = src && (src.summary||src.note||src.from) ? '<div class="ro nw-mail"><b>Came in by email'+(src.from?' from '+esc(src.from):'')+(src.at?' · '+esc(fS(String(src.at).slice(0,10))):'')+'</b>'+(src.note?'<div>'+esc(src.note)+'</div>':'')+(src.summary?'<div class="nw-sum">'+esc(src.summary)+'</div>':'')+'</div>' : '';
  openPane({eye:"In the News", title:n.headline||"New Article", data:n, fields:[
    {sec:"The Article"},{k:"_mail",type:"html",html:()=>fromMail+fromWeb},{k:"headline",label:"Headline",wide:true},{k:"outlet",label:"Outlet",ph:"e.g. HousingWire"},{k:"date",label:"Date",type:"date"},
    {k:"kind",label:"Kind",type:"select",opts:[["mention","MISMO in the News"],["press","MISMO Press Release"]]},{k:"url",label:"Link",type:"url",wide:true},
    {k:"edition",label:"Goes in MISMO Matters",type:"select",opts:[["","By date (automatic)"]].concat(editionsSorted().slice().reverse().map(e=>[e.id,monthName(e.month)+(e.archived?" (sent)":"")]))},
    {k:"auto",label:"Found automatically · needs a look",type:"cb"},{sec:"Shared"},{k:"linkedinDone",label:"Shared on the MISMO LinkedIn page",type:"cb"},{k:"linkedinUrl",label:"LinkedIn Post Link",type:"url"},{k:"notes",label:"Notes",type:"rich",rows:2}],
    save:async v=>{ await put("news",nid,Object.assign({},n,v)); },
    /* an emailed or web-found item can't be deleted at the source, so removing it hides it for good */
    del:id?async()=>{ if(S.newsin[id]||S.newsweb[id]) await put("news",id,Object.assign({},n,{hidden:true})); else await remove("news",id); }:null, delLabel:id&&(S.newsin[id]||S.newsweb[id])?"Remove":"Delete" });
}

/* ================= Lists & Unsubscribes ================= */
/* The band over the Compound: worked out from the list records and the last refresh's cleaned count (settings
   "compound": {on, unique, lists, leftOut, from, waiting}), not typed text (Nov 22, 2026: Ciara Durkan's Nov 19 refresh). */
function compoundBand(lists, have, missing, totalRows){
  const c=(S.settings||{}).compound||{}, last=have.map(l=>l.refreshed||"").filter(Boolean).sort().pop()||"";
  const lastLbl=last?MON[+last.slice(5,7)-1]+" "+(+last.slice(8,10))+", "+last.slice(0,4):"not yet";
  const fresh=last?have.filter(l=>l.refreshed===last).length:0;
  return '<div class="band"><div class="today">The Compound · last refreshed '+esc(lastLbl)+(c.from?' by '+esc(c.from):'')+'</div><div class="say">'+
      (c.unique?'The '+fresh+' list'+(fresh===1?'':'s')+' refreshed then hold <em>'+(+c.unique).toLocaleString()+'</em> unique addresses once duplicates, MISMO unsubscribes and bounced addresses are left out. ':'')+
      (missing.length?'Still to come: '+esc(missing.map(l=>l.name).join("; "))+'.':'Every list is in.')+(c.waiting?' '+esc(c.waiting):'')+'</div><div class="tiles">'+
      '<div class="tile"><div class="v sky">30,000+</div><div class="k">Expected Audience</div><div class="s">what Axios sent to</div></div>'+
      '<div class="tile"><div class="v">'+(c.unique?(+c.unique).toLocaleString():'—')+'</div><div class="k">Unique in the Last Refresh</div><div class="s">'+(c.unique?fresh+' list'+(fresh===1?'':'s')+', '+(+c.leftOut||0).toLocaleString()+' left out':'across '+have.length+' lists, '+totalRows.toLocaleString()+' rows')+'</div></div>'+
      '<div class="tile"><div class="v'+(missing.length?" hot":"")+'">'+missing.length+'</div><div class="k">Still Needed</div><div class="s">lists not received</div></div>'+
      '<div class="tile"><div class="v">'+esc(last?MON[+last.slice(5,7)-1]:"—")+'</div><div class="k">Last Refresh</div><div class="s">Ciara Durkan, MBA</div></div>'+
    '</div></div>';
}
function renderLists(){
  const el=$("#page-lists");
  const lists=vals("lists").sort((a,b)=>(a.order||99)-(b.order||99));
  const have=lists.filter(l=>+l.unique), missing=lists.filter(l=>!+l.unique);
  const totalRows=have.reduce((n,l)=>n+(+l.rows||0),0);
  el.innerHTML='<div class="phead"><div><div class="eyebrow">Who MISMO Matters Goes To</div><h1>Lists &amp; Unsubscribes</h1><div class="sub">The compound lists behind the MISMO Matters group in Higher Logic, and the one unsubscribe list every send respects.</div></div><div class="tools"><button class="btn" type="button" id="ls-new">+ Add a List</button></div></div>'+
    compoundBand(lists, have, missing, totalRows)+
    downloadsCard()+
    '<div class="card"><div class="ch"><h2>The Compound</h2><span class="cnt">'+lists.length+'</span></div>'+(lists.length?'<div class="tw" tabindex="0"><table class="t"><thead><tr><th>List</th><th>From</th><th class="n">Rows</th><th class="n">Unique Emails</th><th>Covers</th><th>Notes</th></tr></thead><tbody>'+
      lists.map(l=>'<tr class="click" data-ls="'+esc(l.id)+'"><td><b>'+esc(l.name)+'</b></td><td>'+esc(l.source||"")+'</td><td class="n">'+(+l.rows?(+l.rows).toLocaleString():"—")+'</td><td class="n">'+(+l.unique?(+l.unique).toLocaleString():'<span class="chip changes">Not received</span>')+'</td><td>'+esc(l.covers||"")+'</td><td class="note">'+esc(mdPlain(l.notes))+'</td></tr>').join("")+
      '</tbody></table></div>':'<div class="empty">'+(LIVE&&!LOADED.has("lists")?"Loading…":"No lists logged.")+'</div>')+'</div>'+
    '<div class="grid2" style="margin-top:22px"><div class="card"><div class="ch"><h2>The Unsubscribe Rule</h2></div><div class="checks">'+
      '<div class="chk"><span class="ct"><b>MISMO&rsquo;s own unsubscribe page</b><small>The Unsubscribe link in every MISMO Matters footer goes to <a href="'+UNSUB_URL+'" target="_blank" rel="noopener">resources.mismo.org/forms/unsubscribe/</a>. '+(()=>{ const n=vals("unsubs").length, p=vals("unsubs").filter(u=>unsubHL(u)==="pending").length; return n?n+' so far'+(p?', '+p+' still to opt out in Higher Logic (see Subscribers).':'.'):'None yet.'; })()+'</small></span></div>'+
      '<div class="chk"><span class="ct"><b>One list, every platform</b><small>Anyone who unsubscribed in Mailchimp, Axios or Higher Logic is left off every MISMO send. Agreed by Amy and Kelly.</small></span></div>'+
      '<div class="chk"><span class="ct"><b>MISMO stays separate from MBA</b><small>MISMO sends aren\'t blocked by MBA\'s Aptify unsubscribe, and a MISMO unsubscribe shouldn\'t touch MBA\'s. Jonna is confirming how Higher Logic\'s unsubscribe button behaves.</small></span></div>'+
      '<div class="chk"><span class="ct"><b>Opt-outs inside Higher Logic</b><small>Community message opt-outs (marketing vs. other) are already managed inside Higher Logic.</small></span></div>'+
    '</div></div>'+
    '<div class="card"><div class="ch"><h2>Feeds to Automate</h2></div><div class="checks">'+
      '<div class="chk"><span class="ct"><b>Website subscribers</b><small>The website\'s Subscribe button is a Smartsheet form today. Kelly has been pulling the list by hand.</small></span></div>'+
      '<div class="chk"><span class="ct"><b>Website downloaders</b><small>Automatic from the website\'s Before You Download form (see Work Product Downloads above). Earlier: 1,498 rows May–September.</small></span></div>'+
      '<div class="chk"><span class="ct"><b>Prospects</b><small>Come straight from Member 360 instead of a separate list from Kelly.</small></span></div>'+
      '<div class="chk"><span class="ct"><b>Segments from Aptify</b><small>e.g. three years of MBA compliance conference attendees, or anyone with "marketing" in their title, for targeted sends.</small></span></div>'+
    '</div></div></div>'+
    '<p class="foot">Counts come from the lists Ciara Durkan (MBA Membership) sends: the September 2–3 update, Kelly\'s September 8 subscriber and downloader lists, and the November 19 refresh Amy forwarded. Work Product Downloads holds names and email addresses; share this page only with the MISMO team.</p>';
  wireDownloads(el, renderLists);
  $("#ls-new",el).onclick=()=>openList(null);
  $$("[data-ls]",el).forEach(r=>r.onclick=()=>openList(r.dataset.ls));
}
function openList(id){
  const l=id?Object.assign({},S.lists[id]):{}; const nid=id||uid("l");
  openPane({eye:"Lists", title:l.name||"New List", data:l, fields:[{k:"name",label:"List",wide:true},{k:"source",label:"From"},{k:"covers",label:"Covers"},{k:"rows",label:"Rows",type:"number"},{k:"unique",label:"Unique Emails",type:"number"},{k:"refreshed",label:"Refreshed",type:"date"},{k:"notes",label:"Notes",type:"rich",rows:3}],
    save:async v=>{ await put("lists",nid,Object.assign({},l,v)); }, del:id?async()=>remove("lists",id):null });
}

/* ================= rail (Summit HQ, verbatim except gather) ================= */
(function(){
  const KEY='hq.rail.off';
  function set(off, remember){
    document.body.classList.toggle('railmini', !!off);
    const h=document.getElementById('rail-hide');
    if(h){ h.setAttribute('aria-expanded', off?'false':'true'); h.setAttribute('aria-label', off?'Open the menu':'Narrow the menu'); h.title = (off?'Open the menu':'Narrow the menu')+' (backslash)'; }
    if(off) close();
    if(remember!==false){ try{ localStorage.setItem(KEY, off?'1':'0'); }catch(e){} }
    setTimeout(()=>{ window.dispatchEvent(new Event('resize')); }, 230);
  }
  function toggle(){ set(!document.body.classList.contains('railmini')); }
  function start(){
    let off=null;
    try{ const v=localStorage.getItem(KEY); if(v!==null) off=(v==='1'); }catch(e){}
    if(off===null) off = window.matchMedia('(max-width:900px)').matches;
    set(off, false);
    const h=document.getElementById('rail-hide'); if(h) h.addEventListener('click',toggle);
    const sc=document.getElementById('rail-scrim'); if(sc) sc.addEventListener('click',()=>set(true));
    const qb=document.getElementById('rail-qb');
    if(qb) qb.addEventListener('click',()=>{ set(false); setTimeout(()=>{ const q=document.getElementById('rail-q'); if(q) q.focus(); },230); });
    document.querySelectorAll('.hq nav button[data-hq]').forEach(b=>{
      b.addEventListener('click',()=>{ show(b.dataset.hq); if(window.matchMedia('(max-width:900px)').matches) set(true); });
    });
    wireFind();
  }
  document.addEventListener('keydown',e=>{
    const t=e.target; const typing = t && (t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.tagName==='SELECT'||t.isContentEditable);
    if(e.key==='Escape' && PANE && (!typing || (t.closest && t.closest('#pane')))){ closePane(); return; }
    if(e.key==='\\' && !typing && !e.metaKey && !e.ctrlKey && !e.altKey){ e.preventDefault(); toggle(); }
    if((e.metaKey||e.ctrlKey) && e.key.toLowerCase()==='k'){ e.preventDefault(); set(false); setTimeout(()=>{ const q=document.getElementById('rail-q'); if(q){ q.focus(); q.select(); } }, 230); }
  });
  const HITS=()=>document.getElementById('rail-hits');
  let picked=-1, rows=[];
  function norm(x){ return String(x||'').replace(/\s+/g,' ').trim().toLowerCase(); }
  function gather(q){
    const t=norm(q); if(t.length<2) return [];
    const out=[];
    const score=(name)=>{ const n=norm(name); return n===t ? 3 : n.indexOf(t)===0 ? 2 : n.indexOf(t)>=0 ? 1 : 0; };
    const push=(group,name,where,go_,hay)=>{ if(out.length<60) out.push({group,name,where,go:go_,s:Math.max(score(name), hay&&norm(hay).indexOf(t)>=0?1:0)}); };
    try{ editionsSorted().forEach(ed=>{ edSections(ed).forEach(s=>{ const nm=(s.doc.headline||s.doc.name||s.meta.name); const hay=[s.meta.name,s.doc.headline,s.doc.body,s.doc.quoteBy].join(" "); if(norm(hay).indexOf(t)<0) return; push('MISMO Matters', nm, s.meta.name+' · '+monthName(ed.month), ()=>{ go('matters'); MS.ed=ed.id; MS.sub="sections"; renderMatters(); if(!ed.archived) openSection(ed,s.k); }, hay); }); }); }catch(e){}
    try{ vals("episodes").forEach(e=>{ const hay=["Episode "+e.num,e.title,e.guests,e.company].join(" "); if(norm(hay).indexOf(t)<0) return; push("Mic'd Up", "Ep "+(e.num||"?")+": "+(e.title||""), [e.guests,e.company].filter(Boolean).join(", "), ()=>{ go('micdup'); openEpisode(e.id); }, hay); }); }catch(e){}
    try{ vals("pieces").forEach(p=>{ const hay=[p.title,p.copy,p.notes,p.kind].join(" "); if(norm(hay).indexOf(t)<0) return; push(CH[p.channel]||"Items", p.title||"Untitled", fS(p.date)+(p.owner?" · "+p.owner:""), ()=>{ const tab={linkedin:"linkedin",youtube:"youtube",mailchimp:"mailchimp",summit:"summits"}[p.channel]||"overview"; go(tab); openPiece(p.id); }, hay); }); }catch(e){}
    try{ HELP.forEach(h=>{ const hay=h.t+" "+h.b.replace(/<[^>]+>/g," "); if(norm(hay).indexOf(t)<0) return; push("Help", h.t, h.g, ()=>{ HL.id=h.id; go('help'); renderHelp(); }, hay); }); }catch(e){}
    try{ newsAll().forEach(n=>{ const hay=[n.headline,n.outlet].join(" "); if(norm(hay).indexOf(t)<0) return; push("In the News", n.headline||"", (n.outlet||"")+" · "+fS(n.date), ()=>{ go('news'); openNews(n.id); }, hay); }); }catch(e){}
    try{ vals("orders").filter(o=>!o.archived).forEach(o=>{ const hay=[o.name,o.kind,o.vendor,o.notes,orEventName(o)].join(" "); if(norm(hay).indexOf(t)<0) return; push("Orders", o.name||"Order", (OR_STAT[o.status||"toorder"]||[""])[0]+(orEventName(o)?" · "+orEventName(o):""), ()=>{ go('orders'); openOrder(o.id); }, hay); }); }catch(e){}
    try{ vals("branding").filter(b=>!b.archived).forEach(b=>{ const hay=[b.name,b.kind,b.where,b.notes].join(" "); if(norm(hay).indexOf(t)<0) return; push("Rebranding", b.name||"Item", (BR_STAT[b.status||"check"]||[""])[0]+(b.kind?" · "+b.kind:""), ()=>{ go('branding'); openBrand(b.id); }, hay); }); }catch(e){}
    try{ vals("images").filter(i=>!i.archived).forEach(im=>{ const hay=[im.name,im.file,im.alt,im.credit,im.notes].join(" "); if(norm(hay).indexOf(t)<0) return; push("Images", im.name||im.file||"Image", (IMG_CAMP[im.campaign]||"Image Library"), ()=>{ go('images'); openImage(im.id); }, hay); }); }catch(e){}
    const best={}; out.forEach(h=>{ best[h.group]=Math.max(best[h.group]||0, h.s); });
    const ORDER=['MISMO Matters',"Mic'd Up",'LinkedIn','YouTube','Mailchimp','Summits','In the News','Rebranding','Orders','Images','Setup','Help'];
    out.sort((a,b)=>(best[b.group]-best[a.group])||(ORDER.indexOf(a.group)-ORDER.indexOf(b.group))||(b.s-a.s)||String(a.name).localeCompare(String(b.name)));
    return out;
  }
  function draw(list){
    const box=HITS(); if(!box) return; box.textContent=''; rows=[]; picked=-1;
    if(!list.length){ const n=document.createElement('div'); n.className='rh-none'; n.textContent='Nothing matches.'; box.appendChild(n); box.hidden=false; return; }
    let g=null;
    list.slice(0,24).forEach(h=>{
      if(h.group!==g){ g=h.group; const hd=document.createElement('div'); hd.className='rh-g'; hd.textContent=g; box.appendChild(hd); }
      const b=document.createElement('button'); b.type='button'; b.className='rh';
      const nm=document.createElement('b'); nm.textContent=h.name; b.appendChild(nm);
      if(h.where){ const w=document.createElement('i'); w.textContent=h.where; b.appendChild(w); }
      b.addEventListener('click',()=>{ close(); h.go(); }); rows.push(b); box.appendChild(b);
    });
    box.hidden=false;
  }
  function close(){ const b=HITS(); if(b){ b.hidden=true; b.textContent=''; } rows=[]; picked=-1; }
  function mark(){ rows.forEach((r,i)=>r.classList.toggle('on', i===picked)); if(rows[picked]) try{ rows[picked].scrollIntoView({block:'nearest'}); }catch(e){} }
  function wireFind(){
    const q=document.getElementById('rail-q'), x=document.getElementById('rail-qx'); if(!q) return;
    let tmr=null;
    const run=()=>{ const v=q.value; if(x) x.hidden = !v; if(norm(v).length<2){ close(); return; } draw(gather(v)); };
    q.addEventListener('input',()=>{ clearTimeout(tmr); tmr=setTimeout(run,150); });
    q.addEventListener('focus',()=>{ if(norm(q.value).length>=2) run(); });
    q.addEventListener('keydown',e=>{
      if(e.key==='Escape'){ close(); q.blur(); return; }
      if(!rows.length) return;
      if(e.key==='ArrowDown'){ e.preventDefault(); picked=(picked+1)%rows.length; mark(); }
      else if(e.key==='ArrowUp'){ e.preventDefault(); picked=(picked-1+rows.length)%rows.length; mark(); }
      else if(e.key==='Enter'){ e.preventDefault(); (rows[picked]||rows[0]).click(); }
    });
    if(x) x.addEventListener('click',()=>{ q.value=''; x.hidden=true; close(); q.focus(); });
    document.addEventListener('click',e=>{ if(!e.target.closest('.railfind')) close(); });
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',start); else start();
  window.__rail={ show:()=>set(false), hide:()=>set(true), toggle, mini:()=>document.body.classList.contains('railmini') };
})();

/* ================= theme toggle (shared key) ================= */
(function theme(){
  var btn = document.getElementById("theme-btn"); if(!btn) return;
  function cur(){ var t = document.documentElement.getAttribute("data-theme"); if(t) return t; return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"; }
  function paint(){ const dark = cur() === "dark"; const lab = document.getElementById("theme-lab"); if(lab) lab.textContent = dark ? "Light Mode" : "Dark Mode"; else btn.textContent = dark ? "Light Mode" : "Dark Mode"; btn.title = "Switch to " + (dark ? "light" : "dark") + " mode"; }
  btn.addEventListener("click", function(){ document.documentElement.setAttribute("data-theme", cur() === "dark" ? "light" : "dark"); paint(); try{ localStorage.setItem("mismo.portal.theme", cur()); }catch(e){} window.dispatchEvent(new Event("resize")); });
  try{ var saved = localStorage.getItem("mismo.portal.theme"); if(saved) document.documentElement.setAttribute("data-theme", saved); }catch(e){}
  paint();
})();

/* ================= start ================= */
$("#pane-x").onclick=()=>closePane();
/* The browser's Back button (CN-033, Nov 25, 2026). The shared /assets/back.js (loaded in <head> right after
   session.js) makes each change of page in the left menu a Back step. These are the things Back closes first,
   bottom layer first; each close does exactly what that layer's own Close button or Escape does, so an
   unsaved panel still asks before it throws changes away. Never add our own pushState or change the address. */
if(window.MismoBack){
  /* The panel: like Close, except Back never throws away unsaved changes. back.js may call close() a few times in a
     row while a panel stays open, and a second Close means "leave without saving", so with unsaved changes Back
     only gives Close's warning and stays; the person then presses Save, or Close to leave without saving. */
  MismoBack.layer({ isOpen:()=>!!PANE, close:()=>{
    if(!PANE) return;
    if(!PANE.dirty) return closePane();
    const m=$("#pf-msg"); if(!m) return;
    if(!m.dataset.warned) return closePane();   /* the first Close only warns */
    m.textContent="You have changes that aren't saved. Press Close again to leave without saving.";
  } });
  MismoBack.layer({ isOpen:()=>!!HH.modal, close:()=>{ const b=HH.modal && HH.modal.querySelector(".hh-hd .btn"); if(b) b.click(); } });
  MismoBack.layer({ isOpen:()=>!!$("#mn-pop"), close:()=>{ const d=$("#mn-pop"); if(d) d.dispatchEvent(new KeyboardEvent("keydown",{key:"Escape",bubbles:false,cancelable:true})); } });
}
window.addEventListener("hashchange",()=>{ const h=location.hash.slice(1); if(TABS.includes(h) && h!==TAB) show(h); });
(function(){
  /* MISMO Media always opens on Home, including a refresh or a reopened tab.
     Only a link that names a page (like Amy's email, #micdup) opens that page instead. Old #overview links open Home. */
  const h=location.hash.slice(1);
  try{ sessionStorage.removeItem("mm.tab"); }catch(e){}
  show(h && TABS.includes(h) && h!=="home" ? h : "overview");
})();
badges();
connect();
