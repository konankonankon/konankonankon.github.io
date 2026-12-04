const SHELL='quran-shell-v1',FILES=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(SHELL).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const req=e.request,url=new URL(req.url);
  if(url.origin===location.origin){
    e.respondWith(fetch(req).catch(()=>caches.match(req,{ignoreSearch:true})));
  }else if(url.pathname.endsWith('.mp3')){
    e.respondWith((async()=>{
      const hit=await (await caches.open('quran-audio')).match(req.url);
      if(!hit)return fetch(req);
      const range=/bytes=(\d+)-(\d*)/.exec(req.headers.get('range')||'');
      if(!range)return hit;
      const data=await hit.arrayBuffer(),a=+range[1],b=range[2]?Math.min(+range[2],data.byteLength-1):data.byteLength-1;
      return new Response(data.slice(a,b+1),{status:206,headers:{'Content-Type':'audio/mpeg','Content-Range':`bytes ${a}-${b}/${data.byteLength}`,'Content-Length':String(b-a+1),'Accept-Ranges':'bytes'}});
    })());
  }
});
