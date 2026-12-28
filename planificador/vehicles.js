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
  // Проёмы (данные Renault Master III H2, требуют сверки с брошюрой)
  doorRear:{w:158,h:182},
  doorSide:{w:127,h:178,u0:0,u1:127,side:'right'},
  // Грузоподъёмность и оси — примерно для Master 3,5 т L3H2 FWD
  payload:1300,
  axle:{emptyF:1250,emptyR:850,maxF:1850,maxR:2100},
  // 3D: модель, длина машины, где в сцене перегородка, пол и оси (м)
  model:'m/van.glb',length:6.2,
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
   es:'Medidas reales por dentro: largo 373,3 · ancho 176,5 (138 entre las ruedas) · alto 189,4 cm (folleto de Renault, como en q-time.es). Puertas: traseras 158×182, lateral 127×178 cm (datos de Renault, por confirmar). Peso máximo ~1300 kg y peso delante/detrás: aproximados. El dibujo 3D es unos 20 cm más corto que la furgoneta real; las cuentas usan las medidas reales.',
   en:'Real inside size: length 373.3 · width 176.5 (138 between the wheels) · height 189.4 cm (Renault brochure, as on q-time.es). Doors: back 158×182, side 127×178 cm (Renault data, to be confirmed). Max weight ~1300 kg and front/back weight: approximate. The 3D drawing is about 20 cm shorter than the real van; the maths uses real sizes.',
   ru:'Реальные размеры внутри: длина 373,3 · ширина 176,5 (138 между колёсами) · высота 189,4 см (брошюра Renault, как на q-time.es). Двери: задние 158×182, сдвижная 127×178 см (данные Renault, требуют сверки). Допустимый вес ~1300 кг и вес спереди/сзади — примерно. 3D-рисунок примерно на 20 см короче настоящей машины; расчёт идёт по реальным размерам.'},
  booking:'https://q-time.es/#inquiry',
  rings:[20,120,215,345] // кольца крепления у бортов, см от перегородки (по фото аналога, примерно)
 }
 // trafic:{ id:'trafic', name:'Renault Trafic', hold:{...}, ... }  ← добавить позже
};
export const DEFAULT_VEHICLE='master';
