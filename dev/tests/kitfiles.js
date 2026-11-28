// CN-092 (Nov 28, 2026): episode kits are stored one file per record (data/kits-<episode id>.json, {doc}), listed in
// own-index, the way the subscriber lists are. The single kits.json is never read or written again. A kit changed in
// the last 14 days is read every 2 minutes; an older one every 30, so finished episodes don't use up GitHub's allowance.
const {chromium}=require('playwright'); const fs=require('fs'), path=require('path');
(async()=>{const b=await chromium.launch();const p=await b.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.clock.install({time:new Date('2026-11-28T15:00:00Z')});
const shim=fs.readFileSync(path.join(__dirname,'..','shim.html'),'utf8');
const stub=`<script>
window.__NET={gets:[],puts:[]};
window.__FILES={
  "own-index":{docs:{"audience/subscribers__1":{file:"audience-subscribers-1"},"kits/ep051":{file:"kits-ep051"},"kits/s2ep004":{file:"kits-s2ep004"}}},
  "kits-ep051":{doc:{folderId:"old",updatedAt:"2026-11-02T20:54:28.128Z"}},
  "kits-s2ep004":{doc:{folderId:"new",updatedAt:"2026-11-28T14:00:00.000Z"}},
  "kits":{docs:{"kits/ep051":{folderId:"LEGACY"},"kits/zz9":{folderId:"LEGACY"}}}
};
window.ResourcesSession={token:()=>"t",current:()=>({name:"Test Person",email:"test@mismo.org"}),role:()=>"editor",canEdit:()=>true,
  requireAccess:()=>Promise.resolve(),onChange:()=>{},signIn:()=>Promise.resolve()};
const json=(status,b)=>Promise.resolve(new Response(JSON.stringify(b),{status,headers:{"Content-Type":"application/json"}}));
window.fetch=(url,o)=>{ o=o||{}; const m=o.method||"GET"; const name=decodeURIComponent(String(url).split("/data/")[1]||"");
  if(m==="GET"){ __NET.gets.push(name); return json(200,{data:__FILES[name]||{}, sha:"s"}); }
  if(m==="PUT"){ const bd=JSON.parse(o.body); __NET.puts.push(name); __FILES[name]=bd.content; return json(200,{sha:"saved"}); }
  return json(404,{}); };
</script>`;
await p.setContent('<!doctype html><html><head>'+stub+shim+'</head><body></body></html>');
await p.clock.runFor(1000);
const r={};
await p.evaluate(async()=>{ const db=await window.claude.use("db"); window.__kits=null;
  db.collection("kits").onSnapshot(s=>{ const o={}; s.forEach(d=>o[d.id]=d.data()); window.__kits=o; }); });
await p.clock.runFor(2000);
r.readsOwnFiles=await p.evaluate(()=>!!__kits && Object.keys(__kits).sort().join()==="ep051,s2ep004" && __kits.ep051.folderId==="old");
r.neverReadsOldFile=await p.evaluate(()=>__NET.gets.indexOf("kits")<0);
r.placeOwn=await p.evaluate(()=>{ const x=window.__hqRelay.place("kits/s2ep005"); return x.own===true && x.file==="kits-s2ep005"; });
/* a new kit: its own file, and a line in own-index; kits.json untouched */
await p.evaluate(async()=>{ const db=await window.claude.use("db"); await db.collection("kits").doc("s2ep005").set({folderId:"f5",updatedAt:"2026-11-28T15:00:00.000Z"}); });
await p.clock.runFor(3000);
r.savedOwnFile=await p.evaluate(()=>__NET.puts.indexOf("kits-s2ep005")>=0 && __FILES["kits-s2ep005"].doc.folderId==="f5");
r.listed=await p.evaluate(()=>__FILES["own-index"].docs["kits/s2ep005"] && __FILES["own-index"].docs["kits/s2ep005"].file==="kits-s2ep005" && !!__FILES["own-index"].docs["audience/subscribers__1"]);
r.oldFileUntouched=await p.evaluate(()=>__NET.puts.indexOf("kits")<0 && __FILES.kits.docs["kits/ep051"].folderId==="LEGACY");
r.seen=await p.evaluate(()=>!!__kits.s2ep005);
/* a change to one kit writes only that kit's file */
await p.evaluate(async()=>{ window.__NET.puts=[]; const db=await window.claude.use("db"); await db.collection("kits").doc("ep051").update({thumbPick:"a"}); });
await p.clock.runFor(3000);
r.oneFile=await p.evaluate(()=>__NET.puts.join()==="kits-ep051" && __FILES["kits-ep051"].doc.thumbPick==="a" && __FILES["kits-ep051"].doc.folderId==="old");
/* polling: after 2.5 minutes the recent kit and own-index are read again; ep051 was just loaded by its own save, so
   push its server copy back to an old date and check it waits for the 30-minute read */
await p.evaluate(()=>{ const f=window.__hqRelay.files["kits-ep051"]; f.server.doc.updatedAt="2026-11-02T20:54:28.128Z"; window.__NET.gets=[]; });
await p.clock.runFor(150000);
r.recentHot=await p.evaluate(()=>__NET.gets.indexOf("kits-s2ep004")>=0 && __NET.gets.indexOf("own-index")>=0);
r.oldCold=await p.evaluate(()=>__NET.gets.indexOf("kits-ep051")<0);
await p.clock.runFor(30*60000);
r.oldStillRead=await p.evaluate(()=>__NET.gets.indexOf("kits-ep051")>=0);
r.ok=Object.values(r).every(v=>v===true);
console.log(JSON.stringify(r), errs.length?errs:"errors []"); if(errs.length) r.ok=false;
await b.close(); process.exit(r.ok?0:1);})();
