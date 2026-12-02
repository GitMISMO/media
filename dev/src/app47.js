/* Certification badges the CMS sends (CN-151 from CMS & Assessors, Dec 2, 2026).
   When a Mark License Agreement is signed, the CMS emails the company its service mark with the program's badge
   attached, read from Higher Logic at the address below (GitMISMO/cms-data data/service-marks.json, which names
   our image ids as mediaImage). Keep these at the same Higher Logic addresses. If one is replaced, retired or
   added (a Product, Certified Product Integration, badge say), Jonna posts a Change Notice For "CMS & Assessors"
   with the program and the new Higher Logic address. This file only warns; it never changes a record or sends.
   Contract: Connections Map row "MISMO Media -> CMS: certification badges". Test: tests/cmsbadges.js. */
const CMS_BADGES={
  "imgsp-40":{program:"SMART Doc", mark:"SMART Doc System", size:"high resolution", url:"https://higherlogicdownload.s3.amazonaws.com/MISMO/02543d2e-502a-4e6e-91e0-38c2c168f75a/UploadedImages/MISMO_Brand_2026/MISMO-Cert_SMART-Doc.png"},
  "imgsp-41":{program:"RON", mark:"RON Provider", size:"high resolution", url:"https://higherlogicdownload.s3.amazonaws.com/MISMO/02543d2e-502a-4e6e-91e0-38c2c168f75a/UploadedImages/MISMO_Brand_2026/MISMO-Cert_RON.png"},
  "imgsp-42":{program:"FRAME", mark:"FRAME Advisory Partner", size:"high resolution", url:"https://higherlogicdownload.s3.amazonaws.com/MISMO/02543d2e-502a-4e6e-91e0-38c2c168f75a/UploadedImages/MISMO_Brand_2026/MISMO-Cert_FRAME.png"},
  "imgsp-43":{program:"eVault", mark:"eVault System", size:"high resolution", url:"https://higherlogicdownload.s3.amazonaws.com/MISMO/02543d2e-502a-4e6e-91e0-38c2c168f75a/UploadedImages/MISMO_Brand_2026/MISMO-Cert_eVault.png"},
  "imgsp-44":{program:"eClosing", mark:"eClose Provider", size:"high resolution", url:"https://higherlogicdownload.s3.amazonaws.com/MISMO/02543d2e-502a-4e6e-91e0-38c2c168f75a/UploadedImages/MISMO_Brand_2026/MISMO-Cert_eClose.png"},
  "imgsp-45":{program:"Consultant", mark:"Certified Consultant", size:"high resolution", url:"https://higherlogicdownload.s3.amazonaws.com/MISMO/02543d2e-502a-4e6e-91e0-38c2c168f75a/UploadedImages/MISMO_Brand_2026/MISMO-Cert_Consultant.png"},
  "imgsp-46":{program:"SMART Doc", mark:"SMART Doc System", size:"400 x 400", url:"https://higherlogicdownload.s3.amazonaws.com/MISMO/02543d2e-502a-4e6e-91e0-38c2c168f75a/UploadedImages/MISMO_Brand_2026/Certification-Badge-SMART-Doc-System-400x400.png"},
  "imgsp-47":{program:"RON", mark:"RON Provider", size:"400 x 400", url:"https://higherlogicdownload.s3.amazonaws.com/MISMO/02543d2e-502a-4e6e-91e0-38c2c168f75a/UploadedImages/MISMO_Brand_2026/Certification-Badge-RON-Provider-400x400.png"},
  "imgsp-49":{program:"eVault", mark:"eVault System", size:"400 x 400", url:"https://higherlogicdownload.s3.amazonaws.com/MISMO/02543d2e-502a-4e6e-91e0-38c2c168f75a/UploadedImages/MISMO_Brand_2026/Certification-Badge-eVault-System-400x400.png"},
  "imgsp-50":{program:"FRAME", mark:"FRAME Advisory Partner", size:"400 x 400", url:"https://higherlogicdownload.s3.amazonaws.com/MISMO/02543d2e-502a-4e6e-91e0-38c2c168f75a/UploadedImages/MISMO_Brand_2026/Certification-Badge-FRAME-Advisory-Partner-400x400.png"},
  "imgsp-51":{program:"eClosing", mark:"eClose Provider", size:"400 x 400", url:"https://higherlogicdownload.s3.amazonaws.com/MISMO/02543d2e-502a-4e6e-91e0-38c2c168f75a/UploadedImages/MISMO_Brand_2026/Certification-Badge-eClose-Provider-400x400.png"},
  "imgsp-52":{program:"Consultant", mark:"Certified Consultant", size:"400 x 400", url:"https://higherlogicdownload.s3.amazonaws.com/MISMO/02543d2e-502a-4e6e-91e0-38c2c168f75a/UploadedImages/MISMO_Brand_2026/Certification-Badge-Certified-Consultant-400x400.png"},
  "imgsp-53":{program:"AI Governance", mark:"AI Governance", size:"400 x 400", url:"https://higherlogicdownload.s3.amazonaws.com/MISMO/02543d2e-502a-4e6e-91e0-38c2c168f75a/UploadedImages/MISMO_Brand_2026/Certification-Badge-AI-Governance-400x400.png"}
};
/* badges in the library the CMS doesn't send, on purpose (so they aren't reported as new) */
const CMS_BADGES_NOT_SENT=["imgsp-54"];   /* AI Governance, Pending */
function cmsBadge(id){ return Object.prototype.hasOwnProperty.call(CMS_BADGES,id) ? CMS_BADGES[id] : null; }
/* the note at the top of the picture's panel */
function cmsBadgeNote(id){
  const b=cmsBadge(id); if(!b) return "";
  return '<div class="hint" id="cms-badge-note"><b>The CMS sends this badge.</b> It is the '+esc(b.mark)+' service mark ('+esc(b.size)+') the CMS emails a company when its '+esc(b.program)+' Mark License Agreement is signed, from this Higher Logic address. Keep the link and keep it in the library. If it has to be replaced or retired, tell Jonna first, so a Change Notice gives the CMS the new address.</div>';
}
/* before a save changes a badge the CMS sends: the Higher Logic link or Archived. False = keep the panel open. */
function cmsBadgeOk(id, v){
  const b=cmsBadge(id); if(!b) return true;
  const im=(S.images||{})[id]||{}, now=String(v.hlUrl||"").trim(), was=String(im.hlUrl||"").trim();
  const why=[];
  if(now!==was && now!==b.url) why.push(now ? "changes its Higher Logic link" : "takes out its Higher Logic link");
  if(v.archived && !im.archived) why.push("archives it");
  if(!why.length) return true;
  return window.confirm("The CMS emails this badge ("+b.mark+", "+b.size+") to every company whose "+b.program+" Mark License Agreement is signed, from its Higher Logic address.\n\nThis "+why.join(" and ")+". Save anyway? Then tell Jonna, so a Change Notice gives the CMS the new address.");
}
/* what differs from what the CMS uses: missing, archived, a different link, or a new certification badge */
function cmsBadgeIssues(){
  const all=S.images||{}, out=[];
  Object.keys(CMS_BADGES).forEach(id=>{ const b=CMS_BADGES[id], im=all[id], nm=b.mark+" ("+b.size+")";
    if(!im || im._deletedAt) out.push(nm+": no longer in the library");
    else if(im.archived) out.push(nm+": archived");
    else if((im.hlUrl||"")!==b.url) out.push(nm+": its Higher Logic link "+(im.hlUrl?"changed":"was taken out")); });
  Object.values(all).forEach(im=>{ if(!im || im._deletedAt || im.archived || cmsBadge(im.id) || CMS_BADGES_NOT_SENT.includes(im.id)) return;
    if((typeof isFile==="function") && isFile(im)) return;
    if(/^Certification Badge\b/i.test(im.name||"")) out.push((im.name||im.id)+": a new certification badge the CMS doesn't have"); });
  return out;
}
function hhCmsBadges(){
  if(typeof hhRow!=="function") return null;
  const t="Certification Badges for the CMS", n=Object.keys(CMS_BADGES).length, iss=cmsBadgeIssues();
  if(iss.length) return hhRow("cmsbadges",t,"warn",iss.length+" certification badge"+(iss.length===1?" differs":"s differ")+" from what the CMS emails with a signed Mark License Agreement. Ask Jonna to post a Change Notice For CMS & Assessors with the program and the Higher Logic address (or put the old link back).",iss);
  return hhRow("cmsbadges",t,"ok",n+" badges at the Higher Logic addresses the CMS sends. There is no Product (Certified Product Integration) badge yet; when one is added, ask Jonna for a Change Notice For CMS & Assessors.");
}
