/* Renault Trafic III X82 L2H1 (2018), фургон: настройки машины для общего гаража. Модель в работе. */
window.QCAR={id:"trafic",menu:"cars/trafic/menu.json?v=1",
 name:"Renault Trafic III",short:"Renault Trafic",years:"2018",config:"L2H1 · фургон",title:"Разлёт Trafic",h1:"Trafic: разлёт на детали",
 sub:"Кузов. Крутите пальцем, нажмите на деталь.",
 root:"QTime_Trafic",length:6225, /* масштаб модели: 1 единица = 6225 мм, как у Master (длина самой машины 5399 мм) */
 models:{lite:"cars/trafic/full.glb",full:"cars/trafic/full.glb",v:"1"},
 parts:"cars/trafic/parts.json?v=1",catalog:"cars/trafic/catalog.json?v=1",
 order:{head:"Renault Trafic III X82 (2018), L2H1, фургон",share:"Запчасти Trafic"},
 unitX:{},alias:{},shop:"Renault Trafic",shopName:"Renault Trafic X82",vehicle:"Trafic",
 bodyX:/^$/,inner:/^$/,
 /* ключи дверей — как у Master; сработают, когда появятся сами двери */
 doors:{
  dver_kabiny_lev:{type:"cab",side:-1,ang:68},dver_kabiny_prav:{type:"cab",side:1,ang:68},
  dver_sdvizhnaya_prav:{type:"slide",side:1},
  dver_zad_lev:{type:"rear",side:-1,ang:105},dver_zad_prav:{type:"rear",side:1,ang:105},kapot:{type:"hood",ang:52}},
 names:{},hints:{}
};
document.write('<script src="cars/trafic/chassis.js?v=1"><\/script><script src="cars/trafic/systems.js?v=1"><\/script>');
