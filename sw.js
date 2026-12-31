// Keeps the app working without internet once it has been opened one time.
const C='law-office-v27';
const MUST=['./','./index.html','./upload-68e8855a19a13f6e.html'];
const FILES=['./manifest.webmanifest','./upload-b5b1e6c6714f0ffc.png','./upload-8516ef1d5835db23.png'];
// The pages must all download, or the update waits and the old saved copy stays.
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(MUST.map(u=>new Request(u,{cache:'reload'}))).then(()=>Promise.all(FILES.map(f=>c.add(f).catch(()=>{}))))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
// Network first, but a weak signal waits at most 4 seconds, and a server error falls back to the saved copy.
self.addEventListener('fetch',e=>{const req=e.request,url=new URL(req.url);
if(req.method!=='GET'||url.origin!==location.origin||/version\.json$/.test(url.pathname))return;
const nav=req.mode==='navigate';
const fromCache=()=>caches.match(req,{ignoreSearch:true}).then(r=>r||(req.mode==='navigate'?caches.match('./'):undefined));
e.respondWith(new Promise(res=>{let done=false;const fin=r=>{if(!done&&r){done=true;res(r)}};
const t=setTimeout(()=>fromCache().then(fin),4000);
(nav?fetch(req.url,{cache:'no-cache',credentials:'same-origin'}).then(r=>r.redirected?r.blob().then(b=>new Response(b,{status:r.status,statusText:r.statusText,headers:r.headers})):r):fetch(req)).then(r=>{clearTimeout(t);if(r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(req,cp));fin(r)}else fromCache().then(c=>fin(c||r))})
.catch(()=>{clearTimeout(t);fromCache().then(r=>{if(r)fin(r);else if(!done){done=true;res(Response.error())}})})}))});
