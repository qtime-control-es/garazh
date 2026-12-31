/* Меню «Детали» — каталог по образцу QTime Garage: поиск, вкладки «По узлам» / «Крепёж», системы со значками и количеством,
   путь (хлебные крошки), «Назад», в узле — разделы «Детали» и «Крепёж» (по типам). Выбор детали — деталь на 3D-модели,
   её карточка (заводские номера, Магазин, В заказ) — внутри меню. Данные — детали этой машины (все строки связаны с моделью).
   ПК — панель слева; телефон — нижняя панель, модель над ней. */
(function(){
var P,content,where,qi,clr,tabT,tabF,ls,infoHome=null;
var st={tab:"tree",sys:-1,unit:null,type:null,part:null,q:"",lim:60},trail=[];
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
"#qnav .tabs{grid-column:1/-1;display:grid;grid-template-columns:1fr 1fr;padding:4px;height:44px;border-radius:12px;background:rgba(255,255,255,.06)}"+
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
"@media (hover:hover){#qnav .row:hover .w,#qnav .row:hover .ar{color:#7ff3e6}}"+
/* у кнопок меню — без стеклянных переливов общих кнопок */
"#qnav .qtop button::before,#qnav .qtop button::after,#qnav .where button::before,#qnav .where button::after,#qnav .list>button::before,#qnav .list>button::after,#qnav .bar button::before,#qnav .bar button::after{content:none!important;display:none!important}"+
/* карточка детали внутри меню */
"#qnav #info{position:static!important;transform:none!important;width:auto!important;max-height:none!important;left:auto!important;right:auto!important;top:auto!important;bottom:auto!important;"+
"margin:10px 0 0!important;padding:0!important;border:0!important;border-radius:0!important;background:transparent!important;box-shadow:none!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;overflow:visible!important}"+
"#qnav #info>b,#qnav #info .hd,#qnav #info>.x,#qnav #info>.lnk{display:none!important}#qnav #info .qtop{margin-top:0;padding:0;display:block}"+
/* телефон: нижняя панель, модель над ней; шапка и нижние кнопки на время меню прячутся */
"@media (max-width:640px),(max-height:500px){#qnav{left:0;right:0;width:auto;border-radius:20px 20px 0 0;border-bottom:0;padding-bottom:env(safe-area-inset-bottom)}"+
"#qnav .qtop{padding:10px 12px 0}#qnav .where,#qnav .list{padding-left:12px;padding-right:12px}#qnav .heading h1{font-size:17px}#qnav button.row{min-height:48px}"+
"body.qnav header,body.qnav #bar,body.qnav .side,body.qnav #ordfab,body.qnav #ordp,body.qnav #stop{display:none!important}}";
document.head.append(css);
/* ---------- данные: системы → узлы → детали этой машины ---------- */
var FT=[["Болты",/^болт/i,"bolt"],["Гайки",/^гайк/i,"nut"],["Винты",/^винт/i,"bolt"],["Шпильки",/^шпильк/i,"bolt"],["Шайбы",/^шайб/i,"nut"],["Саморезы",/^самор/i,"bolt"],["Шурупы",/^шуруп/i,"bolt"],
 ["Пистоны",/^пистон/i,"nut"],["Заклёпки",/^закл[её]пк/i,"nut"],["Штифты",/^штифт/i,"bolt"],["Шплинты",/^шплинт/i,"bolt"],["Клипсы",/^клипс/i,"nut"],["Хомуты",/^хомут/i,"nut"]];
var D=null;
function norm(s){return String(s).toLowerCase().replace(/ё/g,"е").replace(/[^0-9a-zа-я]+/g," ")}
function ulab(k,s){if(!k)return "";var X=(window.QCAR&&QCAR.unitX)||{};return X[k+"@"+s]||(window.QSY&&QSY.u&&QSY.u[k])||Q().cr(k)}
function data(){if(D)return D;var q=Q(),L=q.lr(),pl=q.pl(),of={},kids={},lab={},sys={};
 L.forEach(function(e){kids[e.g.name]=0});L.forEach(function(e){if(e.par&&kids.hasOwnProperty(e.par))kids[e.par]++});
 L.forEach(function(e){var n=e.g.name;of[n]=e.par?e.par:(kids[n]>0?n:null)});
 pl.forEach(function(n){lab[n]=q.cr(n);sys[n]=q.ua(n)});
 var ft={};pl.forEach(function(n){for(var i=0;i<FT.length;i++)if(FT[i][1].test(lab[n])){ft[n]=i;break}});
 D={pl:pl,of:of,lab:lab,sys:sys,ft:ft,keys:(window.QSY&&QSY.list||[]).map(function(s){return s.k}),sysN:q.oa().map(function(s){return s[0]}),norm:{}};
 pl.forEach(function(n){D.norm[n]=norm(lab[n]+" "+n+" "+(D.sysN[sys[n]]||"")+" "+ulab(of[n]||"",sys[n]))});return D}
function sysParts(i){var d=data();return d.pl.filter(function(n){return d.sys[n]===i})}
function cmp(a,b){var d=data();return d.lab[a].localeCompare(d.lab[b],"ru",{numeric:true})}
function scopeParts(){var d=data();if(st.unit!=null)return d.pl.filter(function(n){return d.sys[n]===st.sys&&d.of[n]===st.unit});if(st.sys>=0)return sysParts(st.sys);return d.pl}
function scopeName(){return st.unit!=null?ulab(st.unit,st.sys):st.sys>=0?data().sysN[st.sys]:"Весь автомобиль"}
function typeParts(){var d=data();return scopeParts().filter(function(n){return d.ft[n]===st.type})}
/* ---------- 3D ---------- */
function show(ps){var q=Q();try{q.ba();if(ps&&ps.length&&ps.length<data().pl.length){q.iso(ps);q.fo(new Set(ps))}}catch(e){}}
function scene(){if(st.q)return;show(st.type!=null?typeParts():scopeParts())}
/* ---------- переходы ---------- */
function keep(){trail.push(JSON.parse(JSON.stringify(st)));if(trail.length>40)trail.shift()}
function go(ch,save){if(save!==false)keep();for(var k in ch)st[k]=ch[k];st.part=null;if(st.q){st.q="";qi.value=""}st.lim=60;parkInfo();scene();draw()}
function back(){var s=trail.pop();if(!s){go({sys:-1,unit:null,type:null,tab:"tree"},false);return}st=s;qi.value=st.q||"";
 if(st.part){var p=st.part;st.part=null;pick(p,false)}else{parkInfo();scene();draw()}}
function pick(p,save){if(save!==false)keep();var d=data();st.part=p;if(st.sys<0||d.sys[p]!==st.sys){st.sys=d.sys[p];st.unit=d.of[p];st.type=null}
 try{Q().t0(p)}catch(e){}if(ls)ls.classList.add("on");draw()}
/* карточка детали (#info): в меню — внутри; без меню — на своём месте */
function hostInfo(){var i=$("info");if(!i)return;if(!infoHome)infoHome=i.parentNode;var slot=content.querySelector(".slot");if(slot&&i.parentNode!==slot)slot.append(i);i.classList.remove("min");document.body.classList.remove("sheet")}
function parkInfo(){var i=$("info");if(!i||!infoHome)return;if(i.parentNode!==infoHome)infoHome.append(i);try{if(i.style.display!=="none")Q().ba()}catch(e){}}
/* ---------- отрисовка ---------- */
function row(cls,mk,label,sub,cnt,attrs){return '<button class="row '+(cls||"")+'" '+attrs+'>'+(mk?'<span class="mk">'+icon(mk,19)+'</span>':'')+'<span class="w">'+esc(label)+(sub?'<small>'+esc(sub)+'</small>':'')+'</span>'+(cnt||'')+'<span class="ar">'+icon("right",15)+'</span></button>'}
function cnt(t,q){return '<span class="c'+(q?' q':'')+'">'+esc(t)+'</span>'}
function bar(t,m){return '<div class="bar"><span class="s">'+esc(t)+'</span>'+(m||'')+'</div>'}
function partRow(n,sub){var d=data();return row(n===st.part?"on":"",null,d.lab[n],sub||"",null,'data-p="'+esc(n)+'"')}
function crumbs(){var d=data(),a=[];if(st.q||(st.sys<0&&st.tab==="tree"))return "";
 a.push('<button data-root="1">Все системы</button>');
 if(st.sys>=0&&(st.unit!=null||st.type!=null||st.part||st.tab==="fix"))a.push('<button data-sys="'+st.sys+'">'+esc(d.sysN[st.sys])+'</button>');
 if(st.unit!=null&&(st.type!=null||st.part||st.tab==="fix"))a.push('<button data-cunit="1">'+esc(ulab(st.unit,st.sys))+'</button>');
 if(st.type!=null&&st.part)a.push('<button data-type="'+st.type+'">'+esc(FT[st.type][0])+'</button>');
 if(st.sys<0&&st.tab==="tree"&&!st.part)return "";
 return '<div class="crumbs">'+a.join(icon("right",12))+'</div>'}
var RES=null,RESQ=null;
function results(){if(RESQ===st.q)return RES;RESQ=st.q;var d=data(),q0=norm(st.q).trim(),t=q0.split(/\s+/).filter(Boolean);
 RES=!t.length?[]:d.pl.filter(function(n){var s=d.norm[n];return t.every(function(x){return s.indexOf(x)>=0})});
 RES.sort(function(a,b){var A=norm(d.lab[a]).indexOf(q0)===0?0:1,B=norm(d.lab[b]).indexOf(q0)===0?0:1;return A-B||cmp(a,b)});return RES}
function heading(){var d=data(),top=st.sys<0&&st.tab==="tree"&&!st.q&&!st.part,t,c="";
 if(st.q){var n=results().length;t="Результаты";c=fmt(n)+" "+plural(n,"строка","строки","строк")}
 else if(st.part){t=d.lab[st.part]}
 else if(st.type!=null){t=FT[st.type][0];c=fmt(typeParts().length)+" шт."}
 else if(st.tab==="fix"){t="Крепёж";c=fmt(scopeParts().filter(function(n){return d.ft[n]!=null}).length)+" шт."}
 else if(st.unit!=null){t=ulab(st.unit,st.sys);c=fmt(scopeParts().length)+" поз."}
 else if(st.sys>=0){t=d.sysN[st.sys];c=fmt(scopeParts().length)+" поз."}
 else{t="Запчасти";c=d.sysN.filter(function(_,i){return sysParts(i).length}).length+" систем · "+fmt(d.pl.length)+" поз."}
 return crumbs()+'<div class="heading">'+(!top?'<button class="bk" data-back="1" aria-label="Назад">'+icon("back",19)+'</button>':'')+'<h1>'+esc(t)+'</h1><span class="cnt">'+esc(c)+'</span></div>'}
function fixTypes(ps){var d=data(),c={};ps.forEach(function(n){var i=d.ft[n];if(i!=null)(c[i]=c[i]||[]).push(n)});return Object.keys(c).map(Number).sort(function(a,b){return a-b}).map(function(i){return {i:i,ps:c[i]}})}
function typeRows(ps,scoped){var d=data();return fixTypes(ps).map(function(t){var u={};t.ps.forEach(function(n){u[d.lab[n].replace(/[\s,]*\d+$/,"")]=1});var v=Object.keys(u).length;
 return row("",FT[t.i][2],FT[t.i][0],v>1?v+" "+plural(v,"вид","вида","видов"):Object.keys(u)[0],cnt(fmt(t.ps.length)+" шт.",true),'data-type="'+t.i+'"')}).join("")}
function listing(){var d=data(),h="";
 if(st.part)return '<div class="slot"></div>';
 if(st.q){var R=results();if(!R.length)return '<p class="help">Совпадений нет. Поищите по названию детали или узла, например «картер» или «болт ГБЦ».</p>';
  return R.slice(0,st.lim).map(function(n){var u=d.of[n];return partRow(n,d.sysN[d.sys[n]]+(u&&u!==n?" › "+ulab(u,d.sys[n]):""))}).join("")+(st.lim<R.length?'<button class="more" data-more="1">Показать ещё '+Math.min(60,R.length-st.lim)+'</button>':"")}
 if(st.type!=null)return typeParts().sort(cmp).map(function(n){return partRow(n)}).join("");
 if(st.tab==="fix")return bar(scopeName(),st.sys>=0?'<button class="sub" data-allfix="1">Весь автомобиль</button>':"")+(typeRows(scopeParts())||'<p class="help">Отдельного крепежа в этой части нет.</p>')+'<p class="help">Нажмите на тип крепежа — откроется список, каждую позицию можно показать на модели.</p>';
 if(st.sys<0)return d.sysN.map(function(s,i){var n=sysParts(i).length;return n?row("sys",d.keys[i]||"part",s,"",cnt(fmt(n)+" поз."),'data-sys="'+i+'"'):""}).join("");
 var ps=scopeParts(),parts=[],fix=[];
 if(st.unit==null){var g={},order=[];ps.forEach(function(n){var u=d.of[n];if(!u){(d.ft[n]!=null?fix:parts).push(n);return}if(!g[u]){g[u]=[];order.push(u)}g[u].push(n)});
  var folders=[];order.forEach(function(u){if(g[u].length<2){var n=g[u][0];(d.ft[n]!=null?fix:parts).push(n);return}folders.push(u)});
  folders.sort(function(a,b){return ulab(a,st.sys).localeCompare(ulab(b,st.sys),"ru",{numeric:true})});
  h+=folders.map(function(u){return row("fold","folder",ulab(u,st.sys),"",cnt(fmt(g[u].length)+" поз."),'data-unit="'+esc(u)+'"')}).join("")}
 else ps.forEach(function(n){(d.ft[n]!=null?fix:parts).push(n)});
 parts.sort(function(a,b){return a===st.unit?-1:b===st.unit?1:cmp(a,b)});
 if(parts.length)h+=bar("Детали",'<span class="m">'+fmt(parts.length)+'</span>')+parts.map(function(n){return partRow(n)}).join("");
 if(fix.length)h+=bar("Крепёж",'<span class="m">'+fmt(fix.length)+' шт.</span>')+typeRows(fix);
 return h}
function draw(){if(!P||!P.classList.contains("open"))return;where.innerHTML=heading();content.innerHTML=listing();content.scrollTop=0;
 tabT.setAttribute("aria-pressed",String(st.tab==="tree"&&!st.q));tabF.setAttribute("aria-pressed",String(st.tab==="fix"&&!st.q));clr.style.display=st.q?"":"none";
 if(st.part)hostInfo();place()}
/* ---------- раскладка ---------- */
function shown(e){if(!e)return false;var s=getComputedStyle(e);return s.display!=="none"&&s.visibility!=="hidden"}
function place(){if(!P||!P.classList.contains("open"))return;var H=innerHeight;
 if(phone()){P.style.top=Math.round(H*0.42)+"px";P.style.bottom="0px";return}
 var top=14,bot=H-14,lb=$("ls");if(shown(lb))top=lb.getBoundingClientRect().bottom+10;else{var hd=document.querySelector("header");if(shown(hd))top=hd.getBoundingClientRect().bottom+10}
 var b=$("bar");if(shown(b)){var r=b.getBoundingClientRect();if(r.left<P.getBoundingClientRect().right+4)bot=r.top-10}
 P.style.top=Math.round(top)+"px";P.style.bottom=Math.round(H-bot)+"px"}
function open(on){if(!P)return;var was=P.classList.contains("open");P.classList.toggle("open",on);document.body.classList.toggle("qnav",on);if(ls)ls.classList.toggle("on",on);
 if(on){if(!was){var i=$("info"),m=/[#&]d=([^&]+)/.exec(location.hash);if(i&&i.style.display!=="none"&&m){pick(decodeURIComponent(m[1]),false)}else draw()}}
 else{parkInfo();st.part=null}
 if(window.QFOC&&QFOC.fitAll)setTimeout(QFOC.fitAll,80)}
addEventListener("DOMContentLoaded",function(){
 P=el("div");P.id="qnav";P.innerHTML='<div class="qtop"><label class="qs">'+icon("search",18)+'<input type="search" autocomplete="off" spellcheck="false" placeholder="Деталь или узел" aria-label="Поиск по деталям"><button class="clr" aria-label="Очистить">'+icon("x",16)+'</button></label>'+
  '<button class="qx" aria-label="Закрыть меню">'+icon("x",18)+'</button><nav class="tabs"><button data-tab="tree">По узлам</button><button data-tab="fix">Крепёж</button></nav></div><div class="where"></div><div class="list"></div>';
 document.body.append(P);content=P.querySelector(".list");where=P.querySelector(".where");qi=P.querySelector("input");clr=P.querySelector(".clr");tabT=P.querySelector("[data-tab=tree]");tabF=P.querySelector("[data-tab=fix]");ls=$("ls");
 qi.addEventListener("input",function(){var v=qi.value;if(v.trim()&&!st.q)keep();st.q=v.trim()?v:"";st.part=null;st.lim=60;parkInfo();if(!st.q)scene();draw()});
 qi.addEventListener("keydown",function(e){if(e.key==="Enter")qi.blur()});
 clr.onclick=function(e){e.preventDefault();qi.value="";st.q="";scene();draw()};
 P.querySelector(".qx").onclick=function(){open(false)};
 P.addEventListener("click",function(e){var b=e.target.closest("button");if(!b||!P.contains(b)||b.closest("#info"))return;var a=b.dataset;
  if(a.tab){go({tab:a.tab,type:null});return}
  if(a.back){back();return}
  if(a.root){go({sys:-1,unit:null,type:null,tab:"tree"});return}
  if(a.sys!=null){go({sys:+a.sys,unit:null,type:null});return}
  if(a.cunit){go({type:null,tab:"tree"});return}
  if(a.unit!=null){go({unit:a.unit,type:null,tab:"tree"});return}
  if(a.type!=null){go({type:+a.type});return}
  if(a.allfix){go({sys:-1,unit:null,type:null,tab:"fix"});return}
  if(a.more){st.lim+=60;var s=content.scrollTop;draw();content.scrollTop=s;return}
  if(a.p){pick(a.p);return}});
 document.addEventListener("click",function(e){var b=e.target&&e.target.closest&&e.target.closest("#ls");if(!b)return;e.stopImmediatePropagation();e.preventDefault();open(!P.classList.contains("open"))},true);
 var t=0;addEventListener("resize",function(){clearTimeout(t);t=setTimeout(place,100)});
 /* карточку закрыли (×, клик мимо) — вернуться к списку; деталь выбрали на модели — показать её в меню */
 var info=$("info");if(info)new MutationObserver(function(){if(!P.classList.contains("open"))return;var vis=info.style.display!=="none";
   if(st.part&&!vis){var i=$("info");if(i&&infoHome&&i.parentNode!==infoHome)infoHome.append(i);st.part=null;scene();draw();return}
   if(vis&&!P.contains(info)){var m=/[#&]d=([^&]+)/.exec(location.hash);if(m)pick(decodeURIComponent(m[1]))}}).observe(info,{attributes:true,attributeFilter:["style"]});
});
window.QNAV={open:open,state:function(){return st}};
})();
