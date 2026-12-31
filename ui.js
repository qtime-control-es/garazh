/* Телефон: 1) один ряд главных кнопок (Разобрать + ползунок, Детали, Ещё ▾), остальное — в «Ещё»;
   2) свёрнутая карточка детали: название, заводские номера, «Магазин» и «В заказ»; история и следующая замена — в «подробнее». */
(function(){
/* шапка машины (из её настроек) и «← Все машины» — общая для всех машин */
(function(){var C=window.QCAR;if(!C)return;if(C.title)document.title=C.title;
 var h=document.querySelector("header h1"),p=document.querySelector("header p");if(h&&C.h1)h.textContent=C.h1;if(p&&C.sub)p.textContent=C.sub;
 if(h){var a=document.createElement("a");a.id="allcars";a.href="./";a.textContent="← Все машины";h.prepend(a)}})();
var CAT=null;
fetch((window.QCAR&&QCAR.catalog)||"cars/master/catalog.json?v=57",{cache:"no-cache"}).then(function(r){return r.ok?r.json():null}).then(function(j){CAT=j}).catch(function(){});
function phone(){return matchMedia("(max-width:640px),(max-height:500px)").matches}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
var css=el("style");css.textContent=
"#allcars{pointer-events:auto;display:inline-block;vertical-align:middle;margin-right:10px;padding:3px 9px;border:1px solid #2c5288;border-radius:8px;background:#163058;color:var(--ink);font-size:13px;font-weight:500;text-decoration:none}#allcars:hover{border-color:var(--acc)}"+
"#more,#morep{display:none}body.lst #hdchip{display:none!important}"+
"@media (max-width:640px),(max-height:500px){"+
"#bar{flex-wrap:nowrap;gap:8px;padding:8px 10px}#bar>label{flex:1 1 auto;gap:6px;font-size:13px}#bar>label input{min-width:60px}"+
"#bar>button{padding:0 12px;flex:none}#more{display:block}"+
"#morep{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(max(14px,env(safe-area-inset-bottom)) + 72px);width:calc(100% - 24px);background:var(--pan);border:1px solid #23406b;border-radius:14px;padding:10px;gap:8px;flex-wrap:wrap;backdrop-filter:blur(6px);z-index:4}"+
"#morep.open{display:flex}#morep button{flex:1 1 40%}body.sheet #morep{display:none!important}"+
"#info .qtop{margin-top:4px}#info .qtop .oe{display:flex;flex-wrap:wrap;gap:6px;margin-top:4px}"+
"#info .qtop .num{min-height:34px;padding:0 9px;font:13px ui-monospace,SFMono-Regular,Menlo,monospace;background:#0d2140;border-color:#2c5288}#info .qtop .num.ok{background:var(--acc);color:#04201d}"+
"#info .qtop .qr{display:flex;gap:8px;margin-top:8px}#info .qtop .qr button{flex:1 1 0;min-height:40px;margin:0;font-size:14px}"+
"#info .qtop .cm{color:var(--mut);font-size:12px;margin-top:3px}"+
"#info.min>*:not(b):not(.x):not(.hd):not(.qtop){display:none!important}"+
"}"+
"@media (min-width:641px) and (min-height:501px){#info .qtop{display:none}}";
document.head.append(css);
/* ---------- одна строка кнопок ---------- */
function setupBar(){var bar=document.getElementById("bar");if(!bar||document.getElementById("more"))return;
 var more=el("button",null,"Ещё ▾");more.id="more";var pan=el("div");pan.id="morep";document.body.append(pan);
 more.onclick=function(){pan.classList.toggle("open");more.textContent=pan.classList.contains("open")?"Ещё ▴":"Ещё ▾"};
 pan.addEventListener("click",function(e){if(e.target.closest("button"))setTimeout(function(){pan.classList.remove("open");more.textContent="Ещё ▾"},80)});
 var KEEP={go:1,ls:1,more:1};
 function arrange(){var ph=phone();
  if(ph){Array.from(bar.children).forEach(function(c){if(c.tagName==="LABEL"||KEEP[c.id])return;pan.append(c)});if(more.parentNode!==bar||bar.lastElementChild!==more)bar.append(more)}
  else{Array.from(pan.children).forEach(function(c){bar.insertBefore(c,more.parentNode===bar?more:null)});if(more.parentNode)more.remove();pan.classList.remove("open")}}
 new MutationObserver(function(){if(phone())arrange()}).observe(bar,{childList:true});
 matchMedia("(max-width:640px),(max-height:500px)").addEventListener("change",arrange);arrange()}
/* ---------- верх карточки ---------- */
function partKey(){var m=/[#&]d=([^&]+)/.exec(location.hash);return m?decodeURIComponent(m[1]):null}
function items(P){if(!CAT||!P)return[];return CAT.items.filter(function(s){return !s.info&&s.fit!=="no"&&s.oe&&s.oe.length&&(s.parts||[]).some(function(p){return s.ex?P===p:P.startsWith(p)})})}
function copyBtn(n){var b=el("button","num",n);b.title="Скопировать номер";b.onclick=async function(){try{await navigator.clipboard.writeText(n);b.classList.add("ok");setTimeout(function(){b.classList.remove("ok")},1200)}catch(e){}};return b}
function top(){var info=document.getElementById("info");if(!info||info.style.display==="none")return;var P=partKey();if(!P)return;
 var old=info.querySelector(".qtop");if(old&&old.dataset.p===P)return;if(old)old.remove();
 var b=info.querySelector(":scope>b");if(!b)return;
 var L=items(P),box=el("div","qtop");box.dataset.p=P;
 if(L.length){var oe=el("div","oe"),seen={};L.slice(0,3).forEach(function(s){s.oe.forEach(function(n){if(!seen[n]&&Object.keys(seen).length<4){seen[n]=1;oe.append(copyBtn(n))}})});
  box.append(el("div","cm","Заводские номера · не сверено по VIN"),oe)}
 else box.append(el("div","cm","Заводской номер пока не найден"));
 var row=el("div","qr"),first=L[0];
 var shop=el("button",null,"Магазин");shop.onclick=function(){var n=first?first.oe[0]:"";var C=window.QCAR||{},q=n?n+" "+(C.shop||""):(b.textContent+" "+(C.shopName||""));window.open("https://www.google.com/search?tbm=shop&q="+encodeURIComponent(q),"_blank","noopener")};row.append(shop);
 if(window.QO){if(first)row.append(QO.btn(first,P));else{var o=el("button",null,QO.hasPart(P)?"✓ В заказе":"+ В заказ");o.onclick=function(){QO.addPart(P,b.textContent);o.textContent="✓ В заказе"};row.append(o)}}
 box.append(row);b.after(box)}
addEventListener("DOMContentLoaded",function(){setTimeout(setupBar,0);
 var lst=document.getElementById("list");if(lst){var sync=function(){document.body.classList.toggle("lst",lst.style.display!=="none"&&lst.style.display!=="")};new MutationObserver(sync).observe(lst,{attributes:true,attributeFilter:["style"]});sync()}
 var info=document.getElementById("info");if(info)new MutationObserver(function(){top()}).observe(info,{childList:true,attributes:true,attributeFilter:["style"]});
 addEventListener("hashchange",function(){setTimeout(top,50)})});
})();
