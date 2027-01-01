/* Гараж: одна страница — много машин.
   ?car=<id> — машина; без параметра — Master. Машину меняют кнопками в шапке (название и комплектация).
   Грузятся только файлы выбранной машины: cars/<id>/car.js (настройки), затем её данные и общий код гаража. */
(function(){
var CARS={master:"83",trafic:"4769827a"};            /* машина → версия её car.js (список машин и комплектаций для шапки — cars.json) */
var CORE=["loader.js?v=78","order.js?v=52","ui.js?v=83","focus.js?v=84","qtsto.js?v=64","doors.js?v=55","sub.js?v=52","menu.js?v=56","nav.js?v=9","qcrank.js?v=59","qdrive.js?v=68","perf.js?v=80","app.js?v=81","stage.js?v=1","xray.js?v=2"];
var q=new URLSearchParams(location.search),id=q.get("car");
if(!id||!CARS.hasOwnProperty(id))id="master";   /* без параметра — Master (машину меняют кнопками в шапке) */
window.QBOOT={car:id};
var S=function(src){return '<script src="'+src+'"><\/script>'};
document.write(S("cars/"+id+"/car.js?v="+CARS[id])+CORE.map(S).join(""));
})();
/* Открыли с иконки, а в памяти телефона осталась старая версия страницы — сразу перейти на новую (без показа старого меню). */
(function(){var me=document.currentScript&&/boot\.js\?v=(\d+)/.exec(document.currentScript.src);if(!me)return;var V=me[1],busy=false;
 function check(){if(busy||document.visibilityState==="hidden")return;busy=true;
  fetch("./?vc="+Date.now(),{cache:"no-store"}).then(function(r){return r.ok?r.text():""}).then(function(t){var m=/boot\.js\?v=(\d+)/.exec(t);if(m&&m[1]!==V){document.documentElement.style.visibility="hidden";location.reload()}}).catch(function(){}).then(function(){busy=false})}
 addEventListener("pageshow",function(e){if(e.persisted)check()});document.addEventListener("visibilitychange",check)})();
