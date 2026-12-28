/* Rechner-App – Offline-Speicher. Bei jeder neuen Version ändert sich V. */
const V='4.0',C='app-'+V,LC='lib-1';
const SHELL=['./','config.js','manifest.webmanifest','icon-192.png','lib/space-grotesk.woff2'];
const LIB=['lib/pdf.min.js','lib/pdf.worker.min.js','lib/tesseract.min.js','lib/worker.min.js','lib/tesseract-core-simd-lstm.wasm.js','lib/deu.traineddata.gz'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'}))))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>/^(app|lib)-/.test(n)&&n!==C&&n!==LC).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
async function libs(cl){const c=await caches.open(LC);let n=0;const say=()=>cl&&cl.postMessage({lib:n,of:LIB.length});for(const u of LIB){try{if(!await c.match(u)){say();await c.add(u)}n++}catch(e){}}say()}
self.addEventListener('message',e=>{if(e.data==='skip')self.skipWaiting();if(e.data==='lib')e.waitUntil(libs(e.source))});
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin||!u.href.startsWith(self.registration.scope))return;
  if(r.mode==='navigate'){e.respondWith(caches.open(C).then(c=>c.match('./')).then(x=>x||fetch(r)));return}
  e.respondWith((async()=>{const lib=u.pathname.includes('/lib/'),a=await(await caches.open(C)).match(r,{ignoreSearch:true});if(a)return a;const c=await caches.open(LC);const b=lib&&await c.match(r,{ignoreSearch:true});if(b)return b;const n=await fetch(r);if(lib&&n.ok&&n.status===200)c.put(r,n.clone());return n})())});
