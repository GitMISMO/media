// Summit Survey › Emails and Alerts (Jonna, Dec 11, 2026). Summit HQ, MyMISMO and the relay are stand-ins: nothing is
// sent anywhere. Checks: Kelly's defaults (General Sessions day 6:00 PM CT, answer by two days later; Summit Experience
// the next day, answer by a week later); 6:00 PM CT is 00:00 UTC the next day; the email preview (subject, Kelly's
// signature, the web survey link, MISMO's shell); saving publishes feed-survey-mail and approved stays false; Send Me a
// Test asks Summit HQ for a test to the signed-in person only; Approve is Jonna's only and is taken back by any change;
// Summit HQ's sent report shows; System Health row.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:900}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
/* the made-up summits are in January 2027, so the page's clock starts in December 2026 whatever today is (CN-280) */
await p.clock.install({time:new Date('2026-12-10T12:00:00-05:00')});
await p.goto('file://'+process.cwd()+'/live.html');await p.waitForTimeout(2500);
const r=await p.evaluate(async()=>{ const wait=ms=>new Promise(r=>setTimeout(r,ms)); const out={};
  document.querySelectorAll('[id^=mn-pop]').forEach(e=>e.remove());
  const pg=document.getElementById('page-mymismo');
  const agenda={summits:{"nola":{name:"2027 Winter Summit", city:"New Orleans", dates:"January 11–14, 2027", gs:{date:"Tuesday, January 12, 2027", sessions:[]}, grid:{sessions:[]}}}};
  const survey={summit:"nola", sessions:{count:0, responses:[]}, experience:{count:0, responses:[]}, drawing:[]};
  const posts=[]; window.confirm=()=>true; const realFetch=window.fetch;
  window.fetch=(u,o)=>{ const s=String(u);
    if(/summit-agenda\/agenda\.json$/.test(s)) return Promise.resolve(new Response(JSON.stringify(agenda),{status:200}));
    if(/\/mymismo\/staff\/survey\?/.test(s)) return Promise.resolve(new Response(JSON.stringify(survey),{status:200}));
    if(/\/mymismo\//.test(s)){ if(o && o.method==="POST") posts.push(s); return Promise.resolve(new Response('{"error":"NOT_FOUND"}',{status:404})); }
    return realFetch(u,o); };
  let sent={updatedAt:"", summits:{}}; let feed=null, sha=null, puts=0; let sentAsks=[]; window.__hqFile={get:async(n)=>{ if(n==="feed-survey-mail-sent"){ sentAsks.push(n); return {data:sent, sha:null}; } return {data:feed, sha}; }, put:async(n,c,s)=>{ if(n!=="feed-survey-mail") throw new Error("wrong feed "+n); feed=JSON.parse(c); sha="s"+(++puts); return {}; }};
  
  window.ResourcesSession={token:()=>"test-token", current:()=>({email:"jcritchley@mismo.org"})};
  await myaLoad(true); await svyLoad(true); go("mymismo"); await wait(80);
  pg.querySelector('[data-mym-sub="survey"]').click(); await wait(60);
  const mb=pg.querySelector('[data-svy-view="mail"]'); out.tab=!!mb; mb.click(); await wait(120);
  const v=smDoc("nola","sessions"), e=smDoc("nola","experience");
  out.defaults=v.sendDate==="2027-01-12" && v.sendTime==="18:00" && v.tz==="America/Chicago" && v.due==="2027-01-14" && e.sendDate==="2027-01-13" && e.due==="2027-01-20";
  out.utc=smUtc("2027-01-12","18:00","America/Chicago")==="2027-01-13T00:00:00.000Z" && smUtc("2027-06-08","18:00","America/Denver")==="2027-06-09T00:00:00.000Z";
  const txt=pg.innerText;
  out.status=/Not approved yet/.test(txt) && /Tuesday, January 12 at 6:00 PM CT/.test(txt);
  const fr=pg.querySelector('.sm-frame'), html=fr && fr.getAttribute('srcdoc')||"";
  out.preview=/Your “Top 3” From Today’s General Sessions/.test(html) && /2027 Winter Summit/.test(html) && /Thursday, January 14/.test(html) && /Kelly Bradshaw/.test(html)
    && html.includes('https://resources.mismo.org/mymismo/survey/?summit=nola&amp;survey=sessions&amp;via=email') && /mismo-logo-email\.png/.test(html) && !/\{summit\}|\{due\}/.test(html);
  out.noApproveWhileUnsaved=!!document.getElementById('sm-ok');
  /* an edit, then Save: the feed goes out, not approved */
  const sub=document.getElementById('sm-subject'); sub.value="Your Top 3 From the {summit}"; sub.dispatchEvent(new Event('input')); await wait(600);
  out.dirty=smDirty() && document.getElementById('sm-ok').disabled && !document.getElementById('sm-save').disabled;
  document.getElementById('sm-save').click(); await wait(200);
  out.saved=!smDirty() && S.surveymail["nola-sessions"] && S.surveymail["nola-sessions"].subject==="Your Top 3 From the {summit}";
  const f1=feed && feed.summits && feed.summits.nola && feed.summits.nola.sessions;
  out.feed=!!f1 && f1.approved===false && f1.sendAt==="2027-01-13T00:00:00.000Z" && f1.subject==="Your Top 3 From the 2027 Winter Summit" && f1.from.name==="Kelly Bradshaw"
    && f1.alert.page==="survey-sessions" && /Thursday, January 14/.test(f1.alert.body) && /<html/.test(f1.html) && /survey=sessions/.test(f1.link) && f1.test===null && !feed.summits.nola.experience;
  /* Send Me a Test */
  document.getElementById('sm-test').click(); await wait(200);
  const f2=feed.summits.nola.sessions; out.test=!!f2.test && f2.test.to==="jcritchley@mismo.org" && f2.approved===false && /Test asked for/.test(pg.innerText);
  /* Approve (Jonna) */
  document.getElementById('sm-ok').click(); await wait(200);
  const f3=feed.summits.nola.sessions; out.approved=f3.approved===true && f3.approvedBy==="jcritchley@mismo.org" && /Approved/.test(pg.innerText) && /Goes out by itself/.test(pg.innerText);
  /* any change takes it back */
  const bt=document.getElementById('sm-button'); bt.value="Take the Survey"; bt.dispatchEvent(new Event('input')); await wait(600);
  document.getElementById('sm-save').click(); await wait(200);
  out.changedUnapproves=feed.summits.nola.sessions.approved===false && /Changed since it was approved/.test(pg.innerText);
  /* someone else can't approve */
  window.ResourcesSession={token:()=>"test-token", current:()=>({email:"kbradshaw@mismo.org"})}; renderMyMISMO(); await wait(60);
  out.onlyJonna=!document.getElementById('sm-ok') && !!document.getElementById('sm-test');
  window.ResourcesSession={token:()=>"test-token", current:()=>({email:"jcritchley@mismo.org"})};
  document.querySelector('[data-sm-k="experience"]').click(); await wait(100);
  out.experience=/How Was the 2027 Winter Summit\?/.test(pg.querySelector('.sm-frame').getAttribute('srcdoc')) && /Wednesday, January 13 at 6:00 PM CT/.test(pg.innerText) && /Wednesday, January 20/.test(pg.querySelector('.sm-frame').getAttribute('srcdoc'));
  /* Summit HQ reports it sent */
  document.querySelector('[data-sm-k="sessions"]').click(); await wait(60);
  sent={updatedAt:"2027-01-13T00:02:00Z", summits:{nola:{recipients:431, sessions:{sent:{at:"2027-01-13T00:01:00Z", count:431, sig:"x"}, tests:[{id:f2.test.id, at:"2026-12-11T16:00:00Z", to:"jcritchley@mismo.org", ok:true}]}}}};
  await smLoadSent(true); renderMyMISMO(); await wait(60);
  out.sentShown=/Sent\s/.test(pg.innerText) && /to 431 people/.test(pg.innerText) && !document.getElementById('sm-save') && document.getElementById('sm-intro').disabled && /Tests sent/.test(pg.innerText);
  out.readsFeed=sentAsks.every(n=>n==="feed-survey-mail-sent");
  const hh=hhSurveyMail(); out.health=/Survey Emails and Alerts/.test(typeof hh==="string"?hh:JSON.stringify(hh||"")) && /1 sent/.test(typeof hh==="string"?hh:JSON.stringify(hh||""));
  out.nothingPosted=posts.length===0;
  return out; });
console.log(JSON.stringify(r,null,1));
const bad=Object.entries(r).filter(([k,v])=>v!==true).map(([k])=>k);
if(errs.length) console.log('page errors:',errs);
console.log(JSON.stringify({ok:!bad.length&&!errs.length, bad}));
await b.close(); process.exit(bad.length||errs.length?1:0); })();
