/* Загрузка модели машины: телефон и ПК — полная модель, сохраняется в телефоне (кэш по машине). Модели кэшируются в браузере. */
(function(){
var C=window.QCAR||{id:"master",models:{lite:"cars/master/lite.glb",full:"cars/master/full.glb",v:"75"}};
var V=C.models.v,CN="qt-models-"+C.id,LITE=C.models.lite,FULL=C.models.full,FULL_M=FULL;
/* перенос: модели Master, сохранённые в телефоне до разделения по машинам, — в кэш машины (без повторной загрузки) */
var MIG=C.id==="master"&&window.caches?(async function(){try{if(!(await caches.has("qt-models")))return;var o=await caches.open("qt-models"),n=await caches.open(CN),ks=await o.keys();
 for(var k of ks){var u=k.url,to=u.indexOf("master_lite_m.glb")>=0?LITE:u.indexOf("master_razlet")>=0?FULL:null;if(!to)continue;var r=await o.match(k);if(r)await n.put(to+"?v="+V,r)}
 await caches.delete("qt-models")}catch(e){}})():Promise.resolve();
var q=location.search;
function mb(n){return (n/1048576).toFixed(1).replace(".",",")+" МБ"}
async function cached(url){try{if(!window.caches)return null;var c=await caches.open(CN);return await c.match(url)}catch(e){return null}}
async function anyCached(bases){try{var c=await caches.open(CN),ks=await c.keys();for(var b of bases){var k=ks.find(function(x){return x.url.indexOf(b)>=0});if(k){QL._hitBase=b;return await c.match(k)}}}catch(e){}return null}
async function get(url,alt){
 var hit=await cached(url);if(hit){QL.fromCache=true;return hit}
 try{var r=await fetch(url);if(r.ok){QL._url=url;return r}}catch(e){}
 var old=await anyCached(alt||[]);if(old){QL.fromCache=true;QL.offline=true;return old}
 if(r)return r;throw new Error("Нет интернета и модель ещё не сохранена в телефоне. Откройте один раз с интернетом.");
}
window.QL={lite:false,fromCache:false,
 load:async function(phone){
  await MIG;
  /* телефон и ПК грузят полную модель; упрощённая — по ?lite=1 (для проверки) или на телефоне, если в car.js стоит phoneLite:true */
  if(/[?&]lite=1/.test(q)||(phone&&C.phoneLite)){QL.lite=true;return get(LITE+"?v="+V,[LITE])}
  return get(FULL+"?v="+V,[FULL]);
 },
 hd:function(){var u=new URL(location.href);u.searchParams.set("hd","1");location.href=u.toString()},
 fullSize:async function(){try{var r=await fetch(FULL_M+"?v="+V,{method:"HEAD"});return +r.headers.get("content-length")||0}catch(e){return 0}},
 mb:mb,
 store:function(bytes){var url=QL._url;if(!url||!window.caches)return;QL._url=null;
  caches.open(CN).then(async function(c){var base=url.split("?")[0];
   (await c.keys()).forEach(function(k){if((k.url.indexOf(base)>=0&&k.url.indexOf(url)<0)||(base!==LITE&&k.url.indexOf(LITE)>=0))c.delete(k)});
   await c.put(url,new Response(bytes,{headers:{"content-type":"model/gltf-binary","content-length":String(bytes.length)}}))}).catch(function(){})}
};
if("serviceWorker" in navigator)addEventListener("load",function(){navigator.serviceWorker.register("sw.js").catch(function(){});if(navigator.storage&&navigator.storage.persist)navigator.storage.persist()});
})();
