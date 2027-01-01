/* Renault Trafic III X82 L2H1 (2018), фургон: настройки машины для общего гаража. Модель в работе. */
window.QCAR={id:"trafic",menu:"cars/trafic/menu.json?v=d13c8671",
 name:"Renault Trafic III",short:"Renault Trafic",years:"2018",config:"L2H1 · 1.6 dCi",title:"Разлёт Trafic",h1:"Trafic: разлёт на детали",
 sub:"Кузов. Крутите пальцем, нажмите на деталь.",
 root:"QTime_Trafic",
 /* length — фактическая длина модели в мм (по ней perf.js считает масштаб). Сейчас только кузов: 4931. С бамперами станет 5399. */
 length:4931,
 phoneLite:true, /* телефону — lite.glb (loader.js) */
 models:{lite:"cars/trafic/lite.glb",full:"cars/trafic/full.glb",v:"d102f814"},
 parts:"cars/trafic/parts.json?v=d13c8671",catalog:"cars/trafic/catalog.json?v=d13c8671",
 order:{head:"Renault Trafic III X82 (2018), 1.6 dCi 125 (92 кВт, 1598 см³), L2H1, фургон",share:"Запчасти Trafic"},
 unitX:{},alias:{},shop:"Renault Trafic",shopName:"Renault Trafic 2018 1.6 dCi",vehicle:"Trafic",
 bodyX:/^$/,inner:/^$/,
 /* ключи дверей — как у Master; сработают, когда появятся сами двери.
    Для передних дверей добавить mm, hx, hz по реальным петлям. Здесь mm — масштаб модели (1 единица = 6225 мм), а НЕ length:
    у Master эти числа совпадают, у Trafic нет. */
 doors:{
  dver_kabiny_lev:{type:"cab",side:-1,ang:68},dver_kabiny_prav:{type:"cab",side:1,ang:68},
  dver_sdvizhnaya_prav:{type:"slide",side:1},
  dver_zad_lev:{type:"rear",side:-1,ang:105},dver_zad_prav:{type:"rear",side:1,ang:105},kapot:{type:"hood",ang:52}},
 names:{},hints:{}
};
document.write('<script src="cars/trafic/chassis.js?v=d13c8671"><\/script><script src="cars/trafic/systems.js?v=d13c8671"><\/script>');
