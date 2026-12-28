// Офлайн для страницы «Фургон 3D»: всё, что загрузилось один раз, берётся из кэша
const C='furgon-v2';
const SHELL=['./','./index.html','./lib/three.module.js','./lib/GLTFLoader.js','./lib/OrbitControls.js','./lib/meshopt_decoder.module.js','./lib/utils/BufferGeometryUtils.js',
 './models/house.glb','./models/house2.glb','./models/house3.glb','./models/palm.glb','./models/bench.glb','./models/lamp.glb','./models/fence.glb','./models/bush.glb'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('furgon-')&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||!r.url.startsWith(self.registration.scope))return;
 const isModel=/\.glb$/.test(new URL(r.url).pathname);
 if(isModel){ // модели: сначала кэш
  e.respondWith(caches.open(C).then(c=>c.match(r,{ignoreSearch:true}).then(h=>h||fetch(r).then(res=>{if(res.ok)c.put(r,res.clone());return res}))));return}
 // страница и скрипты: сначала сеть (4 с), потом кэш
 e.respondWith(caches.open(C).then(c=>Promise.race([fetch(r).then(res=>{if(res.ok)c.put(r,res.clone());return res}),new Promise((_,j)=>setTimeout(j,4000))])
  .catch(()=>c.match(r,{ignoreSearch:true}).then(h=>h||(r.mode==='navigate'?c.match('./'):Response.error())))))});
