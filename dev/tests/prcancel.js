// CN-127 (from the MMS, Nov 30, 2026): a press release can be canceled when none is wanted. A feed entry with status
// "Canceled" closes its release (never posted, facts left alone, no new release started); the same id back with another
// status picks it up again. Perry can cancel one here too (canceled {at, by, day, reason}), which the Announcements done
// workflow lists for the MMS; Bring It Back clears it. A canceled release can't be sent or posted.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:900}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/live.html');await p.waitForTimeout(2500);
const r=await p.evaluate(async()=>{ const wait=ms=>new Promise(r=>setTimeout(r,ms)); const out={};
  const leaders=[{name:"Pat Quigley",position:"Co-Chair",company:"Acme Servicing"}];
  const one={id:"WR3099_01-Final-Release-Announcement",type:"release",kind:"Final Release Announcement",status:"Requested",name:"Cx Dataset",publicName:"Cx Dataset",workgroup:"Test DWG",
    releaseStatus:"Final",leaders,pressRelease:true,draftNow:false,readyToPost:true,readyAt:"2026-11-23",stage:"Release",inComment:false};
  const two=Object.assign({},one,{id:"WR3099_02-Final-Release-Announcement",name:"Perry Dataset",publicName:"Perry Dataset"});
  const fresh=Object.assign({},one,{id:"WR3099_03-Final-Release-Announcement",name:"Never Dataset",publicName:"Never Dataset",status:"Canceled",canceled:"2026-11-30"});
  let feed=[one, two]; let sent=0, written=0;
  const realFetch=window.fetch;
  window.fetch=async(u,o)=>{ u=String(u);
    if(u.includes("announcements.json")) return new Response(JSON.stringify({updated:new Date().toISOString(),announcements:feed}),{status:200});
    if(u.includes("catalog.json")) return new Response(JSON.stringify({products:[]}),{status:200});
    if(typeof PR_SEND_FLOW==="string" && PR_SEND_FLOW && u===PR_SEND_FLOW){ sent++; return new Response(JSON.stringify({ok:true}),{status:200}); }
    return realFetch(u,o); };
  window.__hqImages=Object.assign(window.__hqImages||{}, { mkdir:async()=>({}), notify:async()=>{ sent++; return {ok:true}; },
    writer:async()=>{ written++; return JSON.stringify({headline:"MISMO Publishes the Dataset",body:"WASHINGTON, D.C. ([DATE]) – MISMO®, the real estate finance industry's standards organization, today announced the release.\n\n[QUOTE]\n\nThe Test DWG is led by co-chair Pat Quigley, Acme Servicing."}); } });
  window.ResourcesSession={current:()=>({name:"Perry Williams",email:"pwilliams@mismo.org"}), token:()=>"tok"};
  await prSync(); await wait(300);
  const id1=prIdFor(one.id), id2=prIdFor(two.id), id3=prIdFor(fresh.id);
  out.started=!!prGet(id1) && !!prGet(id2) && prAll().some(x=>x.id===id1);
  /* finish release 1 so Distribution would be open */
  await prSave(id1,{status:"final", final:{at:new Date().toISOString(), by:"Perry Williams"}, releaseDate:"2026-12-10", source:{name:"Pat Quigley",email:"pat@example.org"}, request:{to:"pat@example.org",body:"Hi"}},"");
  const factsBefore=JSON.stringify(prGet(id1).ann);
  /* 1. the MMS cancels it: closed, facts left alone; a new canceled entry starts nothing */
  feed=[Object.assign({},one,{status:"Canceled",canceled:"2026-11-30"}), two, fresh]; const w0=written;
  await prSync(); await wait(300);
  const c1=prGet(id1);
  out.closed=c1.mmsCanceled==="2026-11-30" && prCanceled(c1) && !prAll().some(x=>x.id===id1) && JSON.stringify(c1.ann)===factsBefore && (c1.log||[]).some(l=>/Canceled in the MMS/.test(l.what));
  out.noNewOne=!prGet(id3) && written===w0;
  await prSync(); await wait(200); out.oneLog=(prGet(id1).log||[]).filter(l=>/Canceled in the MMS/.test(l.what)).length===1;
  /* nothing can be sent or posted */
  await prSendVanessa(id1); await prSendBrittney(id1); await prAskLinkedin(id1); await prOfferMatters(id1); await prSendAmy(id1); await prSendRequest(id1);
  out.notPosted=sent===0 && !(S.requests||{})["rq-"+id1] && !(S.news||{})["n-"+id1] && !(prGet(id1).out||{}).vanessaAt;
  out.noEvents=!prEvents().some(e=>/Dataset/.test(e.label) && e.label.includes("Cx"));
  /* the page: the Canceled tile and view, the note, buttons off */
  go("press"); PR.view=""; PR.showDone=true; renderPress(); await wait(120);
  out.notListed=!document.querySelector('[data-pr="'+id1+'"]') && !!document.querySelector('[data-prv="canceled"]');
  document.querySelector('[data-prv="canceled"]').click(); await wait(80);
  out.cxView=!!document.querySelector('[data-pr="'+id1+'"]') && !document.querySelector('[data-pr="'+id2+'"]') && /Canceled/.test(document.querySelector('[data-pr="'+id1+'"]').innerText);
  document.querySelector('[data-pr="'+id1+'"]').click(); await wait(100);
  const d=document.querySelector("#pr-detail");
  out.detail=!!d && /Canceled in the MMS/.test(d.innerText) && document.querySelector("#pr-van").disabled && document.querySelector("#pr-brit").disabled && document.querySelector("#pr-li").disabled && document.querySelector("#pr-mat").disabled && document.querySelector("#pr-amy").disabled && !document.querySelector("#pr-cx") && !document.querySelector("#pr-uncx");
  /* the MMS brings it back: same id, picked up again where it was */
  feed=[Object.assign({},one,{status:"Requested",summary:"now with a summary"}), two];
  await prSync(); await wait(300);
  const c2=prGet(id1);
  out.back=!c2.mmsCanceled && !prCanceled(c2) && prAll().some(x=>x.id===id1) && c2.status==="final" && c2.ann.summary==="now with a summary" && (c2.log||[]).some(l=>/brought it back/.test(l.what));
  PR.view=""; PR.sel=id1; renderPress(); await wait(100);
  out.sendsAgain=!document.querySelector("#pr-van").disabled;
  /* 2. Perry cancels release 2 here */
  PR.sel=id2; renderPress(); await wait(100);
  document.querySelector("#pr-cxr").value="Folded into the Q1 release";
  await document.querySelector("#pr-cx").onclick(); await wait(50);
  out.asksTwice=!prCanceled(prGet(id2)) && /Press Again/.test(document.querySelector("#pr-cx").textContent);
  await document.querySelector("#pr-cx").onclick(); await wait(200);
  const p2=prGet(id2);
  out.perryCanceled=!!(p2.canceled&&p2.canceled.at) && p2.canceled.by==="Perry Williams" && p2.canceled.day===T() && p2.canceled.reason==="Folded into the Q1 release" && !prAll().some(x=>x.id===id2);
  /* the feed still shows its usual status: that doesn't undo Perry's cancel */
  await prSync(); await wait(200); out.staysCanceled=prCanceled(prGet(id2));
  PR.view="canceled"; PR.sel=id2; renderPress(); await wait(100);
  out.bringBack=!!document.querySelector("#pr-uncx") && !document.querySelector("#pr-uncx").disabled;
  await document.querySelector("#pr-uncx").onclick(); await wait(200);
  out.broughtBack=!prCanceled(prGet(id2)) && prGet(id2).canceled===null && prAll().some(x=>x.id===id2);
  /* only Perry cancels */
  window.ResourcesSession={current:()=>({name:"Jonna Critchley",email:"jcritchley@mismo.org"}), token:()=>"tok"};
  PR.view=""; PR.sel=id2; renderPress(); await wait(100);
  out.perryOnly=document.querySelector("#pr-cx").disabled; await prCancel(id2,"x"); out.perryOnly=out.perryOnly && !prCanceled(prGet(id2));
  out.ok=Object.values(out).every(v=>v===true);
  return out;
});
console.log(JSON.stringify(r), errs.length?errs:"errors []"); if(errs.length) r.ok=false;
await b.close(); process.exit(r.ok?0:1);})();
