/* Гараж: одна страница — много машин.
   ?car=<id> — машина; без параметра — Master. Машину меняют кнопками в шапке (название и комплектация).
   Грузятся только файлы выбранной машины: cars/<id>/car.js (настройки), затем её данные и общий код гаража. */
(function(){
var CARS={trafic:"c1237960"};            /* машина → версия её car.js (список машин и комплектаций для шапки — cars.json) */
var CORE=["v-d8ff90da/loader.js","v-d8ff90da/order.js","v-d8ff90da/ui.js","v-d8ff90da/focus.js","v-d8ff90da/qtsto.js","v-d8ff90da/doors.js","v-d8ff90da/sub.js","v-d8ff90da/menu.js","v-d8ff90da/nav.js","v-d8ff90da/qcrank.js","v-d8ff90da/qdrive.js","v-d8ff90da/perf.js","v-d8ff90da/app.js","v-d8ff90da/xray.js"];
var q=new URLSearchParams(location.search),id=q.get("car");
if(!id||!CARS.hasOwnProperty(id))id="trafic";   /* без параметра — Master (машину меняют кнопками в шапке) */
window.QBOOT={car:id};
var S=function(src){return '<script src="'+src+'"><\/script>'};
document.write(S("v-d8ff90da/cars/"+id+"/car.js")+CORE.map(S).join(""));
})();
