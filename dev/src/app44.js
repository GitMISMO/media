/* ================= Podcasts and Webinars We're Invited To (Jonna, Dec 1, 2026) =================
   "please add this to schedule: section up where we can record podcasts and webinars we're invited to". Each invitation
   is a Schedule item (pieces, channel "guest"): the show or webinar, who hosts it, who from MISMO is invited, the topic,
   the recording date and time, when it goes live, the host's contact and the links. Its own status (Invited, Accepted,
   Recorded, Live, Declined) sets the item's status too, so it counts like any other item: Live is done, Declined is
   canceled. On the calendar and Next Two Weeks under Show > Podcasts & Webinars, on the recording date and on the day
   it goes live. */
const GS_KINDS=["Podcast","Webinar"];
/* Scheduled is for a webinar only: it's on the calendar, waiting for the day (Amy, Dec 10, 2026) */
const GSTAT={invited:["Invited","wait"], accepted:["Accepted","in"], scheduled:["Scheduled","in"], recorded:["Recorded","review"], live:["Live","ok"], declined:["Declined","changes"]};
const GS_TO_P={invited:"idea", accepted:"draft", scheduled:"ready", recorded:"ready", live:"done", declined:"canceled"};
/* Status offers Scheduled only while Kind is Webinar; a podcast set to Scheduled goes back to Accepted */
function gsWireKind(b){
  const k=$("#f-kind",b), s=$("#f-invite",b); if(!k||!s) return;
  const o=s.querySelector('option[value="scheduled"]'); if(!o) return;
  const sync=()=>{ const web=k.value==="Webinar"; o.hidden=!web; o.disabled=!web; if(!web && s.value==="scheduled") s.value="accepted"; };
  k.addEventListener("change", sync); sync();
}
const GS={show:"open"};
/* an older or hand-made record without its own status reads it from the item's status */
function gsStat(p){ if(GSTAT[p.invite]) return p.invite; return ({canceled:"declined", done:"live", ready:"recorded", staged:"recorded", review:"accepted", draft:"accepted"})[p.status]||"invited"; }
function gsList(){ return vals("pieces").filter(p=>p.channel==="guest" && !p._deletedAt); }
const gsOpen=p=>!["live","declined"].includes(gsStat(p));
/* the calendar and Next Two Weeks: the recording, and the day it goes live */
function gsEvents(){
  const out=[];
  gsList().forEach(p=>{ const st=gsStat(p), kind=p.kind||"Podcast", who=p.speakers||"", nm=p.title||"Untitled";
    if(p.date) out.push({date:p.date, k:"guest", label:(st==="declined"?"Declined · ":"")+kind+" · "+nm+(who?" · "+who:""), x:st==="declined", done:st==="declined"||st==="recorded"||st==="live", who:p.owner||"", go:()=>openPiece(p.id)});
    if(p.airDate && st!=="declined") out.push({date:p.airDate, k:"guest", label:kind+" Goes Live · "+nm, done:st==="live", who:p.owner||"", go:()=>openPiece(p.id)}); });
  return out;
}
/* the section on the Schedule */
function gsCard(){
  const t=T(), all=gsList(), open=all.filter(gsOpen);
  const rows=(GS.show==="open"?open:all).slice().sort((a,b)=>GS.show==="open" ? String(a.date||"9999").localeCompare(String(b.date||"9999")) : String(b.date||"").localeCompare(String(a.date||"")));
  const yr=t.slice(0,4), done=all.filter(p=>gsStat(p)==="recorded"||gsStat(p)==="live").filter(p=>String(p.date||"").slice(0,4)===yr).length;
  return '<div class="card gscard" style="margin-top:22px"><div class="ch"><h2>Podcasts and Webinars We\'re Invited To</h2><span class="cnt">'+rows.length+'</span>'+
      '<span class="note">'+open.length+' coming up · '+done+' done in '+yr+'</span>'+
      '<div class="r" style="flex-wrap:nowrap;gap:8px"><select id="gs-show" aria-label="Show" style="width:auto">'+[["open","Coming Up"],["all","All Invitations"]].map(([v,l])=>'<option value="'+v+'"'+(GS.show===v?" selected":"")+'>'+l+'</option>').join("")+'</select>'+
      '<button class="btn sm" type="button" id="gs-add">+ Add an Invitation</button></div></div>'+
    (rows.length?'<div class="tw" tabindex="0"><table class="t"><thead><tr><th>Recording</th><th>Show or Webinar</th><th>Kind</th><th>Who From MISMO</th><th>Goes Live</th><th>Status</th></tr></thead><tbody>'+
      rows.map(p=>'<tr class="click'+(gsOpen(p)?"":" past")+'" data-gs="'+esc(p.id)+'"><td><b>'+esc(p.date?fD(p.date):"Not set")+'</b>'+(p.time?'<span class="t2">'+esc(p.time)+'</span>':'')+(p.date&&gsOpen(p)&&p.date<t&&gsStat(p)!=="recorded"?'<span class="t2" style="color:var(--bad)">past</span>':'')+'</td>'+
        '<td>'+esc(p.title||"Untitled")+(p.hostOrg||p.topic?'<span class="t2">'+esc([p.hostOrg,p.topic].filter(Boolean).join(" · "))+'</span>':'')+'</td><td>'+esc(p.kind||"Podcast")+'</td><td>'+esc(p.speakers||"—")+'</td><td>'+esc(p.airDate?fD(p.airDate):"—")+'</td><td>'+chip(GSTAT,gsStat(p))+'</td></tr>').join("")+'</tbody></table></div>'
      :'<div class="empty">'+(GS.show==="open"&&all.length?"Nothing coming up. Choose All Invitations to see the ones that are done.":"No invitations yet. Press + Add an Invitation when MISMO is asked onto a podcast or webinar.")+'</div>')+'</div>';
}
function gsWire(el){
  const sh=$("#gs-show",el); if(sh) sh.onchange=()=>{ GS.show=sh.value; renderOverview(); };
  const ad=$("#gs-add",el); if(ad) ad.onclick=e=>{ e.stopPropagation(); newPiece("guest", {invite:"invited", status:"idea", date:"", kind:"Podcast"}); };
  $$("[data-gs]",el).forEach(r=>r.onclick=()=>openPiece(r.dataset.gs));
}
/* the panel's fields for an invitation (pieceFields uses these for channel "guest") */
function gsFields(){
  return [{sec:"The Invitation"},
    {k:"title",label:"Show or Webinar",wide:true,ph:"e.g. Housing Finance Today, or the webinar's title"},
    {k:"kind",label:"Kind",type:"select",opts:GS_KINDS},
    {k:"invite",label:"Status",type:"select",opts:Object.entries(GSTAT).map(([v,[l]])=>[v,l]),get:d=>gsStat(d)},
    {k:"hostOrg",label:"Hosted By",ph:"e.g. HousingWire, MBA, a member company"},
    {k:"speakers",label:"Who From MISMO",ph:"e.g. Brian",list:PEOPLE},
    {k:"topic",label:"Topic",wide:true,ph:"What they want to talk about"},
    {k:"date",label:"Recording Date",type:"date",hint:"The day it's recorded, or the day of a live webinar"},
    {k:"time",label:"Time",ph:"e.g. 2:00 PM ET"},
    {k:"airDate",label:"Goes Live",type:"date",hint:"When the episode or recording comes out, if it's later"},
    {k:"owner",label:"Owner",type:"select",opts:PEOPLE,blank:true,hint:"Who on the team looks after it"},
    {k:"campaign",label:"Part of a Campaign",wide:true,ph:"Optional, e.g. FRAME V2.0 Announcement",list:campNames()},
    {sec:"The Host"},
    {k:"contactName",label:"Contact",ph:"Who invited us"},
    {k:"contactEmail",label:"Contact Email",ph:"name@company.com"},
    {k:"link",label:"Show or Registration Link",type:"url",ph:"https://…"},
    {k:"joinLink",label:"Link to Join the Recording",type:"url",ph:"https://…"},
    {sec:"Prep and Links"},
    {k:"copy",label:"Questions and Talking Points",type:"rich",rows:6},
    {k:"postedUrl",label:"Link Once Live",type:"url",ph:"The episode or recording, once it's out"},
    {k:"imageNote",label:"Image",ph:"Where the image is"},
    {sec:"Also Use It In"},{k:"touch",label:"Other places this goes",type:"checks",opts:[["matters","MISMO Matters"],["linkedin","LinkedIn"],["youtube","YouTube"],["mailchimp","Mailchimp"],["website","Website"]]},
    {k:"notes",label:"Notes",type:"rich",rows:3}];
}
