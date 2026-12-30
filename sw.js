// Keeps the app working without internet once it has been opened one time.
const C='law-office-v22';
const FILES=['./','./index.html','./manifest.webmanifest','./upload-b5b1e6c6714f0ffc.png','./upload-8516ef1d5835db23.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(FILES.map(f=>c.add(f).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
// Network first, but a weak signal waits at most 4 seconds before the saved copy opens.
self.addEventListener('fetch',e=>{const req=e.request,url=new URL(req.url);
if(req.method!=='GET'||url.origin!==location.origin||/version\.json$/.test(url.pathname))return;
const fromCache=()=>caches.match(req,{ignoreSearch:true}).then(r=>r||(req.mode==='navigate'?caches.match('./'):undefined));
e.respondWith(new Promise(res=>{let done=false;const fin=r=>{if(!done&&r){done=true;res(r)}};
const t=setTimeout(()=>fromCache().then(fin),4000);
fetch(req).then(r=>{if(r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(req,cp))}clearTimeout(t);fin(r)})
.catch(()=>{clearTimeout(t);fromCache().then(r=>{if(r)fin(r);else if(!done){done=true;res(Response.error())}})})}))});
