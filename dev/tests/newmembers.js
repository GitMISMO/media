// New members from Member 360 (Jonna, Dec 4, 2026: "they should be whoever is new from the last issue to this issue").
// An issue welcomes everyone who joined after the last issue's send day, up to its own send day. A logo already placed
// in another issue that hasn't gone out moves to the right one; a company already there by hand isn't added twice;
// an automatic LinkedIn request left with no logos (and still New) is set aside; sent issues never change.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:900}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/live.html');await p.waitForTimeout(2500);
const r=await p.evaluate(async()=>{ const wait=ms=>new Promise(r=>setTimeout(r,ms)); const out={};
  if(typeof nmTarget!=="function") return {ok:false, why:"no nmTarget"};
  await wait(7000); /* let the import that runs on open finish first */
  await put("editions","t-ed-nov",{month:"2030-11",dates:{publish:"2030-11-19",build:"2030-11-13"},done:{publish:true}});
  await put("editions","t-ed-dec",{month:"2030-12",dates:{publish:"2030-12-16",build:"2030-12-11"},done:{}});
  const t=j=>{ const x=nmTarget(j); return x.month+(x.sent?" sent":""); };
  out.beforeSend = t("2030-11-18")==="2030-11 sent";
  out.onSendDay = t("2030-11-19")==="2030-12";
  out.betweenIssues = t("2030-12-01")==="2030-12";
  out.afterLast = t("2030-12-20")==="2031-01";
  /* Doss-like: in January automatically, already in December by hand under a longer name; Urban-like: only in January */
  await put("sections","2030-12__welcome",{month:"2030-12",key:"welcome",status:"in",logos:[{id:"t-hand",name:"Test Docs LLC edited"}]});
  await put("sections","2031-01__welcome",{month:"2031-01",key:"welcome",status:"in",logos:[{id:"t-a",name:"Test Docs,LLC",k:"ka"},{id:"t-b",name:"Test Institute",k:"kb"}]});
  await put("sections","2030-11__welcome",{month:"2030-11",key:"welcome",status:"in",logos:[{id:"t-c",name:"Sent Co",k:"kc"}]});
  await put("requests","rq-newmembers-2031-01",{status:"new",type:"linkedin",auto:"member-360",images:["t-a","t-b"],title:"x"});
  ["t-a","t-b","t-c"].forEach(id=>{ S.images[id]={id,name:id,campaign:"logos",m360Logo:"logos/"+id+".png"}; });
  const items=[{k:"ka",name:"Test Docs,LLC",joined:"2030-12-01",logo:{path:"logos/t-a.png",type:"image/png"}},
               {k:"kb",name:"Test Institute",joined:"2030-12-01",logo:{path:"logos/t-b.png",type:"image/png"}},
               {k:"kc",name:"Sent Co",joined:"2030-12-02",logo:{path:"logos/t-c.png",type:"image/png"}}];
  const realFetch=window.fetch;
  window.fetch=(u,o)=>String(u).indexOf("/data/mm-newmembers")>=0 ? Promise.resolve(new Response(JSON.stringify({data:{items}}),{status:200})) : realFetch(u,o);
  NM_BUSY=false; await nmImport(); window.fetch=realFetch; await wait(100);
  const names=m=>((S.sections[m+"__welcome"]||{}).logos||[]).map(l=>l.name).join("|");
  out.decHas = names("2030-12")==="Test Docs LLC edited|Test Institute";
  out.janEmpty = names("2031-01")==="";
  out.sentKept = names("2030-11")==="Sent Co";
  out.janRequestSetAside = !S.requests["rq-newmembers-2031-01"];
  const dr=S.requests["rq-newmembers-2030-12"]; out.decRequest = !!dr && dr.images.join()==="t-hand,t-b" && /Test Institute/.test(dr.details);
  /* running again changes nothing */
  const snap=JSON.stringify([names("2030-12"),names("2031-01")]); window.fetch=(u,o)=>String(u).indexOf("/data/mm-newmembers")>=0 ? Promise.resolve(new Response(JSON.stringify({data:{items}}),{status:200})) : realFetch(u,o);
  NM_BUSY=false; await nmImport(); window.fetch=realFetch;
  out.steady = JSON.stringify([names("2030-12"),names("2031-01")])===snap;
  out.ok = Object.values(out).every(v=>v===true);
  return out; });
r.errors=errs; if(errs.length) r.ok=false;
console.log(JSON.stringify(r));
await b.close();})();
