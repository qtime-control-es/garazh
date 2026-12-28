// Planificador de carga (QTime). Todo en el navegador: no se envía ni se guarda nada en servidores.
import {VEHICLES,DEFAULT_VEHICLE} from './vehicles.js?v=5';
const $=id=>document.getElementById(id);

// ===== Furgoneta: todo sale de vehicles.js =====
let V,HOLD,ARCH,DOOR_REAR,DOOR_SIDE,PAYLOAD,EMPTY_F,EMPTY_R,MAX_F,MAX_R,X0,XF,XR,WB,STATIC;
function useVehicle(id){V=VEHICLES[id]||VEHICLES[DEFAULT_VEHICLE];HOLD=V.hold;ARCH=V.arch;DOOR_REAR=V.doorRear;DOOR_SIDE=V.doorSide;PAYLOAD=V.payload;
 ({emptyF:EMPTY_F,emptyR:EMPTY_R,maxF:MAX_F,maxR:MAX_R}=V.axle);({x0:X0,xf:XF,xr:XR}=V.scene);WB=XF-XR;
 const aw=(HOLD.W-HOLD.arches)/2;STATIC=ARCH?[{u:ARCH.u0,v:0,w:0,du:ARCH.u1-ARCH.u0,dv:aw,dw:ARCH.h},{u:ARCH.u0,v:HOLD.W-aw,w:0,du:ARCH.u1-ARCH.u0,dv:aw,dw:ARCH.h}]:[]}
useVehicle(DEFAULT_VEHICLE);
const short=v=>v.name.replace(/^Renault /,'').split(' ')[0];

// ===== Textos (sin palabras técnicas) =====
const T={
es:{loading:'Cargando 3D…',step1:'Elige las cosas',step2:'Mira si cabe',step3:'Reserva',hint1:'Toca una cosa: se carga sola en la furgoneta',
volume:'Espacio ocupado',weight:'Peso',catalog:'Elige las cosas',own:'Otra cosa',ownTitle:'Otra cosa',ownName:'Nombre',add:'Cargar',
undo:'Deshacer',more:'Más',close:'Cerrar',change:'Cambiar',prev:'Atrás',next:'Siguiente',
book:'Todo cabe → Reservar {v}',bookN:'Reservar {v} · {n} viajes',bookOff:'Reservar {v}',bookWhy0:'Primero elige las cosas',bookWhy:'Antes, que todo quepa',
rotY:'Girar',lay:'Tumbar',stand:'De pie',rotX:'De lado',rotZ:'Inclinar',auto:'Mejor sitio',toCab:'Hacia la cabina',toDoor:'Hacia las puertas',left:'Izquierda',right:'Derecha',onTop:'Encima',entry:'Cómo meterlo',del:'Quitar',
sizes:'Medidas',len:'Largo',wid:'Ancho',hei:'Alto',kg:'Peso',
glass:'Techo de cristal',howLoad:'Cómo cargar',doorsOpen:'Abrir puertas',doorsClose:'Cerrar puertas',voice:'Hablar',voiceOn:'Te escucho…',soundOn:'Sonido: sí',soundOff:'Sonido: no',share:'Guardar / Compartir',
trips:'Viajes',trip:'Viaje {n}',mine:'En la furgoneta',details:'Peso delante y detrás',front:'Delante',rear:'Detrás',vehicle:'Furgoneta',language:'Idioma',clear:'Vaciar todo',clearQ:'¿Vaciar todo?',clearYes:'Sí, vaciar',no:'No',
stEmpty:'Aún no hay nada',stOk:'Todo cabe',stTrips:'Hacen falta {n} viajes con la {v}',stNo:'{n} no cabe',stKg:'Demasiado peso',stDoor:'{n} no pasa por la puerta',
fill:'{n} cosas · {p} % lleno',loaded:'{n}: cargado',loadedT:'{n}: va en el viaje {t}',nothing:'Nada que deshacer',
err3d:'No se pudo cargar el 3D. Puedes seguir eligiendo cosas: los cálculos funcionan.',retry:'Reintentar',noGL:'Este navegador no muestra 3D. Puedes seguir eligiendo cosas: los cálculos funcionan.',slow:'Internet va lento, seguimos cargando…',
noFit:'{n} no cabe en la furgoneta. Gíralo, cambia las medidas o quita algo.',overKg:'Demasiado peso: {k} de {p} kg.',overAx:'Demasiado peso {a}. Pon lo pesado más al centro.',axF:'delante',axR:'detrás',
tryOther:'No cabe en la {a} → coge la {b}.',
eStraight:'{n} entra recto por {d}.',eTurned:'{n} solo pasa girado por {d}.',eTilted:'{n} solo pasa inclinado por {d}.',eNever:'{n} no pasa por ninguna puerta.',dRear:'las puertas traseras',dSide:'la puerta lateral',
tipEmpty:'Toca una cosa de la lista.',tipHeavy:'Lo pesado, abajo y contra la pared de la cabina.',tipFridge:'Nevera: solo de pie.',tipSofa:'Sofá: a lo largo del lateral.',tipStrap:'Átalo con correa aquí: anillas marcadas en el suelo.',tipWasher:'Lavadora: de pie, contra la pared de la cabina.',tipMattress:'Colchón: de canto, junto al lateral.',
fridgeOnly:'La nevera va solo de pie.',cantRot:'Así no cabe aquí.',blocked:'No se puede mover más.',moved:'Hecho.',
stepT:'Paso {i} de {n}: {x}',stepLast:'Listo. Átalo todo con correas.',pCab:'contra la cabina',pDoor:'junto a las puertas',pMid:'en el centro',pL:'a la izquierda',pR:'a la derecha',pC:'en medio',pTop:'encima',oStand:'de pie',oLay:'tumbado',noSteps:'Primero carga algo.',
voiceNo:'Aquí no funciona la voz. Usa los botones.',voiceDenied:'No hay permiso para el micrófono. Usa los botones.',voiceWhat:'No te entendí. Prueba: «carga el sofá», «gira», «a la cabina», «quita».',
copied:'Enlace copiado. El plan va dentro del enlace.',strap:'Atar con correa',strapOn:'Atado con correa',drive:'¡Vamos!',shot:'Foto',shotShare:'Compartir',shotSave:'Guardar',shotHint:'En iPhone: mantén pulsada la foto para guardarla.',ar:'La Master en tu calle',arHint:'Apunta el móvil a un suelo plano. Hace falta luz de día.',arGo:'Abrir cámara',reset:'Dejar como estaba',ready:'¡Todo listo! ¿Reservamos la {v}?',bookShort:'Reservar',stay:'Quedarme',count:'Vamos a las fechas en {n} s…',dMoved:'{n} cosas se han movido: átalas con correa.',dMoved1:'{x} se ha movido: átalo con correa.',dOk:'Nada se ha movido.',shareHint:'Copia este enlace. El plan va dentro del enlace.',restored:'Plan abierto desde el enlace.'},
en:{loading:'Loading 3D…',step1:'Pick your things',step2:'See if it fits',step3:'Book',hint1:'Tap a thing: it loads into the van by itself',
volume:'Space used',weight:'Weight',catalog:'Pick your things',own:'Something else',ownTitle:'Something else',ownName:'Name',add:'Load',
undo:'Undo',more:'More',close:'Close',change:'Change',prev:'Back',next:'Next',
book:'All fits → Book the {v}',bookN:'Book the {v} · {n} trips',bookOff:'Book the {v}',bookWhy0:'Pick your things first',bookWhy:'First make everything fit',
rotY:'Turn',lay:'Lay down',stand:'Stand up',rotX:'On its side',rotZ:'Tilt',auto:'Best spot',toCab:'Towards the cab',toDoor:'Towards the doors',left:'Left',right:'Right',onTop:'On top',entry:'How to get it in',del:'Remove',
sizes:'Size',len:'Length',wid:'Width',hei:'Height',kg:'Weight',
glass:'Glass roof',howLoad:'How to load',doorsOpen:'Open doors',doorsClose:'Close doors',voice:'Speak',voiceOn:'Listening…',soundOn:'Sound: on',soundOff:'Sound: off',share:'Save / Share',
trips:'Trips',trip:'Trip {n}',mine:'In the van',details:'Weight front and back',front:'Front',rear:'Back',vehicle:'Van',language:'Language',clear:'Clear all',clearQ:'Clear everything?',clearYes:'Yes, clear',no:'No',
stEmpty:'Nothing loaded yet',stOk:'Everything fits',stTrips:'You need {n} trips with the {v}',stNo:'{n} does not fit',stKg:'Too heavy',stDoor:'{n} does not go through the door',
fill:'{n} things · {p} % full',loaded:'{n}: loaded',loadedT:'{n}: goes in trip {t}',nothing:'Nothing to undo',
err3d:'3D could not load. You can still pick things: the maths works.',retry:'Try again',noGL:'This browser cannot show 3D. You can still pick things: the maths works.',slow:'Slow internet, still loading…',
noFit:'{n} does not fit in the van. Turn it, change the size or remove something.',overKg:'Too heavy: {k} of {p} kg.',overAx:'Too much weight at the {a}. Put heavy things nearer the middle.',axF:'front',axR:'back',
tryOther:'Does not fit the {a} → take the {b}.',
eStraight:'{n} goes in straight through {d}.',eTurned:'{n} only goes in turned, through {d}.',eTilted:'{n} only goes in tilted, through {d}.',eNever:'{n} does not go through any door.',dRear:'the back doors',dSide:'the side door',
tipEmpty:'Tap a thing in the list.',tipHeavy:'Heavy things low and against the cab wall.',tipFridge:'Fridge: upright only.',tipSofa:'Sofa: along the side.',tipStrap:'Strap it here: rings marked on the floor.',tipWasher:'Washing machine: upright, against the cab wall.',tipMattress:'Mattress: on its edge along the side.',
fridgeOnly:'The fridge travels upright only.',cantRot:'Like that it does not fit here.',blocked:'It cannot move further.',moved:'Done.',
stepT:'Step {i} of {n}: {x}',stepLast:'Done. Strap everything down.',pCab:'against the cab',pDoor:'by the doors',pMid:'in the middle',pL:'on the left',pR:'on the right',pC:'in the centre',pTop:'on top',oStand:'standing',oLay:'lying',noSteps:'Load something first.',
voiceNo:'Voice does not work here. Use the buttons.',voiceDenied:'No microphone permission. Use the buttons.',voiceWhat:'Did not get that. Try: “load the sofa”, “turn”, “to the cab”, “remove”.',
copied:'Link copied. The plan is inside the link.',strap:'Strap it',strapOn:'Strapped',drive:'Let’s go!',shot:'Photo',shotShare:'Share',shotSave:'Save',shotHint:'On iPhone: press and hold the photo to save it.',ar:'The Master in your street',arHint:'Point the phone at flat ground. Daylight helps.',arGo:'Open camera',reset:'Put it back',ready:'All set! Shall we book the {v}?',bookShort:'Book',stay:'Stay here',count:'Going to the dates in {n} s…',dMoved:'{n} things moved: strap them.',dMoved1:'{x} moved: strap it.',dOk:'Nothing moved.',shareHint:'Copy this link. The plan is inside the link.',restored:'Plan opened from the link.'},
ru:{loading:'Загрузка 3D…',step1:'Выберите вещи',step2:'Смотрите, влезает ли',step3:'Забронировать',hint1:'Нажмите на вещь — она сама загрузится в машину',
volume:'Занято места',weight:'Вес',catalog:'Выберите вещи',own:'Своя вещь',ownTitle:'Своя вещь',ownName:'Название',add:'Загрузить',
undo:'Отменить',more:'Ещё',close:'Закрыть',change:'Изменить',prev:'Назад',next:'Далее',
book:'Всё влезает → Забронировать {v}',bookN:'Забронировать {v} · {n} рейса',bookOff:'Забронировать {v}',bookWhy0:'Сначала выберите вещи',bookWhy:'Сначала нужно, чтобы всё влезло',
rotY:'Повернуть',lay:'Положить',stand:'Поставить',rotX:'На бок',rotZ:'Наклонить',auto:'Лучшее место',toCab:'К кабине',toDoor:'К дверям',left:'Влево',right:'Вправо',onTop:'Наверх',entry:'Как занести',del:'Убрать',
sizes:'Размеры',len:'Длина',wid:'Ширина',hei:'Высота',kg:'Вес',
glass:'Стекло',howLoad:'Как грузить',doorsOpen:'Открыть двери',doorsClose:'Закрыть двери',voice:'Голос',voiceOn:'Слушаю…',soundOn:'Звук: вкл',soundOff:'Звук: выкл',share:'Сохранить / Поделиться',
trips:'Рейсы',trip:'Рейс {n}',mine:'В машине',details:'Вес спереди и сзади',front:'Спереди',rear:'Сзади',vehicle:'Машина',language:'Язык',clear:'Очистить всё',clearQ:'Очистить всё?',clearYes:'Да, очистить',no:'Нет',
stEmpty:'Пока ничего нет',stOk:'Всё влезает',stTrips:'Нужно {n} рейса на {v}',stNo:'{n} не влезает',stKg:'Перегруз',stDoor:'{n} не проходит в дверь',
fill:'{n} вещ. · занято {p} %',loaded:'{n}: загружено',loadedT:'{n}: едет {t}-м рейсом',nothing:'Нечего отменять',
err3d:'3D не загрузилось. Вещи выбирать можно — расчёт работает.',retry:'Повторить',noGL:'Этот браузер не показывает 3D. Вещи выбирать можно — расчёт работает.',slow:'Медленный интернет, загружаем…',
noFit:'{n} не влезает. Поверните, измените размер или уберите что-то.',overKg:'Перегруз: {k} из {p} кг.',overAx:'Слишком тяжело {a}. Переложите тяжёлое ближе к середине.',axF:'спереди',axR:'сзади',
tryOther:'Не влезает в {a} → возьмите {b}.',
eStraight:'{n} проходит прямо через {d}.',eTurned:'{n} пройдёт только повёрнутым через {d}.',eTilted:'{n} пройдёт только наклонённым через {d}.',eNever:'{n} не пройдёт ни в одну дверь.',dRear:'задние двери',dSide:'сдвижную дверь',
tipEmpty:'Нажмите на вещь в списке.',tipHeavy:'Тяжёлое — вниз и к перегородке.',tipFridge:'Холодильник — только стоя.',tipSofa:'Диван — вдоль борта.',tipStrap:'Закрепи ремнём здесь: кольца на полу отмечены.',tipWasher:'Стиралка — стоя, к перегородке.',tipMattress:'Матрас — на ребро вдоль борта.',
fridgeOnly:'Холодильник — только стоя.',cantRot:'Так здесь не влезает.',blocked:'Дальше не сдвинуть.',moved:'Готово.',
stepT:'Шаг {i} из {n}: {x}',stepLast:'Готово. Закрепите всё ремнями.',pCab:'к перегородке',pDoor:'у дверей',pMid:'в середину',pL:'слева',pR:'справа',pC:'по центру',pTop:'сверху',oStand:'стоя',oLay:'лёжа',noSteps:'Сначала загрузите вещи.',
voiceNo:'Голос здесь не работает. Пользуйтесь кнопками.',voiceDenied:'Нет доступа к микрофону. Пользуйтесь кнопками.',voiceWhat:'Не понял. Скажите: «загрузи диван», «поверни», «к кабине», «убери».',
copied:'Ссылка скопирована. План — внутри ссылки.',strap:'Закрепить ремнём',strapOn:'Закреплено ремнём',drive:'Поехали',shot:'Снимок',shotShare:'Поделиться',shotSave:'Сохранить',shotHint:'На iPhone: нажмите и держите фото, чтобы сохранить.',ar:'Master у вас во дворе',arHint:'Наведите телефон на ровную землю. Нужен дневной свет.',arGo:'Открыть камеру',reset:'Вернуть как было',ready:'Всё готово! Бронируем {v}?',bookShort:'Забронировать',stay:'Остаться',count:'Переход к датам через {n} с…',dMoved:'{n} вещи сдвинулись — закрепите их ремнями.',dMoved1:'{x} сдвинулся — закрепите ремнём.',dOk:'Ничего не сдвинулось.',shareHint:'Скопируйте ссылку. План — внутри ссылки.',restored:'План открыт по ссылке.'}};
// иконки — маленькие превью наших 3D-моделей (m/ic/*.webp)
const icon=d=>`<img class="ic" src="m/ic/${d.m||'box'}.webp" alt="" width="44" height="44" decoding="async">`;
const ITEMS=[
 {id:'sofa',i:'🛋️',m:'sofa',L:210,W:90,H:85,kg:60,n:{es:'Sofá',en:'Sofa',ru:'Диван'},v:['sof','couch','диван']},
 {id:'wardrobe',i:'🚪',m:'wardrobe',L:100,W:60,H:200,kg:70,n:{es:'Armario',en:'Wardrobe',ru:'Шкаф'},v:['armario','wardrobe','closet','шкаф']},
 {id:'bed',i:'🛏️',m:'bed',L:200,W:150,H:45,kg:45,n:{es:'Cama',en:'Bed',ru:'Кровать'},v:['cama','bed','кровать']},
 {id:'mattress',i:'🛌',m:'mattress',L:200,W:150,H:25,kg:25,n:{es:'Colchón',en:'Mattress',ru:'Матрас'},v:['colch','mattress','матрас']},
 {id:'fridge',i:'🧊',m:'fridge',L:60,W:65,H:185,kg:75,up:1,n:{es:'Nevera',en:'Fridge',ru:'Холодильник'},v:['nevera','frigor','fridge','refrigerator','холодильник']},
 {id:'washer',i:'🫧',m:'washer',L:60,W:60,H:85,kg:70,n:{es:'Lavadora',en:'Washing machine',ru:'Стиральная машина'},v:['lavadora','washer','washing','стирал']},
 {id:'table',i:'🍽️',m:'table',L:160,W:90,H:75,kg:35,n:{es:'Mesa',en:'Table',ru:'Стол'},v:['mesa','table','стол']},
 {id:'chair',i:'🪑',m:'chair',L:45,W:50,H:90,kg:6,n:{es:'Silla',en:'Chair',ru:'Стул'},v:['silla','chair','стул']},
 {id:'boxS',i:'📦',m:'box',L:40,W:30,H:30,kg:8,n:{es:'Caja S',en:'Box S',ru:'Коробка S'},v:['caja pequeña','small box','маленькую коробку','коробку s','caja s','box s']},
 {id:'boxM',i:'📦',m:'box',L:50,W:40,H:40,kg:15,n:{es:'Caja M',en:'Box M',ru:'Коробка M'},v:['caja','box','коробк']},
 {id:'boxL',i:'📦',m:'box',L:60,W:50,H:50,kg:20,n:{es:'Caja L',en:'Box L',ru:'Коробка L'},v:['caja grande','big box','large box','большую коробку','коробку l','caja l','box l']},
 {id:'bike',i:'🚲',m:'bike',L:175,W:60,H:105,kg:14,n:{es:'Bicicleta',en:'Bicycle',ru:'Велосипед'},v:['bici','bike','bicycle','велосипед','велик']},
 {id:'pallet',i:'🪵',m:'pallet',L:120,W:80,H:15,kg:25,n:{es:'Palé europeo',en:'Euro pallet',ru:'Европаллета'},v:['pal','pallet','паллет','поддон']}];
// язык: ?lang= (язык сайта q-time.es) → выбранный раньше → язык телефона; по умолчанию ES
let lang='es';try{const q=new URLSearchParams(location.search).get('lang');const nav=(navigator.languages||[navigator.language||'es']).map(x=>String(x).slice(0,2).toLowerCase()).find(x=>T[x]);
 lang=(q&&T[q.slice(0,2).toLowerCase()]&&q.slice(0,2).toLowerCase())||localStorage.getItem('qt_lang')||nav||'es'}catch(e){}if(!T[lang])lang='es';
const t=(k,o={})=>(T[lang][k]??T.es[k]??k).replace(/\{(\w)\}/g,(_,x)=>o[x]??'');

// ===== Motor (cm). u: desde la cabina hacia las puertas · v: desde la pared izquierda · w: altura =====
let items=[],selId=null,uid=1,curTrip=1;const MAXT=6,EPS=.01;
const PERMS=[[0,1,2],[2,1,0],[0,2,1],[1,2,0],[1,0,2],[2,0,1]];// [qué medida va a lo largo, en alto, a lo ancho] de [L,H,W]
const ov=(a0,a1,b0,b1)=>a0<b1-EPS&&b0<a1-EPS;
function dims(it,o=it.o){const b=[it.L,it.H,it.W];return {du:b[PERMS[o][0]],dw:b[PERMS[o][1]],dv:b[PERMS[o][2]]}}
const boxes=ex=>STATIC.concat(items.filter(i=>i.in&&i!==ex&&i.trip===ex.trip).map(i=>({u:i.u,v:i.v,w:i.w,...dims(i)})));
function rest(it,u,v,d){let w=0;for(const b of boxes(it))if(ov(u,u+d.du,b.u,b.u+b.du)&&ov(v,v+d.dv,b.v,b.v+b.dv))w=Math.max(w,b.w+b.dw);return w}
function free(u,v,w,d,it){if(u<-EPS||v<-EPS||w<-EPS||u+d.du>HOLD.L+EPS||v+d.dv>HOLD.W+EPS||w+d.dw>HOLD.H+EPS)return false;
 for(const b of boxes(it))if(ov(u,u+d.du,b.u,b.u+b.du)&&ov(v,v+d.dv,b.v,b.v+b.dv)&&ov(w,w+d.dw,b.w,b.w+b.dw))return false;return true}
const allowedO=it=>it.up?[0,1]:[0,1,2,3,4,5];
function findSpot(it,os,pref){const bs=boxes(it);let best=null;
 for(const o of os){const d=dims(it,o);if(d.du>HOLD.L||d.dv>HOLD.W||d.dw>HOLD.H)continue;
  const us=new Set([0,HOLD.L-d.du]),vs=new Set([0,HOLD.W-d.dv]);for(const b of bs){us.add(b.u+b.du);us.add(b.u-d.du);vs.add(b.v+b.dv);vs.add(b.v-d.dv)}
  for(const u of us)for(const v of vs){if(u<-EPS||v<-EPS||u+d.du>HOLD.L+EPS||v+d.dv>HOLD.W+EPS)continue;const w=rest(it,u,v,d);if(!free(u,v,w,d,it))continue;
   const sc=pref?pref(u,v,w,d,o):(w*1000+u*3+v+(o===it.o?0:.5));if(!best||sc<best.sc)best={sc,u,v,w,o}}}
 return best}
const tripKg=(tr,ex)=>items.filter(i=>i.in&&i!==ex&&i.trip===tr).reduce((s,i)=>s+(+i.kg||0),0);
const tripEmpty=(tr,ex)=>!items.some(i=>i.in&&i!==ex&&i.trip===tr);
// el mejor sitio libre: primero en el viaje 1, si no cabe — en el siguiente
function autoPlace(it,maxT=MAXT,minT=1){const os=allowedO(it);const order=[it.o,...os.filter(o=>o!==it.o)];
 for(let tr=minT;tr<=maxT;tr++){const empty=tripEmpty(tr,it);if(!empty&&tripKg(tr,it)+(+it.kg||0)>PAYLOAD)continue;
  const keep=it.trip;it.trip=tr;const b=findSpot(it,order);if(b){Object.assign(it,{u:b.u,v:b.v,w:b.w,o:b.o,in:true});return true}it.trip=keep;if(empty)break}
 it.in=false;it.trip=1;return false}
function settle(keepStrap){for(const it of items.filter(i=>i.in&&!(keepStrap&&i.strap)).sort((a,b)=>a.w-b.w))it.w=rest(it,it.u,it.v,dims(it))}
// tras quitar algo: lo de viajes posteriores intenta pasar a uno anterior
function compact(){for(const it of [...items].sort((a,b)=>(a.in?a.trip:99)-(b.in?b.trip:99))){if(it.in&&it.trip===1)continue;
  const keep={...it};const lim=it.in?it.trip-1:MAXT;if(!autoPlace(it,lim))Object.assign(it,keep)}settle()}
const nTrips=()=>Math.max(1,...items.filter(i=>i.in).map(i=>i.trip));
// puertas: medidas reales de vehicles.js
function passes(it,o,door){const d=dims(it,o);return door==='rear'?(d.dv<=DOOR_REAR.w&&d.dw<=DOOR_REAR.h):(d.du<=DOOR_SIDE.w&&d.dw<=DOOR_SIDE.h&&d.dv<=HOLD.W)}
function entry(it){for(const door of ['rear','side'])if(passes(it,it.o,door))return {door,o:it.o,how:'straight'};
 const cur=dims(it);for(const door of ['rear','side'])for(let o=0;o<6;o++)if(passes(it,o,door))return {door,o,how:dims(it,o).dw===cur.dw&&PERMS[o][1]===PERMS[it.o][1]?'turned':'tilted'};return null}
function entryText(it){const e=entry(it);if(!e)return t('eNever',{n:it.name});return t({straight:'eStraight',turned:'eTurned',tilted:'eTilted'}[e.how],{n:it.name,d:t(e.door==='rear'?'dRear':'dSide')})}
function stats(tr=curTrip){const vin=items.filter(i=>i.in&&i.trip===tr);const volH=HOLD.L*HOLD.W*HOLD.H-STATIC.reduce((s,b)=>s+b.du*b.dv*b.dw,0);
 const vol=vin.reduce((s,i)=>s+i.L*i.W*i.H,0)/volH*100;const kg=vin.reduce((s,i)=>s+(+i.kg||0),0)+items.filter(i=>!i.in).reduce((s,i)=>s+(+i.kg||0),0)*(tr===1?1:0);
 let F=EMPTY_F,R=EMPTY_R;for(const i of vin){const d=dims(i);const x=X0-(i.u+d.du/2)/100;const r=(+i.kg||0)*(XF-x)/WB;R+=r;F+=(+i.kg||0)-r}
 return {vol,kg,F,R,n:vin.length}}
function tripBad(tr){const s=stats(tr);return s.kg>PAYLOAD||(V.mass&&V.mass.kerb+s.kg>V.mass.gvw)||s.F>MAX_F||s.R>MAX_R}
function packsIn(id){const keepV=V.id,keep=items;const copy=items.map(i=>({...i,in:false,o:0,trip:1}));useVehicle(id);items=[];let ok=true;
 for(const it of copy.sort((a,b)=>b.L*b.W*b.H-a.L*a.W*a.H)){items.push(it);if(!autoPlace(it,1)||!entry(it)){ok=false;break}}
 items=keep;useVehicle(keepV);return ok}

// ===== Deshacer =====
const hist=[];
function snap(){hist.push(JSON.stringify({v:V.id,items,selId,curTrip,uid}));if(hist.length>60)hist.shift()}
function undo(){if(driving)return;const h=hist.pop();if(!h){toast(t('nothing'));return}const s=JSON.parse(h);if(s.v!==V.id){useVehicle(s.v);$('veh').value=s.v;view.setVehicle(V)}
 for(const it of items)if(!s.items.some(x=>x.id===it.id))view.remove(it);items=s.items;selId=s.selId;curTrip=s.curTrip;uid=s.uid;for(const it of items)view.rebuild(it);msg='';update()}

// ===== Acciones =====
const sel=()=>items.find(i=>i.id===selId);
let msg='',msgCls='';
function addItem(def,ov_){if(driving)return null;snap();const it={id:uid++,def:def.id,m:def.m,up:def.up,name:def.n?def.n[lang]:def.name,names:def.n||null,L:def.L,W:def.W,H:def.H,kg:def.kg,o:0,u:0,v:0,w:0,in:false,trip:1,...ov_};
 items.push(it);autoPlace(it);selId=it.id;if(it.in)curTrip=it.trip;msg='';
 view.add(it,true,entry(it));if(!view.doorsOpen)view.setDoors(true);
 const et=entry(it);toast(it.in?(it.trip>1?t('loadedT',{n:it.name,t:it.trip}):(et&&et.how!=='straight'?entryText(it):t('loaded',{n:it.name}))):t('noFit',{n:it.name}),it.id);
 update();if(et&&et.how!=='straight')say(entryText(it));return it}
function act(a){const it=sel();if(!it||driving)return;msg='';msgCls='';
 if(a==='entry'){msg=entryText(it);msgCls=entry(it)?(entry(it).how==='straight'?'':'warn'):'bad';closeSheets();if(it.in)curTrip=it.trip;view.showEntry(it,entry(it));update();say(msg);return}
 snap();
 if(a==='strap'){it.strap=!it.strap;msg=t(it.strap?'strapOn':'moved');update();say(msg);return}
 if(a==='del'){items.splice(items.indexOf(it),1);view.remove(it);selId=null;compact();if(curTrip>nTrips())curTrip=nTrips();closeSheets();update();return}
 if(a==='auto'){autoPlace(it,MAXT);settle()}
 else if(a==='up'){if(!it.in){autoPlace(it)}else{const b=findSpot(it,allowedO(it),(u,v,w)=>(w>0?0:1e6)-w*10+u+v);if(b&&b.w>0)Object.assign(it,{u:b.u,v:b.v,w:b.w,o:b.o});else{msg=t('blocked');msgCls='warn'}}settle()}
 else if(['rotY','rotX','rotZ','stand','lay'].includes(a)){
  const P=PERMS[it.o];let np;
  if(a==='rotY')np=[P[2],P[1],P[0]];else if(a==='rotX')np=[P[0],P[2],P[1]];else if(a==='rotZ')np=[P[1],P[0],P[2]];
  else{const b=[it.L,it.H,it.W];const idx=[0,1,2].sort((x,y)=>b[x]-b[y]);const vert=a==='stand'?idx[2]:idx[0];const r2=[0,1,2].filter(x=>x!==vert).sort((x,y)=>b[y]-b[x]);np=[r2[0],vert,r2[1]]}
  const no=PERMS.findIndex(p=>p[0]===np[0]&&p[1]===np[1]&&p[2]===np[2]);
  if(it.up&&no>1){msg=t('fridgeOnly');msgCls='bad'}
  else{const old={u:it.u,v:it.v,w:it.w,o:it.o,in:it.in,trip:it.trip};it.o=no;const d=dims(it);let ok=false;
   if(d.dw<=HOLD.H){if(it.in){const u=Math.min(it.u,HOLD.L-d.du),v=Math.min(it.v,HOLD.W-d.dv);const w=rest(it,u,v,d);if(free(u,v,w,d,it)){Object.assign(it,{u,v,w});ok=true}}
    if(!ok){const b=findSpot(it,[no]);if(b){Object.assign(it,{u:b.u,v:b.v,w:b.w,in:true});ok=true}}}
   if(!ok){Object.assign(it,old);msg=t('cantRot');msgCls='bad'}}
  settle()}
 else{if(!it.in){autoPlace(it);update();return}
  const d=dims(it);const st={cab:[-1,0],door:[1,0],left:[0,-1],right:[0,1]}[a];let n=0;
  for(let k=0;k<400;k++){const u=it.u+st[0],v=it.v+st[1];if(u<-EPS||v<-EPS||u+d.du>HOLD.L+EPS||v+d.dv>HOLD.W+EPS)break;const w=rest(it,u,v,d);if(w>it.w+EPS)break;it.u=u;it.v=v;it.w=w;n++}
  if(!n){msg=t('blocked');msgCls='warn'}settle()}
 if(it.in)curTrip=it.trip;if(!msg)msg=t('moved');update()}
function clearAll(){snap();for(const it of items)view.remove(it);items=[];selId=null;curTrip=1;closeSheets();update()}

// ===== Pantalla =====
function setMeter(id,val,pct,bad){const m=$(id);m.classList.toggle('bad',!!bad);m.querySelector('b').textContent=val;m.querySelector('i').style.width=Math.min(pct,100)+'%'}
let lastTip='';
function update(){const s=stats();const nin=items.filter(i=>!i.in);const never=items.filter(i=>!entry(i));const N=nTrips();
 const badT=[...Array(N)].map((_,k)=>tripBad(k+1));const anyBad=badT.some(Boolean);
 setMeter('mVol',`${s.vol.toFixed(0)} %`,s.vol,nin.length>0);
 setMeter('mKg',`${Math.round(s.kg)} / ${PAYLOAD} kg`,s.kg/PAYLOAD*100,tripBad(curTrip));
 // estado grande
 let st,cls,ic;
 if(!items.length){st=t('stEmpty');cls='';ic='📦'}
 else if(nin.length){st=t('stNo',{n:nin[0].name});cls='bad';ic='✘'}
 else if(never.length){st=t('stDoor',{n:never[0].name});cls='bad';ic='✘'}
 else if(anyBad){st=t('stKg');cls='bad';ic='✘'}
 else if(N>1){st=t('stTrips',{n:N,v:short(V)})+(lang==='ru'?'':'')+' · '+t('trip',{n:curTrip});cls='warn';ic='🚚'}
 else{st=t('stOk');cls='ok';ic='✔'}
 $('status').className=cls;$('sticon').textContent=ic;$('sttxt').textContent=st;
 // consejo (una línea)
 const it=sel();let tip='',strap=false;
 let alt=null;if(nin.length||N>1||s.kg>PAYLOAD)for(const id in VEHICLES)if(id!==V.id&&packsIn(id)){alt=VEHICLES[id];break}
 if(alt)tip=t('tryOther',{a:short(V),b:short(alt)});
 else if(nin.length)tip=t('noFit',{n:nin[0].name});
 else if(never.length)tip=t('eNever',{n:never[0].name});
 else if(s.kg>PAYLOAD)tip=t('overKg',{k:Math.round(s.kg),p:PAYLOAD});
 else if(s.F>MAX_F||s.R>MAX_R)tip=t('overAx',{a:t(s.F>MAX_F?'axF':'axR')});
 else if(!items.length)tip=t('tipEmpty');
 else{const odd=items.find(i=>i.in&&entry(i)&&entry(i).how!=='straight');const heavy=items.find(i=>i.in&&i.trip===curTrip&&i.kg>=40&&(i.w>5||i.u>HOLD.L*.5));
  if(it&&it.def==='fridge')tip=t('tipFridge');else if(it&&it.def==='sofa')tip=t('tipSofa');else if(it&&it.def==='washer')tip=t('tipWasher');else if(it&&it.def==='mattress')tip=t('tipMattress');
  else if(odd)tip=entryText(odd);else if(heavy)tip=t('tipHeavy');else{tip=t('tipStrap');strap=true}}
 if(items.length&&!nin.length)tip=(tip?tip:'');
 $('tipline').textContent=tip;if(tip!==lastTip){lastTip=tip;say(tip)}
 view.rings(strap||items.some(i=>i.in&&i.trip===curTrip&&(i.kg>=40||dims(i).dw>120)));
 // pasos arriba
 const okAll=items.length>0&&!nin.length&&!never.length&&!anyBad;
 const step=!items.length?1:(okAll?3:2);for(const k of [1,2,3]){$('st'+k).className=k===step?'on':(k<step?'done':'')}
 // reservar
 const B=$('book');B.setAttribute('aria-disabled',okAll?'false':'true');B.href=V.booking||'https://q-time.es/#inquiry';
 $('booktxt').textContent=okAll?(N>1?t('bookN',{v:short(V),n:N}):t('book',{v:short(V)})):t('bookOff',{v:short(V)});$('booksub').textContent=okAll?'':(items.length?t('bookWhy'):t('bookWhy0'));
 // hoja «Más»
 $('tripsBox').hidden=N<2;$('tripBtns').innerHTML='';for(let k=1;k<=N;k++){const b=document.createElement('button');b.className='b';b.setAttribute('aria-pressed',k===curTrip);b.innerHTML=`<i>🚚</i>${t('trip',{n:k})}`;b.onclick=()=>{curTrip=k;update()};$('tripBtns').append(b)}
 $('mine').innerHTML='';for(const x of items){const b=document.createElement('button');b.className='b'+(x.in&&entry(x)?'':' red');b.innerHTML=`<i>${icon(ITEMS.find(d=>d.id===x.def)||{m:x.m||'box'})}</i><span></span>`;b.lastChild.textContent=x.name+(x.in?(N>1?' · '+t('trip',{n:x.trip}):''):' ✘');b.onclick=()=>openItem(x.id);$('mine').append(b)}
 $('vF').textContent=`${Math.round(s.F)} / ${MAX_F} kg`;$('vR').textContent=`${Math.round(s.R)} / ${MAX_R} kg`;$('vF').style.color=s.F>MAX_F?'var(--red)':'';$('vR').style.color=s.R>MAX_R?'var(--red)':'';
 // hoja de la cosa
 if(it&&$('shItem').classList.contains('open')){$('itemTitle').textContent=it.name+(N>1&&it.in?' · '+t('trip',{n:it.trip}):'');for(const [k,f] of [['dL','L'],['dW','W'],['dH','H'],['dK','kg']])if(document.activeElement!==$(k))$(k).value=it[f];
  let m=msg,c=msgCls;if(!it.in){m=t('noFit',{n:it.name});c='bad'}else if(!m||m===t('moved')){const e=entry(it);if(!e){m=t('eNever',{n:it.name});c='bad'}else if(e.how!=='straight'){m=entryText(it);c='warn'}}
  $('itemmsg').textContent=m;$('itemmsg').className=c;$('strapBtn').setAttribute('aria-pressed',!!it.strap);$('strapBtn').querySelector('span').textContent=t(it.strap?'strapOn':'strap')}
 view.sync()}
function applyLang(){document.documentElement.lang=lang;for(const e of document.querySelectorAll('[data-t]'))e.textContent=t(e.dataset.t);
 for(const b of $('langs').children)b.setAttribute('aria-pressed',b.dataset.l===lang);$('doorsTxt').textContent=t(view.doorsOpen?'doorsClose':'doorsOpen');$('micTxt').textContent=t('voice');
 $('sndTxt').textContent=t(sound?'soundOn':'soundOff');$('srcnote').textContent=(V.note&&V.note[lang])||'';
 for(const it of items)if(it.names)it.name=it.names[lang];
 $('cat').innerHTML='';for(const d of ITEMS){const b=document.createElement('button');b.innerHTML=`<i>${icon(d)}</i><span></span><small>${d.L}×${d.W}×${d.H} · ${d.kg} kg</small>`;b.children[1].textContent=d.n[lang];b.onclick=()=>{hideHint();addItem(d)};$('cat').append(b)}
 const ob=document.createElement('button');ob.innerHTML=`<i style="position:relative">${icon({m:'box'})}<b style="position:absolute;right:-6px;top:-4px;font-size:20px;color:var(--teal,#0e9c8c)">+</b></i><span></span><small>cm · kg</small>`;ob.children[1].textContent=t('own');ob.onclick=()=>{hideHint();openSheet('shOwn')};$('cat').append(ob);update()}
// hojas
function openSheet(id){closeSheets();$(id).classList.add('open');const f=$(id).querySelector('button,input');f&&f.focus({preventScroll:true})}
function closeSheets(){for(const s of document.querySelectorAll('.sheet.open'))s.classList.remove('open')}
function openItem(id){selId=id;msg='';openSheet('shItem');update()}
for(const s of document.querySelectorAll('.sheet')){s.addEventListener('click',e=>{if(e.target===s||e.target.closest('[data-close]'))closeSheets()})}
addEventListener('keydown',e=>{if(e.key==='Escape')closeSheets()});
let toastT=0;function toast(txt,id){const el=$('toast');$('toasttxt').textContent=txt;$('toastbtn').style.display=id?'':'none';$('toastbtn').onclick=()=>{el.style.display='none';openItem(id)};el.style.display='flex';clearTimeout(toastT);toastT=setTimeout(()=>el.style.display='none',5000)}
// primera vez: una línea, se cierra con un toque y no vuelve
let hintSeen=false;try{hintSeen=!!localStorage.getItem('qt_hint1')}catch(e){}
function hideHint(){$('hint1').hidden=true;try{localStorage.setItem('qt_hint1','1')}catch(e){}}
if(!hintSeen)$('hint1').hidden=false;$('hint1').onclick=hideHint;$('c').addEventListener('pointerdown',()=>{if(!$('hint1').hidden)hideHint()},{once:true});
// botones
$('bUndo').onclick=undo;$('bMore').onclick=()=>{openSheet('shMore');update()};
document.querySelectorAll('#shItem [data-a]').forEach(b=>b.onclick=()=>act(b.dataset.a));
for(const [k,f] of [['dL','L'],['dW','W'],['dH','H'],['dK','kg']])$(k).addEventListener('change',e=>{const it=sel();if(!it)return;snap();let v=Math.round(+e.target.value);if(!(v>0))v=f==='kg'?0:1;it[f]=Math.min(v,f==='kg'?5000:999);
 if(f!=='kg'){autoPlace(it);settle();view.rebuild(it)}else if(it.in&&tripKg(it.trip,it)+it.kg>PAYLOAD&&!tripEmpty(it.trip,it)){autoPlace(it)}compact();msg='';if(it.in)curTrip=it.trip;update()});
for(const b of $('langs').children)b.onclick=()=>{lang=b.dataset.l;try{localStorage.setItem('qt_lang',lang)}catch(e){}applyLang()};
$('oAdd').onclick=()=>{const n=$('oN').value.trim().slice(0,40)||t('own');const L=+$('oL').value,W=+$('oW').value,H=+$('oH').value,K=+$('oK').value||0;
 for(const [e,v] of [['oL',L],['oW',W],['oH',H]])$(e).style.borderColor=v>0?'':'var(--red)';if(!(L>0&&W>0&&H>0))return;closeSheets();
 addItem({id:'own',m:'box',name:n,L:Math.min(Math.round(L),999),W:Math.min(Math.round(W),999),H:Math.min(Math.round(H),999),kg:Math.min(Math.round(K),5000)});for(const e of ['oN','oL','oW','oH','oK'])$(e).value=''};
$('bDoors').onclick=()=>view.setDoors(!view.doorsOpen);
$('bGlass').onclick=()=>{const on=!(view.isGlass&&view.isGlass());$('bGlass').setAttribute('aria-pressed',on);stepGlass=false;closeSheets();view.glass(on)};
$('bClear').onclick=()=>{if(items.length)openSheet('shConfirm')};$('cfYes').onclick=clearAll;
{const vs=$('veh');for(const id in VEHICLES){const o=document.createElement('option');o.value=id;o.textContent=VEHICLES[id].name;vs.append(o)}vs.value=V.id;
 vs.onchange=()=>{snap();useVehicle(vs.value);for(const it of items){it.in=false;it.o=0;it.trip=1}for(const it of [...items].sort((a,b)=>b.L*b.W*b.H-a.L*a.W*a.H))autoPlace(it);settle();curTrip=1;view.setVehicle(V);msg='';applyLang()}}

// ===== Cómo cargar: paso a paso =====
let steps=null,stepI=0;
function stepList(){return items.filter(i=>i.in&&i.trip===curTrip).sort((a,b)=>(a.u-b.u)||(a.w-b.w)||(b.kg-a.kg)||(b.L*b.W*b.H-a.L*a.W*a.H))}
function where(it){const d=dims(it),p=[];const big=Math.max(it.L,it.W,it.H),sm=Math.min(it.L,it.W,it.H);
 if(d.dw===big&&big!==sm)p.push(t('oStand'));else if(d.dw===sm&&big!==sm)p.push(t('oLay'));
 p.push(it.u<40?t('pCab'):(it.u+d.du>HOLD.L-40?t('pDoor'):t('pMid')));p.push(it.v<15?t('pL'):(it.v+d.dv>HOLD.W-15?t('pR'):t('pC')));if(it.w>1)p.push(t('pTop'));
 const e=entry(it);let s=`${it.name} — ${p.join(', ')}`;if(e&&e.how!=='straight')s+='. '+entryText(it);return s}
function showStep(){const n=steps.length;if(stepI>=n){$('steptxt').textContent=t('stepLast');view.steps(steps.map(i=>i.id),null);$('sNext').disabled=true}
 else{const it=steps[stepI];$('steptxt').textContent=t('stepT',{i:stepI+1,n,x:where(it)});view.steps(steps.slice(0,stepI+1).map(i=>i.id),it.id);$('sNext').disabled=false}
 $('sPrev').disabled=stepI===0;say($('steptxt').textContent)}
let stepGlass=false;
$('bSteps').onclick=()=>{closeSheets();steps=stepList();if(!steps.length){toast(t('noSteps'));return}stepI=0;if(!view.isGlass||!view.isGlass()){stepGlass=true;view.glass(true)}$('stepbar').style.display='flex';$('toast').style.display='none';showStep()};
$('sNext').onclick=()=>{if(stepI<steps.length){stepI++;showStep()}};$('sPrev').onclick=()=>{if(stepI>0){stepI--;showStep()}};
$('sEnd').onclick=()=>{steps=null;$('stepbar').style.display='none';view.steps(null);if(stepGlass){stepGlass=false;view.glass(false)}update()};

// ===== Sonido: la voz del navegador lee los consejos (apagado por defecto) =====
let sound=false;const synth=window.speechSynthesis;
function say(txt){if(!sound||!synth||!txt)return;try{synth.cancel();const u=new SpeechSynthesisUtterance(txt);u.lang={es:'es-ES',en:'en-GB',ru:'ru-RU'}[lang];const vv=synth.getVoices().find(v=>v.lang&&v.lang.toLowerCase().startsWith(lang));if(vv)u.voice=vv;synth.speak(u);window.__said=(window.__said||0)+1;window.__lastSaid=txt}catch(e){}}
$('bSound').onclick=()=>{sound=!sound;$('bSound').setAttribute('aria-pressed',sound);$('sndIcon').textContent=sound?'🔊':'🔇';$('sndTxt').textContent=t(sound?'soundOn':'soundOff');if(sound)say($('tipline').textContent);else synth&&synth.cancel()};

// ===== Voz: el navegador reconoce la orden; no se graba ni se guarda =====
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;let rec=null,listening=false;
function heard(txt,ms=3500){const h=$('heard');h.textContent=txt;h.style.display='block';clearTimeout(heard.t);heard.t=setTimeout(()=>h.style.display='none',ms)}
const VERB={load:['carga','cargar','mete','añade','pon ','load','add','put','загрузи','загрузить','добавь','погрузи'],del:['quita','elimina','saca','borra','remove','delete','take out','убери','удали','выгрузи'],
 rotY:['gira','rota','turn','rotate','поверни','разверни'],stand:['de pie','vertical','levanta','upright','stand','вертикально','поставь','стоя'],lay:['tumba','acuesta','horizontal','plano','lay','flat','положи','плашмя','горизонтально','лёжа','лежа'],
 cab:['cabina','adelante','delante','cab','front','forward','кабин','вперёд','вперед','перегородк'],door:['puerta','atrás','atras','door','back','rear','двер','назад'],
 left:['izquierda','left','влево','лево'],right:['derecha','right','вправо','право'],open:['abre','abrir','open','открой'],close:['cierra','close','закрой'],top:['encima','arriba','on top','наверх','сверху'],auto:['mejor sitio','best spot','лучшее место','переложи']};
function findItem(s){let best=null;for(const d of ITEMS)for(const v of d.v.concat(Object.values(d.n).map(x=>x.toLowerCase())))if(s.includes(v)&&(!best||v.length>best.len))best={d,len:v.length};return best&&best.d}
const has=(s,k)=>VERB[k].some(w=>s.includes(w));
function voiceCmd(raw){const s=' '+raw.toLowerCase()+' ';const d=findItem(s);const last=d&&[...items].reverse().find(i=>i.def===d.id);
 if(has(s,'del')){if(last)selId=last.id;act('del');return true}
 if(has(s,'open')){view.setDoors(true);return true}if(has(s,'close')){view.setDoors(false);return true}
 if(d&&(has(s,'load')||!last)){addItem(d);return true}if(last)selId=last.id;
 for(const k of ['stand','lay','top','auto','cab','door','left','right','rotY'])if(has(s,k)){act({stand:'stand',lay:'lay',top:'up',auto:'auto',cab:'cab',door:'door',left:'left',right:'right',rotY:'rotY'}[k]);return true}
 if(d){update();return true}return false}
$('mic').onclick=()=>{closeSheets();if(!SR){heard(t('voiceNo'),5000);return}if(listening){rec&&rec.stop();return}
 rec=new SR();rec.lang={es:'es-ES',en:'en-US',ru:'ru-RU'}[lang];rec.interimResults=false;rec.maxAlternatives=3;rec.continuous=false;
 rec.onstart=()=>{listening=true;heard(t('voiceOn'),8000)};rec.onend=()=>{listening=false};
 rec.onerror=e=>heard(/not-allowed|service-not-allowed/.test(e.error)?t('voiceDenied'):t('voiceWhat'),5000);
 rec.onresult=e=>{const alts=[...e.results[0]].map(a=>a.transcript);for(const a of alts)if(voiceCmd(a)){heard('🎤 '+a);return}heard(t('voiceWhat'),5000)};
 try{rec.start()}catch(e){heard(t('voiceNo'),5000)}};

// ===== El plan dentro del enlace (después de #, no llega a ningún servidor) =====
const b64e=str=>btoa(unescape(encodeURIComponent(str))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const b64d=str=>decodeURIComponent(escape(atob(str.replace(/-/g,'+').replace(/_/g,'/'))));
function planLink(){const st={v:V.id,i:items.map(i=>[i.def,i.names?0:i.name,i.L,i.W,i.H,+i.kg||0,i.o,i.in?i.trip:0,+i.u.toFixed(1),+i.v.toFixed(1),+i.w.toFixed(1),i.strap?1:0])};
 return location.origin+location.pathname+'#plan='+b64e(JSON.stringify(st))}
function restorePlan(){const m=location.hash.match(/plan=([\w-]+)/);if(!m)return false;let st;try{st=JSON.parse(b64d(m[1]))}catch(e){return false}
 if(!st||!Array.isArray(st.i))return false;if(VEHICLES[st.v])useVehicle(st.v);const num=(x,a,b)=>Math.min(Math.max(+x||0,a),b);
 for(const r of st.i.slice(0,200)){if(!Array.isArray(r))continue;const def=ITEMS.find(d=>d.id===r[0])||{id:'own',m:'box'};const named=def.n&&!r[1];
  const it={id:uid++,def:def.id,m:def.m,up:def.up,names:named?def.n:null,name:named?def.n[lang]:String(r[1]||'?').slice(0,40),L:num(r[2],1,999),W:num(r[3],1,999),H:num(r[4],1,999),kg:num(r[5],0,5000),o:num(r[6],0,5)|0,in:false,trip:num(r[7],0,MAXT)|0||1,u:0,v:0,w:0};
  if(it.up&&it.o>1)it.o=0;it.strap=!!r[11];items.push(it);const d=dims(it);
  if(r[7]&&free(+r[8],+r[9],+r[10],d,it)){it.u=+r[8];it.v=+r[9];it.w=+r[10];it.in=true}else if(r[7])autoPlace(it)}
 settle();return true}
$('bShare').onclick=async()=>{const url=planLink();history.replaceState(null,'',url);$('shareBox').hidden=false;$('shareUrl').value=url;$('shareMsg').textContent='';
 if(navigator.share){try{await navigator.share({title:document.title,url});return}catch(e){if(e&&e.name==='AbortError')return}}
 try{await navigator.clipboard.writeText(url);$('shareMsg').textContent=t('copied')}catch(e){$('shareMsg').textContent=t('shareHint');$('shareUrl').select()}};

// ===== ¡Vamos!: la furgoneta arranca, gira y frena; lo que no está atado se desliza =====
function slideItem(it,du,dv,dist){const d=dims(it);let n=0;for(let k=0;k<dist;k++){const u=it.u+du,v=it.v+dv;if(u<-EPS||v<-EPS||u+d.du>HOLD.L+EPS||v+d.dv>HOLD.W+EPS)break;const w=rest(it,u,v,d);if(w>it.w+EPS||!free(u,v,w,d,it))break;it.u=u;it.v=v;it.w=w;n++}return n}
function drivePhases(){const list=items.filter(i=>i.in&&i.trip===curTrip);const st=()=>list.map(i=>({id:i.id,u:i.u,v:i.v,w:i.w}));const states=[st()];
 // arranque: hacia las puertas · curva a la izquierda: hacia la derecha · frenada: hacia la cabina (cm, simplificado)
 for(const [du,dv,dist] of [[1,0,12],[0,1,10],[-1,0,22]]){const mv=list.filter(i=>!i.strap).sort((a,b)=>du>0?b.u-a.u:du<0?a.u-b.u:b.v-a.v);for(const it of mv)slideItem(it,du,dv,dist);settle(true);states.push(st())}
 const moved=list.filter((i,k)=>Math.abs(i.u-states[0][k].u)+Math.abs(i.v-states[0][k].v)+Math.abs(i.w-states[0][k].w)>.5);return {states,moved,loose:new Set(list.filter(i=>!i.strap).map(i=>i.id))}}
let driving=false,preDrive=null,cdT=0;
function restoreSnap(h){const s=JSON.parse(h);for(const it of items)if(!s.items.some(x=>x.id===it.id))view.remove(it);items=s.items;selId=s.selId;curTrip=s.curTrip;uid=s.uid;msg='';update()}
$('bDrive').onclick=()=>{if(driving)return;closeSheets();$('drivebar').style.display='none';$('stepbar').style.display='none';$('toast').style.display='none';
 snap();preDrive=hist[hist.length-1];driving=true;const r=drivePhases();view.drive(r.states,r.loose,()=>{driving=false;afterDrive(r)})};
function afterDrive(r){update();const nin=items.filter(i=>!i.in),N=nTrips(),bad=[...Array(N)].some((_,k)=>tripBad(k+1))||items.some(i=>!entry(i));
 if(r.moved.length||nin.length||N>1||bad){const txt=r.moved.length?(r.moved.length===1?t('dMoved1',{x:r.moved[0].name}):t('dMoved',{n:r.moved.length})):(N>1?t('stTrips',{n:N,v:short(V)}):(nin.length?t('noFit',{n:nin[0].name}):t('stKg')));
  $('drivetxt').textContent=txt;$('dReset').style.display=r.moved.length?'':'none';$('drivebar').style.display='flex';say(txt);return}
 if(!items.length)return;
 // todo cabe y nada se ha movido → reservar con cuenta atrás (se puede cancelar)
 let n=5;$('rdTitle').textContent=t('ready',{v:short(V)});$('rdBook').href=V.booking||'https://q-time.es/#inquiry';const tick=()=>{$('rdCount').textContent=t('count',{n})};tick();openSheet('shReady');say($('rdTitle').textContent);
 clearInterval(cdT);cdT=setInterval(()=>{n--;tick();if(n<=0){clearInterval(cdT);goBook()}},1000)}
function goBook(){history.replaceState(null,'',planLink());location.assign(V.booking||'https://q-time.es/#inquiry')}
$('rdBook').onclick=e=>{e.preventDefault();clearInterval(cdT);goBook()};
$('rdStay').onclick=()=>{clearInterval(cdT);closeSheets()};
$('shReady').addEventListener('click',e=>{if(e.target===$('shReady'))clearInterval(cdT)});
$('dReset').onclick=()=>{if(preDrive){restoreSnap(preDrive);hist.pop()}$('drivebar').style.display='none'};$('dClose').onclick=()=>{$('drivebar').style.display='none'};
// ===== Foto con el logo de QTime =====
let shotBlob=null;
$('bShot').onclick=async()=>{closeSheets();const blob=await view.snapshot();if(!blob)return;shotBlob=blob;const url=URL.createObjectURL(blob);$('shotImg').src=url;$('shotSave').href=url;
 $('shotShare').style.display=(navigator.canShare&&navigator.canShare({files:[new File([blob],'qtime-master.jpg',{type:'image/jpeg'})]}))?'':'none';openSheet('shShot')};
$('shotShare').onclick=async()=>{try{await navigator.share({files:[new File([shotBlob],'qtime-master.jpg',{type:'image/jpeg'})],title:'QTime · Renault Master'})}catch(e){}};
// ===== AR: la Master vacía a tamaño real (iPhone: AR Quick Look · Android: Scene Viewer) =====
const AR=(()=>{const a=document.createElement('a');if(a.relList&&a.relList.supports&&a.relList.supports('ar'))return 'ios';if(/Android/i.test(navigator.userAgent)&&/Mobile|Android/i.test(navigator.userAgent))return 'android';return null})();
if(AR)$('bAR').hidden=false;
$('bAR').onclick=()=>openSheet('shAR');
$('arGo').onclick=()=>{closeSheets();const base=new URL('m/',location.href).href;
 if(AR==='ios'){const a=document.createElement('a');a.rel='ar';a.href=base+(V.arUsdz||'van_ar.usdz')+'#allowsContentScaling=0';const img=document.createElement('img');a.appendChild(img);document.body.appendChild(a);a.click();setTimeout(()=>a.remove(),1000)}
 else if(AR==='android'){const f=encodeURIComponent(base+(V.arGlb||'van_ar.glb'));location.href=`intent://arvr.google.com/scene-viewer/1.2?file=${f}&mode=ar_preferred&resizable=false&title=${encodeURIComponent(V.name)}#Intent;scheme=https;package=com.google.android.googlequicksearchbox;action=android.intent.action.VIEW;S.browser_fallback_url=${encodeURIComponent(location.href)};end;`}};

window.__plan={get items(){return items},drivePhases,ar:()=>AR,planLink,act,stats,dims,entry,entryText,nTrips,voiceCmd,undo,clearAll,get HOLD(){return HOLD},trip:()=>curTrip,
 addItem:(id,o)=>addItem(ITEMS.find(d=>d.id===id)||{id:'own',m:'box',name:id,...o},o),sel:id=>{selId=id;update()},openItem};

// ===== 3D =====
const view={doorsOpen:false,drive(s,l,done){done()},snapshot:async()=>null,add(){},remove(){},sync(){},rebuild(){},rings(){},glass(){},steps(){},showEntry(){},setVehicle(){},setDoors(o){this.doorsOpen=o;$('doorsTxt').textContent=t(o?'doorsClose':'doorsOpen')}};
const restored=restorePlan();applyLang();if(restored){$('veh').value=V.id;hideHint();toast(t('restored'))}
const load=$('load');
function fail(k){load.innerHTML='';const p=document.createElement('div');p.textContent=t(k);p.style.maxWidth='340px';const b=document.createElement('button');b.className='b teal';b.innerHTML='<i>↻</i><span></span>';b.lastChild.textContent=t('retry');b.onclick=()=>location.reload();load.append(p,b);window.__fail=k}
let gl3=null;try{const cv=document.createElement('canvas');gl3=cv.getContext('webgl2')||cv.getContext('webgl')}catch(e){}
if(!gl3)fail('noGL');else import('./scene.js?v=4').then(m=>m.start(view,{V:()=>V,dims,items:()=>items,trip:()=>curTrip,t,sel:()=>selId,pick:id=>openItem(id),okDoor:it=>!!entry(it)&&it.in,onReady:update,fail,onDoors:o=>{$('doorsTxt').textContent=t(o?'doorsClose':'doorsOpen')}})).catch(e=>{console.error(e);fail('err3d')});
if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
