import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
const root='dist'
const files=[]
function walk(dir){for(const ent of fs.readdirSync(dir,{withFileTypes:true})){const file=path.join(dir,ent.name);if(ent.isDirectory())walk(file);else if(ent.name!=='sw.js'&&!ent.name.endsWith('.map'))files.push('./'+path.relative(root,file).replaceAll(path.sep,'/'))}}
walk(root)
const hash=crypto.createHash('sha256')
for(const f of files.sort())hash.update(fs.readFileSync(path.join(root,f.slice(2))))
const cache='structura-'+hash.digest('hex').slice(0,14)
fs.writeFileSync(path.join(root,'sw.js'),`
const CACHE=${JSON.stringify(cache)};
const ASSETS=${JSON.stringify(['./',...files])};
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('structura-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 if(new URL(e.request.url).pathname.startsWith('/api/')||e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
 if(e.request.mode==='navigate'){e.respondWith(fetch(e.request).catch(()=>caches.match('./index.html')));return}
 e.respondWith(caches.match(e.request).then(hit=>hit||fetch(e.request)));
});
`)
console.log('오프라인 앱 셸 준비:',files.length,'개 파일')
