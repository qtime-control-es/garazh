/* Renault Trafic III X82 L2H1 (2018), фургон: настройки машины для общего гаража. Готовы кузов, навесное, салон, ходовая, двигатель, коробка передач, охлаждение, выпуск, топливная система, климат, электрика, впуск, омыватель, защита двигателя и запаска. */
window.QCAR={id:"trafic",menu:"cars/trafic/menu.json?v=ae717977",
 name:"Renault Trafic III",short:"Renault Trafic",years:"2018",config:"L2H1 · 1.6 dCi",title:"Разлёт Trafic",h1:"Trafic: разлёт на детали",
 sub:"Кузов, двери, капот, стёкла, оптика, бамперы, подвеска, тормоза, рулевое, приводы, двигатель, коробка передач, охлаждение, выхлоп, топливный бак, печка и кондиционер, аккумулятор и проводка, воздушный фильтр, запаска, сиденья и панель. Крутите пальцем, нажмите на деталь.",
 root:"QTime_Trafic",
 /* длина модели с бамперами, мм (масштаб) */
 length:5399,
 phoneLite:true, /* телефону — lite.glb (loader.js) */
 models:{lite:"cars/trafic/lite.glb",full:"cars/trafic/full.glb",v:"17b5d2c9"},
 parts:"cars/trafic/parts.json?v=ae717977",catalog:"cars/trafic/catalog.json?v=ae717977",
 order:{head:"Renault Trafic III X82 (2018), 1.6 dCi 125 (92 кВт, 1598 см³), L2H1, фургон",share:"Запчасти Trafic"},
 unitX:{},alias:{},shop:"Renault Trafic",shopName:"Renault Trafic 2018 1.6 dCi",vehicle:"Trafic",
 /* поднимается вместе с кузовом: всё, что на нём закреплено; на земле остаются колёса, подвеска, тормоза колёс, приводы, рулевая рейка, двигатель с насосом ГУР и коробка; от тросов и трубки сцепления — часть в салоне и щите; радиаторы с вентиляторами и бачок висят на кузове; выхлоп остаётся с двигателем, его кронштейны и экраны — на днище; баки остаются внизу, как у Master, верх горловин — на кузове; блок климата и трубки кондиционера на кузове, шланги двигателя внизу; аккумулятор, блоки и проводка кузова на кузове, жгут двигателя, разъёмы баков, выпуска и датчиков колёс внизу; корпус воздушного фильтра, бачок омывателя, запаска и антенна на кузове, защита двигателя и патрубок к турбине внизу */
 bodyX:/^(lobovoe|zhabo|rama_trapecii|zamok_kapota|oboyma_fonarya|ptf_|nakladka_zad|panel_otsek|osnovanie_|rul_obod|torpedo_osnova|peregorodka|int_|belt_|cabfloor_|ped_|x82_load_|brk_|pt_(base|bushing|cabinner|ferrule[01]$|incab|grommet|clconn|cllock)|ep_(trayb|cover450|base410|pref1|coat370)$|efx_(upc|net(400|500|490|480)$)|ed_|er_wire_(main|Lup|Rup|topfeed)$|afi_(base_1|filter_11|lid_4|duct_60)$|wash_p1$|spr_(tire|rack_10)$|(kit14_cradle|ant14_base)$|hvb_|hvc_|ar_(con|dis|liq|suc|sensor|low|high|spacer|hp|txv|foam)_|fl_(neck_elbow|eye_)|ab_(mouth|lip_out|collar|gasket|insert|cap|ring_seal|retainer)$|exf_(heat_|support_(bracket|stud|ring))|exr_h\d_(base|upper|bead$|bolt|washer)|hx_|vf_|hc_(tank|joint|liquid|nipple|bleed|neck|mark|ear|sleeve|plate|bolt|standoff|cradle|cap))/,
 /* закрыто корпусами целиком: в собранном виде не рисуется, видно в рентгене, в разборе и при выборе */
 nor16:true,
 inner:/^(eb_(piston|pin\d|snap|ring\d|con\d|cap\d|bronze|rodbolt|shell|crank|main_|jet|banjo|pump|vane|suction|strainer|mesh|baf)|eh_(valve|seat|guide|seal_|spring|ret_|key|hydro|rocker|spindle|roller|bbolt|bcap|cam_|plug_|gear|bolt_|mem)|eg_(?!front|casebolt|rtv|seal)|et_[lh]p_(axle|bush|ring|seal|rotor|impeller|screw)|[lh]p_(hot|cold)_|ef_(detail_|dieselplunger|dieselshaft|vacuumrotor|vacuumshaft|butter)|et_egr_(core|disk|shaft|bypass_gate|bypass_dia)|et_duct_act\d(mem|spring)|ea_alt_(shaft|coil|brg|rect|field|diode|slip|brush)|ea_altb|ea_ac_(rot|cylinder|piston)|ea_starter_(coil|rotor|bendix|spool|comm|brush|hldr)|ea_st_|ea_oil_(element|cage|plate|gasket)|ea_(impeller|wpaxis|wpseal)|pf_(fly|cl|csc)_|vf_[lr]_(comm|brush|holder|spring|winding|mag|anchor|shaft|bearing|sleeve|lead)|hc_therm(seat|seal|main|bulb|pin|spring|bypass$|cage|stop|stem|bridge)|hc_cap(seal|cass|ring|relief|spring|stem|counter|washer)|hvb_(cage|clip|circlip|weight|shaft|core|iron|winding|hub|bar|mag|plate|bush|washer|brush|guide|reed|spring|shunt|isolator|stator|silencer|support\d|baffle|reg_(pcb|chip|contact)|flap_(\d_(blade|seal|shaft)|core|mag|motor_axis|contact))|hvc_(filter_(paper|frame|seal)|ev\d|hc\d|flap|strip|ntc|riser_gasket|sump)|ar_(sensor_(membrane|diaphragm|cell|pcb|pin|o_ring)|(low|high)_(washer|o_ring|disc|pin|spring|slotted|seal|upper_seal))|ep_(grid|sep|strap|cable|ibs([3-9]|[12]\d|3[0-5]|4[2-5])$)|efx_(link|board|bank|driver|upc(9|1[5-9]|2[0-9]|3[01]|[89]\d|1[0-4]\d|2[2-7]\d|218|282|297|312)$)|ed_(wh_column_r_to_column_r$|band_066$|band_067$|band_068$|band_069$|band_070$|fuse_(pcb|bus)|bcm_(board|ic|cap|micro|smd))|er_(pump_(insert|terminal|core|seal)|s_\w+_(pin|gasket)|urea_(terminal|seal)|abs[LR]_(pin|seal))|afi_(filter_|flow_(12[1-6]|13[0-2]|13[7-9]|14[01])$)|wash_p(10[2-9]|11[01689]|117|121|13[1-9]|14\d|15[0-3]|16[1-8]|21[2-6])$|horn14_(core|winding|plunger)$|srs14_(ecu_(pcb|post|ic|term|store|lidcap|p\d)|sensor\d_blade)|dt_(mod_|gauge_|wire_|web_|flap|vent_|terminal)|df_(folds|end_|sleeve$|tube$|neck_|inner_gasket|lid_insert|heater_(casing|pcm|contact|pin|seal|lock)|ntc_|temp_(pin|lock)|plunger|drain_seal|water_probe|wif_(pin|lock))|ab_(weir|can$|motor_|winding_|pump_(shell|hub|disk|vane)|inlet_plate|filter_|level_|temp_|heat_(datum|foot|ring|contact)|contact_|delivery|insert$|vent_(ball|ring|membrane|seal))|ex[ch]_\w+_(core|brick|mantle|wrap|ceramic|tip|pin_\d|board|chip\d|contact\d|plug_seal|ins)$|exh_(flex_inside|doc_gasket)|exc_(swirl_|nox\d_(gasket|stem_)|dose_(stem|coil|valve|isolator)|dp_(contact|joint))|exr_(baffle|bush|liner|voice)|hx_ac_(insert|sieve|screen)|pg_|pd_|pc_(iseal|shim|loc)|ps_(fork|pad|shaft|bush|lug|det|spr|finger)|br_(rolling_|ring2_)|sharik_podv|separator_podv|brk_(abs_solenoid|abs_bore|gtz_spring|vut_return|liquid)|x82_(strut_ball|piston_)|cv_(ball|cage|star|circlip|roller|race|tripod)|br_(shariki|separator|porshen|manzheta)|steer_(piston|bush)|susp_(porshen|oporn_shariki)|rs_amort_(cilindr|por_|napr)|brk_(dia|boost_valve|piston|seal))/,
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
 /* коробка PF6: оси валов (мм) и числа зубьев — из файла коробки; приводы стоят на оси дифференциала и крутятся с ним */
 drive:(function(){
var W={1:-11/46,2:-19/40,3:-31/40,4:-45/40,5:-45/31,6:-51/28,R:19/40*27/47,N:0},G=['1','2','3','4','5','6','R','N'],z=[0,0,1],
 AX={input:[[1990,490,0],z],A:[[1870.15258199,483.95050442,0],z],B:[[1937.01090726,382.33312464,0],z],diff:[[1766.5,342.95,0],z]};
function entry(k){var m;
 if(/^(pf_fly_|pf_cl_|pf_csc_race_inner$|pg_(input|dist1[3-9]$|bearing0\d_cone$))/.test(k))return ['input','input'];
 if(/^pf_csc_ball/.test(k))return ['input','release'];
 if(m=k.match(/^pg_bearing(\d)\d_(cone|roll|cage)/))return m[1]==='0'?['input','cageIn']:[m[1]==='1'?'A':'B',m[2]==='cone'?'output':'cageOut'];
 if(k==='pg_revdriver')return ['A','2'];
 if(m=k.match(/^pg_(wheel|needlecage|needle)(\d)/))return [/[340]/.test(m[2])?'B':'A',(m[1]==='wheel'?'':'needle')+(m[2]==='0'?'R':m[2])];
 if(m=k.match(/^pg_liner(\d)$/))return [/[340]/.test(m[1])?'B':'A','output'];
 if(/^(pg_(sec1|sync(12|56)_.*|dist[0-6])|pd_pinion_0)$/.test(k))return ['A','output'];
 if(/^(pg_(sec2|sync(34|R)_.*|dist([789]|1[0-2]))|pd_pinion_1)$/.test(k))return ['B','output'];
 if(/^pd_[lr]_(roll|cage)/.test(k))return ['diff','cageDiff'];if(/^pd_[lr]_(outer|seal|spring)$/.test(k))return;
 if(/^pd_/.test(k)||/^cv_(?!carrier|fastener|bearing)/.test(k))return ['diff','drive']}
return {W:W,G:G,AX:AX,entry:entry,mm:6225,min:500,show:"pg_input",focusSkip:/^cv_/,
 speeds:function(gear){var o=W[gear],d=gear==='N'?0:-o*16/67,r={input:1,release:.45,cageIn:.41,output:o,cageOut:o*.41,drive:d,cageDiff:d*.41};
  G.slice(0,7).forEach(function(i){r[i]=W[i];r['needle'+i]=(o+W[i])/2});return r}}})(),
 names:{},hints:{}
};
document.write('<script src="cars/trafic/chassis.js?v=ae717977"><\/script><script src="cars/trafic/systems.js?v=ae717977"><\/script>');
