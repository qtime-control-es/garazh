/* Офлайн: оболочка сайта хранится в телефоне. Модели кэширует loader.js (кэш qt-models-<машина>). */
var SH="qt-shell-121";
var FILES=["./","index.html","boot.js","cars.json","loader.js","order.js","ui.js","focus.js","qtsto.js","doors.js","sub.js","menu.js","nav.js","qcrank.js","qdrive.js","perf.js","app.js","xray.js","splash/splash.js","splash/lib/three.module.min.js","splash/lib/GLTFLoader.js","splash/lib/BufferGeometryUtils.js","splash/lib/meshopt_decoder.module.js","cars/master/car.js","cars/master/chassis.js","cars/master/systems.js","cars/master/catalog.json","cars/master/parts.json","cars/master/nomera.json","cars/master/preview.jpg","cars/trafic/car.js","cars/trafic/chassis.js","cars/trafic/systems.js","cars/trafic/catalog.json","cars/trafic/parts.json","cars/trafic/menu.json","cars/trafic/nomera.json","cars/trafic/preview.jpg","manifest.webmanifest","icon-180.png","icon-512.png"];
self.addEventListener("install",function(e){e.waitUntil(caches.open(SH).then(function(c){return Promise.all(FILES.map(function(f){return fetch(f,{cache:"no-cache"}).then(function(r){if(r.ok)return c.put(f,r)}).catch(function(){})}))}).then(function(){return self.skipWaiting()}))});
self.addEventListener("activate",function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k.indexOf("qt-shell-")===0&&k!==SH}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener("fetch",function(e){var r=e.request;if(r.method!=="GET")return;var u=new URL(r.url);
 if(u.origin!==location.origin||u.pathname.indexOf("/models/")>=0||/\.glb$/.test(u.pathname))return;
 e.respondWith((async function(){
  try{var ctl=new AbortController();var t=setTimeout(function(){ctl.abort()},4000);
   var n=await fetch(r,{signal:ctl.signal});clearTimeout(t);
   if(n.ok){var c=await caches.open(SH);c.put(r,n.clone());var k=u.pathname.split("/").pop()||"./";if(u.search)c.put(k,n.clone())}
   return n}
  catch(err){var c2=await caches.open(SH);var h=await c2.match(r)||await c2.match(r,{ignoreSearch:true});
   if(!h&&r.mode==="navigate")h=await c2.match("./")||await c2.match("index.html");return h||Response.error()}
 })())});
