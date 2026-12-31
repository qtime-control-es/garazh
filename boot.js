/* Гараж: одна страница — много машин.
   ?car=<id> — машина; без параметра — Master. Машину меняют кнопками в шапке (название и комплектация).
   Грузятся только файлы выбранной машины: cars/<id>/car.js (настройки), затем её данные и общий код гаража. */
(function(){
var CARS={master:"77"};            /* машина → версия её car.js (список машин и комплектаций для шапки — cars.json) */
var CORE=["loader.js?v=77","order.js?v=51","ui.js?v=79","focus.js?v=77","qtsto.js?v=64","doors.js?v=53","sub.js?v=52","menu.js?v=56","nav.js?v=1","qcrank.js?v=58","qdrive.js?v=67","perf.js?v=75","app.js?v=75"];
var q=new URLSearchParams(location.search),id=q.get("car");
if(!id||!CARS.hasOwnProperty(id))id="master";   /* без параметра — Master (машину меняют кнопками в шапке) */
window.QBOOT={car:id};
var S=function(src){return '<script src="'+src+'"><\/script>'};
document.write(S("cars/"+id+"/car.js?v="+CARS[id])+CORE.map(S).join(""));
})();
