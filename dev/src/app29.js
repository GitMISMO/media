/* ================= New certifications from the CMS, for MISMO Matters (Nov 21, 2026) =================
   The CMS publishes resources.mismo.org/certified/new-certifications.json: company and product certifications
   completed in the last 180 days, newest first ({note, updated, certifications:[{org, slug, program, product (or null),
   first, type, certifiedOn}]}). Contract: Connections Map row "CMS (Certification Completions) → MISMO Media".
   The CMS only ever adds fields; questions go to certifications@mismo.org.
   Only new providers are announced: a company's first MISMO certification of any kind (Jonna, Nov 21, 2026: "no
   renewals, new certifications providers only"; "Snapdocs is not new... make sure they are only initial new
   providers"). Renewals are never drafted, and neither is a company's first certification in a second program when it
   already holds another (Snapdocs' first RON certification while it renews eVault). The CMS's own newProvider (or
   firstEver) field decides when the feed carries it; until then a company counts as new only when the feed (the last
   180 days) and everything read here before show no other certification for it.
   Each new certification not seen before becomes a draft line for the Certifications section of the next MISMO Matters,
   kept here in data/certnews.json, one record per certification (slug + program + product + certifiedOn). First
   certifications lead and are highlighted. Nothing goes in until Jonna approves it; she can edit the words, move it
   to another edition or skip it. One already named in an edition that went out is marked Covered instead. Nothing is
   sent or posted automatically: approved lines only appear in the edition, which goes out the usual way.
   Jonna can put in one the rule set aside (include: true, Dec 2, 2026: Docutech's first eVault certification, though it
   already held eClosing and RON); the new-provider check then leaves that line alone.
   Renewals too (CN-340, Dec 6, 2026, at Amy Moses's request): each renewal completed in an edition's month (between the
   previous edition's publish date and this one's, editionFor) becomes a draft line for that edition while it is still
   being built, under Renewed; renewals of an edition already sent are never drafted. The CMS's renewalNumber (0 for a
   first certification, 6 for "Renewal 6") and certifiedSince (the day the company first earned that certification)
   read as words everywhere: "6th renewal · certified since September 2020" (cnTypeWords).
   Every certification (CN-342, approved by Jonna Dec 6, 2026, replacing the Nov 21 new-providers-only rule): a
   company's first certification in another program (Snapdocs' first RON while it renews eVault) is drafted too, the
   same way as a renewal: for the edition of the month it was completed in, while unsent, among the first
   certifications (newProvider false). Ones the old rule set aside (no decidedBy) come back on the same condition, and
   nothing is set aside for not being a new provider any more. */
const CN_FEED="/certified/new-certifications.json";
const CN={busy:false, at:0, err:"", feedAt:"", n:0, all:false};
const CN_APPROVERS={"jcritchley@mismo.org":"Jonna Critchley","jcritchley@mba.org":"Jonna Critchley"};
/* Amy can reword a line (Dec 15, 2026: she couldn't change "Remote Online Notarization (RON)"); approving stays with Jonna */
const CN_EDITORS=Object.assign({"amoses@mismo.org":"Amy Moses","amoses@mba.org":"Amy Moses"}, CN_APPROVERS);
function cnEditor(){ const s=window.ResourcesSession && window.ResourcesSession.current && window.ResourcesSession.current(); return CN_EDITORS[String((s&&s.email)||"").toLowerCase()]||""; }
function cnMe(){ const s=window.ResourcesSession && window.ResourcesSession.current && window.ResourcesSession.current(); return CN_APPROVERS[String((s&&s.email)||"").toLowerCase()]||""; }
/* the tracking key the CMS asked for: slug + program + product + certifiedOn */
function cnKey(c){ return [c.slug, c.program, c.product||"", c.certifiedOn].map(x=>String(x==null?"":x).trim().toLowerCase()).join("|"); }
function cnId(c){ const s=cnKey(c); let h=2166136261>>>0, g=5381; for(let i=0;i<s.length;i++){ h=Math.imul(h^s.charCodeAt(i),16777619)>>>0; g=((g*33)^s.charCodeAt(i))>>>0; }
  return "cn-"+String(c.slug||"x").replace(/[^a-z0-9-]/gi,"").slice(0,24)+"-"+h.toString(36)+g.toString(36); }
/* how each program reads in a sentence; a program the CMS adds later reads by its own name */
const CN_PROG={
  RON:{label:"Remote Online Notarization (RON)", role:"a MISMO Certified RON Provider", k:"ron"},
  eVault:{label:"eVault", role:"a MISMO Certified eVault System", k:"evault"},
  eClosing:{label:"eClosing", role:"a MISMO Certified eClose Provider", k:"eclose"},
  FRAME:{label:"FRAME Advisory Partner", role:"a MISMO Certified FRAME Advisory Partner", k:"frame"},
  Consultant:{label:"Consultant", role:"a MISMO Certified Consultant", k:"consultant"},
  Product:{label:"Product", role:"a MISMO Certified Product Provider", k:"product"}
};
/* CN-340: a renewal's type in words, from the CMS's renewalNumber and certifiedSince; "Renewal 6" only as a fallback */
function cnOrd(n){ const v=n%100, t=["th","st","nd","rd"]; return n+(t[(v-20)%10]||t[v]||t[0]); }
function cnSinceWords(d){ const m=String(d||"").match(/^(\d{4})-(\d{2})/); if(!m) return "";
  const mo=["January","February","March","April","May","June","July","August","September","October","November","December"][+m[2]-1]; return mo?mo+" "+m[1]:""; }
function cnRenewalNo(c){ const f=(c&&c.feed)||{}, n=[c&&c.renewalNumber, f.renewalNumber].find(v=>typeof v==="number" && v>=0);
  if(n!=null) return n; const m=String((c&&c.type)||"").match(/renewal\s*(\d+)/i); return m?+m[1]:null; }
function cnTypeWords(c){
  if(!c) return "";
  const f=c.feed||{}, since=cnSinceWords(c.certifiedSince||f.certifiedSince), n=cnRenewalNo(c);
  if(c.first===true || n===0) return "First certification";
  return (n?cnOrd(n)+" renewal":"Renewal")+(since?" · certified since "+since:"");
}
function cnProg(p){ return CN_PROG[p] || {label:String(p||""), role:"MISMO "+String(p||"")+" certified", k:""}; }
/* a product name worth saying: not empty, not the program's name, not just the company again */
function cnProduct(c){ const p=String(c.product||"").trim(); if(!p) return ""; const n=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,"");
  return (n(p)===n(c.program) || n(p)===n(c.org) || n(p)===n(cnProg(c.program).label)) ? "" : p; }
function cnDraft(c){
  const pr=cnProg(c.program), prod=cnProduct(c);
  if(c.first) return prod ? c.org+" earned its first MISMO "+pr.label+" certification, for "+prod+"."
                          : c.org+" is now "+pr.role+", its first MISMO "+pr.label+" certification.";
  const n=cnRenewalNo(c), since=cnSinceWords(c.certifiedSince||(c.feed||{}).certifiedSince);
  const more=[n?"its "+cnOrd(n)+" renewal":"", since?"certified since "+since:""].filter(Boolean).join("; ");
  return c.org+" renewed its MISMO "+pr.label+" certification"+(prod?" for "+prod:"")+(more?" ("+more+")":"")+".";
}
/* CN-340: the edition a renewal goes in: the one whose month it was completed in, only while that edition is unsent */
function cnRenewEdition(c){ const e=typeof editionFor==="function" && c && c.certifiedOn ? editionFor(String(c.certifiedOn).slice(0,10)) : null;
  return e && !e.archived && !(e.done&&e.done.publish) ? e.id : ""; }
const cnAuto=x=>/^Renewals aren't announced|isn't a new provider|edition has already gone out/.test(String(x.skipReason||""));
/* the edition a new line goes to: the next one still being built */
function cnEdition(){ const t=T(); const eds=editionsSorted().filter(e=>e.dates && !e.archived && !(e.done&&e.done.publish));
  return (eds.find(e=>(e.dates.publish||e.month+"-28")>=t) || curEdition() || {}).id || ""; }
/* the names a company goes by: "TReX (Tidgewell Results Experience)" is also TReX and Tidgewell Results Experience */
function cnNames(org){ const o=String(org||"").trim(), m=o.match(/^(.*?)\s*\((.+)\)\s*$/); return (m?[o,m[1],m[2]]:[o]).filter(n=>n.length>=3); }
const cnNorm=s=>String(s||"").toLowerCase().replace(/&/g," and ").replace(/\b(inc|llc|l\.l\.c|corp|corporation|company|co|the|ltd)\b\.?/g," ").replace(/[^a-z0-9]+/g,"");
function cnSameOrg(a, org){ return cnNames(org).some(n=>cnNorm(a)===cnNorm(n) || (typeof nmSame==="function" && nmSame(a, n))); }
/* already named in an edition that went out (its Certifications list for the same program, its own words, or its
   In the News stories about a certification)? */
function cnCoveredBy(c){
  if(!cnNames(c.org).length) return "";
  for(const e of editionsSorted()){
    if(!(e.dates && e.dates.publish && e.dates.publish<=T() && e.dates.publish>=c.certifiedOn)) continue;
    const d=S.sections[e.month+"__cert"]||{}, prog=cnProg(c.program).k;
    if(prog && d.certProgram===prog && (d.certItems||[]).some(i=>cnSameOrg(i.name, c.org))) return monthName(e.month)+" MISMO Matters (Certifications list)";
    const words=cnNorm([d.body||"", d.headline||""].join(" "));
    if(cnNames(c.org).some(n=>cnNorm(n).length>=5 && words.indexOf(cnNorm(n))>=0) && new RegExp(String(c.program).replace(/[^a-z]/gi,""),"i").test([d.body||"",d.headline||""].join(" "))) return monthName(e.month)+" MISMO Matters (Certifications section)";
    if(typeof newsInWindow==="function" && newsInWindow(e).some(n=>/certif/i.test(n.headline||"") && cnNames(c.org).some(x=>cnNorm(n.headline).indexOf(cnNorm(x))>=0))) return monthName(e.month)+" MISMO Matters (In the News)";
  }
  return "";
}
/* a new provider: the company's first MISMO certification of any kind. The CMS's newProvider / firstEver field wins
   when the feed has it; otherwise the company must have no other certification in the feed or in what was read before. */
function cnNewProvider(c, list){
  if(typeof c.newProvider==="boolean") return c.newProvider;
  if(typeof c.firstEver==="boolean") return c.firstEver;
  if(c.first!==true) return false;
  /* another certification of the same company that came earlier: any renewal, or a first certification dated before
     this one (two firsts on the same day are a brand-new company certified twice at once, and both count) */
  const earlier=x=>x && x!==c && String(x.slug||"").toLowerCase()===String(c.slug||"").toLowerCase() && cnKey(x)!==cnKey(c)
    && (x.first!==true || String(x.certifiedOn||"")<String(c.certifiedOn||""));
  if((list||[]).some(earlier)) return false;
  if(vals("certnews").some(x=>earlier(x.feed||x))) return false;
  return true;
}
async function cnSync(force){
  if(CN.busy || STALE.on || !CANWRITE || !LOADED.has("certnews") || !LOADED.has("editions") || !LOADED.has("sections")) return;
  if(!force && Date.now()-CN.at < 30*60000) return;
  if(location.protocol==="file:" && /\[native code\]/.test(String(window.fetch))) return;   /* a saved copy opened from disk has no feed to read */
  if(TOUR){ CN.err=""; return; }   /* practice mode reads no feeds (CN-116) */
  CN.busy=true; CN.at=Date.now();
  try{
    const r=await fetch(CN_FEED, {cache:"no-store"}); if(!r.ok) throw new Error("the CMS feed answered "+r.status);
    const j=await r.json(); const list=Array.isArray(j && j.certifications) ? j.certifications : [];
    CN.feedAt=String(j && j.updated || ""); CN.n=list.length; CN.err="";
    const have=new Set(vals("certnews").map(x=>x.key));
    const ed=cnEdition();
    CN.list=list;
    for(const c of list){
      if(!c || !c.slug || !c.program || !c.certifiedOn) continue;
      if(c.first!==true){   /* a renewal (CN-340): drafted for the edition of the month it was completed in, while that edition is unsent */
        const key=cnKey(c), id=cnId(c); if(have.has(key) || S.certnews[id]) continue;
        const red=cnRenewEdition(c); if(!red) continue;
        const cov=cnCoveredBy(c);
        await put("certnews", id, {key, org:String(c.org||""), slug:c.slug, program:c.program, product:c.product||null, first:false, renewal:true, type:String(c.type||""),
          renewalNumber:typeof c.renewalNumber==="number"?c.renewalNumber:null, certifiedSince:String(c.certifiedSince||""), certifiedOn:c.certifiedOn,
          text:cnDraft(c), status:cov?"covered":"draft", coveredBy:cov, edition:cov?"":red, draftedAt:new Date().toISOString(), feed:c});
        have.add(key); continue;
      }
      const key=cnKey(c), id=cnId(c); if(have.has(key) || S.certnews[id]) continue;
      /* CN-342: a first certification of a company already certified goes in the edition of its month, like a renewal */
      const np=cnNewProvider(c, list), red=np?ed:cnRenewEdition(c); if(!red) continue;
      const cov=cnCoveredBy(c);
      await put("certnews", id, {key, org:String(c.org||""), slug:c.slug, program:c.program, product:c.product||null, first:c.first===true, newProvider:np, type:String(c.type||""), certifiedOn:c.certifiedOn,
        text:cnDraft(c), status:cov?"covered":"draft", coveredBy:cov, edition:cov?"":red, draftedAt:new Date().toISOString(), feed:c});
      have.add(key);
    }
    if(typeof cpSync==="function") cpSync(list);   /* the same entries become LinkedIn graphics (CN-153, app48.js) */
    /* lines no one has decided on yet: check again whether a sent edition already covered them */
    for(let x of vals("certnews")){
      /* renewals (CN-340): the CMS's latest words; one set aside by the old rule (Nov 21) comes back while its month's edition is unsent */
      if(!x.first){
        const now=list.find(c=>c && cnKey(c)===x.key), part={};
        if(now && JSON.stringify(now)!==JSON.stringify(x.feed||{})){ Object.assign(part, {feed:now, type:String(now.type||x.type||""), renewalNumber:typeof now.renewalNumber==="number"?now.renewalNumber:(typeof x.renewalNumber==="number"?x.renewalNumber:null), certifiedSince:String(now.certifiedSince||x.certifiedSince||"")});
          if(!x.decidedBy && x.status==="draft") part.text=cnDraft(Object.assign({}, x, part)); }
        if(x.status==="skipped" && cnAuto(x) && !x.decidedBy){ const red=cnRenewEdition(x); if(red){ const y=Object.assign({}, x, part); Object.assign(part, {status:"draft", renewal:true, skipReason:"", edition:red, text:cnDraft(y)}); } }
        if(Object.keys(part).length) await put("certnews", x.id, Object.assign({}, x, part));
        continue;
      }
      if(x.include===true) continue;   /* Jonna put it in herself (Docutech's first eVault, Dec 2, 2026): left alone */
      /* judged on the CMS's current entry, so its newProvider field (added Nov 21, 2026) decides once it's there; since
         CN-342 (Dec 6, 2026) that only says whether it's highlighted as a new provider, never sets a line aside */
      const now=list.find(c=>c && cnKey(c)===x.key);
      const np=cnNewProvider(now||x.feed||x, list);
      if(np!==(x.newProvider!==false) || x.newProvider===undefined){ x=Object.assign({}, x, now?{feed:now}:{}, {newProvider:np}); await put("certnews", x.id, x); }
      /* one the old rule (Nov 21) set aside comes back while the edition of its month is unsent */
      if(x.status==="skipped" && cnAuto(x) && !x.decidedBy){ const red=cnRenewEdition(x); if(red) await put("certnews", x.id, Object.assign({}, x, {status:"draft", skipReason:"", edition:red})); continue; }
      /* a draft of a company already certified whose month's edition has gone out is set aside, like a renewal */
      if(!np && x.status==="draft" && !x.decidedBy && !cnRenewEdition(x)){ await put("certnews", x.id, Object.assign({}, x, {status:"skipped", skipReason:"Its month's edition has already gone out, and "+x.org+" already holds another MISMO certification (CN-342)"})); continue; }
      if(x.decidedBy || !["draft","covered"].includes(x.status)) continue;
      const cov=cnCoveredBy(x.feed||x), want=cov?"covered":"draft";
      if(want!==x.status || (cov||"")!==(x.coveredBy||"")) await put("certnews", x.id, Object.assign({}, x, {status:want, coveredBy:cov, edition:cov?"":(x.edition||ed)}));
    }
  }catch(e){ CN.err=(e&&e.code==="TOUR")?"":(e&&e.message)||"couldn't read the CMS feed"; }
  finally{ CN.busy=false; }
}
setInterval(()=>{ if(document.visibilityState!=="hidden") cnSync(); }, 10*60000);
/* the approved lines for an edition, first certifications first, then newest */
function cnShown(x){ return x.include===true || !(x.status==="skipped" && cnAuto(x)); }
function cnFor(ed){ return vals("certnews").filter(x=>cnShown(x) && x.status==="approved" && x.edition===ed.id).sort((a,b)=>(b.first?1:0)-(a.first?1:0) || String(b.certifiedOn).localeCompare(String(a.certifiedOn)) || String(a.org).localeCompare(String(b.org))); }

/* ---------- in the email and the text version ---------- */
/* each company's logo in the email (Jonna, Dec 6, 2026: "they need the logos"), found the way the LinkedIn graphics find
   it (app48): one added by hand on the company's LinkedIn certification graphic, else the CMS feed's logo, else the logo on
   the company's provider page on mismo.org (MyMISMO's provider list). Only https pictures; none found, no picture. */
function cnLogo(x){
  const ok=u=>/^https:\/\/[^\s"'<>]+$/i.test(String(u||"").trim()), f=x.feed||{};
  const cp=vals("certposts").find(c=>c && c.key===x.key && ok(c.logoUrl)); if(cp) return cp.logoUrl.trim();
  if(ok(x.logoUrl)) return x.logoUrl.trim();
  if(ok(f.logo||f.logoUrl)) return String(f.logo||f.logoUrl).trim();
  const P=(typeof CP!=="undefined" && CP.prov) || null;
  if(!P){ if(typeof cpProviders==="function" && !CN.provAsk){ CN.provAsk=true; cpProviders().then(()=>{ if(TAB==="matters") renderMatters(); }).catch(()=>{}); } return ""; }
  const pv=P[String(x.slug||"").toLowerCase()] || P[x.slug]; return pv && ok(pv.logo) ? String(pv.logo).trim() : "";
}
/* each logo's shape, read once, so square and wide logos come out the same visual size (Jonna, Dec 15, 2026) */
const CN_AR={};
function cnAr(u){
  if(CN_AR[u]!==undefined) return CN_AR[u]||2.6;
  CN_AR[u]=0; try{ const i=new Image(); i.onload=()=>{ CN_AR[u]=(i.naturalWidth&&i.naturalHeight)?i.naturalWidth/i.naturalHeight:2.6; if(typeof TAB!=="undefined" && TAB==="matters" && typeof renderMatters==="function") renderMatters(); }; i.onerror=()=>{ CN_AR[u]=2.6; }; i.src=u; }catch(e){ CN_AR[u]=2.6; }
  return 2.6;
}
/* the same area for every logo, no wider than the box and no taller than about half of it */
function cnFit(ar, box){ const A=box*box*0.3, maxH=Math.round(box*0.46); let w=Math.sqrt(A*ar), h=Math.sqrt(A/ar);
  if(w>box){ w=box; h=box/ar; } if(h>maxH){ h=maxH; w=maxH*ar; } return {w:Math.round(w), h:Math.round(h)}; }
/* Copy HTML waits until every certification logo and its shape have been read: on a page just opened, the provider list
   and the logo shapes are still coming in, and the copy would go out with logos missing (Jonna, Dec 15, 2026) */
function cnReady(ed){
  const xs=cnFor(ed); if(!xs.length) return true;
  if(!(typeof CP!=="undefined" && CP.prov) && typeof cpProviders==="function"){ cnLogo(xs[0]); return false; }
  return xs.every(x=>{ const u=cnLogo(x); if(!u) return true; cnAr(u); return !!CN_AR[u]; });
}
/* Amy, Dec 15, 2026: a program's long name is spelled out once ("Remote Online Notarization (RON)"), then just "RON";
   and each program's certification badge shows in the section. Renewals are grouped under their program's badge and
   name, so their lines use the short name. */
const CN_LONG=/\b([A-Z][A-Za-z]+(?: [A-Z][A-Za-z]+)+) \(([A-Z][A-Za-z]{1,7})\)/g;
function cnBadge(x){ const ok=u=>/^https:\/\/[^\s"'<>]+$/i.test(String(u||"").trim()), f=(x&&x.feed)||{};
  if(ok(f.badge||f.badgeUrl)) return String(f.badge||f.badgeUrl).trim();
  const b=typeof CP_BADGE!=="undefined" && CP_BADGE[x.program]; return b && ok(b.url) ? b.url : ""; }
function cnGroups(xs){ const g=[]; xs.forEach(x=>{ let y=g.find(z=>z.p===x.program); if(!y){ y={p:x.program, items:[]}; g.push(y); } y.items.push(x); }); return g; }
/* the lines as they print: firsts, then the renewals by program; seen holds the short names already spelled out */
function cnLines(ed){
  const xs=cnFor(ed), seen={}, short=t=>String(t||"").replace(CN_LONG,(m,l,ab)=>{ if(seen[ab]) return ab; seen[ab]=1; return m; });
  const firsts=xs.filter(x=>x.first).map(x=>({x, text:short(x.text)}));
  const groups=cnGroups(xs.filter(x=>!x.first)).map(g=>{ const label=cnProg(g.p).label; String(label).replace(CN_LONG,(m,l,ab)=>{ seen[ab]=1; return m; });
    return {p:g.p, label, badge:cnBadge(g.items[0]), items:g.items.map(x=>({x, text:short(x.text)}))}; });
  return {firsts, groups, n:xs.length};
}
function certNewsEmail(ed){
  const xs=cnFor(ed); if(!xs.length) return ""; const L=cnLines(ed), txt={}; L.firsts.forEach(o=>txt[o.x.id]=o.text); L.groups.forEach(g=>g.items.forEach(o=>txt[o.x.id]=o.text));
  const badgeImg=(u,alt,n)=>u?'<img src="'+esc(u)+'" width="'+n+'" height="'+n+'" alt="'+esc(alt)+'" style="display:block;width:'+n+'px;height:'+n+'px;border:0">':'';
  const logo=(x,box)=>{ const u=cnLogo(x); if(!u) return ""; const z=cnFit(cnAr(u), box);
    return '<img src="'+esc(u)+'" width="'+z.w+'" height="'+z.h+'" alt="'+esc(x.org)+' logo" style="display:block;margin:0 auto;width:'+z.w+'px;height:'+z.h+'px;max-width:'+box+'px;border:0">'; };
  const F=EM_F, navy="#0d314c", line="#dde9f2", M="font-family:'IBM Plex Mono',Consolas,monospace;";
  const firsts=xs.filter(x=>x.first), renew=xs.filter(x=>!x.first);
  const head='<div style="'+M+'font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:#2477b8;font-weight:600;margin:0 0 6px">New MISMO Certifications</div>'+
    '<div style="'+F+'font-size:20px;line-height:1.25;color:'+navy+';font-weight:700;margin:0 0 12px">'+(firsts.length&&renew.length?'Congratulations to the Newest MISMO Certified Providers and to Those Who Renewed':renew.length?'Congratulations to the Providers Who Renewed Their MISMO Certification':'Congratulations to the Newest MISMO Certified Providers')+'</div>';
  /* a company with no logo shows its name in the logo column, so the column lines up when the others have logos */
  const noLogo=x=>'<div style="'+F+'font-size:13px;line-height:1.3;font-weight:700;color:'+navy+';text-align:center">'+esc(x.org)+'</div>';
  const fLogos=firsts.some(x=>cnLogo(x)), rLogos=renew.some(x=>cnLogo(x));
  const first=x=>'<tr>'+(fLogos?'<td width="124" align="center" valign="middle" style="padding:10px 14px 10px 0;border-bottom:1px solid '+line+'">'+(cnLogo(x)?logo(x,110):noLogo(x))+'</td>':'')+'<td style="padding:10px 0;border-bottom:1px solid '+line+'"><div style="'+M+'font-size:10.5px;letter-spacing:.14em;text-transform:uppercase;color:#1a8a5c;font-weight:700;margin:0 0 3px">First Certification &middot; '+esc(cnProg(x.program).label)+'</div>'+
    '<div style="'+F+'font-size:16px;line-height:1.45;color:'+navy+';font-weight:700">'+esc(x.org)+'</div><div style="'+F+'font-size:15px;line-height:1.55;color:#1d2b36">'+esc(txt[x.id])+'</div></td>'+
    (cnBadge(x)?'<td width="64" align="right" valign="middle" style="padding:10px 0 10px 12px;border-bottom:1px solid '+line+'">'+badgeImg(cnBadge(x), cnProg(x.program).label+' badge', 56)+'</td>':'')+'</tr>';
  const ren=x=>'<tr>'+(rLogos?'<td width="108" align="center" valign="middle" style="padding:8px 12px 8px 0;border-bottom:1px solid '+line+'">'+(cnLogo(x)?logo(x,96):noLogo(x))+'</td>':'<td width="14" valign="top" style="padding:6px 0;'+F+'font-size:11px;line-height:20px;color:#74bfeb">&#11042;</td>')+'<td style="padding:6px 0 6px 6px;border-bottom:1px solid '+line+';'+F+'font-size:14.5px;line-height:20px;color:#1d2b36">'+esc(txt[x.id])+'</td></tr>';
  /* each program's renewals sit under its badge and name */
  const grpHead=g=>'<tr><td colspan="2" style="padding:12px 0 6px"><table role="presentation" cellpadding="0" cellspacing="0"><tr>'+(g.badge?'<td width="52" valign="middle" style="padding:0 10px 0 0">'+badgeImg(g.badge, g.label+' badge', 44)+'</td>':'')+'<td valign="middle" style="'+F+'font-size:14.5px;line-height:1.35;font-weight:700;color:'+navy+'">'+esc(g.label)+'</td></tr></table></td></tr>';
  return emGap('<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#ffffff;border:1px solid '+line+';border-top:4px solid #1a8a5c;border-radius:8px"><tr><td class="mm-cpad" style="padding:20px 22px">'+head+
    (firsts.length?'<table role="presentation" width="100%" cellpadding="0" cellspacing="0">'+firsts.map(first).join("")+'</table>':'')+
    (renew.length?'<div style="'+F+'font-size:14px;font-weight:700;color:'+navy+';margin:'+(firsts.length?'16px':'0')+' 0 4px">Renewed</div><table role="presentation" width="100%" cellpadding="0" cellspacing="0">'+L.groups.map(g=>grpHead(g)+g.items.map(o=>ren(o.x)).join("")).join("")+'</table>':'')+
    '</td></tr></table>', 6, 22);
}
function certNewsText(ed){
  const xs=cnFor(ed); if(!xs.length) return [];
  const out=["New MISMO Certifications"];
  const L=cnLines(ed);
  L.firsts.forEach(o=>out.push("First certification: "+o.text));
  if(L.groups.length){ out.push("Renewed:"); L.groups.forEach(g=>{ out.push(g.label+":"); g.items.forEach(o=>out.push("• "+o.text)); }); }
  return out;
}

/* ---------- the card on MISMO Matters, for Jonna ---------- */
function cnCard(ed){
  const all=vals("certnews").filter(cnShown), wait=all.filter(x=>x.status==="draft").sort((a,b)=>(b.first?1:0)-(a.first?1:0) || String(b.certifiedOn).localeCompare(String(a.certifiedOn)));
  const shown=CN.all ? all.slice().sort((a,b)=>String(b.certifiedOn).localeCompare(String(a.certifiedOn))) : wait;
  const me=!!cnMe(), inEd=cnFor(ed).length;
  if(!all.length) return '';
  const st=x=>x.status==="draft"?'<span class="chip review">Waiting for Jonna</span>':x.status==="approved"?'<span class="chip ok">In '+esc(monthName((S.editions[x.edition]||{}).month||""))+'</span>':x.status==="covered"?'<span class="chip wait" title="'+esc(x.coveredBy||"")+'">Covered</span>':'<span class="chip changes">Skipped</span>';
  const row=x=>'<tr class="click" data-cn="'+esc(x.id)+'"><td>'+(x.first?'<span class="cn-first">First</span>':'<span class="cn-ren">'+esc(cnTypeWords(x))+'</span>')+'</td>'+
    '<td><b>'+esc(x.org)+'</b><span class="t2">'+esc(x.text)+'</span></td><td class="nw">'+esc(cnProg(x.program).label)+'</td><td class="nw">'+esc(fS(x.certifiedOn))+'</td><td class="nw">'+st(x)+'</td>'+
    '<td class="nw cn-acts">'+(x.status==="draft"?'<button class="btn sm pri" type="button" data-cna="ok" data-id="'+esc(x.id)+'"'+(me?'':' disabled title="Jonna approves these"')+'>Approve</button><button class="btn sm" type="button" data-cna="skip" data-id="'+esc(x.id)+'"'+(me?'':' disabled title="Jonna approves these"')+'>Skip</button>':'')+'</td></tr>';
  return '<div class="card" id="cn-card" style="margin-top:28px"><div class="ch"><h2>New Certifications from the CMS</h2><span class="cnt">'+wait.length+'</span>'+
    /* Dec 4, 2026 (Jonna: "this is crowded"): the empty view says it once, in one padded line; the header note and
       the footnote no longer repeat it */
    '<span class="note">'+[wait.length?wait.length+' waiting for Jonna':'', shown.length?'renewals and a company\'s first certification in another program go in the edition for the month they were completed':'', inEd?inEd+' approved for '+esc(monthName(ed.month)):''].filter(Boolean).join(' · ')+'</span><span class="sp"></span>'+
    '<button class="btn sm" type="button" id="cn-all">'+(CN.all?'Show Only Waiting':'Show All '+all.length)+'</button>'+
    (me && wait.length>1?'<button class="btn sm" type="button" id="cn-firsts">Approve All '+wait.length+'</button>':'')+'</div>'+
    /* CN-120: a CMS feed that can't be read is a Problem on System Health (hhCertNews), never a line here */
    (shown.length?'<div class="tw" tabindex="0"><table class="t"><thead><tr><th></th><th>Draft for MISMO Matters</th><th>Program</th><th>Certified</th><th>Status</th><th></th></tr></thead><tbody>'+shown.map(row).join("")+'</tbody></table></div>'
      +'<p class="rs-note pad">Approved lines appear in the edition\'s Certifications section. Click a line to edit the words or move it to another edition. Nothing is sent or posted from here.</p>'
      :'<div class="cn-empty">Nothing waiting. Each new certification and renewal for the edition being built shows up here as a draft by itself.</div>')+'</div>';
}
async function cnSet(id, part){
  if(!cnMe()){ toast("Jonna approves these.", 3000); return; }
  const x=S.certnews[id]; if(!x) return;
  await put("certnews", id, Object.assign({}, x, part, {decidedBy:cnMe(), decidedAt:new Date().toISOString()}));
}
function cnWire(el, ed){
  const c=$("#cn-card",el); if(!c) return;
  const a=$("#cn-all",c); if(a) a.onclick=()=>{ CN.all=!CN.all; renderMatters(); };
  const f=$("#cn-firsts",c); if(f) f.onclick=async()=>{ const xs=vals("certnews").filter(x=>x.status==="draft" && cnShown(x)); for(const x of xs) await cnSet(x.id, {status:"approved", edition:x.edition||cnEdition()}); toast(xs.length+" certification"+(xs.length===1?"":"s")+" approved.", 3000); renderMatters(); };
  $$("[data-cna]",c).forEach(b=>b.onclick=async ev=>{ ev.stopPropagation(); const x=S.certnews[b.dataset.id]; if(!x) return;
    await cnSet(x.id, b.dataset.cna==="ok" ? {status:"approved", edition:x.edition||cnEdition()} : {status:"skipped"}); renderMatters(); });
  $$("tr[data-cn]",c).forEach(r=>r.onclick=()=>cnOpen(r.dataset.cn));
}
function cnOpen(id){
  const x=S.certnews[id]; if(!x) return; const me=!!cnMe();
  const eds=editionsSorted().filter(e=>!e.archived || e.id===x.edition).slice().reverse().map(e=>[e.id, monthName(e.month)+(e.done&&e.done.publish?" (sent)":"")]);
  const facts='<div class="ro cn-facts"><b>'+esc(x.org)+'</b> · '+esc(x.program)+(x.product?' · '+esc(x.product):'')+' · '+esc(cnTypeWords(x))+' · certified '+esc(fS(x.certifiedOn))+(x.first?' · <span class="cn-first">First</span>':'')+
    (x.coveredBy?'<div class="hint">Already covered: '+esc(x.coveredBy)+'.</div>':'')+'<div class="hint">From the CMS feed. If something here looks wrong, ask certifications@mismo.org.</div></div>';
  openPane({eye:"New Certification · from the CMS", title:x.org, data:Object.assign({}, x),
    fields:[{k:"_f",type:"html",html:()=>facts},{k:"text",label:"The Line in MISMO Matters",type:"textarea",rows:3,wide:true},{k:"edition",label:"Goes in",type:"select",opts:[["","Next edition being built"]].concat(eds)}],
    save: (me||cnEditor()) ? async v=>{ await put("certnews", id, Object.assign({}, S.certnews[id], v, {edition:v.edition||x.edition||cnEdition()})); renderMatters(); } : null,
    buttons: me ? [x.status!=="approved"?{label:"Approve", run:async v=>{ await cnSet(id, Object.assign({}, v, {status:"approved", edition:v.edition||x.edition||cnEdition()})); closePane(true); renderMatters(); }}:null,
      x.status!=="skipped"?{label:"Skip It", run:async v=>{ await cnSet(id, {status:"skipped"}); closePane(true); renderMatters(); }}:null,
      x.status!=="draft"?{label:"Back to Waiting", run:async v=>{ await cnSet(id, {status:"draft"}); closePane(true); renderMatters(); }}:null].filter(Boolean) : [],
    noFocus:!(me||cnEditor())});
}
/* System Health */
function hhCertNews(){
  if(!LOADED.has("certnews")) return null;
  const wait=vals("certnews").filter(x=>cnShown(x) && x.status==="draft").length;
  if(CN.err) return hhRow("cnfeed","CMS New Certifications","bad","Couldn't read the CMS feed: "+CN.err+". Questions go to certifications@mismo.org.");
  if(!CN.at) return hhRow("cnfeed","CMS New Certifications","off","Reads the CMS's new certifications when MISMO Media opens.");
  return hhRow("cnfeed","CMS New Certifications","ok","Read "+hhWhen(CN.at)+(CN.feedAt?" (the CMS updated it "+fS(CN.feedAt)+")":"")+": "+CN.n+" certifications in the last 180 days ("+vals("certnews").filter(x=>x.first && x.newProvider!==false).length+" new providers, "+vals("certnews").filter(x=>x.first && x.newProvider===false && cnShown(x)).length+" firsts in another program, "+vals("certnews").filter(x=>!x.first && cnShown(x)).length+" renewals), "+wait+" waiting for Jonna.");
}
