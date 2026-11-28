// MyMISMO messages and Send an Update (CN-086, Nov 28, 2026). The relay and the website agenda are stand-ins here:
// nothing is sent anywhere. Checks: the block builder (every kind, move, remove), the live preview as MyMISMO shows it
// (kind label, title, date, blocks; light and dark) beside the lock-screen notification; the relay's own checks run
// before Send (pictures only on MISMO's sites, https links, a picture needs a description); the relay's 400 problems
// show beside the block they name; Summit Alerts sends msg only when there are blocks; Send an Update posts
// {kind:'update', ref, title, body, msg} and keeps it in mymismoupdates; Push to MyMISMO takes an optional message;
// the Image Library offers only pictures already on MISMO's sites; nothing sends without Send and a yes.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1400,height:900}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/live.html');await p.waitForTimeout(2500);
const r=await p.evaluate(async()=>{ const wait=ms=>new Promise(r=>setTimeout(r,ms)); const out={};
  document.querySelectorAll('[id^=mn-pop]').forEach(e=>e.remove());
  const pg=document.getElementById('page-mymismo');
  const agenda={updated:"x", summits:{nola:{name:"2027 Winter Summit", dates:"January 11–14, 2027", grid:{sessions:[{id:"dscop@tue", day:"Tuesday", date:"2027-01-12", start:"13:00", end:"14:30", type:"Community", title:"Data Standards COP", room:"Napoleon C"}]}}}};
  const calls=[]; let answer={send:{status:200, body:{ok:true, sent:42, failed:0, id:"A9"}}, news:{status:200, body:{ok:true, sent:30, failed:0, id:"Nup1"}}};
  const realFetch=window.fetch;
  window.fetch=(u,o)=>{ const s=String(u);
    if(/summit-agenda\/agenda\.json$/.test(s)) return Promise.resolve(new Response(JSON.stringify(agenda),{status:200}));
    if(/\/mymismo\/push\/ready$/.test(s)) return Promise.resolve(new Response('{"ok":true}',{status:200}));
    if(/\/mymismo\/push\/send$/.test(s)){ calls.push({k:"send", body:JSON.parse(o.body), auth:o.headers.Authorization}); const a=answer.send; return Promise.resolve(new Response(JSON.stringify(a.body),{status:a.status})); }
    if(/\/mymismo\/push\/news$/.test(s)){ calls.push({k:"news", body:JSON.parse(o.body), auth:o.headers.Authorization}); const a=answer.news; return Promise.resolve(new Response(JSON.stringify(a.body),{status:a.status})); }
    if(/\/mymismo\/staff\//.test(s)) return Promise.resolve(new Response('{"error":"NOT_ALLOWED"}',{status:403}));
    if(/\/podcast\/micdup\.json/.test(s)) return Promise.resolve(new Response('{"episodes":[]}',{status:200}));
    return realFetch(u,o); };
  window.ResourcesSession={token:()=>"test-token", current:()=>({email:"jcritchley@mismo.org"})};
  window.confirm=()=>true;
  /* the Image Library: one picture on Higher Logic, one only in SharePoint */
  S.images.imok={id:"imok", name:"Summit Stage", alt:"The summit stage", hlUrl:"https://higherlogicdownload.s3.amazonaws.com/MISMO/stage.jpg"};
  S.images.imno={id:"imno", name:"Private Pic", alt:"x", url:"https://example.com/private.jpg"};
  await mymLoad(true); await myaLoad(true); go("mymismo"); await wait(80);
  /* ---- the relay's checks, copied ---- */
  const chk=m=>msgCheck(m);
  out.checks=msgProbCount(chk({blocks:[{t:"html", text:"<b>x</b>"}]}))===1 && msgProbCount(chk({blocks:Array.from({length:41},()=>({t:"hr"}))}))===1 &&
    msgProbCount(chk({blocks:[{t:"go", label:"Agenda", page:"nowhere"}]}))===1 && msgProbCount(chk({blocks:[{t:"go", label:"Agenda", page:"agenda"}]}))===0 &&
    msgProbCount(chk({blocks:[{t:"btn", label:"Go", url:"http://www.mismo.org"}]}))===1 && msgProbCount(chk({blocks:[{t:"p", text:"See [this](javascript:alert(1))"}]}))===1 &&
    msgProbCount(chk({blocks:[{t:"img", src:"https://i.ytimg.com/vi/x/hq.jpg", alt:""}]}))===1 && msgProbCount(chk({image:"https://evil.example/x.png", blocks:[{t:"hr"}]}))===1 &&
    msgProbCount(chk({blocks:[{t:"list", items:Array.from({length:13},(x,i)=>"i"+i)}]}))===1 && msgOut(msgNew())===null;
  out.inlineSafe=msgInline('<img src=x onerror=1> **Bold** [MISMO](https://www.mismo.org/) [bad](javascript:x)')==='&lt;img src=x onerror=1&gt; <b>Bold</b> <a href="https://www.mismo.org/" target="_blank" rel="noopener">MISMO</a> [bad](javascript:x)';
  /* ---- Summit Alerts with a message ---- */
  out.alertBuilder=MYM.sub==="alerts" && !!document.getElementById('mya-mb') && !!document.getElementById('mya-mp') && /No message/.test(document.getElementById('mya-mp').innerText) && /Apple \(4\.5\.4\) and Google Play/.test(pg.innerText);
  const t=document.getElementById('mya-t'), bd=document.getElementById('mya-b');
  t.value="Opening Session Moved"; t.dispatchEvent(new Event('input')); bd.value="The opening session is now in the Grand Ballroom."; bd.dispatchEvent(new Event('input'));
  const mb=()=>document.getElementById('mya-mb'), add=k=>mb().querySelector('[data-mb-add="'+k+'"]').click();
  const fill=(i,f,v)=>{ const n=mb().querySelector('[data-mb-i="'+i+'"][data-mb-f="'+f+'"]'); n.value=v; n.dispatchEvent(new Event('input',{bubbles:true})); };
  add("h"); fill(0,"text","New Room"); add("p"); fill(1,"text","Meet in **Grand Ballroom A**.\n\nSee [the map](https://www.mismo.org/map)."); add("img"); fill(2,"src","https://example.com/x.jpg");
  const ph=document.getElementById('mya-mp');
  out.preview=/Summit Alert/.test(ph.querySelector('.mg-k').textContent) && ph.querySelector('h2').textContent==="Opening Session Moved" && ph.querySelector('.mg-h').textContent==="New Room" &&
    ph.querySelector('.mg-body b').textContent==="Grand Ballroom A" && ph.querySelectorAll('.mg-body p').length===2 && !!ph.querySelector('.mg-when') && document.getElementById('mya-pt').textContent==="Opening Session Moved" &&
    /opens the message/.test(document.getElementById('mya-tap').textContent);
  pg.querySelector('[data-mp-th="dark"]').click(); out.dark=ph.classList.contains('mp-dark'); pg.querySelector('[data-mp-th="light"]').click(); out.light=ph.classList.contains('mp-light');
  mb().querySelector('[data-mb-color="green"]').click(); out.color=/#1baf7a/.test(ph.querySelector('.mg').getAttribute('style'));
  /* the picture is not on MISMO's sites: problems beside block 3, nothing sent */
  document.getElementById('mya-send').click(); await wait(100);
  out.localProblem=!calls.length && /Pictures must be on MISMO's own sites/.test(mb().querySelector('[data-mb-blk="2"]').innerText) && /Fix what's marked/.test(document.getElementById('mya-msg').textContent);
  /* the Image Library offers only the Higher Logic picture */
  mb().querySelector('[data-mb-lib="2"]').click(); await wait(30);
  const strip=[...mb().querySelectorAll('.mb-strip [data-mb-src]')].map(x=>x.dataset.mbSrc);
  out.library=strip.includes("https://higherlogicdownload.s3.amazonaws.com/MISMO/stage.jpg") && !strip.some(s=>/example\.com/.test(s));
  mb().querySelector('.mb-strip [data-mb-src="https://higherlogicdownload.s3.amazonaws.com/MISMO/stage.jpg"]').click(); await wait(30);
  out.picked=!mb().querySelector('[data-mb-blk="2"] .mb-prob') && mb().querySelector('[data-mb-i="2"][data-mb-f="alt"]').value==="The summit stage" && !!ph.querySelector('img.mg-img');
  /* move, remove, list, quote, buttons, divider */
  add("list"); fill(3,"items","One\nTwo\n"); add("quote"); fill(4,"text","Great summit."); fill(4,"by","Pat"); add("btn"); fill(5,"label","Register"); fill(5,"url","https://www.mismo.org/r");
  add("go"); fill(6,"label","See the Agenda"); fill(6,"page","agenda"); add("hr");
  mb().querySelector('[data-mb-up="7"]').click(); out.moved=MSGB.mya.m.blocks[6].t==="hr" && MSGB.mya.m.blocks[7].t==="go";
  add("h"); mb().querySelector('[data-mb-rm="8"]').click(); out.removed=MSGB.mya.m.blocks.length===8;
  out.previewAll=!!ph.querySelector('.mg-list') && ph.querySelectorAll('.mg-list li').length===2 && /Pat/.test(ph.querySelector('.mg-q cite').textContent) && ph.querySelectorAll('.mg-btn').length===2 && !!ph.querySelector('.mg-hr');
  window.confirm=()=>false; document.getElementById('mya-send').click(); await wait(80); out.noSendWithoutYes=!calls.length; window.confirm=()=>true;
  document.getElementById('mya-send').click(); await wait(300);
  const c=calls.find(x=>x.k==="send");
  out.alertSent=!!c && c.auth==="Bearer test-token" && c.body.summit==="nola" && c.body.title==="Opening Session Moved" && c.body.msg && c.body.msg.color==="green" &&
    JSON.stringify(c.body.msg.blocks.map(x=>x.t))==='["h","p","img","list","quote","btn","hr","go"]' && JSON.stringify(c.body.msg.blocks[3].items)==='["One","Two"]' &&
    c.body.msg.blocks[2].alt==="The summit stage" && JSON.stringify(c.body.msg.blocks[7])==='{"t":"go","label":"See the Agenda","page":"agenda"}' && !("image" in c.body.msg);
  out.alertKept=!!S.mymismoalerts.nola && S.mymismoalerts.nola.list.slice(-1)[0].msg.blocks.length===8 && /With a message \(8 blocks\)/.test(pg.innerText) && MSGB.mya.m.blocks.length===0;
  /* the relay's 400 problems beside the block they name */
  answer.send={status:400, body:{error:"INVALID", problems:["Block 2: links must start with https://.", "The header picture must be on MISMO's own sites."]}};
  const t2=document.getElementById('mya-t'), b2=document.getElementById('mya-b'); t2.value="Test"; t2.dispatchEvent(new Event('input')); b2.value="Body"; b2.dispatchEvent(new Event('input'));
  add("h"); fill(0,"text","Hi"); add("p"); fill(1,"text","Words");
  document.getElementById('mya-send').click(); await wait(300);
  out.relayProblems=/Links must start with https:\/\//.test(mb().querySelector('[data-mb-blk="1"]').innerText) && /header picture/.test(mb().querySelector('.mb-head').innerText) && /marked beside the block/.test(document.getElementById('mya-msg').textContent) && /Nothing was sent/.test(document.getElementById('mya-msg').textContent);
  /* no blocks: the alert goes exactly as before (no msg) */
  answer.send={status:200, body:{ok:true, sent:1, failed:0, id:"A10"}};
  mb().querySelector('[data-mb-rm="1"]').click(); mb().querySelector('[data-mb-rm="0"]').click(); document.getElementById('mya-send').click(); await wait(300);
  out.noMsgNoField=!("msg" in calls[calls.length-1].body);
  /* ---- Send an Update ---- */
  pg.querySelector('[data-mym-sub="update"]').click(); await wait(60);
  out.updateTab=MYM.sub==="update" && /This goes to everyone who turned on MISMO News and Updates in MyMISMO/.test(pg.innerText) && !!document.getElementById('myu-send') && document.getElementById('myu-send').disabled;
  const ut=document.getElementById('myu-t'), ub=document.getElementById('myu-b');
  ut.value="MISMO Version 3.7 Is Out"; ut.dispatchEvent(new Event('input')); ub.value="See what changed."; ub.dispatchEvent(new Event('input'));
  out.autoRef=document.getElementById('myu-r').value==="update-"+T()+"-mismo-version-3-7-is-out";
  const up=document.getElementById('myu-mp');
  out.updatePreviewFallback=/From the MISMO Team/.test(up.innerText) && /See what changed/.test(up.querySelector('.mg-body').innerText);
  const umb=()=>document.getElementById('myu-mb');
  umb().querySelector('[data-mb-add="p"]').click(); const un=umb().querySelector('[data-mb-f="text"]'); un.value="Version 3.7 adds **new fields**."; un.dispatchEvent(new Event('input',{bubbles:true}));
  out.updatePreview=up.querySelector('.mg-body b').textContent==="new fields";
  document.getElementById('myu-send').click(); await wait(300);
  const u=calls.filter(x=>x.k==="news").slice(-1)[0];
  out.updateSent=!!u && u.body.kind==="update" && u.body.ref==="update-"+T()+"-mismo-version-3-7-is-out" && u.body.title==="MISMO Version 3.7 Is Out" && u.body.body==="See what changed." && u.body.msg.blocks[0].text==="Version 3.7 adds **new fields**." && u.auth==="Bearer test-token";
  out.updateKept=!!S.mymismoupdates.Nup1 && S.mymismoupdates.Nup1.sent===30 && /Updates Sent/.test(pg.innerText) && /MISMO Version 3\.7 Is Out/.test(pg.querySelector('table.t').innerText) && /Sent to 30 phones/.test(document.getElementById('myu-msg').textContent) && document.getElementById('myu-t').value==="";
  /* relay request 19 not live yet: plain words */
  answer.news={status:400, body:{error:"INVALID", problems:["kind must be matters or micdup."]}};
  const ut2=document.getElementById('myu-t'), ub2=document.getElementById('myu-b'); ut2.value="Webinar Today"; ut2.dispatchEvent(new Event('input')); ub2.value="Join at noon."; ub2.dispatchEvent(new Event('input'));
  document.getElementById('myu-send').click(); await wait(300);
  out.notLive=/relay request 19 isn't live/.test(document.getElementById('myu-msg').textContent) && !S.mymismoupdates[Object.keys(S.mymismoupdates).find(k=>S.mymismoupdates[k].title==="Webinar Today")||"none"];
  /* ---- Push to MyMISMO: an optional message ---- */
  answer.news={status:200, body:{ok:true, sent:12, failed:0, id:"N5"}};
  const ed=editionsSorted().find(e=>!e.archived); ed.done=Object.assign({},ed.done,{publish:true});
  mypOpen("matters", ed.id, null); await wait(80);
  const d=document.getElementById('myp-pop');
  out.pushWording=/This goes to everyone who turned on MISMO News and Updates in MyMISMO/.test(d.innerText) && document.getElementById('myp-mgrid').hidden;
  document.getElementById('myp-send').click(); await wait(300);
  out.pushNoMsg=!("msg" in calls.filter(x=>x.k==="news").slice(-1)[0].body); mypClose();
  mypOpen("matters", ed.id, null); await wait(80);
  document.getElementById('myp-addmsg').click(); await wait(30);
  const pmb=document.getElementById('myp-mb'); pmb.querySelector('[data-mb-add="h"]').click(); const ph2=pmb.querySelector('[data-mb-f="text"]'); ph2.value="This Month"; ph2.dispatchEvent(new Event('input',{bubbles:true}));
  out.pushPreview=/MISMO Matters/.test(document.getElementById('mypv-mp').querySelector('.mg-k').textContent) && document.getElementById('mypv-mp').querySelector('.mg-h').textContent==="This Month" && document.querySelector('.myp-card').classList.contains('wide');
  document.getElementById('myp-send').click(); await wait(300);
  const pm=calls.filter(x=>x.k==="news").slice(-1)[0].body;
  out.pushMsg=pm.kind==="matters" && pm.msg && pm.msg.blocks[0].text==="This Month" && pm.msg.color==="navy"; mypClose();
  window.fetch=realFetch; delete window.ResourcesSession;
  out.ok=Object.values(out).every(v=>v===true); return out; });
console.log(JSON.stringify(r), errs.length?errs:"errors []"); if(errs.length) r.ok=false;
await b.close(); process.exit(r.ok?0:1);})();
