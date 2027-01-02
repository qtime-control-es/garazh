/* Меню «Детали»: ровно три уровня — система → узел → деталь, одинаково для всех машин.
   Названия, стороны, номера и статусы — cars/<машина>/nomera.json (можно дополнять, не трогая код).
   Узел: подсвечен целиком. Деталь: подсвечена только она, остальное полупрозрачно.
   ПК — панель слева; телефон — нижняя панель, модель над ней. */
(function(){
var P,content,where,qi,clr,tabT,tabF,ls;


function Q(){return window.__qt}
function $(id){return document.getElementById(id)}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function esc(s){return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}
function phone(){return matchMedia("(max-width:640px),(max-height:500px)").matches}
function fmt(n){return n.toLocaleString("ru-RU")}
function plural(n,a,b,c){return n%100>=11&&n%100<=14?c:n%10===1?a:n%10>=2&&n%10<=4?b:c}
/* ---------- значки (линейные, 24×24) ---------- */
var PATH={search:"M17 17l5 5 M19 10.5a8.5 8.5 0 1 1-17 0 8.5 8.5 0 1 1 17 0",x:"M6 6l12 12M6 18L18 6",right:"M9 5l7 7-7 7",back:"M20 12H4m7-7-7 7 7 7",
 folder:"M3 6a2 2 0 0 1 2-2h5l3 3h6a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 10h18",bolt:"M4 9l5-5 4 4-5 5zM11 10l9 9-2 2-9-9M16 14l-3 3m5-1-3 3M3 10l7-7",
 nut:"M12 2l9 5v10l-9 5-9-5V7zM16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0",part:"M12 2l9 5v10l-9 5-9-5V7zM3 7l9 5 9-5m-9 5v10",
 dvigatel:"M5 9h3l2-3h7v3h2v2h3v6h-4v2H9l-3-3H5zM10 3h6M13 3v3M2 9v8m0-4h3",kpp:"M5 6v12m7-12v12m7-12v6H5M3 4h4m3 0h4m3 0h4M3 20h4m3 0h4",
 toplivo:"M4 21V5a2 2 0 0 1 2-2h7v18M2 21h13M7 7h3m3 5h2a2 2 0 0 1 2 2v2a2 2 0 0 0 4 0V8l-4-4M21 9h-2l-1-4",
 vpusk:"M19 4h-8a9 9 0 1 0 9 9h-5a4 4 0 1 1-4-4h8zM19 3v7M13 13a2 2 0 1 1-4 0 2 2 0 0 1 4 0",ohlazhdenie:"M4 6h16v12H4zM2 4v16m20-16v16M8 9v6m4-6v6m4-6v6M7 3h4",
 kolesa:"M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M18 12a6 6 0 1 1-12 0 6 6 0 1 1 12 0M12 10v4m-2-2h4",rul_tormoza:"M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M3 10h18M3 13c5 0 7 4 7 8m11-8c-5 0-7 4-7 8M11 13h2",
 mehanizmy:"M17 7a7 7 0 1 0 2 5M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0M14 3l5 5 3-3M4 4a11 11 0 0 0 0 16m16-4a11 11 0 0 1-3 4",elektrika:"M14 2L4 14h7l-1 8 10-12h-7z",
 naruzhnoe:"M14 5a7 7 0 1 1 0 14h-3V5zM7 7L2 9m5 3-5 2m5 3-5 2",kondicioner:"M14 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0M11 10C8 2 15 1 17 4c2 3-1 6-3 7m0 2c8-3 9 4 6 6-3 2-6-1-7-5m-2 0c3 8-4 9-6 6-2-3 1-6 5-7m0-2C2 14 1 7 4 5c3-2 6 1 7 5",
 kuzov:"M2 17V5h13l4 6 3 2v4h-2m-5 0H9m-5 0H2M14 5v6h5M9 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M20 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0",
 dveri:"M5 21V4h10l5 7v10zM5 12h15M8 15h3",salon:"M7 4a2.5 2.5 0 1 1 5 0 2.5 2.5 0 1 1-5 0M6 8l2 7h9a2 2 0 0 1 0 4H6L3 9zM9 19v3m6-3v3",
 dnishe:"M12 2l9 4v6c0 6-9 10-9 10S3 18 3 12V6zM8 12l3 3 5-6",podveska:"M7 3h10M7 21h10M8 6l8 2-8 2 8 2-8 2 8 2"};
function icon(id,w){var d=PATH[id]||PATH.part;w=w||20;return '<svg aria-hidden="true" width="'+w+'" height="'+w+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path d="'+d+'"/></svg>'}
/* узел — детали вместе в рамке; деталь — один кубик */
PATH.asm="M9 4h6v6H9zM3 14h6v6H3zM15 14h6v6h-6zM12 10v2M6 14v-2h12v2";PATH.copy="M9 9h11v11H9zM5 15H4V4h11v1";PATH.ok="M5 13l5 5L20 7";
/* ---------- стиль (наш гараж: тёмное стекло, бирюзовый акцент) ---------- */
var css=el("style");css.textContent=
"#qnav{position:fixed;left:14px;width:min(410px,calc(100% - 28px));display:none;flex-direction:column;z-index:6;border-radius:18px;overflow:hidden;color:#e8f1ff;"+
"background:rgba(10,22,46,.82);border:1px solid rgba(150,195,255,.22);box-shadow:inset 0 1px 0 rgba(255,255,255,.08),0 14px 40px rgba(0,0,0,.45);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px)}"+
"#qnav.open{display:flex}#qnav *{box-sizing:border-box}"+
"#qnav .qtop{padding:12px 14px 0;display:grid;grid-template-columns:1fr auto;gap:8px;align-items:center}"+
"#qnav .qs{position:relative;display:flex;align-items:center;height:42px;border-radius:12px;border:1px solid rgba(150,195,255,.25);background:rgba(255,255,255,.05);padding:0 6px 0 36px}"+
"#qnav .qs>svg{position:absolute;left:10px;top:11px;color:#8fb0d8}#qnav .qs input{flex:1;min-width:0;height:100%;border:0;outline:0;background:transparent;color:#fff;font-size:15px;-webkit-appearance:none;appearance:none}#qnav .qs input::placeholder{color:#8ea6c6}"+
"#qnav .qs input::-webkit-search-cancel-button{display:none}"+
"#qnav button.clr,#qnav button.qx,#qnav .tabs button,#qnav .crumbs button,#qnav button.bk,#qnav button.row,#qnav button.sub,#qnav button.more{all:unset;cursor:pointer;box-sizing:border-box;-webkit-tap-highlight-color:transparent}"+
"#qnav button.clr{width:30px;height:30px;display:grid;place-items:center;color:#9fb6d6;border-radius:8px}"+
"#qnav button.qx{width:42px;height:42px;display:grid;place-items:center;border-radius:12px;color:#cfe2ff;border:1px solid rgba(150,195,255,.25);background:rgba(255,255,255,.05)}"+
"#qnav .tabs{grid-column:1/-1;display:grid;grid-template-columns:1fr 1fr 1fr;padding:4px;height:44px;border-radius:12px;background:rgba(255,255,255,.06)}"+
"#qnav .tabs button{text-align:center;border-radius:9px;font-size:14px;font-weight:600;color:#9fb6d6;line-height:36px}"+
"#qnav .tabs button[aria-pressed=true]{background:rgba(80,230,220,.16);color:#7ff3e6;box-shadow:inset 0 0 0 1px rgba(120,240,230,.45)}"+
"#qnav .where{padding:0 14px}#qnav .crumbs{display:flex;flex-wrap:wrap;align-items:center;gap:3px;margin-top:10px;color:#5d769a}"+
"#qnav .crumbs button{font-size:12px;font-weight:600;color:#5fd6c8;padding:2px 0}"+
"#qnav .heading{display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid rgba(150,195,255,.14)}"+
"#qnav .heading h1{flex:1;margin:0;font-size:19px;font-weight:700;line-height:1.2;color:#fff;text-shadow:none}#qnav .heading .cnt{flex:none;font-size:12px;color:#8ea6c6}"+
"#qnav button.bk{width:34px;height:34px;display:grid;place-items:center;border-radius:10px;background:rgba(255,255,255,.07);color:#dbe9ff;flex:none}"+
"#qnav .list{flex:1;overflow:auto;padding:0 14px 14px;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}"+
"#qnav button.row{display:flex;align-items:center;gap:12px;width:100%;min-height:52px;padding:8px 0;border-bottom:1px solid rgba(150,195,255,.10)}"+
"#qnav .row .mk{flex:none;width:34px;height:34px;border-radius:10px;display:grid;place-items:center;color:#6fe8da;background:rgba(80,230,220,.10);box-shadow:inset 0 0 0 1px rgba(120,240,230,.22)}"+
"#qnav .row.fold .mk{color:#9fc0ea;background:rgba(150,190,255,.08);box-shadow:inset 0 0 0 1px rgba(150,195,255,.18)}"+
"#qnav .row .w{flex:1;min-width:0;font-size:14.5px;font-weight:600;line-height:1.3;color:#eef5ff}#qnav .row .w small{display:block;font-size:12px;font-weight:400;color:#8ea6c6;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}"+
"#qnav .row .c{flex:none;font-size:12px;color:#8ea6c6}#qnav .row .c.q{color:#6fe8da;font-weight:600}#qnav .row .ar{flex:none;color:#5d769a;display:grid}"+
"#qnav .row.on .w{color:#7ff3e6}#qnav .row.on{box-shadow:inset 3px 0 0 #38e1d0;padding-left:10px}"+
"#qnav .bar{display:flex;align-items:center;justify-content:space-between;margin-top:14px;padding-bottom:4px}#qnav .bar .s{font-size:11px;font-weight:700;letter-spacing:1.4px;text-transform:uppercase;color:#5fd6c8}#qnav .bar .m{font-size:12px;color:#8ea6c6}"+
"#qnav button.sub{font-size:12px;color:#9fc0ea}"+
"#qnav .help{font-size:13px;color:#8ea6c6;line-height:1.45;margin:12px 0 0}#qnav button.more{display:block;text-align:center;width:100%;padding:12px 0;color:#7ff3e6;font-weight:600}"+
"#qnav .badge{flex:none;font-size:13px;font-weight:700;color:#7ff3e6;background:rgba(80,230,220,.12);padding:4px 9px;border-radius:8px}"+
"#qnav .row.unit .mk{color:#04201d;background:linear-gradient(180deg,#7ff3e6,#38c9be);box-shadow:none}#qnav .row.part .mk{width:28px;height:28px;margin:0 3px;border-radius:50%;color:#9fc0ea;background:rgba(150,190,255,.08);box-shadow:inset 0 0 0 1px rgba(150,195,255,.18)}"+
"#qnav .row .w small.nn{color:#7ff3e6;font-weight:600}#qnav .row .w small.nn i{font-style:normal;font-weight:400;color:#7d8ea8}#qnav .row .w small.no0{color:#7d8ea8}#qnav .row .sd{color:#ffd58a;font-weight:600;white-space:nowrap}"+
"#qnav .tag{flex:none;font-size:11.5px;font-weight:700;color:#7ff3e6;border:1px solid rgba(120,240,230,.45);padding:3px 8px;border-radius:999px;white-space:nowrap}#qnav .tag.gr{color:#9fb6d6;border-color:rgba(150,195,255,.25);font-weight:500}"+
"#qnav .card{margin:10px 0 4px;padding:12px;border-radius:14px;border:1px solid rgba(120,240,230,.3);background:rgba(80,230,220,.06)}#qnav .card.pc{margin:0 0 8px;border-color:rgba(150,195,255,.2);background:rgba(255,255,255,.04)}"+
"#qnav .card .th{display:flex;align-items:center;gap:8px;font-size:13px;color:#b9cbe4}#qnav .card .th .e{flex:1;min-width:0}"+
"#qnav .num{display:flex;align-items:center;gap:10px;margin-top:8px}#qnav .num b{flex:1;min-width:0;font-size:21px;font-weight:700;letter-spacing:.5px;color:#fff;overflow-wrap:anywhere;-webkit-user-select:all;user-select:all}"+
"#qnav button.cp{all:unset;box-sizing:border-box;cursor:pointer;flex:none;display:inline-flex;align-items:center;justify-content:center;gap:6px;min-width:128px;height:40px;padding:0 12px;border-radius:12px;font-size:14px;font-weight:600;color:#7ff3e6;background:rgba(80,230,220,.12);border:1px solid rgba(120,240,230,.45);-webkit-tap-highlight-color:transparent}#qnav button.cp.ok{background:#38e1d0;color:#04201d}"+
"#qnav .st0{margin:8px 0 0;font-size:13.5px;color:#8d9cb3}#qnav .st1{margin:8px 0 0;font-size:13.5px;color:#7ff3e6}#qnav .card p.help{margin:8px 0 0;font-size:12.5px}"+
"#qnav .acts{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}#qnav .acts button{min-height:40px}"+
"#qnav .notice{font-size:13px;color:#8ea6c6;background:rgba(255,255,255,.04);border-radius:10px;padding:10px 12px;margin-top:12px}"+
"#qnav .chips{display:flex;flex-wrap:wrap;gap:7px;margin-top:12px}#qnav .chips button{all:unset;cursor:pointer;font-size:13px;color:#7ff3e6;padding:7px 12px;border-radius:18px;border:1px solid rgba(120,240,230,.3)}"+
"#qnav button.full{all:unset;cursor:pointer;display:block;text-align:center;width:100%;padding:12px 0;color:#7ff3e6;font-weight:600}"+
"@media (hover:hover){#qnav .row:hover .w,#qnav .row:hover .ar{color:#7ff3e6}}"+
/* у кнопок меню — без стеклянных переливов общих кнопок */
"#qnav .qtop button::before,#qnav .qtop button::after,#qnav .where button::before,#qnav .where button::after,#qnav .list>button::before,#qnav .list>button::after,#qnav .bar button::before,#qnav .bar button::after,#qnav .sz::before,#qnav .sz::after,#qnav .chips button::before,#qnav .chips button::after,#qnav button.full::before,#qnav button.full::after{content:none!important;display:none!important}"+
/* телефон: нижняя панель, модель над ней; шапка и нижние кнопки на время меню прячутся */
"@media (max-width:640px),(max-height:500px){#qnav{left:0;right:0;width:auto;border-radius:20px 20px 0 0;border-bottom:0;padding-bottom:env(safe-area-inset-bottom)}"+
"#qnav .qtop{padding:10px 12px 0}#qnav .where,#qnav .list{padding-left:12px;padding-right:12px}#qnav .heading h1{font-size:17px}#qnav button.row{min-height:48px}"+
"body.qnav header,body.qnav #bar,body.qnav .side,body.qnav #ordfab,body.qnav #ordp,body.qnav #stop{display:none!important}}";
document.head.append(css);
/* ---------- данные ---------- */
var T=null,wait=null,SYS=[],UN=[],IT=[],BY={},IDX=null;
/* порядок и названия систем одинаковы для всех машин */
var ORD=[["Двигатель","dvigatel"],["Трансмиссия","kpp"],["Топливная система","toplivo"],["Впуск и наддув","vpusk"],["Выпуск и AdBlue","vpusk"],["Охлаждение","ohlazhdenie"],["Подвеска и колёса","podveska"],["Рулевое управление","rul_tormoza"],["Тормоза","kolesa"],["Электрика и приборы","elektrika"],["Свет и оптика","naruzhnoe"],["Отопление и кондиционер","kondicioner"],["Кузов и защита","kuzov"],["Двери и замки","dveri"],["Стёкла и обзор","mehanizmy"],["Салон и сиденья","salon"],["Безопасность","dnishe"],["Грузовой отсек","folder"]];
function build(j){T=j;var s={},u={};ORD.forEach(function(o){s[o[0]]={name:o[0],ic:o[1],un:[],n:0};SYS.push(s[o[0]])});
 j.stroki.forEach(function(r){var S=s[r.sistema];if(!S){S=s[r.sistema]={name:r.sistema,ic:"part",un:[],n:0};SYS.push(S)}
  var k=r.sistema+"|"+r.uzel,U=u[k];if(!U){U=u[k]={id:UN.length,sys:S,name:r.uzel,r:null,it:[],kod:[],vid:""};UN.push(U);S.un.push(U)}
  if(!r.detal){U.r=r;U.vid=r.vid||"";return}
  var I={id:IT.length,u:U,r:r,hw:!!r.krepezh,kod:r.kod||[],q:(r.kod||[]).length||r.bez3d||1};IT.push(I);U.it.push(I);S.n+=I.q;I.kod.forEach(function(c){U.kod.push(c);BY[c]=I})});
 UN.forEach(function(U){if(U.r&&U.r.kod)U.kod=U.r.kod.slice();if(!U.r)U.r={nomer:[],status:""}})}
function load(cb){if(T){cb&&cb();return}if(wait){cb&&wait.push(cb);return}var C=window.QCAR||{},u=C.nomera||(C.id?"cars/"+C.id+"/nomera.json":"");wait=cb?[cb]:[];
 fetch(u,{cache:"no-cache"}).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(j){build(j);var w=wait;wait=null;w.forEach(function(f){f()})})
 .catch(function(){wait=null;if(content)content.innerHTML='<p class="notice">Каталог не загрузился. Проверьте связь и откройте меню ещё раз.</p>'})}
/* сторона: что уже есть в названии, второй раз не пишем */
function side(nm,s){if(!s)return "";var l=nm.toLowerCase();return s.split(" ").filter(function(x){return !(x==="пер."&&/передн|спереди/.test(l)||x==="зад."&&/задн|сзади/.test(l)||x==="лев."&&/лев/.test(l)||x==="прав."&&/прав\.|прав(ый|ая|ое|ые|ого|ой)/.test(l)||x==="+"&&/лев|прав\./.test(l))}).join(" ")}
function full(I){var s=side(I.r.detal,I.r.storona);return I.r.detal+(s?" · "+s:"")}
function okd(r){return /^подтвержд/i.test(r.status||"")}
/* ---------- поиск ---------- */
function norm(s){return String(s).toLowerCase().replace(/ё/g,"е").replace(/м(?=\s*\d)/g,"m").replace(/[хx×*]/g,"x").replace(/,/g,".").replace(/[^0-9а-яa-z.]+/g,"")}
function stem(w){return w.length>4&&/[а-я]$/.test(w)?w.replace(/(ами|ями|ого|ему|ому|ыми|ими|ий|ый|ой|ая|яя|ое|ее|ые|ие|ую|юю|ов|ев|ей|ам|ям|ах|ях|а|я|о|е|ы|и|у|ю|ь)$/,""):w}
var WS={"лев.":"левый левая левое слева","прав.":"правый правая правое справа","пер.":"передний передняя спереди","зад.":"задний задняя сзади"};
function index(){if(IDX)return IDX;IDX=[];function add(o,nm,r,U,I){var sd=(r.storona||"").split(" ").map(function(x){return WS[x]||""}).join(" ");
  IDX.push({u:U,i:I,nm:norm(nm),no:(r.nomer||[]).map(norm),str:norm([nm,sd,U.sys.name,I?U.name:"",(r.nomer||[]).join(" "),I&&I.hw?"крепеж":"",I?"":U.vid].join(" "))})}
 UN.forEach(function(U){add(null,U.name,U.r,U,null);U.it.forEach(function(I){add(null,I.r.detal,I.r,U,I)})});return IDX}
function result(t){var q=norm(t);if(!q)return [];var tk=t.split(/\s+/).map(function(w){return stem(norm(w))}).filter(Boolean),out=[];
 index().forEach(function(r){var n=r.no.some(function(x){return x===q})?0:q.length>2&&/\d/.test(q)&&r.no.some(function(x){return x.indexOf(q)>=0})?1:9;
  if(n===9&&r.str.indexOf(q)<0&&!tk.every(function(x){return r.str.indexOf(x)>=0}))return;
  var rk=n<9?n:r.nm.indexOf(q)===0?2:tk.every(function(x){return r.nm.indexOf(x)>=0})?3:5;out.push({u:r.u,i:r.i,rk:rk+(r.i?(r.i.hw?.5:.2):0)})});
 return out.sort(function(a,b){return a.rk-b.rk})}
/* ---------- состояние ---------- */
var sys=null,unit=null,sel=null,fix=false,search="",hits=[],lim=60,trail=[];
function keep(){trail.push({sys:sys,unit:unit,sel:sel,fix:fix,search:search,hits:hits,lim:lim,sc:content.scrollTop});if(trail.length>32)trail.shift()}
function noSearch(){search="";qi.value="";hits=[];lim=60}
function go(S,U,I,save){if(save!==false)keep();noSearch();sys=S;unit=U;sel=I;draw(0);if(I)reveal()}
function back(){var s=trail.pop();if(!s){if(unit)go(sys,null,null,false);else go(null,null,null,false);return}
 sys=s.sys;unit=s.unit;sel=s.sel;fix=s.fix;search=s.search;hits=s.hits;lim=s.lim;qi.value=search;draw(s.sc)}
function userSearch(t){if(!search&&t.trim())keep();if(search&&!t.trim()){back();return}if(!t.trim())return;search=t;hits=result(t);lim=60;draw(0)}
function reveal(){var b=content.querySelector(".row.on");if(b)content.scrollTop+=b.getBoundingClientRect().top-content.getBoundingClientRect().top-6}
/* ---------- 3D ---------- */
var ENT=null,BIG=null,painted=null,lastKey="",ghosts=[],probe=null,HOT=null;
function ent(){if(ENT)return ENT;var q=Q();if(!q||!q.lr||!q.lr().length)return null;ENT={};BIG=[];var k=q.fr.matrixWorld.getMaxScaleOnAxis()/6225*1100;
 q.lr().forEach(function(e){ENT[e.g.name]=e;var d=0;e.ms.forEach(function(m){var g=m.geometry;if(!g.boundingBox)g.computeBoundingBox();var b=g.boundingBox;d=Math.max(d,b.max.distanceTo(b.min)*m.matrixWorld.getMaxScaleOnAxis())});if(d>k)BIG.push(e.g.name)});return ENT}
function unpaint(){ghosts.forEach(function(m){delete m.raycast});ghosts=[];if(painted)each(painted.hot,function(m){if(m.userData.qro!=null){m.renderOrder=m.userData.qro;delete m.userData.qro}});painted=null;probe=null}
function each(codes,f){codes.forEach(function(c){var e=ENT[c];if(e)e.ms.forEach(f)})}
/* подсветка: выбранное светится, остальное полупрозрачно (материалы возвращает q.ba()) */
function paint(){var q=Q(),p=painted;if(!p)return;probe=null;p.x=!!q.hx();q.iso(p.x?p.hot.concat(p.ctx):p.hot.concat(p.ctx,p.far)); /* рентген — только открытый узел, без полупрозрачной машины */
 if(q.hx()){if(window.QXRAY&&QXRAY.sel)each(p.hot,function(m){m.material=QXRAY.sel;probe=m});return}
 function ghost(a){return function(m){var t=m.material;t.transparent=true;t.opacity=a;t.depthWrite=false;if(t.emissive)t.emissiveIntensity=0;t.needsUpdate=true}}
 each(p.ctx,ghost(.22));each(p.far,ghost(.05));
 /* выбранное рисуется последним, поверх полупрозрачного — ничем не затуманено */
 each(p.hot,function(m){var t=m.material,b=m.userData.base;if(b&&b.color&&t.color)t.color.copy(b.color).multiplyScalar(.75).lerp(HOT||(HOT=b.color.clone().setHex(0x14c4b4)),p.k);if(t.emissive){t.emissive.setHex(0x12a89b);t.emissiveIntensity=p.k}
  if(m.userData.qro==null)m.userData.qro=m.renderOrder;m.renderOrder=m.userData.qro+20;t.transparent=true;t.needsUpdate=true;probe=m})
}
function lost(){if(!probe||!painted)return false;var q=Q(),x=!!q.hx();if(x!==painted.x)return true;if(x)return !window.QXRAY||probe.material!==QXRAY.sel;return !!(probe.material.emissive&&Math.abs(probe.material.emissiveIntensity-painted.k)>.001)}
setInterval(function(){if(painted&&P&&P.classList.contains("open")&&lost())paint()},300);
function uniq(a){var s={};return a.filter(function(x){return s[x]?false:(s[x]=1)})}
function sync(){var q=Q();if(!q||!ent())return;var hot=null,ctx=[],k=0;
 if(search)return;
 if(sel){hot=sel.kod;ctx=unit.kod.filter(function(c){return hot.indexOf(c)<0});k=.7}
 else if(unit){hot=fix?[].concat.apply([],unit.it.filter(function(I){return I.hw}).map(function(I){return I.kod})):unit.kod;if(fix){var hs={};hot.forEach(function(c){hs[c]=1});ctx=unit.kod.filter(function(c){return !hs[c]})}k=.45}
 else if(sys)hot=uniq([].concat.apply([],sys.un.map(function(U){return U.it.reduce(function(a,I){return fix&&!I.hw?a:a.concat(I.kod)},[])})));
 var key=(sel?"d"+sel.id:unit?"u"+unit.id:sys?"s"+sys.name:"")+(fix?"f":"");if(key===lastKey)return;lastKey=key;
 try{unpaint();q.ba();hot=(hot||[]).filter(function(c){return ENT[c]});if(!hot.length)return;
  if(k){var s={};hot.concat(ctx).forEach(function(c){s[c]=1});var far=BIG.filter(function(c){return !s[c]});
   painted={hot:hot,ctx:ctx,far:far,k:k,x:false};
   each(far,function(m){m.raycast=function(){};ghosts.push(m)});paint()}
  else q.iso(hot);
  window.QNDET=!!sel;window.QNMIN=sel?260:0;q.fo(new Set(hot));window.QNDET=false;window.QNMIN=0}catch(e){}}
function xrBtn(){var b=P&&P.querySelector("[data-xr]"),q=Q();if(b&&q&&q.hx)b.setAttribute("aria-pressed",q.hx()?"true":"false")}
/* ---------- отрисовка ---------- */
function tag(U){return U.vid?'<span class="tag">'+esc(U.vid)+'</span>':'<span class="tag gr">группа</span>'}
function line(cls,attr,ic,name,sd,sub,end){return '<button class="row '+cls+'" '+attr+'><span class="mk">'+icon(ic,cls.indexOf("part")>=0?15:19)+'</span><span class="w">'+esc(name)+(sd?' <span class="sd">· '+esc(sd)+'</span>':'')+(sub||"")+'</span>'+(end||"")+'</button>'}
function small(t,c){return '<small'+(c?' class="'+c+'"':'')+'>'+esc(t)+'</small>'}
function nsub(r){return r.nomer.length?'<small class="nn">'+esc(r.nomer.join(" / "))+(okd(r)?"":'<i> · уточняется</i>')+'</small>':small("номер уточняется","no0")}
function cnt(U){var n=0;U.it.forEach(function(I){if(!fix||I.hw)n+=I.q});return n}
function unitRow(U,attr,where){var n=cnt(U),t=where||(n?n+" шт. внутри":"агрегат целиком");return line("unit",attr||'data-unit="'+U.id+'"',"asm",U.name,U.vid?side(U.name,U.r.storona):"",(U.r.nomer.length?nsub(U.r):"")+small(t),tag(U))}
function hwIcon(I){return I.hw?(/^(Гайк|Шайб|Пистон|Клипс|Хомут|Заклёпк|Контргайк)/.test(I.r.detal)?"nut":"bolt"):"part"}
function partRow(I,attr,where){return line("part"+(I===sel&&!where?" on":""),attr||'data-part="'+I.id+'"',hwIcon(I),I.r.detal,side(I.r.detal,I.r.storona),nsub(I.r)+(where?small(where):""),I.q>1?'<span class="c q">'+fmt(I.q)+' шт.</span>':"")}
function num(n){return '<div class="num"><b>'+esc(n)+'</b><button class="cp" data-copy="'+esc(n)+'">'+icon("copy",16)+'<span>Скопировать</span></button></div>'}
function nums(r,grp){return r.nomer.map(num).join("")+
  (grp&&!r.nomer.length?"":okd(r)?'<p class="st1">номер подтверждён</p>':'<p class="st0">номер уточняется</p>')}
function acts(I){var k=okey(I),on=window.QO&&QO.has&&QO.has(k);return '<div class="acts"><button data-shop="1">Магазин</button><button data-order="1" class="'+(on?"on":"")+'">'+(on?"✓ В заказе":"+ В заказ")+'</button></div>'}
function okey(I){return I?"m:"+(I.kod[0]||"i"+I.id):"u:"+unit.name}
function unitCard(){var r=unit.r,h='<div class="card uc"><div class="th">'+icon("asm",20)+'<span class="e">'+(unit.vid==="комплект"?"Комплект":unit.vid?"Узел":"Группа деталей, своего номера нет")+'</span>'+tag(unit)+'</div>'+nums(r,true);
 if(r.prim)h+='<p class="help">'+esc(r.prim)+'</p>';if(!unit.it.length)h+='<p class="help">Детали агрегата разложены по узлам этой системы.</p>';
 if(r.nomer.length&&!sel)h+=acts(null);
 return h+(sel?'<button class="full" data-whole="1">Показать весь узел</button>':'')+'</div>'}
function partCard(I){var h='<div class="card pc">'+nums(I.r);
 if(!I.r.nomer.length&&unit.r.nomer.length)h+='<p class="help">'+(unit.vid==="комплект"?"Входит в комплект":"Входит в узел в сборе")+':</p>'+unit.r.nomer.map(num).join("");
 if(I.r.prim)h+='<p class="help">'+esc(I.r.prim)+'</p>';if(!I.kod.length)h+='<p class="help">Этой позиции нет на 3D-модели — только в каталоге.</p>';
 return h+acts(I)+'</div>'}
function bar(t,e){return '<div class="bar"><span class="s">'+esc(t)+'</span>'+(e?'<span class="m">'+esc(e)+'</span>':"")+'</div>'}
function crumbs(){if(search||!sys)return "";var a=['<button data-home="1">Все системы</button>'];if(unit)a.push('<button data-sys="'+SYS.indexOf(sys)+'">'+esc(sys.name)+'</button>');return '<div class="crumbs">'+a.join(icon("right",12))+'</div>'}
function heading(){var t=search?"Результаты":unit?unit.name:sys?sys.name:fix?"Крепёж":"Системы",n=search?hits.length:sys?sys.un.filter(cnt2).length:SYS.length;
 var c=search?fmt(n):unit?fmt(cnt(unit))+" шт.":sys?n+" "+plural(n,"узел","узла","узлов"):n+" систем";
 return crumbs()+'<div class="heading">'+(search||sys?'<button class="bk" data-back="1" aria-label="Назад">'+icon("back",19)+'</button>':'')+'<h1>'+esc(t)+'</h1><span class="cnt">'+esc(c)+'</span></div>'}
function cnt2(U){return !fix||cnt(U)>0}
function listing(){
 if(search){if(!hits.length)return '<p class="help">Совпадений нет. Ищите по номеру, названию или размеру: «410110092R», «суппорт», «M8 × 1,25».</p>';
  return hits.slice(0,lim).map(function(h,i){var a='data-hit="'+i+'"';return h.i?partRow(h.i,a,h.u.sys.name+" › "+h.u.name):unitRow(h.u,a,h.u.sys.name)}).join("")+(lim<hits.length?'<button class="full" data-more="1">Показать ещё '+Math.min(60,hits.length-lim)+'</button>':"")}
 if(unit){var a=unit.it.filter(function(I){return !I.hw}),b=unit.it.filter(function(I){return I.hw});function L(x){return x.map(function(I){return partRow(I)+(I===sel?partCard(I):"")}).join("")}
  return unitCard()+(a.length&&!fix?bar("Детали",a.length+" "+plural(a.length,"строка","строки","строк"))+L(a):"")+(b.length?bar("Крепёж")+L(b):"")}
 if(sys)return sys.un.filter(cnt2).map(function(U){return unitRow(U)}).join("")||'<p class="notice">Здесь отдельного крепежа нет.</p>';
 return SYS.map(function(S,i){var n=S.un.filter(cnt2).length;return line("sys",'data-sys="'+i+'"',S.ic,S.name,"",small(n+" "+plural(n,"узел","узла","узлов")),'<span class="ar">'+icon("right",15)+'</span>')}).join("")}
function draw(sc){if(!P||!P.classList.contains("open"))return;if(!T){content.innerHTML='<p class="help">Загружаю каталог…</p>';place();load(function(){fromHash();draw()});return}
 where.innerHTML=heading();content.innerHTML=listing();content.scrollTop=sc||0;
 tabT.setAttribute("aria-pressed",String(!fix));tabF.setAttribute("aria-pressed",String(fix));clr.style.display=search?"":"none";place();sync()}
/* ---------- скопировать (iPhone: Clipboard API по нажатию, иначе — через выделение) ---------- */
function oldCopy(t){var a=document.createElement("textarea");a.value=t;a.readOnly=true;a.contentEditable="true";a.style.cssText="position:fixed;left:0;top:0;width:1px;height:1px;opacity:.01;font-size:16px";document.body.append(a);var ok=false;
 try{a.focus({preventScroll:true});a.select();a.setSelectionRange(0,t.length);ok=document.execCommand("copy")}catch(e){}a.remove();return ok}
function copy(t,b){var s=b.querySelector("span")||b,was=b.dataset.was||(b.dataset.was=s.textContent);function done(ok){b.classList.toggle("ok",ok);s.textContent=ok?"Скопировано":"Не вышло";clearTimeout(b._t);b._t=setTimeout(function(){b.classList.remove("ok");s.textContent=was},1500)}
 if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(function(){done(true)},function(){done(oldCopy(t))});else done(oldCopy(t))}
/* ---------- раскладка ---------- */
function shown(e){if(!e)return false;var s=getComputedStyle(e);return s.display!=="none"&&s.visibility!=="hidden"}
function place(){if(!P||!P.classList.contains("open"))return;var H=innerHeight;
 /* телефон: меню снизу от большого круга (47% экрана), над ним машина целиком при любом повороте (focus.js sfit); список прокручивается пальцем */
 if(phone()){P.style.top=Math.round(H*0.53)+"px";P.style.bottom="0px";return}
 var top=14,bot=H-14,lb=$("ls");if(shown(lb))top=lb.getBoundingClientRect().bottom+10;else{var hd=document.querySelector("header");if(shown(hd))top=hd.getBoundingClientRect().bottom+10}
 var b=$("bar");if(shown(b)){var r=b.getBoundingClientRect();if(r.left<P.getBoundingClientRect().right+4)bot=r.top-10}
 P.style.top=Math.round(top)+"px";P.style.bottom=Math.round(H-bot)+"px"}
function hideInfo(){var i=$("info");if(i&&i.style.display!=="none")i.style.display="none";document.body.classList.remove("sheet")}
function code(){var m=/[#&]d=([^&]+)/.exec(location.hash);return m?decodeURIComponent(m[1]):null}
function pick(I){if(fix&&!I.hw)fix=false;noSearch();sys=I.u.sys;unit=I.u;sel=I}
function fromHash(){var I=BY[code()];if(I)pick(I);return I}
function open(on){if(!P)return;xrBtn();P.classList.toggle("open",on);document.body.classList.toggle("qnav",on);if(ls)ls.classList.toggle("on",on);
 if(on){hideInfo();lastKey="?";var I=T&&fromHash();draw(I?0:content.scrollTop);if(I)reveal()}
 else{lastKey="";unpaint();try{Q().ba()}catch(e){}}
 if(window.QFOC&&QFOC.menu)QFOC.menu(on);else if(window.QFOC&&QFOC.fitAll)setTimeout(function(){QFOC.fitAll(false,true)},30)}
/* деталь выбрали на самой модели — открыть её строку в меню */
function fromModel(p){var I=BY[p];if(!I)return;hideInfo();keep();pick(I);lastKey="?";draw(0);reveal()}
function shop(r,nm){var C=window.QCAR||{},n=r.nomer[0];window.open("https://www.google.com/search?tbm=shop&q="+encodeURIComponent(n?n+" "+(C.shop||""):nm+" "+(C.shopName||"")),"_blank","noopener")}
addEventListener("DOMContentLoaded",function(){
 P=el("div");P.id="qnav";P.innerHTML='<div class="qtop"><label class="qs">'+icon("search",18)+'<input type="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Номер или название" aria-label="Поиск по номеру и названию"><button class="clr" aria-label="Очистить">'+icon("x",16)+'</button></label>'+
  '<button class="qx" aria-label="Закрыть меню">'+icon("x",18)+'</button><nav class="tabs"><button data-tab="tree">По узлам</button><button data-tab="fix">Крепёж</button><button data-xr="1" aria-pressed="false">Рентген</button></nav></div><div class="where"></div><div class="list"></div>';
 document.body.append(P);content=P.querySelector(".list");where=P.querySelector(".where");qi=P.querySelector("input");clr=P.querySelector(".clr");tabT=P.querySelector("[data-tab=tree]");tabF=P.querySelector("[data-tab=fix]");ls=$("ls");
 qi.addEventListener("input",function(){if(T)userSearch(qi.value)});
 function hit(h){keep();if(fix&&!(h.i&&h.i.hw))fix=false;var s=h.u.sys;noSearch();sys=s;unit=h.u;sel=h.i;lastKey="?";draw(0);if(sel)reveal()}
 qi.addEventListener("keydown",function(e){if(e.key==="Enter"){qi.blur();if(hits.length)hit(hits[0])}});
 clr.onclick=function(e){e.preventDefault();qi.value="";userSearch("")};
 P.querySelector(".qx").onclick=function(){open(false)};
 P.addEventListener("click",function(e){var b=e.target.closest("button");if(!b||!P.contains(b)||!T)return;var a=b.dataset;
  if(a.copy){copy(a.copy,b);return}
  if(a.xr){var x=document.getElementById("xr");if(x)x.click();xrBtn();setTimeout(paint,0);return}
  if(a.tab){var f=a.tab==="fix";if(search)noSearch();if(f!==fix){fix=f;if(unit&&fix&&!cnt(unit))unit=null;if(sel&&fix&&!sel.hw)sel=null}draw(0);return}
  if(a.back){back();return}
  if(a.home){go(null,null,null);return}
  if(a.sys!=null){go(SYS[+a.sys],null,null);return}
  if(a.unit!=null){go(sys,UN[+a.unit],null);return}
  if(a.whole){sel=null;draw(0);return}
  if(a.part!=null){var I=IT[+a.part];sel=sel===I?null:I;draw(content.scrollTop);if(sel)reveal();return}
  if(a.hit!=null){qi.blur();hit(hits[+a.hit]);return}
  if(a.more){lim+=60;draw(content.scrollTop);return}
  if(a.shop){if(sel)shop(sel.r,full(sel));else shop(unit.r,unit.name);return}
  if(a.order){if(!window.QO||!QO.add)return;var r=sel?sel.r:unit.r;QO.add({n:okey(sel),name:sel?full(sel):unit.name+" ("+(unit.vid||"узел")+")",code:sel?sel.kod[0]||"":"",oe:r.nomer.slice(),alt:"",q:sel?sel.q:1});draw(content.scrollTop);return}});
 document.addEventListener("click",function(e){var b=e.target&&e.target.closest&&e.target.closest("#ls");if(!b)return;e.stopImmediatePropagation();e.preventDefault();open(!P.classList.contains("open"))},true);
 addEventListener("keydown",function(e){if(e.key==="Escape"&&P.classList.contains("open")&&e.target!==qi&&(search||sys))back()});
 var t=0;addEventListener("resize",function(){clearTimeout(t);t=setTimeout(place,100)});
 var info=$("info");if(info)new MutationObserver(function(){if(!P.classList.contains("open")||info.style.display==="none")return;var c=code();if(c)fromModel(c)}).observe(info,{attributes:true,attributeFilter:["style"]});
});
/* карточка детали на модели (ui.js) берёт номера из той же таблицы */
window.QNAV={open:open,copy:copy,find:function(c,cb){load(function(){var I=BY[c];cb(I?{r:I.r,u:I.u.r,vid:I.u.vid,uz:I.u.name,ok:okd(I.r),uok:okd(I.u.r)}:null)})},state:function(){return {sistema:sys&&sys.name,uzel:unit&&unit.name,detal:sel&&full(sel),fix:fix,search:search,hot:painted?painted.hot.length:0,ctx:painted?painted.ctx.length:0,far:painted?painted.far.length:0,hits:hits.length}}};
})();
