/* Гараж: одна страница — много машин.
   ?car=<id> — машина; без параметра — Master. Машину меняют кнопками в шапке (название и комплектация).
   Грузятся только файлы выбранной машины: cars/<id>/car.js (настройки), затем её данные и общий код гаража. */
(function(){
var CARS={trafic:"e1485587"};            /* машина → версия её car.js (список машин и комплектаций для шапки — cars.json) */
var CORE=["v-59169660/loader.js","v-59169660/order.js","v-59169660/ui.js","v-59169660/focus.js","v-59169660/qtsto.js","v-59169660/doors.js","v-59169660/sub.js","v-59169660/menu.js","v-59169660/nav.js","v-59169660/qcrank.js","v-59169660/qdrive.js","v-59169660/perf.js","v-59169660/app.js","v-59169660/xray.js"];
var q=new URLSearchParams(location.search),id=q.get("car");
if(!id||!CARS.hasOwnProperty(id))id="trafic";   /* без параметра — Master (машину меняют кнопками в шапке) */
window.QBOOT={car:id};
var S=function(src){return '<script src="'+src+'"><\/script>'};
document.write(S("v-59169660/cars/"+id+"/car.js")+CORE.map(S).join(""));
})();
