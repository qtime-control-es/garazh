/* Лёгкая загрузка: телефон сначала грузит упрощённую модель, подробная — по кнопке. Модели кэшируются в браузере. */
(function(){
var V="35",CN="qt-models",LITE="models/master_lite_m.glb",FULL_M="models/master_razlet_m.glb",FULL="models/master_razlet.glb";
var q=location.search;
function mb(n){return (n/1048576).toFixed(1).replace(".",",")+" МБ"}
async function cached(url){try{if(!window.caches)return null;var c=await caches.open(CN);return await c.match(url)}catch(e){return null}}
async function get(url){
 var hit=await cached(url);if(hit){QL.fromCache=true;return hit}
 var r=await fetch(url);
 if(r.ok)QL._url=url;
 return r;
}
window.QL={lite:false,fromCache:false,
 load:async function(phone){
  var full=(phone?FULL_M:FULL)+"?v="+V;
  if(!phone)return get(full);
  if(/[?&]hd=1/.test(q)||(await cached(full))){return get(full)}
  QL.lite=true;return get(LITE+"?v="+V);
 },
 hd:function(){var u=new URL(location.href);u.searchParams.set("hd","1");location.href=u.toString()},
 fullSize:async function(){try{var r=await fetch(FULL_M+"?v="+V,{method:"HEAD"});return +r.headers.get("content-length")||0}catch(e){return 0}},
 mb:mb,
 store:function(bytes){var url=QL._url;if(!url||!window.caches)return;QL._url=null;
  caches.open(CN).then(async function(c){var base=url.split("?")[0];
   (await c.keys()).forEach(function(k){if(k.url.indexOf(base)>=0&&k.url.indexOf(url)<0)c.delete(k)});
   await c.put(url,new Response(bytes,{headers:{"content-type":"model/gltf-binary","content-length":String(bytes.length)}}))}).catch(function(){})}
};
function ask(){QL.fullSize().then(function(n){if(confirm("Для разборки нужна подробная модель"+(n?" ("+mb(n)+")":"")+". Загрузить сейчас? Потом она сохранится в телефоне."))QL.hd()})}
addEventListener("DOMContentLoaded",function(){
 var last=0;function block(e){if(!QL.lite)return;var t=e.target&&e.target.closest&&e.target.closest("#go,#k");if(!t)return;
  e.preventDefault();e.stopImmediatePropagation();if(t.id==="k")t.value=0;if(Date.now()-last>1500){last=Date.now();ask()}}
 ["click","input","change"].forEach(function(ev){document.addEventListener(ev,block,true)});
 var iv=setInterval(function(){var l=document.getElementById("load");if(l&&l.style.display!=="none"&&l.isConnected)return;clearInterval(iv);
  if(!QL.lite)return;var b=document.createElement("button");b.id="hdchip";b.textContent="Упрощённая модель · подробная ↓";
  QL.fullSize().then(function(n){if(n)b.textContent="Упрощённая модель · подробная "+mb(n)+" ↓"});b.onclick=ask;document.body.append(b)},300);
});
})();
