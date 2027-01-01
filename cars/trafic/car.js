/* Renault Trafic III X82 L2H1 (2018), фургон: настройки машины для общего гаража. Готовы кузов, навесное, салон, ходовая и двигатель; коробка — в работе. */
window.QCAR={id:"trafic",menu:"cars/trafic/menu.json?v=22651af5",
 name:"Renault Trafic III",short:"Renault Trafic",years:"2018",config:"L2H1 · 1.6 dCi",title:"Разлёт Trafic",h1:"Trafic: разлёт на детали",
 sub:"Кузов, двери, капот, стёкла, оптика, бамперы, подвеска, тормоза, рулевое, приводы, двигатель, сиденья и панель. Крутите пальцем, нажмите на деталь.",
 root:"QTime_Trafic",
 /* длина модели с бамперами, мм (масштаб) */
 length:5399,
 phoneLite:true, /* телефону — lite.glb (loader.js) */
 models:{lite:"cars/trafic/lite.glb",full:"cars/trafic/full.glb",v:"f6d74f6c"},
 parts:"cars/trafic/parts.json?v=22651af5",catalog:"cars/trafic/catalog.json?v=22651af5",
 order:{head:"Renault Trafic III X82 (2018), 1.6 dCi 125 (92 кВт, 1598 см³), L2H1, фургон",share:"Запчасти Trafic"},
 unitX:{},alias:{},shop:"Renault Trafic",shopName:"Renault Trafic 2018 1.6 dCi",vehicle:"Trafic",
 /* поднимается вместе с кузовом: всё, что на нём закреплено; на земле остаются колёса, подвеска, тормоза колёс, приводы, рулевая рейка и двигатель с насосом ГУР */
 bodyX:/^(lobovoe|zhabo|rama_trapecii|zamok_kapota|oboyma_fonarya|ptf_|nakladka_zad|panel_otsek|osnovanie_|rul_obod|torpedo_osnova|peregorodka|int_|belt_|cabfloor_|ped_|x82_load_|brk_)/,
 /* закрыто корпусами целиком: в собранном виде не рисуется, видно в рентгене, в разборе и при выборе */
 nor16:true,
 inner:/^(eb_(piston|pin\d|snap|ring\d|con\d|cap\d|bronze|rodbolt|shell|crank|main_|jet|banjo|pump|vane|suction|strainer|mesh|baf)|eh_(valve|seat|guide|seal_|spring|ret_|key|hydro|rocker|spindle|roller|bbolt|bcap|cam_|plug_|gear|bolt_|mem)|eg_(?!front|casebolt|rtv|seal)|et_[lh]p_(axle|bush|ring|seal|rotor|impeller|screw)|[lh]p_(hot|cold)_|ef_(detail_|dieselplunger|dieselshaft|vacuumrotor|vacuumshaft|butter)|et_egr_(core|disk|shaft|bypass_gate|bypass_dia)|et_duct_act\d(mem|spring)|ea_alt_(shaft|coil|brg|rect|field|diode|slip|brush)|ea_altb|ea_ac_(rot|cylinder|piston)|ea_starter_(coil|rotor|bendix|spool|comm|brush|hldr)|ea_st_|ea_oil_(element|cage|plate|gasket)|ea_(impeller|wpaxis|wpseal)|pf_fly_(friction|bearing|lock|spring|glide|stop|center)|br_(rolling_|ring2_)|sharik_podv|separator_podv|brk_(abs_solenoid|abs_bore|gtz_spring|vut_return|liquid)|x82_(strut_ball|piston_)|cv_(ball|cage|star|circlip|roller|race|tripod)|br_(shariki|separator|porshen|manzheta)|steer_(piston|bush)|susp_(porshen|oporn_shariki)|rs_amort_(cilindr|por_|napr)|brk_(dia|boost_valve|piston|seal))/,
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
 /* коленвал R9M: ход 79,5 мм, шатун 127,2 мм, ось коленвала (мм); крутится вместе с маховиком и шкивом */
 crank:{re:/^(eb_(crank|piston\d|pin\d|snap[pm]\d|ring\d_\d|con\d|cap\d|bronze\d|rodbolt[pm]\d|shell[pm]\d)|pf_fly.*|eg_spacer|ea_(hub|damper|crankwheel|crankwasher|crankbolt))$/,
  min:103,mm:6225,axis:[1990,490],rod:127.2,speed:0.12,
  thr:function(k){return !/^eb_(?!crank)/.test(k)?0:/[14]$/.test(k)?39.75:-39.75},swing:function(k){return /^eb_(con|cap|bronze|rodbolt|shell)/.test(k)}},
 names:{},hints:{}
};
document.write('<script src="cars/trafic/chassis.js?v=22651af5"><\/script><script src="cars/trafic/systems.js?v=22651af5"><\/script>');
