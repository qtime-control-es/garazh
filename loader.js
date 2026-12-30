/* Лёгкая загрузка: телефон сначала грузит упрощённую модель, подробная — по кнопке. Модели кэшируются в браузере. */
(function(){
var V="74",CN="qt-models",LITE="models/master_lite_m.glb",FULL_M="models/master_razlet_m.glb",FULL="models/master_razlet.glb";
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
  var full=(phone?FULL_M:FULL)+"?v="+V;
  if(!phone)return get(full,[FULL]);
  if(/[?&]hd=1/.test(q)||(await cached(full))||(await anyCached([FULL_M]))){var f=await get(full,[FULL_M,LITE]);if(QL._hitBase===LITE&&QL.offline)QL.lite=true;return f}
  if(!navigator.onLine){var o=await anyCached([FULL_M]);if(o){QL.fromCache=true;QL.offline=true;return o}}
  QL.lite=true;QL._hitBase=null;var l=await get(LITE+"?v="+V,[FULL_M,LITE]);if(QL._hitBase===FULL_M)QL.lite=false;return l;
 },
 hd:function(){var u=new URL(location.href);u.searchParams.set("hd","1");location.href=u.toString()},
 fullSize:async function(){try{var r=await fetch(FULL_M+"?v="+V,{method:"HEAD"});return +r.headers.get("content-length")||0}catch(e){return 0}},
 mb:mb,
 store:function(bytes){var url=QL._url;if(!url||!window.caches)return;QL._url=null;
  caches.open(CN).then(async function(c){var base=url.split("?")[0];
   (await c.keys()).forEach(function(k){if(k.url.indexOf(base)>=0&&k.url.indexOf(url)<0)c.delete(k)});
   await c.put(url,new Response(bytes,{headers:{"content-type":"model/gltf-binary","content-length":String(bytes.length)}}))}).catch(function(){})}
};
function ask(){QL.fullSize().then(function(n){if(confirm("Для разборки нужна подробная модель"+(n?" ("+mb(n)+")":"")+". Загрузить сейчас? Она сохранится в телефоне и будет открываться без интернета."))QL.hd()})}
addEventListener("DOMContentLoaded",function(){
 var last=0;function block(e){if(!QL.lite)return;var t=e.target&&e.target.closest&&e.target.closest("#go,#k");if(!t)return;
  e.preventDefault();e.stopImmediatePropagation();if(t.id==="k")t.value=0;if(Date.now()-last>1500){last=Date.now();ask()}}
 ["click","input","change"].forEach(function(ev){document.addEventListener(ev,block,true)});
 var iv=setInterval(function(){var l=document.getElementById("load");if(l&&l.style.display!=="none"&&l.isConnected)return;clearInterval(iv);
  if(!QL.lite)return;var b=document.createElement("button");b.id="hdchip";b.textContent="Упрощённая модель · подробная ↓";
  QL.fullSize().then(function(n){if(n)b.textContent="Упрощённая модель · подробная "+mb(n)+" ↓"});b.onclick=ask;document.body.append(b)},300);
});
if("serviceWorker" in navigator)addEventListener("load",function(){navigator.serviceWorker.register("sw.js").catch(function(){});if(navigator.storage&&navigator.storage.persist)navigator.storage.persist()});
})();
