/* Общий интерфейс гаража (для всех машин):
   1) стеклянные кнопки со свечением;
   2) шапка: название машины, под ним годы и комплектация — по нажатию список всех машин гаража;
   3) внизу три кнопки: Разобрать, Детали, Ещё (остальное — в «Ещё»);
   4) карточка детали внизу: название, заводские номера, «Магазин», «В заказ», «Подробнее». */
(function(){
var C=window.QCAR||{};
function phone(){return matchMedia("(max-width:640px),(max-height:500px)").matches}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
var G='button:not(.hd):not(.lnk):not(.x)';
var css=el("style");css.textContent=
/* ---- стекло ---- */
":root{--pan:rgba(14,30,62,.58);--glass:linear-gradient(180deg,rgba(170,210,255,.30),rgba(80,120,210,.16) 55%,rgba(60,90,190,.24))}"+
G+"{position:relative;overflow:hidden;color:#f2f7ff;background:var(--glass);border:1px solid rgba(175,215,255,.55);border-radius:14px;"+
"box-shadow:inset 0 1px 0 rgba(255,255,255,.42),inset 0 -1px 0 rgba(140,190,255,.25),0 0 14px rgba(90,170,255,.28),0 6px 16px rgba(0,0,0,.30);text-shadow:0 0 10px rgba(160,210,255,.6);"+
"transition:box-shadow .25s,border-color .25s,background .25s,transform .12s;-webkit-tap-highlight-color:transparent}"+
G+"::after{content:'';position:absolute;left:16%;right:16%;bottom:0;height:2px;border-radius:2px;background:linear-gradient(90deg,transparent,#5fd0ff,#b48cff,transparent);opacity:.9;box-shadow:0 0 12px #4fc3ff,0 0 4px #b48cff;transition:opacity .25s,left .25s,right .25s;pointer-events:none}"+
/* контур кнопки: по рамке медленно течёт перелив (без мигания) */
G+"::before{content:'';position:absolute;inset:0;border-radius:inherit;padding:1.2px;pointer-events:none;background:linear-gradient(90deg,rgba(95,208,255,.15),rgba(95,208,255,.85),rgba(255,255,255,.9),rgba(180,140,255,.85),rgba(95,208,255,.15),rgba(95,208,255,.15));background-size:300% 100%;animation:none;background-position:50% 0;"+
"-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0)}"+
"@media (hover:hover){"+G+":hover{border-color:rgba(130,210,255,.7);box-shadow:inset 0 1px 0 rgba(255,255,255,.34),0 0 18px rgba(80,170,255,.42),0 6px 16px rgba(0,0,0,.32)}"+G+":hover::after{opacity:1;left:6%;right:6%}}"+
G+":active{transform:scale(.97)}"+
G+".on{background:linear-gradient(180deg,rgba(80,230,220,.40),rgba(40,140,200,.26));border-color:rgba(120,240,230,.9);color:#fff;box-shadow:0 0 22px rgba(56,225,208,.5),inset 0 1px 0 rgba(255,255,255,.4)}"+
G+".on::after{opacity:1;left:4%;right:4%;background:linear-gradient(90deg,transparent,#5ff,#fff,#5ff,transparent)}"+
"@keyframes qglow{0%{box-shadow:0 0 0 rgba(80,200,255,0),inset 0 0 0 rgba(120,210,255,0)}35%{box-shadow:0 0 30px rgba(80,200,255,.85),inset 0 0 16px rgba(120,210,255,.4)}100%{box-shadow:0 0 0 rgba(80,200,255,0),inset 0 0 0 rgba(120,210,255,0)}}"+
"@keyframes qsweep{from{left:-70%}to{left:125%}}"+

"#bar,#info,#list,#ordp,#stop,#morep,#carsel{background:var(--pan);border:1px solid rgba(150,195,255,.22);box-shadow:inset 0 1px 0 rgba(255,255,255,.10),0 10px 30px rgba(0,0,0,.35);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}"+
/* ---- шапка ---- */
"header{text-align:center}header p{display:none!important}header h1{margin:0;font-size:inherit;display:flex;justify-content:center}"+
"#modelb{pointer-events:auto;min-height:60px;padding:0 30px;border-radius:999px;display:inline-flex;align-items:center;gap:10px}"+
"#modelb .tt{font-family:'Avenir Next','Montserrat','Futura','Segoe UI',system-ui,sans-serif;font-size:25px;font-weight:700;letter-spacing:3px;text-transform:uppercase;text-shadow:none;"+
"background:linear-gradient(100deg,#ffffff 0%,#9feaff 22%,#ffffff 40%,#c9b0ff 62%,#ffffff 80%,#9feaff 100%);background-size:300% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;"+
"filter:drop-shadow(0 0 8px rgba(120,200,255,.55));animation:qshine 6s linear infinite}"+
"#modelb .ar{font-size:14px;color:#bfe6ff}@keyframes qshine{from{background-position:0% 50%}to{background-position:300% 50%}}"+
"#hsel{display:flex;justify-content:center;gap:8px;margin-top:10px;pointer-events:auto}#hsel button{min-height:38px;padding:0 16px;font-size:14px;border-radius:999px}"+
"#carsel{position:fixed;top:122px;left:50%;transform:translateX(-50%);width:min(380px,calc(100% - 24px));max-height:calc(100% - 220px);overflow:auto;border-radius:16px;padding:10px;display:none;z-index:8}"+
"#carsel.open{display:block}#carsel .g{color:var(--acc);font-size:13px;margin:6px 4px}#carsel button{display:block;width:100%;text-align:left;margin-top:6px;font-size:14px;min-height:44px;padding:6px 12px;line-height:1.3}"+
"#carsel button small{display:block;color:var(--mut);font-size:12px}"+
/* ---- три кнопки внизу ---- */
"#bar{display:grid!important;grid-template-columns:repeat(3,1fr);gap:9px;width:min(540px,calc(100% - 24px))!important;padding:10px!important;border-radius:24px}#bar>label{display:none!important}"+
"#bar>button{min-width:0;padding:0 8px;border-radius:999px;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}"+
/* Детали — слева, Ремонты и Заказ — справа, под названием машины */
".side{position:fixed!important;top:var(--sb,130px);z-index:6;min-height:44px;padding:0 18px;border-radius:999px;font-weight:500}#ls.side{left:14px}#rem.side{right:14px}"+
"#ordfab{top:calc(var(--sb,130px) + 54px)!important;right:14px!important;border-radius:999px!important}"+
"#ordp{top:calc(var(--sb,130px) + 108px)!important}#stop{top:calc(var(--sb,130px) + 54px)!important;left:auto!important;right:14px!important}"+
/* больше свечения: кнопки «дышат» светом */
"@keyframes qline{from{background-position:0% 0}to{background-position:200% 0}}"+
"#bar>button::after,.side::after,#modelb::after,#hsel button::after{background:linear-gradient(90deg,transparent,#5fd0ff,#ffffff,#b48cff,#5fd0ff,transparent);background-size:200% 100%;animation:none;background-position:50% 0}"+
"body.sheet header{display:block!important}body.sheet #bar{display:grid!important}"+
/* ---- карточка детали внизу ---- */
"#info{top:auto!important;bottom:calc(max(14px,env(safe-area-inset-bottom)) + var(--bh,120px) + 8px)!important;left:50%!important;right:auto!important;transform:translateX(-50%);width:min(600px,calc(100% - 24px))!important;border-radius:16px!important;border-bottom:1px solid rgba(150,195,255,.22)!important;padding:4px 14px 12px!important;max-height:min(62%,calc(100% - 230px))!important}"+
"#info .hd{display:block!important;width:100%;min-height:26px;padding:0;background:transparent;border:0;position:relative}"+
"#info .hd::before{content:'';position:absolute;left:50%;top:8px;width:44px;height:5px;margin-left:-22px;border-radius:3px;background:#3a5a8a}#info .hd::after{content:''!important}"+
"#info{z-index:7}#info .x{top:2px}#info.min{overflow:hidden}"+
"#info.min>*:not(b):not(.x):not(.hd):not(.qtop){display:none!important}"+
"#info .qtop{margin-top:4px}#info .qtop .oe{display:flex;flex-wrap:wrap;gap:6px;margin-top:4px}"+
"#info .qtop .num{min-height:34px;padding:0 9px;font:13px ui-monospace,SFMono-Regular,Menlo,monospace;border-radius:10px}#info .qtop .num.ok{background:var(--acc);color:#04201d}"+
"#info .qtop .qr{display:flex;gap:8px;margin-top:8px}#info .qtop .qr button{flex:1 1 0;min-height:40px;margin:0;font-size:14px;border-radius:999px}"+
"#info .qtop .nr{display:flex;align-items:center;gap:10px;margin-top:6px}#info .qtop .nr b{flex:1;font-size:20px;letter-spacing:.5px;color:#fff;padding:0;-webkit-user-select:all;user-select:all}#info .qtop .cpb{min-height:38px;min-width:124px;margin:0;font-size:14px;border-radius:12px}#info .qtop .cpb.ok{background:var(--acc);color:#04201d}"+
"#info .qtop .cm{color:var(--mut);font-size:12px;margin-top:3px}#info:not(.min) .qtop .more{display:none}"+
"@media (max-width:640px),(max-height:500px){#modelb{min-height:52px;padding:0 22px}#modelb .tt{font-size:20px;letter-spacing:2px}.side{padding:0 14px;min-height:40px}#ls.side{left:10px}#rem.side,#ordfab,#stop{right:10px!important}#bar{gap:7px;padding:8px!important}#bar>button{font-size:13px;padding:0 4px;letter-spacing:-.1px}"+
"#info{width:calc(100% - 24px)!important;max-height:min(60%,calc(100% - 200px))!important}}";
document.head.append(css);
/* свечение при нажатии */

/* ---------- шапка: машина, годы, комплектация ---------- */
var CARS=null;
function head(){if(C.title)document.title=C.title;var h=document.querySelector("header h1");if(!h)return;
 var mb=el("button");mb.append(el("span","tt",C.short||C.name||""),el("span","ar","▾")),cb=el("button",null,[C.years,C.config].filter(Boolean).join(" · ")+" ▾");mb.id="modelb";cb.id="cfgb";
 h.textContent="";h.append(mb);var row=el("div");row.id="hsel";row.append(cb);h.after(row);
 var pan=el("div");pan.id="carsel";document.body.append(pan);var mode="";
 function all(){return (CARS&&CARS.cars)||[{id:C.id,model:C.short,years:C.years,config:C.config}]}
 function go(c){if(c.id===C.id){pan.classList.remove("open");return}var u=new URL(location.href);u.search="?car="+encodeURIComponent(c.id);u.hash="";location.href=u.toString()}
 function draw(){pan.innerHTML="";var L=all(),me=(L.find(function(c){return c.id===C.id})||{}).model||C.short;
  if(mode==="model"){pan.append(el("div","g","Машины"));var seen={};L.forEach(function(c){var m=c.model||c.name;if(seen[m])return;seen[m]=1;
    var b=el("button",null,m),n=L.filter(function(x){return (x.model||x.name)===m}).length;b.append(el("small",null,n===1?"1 комплектация":n+" комплектаций"));if(m===me)b.classList.add("on");
    b.onclick=function(){go(m===me?{id:C.id}:L.find(function(x){return (x.model||x.name)===m}))};pan.append(b)})}
  else{pan.append(el("div","g","Комплектация · "+me));L.filter(function(c){return (c.model||c.name)===me}).forEach(function(c){var b=el("button",null,[c.years,c.config].filter(Boolean).join(" · "));
    var s=el("small",null,[c.engine,c.gearbox].filter(Boolean).join(" · "));if(s.textContent)b.append(s);if(c.id===C.id)b.classList.add("on");b.onclick=function(){go(c)};pan.append(b)})}}
 function tog(m){if(pan.classList.contains("open")&&mode===m){pan.classList.remove("open");return}mode=m;draw();pan.style.top=Math.round(row.getBoundingClientRect().bottom+8)+"px";pan.classList.add("open");
  if(!CARS)fetch("cars.json?v=3",{cache:"no-cache"}).then(function(r){return r.json()}).then(function(j){CARS=j;draw()}).catch(function(){})}
 mb.onclick=function(){tog("model")};cb.onclick=function(){tog("cfg")};
 document.addEventListener("pointerdown",function(e){if(pan.classList.contains("open")&&!e.target.closest("#carsel,#hsel,#modelb"))pan.classList.remove("open")},true)}
head();
/* ---------- три кнопки внизу ---------- */
function setupBar(){var bar=document.getElementById("bar");if(!bar||bar.dataset.ui)return;bar.dataset.ui=1;
 var ORDER=["go","kz","xr","dr","crk","kpb","kpg"],busy=false;
 function arrange(){if(busy)return;busy=true;
  var want=ORDER.map(function(id){return document.getElementById(id)}).filter(Boolean),cur=Array.from(bar.children).filter(function(c){return c.tagName!=="LABEL"});
  if(want.length!==cur.length||want.some(function(e,i){return cur[i]!==e}))want.forEach(function(e){bar.append(e)});
  [["ls","side"],["rem","side"]].forEach(function(x){var e=document.getElementById(x[0]);if(e&&e.parentNode!==document.body){document.body.append(e)}if(e)e.classList.add(x[1])});
  var rs=document.getElementById("rs");if(rs){if(rs.parentNode!==document.body)document.body.append(rs);rs.style.display="none"}
  Array.from(bar.children).forEach(function(c){if(c.tagName!=="LABEL"&&ORDER.indexOf(c.id)<0)document.body.append(c)});
  busy=false;place()}
 new MutationObserver(arrange).observe(bar,{childList:true});arrange();
 var hc=new MutationObserver(function(){var h=document.getElementById("hdchip");if(h)h.remove()});hc.observe(document.body,{childList:true})}
/* где стоят «Детали»/«Ремонты» и карточка — по высоте шапки и нижней панели */
function place(){var hd=document.querySelector("header"),bar=document.getElementById("bar"),R=document.documentElement.style;
 if(hd){var hs=document.getElementById("hsel"),b=(hs||hd).getBoundingClientRect().bottom;R.setProperty("--sb",Math.round(b+12)+"px")}
 if(bar)R.setProperty("--bh",Math.round(bar.getBoundingClientRect().height)+"px")}
addEventListener("resize",function(){setTimeout(place,50)});
/* ---------- верх карточки ---------- */
function partKey(){var m=/[#&]d=([^&]+)/.exec(location.hash);return m?decodeURIComponent(m[1]):null}
function top(){var info=document.getElementById("info");if(!info||info.style.display==="none")return;var P=partKey();if(!P)return;
 var old=info.querySelector(".qtop");if(old&&old.dataset.p===P)return;if(old)old.remove();
 var b=info.querySelector(":scope>b");if(!b)return;
 if(!window.QNAV||!QNAV.find)return;
 var box=el("div","qtop");box.dataset.p=P;b.after(box);
 QNAV.find(P,function(f){if(!box.isConnected)return;fill(box,P,b,info,f)})}
/* номера — из таблицы cars/<машина>/nomera.json, как в меню «Детали» */
function fill(box,P,b,info,f){
 var own=f&&f.r.nomer.length,r=own?f.r:f&&f.u.nomer&&f.u.nomer.length?f.u:null,L=r?r.nomer:[],ok=own?f.ok:!!(r&&f.uok);
 if(r&&!own)box.append(el("div","cm",(f.vid==="комплект"?"Комплект: ":"Узел в сборе: ")+f.uz));
 L.slice(0,3).forEach(function(n){var d=el("div","nr"),c=el("button","cpb","Скопировать");c.onclick=function(){QNAV.copy(n,c)};d.append(el("b",null,n),c);box.append(d)});
 box.append(el("div","cm",ok?"номер подтверждён":"номер уточняется"));
 var row=el("div","qr");
 var shop=el("button",null,"Магазин");shop.onclick=function(){var n=L[0]||"";var q=n?n+" "+(C.shop||""):(b.textContent+" "+(C.shopName||""));window.open("https://www.google.com/search?tbm=shop&q="+encodeURIComponent(q),"_blank","noopener")};row.append(shop);
 if(window.QO){var k="m:"+P,o=el("button",null,"");function st(){var h=QO.has(k);o.textContent=h?"✓ В заказе":"+ В заказ";o.classList.toggle("on",h)}st();o.onclick=function(){QO.add({n:k,name:b.textContent+(r&&!own?" ("+(f.vid||"узел")+": "+f.uz+")":""),code:P,oe:L.slice(),alt:"",q:1});st()};row.append(o)}
 var mo=el("button","more","Подробнее");mo.onclick=function(){info.classList.remove("min")};row.append(mo);
 box.append(row)}
addEventListener("DOMContentLoaded",function(){setTimeout(setupBar,0);setTimeout(place,300);if(window.ResizeObserver){var ro=new ResizeObserver(place);setTimeout(function(){var b=document.getElementById("bar"),h=document.querySelector("header");if(b)ro.observe(b);if(h)ro.observe(h)},0)}
 var info=document.getElementById("info");if(info)new MutationObserver(function(){top()}).observe(info,{childList:true,attributes:true,attributeFilter:["style"]});
 addEventListener("hashchange",function(){setTimeout(top,50)})});
})();
