import {readdirSync,statSync,readFileSync,writeFileSync} from 'fs';import {createHash} from 'crypto'
const walk=d=>readdirSync(d).flatMap(f=>statSync(d+'/'+f).isDirectory()?walk(d+'/'+f):[d+'/'+f])
const files=walk('dist').filter(f=>f!=='dist/sw.js'),h=createHash('sha1');files.forEach(f=>h.update(f).update(readFileSync(f)))
const list=['./',...files.map(f=>'./'+f.slice(5))]
writeFileSync('dist/sw.js',`const C='uc-${h.digest('hex').slice(0,8)}',A=${JSON.stringify(list)}
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(A)))})
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('uc')&&x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())))
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return
e.respondWith(fetch(e.request).catch(()=>caches.match(e.request,{ignoreSearch:true,ignoreVary:true})))})
`)
