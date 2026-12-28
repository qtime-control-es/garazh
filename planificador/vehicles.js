// Настройки машин. Чтобы добавить машину (например, Trafic), допишите сюда ещё один объект:
// планировщик берёт размеры отсека, проёмов, грузоподъёмность и 3D только отсюда.
// Единицы: отсек и проёмы в см, вес в кг, сцена в метрах.
export const VEHICLES={
 master:{
  id:'master',name:'Renault Master L3H2',
  // Внутренние размеры: q-time.es «Ver medidas interiores» (cargo.js) ← брошюра Renault NewMASTERJuly2020.pdf
  hold:{L:373.3,W:176.5,H:189.4,arches:138.0},
  // Колёсные арки: между ними 138 см (Renault). Длина/высота арки — замер по 3D-модели (примерно)
  arch:{u0:224,u1:325,h:34},
  // Проёмы — брошюра Renault (FWD panel van): задняя дверь 1580 (на 169 мм от пола) × 1820, сдвижная 1270 × 1780
  doorRear:{w:158,h:182},
  doorSide:{w:127,h:178,u0:0,u1:127,side:'right'},
  // Брошюра Renault, L3H2 3,5 т FWD: грузоподъёмность 1384 (Business) / 1359 (Business+) — берём меньшую;
  // макс. на переднюю ось 1850, на заднюю 2100. Разделение веса пустой машины 1250/850 — примерно (снаряжённая 2116–2141)
  payload:1359,
  axle:{emptyF:1250,emptyR:850,maxF:1850,maxR:2100},
  // 3D: модель, длина машины, где в сцене перегородка, пол и оси (м)
  model:'m/van.glb',length:6.2,
  arUsdz:'van_ar.usdz',arGlb:'van_ar.glb', // AR: пустая машина 1:1 (iPhone / Android)
  scene:{x0:.67,y0:.559,xf:2.235,xr:-2.08},
  // Двери в координатах модели (длина = 1): петли и углы открытия
  doors:{
   hinge:[
    {parts:['dver_zad_lev','nakladka_zad_dveri_lev'],p:[-.497,.2,-.134],ang:-Math.PI,t:[0,.55]},
    {parts:['dver_zad_prav','nakladka_zad_dveri_prav'],p:[-.497,.2,.134],ang:Math.PI,t:[.05,.6]}],
   slide:{parts:['dver_sdvizhnaya_prav','nakladka_sdvizhnaya_prav'],p:[.02,.2,.15],out:[.02,.185],to:[-.215,.185],t:[.25,.4,.38,.85]}
  },
  roofY:2.05, // всё, что выше (м), — крыша: для режима «Стекло»
  note:{
   es:'Medidas reales por dentro: largo 373,3 · ancho 176,5 (138 entre las ruedas) · alto 189,4 cm (folleto de Renault, como en q-time.es). Puertas: traseras 158×182, lateral 127×178 cm. Peso máximo 1359 kg (1384 en la versión Business); máximo delante 1850 kg, detrás 2100 kg (folleto de Renault). El reparto del peso de la furgoneta vacía es aproximado. El dibujo 3D es unos 20 cm más corto que la furgoneta real; las cuentas usan las medidas reales.',
   en:'Real inside size: length 373.3 · width 176.5 (138 between the wheels) · height 189.4 cm (Renault brochure, as on q-time.es). Doors: back 158×182, side 127×178 cm. Max load 1359 kg (1384 on Business); max front 1850 kg, back 2100 kg (Renault brochure). The empty-van weight split is approximate. The 3D drawing is about 20 cm shorter than the real van; the maths uses real sizes.',
   ru:'Реальные размеры внутри: длина 373,3 · ширина 176,5 (138 между колёсами) · высота 189,4 см (брошюра Renault, как на q-time.es). Двери: задние 158×182, сдвижная 127×178 см. Грузоподъёмность 1359 кг (1384 в версии Business); макс. спереди 1850 кг, сзади 2100 кг (брошюра Renault). Распределение веса пустой машины — примерно. 3D-рисунок примерно на 20 см короче настоящей машины; расчёт идёт по реальным размерам.'},
  booking:'https://q-time.es/#inquiry',
  rings:[20,120,215,345] // кольца крепления у бортов, см от перегородки (по фото аналога, примерно)
 }
 // trafic:{ id:'trafic', name:'Renault Trafic', hold:{...}, ... }  ← добавить позже
};
export const DEFAULT_VEHICLE='master';
