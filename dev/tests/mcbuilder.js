// Mailchimp Email Builder (Jonna, Dec 15, 2026): typed copy becomes Outlook-safe HTML in MISMO's design, the Outlook
// check flags what Outlook would drop, tests go only to MISMO/MBA addresses, only Amy approves, and only the exact HTML
// that was tested can be approved. Nothing is sent from here (the Mailchimp sends job does that).
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:900}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/live.html');await p.waitForTimeout(2500);
const r=await p.evaluate(async()=>{ const wait=ms=>new Promise(r=>setTimeout(r,ms)); const out={};
  document.querySelectorAll('[id^=mn-pop]').forEach(e=>e.remove());
  const d={id:"mcb-t1", name:"Test Email", subject:"Join Us", preview:"Two new task forces", list:"L1", sendDate:"2026-12-17", sendTime:"10:00",
    title:"Engage in New Initiatives", titleAccent:"AI Disclosure", tagline:"New Orleans. New Ideas.", intro:"The summit is **where** it starts. [Agenda](https://www.mismo.org/events/agenda)",
    btn1:"Register in Person", btn1Url:"https://www.mba.org/x", btn2:"Register Virtually", btn2Url:"https://www.mba.org/y",
    s1Eye:"New Initiative", s1Head:"AI Disclosure Task Force", s1Body:"Line one.\n\n- a\n- b", s1Btn:"Learn More", s1Url:"https://www.mismo.org/",
    contactName:"Amy Moses", contactTitle:"VP, Strategic Growth, MISMO", contactEmail:"amoses@mismo.org"};
  const html=mcbBuild(d);
  out.built=/^<!DOCTYPE html>/.test(html) && /\*\|UNSUB\|\*/.test(html) && /\*\|ARCHIVE\|\*/.test(html) && /<!--\[if mso\]>/.test(html) && /Engage in New Initiatives<br><span style="color:#2477b8;">AI Disclosure/.test(html)
    && /AI Disclosure Task Force<\/h2>/.test(html) && /Register Virtually&nbsp;&rarr;/.test(html) && /mailto:amoses@mismo\.org/.test(html) && !/display:\s*flex/.test(html);
  /* squared buttons in table cells, IBM Plex with fallbacks, the phone styles */
  out.design=/border-radius:6px;padding:12px 18px;white-space:nowrap;"><a href="https:\/\/www\.mba\.org\/x"/.test(html) && /'IBM Plex Sans',-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif/.test(html) && /@media only screen and \(max-width:620px\)/.test(html);
  const ck=mcbCheck(html); out.checkOk=!ck.some(x=>x[0]==="bad");
  const badHtml='<div style="display:flex"><a href="#">x</a><img src="data:image/png;base64,AA"> [link]</div>', cb=mcbCheck(badHtml).filter(x=>x[0]==="bad").map(x=>x[1]).join(" ");
  out.checkBad=/flex/.test(cb) && /unsubscribe/.test(cb) && /placeholder/.test(cb) && /public https/.test(cb) && /goes nowhere/.test(cb) && /tables/.test(cb);
  out.sendAt=mcbSendAt({sendDate:"2026-12-17", sendTime:"10:07"})==="2026-12-17T15:00:00.000Z" && mcbSendAt({sendDate:"2026-07-01", sendTime:"13:15"})==="2026-07-01T17:15:00.000Z";
  /* where it is: draft, test asked, test sent, changed after the test, approved, scheduled, sent */
  S.mcsend._meta={lists:[{id:"L1", name:"MISMO", members:26000}], segments:{L1:[{id:7, name:"Lender Executives", type:"static", members:8000}]}};
  const sig=mcbSig(html);
  const st=x=>mcbState(x).k;
  const a=st(d), d2=Object.assign({}, d, {testReq:{id:"t1", at:"2026-12-15T10:00:00Z", sig}}), b1=st(d2);
  S.mcsend["mcb-t1"]={testDone:"t1", status:"tested", campaignId:"c1", testAt:"2026-12-15T10:03:00Z", testTo:["amoses@mismo.org"], at:"2026-12-15T10:03:00Z"};
  const c=st(d2), d3=Object.assign({}, d2, {title:"Changed"}), e=st(d3);
  const d4=Object.assign({}, d2, {approval:{id:"a1", at:"2026-12-15T11:00:00Z", sig, sendAt:"2026-12-17T15:00:00Z"}}), f=st(d4);
  S.mcsend["mcb-t1"]=Object.assign({}, S.mcsend["mcb-t1"], {schedDone:"a1", status:"scheduled", scheduledFor:"2026-12-17T15:00:00Z"}); const g=st(d4);
  S.mcsend["mcb-t1"].status="sent"; const h=st(d4);
  out.states=[a,b1,c,e,f,g,h].join()==="draft,testing,tested,changed,approving,scheduled,sent";
  out.tests=mcbTestList({testTo:"amoses@mismo.org, x@gmail.com"}).filter(t=>!MCB_TEST_OK.test(t)).join()==="x@gmail.com";
  /* only Amy approves */
  const old=window.myaEmail; window.myaEmail=()=>"jcritchley@mismo.org"; const jon=mcbApprover(); window.myaEmail=()=>"amoses@mismo.org"; const amy=mcbApprover(); window.myaEmail=old; out.amyOnly=!jon && amy;
  /* the page and the panel */
  delete S.mcsend["mcb-t1"];
  await put("mcdrafts","mcb-t1",d);
  /* hidden from the team until Jonna hands it over (Dec 15, 2026); Jonna sees it */
  const oldMe=window.myaEmail; window.myaEmail=()=>"amoses@mismo.org"; go("mailchimp"); await wait(150);
  const hidden=!document.querySelector("#mcb-card");
  window.myaEmail=()=>"jcritchley@mismo.org"; go("schedule"); await wait(50); go("mailchimp"); await wait(150);
  out.card=hidden===(MCB_PREVIEW.length>0) && !!document.querySelector("#mcb-card") && /Test Email/.test(document.querySelector("#mcb-card").innerText);
  window.myaEmail=oldMe;
  mcbOpen("mcb-t1"); await wait(300);
  const pane=document.querySelector("#pane-body");
  out.pane=!!pane && !!pane.querySelector("#mcb-if") && /Outlook Check/i.test(pane.innerText) && !!document.querySelector("#f-s1Head") && [...document.querySelectorAll("#pane-foot button")].some(x=>/Send Test/.test(x.textContent)) && ![...document.querySelectorAll("#pane-foot button")].some(x=>/Approve/.test(x.textContent));
  closePane(true);
  mcbChecker(); await wait(100); out.checker=!!document.querySelector("#f-own"); closePane(true);
  out.ok=Object.values(out).every(v=>v===true);
  return out; });
console.log(JSON.stringify(r), errs.length?errs:"errors []"); if(errs.length) r.ok=false;
await b.close(); process.exit(r.ok?0:1);})();
