const cacheName='vcs-pack-15'
const root=new URL('./',self.location.href).pathname
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()))
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()))
self.addEventListener('fetch',event=>{
 const req=event.request,u=new URL(req.url)
 if(req.method!=='GET'||u.origin!==location.origin||!u.pathname.startsWith(root))return
 const path=u.pathname.slice(root.length)
 const pack=/^pack\/[a-f0-9]{2}\/[a-f0-9]{22}\.bin$/.test(path)
 if(!pack&&!(u.search==='?v=20'&&['engine20.bin','manifest20.bin','vcs20.js'].includes(path)))return
 let stored
 event.respondWith((async()=>{
  let cache
  try{
   cache=await caches.open(cacheName)
   const hit=await cache.match(req)
   if(hit)return hit
  }catch{}
  const response=await fetch(req)
  if(cache&&response.status===200&&!response.headers.get('content-type')?.includes('text/html')){
   stored=cache.put(req,response.clone()).catch(()=>{})
  }
  return response
 })())
 event.waitUntil(event.handled.then(()=>stored).catch(()=>{}))
})
