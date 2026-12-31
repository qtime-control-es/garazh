/* Гараж: одна страница — много машин.
   ?car=<id> — сразу машина; без параметра — витрина (garage.js). Старые ссылки с #деталью или ?hd=1 открывают Master.
   Грузятся только файлы выбранной машины: cars/<id>/car.js (настройки), затем её данные и общий код гаража. */
(function(){
var CARS={master:"77"};            /* машина → версия её car.js (список для витрины — cars.json) */
var CORE=["loader.js?v=76","order.js?v=51","ui.js?v=78","focus.js?v=77","qtsto.js?v=64","doors.js?v=53","sub.js?v=52","menu.js?v=56","nav.js?v=1","qcrank.js?v=58","qdrive.js?v=67","perf.js?v=75","app.js?v=75"];
var q=new URLSearchParams(location.search),id=q.get("car");
if(!id&&(location.hash.length>1||q.has("hd")||q.has("lite")||q.has("full")))id="master";
if(id&&!CARS.hasOwnProperty(id))id=null;
window.QBOOT={car:id};
var S=function(src){return '<script src="'+src+'"><\/script>'};
if(!id){document.documentElement.classList.add("vitrina");document.write(S("garage.js?v=2"));return}
document.write(S("cars/"+id+"/car.js?v="+CARS[id])+CORE.map(S).join(""));
})();
