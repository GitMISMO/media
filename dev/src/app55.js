/* ================= Mailchimp › Email Builder (Jonna, Dec 15, 2026) =================
   "I want Amy to be able to type in copy and it creates the HTML ... optimized for Outlook but look amazing no matter
   the platform ... creates it, sends tests and then schedules." Amy (or anyone on the team) types the email into a form;
   MISMO Media builds Outlook-safe HTML in MISMO's Mailchimp design (the one the hand-built emails use: 600px table,
   IBM Plex with Segoe UI/Arial behind it, squared buttons in table cells, sky accents, the MISMO footer and Mailchimp's
   *|UNSUB|* and *|ARCHIVE|* tags). Check Any HTML runs the same Outlook check on HTML made anywhere else.
   Sending is MISMO Media's "Mailchimp sends" job in marketing-hq-data (.github/mailchimp-send.mjs, every 5 minutes,
   through Mailchimp's API with the MAILCHIMP_API_KEY secret MISMO Media already reads reports with):
   - Send Test: makes (or updates) the campaign in Mailchimp as a draft, puts this HTML in it, and sends a test to the
     test addresses. Tests go only to @mismo.org and @mba.org addresses.
   - Approve & Schedule: Amy only (Jonna, Dec 15, 2026: "Amy only"). Only the exact HTML that was last tested can be
     approved; any change after the test needs a new test. The job schedules the campaign for the send time (Mailchimp
     takes quarter hours, Eastern). Unschedule takes it back to a draft.
   - Record: collection `mcdrafts` {name, subject, preview, list, segment, sendDate, sendTime, mode ("build" | "own"),
     own (pasted HTML), the copy fields below, testTo, html (what the job sends), testReq {id, at, by, sig},
     approval {id, at, by, sig, sendAt}, unsched {id, at, by}, archived}. html is cleared once Mailchimp has it sent.
   - The job writes `mcsend` (data/mcsend.json): mcsend/_meta {at, lists:[{id, name, members}], segments:{<list id>:
     [{id, name, type, members}]}, from}, mcsend/_run {at, ok, error, lastOk}, and mcsend/<draft id> {campaignId, webId,
     status (draft | tested | scheduled | sent | error), testDone, testAt, testTo, sig, schedDone, scheduledFor,
     unschedDone, sentAt, error, at}.
   Contract: Connections Map row "MISMO Media (Email Builder) → Mailchimp". dev/tests/mcbuilder.js. */
const MCB={show:"open", dev:"desk"};
const MCB_APPROVERS=["amoses@mismo.org","amoses@mba.org"];
const MCB_TEST_OK=/^[^\s@]+@(mismo|mba)\.org$/i;
const MCB_TEST_DEF="amoses@mismo.org, kbradshaw@mismo.org, jcritchley@mismo.org";
const MCB_IMG="<"+"img";   /* split so the browser's look-ahead never fetches email pictures while the page loads */
const MCB_LOGO="https://higherlogicdownload.s3.amazonaws.com/MISMO/02543d2e-502a-4e6e-91e0-38c2c168f75a/UploadedImages/MISMO_Brand_2026/MISMO_FINAL_Full_Color.png";
const MCB_F="font-family:'IBM Plex Sans',-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;";
const MCB_SECS=[1,2,3,4];
const mcbCan=()=>!TOUR && typeof CANWRITE!=="undefined" && CANWRITE;
const mcbMe=()=>String(typeof myaEmail==="function"?myaEmail():"").toLowerCase();
const mcbApprover=()=>MCB_APPROVERS.includes(mcbMe());
const mcbMeta=()=>(S.mcsend||{})._meta||null;
const mcbRun=()=>(S.mcsend||{})._run||null;
const mcbJob=id=>(S.mcsend||{})[id]||null;
function mcbSig(s){ let h=2166136261>>>0; s=String(s||""); for(let i=0;i<s.length;i++) h=Math.imul(h^s.charCodeAt(i),16777619)>>>0; return h.toString(36); }
const mcbE=s=>esc(String(s==null?"":s));
const mcbHref=u=>{ const s=String(u||"").trim(); return /^(https?:\/\/|mailto:)/i.test(s) ? s : ""; };

/* ---------- the email ---------- */
function mcbPara(md){ return md && String(md).trim() ? mdEmail(md, MCB_F+"margin:14px 0 0 0;font-size:16px;line-height:25px;color:#2b4357;", "color:#14486e;font-weight:700;text-decoration:underline;word-break:break-word;",
  {li:MCB_F+"font-size:16px;line-height:25px;color:#2b4357;margin:0 0 6px", h3:MCB_F+"margin:18px 0 0 0;font-size:17px;line-height:24px;font-weight:700;color:#0d314c;",
   img:b=>{ const r=typeof rtImgInfo==="function"?rtImgInfo(b.ref):{}; const src=r.hl||""; if(!src) return ""; return '<div style="margin:16px 0 0 0;text-align:center">'+MCB_IMG+' src="'+mcbE(src)+'" alt="'+mcbE(b.alt||"")+'" width="536" style="display:block;width:100%;max-width:536px;height:auto;border:0;margin:0 auto;"></div>'; }}).replace(/^(<(?:p|h3) style="[^"]*?)margin:1[48]px 0 0 0;/,"$1margin:0;").split('<td style="padding:0px 0 6px">').join('<td style="padding:12px 0 0px">') : ""; }
function mcbBtn(label, href, solid){
  const u=mcbHref(href); if(!label || !u) return "";
  const bg=solid?"#0d314c":"#ffffff", fg=solid?"#ffffff":"#0d314c";
  return '<table role="presentation" cellpadding="0" cellspacing="0" border="0" class="btn" style="border-collapse:separate;"><tr><td align="center" bgcolor="'+bg+'" style="background:'+bg+';border:2px solid #0d314c;border-radius:6px;padding:12px 18px;white-space:nowrap;"><a href="'+mcbE(u)+'" target="_blank" style="'+MCB_F+'display:block;font-size:15px;line-height:20px;font-weight:700;color:'+fg+';text-decoration:none;white-space:nowrap;">'+mcbE(label)+'&nbsp;&rarr;</a></td></tr></table>';
}
function mcbHeaderSrc(d){ const im=d.headerLib && S.images && S.images[d.headerLib]; if(im && im.hlUrl) return im.hlUrl; const u=String(d.headerUrl||"").trim(); return /^https:\/\//i.test(u)?u:""; }
/* MISMO's Mailchimp design, every block a table so Outlook on Windows keeps it */
function mcbBuild(d){
  const px='class="px" bgcolor="#ffffff" style="background:#ffffff;border-left:1px solid #d5e2ed;border-right:1px solid #d5e2ed;';
  const bar=w=>'<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:12px 0 0 0;"><tr><td width="'+w+'" height="3" bgcolor="#74bfeb" style="width:'+w+'px;height:3px;font-size:0;line-height:0;background:#74bfeb;">&nbsp;</td></tr></table>';
  const hdr=mcbHeaderSrc(d);
  let rows='<tr><td align="right" style="padding:0 4px 10px 0;'+MCB_F+'font-size:12.5px;line-height:18px;"><a href="*|ARCHIVE|*" target="_blank" style="color:#44607a;text-decoration:underline;">View this email in your browser</a></td></tr>';
  if(hdr){ const img=MCB_IMG+' src="'+mcbE(hdr)+'" width="600" alt="'+mcbE(d.headerAlt||d.title||"")+'" style="display:block;width:100%;max-width:600px;height:auto;border:0;border-radius:8px 8px 0 0;'+MCB_F+'font-size:18px;line-height:26px;color:#ffffff;">';
    rows+='<tr><td bgcolor="#0d314c" style="background:#0d314c;border-radius:8px 8px 0 0;font-size:0;line-height:0;">'+(mcbHref(d.headerLink)?'<a href="'+mcbE(mcbHref(d.headerLink))+'" target="_blank">'+img+'</a>':img)+'</td></tr>'; }
  else rows+='<tr><td align="center" bgcolor="#ffffff" style="background:#ffffff;border:1px solid #d5e2ed;border-bottom:0;border-top:4px solid #74bfeb;border-radius:8px 8px 0 0;padding:22px 32px 6px 32px;"><a href="https://www.mismo.org/" target="_blank">'+MCB_IMG+' src="'+MCB_LOGO+'" width="150" alt="MISMO" style="display:block;width:150px;height:auto;border:0;margin:0 auto;"></a></td></tr>';
  const b1=mcbBtn(d.btn1, d.btn1Url, true), b2=mcbBtn(d.btn2, d.btn2Url, false);
  rows+='<tr><td '+px+'padding:32px 32px 32px 32px;">'+
    (d.eyebrow?'<div style="'+MCB_F+'font-size:12px;line-height:16px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:#2477b8;margin:0 0 8px 0;">'+mcbE(d.eyebrow)+'</div>':'')+
    '<h1 class="h1" style="'+MCB_F+'margin:0;font-size:32px;line-height:38px;font-weight:700;letter-spacing:-.015em;color:#0d314c;">'+mcbE(d.title||d.subject||"")+(d.titleAccent?'<br><span style="color:#2477b8;">'+mcbE(d.titleAccent)+'</span>':'')+'</h1>'+
    (d.tagline?'<div class="tag" style="'+MCB_F+'margin:12px 0 0 0;font-size:17px;line-height:24px;font-weight:600;color:#44607a;">'+mcbE(d.tagline)+'</div>':'')+bar(60)+
    (d.intro?'<div style="margin:18px 0 0 0;">'+mcbPara(d.intro)+'</div>':'')+
    (b1||b2?'<table role="presentation" cellpadding="0" cellspacing="0" border="0" class="btnw" style="margin:22px 0 0 0;"><tr>'+(b1?'<td class="stack" style="padding-right:12px;">'+b1+'</td>':'')+(b2?'<td class="stack gap">'+b2+'</td>':'')+'</tr></table>':'')+
    '</td></tr>';
  MCB_SECS.forEach((n,i)=>{ const h=d["s"+n+"Head"], body=d["s"+n+"Body"]; if(!h && !(body&&String(body).trim())) return;
    const btn=mcbBtn(d["s"+n+"Btn"], d["s"+n+"Url"], true);
    rows+='<tr><td class="px" bgcolor="#f6fafd" style="background:#f6fafd;border-left:1px solid #d5e2ed;border-right:1px solid #d5e2ed;padding:'+(i?'28px':'32px')+' 32px 32px 32px;border-top:1px solid #d5e2ed;">'+
      (d["s"+n+"Eye"]?'<div style="'+MCB_F+'font-size:12px;line-height:16px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:#2477b8;">'+mcbE(d["s"+n+"Eye"])+'</div>':'')+
      (h?'<h2 class="h2c" style="'+MCB_F+'margin:'+(d["s"+n+"Eye"]?'6px':'0')+' 0 0 0;font-size:24px;line-height:31px;font-weight:700;color:#0d314c;letter-spacing:-.01em;">'+mcbE(h)+'</h2>'+bar(48):'')+
      '<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="margin:20px 0 0 0;border-collapse:separate;"><tr><td class="card" bgcolor="#ffffff" style="background:#ffffff;border:1px solid #d5e2ed;border-top:4px solid #74bfeb;border-radius:6px;padding:20px 22px 22px 22px;">'+
      mcbPara(body)+(btn?'<table role="presentation" cellpadding="0" cellspacing="0" border="0" class="btnw" style="margin:18px 0 0 0;"><tr><td>'+btn+'</td></tr></table>':'')+'</td></tr></table></td></tr>'; });
  if(d.contactName || d.contactEmail){
    const em=String(d.contactEmail||"").trim();
    rows+='<tr><td '+px+'padding:24px 32px;border-top:1px solid #d5e2ed;"><div style="'+MCB_F+'text-align:center;font-size:16px;line-height:25px;color:#2b4357;"><strong style="font-size:18px;color:#0d314c;">Questions?</strong><br>Contact '+mcbE(d.contactName||"")+(d.contactTitle?', '+mcbE(d.contactTitle):'')+
      (em?'<br><a href="mailto:'+mcbE(em)+'" style="color:#14486e;font-weight:700;text-decoration:underline;">'+mcbE(em)+'</a>':'')+'</div></td></tr>';
  }
  rows+='<tr><td class="px" align="center" bgcolor="#ffffff" style="background:#ffffff;border:1px solid #d5e2ed;border-top:3px solid #74bfeb;border-radius:0 0 8px 8px;padding:26px 32px 28px 32px;">'+
    '<a href="https://www.mismo.org/" target="_blank">'+MCB_IMG+' src="'+MCB_LOGO+'" width="150" alt="MISMO" style="display:block;width:150px;height:auto;border:0;margin:0 auto 14px auto;"></a>'+
    '<div style="'+MCB_F+'font-size:12.5px;line-height:20px;color:#44607a;">MISMO&reg;, a wholly owned subsidiary of the Mortgage Bankers Association<br>1919 M Street NW, 5th Floor, Washington, DC 20036<br><a href="https://www.mismo.org/" target="_blank" style="color:#14486e;font-weight:700;text-decoration:none;">mismo.org</a></div>'+
    '<div style="'+MCB_F+'margin:12px 0 0 0;font-size:12.5px;line-height:20px;color:#44607a;"><a href="*|UNSUB|*" style="color:#44607a;text-decoration:underline;">Unsubscribe</a> &nbsp;&middot;&nbsp; <a href="*|UPDATE_PROFILE|*" style="color:#44607a;text-decoration:underline;">Update Your Preferences</a></div></td></tr>';
  const pad=Array(60).fill("&#8199;&#65279;&#847;").join(" ");
  return '<!DOCTYPE html>\n<html lang="en" xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">\n<head>\n<meta charset="UTF-8">\n<meta http-equiv="X-UA-Compatible" content="IE=edge">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n'+
    '<meta name="format-detection" content="telephone=no,date=no,address=no,email=no">\n<meta name="color-scheme" content="light only">\n<meta name="supported-color-schemes" content="light only">\n<title>*|MC:SUBJECT|*</title>\n'+
    '<!--[if mso]><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml><style>*{font-family:Arial,sans-serif !important;}</style><![endif]-->\n'+
    '<!--[if !mso]><!--><link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;600;700&display=swap" rel="stylesheet"><!--<![endif]-->\n'+
    '<style>\nbody{margin:0;padding:0;width:100%!important;-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%;}\ntable,td{mso-table-lspace:0pt;mso-table-rspace:0pt;}\nimg{-ms-interpolation-mode:bicubic;}\n'+
    '@media only screen and (max-width:620px){\n  .wrap{width:100%!important;}\n  .px{padding-left:16px!important;padding-right:16px!important;}\n  .card{padding-left:16px!important;padding-right:16px!important;}\n  .stack{display:block!important;width:100%!important;padding-left:0!important;padding-right:0!important;box-sizing:border-box!important;}\n  .gap{padding-top:10px!important;}\n  .h1{font-size:27px!important;line-height:33px!important;}\n  .h2c{font-size:20px!important;line-height:27px!important;}\n  .tag{font-size:15.5px!important;}\n  .btn,.btnw{width:100%!important;}\n}\n</style>\n</head>\n'+
    '<body style="margin:0;padding:0;background:#eef3f8;">\n'+(d.preview?'<div style="display:none;max-height:0;overflow:hidden;mso-hide:all;font-size:1px;line-height:1px;color:#eef3f8;opacity:0;">'+mcbE(d.preview)+' '+pad+'</div>\n':'')+
    '<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" bgcolor="#eef3f8" style="background:#eef3f8;"><tr><td align="center" style="padding:16px 8px 28px 8px;">\n'+
    '<!--[if mso]><table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" align="center"><tr><td><![endif]-->\n'+
    '<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="600" class="wrap" style="width:600px;max-width:600px;border-collapse:separate;">\n'+rows+'\n</table>\n<!--[if mso]></td></tr></table><![endif]-->\n</td></tr></table>\n</body>\n</html>\n';
}
function mcbHtml(d){ return d.mode==="own" ? String(d.own||"") : mcbBuild(d); }

/* ---------- the Outlook check (any HTML) ---------- */
function mcbCheck(html){
  const h=String(html||""), out=[], add=(lv,m)=>out.push([lv,m]);
  if(!h.trim()) return [["bad","There's no HTML yet."]];
  const styles=(h.match(/style="[^"]*"/gi)||[]).join(" ").toLowerCase()+" "+((h.match(/<style[\s\S]*?<\/style>/gi)||[]).join(" ").toLowerCase());
  if(!/^\s*<!doctype html/i.test(h)) add("warn","It doesn't start with <!DOCTYPE html>. Some email apps lay it out differently without it.");
  if(!/<table/i.test(h)) add("bad","It isn't built with tables. Outlook on Windows ignores most layout that isn't in tables.");
  if(!/<!--\[if mso\]>/i.test(h)) add("warn","There's no Outlook-only section (<!--[if mso]>). Outlook on Windows may make it wider than 600px.");
  if(/display\s*:\s*(flex|grid|inline-flex)/.test(styles)) add("bad","It uses flex or grid layout, which Outlook on Windows ignores. Use tables.");
  if(/position\s*:\s*(absolute|fixed|relative)/.test(styles)) add("bad","It positions things with position:, which Outlook and Gmail drop.");
  if(/background-image|background\s*:[^;"]*url\(/.test(styles)) add("warn","It has a background picture. Outlook on Windows won't show it; anything written on top of it must still read on the plain color.");
  if(/(^|[;"\s])float\s*:/.test(styles)) add("warn","It floats something. Outlook on Windows doesn't float; it'll stack.");
  if(/max-width\s*:\s*\d+px/.test(styles) && !/<!--\[if mso\]>/i.test(h)) add("warn","Width is set with max-width only. Outlook on Windows ignores max-width.");
  if(/font-family/.test(styles) && !/(arial|helvetica|segoe ui|sans-serif)/.test(styles)) add("warn","The fonts have no common fallback (Arial, Helvetica or sans-serif). Outlook would fall back to Times New Roman.");
  const imgs=h.match(/<img\b[^>]*>/gi)||[];
  const noAlt=imgs.filter(t=>!/\balt="[^"]+"/i.test(t)).length, notHttps=imgs.filter(t=>!/\bsrc="https:\/\//i.test(t)).length, noW=imgs.filter(t=>!/\bwidth="\d+"/i.test(t)).length;
  if(notHttps) add("bad",notHttps+" picture"+(notHttps>1?"s aren't":" isn't")+" on a public https:// address (a file or pasted picture data won't show in anyone's inbox).");
  if(noAlt) add("warn",noAlt+" picture"+(noAlt>1?"s have":" has")+" no description (alt). Outlook blocks pictures until the reader allows them, so the description is what they see.");
  if(noW) add("warn",noW+" picture"+(noW>1?"s have":" has")+" no width=\"…\". Outlook on Windows shows pictures at their full size without it.");
  const aPad=(h.match(/<a\b[^>]*style="[^"]*padding[^"]*"[^>]*>/gi)||[]).length;
  if(aPad) add("warn",aPad+" link"+(aPad>1?"s are":" is")+" styled as a button with padding on the link. Outlook drops that padding; put the color and padding on the table cell around it.");
  if(/\[(link|url)\]|\bTBD\b|\bXXX\b|lorem ipsum/i.test(h)) add("bad","There's a placeholder left in it ([link], TBD, XXX or lorem ipsum).");
  if(/href="\s*"|href="#"/i.test(h)) add("bad","A link goes nowhere (an empty or # link).");
  if(/href="http:\/\//i.test(h)) add("warn","A link starts with http:// instead of https://.");
  if(/<script|<form|<iframe|<video/i.test(h)) add("bad","It has a script, form, frame or video. Email apps strip these.");
  if(!/\*\|UNSUB\|\*/.test(h)) add("bad","There's no *|UNSUB|* link. Mailchimp won't send a campaign without an unsubscribe link.");
  if(!/\*\|ARCHIVE\|\*/.test(h)) add("warn","There's no “View this email in your browser” link (*|ARCHIVE|*).");
  if(!/@media[^{]*max-width/i.test(h)) add("warn","There are no phone styles (@media). It may be small and wide on a phone.");
  if(/border-radius:\s*(999|50)/.test(styles)) add("warn","Something is pill-shaped. MISMO buttons are squared off (6px corners).");
  const kb=Math.round(new Blob([h]).size/1024);
  if(kb>100) add("warn","It's "+kb+" KB. Gmail cuts off emails over about 102 KB with “Message clipped”.");
  if(!out.some(x=>x[0]==="bad"||x[0]==="warn")) add("ok","Ready for Outlook: tables throughout, an Outlook-only section, pictures with descriptions and widths, buttons in table cells, phone styles and Mailchimp's unsubscribe link. "+kb+" KB.");
  return out;
}
function mcbCheckHtml(list){ return '<div class="mcb-check">'+list.map(([lv,m])=>'<div class="mcb-ck '+lv+'"><b>'+(lv==="bad"?"Fix":lv==="warn"?"Check":"Ready")+'</b><span>'+esc(m)+'</span></div>').join("")+'</div>'; }

/* ---------- where each email is ---------- */
function mcbState(d){
  const j=mcbJob(d.id)||{}, sig=mcbSig(mcbHtml(d));
  if(j.status==="sent") return {k:"sent", label:"Sent", cls:"ok", j};
  if(j.error && (!j.at || (d.updatedAt||"")<=j.at)) return {k:"error", label:"Mailchimp Said No", cls:"bad", j};
  if(d.approval && j.schedDone===d.approval.id && j.status==="scheduled") return {k:"scheduled", label:"Scheduled "+mcbWhen(j.scheduledFor), cls:"ok", j};
  if(d.approval && d.approval.sig===sig && !(d.unsched && d.unsched.at>d.approval.at)) return {k:"approving", label:"Approved · Scheduling", cls:"wait", j};
  if(d.testReq && j.testDone===d.testReq.id) return d.testReq.sig===sig ? {k:"tested", label:"Test Sent · Waiting for Amy", cls:"review", j} : {k:"changed", label:"Changed Since the Test", cls:"wait", j};
  if(d.testReq) return {k:"testing", label:"Sending the Test", cls:"wait", j};
  return {k:"draft", label:"Draft", cls:"", j};
}
function mcbWhen(iso){ if(!iso) return ""; const d=new Date(iso); if(isNaN(d)) return ""; return d.toLocaleString("en-US",{timeZone:"America/New_York", month:"short", day:"numeric", hour:"numeric", minute:"2-digit"})+" ET"; }
/* the send time as UTC, from an Eastern date and time, on a quarter hour (Mailchimp schedules only on :00, :15, :30, :45) */
function mcbSendAt(d){
  if(!d.sendDate) return "";
  const [hh,mm]=String(d.sendTime||"10:00").split(":").map(Number), q=Math.round((mm||0)/15)*15;
  const guess=new Date(d.sendDate+"T"+String(hh+(q===60?1:0)).padStart(2,"0")+":"+String(q%60).padStart(2,"0")+":00Z");
  const et=new Date(guess.toLocaleString("en-US",{timeZone:"America/New_York"})), utc=new Date(guess.toLocaleString("en-US",{timeZone:"UTC"}));
  return new Date(guess.getTime()+(utc-et)).toISOString();
}
function mcbTestList(d){ return String(d.testTo||MCB_TEST_DEF).split(/[\s,;]+/).map(s=>s.trim().toLowerCase()).filter(Boolean); }

/* ---------- the card on the Mailchimp page ---------- */
/* Jonna, Dec 15, 2026: hidden from the team until she has gone over it with Amy and tested it ("i need to go over it with
   her and test it a few times before we hand it over"). Only Jonna sees the card; empty MCB_PREVIEW to hand it over, and take the
   "shows only to Jonna" sentence out of Help (app6.js) then. */
const MCB_PREVIEW=["jcritchley@mismo.org","jcritchley@mba.org"];
const mcbShown=()=>!MCB_PREVIEW.length || MCB_PREVIEW.includes(mcbMe());
function mcbCard(){
  if(!mcbShown()) return "";
  const all=vals("mcdrafts").filter(d=>!d.archived).sort((a,b)=>String(b.updatedAt||b.at||"").localeCompare(String(a.updatedAt||a.at||"")));
  const r=mcbRun();
  /* the header note says what the Mailchimp sends job last reported (Jonna, Dec 29, 2026: "text is crowded"; it also said
     the job hadn't reported in whenever its last check was over an hour old, though GitHub runs it less often than set) */
  const note=!r ? 'waiting for the first Mailchimp check' : r.ok ? 'Mailchimp connected · checked '+mcbWhen(r.lastOk||r.at) : 'Mailchimp’s last check failed';
  const row=d=>{ const s=mcbState(d); return '<tr class="click" data-mcb="'+esc(d.id)+'"><td>'+esc(d.name||d.subject||"Untitled Email")+'<div class="hint">'+esc(d.subject||"")+'</div></td><td class="nw">'+esc(d.sendDate?fS(d.sendDate)+" "+(d.sendTime||""):"—")+'</td><td>'+(s.cls?'<span class="chip '+s.cls+'">'+esc(s.label)+'</span>':esc(s.label))+'</td></tr>'; };
  const txt='margin:0;font-size:13px;line-height:1.55;color:var(--ink-2)';
  return '<div class="card" id="mcb-card"><div class="ch"><h2>Email Builder</h2><span class="cnt">'+all.length+'</span><span class="note" title="'+esc(note)+'">'+esc(note)+'</span><div class="r"><button class="btn" type="button" id="mcb-check">Check Any HTML</button><button class="btn pri" type="button" id="mcb-new">+ New Email</button></div></div>'+
    '<div class="mcb-intro" style="padding:14px 16px '+(all.length?'12px':'16px')+'"><p style="'+txt+'">Type the email in, and MISMO Media builds Outlook-safe HTML in MISMO’s design. <b>Send Test</b> puts it in Mailchimp and sends a test to the team; once Amy approves the test, it’s scheduled for the send time.</p>'+
    (all.length?'':'<p style="'+txt+';margin-top:8px;color:var(--ink-3)">No emails yet. Press <b>+ New Email</b> to start one.</p>')+'</div>'+
    (all.length?'<div class="tw" tabindex="0"><table class="t"><thead><tr><th>Email</th><th>Sends</th><th>Where It Is</th></tr></thead><tbody>'+all.map(row).join("")+'</tbody></table></div>':'')+'</div>';
}
function wireMcb(el){
  const n=$("#mcb-new",el); if(n) n.onclick=()=>mcbOpen(null);
  const c=$("#mcb-check",el); if(c) c.onclick=()=>mcbChecker();
  $$("[data-mcb]",el).forEach(r=>r.onclick=()=>mcbOpen(r.dataset.mcb));
}

/* ---------- the editor ---------- */
function mcbListOpts(){ const m=mcbMeta(); return (m && m.lists||[]).map(l=>[l.id, l.name+" ("+(+l.members||0).toLocaleString()+")"]); }
function mcbSegOpts(list){ const m=mcbMeta(); const segs=(m && m.segments && m.segments[list])||[]; return [["","Everyone in the audience"]].concat(segs.map(s=>[String(s.id), s.name+(s.type==="static"?" (tag)":"")+" · "+(+s.members||0).toLocaleString()])); }
function mcbFields(d){
  const lists=mcbListOpts(), list=d.list||(lists[0]&&lists[0][0])||"";
  const f=[{sec:"Campaign"},{k:"name",label:"Campaign Name",ph:"Winter Summit New Initiatives"},{k:"subject",label:"Subject Line"},{k:"preview",label:"Preview Text",hint:"The line inboxes show after the subject.",wide:true},
    {k:"list",label:"Audience",type:"select",opts:lists.length?lists:[["","(the Mailchimp sends job fills this in)"]]},{k:"segment",label:"Send To",type:"select",opts:mcbSegOpts(list)},
    {k:"sendDate",label:"Send On",type:"date"},{k:"sendTime",label:"Send Time (Eastern)",ph:"10:00",hint:"24-hour, on a quarter hour (10:00, 13:15)."},
    {k:"mode",label:"How It's Made",type:"select",opts:[["build","Type it in (MISMO Media builds the HTML)"],["own","Paste my own HTML"]]}];
  if(d.mode==="own") return f.concat([{sec:"Your HTML"},{k:"own",label:"HTML",type:"textarea",rows:12,ph:"Paste the whole email, from <!DOCTYPE html> to </html>"}]);
  f.push({sec:"Top of the Email"},{k:"headerLib",label:"Header Picture from the Image Library",type:"select",blank:true,opts:(typeof hdrLibOpts==="function"?hdrLibOpts(d.headerLib||""):[])},{k:"headerUrl",label:"…or Header Picture Link",type:"url",ph:"https://… (600 wide)"},
    {k:"headerAlt",label:"Header Picture Description",wide:true,ph:"What the picture says, for readers who don't see pictures"},{k:"headerLink",label:"Header Picture Links To",type:"url"},
    {k:"eyebrow",label:"Small Label Above the Title"},{k:"title",label:"Title",wide:true},{k:"titleAccent",label:"Second Title Line (in blue)",wide:true},{k:"tagline",label:"Tagline",wide:true},
    {k:"intro",label:"Opening",type:"rich",rows:4},{k:"btn1",label:"Main Button Words"},{k:"btn1Url",label:"Main Button Link",type:"url"},{k:"btn2",label:"Second Button Words"},{k:"btn2Url",label:"Second Button Link",type:"url"});
  MCB_SECS.forEach(n=>f.push({sec:"Section "+n},{k:"s"+n+"Eye",label:"Small Label"},{k:"s"+n+"Head",label:"Heading"},{k:"s"+n+"Body",label:"Text",type:"rich",rows:4},{k:"s"+n+"Btn",label:"Button Words"},{k:"s"+n+"Url",label:"Button Link",type:"url"}));
  f.push({sec:"Questions? Box"},{k:"contactName",label:"Name"},{k:"contactTitle",label:"Title"},{k:"contactEmail",label:"Email"});
  return f;
}
function mcbPreview(d){
  const html=mcbHtml(d), s=mcbState(d), j=s.j||{};
  const job=[j.campaignId?'In Mailchimp as a '+(j.status==="scheduled"?"scheduled campaign":j.status==="sent"?"sent campaign":"draft")+(j.webId?' · <a href="https://admin.mailchimp.com/campaigns/edit?id='+esc(j.webId)+'" target="_blank" rel="noopener">Open in Mailchimp</a>':''):'',
    j.testAt?'Test sent '+esc(mcbWhen(j.testAt))+' to '+esc((j.testTo||[]).join(", ")):'',
    j.error?'<span class="bad">Mailchimp said: '+esc(j.error)+'</span>':''].filter(Boolean).join("<br>");
  return '<div class="mcb-state"><span class="chip '+s.cls+'">'+esc(s.label)+'</span>'+(job?'<div class="hint">'+job+'</div>':'')+'</div>'+
    '<div class="subtabs" role="group" aria-label="Preview size"><button type="button" data-mcbdev="desk" aria-pressed="'+(MCB.dev==="desk")+'">Desktop</button><button type="button" data-mcbdev="phone" aria-pressed="'+(MCB.dev==="phone")+'">Phone</button></div>'+
    '<div class="mcb-frame'+(MCB.dev==="phone"?" phone":"")+'"><iframe title="Email preview" sandbox="allow-popups" id="mcb-if"></iframe></div>'+
    '<div class="fsec">Outlook Check</div>'+mcbCheckHtml(mcbCheck(html));
}
function mcbWirePreview(b, d){
  const f=$("#mcb-if",b); if(f){ f.srcdoc=mcbHtml(d); f.onload=()=>{ try{ f.style.height=Math.min(4000,f.contentDocument.documentElement.scrollHeight+20)+"px"; }catch(e){} }; }
  $$("[data-mcbdev]",b).forEach(x=>x.onclick=()=>{ MCB.dev=x.dataset.mcbdev; const box=$("#f-_pv",b); if(box){ box.innerHTML=mcbPreview(d); mcbWirePreview(b,d); } });
}
function mcbOpen(id){
  const rec=id ? S.mcdrafts[id] : null; if(id && !rec) return;
  const d=Object.assign({mode:"build", sendTime:"10:00", testTo:MCB_TEST_DEF, contactName:"Amy Moses", contactTitle:"VP, Strategic Growth, MISMO", contactEmail:"amoses@mismo.org"}, rec||{});
  const did=id||uid("mcb"); d.id=did;
  if(!d.list){ const l=mcbListOpts(); if(l[0]) d.list=l[0][0]; }
  const fields=[{k:"_pv",type:"html",html:()=>mcbPreview(d)}].concat(mcbFields(d)).concat([{sec:"Tests"},{k:"testTo",label:"Send Tests To",wide:true,hint:"MISMO and MBA addresses only, separated by commas."}]);
  const can=mcbCan();
  const save=async v=>{ const nd=Object.assign({}, S.mcdrafts[did]||{}, v, {id:did, updatedAt:new Date().toISOString(), updatedBy:(typeof myaEmail==="function"?myaEmail():"")});
    delete nd._pv; if(await put("mcdrafts", did, nd)===false) throw new Error("not saved"); Object.assign(d, nd); return nd; };
  const st=mcbState(d);
  const buttons=!can?[]:[
    {label:"Preview Changes", run:async v=>{ Object.assign(d,v); const box=$("#f-_pv"); if(box){ box.innerHTML=mcbPreview(d); mcbWirePreview($("#pane-body"),d); } }},
    {label:"Copy HTML", run:async v=>{ Object.assign(d,v); copyText(mcbHtml(d),"Email HTML"); }},
    {label:"Send Test", run:async v=>{ Object.assign(d,v); const tos=mcbTestList(d), bad=tos.filter(t=>!MCB_TEST_OK.test(t));
      if(!tos.length || bad.length){ $("#pf-msg").textContent=bad.length?"Tests go only to MISMO and MBA addresses: "+bad.join(", "):"Add at least one test address."; return; }
      if(!d.list){ $("#pf-msg").textContent="Pick the audience first (the Mailchimp sends job fills the list in)."; return; }
      if(!d.subject){ $("#pf-msg").textContent="Add a subject line first."; return; }
      const html=mcbHtml(d), errs=mcbCheck(html).filter(x=>x[0]==="bad");
      if(errs.length){ $("#pf-msg").textContent="Fix what the Outlook check says first: "+errs[0][1]; return; }
      await save(Object.assign(v,{html, testReq:{id:uid("t"), at:new Date().toISOString(), by:(typeof myaEmail==="function"?myaEmail():""), sig:mcbSig(html), to:tos}}));
      toast("Test requested. Mailchimp sends it within about 5 minutes."); closePane(true); renderMailchimp(); }},
    mcbApprover() && st.k==="tested" ? {label:"Approve & Schedule", run:async v=>{ Object.assign(d,v); const html=mcbHtml(d), sig=mcbSig(html), at=mcbSendAt(d);
      if(!d.testReq || d.testReq.sig!==sig){ $("#pf-msg").textContent="This changed since the test. Send a new test first."; return; }
      if(!at || Date.parse(at)<Date.now()+15*60000){ $("#pf-msg").textContent="Pick a send date and time at least 15 minutes from now."; return; }
      if(!window.confirm("Schedule “"+(d.subject||d.name)+"” for "+mcbWhen(at)+"?")) return;
      await save(Object.assign(v,{html, approval:{id:uid("a"), at:new Date().toISOString(), by:mcbMe(), sig, sendAt:at}}));
      toast("Approved. Mailchimp schedules it within about 5 minutes."); closePane(true); renderMailchimp(); }} : null,
    (st.k==="scheduled"||st.k==="approving") ? {label:"Unschedule", run:async v=>{ await save({unsched:{id:uid("u"), at:new Date().toISOString(), by:mcbMe()}, approval:null}); toast("Unscheduling. It goes back to a draft in Mailchimp."); closePane(true); renderMailchimp(); }} : null
  ].filter(Boolean);
  openPane({eye:"Mailchimp · Email Builder", title:d.name||d.subject||"New Email", data:d, fields,
    save: can ? async v=>{ await save(v); renderMailchimp(); } : null, buttons,
    del: can && rec ? async()=>{ await patch("mcdrafts", did, {archived:true}); renderMailchimp(); } : null, delLabel:"Archive",
    after:b=>{ mcbWirePreview(b,d); const m=$("#f-mode",b); if(m) m.onchange=()=>{ const v=readFields(fields); if(v) Object.assign(d,v); d.mode=m.value; PANE.dirty=true; mcbReopen(d); };
      const l=$("#f-list",b), sg=$("#f-segment",b); if(l && sg) l.onchange=()=>{ sg.innerHTML=mcbSegOpts(l.value).map(([v,t])=>'<option value="'+esc(v)+'">'+esc(t)+'</option>').join(""); }; }});
}
/* switching between typing it in and pasting HTML keeps what's been typed */
function mcbReopen(d){ const keep=Object.assign({}, d); closePane(true); setTimeout(()=>{ const rec=S.mcdrafts[keep.id]; S.mcdrafts[keep.id]=Object.assign({}, rec||{}, keep); mcbOpen(keep.id); if(!rec) delete S.mcdrafts[keep.id]; if(PANE) PANE.dirty=true; }, 0); }
/* Check Any HTML: paste it, see it, and the Outlook check */
function mcbChecker(){
  const d={own:""};
  openPane({eye:"Mailchimp · Check Any HTML", title:"Check Any HTML", data:d,
    fields:[{k:"own",label:"Paste the Whole Email HTML",type:"textarea",rows:10,ph:"<!DOCTYPE html> … </html>"},{k:"_pv",type:"html",html:()=>'<div class="hint">Press Check to see it and what Outlook would do with it.</div>'}],
    buttons:[{label:"Check", run:async v=>{ const x={mode:"own", own:v.own}; const box=$("#f-_pv"); if(box){ box.innerHTML='<div class="subtabs" role="group" aria-label="Preview size"><button type="button" data-mcbdev="desk" aria-pressed="'+(MCB.dev==="desk")+'">Desktop</button><button type="button" data-mcbdev="phone" aria-pressed="'+(MCB.dev==="phone")+'">Phone</button></div><div class="mcb-frame'+(MCB.dev==="phone"?" phone":"")+'"><iframe title="Email preview" sandbox="allow-popups" id="mcb-if"></iframe></div><div class="fsec">Outlook Check</div>'+mcbCheckHtml(mcbCheck(v.own)); mcbWirePreview($("#pane-body"),x); } }},
      mcbCan()?{label:"Make It a Mailchimp Email", run:async v=>{ if(!String(v.own||"").trim()) return; const id=uid("mcb"); await put("mcdrafts", id, {id, mode:"own", own:v.own, name:"Pasted Email", sendTime:"10:00", testTo:MCB_TEST_DEF, updatedAt:new Date().toISOString(), updatedBy:(typeof myaEmail==="function"?myaEmail():"")}); closePane(true); renderMailchimp(); setTimeout(()=>mcbOpen(id),50); }}:null].filter(Boolean)});
}
/* once Mailchimp has it sent, the HTML copy isn't kept here (it lives in Mailchimp), so the data file stays small */
function mcbTidy(){
  if(!mcbCan() || typeof LOADED==="undefined" || !LOADED.has("mcdrafts") || !LOADED.has("mcsend")) return;
  vals("mcdrafts").forEach(d=>{ const j=mcbJob(d.id); if(j && j.status==="sent" && d.html){ patch("mcdrafts", d.id, {html:"", sentAt:j.sentAt||""}).catch(()=>{}); } });
}
/* System Health */
function hhMcSend(){
  if(TOUR || typeof LOADED==="undefined" || !LOADED.has("mcsend") || !vals("mcdrafts").length) return null;
  const r=mcbRun();
  if(!r) return hhRow("mcsend","Mailchimp Sends","warn","The Mailchimp sends job hasn't reported in yet. It runs every 5 minutes in marketing-hq-data.");
  if(!r.ok) return hhRow("mcsend","Mailchimp Sends","bad","The last Mailchimp sends run failed: "+(r.error||"no reason given")+".");
  const late=vals("mcdrafts").filter(d=>{ const s=mcbState(d); return (s.k==="testing"||s.k==="approving") && Date.parse((d.approval||d.testReq||{}).at||"")<Date.now()-30*60000; });
  if(late.length) return hhRow("mcsend","Mailchimp Sends","bad",late.length+" test or schedule request"+(late.length===1?" has":"s have")+" waited more than 30 minutes for Mailchimp.");
  return hhRow("mcsend","Mailchimp Sends","ok","Last run "+mcbWhen(r.at)+".");
}
