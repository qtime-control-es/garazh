// Офлайн-кэш планировщика. Модели и библиотеки — из кэша, страница и скрипты — сначала из сети.
const C='plan-v5';
const PRE=['./','./index.html','./app.js?v=4','./scene.js?v=4','./robots.js?v=3','./vehicles.js?v=5','./lib/three.module.js','./lib/GLTFLoader.js','./lib/OrbitControls.js','./lib/meshopt_decoder.module.js','./lib/utils/BufferGeometryUtils.js','./m/van_lt.glb','./m/qtime.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(PRE)).catch(()=>{}));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 if(/\.(glb)$|\/lib\//.test(u.pathname)){e.respondWith(caches.match(e.request).then(h=>h||fetch(e.request).then(r=>{if(r.ok){const cl=r.clone();caches.open(C).then(c=>c.put(e.request,cl))}return r})));return}
 e.respondWith(Promise.race([fetch(e.request).then(r=>{if(r.ok){const cl=r.clone();caches.open(C).then(c=>c.put(e.request,cl))}return r}),new Promise((_,j)=>setTimeout(j,4000))]).catch(()=>caches.match(e.request,{ignoreSearch:false}).then(h=>h||caches.match('./index.html'))))});
