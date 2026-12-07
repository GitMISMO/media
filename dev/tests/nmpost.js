// The monthly New Member Announcement request comes with its LinkedIn post already written, from that month's MISMO
// Matters New Member Welcome section (Jonna, Dec 6, 2026: "pre-make the post like you did for the certifications").
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:900}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/live.html#requests');await p.waitForTimeout(2500);
const r=await p.evaluate(async()=>{ const out={}; const wait=ms=>new Promise(r=>setTimeout(r,ms));
  const mo="2031-04", sid=mo+"__welcome", rid="rq-newmembers-"+mo;
  S.sections[sid]={id:sid, month:mo, key:"welcome", logos:[{id:"x1",name:"Acme Docs"},{id:"x2",name:"Beta Sign, Inc."},{id:"x3",name:"Gamma"}]};
  await put("requests", rid, {status:"review", title:"New Member Announcement: April 2031", type:"linkedin", auto:"member-360", n:"Member 360", details:"LinkedIn post welcoming MISMO's new members."});
  const sug=nmSuggest(mo);
  out.names = /Acme Docs, Beta Sign, Inc\., and Gamma!/.test(sug);
  out.words = sug.indexOf(LOGO_SECS.welcome.intro)>0 && /April 2031 issue of MISMO Matters/.test(sug);
  openRequest(rid); await wait(400);
  const ta=()=>document.getElementById("f-post");
  out.inPane = !!ta() && ta().value===sug && !!document.getElementById("rq-copy");
  /* left as written, nothing is saved, so it follows the section */
  document.getElementById("pf-save").click(); await wait(300);
  out.notSaved = !S.requests[rid].post;
  S.sections[sid].body="Welcome aboard, everyone.";
  out.followsSection = /Welcome aboard, everyone\./.test(nmSuggest(mo)) && !nmSuggest(mo).includes(LOGO_SECS.welcome.intro);
  /* edited, it's kept */
  openRequest(rid); await wait(400); ta().value="Our own words."; document.getElementById("pf-save").click(); await wait(300);
  out.kept = S.requests[rid].post==="Our own words.";
  openRequest(rid); await wait(400); out.reopened = ta().value==="Our own words.";
  document.getElementById("rq-reset").click(); out.reset = ta().value===nmSuggest(mo); closePane(true);
  /* one member reads right; no members, no post */
  S.sections[sid].logos=[{id:"x1",name:"Acme Docs"}]; out.one=/newest member: Acme Docs!/.test(nmSuggest(mo)) && /find it in/.test(nmSuggest(mo));
  S.sections[sid].logos=[]; out.none = nmSuggest(mo)==="";
  /* other requests don't get it */
  await put("requests","rq-plain-test",{status:"new", title:"Plain", type:"linkedin"});
  openRequest("rq-plain-test"); await wait(300); out.othersNot = !document.getElementById("f-post"); closePane(true);
  delete S.sections[sid]; delete S.requests[rid]; delete S.requests["rq-plain-test"];
  out.ok=Object.values(out).every(v=>v===true); return out; });
console.log(JSON.stringify(r), errs.length?errs:"errors []"); if(errs.length) r.ok=false;
await b.close(); process.exit(r.ok?0:1);})();
