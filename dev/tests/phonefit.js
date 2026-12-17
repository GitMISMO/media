// CN-621 (Dec 17, 2026): MISMO Matters fits a phone. At 390px wide the web version (and the email, which carries the
// same phone rules) has no sideways scroll, and a small picture beside its text sits above the text instead, so the
// text gets the whole width. At 700px the picture stays beside the text.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:900}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('**/*',r=>{const u=r.request().url(); if(u.startsWith('file:')) return r.continue(); return r.abort();});
await p.goto('file://'+process.cwd()+'/live.html#matters');await p.waitForTimeout(2500);
const html=await p.evaluate(async()=>{ const wait=ms=>new Promise(r=>setTimeout(r,ms));
  const ed=curEdition()||Object.values(S.editions)[0]; const sec=edSections(ed).find(s=>!s.meta.auto && s.k!=="welcome" && s.k!=="thanks");
  await put("images","im-phone",{name:"headshot.jpg",kind:"photo",w:400,h:500,hlUrl:"https://example.org/headshot.jpg"}); await wait(200);
  const words="This sentence is here so the text beside the picture runs long enough to need several lines on a phone. ".repeat(6);
  await put("sections",sec.id,Object.assign({},S.sections[sec.id]||{},{month:ed.month,key:sec.k,headline:"A Section With a Headshot",body:words+"\n\n"+words+"\n\n"+words,imageLib:"im-phone",imageSize:"small",imageAlt:"Headshot"})); await wait(300);
  return {web:buildWebPage(ed), mail:emailForSend(ed)}; });
const out={};
for(const [k,h] of Object.entries(html)){
  for(const w of [390,700]){
    const q=await b.newPage({viewport:{width:w,height:800}});
    await q.route('**/*',r=>{const u=r.request().url(); if(u.startsWith('file:')||u.startsWith('data:')||u==='about:blank') return r.continue(); return r.abort();});
    await q.setContent(h); await q.waitForTimeout(300);
    const r=await q.evaluate(()=>{ const sp=document.querySelector('td.mm-sp'), st=sp&&sp.nextElementSibling;
      return {sw:document.documentElement.scrollWidth, cw:document.documentElement.clientWidth, side:!!sp,
        stacked: sp&&st ? st.getBoundingClientRect().top>=sp.getBoundingClientRect().bottom-1 : null }; });
    out[k+w]= r.side && r.sw<=r.cw && (w<=480 ? r.stacked===true : r.stacked===false);
    await q.close();
  }
}
out.ok=Object.values(out).every(v=>v===true);
console.log(JSON.stringify(out), errs.length?errs:"errors []"); if(errs.length) out.ok=false;
await b.close(); process.exit(out.ok?0:1);})();
