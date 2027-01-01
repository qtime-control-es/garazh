/* Renault Trafic III X82 L2H1 (2018), фургон: настройки машины для общего гаража. Готовы кузов, навесное, салон и ходовая; двигатель и коробка — в работе. */
window.QCAR={id:"trafic",menu:"cars/trafic/menu.json?v=5c4fe420",
 name:"Renault Trafic III",short:"Renault Trafic",years:"2018",config:"L2H1 · 1.6 dCi",title:"Разлёт Trafic",h1:"Trafic: разлёт на детали",
 sub:"Кузов, двери, капот, стёкла, оптика, бамперы, подвеска, тормоза, рулевое, приводы, сиденья и панель. Крутите пальцем, нажмите на деталь.",
 root:"QTime_Trafic",
 /* длина модели с бамперами, мм (масштаб) */
 length:5399,
 phoneLite:true, /* телефону — lite.glb (loader.js) */
 models:{lite:"cars/trafic/lite.glb",full:"cars/trafic/full.glb",v:"0304d3a3"},
 parts:"cars/trafic/parts.json?v=5c4fe420",catalog:"cars/trafic/catalog.json?v=5c4fe420",
 order:{head:"Renault Trafic III X82 (2018), 1.6 dCi 125 (92 кВт, 1598 см³), L2H1, фургон",share:"Запчасти Trafic"},
 unitX:{},alias:{},shop:"Renault Trafic",shopName:"Renault Trafic 2018 1.6 dCi",vehicle:"Trafic",
 /* поднимается вместе с кузовом: всё, что на нём закреплено; на земле остаются колёса, подвеска, тормоза колёс, приводы и рулевая рейка. Насос ГУР — с кузовом, пока нет двигателя */
 bodyX:/^(lobovoe|zhabo|rama_trapecii|zamok_kapota|oboyma_fonarya|ptf_|nakladka_zad|panel_otsek|osnovanie_|rul_obod|torpedo_osnova|peregorodka|int_|belt_|cabfloor_|ped_|x82_load_|brk_|steer_pump)/,
 /* закрыто корпусами целиком: в собранном виде не рисуется, видно в рентгене, в разборе и при выборе */
 nor16:true,
 inner:/^(br_(rolling_|ring2_)|sharik_podv|separator_podv|brk_(abs_solenoid|abs_bore|gtz_spring|vut_return|liquid)|x82_(strut_ball|piston_)|cv_(ball|cage|star|circlip|roller|race|tripod)|br_(shariki|separator|porshen|manzheta)|steer_(piston|bush)|susp_(porshen|oporn_shariki)|rs_amort_(cilindr|por_|napr)|brk_(dia|boost_valve|piston|seal))/,
 /* двери: оси петель, отвод и ход — мм в координатах модели (1 единица = 6225 мм), из комплекта навесного; траектория — для осмотра */
 doors:{
  dver_kabiny_lev:{type:"cab",side:-1,ang:55,mm:6225,pin:[1520,0,-962],gap:[-7,0,-8]},
  dver_kabiny_prav:{type:"cab",side:1,ang:55,mm:6225,pin:[1520,0,962],gap:[-7,0,8]},
  dver_sdvizhnaya_prav:{type:"slide",side:1,mm:6225,move:[-1175,0,165]},
  dver_zad_lev:{type:"rear",side:-1,ang:94,mm:6225,pin:[-2602,0,-803],gap:[-23,1,9]},
  dver_zad_prav:{type:"rear",side:1,ang:94,mm:6225,pin:[-2602,0,803],gap:[-23,1,-9]},
  kapot:{type:"hood",ang:52,mm:6225,pin:[1955,1292,0],gap:[16,12,0],struts:["lev","prav"].map(function(s){var z=s==="lev"?-690:690;
   return {body:["gas_cylinder_"+s,"gas_sleeve_"+s],rod:["gas_rod_"+s],a:[2010,1219,z],b:[1866,1053,z]}})},
  luchok_baka:{type:"cab",side:-1,ang:81,mm:6225,pin:[436,563,-963],gap:[-1,0,-5],noun:"лючок"}},
 names:{},hints:{}
};
document.write('<script src="cars/trafic/chassis.js?v=5c4fe420"><\/script><script src="cars/trafic/systems.js?v=5c4fe420"><\/script>');
