self.addEventListener('install',()=>self.skipWaiting())
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||!r.url.startsWith(self.registration.scope))return
e.respondWith(caches.open('uc1').then(c=>fetch(r).then(n=>{if(n.ok)c.put(r,n.clone());return n}).catch(()=>c.match(r))))})
