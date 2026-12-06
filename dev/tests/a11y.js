// Accessibility scan (media-a11y, CN-231, approved by Jonna Dec 5, 2026): every page of MISMO Media is scanned with
// axe-core (the same rules as WCAG 2.1 A and AA: labels and names, contrast, keyboard use, structure) in light, dark
// and phone sizes, and the test fails on any problem it finds. Two keyboard checks go with it: Tab reaches the left
// menu and moves forward, and Enter on a focused menu item opens that page.
// Needs axe-core next to Playwright (check.yml and publish.yml install both).
const fs=require('fs');const {chromium}=require('playwright');
const AXE=fs.readFileSync(require.resolve('axe-core/axe.min.js'),'utf8');
const TABS=["overview","requests","results","matters","micdup","linkedin","youtube","mailchimp","summits","branding","orders","mymismo","people","lists","news","images","qr","help"];
const TAGS=['wcag2a','wcag2aa','wcag21a','wcag21aa'];
(async()=>{const b=await chromium.launch();const problems=[];const errs=[];let scanned=0;
for(const [w,tag,dark] of [[1440,'desk',false],[1440,'dark',true],[390,'phone',false]]){
  const p=await b.newPage({viewport:{width:w,height:900},colorScheme:dark?'dark':'light'});
  p.on('pageerror',e=>errs.push(tag+': '+e.message));
  await p.route('**/*',r=>r.request().url().startsWith('file:')||r.request().url().startsWith('data:')?r.continue():r.abort());
  await p.goto('file://'+process.cwd()+'/preview.html');await p.waitForTimeout(1200);
  await p.addScriptTag({content:AXE});
  for(const t of TABS){
    const v=await p.evaluate(async([t,TAGS])=>{show(t);await new Promise(r=>setTimeout(r,300));
      const r=await axe.run(document,{runOnly:{type:'tag',values:TAGS},resultTypes:['violations']});
      return r.violations.map(v=>v.id+' ('+v.nodes.length+'): '+v.nodes.slice(0,3).map(n=>n.target.join(' ')).join(', '));},[t,TAGS]);
    scanned++; v.forEach(x=>problems.push(tag+' '+t+' '+x));
  }
  await p.close();
}
/* keyboard: Tab from the top of the page reaches the left menu, and Enter on a menu item opens its page */
const p=await b.newPage({viewport:{width:1440,height:900}});
await p.route('**/*',r=>r.request().url().startsWith('file:')||r.request().url().startsWith('data:')?r.continue():r.abort());
await p.goto('file://'+process.cwd()+'/preview.html');await p.waitForTimeout(1200);
let reachedNav=false;const seen=new Set();
for(let i=0;i<40&&!reachedNav;i++){await p.keyboard.press('Tab');
  const f=await p.evaluate(()=>{const a=document.activeElement;if(!a||a===document.body)return null;const r=a.getBoundingClientRect();
    return {nav:!!a.closest('nav')&&a.matches('button[data-hq]'),hq:a.getAttribute('data-hq'),visible:r.width>0&&r.height>0,key:a.outerHTML.slice(0,80)};});
  if(f){seen.add(f.key);if(f.nav&&f.visible&&f.hq!=='overview'){reachedNav=f.hq;}}}
let enterOpens=false;
if(reachedNav){await p.keyboard.press('Enter');await p.waitForTimeout(300);
  enterOpens=await p.evaluate(h=>{const el=document.getElementById('page-'+h);return !!el&&el.offsetParent!==null;},reachedNav);}
await p.close();
const out={pagesScanned:scanned,problems:problems.length,tabReachesMenu:!!reachedNav,enterOpensPage:enterOpens,tabMoves:seen.size>1};
out.ok=problems.length===0&&!!reachedNav&&enterOpens&&seen.size>1&&errs.length===0;
console.log(JSON.stringify(out));if(problems.length)console.log(problems.join('\n'));console.log(errs.length?errs:'errors []');
await b.close();process.exit(out.ok?0:1);})();
