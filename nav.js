/* Меню «Детали» — каталог-дерево: системы → узлы → строки узла. Одинаковые детали — одна строка с количеством,
   крепёж — по типам, внутри таблица размеров. Нажатие на строку показывает эти детали на 3D-модели.
   Дерево, группировка, размеры и артикулы — cars/<машина>/menu.json (позиции связаны с деталями модели).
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
"#qnav .table{border:1px solid rgba(150,195,255,.18);border-radius:12px;overflow:hidden;margin-top:8px}"+
"#qnav .sz{all:unset;box-sizing:border-box;cursor:pointer;display:grid;grid-template-columns:1.3fr 1fr 1fr .7fr 16px;gap:4px;width:100%;align-items:center;text-align:right;padding:10px 12px;font-size:14.5px;font-weight:600;color:#eef5ff;border-top:1px solid rgba(150,195,255,.12)}"+
"#qnav .sz.kv{grid-template-columns:1fr auto 16px;gap:10px}#qnav .sz.kv>span:first-child{font-weight:500}#qnav .sz>span:first-child{text-align:left}#qnav .sz.h{cursor:default;font-size:11.5px;font-weight:500;color:#8ea6c6;border-top:0;background:rgba(255,255,255,.04);padding:7px 12px}"+
"#qnav .sz[aria-pressed=true]{background:rgba(80,230,220,.12);color:#7ff3e6;box-shadow:inset 3px 0 0 #38e1d0}#qnav .sz svg{justify-self:end}"+
"#qnav .card{margin-top:10px;padding:11px 12px;border-radius:12px;border:1px solid rgba(150,195,255,.16);background:rgba(255,255,255,.04)}#qnav .card .k{font-size:10px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:#8ea6c6}"+
"#qnav .card .no{font-size:16px;font-weight:700;color:#7ff3e6;letter-spacing:.3px;margin-top:3px;user-select:all;overflow-wrap:anywhere}#qnav .card p{margin:5px 0 0;font-size:13px;color:#b9cbe4}"+
"#qnav .line{display:flex;justify-content:space-between;gap:10px;padding:10px 0;font-size:14px;border-bottom:1px solid rgba(150,195,255,.12)}#qnav .line .c{color:#8ea6c6}"+
"#qnav .acts{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px}#qnav .acts button{min-height:42px}"+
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
/* tidy: одинаковые узлы (Цилиндр 1…4, левая/правая сторона) сливаются, одинаковые строки — одна строка с количеством */
var SIDE=/(\s*[·•,]?\s*(спереди|сзади)?\s*(слева|справа|левая|правая|левый|правый|левое|правое|левые|правые|левой|правой|лев\.|прав\.))+/gi;
function base(l){return String(l).replace(/№\s*\d+/g,"").replace(/(^|[\s(])\d+(\.\d+)?(?=[\s,)·•]|$)/g,"$1").replace(SIDE,"").replace(/^\s*(сторона|стороны)\s*$/i,"Обе стороны").replace(/\(\s*\)/g,"").replace(/\s+,/g,",").replace(/[\s·•,]+$/,"").replace(/^[\s·•,]+/,"").replace(/\s{2,}/g," ").trim()}
function tidy(branches,lab){lab=lab||{};
 /* дерево из путей */
 var root={name:"",kids:[],rows:[]};
 branches.forEach(function(br){var b=root;br[0].forEach(function(nm){var k=null;for(var i=0;i<b.kids.length;i++)if(b.kids[i].name===nm)k=b.kids[i];if(!k){k={name:nm,kids:[],rows:[]};b.kids.push(k)}b=k});
  br[1].forEach(function(r){r[2].forEach(function(n){lab[n]=r[0]});b.rows.push([r[0],r[1],r[2].slice()])})});
 function merge(rows){var k={},o=[];rows.forEach(function(r){var key=(r[1]?"H":"P")+(r[1]?r[0]:base(r[0]).toLowerCase());if(k[key]){k[key][2]=k[key][2].concat(r[2])}else{k[key]=[r[1]?r[0]:base(r[0])||r[0],r[1],r[2].slice()];o.push(k[key])}});return o}
 function join(ks){var by={},o=[];ks.forEach(function(c){var e=by[c.name];if(!e){by[c.name]=c;o.push(c)}else{e.rows=merge(e.rows.concat(c.rows));e.kids=join(e.kids.concat(c.kids))}});return o}
 function walk(n,depth){n.kids.forEach(function(c){walk(c,depth+1)});
  if(depth>=1&&n.kids.length>1){var by={},keep=[];n.kids.forEach(function(c){var b=base(c.name);if(b!==c.name){(by[b]=by[b]||[]).push(c)}});
   var all=Object.keys(by).length===1&&by[Object.keys(by)[0]].length===n.kids.length&&depth>=2;
   n.kids.forEach(function(c){var b=base(c.name),g=by[b];if(!g||g.length<2){keep.push(c);return}if(g.done)return;g.done=1;
    if(all){g.forEach(function(x){n.rows=n.rows.concat(x.rows);keep=keep.concat(x.kids)});return}
    var nm=b==="Обе стороны"||!b?c.name.replace(/^(левая|правая|левый|правый|левое|правое)\s*/i,"")||c.name:b;nm=nm.charAt(0).toUpperCase()+nm.slice(1);
    var m={name:nm,kids:[],rows:[]};g.forEach(function(x){m.rows=m.rows.concat(x.rows);m.kids=m.kids.concat(x.kids)});m.kids=join(m.kids);m.rows=merge(m.rows);keep.push(m)});
   n.kids=join(keep)}
  n.rows=merge(n.rows)}
 walk(root,0);
 var out=[];(function emit(n,path){if(n.rows.length)out.push([path,n.rows]);n.kids.forEach(function(c){emit(c,path.concat([c.name]))})})(root,[]);
 return out}

var LAB={},M=null,loading=false,member={},nd=[],groups=[],root=null,REV={},IDX=null,ICONS=["dvigatel","kpp","toplivo","vpusk","vpusk","ohlazhdenie","podveska","rul_tormoza","rul_tormoza","elektrika","naruzhnoe","kondicioner","kuzov","dveri","naruzhnoe","salon","dnishe","salon"];
function node(name,parent){var o={id:nd.length,name:name,parent:parent,parts:[],path:parent?parent.path.concat([name]):[],child:[],rows:[]};nd.push(o);if(parent)parent.child.push(o);return o}
function build(m){M=m;root=node("",null);
 tidy(m.branches,LAB).forEach(function(br){var b=root;br[0].forEach(function(nm){b=b.child.filter(function(z){return z.name===nm})[0]||node(nm,b)});
  br[1].forEach(function(r){var g={id:groups.length,label:r[0],hw:!!r[1],nums:r[2],b:b};groups.push(g);b.rows.push(g);r[2].forEach(function(n){member[n]=g});for(var v=b;v;v=v.parent)v.parts.push.apply(v.parts,r[2])})});
 for(var k in m.map)REV[m.map[k]]=+k}
function load(cb){if(M){cb();return}if(loading)return;var u=window.QCAR&&QCAR.menu;if(!u){content.innerHTML='<p class="notice">Каталог для этой машины ещё не подготовлен.</p>';return}
 loading=true;content.innerHTML='<p class="help">Загружаю каталог…</p>';
 fetch(u).then(function(r){return r.json()}).then(function(m){build(m);loading=false;cb()}).catch(function(){loading=false;content.innerHTML='<p class="notice">Каталог не загрузился. Проверьте связь и откройте меню ещё раз.</p>'})}
function spec(n){return M.spec[n]||[null,null,null]}
function lnk(n){return (M.ext[n]&&M.ext[n][1])||[]}
function title(n){return (M.ext[n]&&M.ext[n][0])||LAB[n]||member[n].label}
function nf(x){return x==null?"—":String(x).replace(".",",")}
function desc(n){var s=spec(n);return [s[0],s[1]?"шаг "+nf(s[1]):null,s[2]?nf(s[2])+" мм":null].filter(Boolean).join(" · ")}
function uniq(a){return a.filter(function(x,i){return a.indexOf(x)===i})}
function norm(s){return String(s).toLowerCase().replace(/ё/g,"е").replace(/м(?=\s*\d)/g,"m").replace(/[хx×*]/g,"x").replace(/,/g,".").replace(/[^0-9а-яa-z.]+/g,"")}
function codes(nums){return uniq([].concat.apply([],uniq([].concat.apply([],nums.map(lnk))).map(function(k){var r=M.oe[k];return r.oe.concat(Array.isArray(r.rvi)?r.rvi:[])})))}
function index(){if(IDX)return IDX;IDX=root.parts.map(function(n){var g=member[n],s=spec(n),size=s[0]?[s[0],s[1],s[2]].filter(function(x){return x!=null}).join("x"):"",cd=codes([n]).join(" ");
  return {n:n,str:norm([title(n),g.label].concat(g.b.path,lnk(n).map(function(i){return M.oe[i].part}),[cd,size,desc(n),s[0]&&s[2]?s[0]+"x"+s[2]:"",g.hw?"крепеж":""]).join(" ")),code:norm(cd),name:norm(g.label+" "+title(n))}});return IDX}
function variants(nums){var mp={},o=[];nums.forEach(function(n){var s=spec(n),k=JSON.stringify([s[0],s[1],s[2]]);if(!mp[k]){mp[k]={d:s[0],p:s[1],l:s[2],nums:[]};o.push(mp[k])}mp[k].nums.push(n)});
 return o.sort(function(a,b){return (a.d?parseFloat(a.d.slice(1)):999)-(b.d?parseFloat(b.d.slice(1)):999)||(a.p==null?99:a.p)-(b.p==null?99:b.p)||(a.l==null?999:a.l)-(b.l==null?999:b.l)})}
function result(query){var raw=query.trim(),q=norm(raw);if(!q)return [];
 var tk=raw.split(/\s+/).map(norm).filter(Boolean),a={},out=[],os=q.match(/^m(\d+)(?:x(\d+(?:\.\d+)?))?(?:x(\d+(?:\.\d+)?))?$/);
 index().forEach(function(r){var v=r.n;
  if(os){var s=spec(v);if(s[0]!=="M"+os[1]||(os[2]&&+os[2]!==s[1]&&(os[3]||+os[2]!==s[2]))||(os[3]&&+os[3]!==s[2]))return}
  else if(r.str.indexOf(q)<0&&!tk.every(function(t){return r.str.indexOf(t)>=0}))return;
  var g=member[v],rk=r.code===q?0:r.name.indexOf(q)===0?1:r.name.indexOf(q)>=0?2:3;
  if(!a[g.id]){a[g.id]={g:g,hits:[],rank:rk};out.push(a[g.id])}a[g.id].hits.push(v);a[g.id].rank=Math.min(a[g.id].rank,rk)});
 return out.sort(function(x,y){return x.rank-y.rank})}
/* ---------- состояние ---------- */
var branch=null,fix=false,detail=null,search="",hits=[],lim=60,active=[],vindex=0,avail=[],trail=[],picks=[];
function snap(){return {branch:branch,fix:fix,detail:detail,search:search,hits:hits,lim:lim,vindex:vindex,scroll:content.scrollTop}}
function keep(){trail.push(snap());if(trail.length>32)trail.shift()}
function resetSearch(){search="";qi.value="";hits=[];lim=60}
function jump(b,tab,save){if(save!==false)keep();branch=b;fix=!!tab;detail=null;vindex=0;resetSearch();draw()}
function openGroup(g,first,save){if(save!==false)keep();resetSearch();detail=g;vindex=0;if(g.b)branch=g.b;if(g.id>=0)fix=false;
 if(first!=null&&g.hw){var vs=variants(g.nums);for(var i=0;i<vs.length;i++)if(vs[i].nums.indexOf(first)>=0)vindex=i}draw()}
function back(){var s=trail.pop();if(!s){jump(detail?branch:branch.parent||root,false,false);return}
 branch=s.branch;fix=s.fix;detail=s.detail;search=s.search;hits=s.hits;lim=s.lim;vindex=s.vindex;qi.value=search;draw(s.scroll)}
function userSearch(t){if(!search&&t.trim())keep();if(search&&!t.trim()){back();return}if(!t.trim())return;detail=null;search=t;hits=result(t);lim=60;draw()}
/* ---------- 3D: показать на модели то, что открыто в меню ---------- */
function meshes(nums){var s={},o=[];nums.forEach(function(n){var m=M.map[n];if(m&&!s[m]){s[m]=1;o.push(m)}});return o}
var lastKey="";
function sync(){var q=Q();if(!q)return;var nums=null;
 if(detail)nums=active;else if(search)nums=[].concat.apply([],hits.slice(0,lim).map(function(h){return h.hits}));else if(fix)nums=branch.parts.filter(function(n){return member[n].hw});else if(branch!==root)nums=branch.parts;
 var ms=nums?meshes(nums):[],key=ms.join(",");if(key===lastKey)return;lastKey=key;
 try{q.ba();if(ms.length&&ms.length<q.pl().length){q.iso(ms);window.QNDET=!!detail;q.fo(new Set(ms));window.QNDET=false}}catch(e){}}
/* кнопка рентгена в меню: тот же рентген, что и внизу, показывает открытый узел */
function xrBtn(){var b=P&&P.querySelector("[data-xr]"),q=Q();if(b&&q&&q.hx)b.setAttribute("aria-pressed",q.hx()?"true":"false")}
/* ---------- отрисовка ---------- */
function row(label,sub,attrs,ic,count,cls){return '<button class="row '+(cls||"")+'" '+attrs+'>'+(ic?'<span class="mk">'+icon(ic,19)+'</span>':'')+'<span class="w">'+esc(label)+(sub?'<small>'+esc(sub)+'</small>':'')+'</span>'+(count||"")+'<span class="ar">'+icon("right",15)+'</span></button>'}
function amount(n){return '<span class="c q">'+fmt(n)+' шт.</span>'}
function sm(t){return '<span class="c">'+esc(t)+'</span>'}
function bar(t,end){return '<div class="bar"><span class="s">'+esc(t)+'</span>'+(end||"")+'</div>'}
function units(n){return n+" "+plural(n,"узел","узла","узлов")}
function crumbs(){var a=[],b=branch;if(!detail&&!fix)b=b.parent;for(;b;b=b.parent)a.unshift('<button data-node="'+b.id+'">'+esc(b.name||"Все системы")+'</button>');
 if(fix&&detail)a.push('<button data-filter="1">Крепёж</button>');return a.length?'<div class="crumbs">'+a.join(icon("right",12))+'</div>':""}
function heading(){var top=branch===root&&!detail&&!fix&&!search;
 var t=search?"Результаты":detail?detail.label:fix?"Крепёж":branch.name||"Запчасти";
 var c=search?fmt(hits.length)+" "+plural(hits.length,"строка","строки","строк"):detail?fmt(detail.nums.length)+" шт.":fix?fmt(branch.parts.filter(function(n){return member[n].hw}).length)+" шт.":top?root.child.length+" систем · "+fmt(root.parts.length)+" поз.":fmt(branch.parts.length)+" поз.";
 return (search?"":crumbs())+'<div class="heading">'+(!top?'<button class="bk" data-back="1" aria-label="Назад">'+icon("back",19)+'</button>':'')+'<h1>'+esc(t)+'</h1><span class="'+(detail?"badge":"cnt")+'">'+esc(c)+'</span></div>'}
function groupRow(g,sub,go){var vs=g.hw?variants(g.nums):[];
 if(g.hw&&!sub)sub=vs.length>1?vs.length+" "+plural(vs.length,"размер","размера","размеров"):desc(g.nums[0])||"Размер не указан";
 return row(g.label,sub||"",go||'data-group="'+g.id+'"',g.hw?(/^(Гайки|Шайбы|Пистоны|Клипсы|Хомуты|Заклёпки)/.test(g.label)?"nut":"bolt"):null,amount(g.nums.length),g.hw?"hw":"")}
function listing(){
 if(search){if(!hits.length)return '<p class="help">Совпадений нет. Ищите по названию, артикулу или размеру: «картер», «колодки», «M8x1,25».</p>';
  return hits.slice(0,lim).map(function(h,i){var g=h.g,x=g.b.path.join(" › ");if(g.hw&&desc(h.hits[0]))x+=" · "+desc(h.hits[0]);if(g.hw&&h.hits.length<g.nums.length)x+=" · совпало "+h.hits.length+" из "+g.nums.length;return groupRow(g,x,'data-result="'+i+'"')}).join("")+
   (lim<hits.length?'<button class="full" data-more="1">Показать ещё '+Math.min(60,hits.length-lim)+'</button>':"")}
 if(fix){picks=M.order.map(function(l,i){return {label:l,hw:true,id:-i-1,nums:branch.parts.filter(function(n){return member[n].hw&&member[n].label===l})}}).filter(function(g){return g.nums.length});
  return bar(branch.name||"Весь автомобиль",branch===root?"":'<button class="sub" data-allfix="1">Весь автомобиль</button>')+(picks.length?picks.map(function(g,i){return groupRow(g,"",'data-pick="'+i+'"')}).join(""):'<p class="notice">Отдельного крепежа в этом узле нет.</p>')}
 if(branch.child.length){var top=branch===root;return branch.child.map(function(b,i){return row(b.name,"",'data-node="'+b.id+'"',top?((M.icons||ICONS)[i]||"part"):"folder",sm(top?fmt(b.parts.length)+" поз.":b.child.length?units(b.child.length):fmt(b.parts.length)+" поз."),top?"sys":"fold")}).join("")}
 var parts=branch.rows.filter(function(g){return !g.hw}),hw=branch.rows.filter(function(g){return g.hw});
 return (parts.length?bar("Детали"):"")+parts.map(function(g){return groupRow(g)}).join("")+(hw.length?bar("Крепёж",'<span class="m">'+fmt(hw.reduce(function(c,g){return c+g.nums.length},0))+' шт.</span>')+hw.map(function(g){return groupRow(g)}).join(""):"")}
function oeCards(nums){var kind={kit:"Комплект",assembly:"Узел в сборе",direct:"Деталь",material:"Материал"},refs=uniq([].concat.apply([],nums.map(lnk)));
 if(!refs.length)return '<p class="notice">Артикула для этой позиции в каталоге нет.</p>';
 return refs.map(function(k){var r=M.oe[k],c=uniq(r.oe.concat(Array.isArray(r.rvi)?r.rvi:[]));return '<div class="card"><div class="k">'+esc(kind[r.type]||"Артикул")+' · OE</div><div class="no">'+esc(c.join(" / "))+'</div><p>'+esc(r.part)+'</p></div>'}).join("")}
function kinds(nums){var mp={},o=[];nums.forEach(function(n){var t=title(n);if(!mp[t]){mp[t]={t:t,nums:[]};o.push(mp[t])}mp[t].nums.push(n)});return o}
function detailHTML(){avail=detail.hw?variants(detail.nums):[{nums:detail.nums}].concat(detail.nums.length>1&&kinds(detail.nums).length>1?kinds(detail.nums):[]);if(vindex>=avail.length)vindex=0;active=avail[vindex].nums;var n=active[0],h="";
 if(detail.hw){h+=bar("Размеры",sm("мм"))+'<div class="table"><div class="sz h"><span>Резьба / Ø</span><span>Шаг</span><span>Длина</span><span>Шт.</span><span></span></div>'+
   avail.map(function(v,i){return '<button class="sz" data-size="'+i+'" aria-pressed="'+(i===vindex)+'"><span>'+esc(nf(v.d))+'</span><span>'+nf(v.p)+'</span><span>'+nf(v.l)+'</span><span>'+v.nums.length+'</span>'+(i===vindex?icon("right",13):'<span></span>')+'</button>'}).join("")+'</div>';
   if(!avail.some(function(v){return v.d||v.p||v.l}))h+='<p class="help">Размеры не указаны — сверить по штатному крепежу.</p>';
   else if(avail.length>1)h+='<p class="help">Нажмите строку — эти болты подсветятся на модели.</p>'}
 else if(avail.length>1)h+=bar("Где стоит",sm("шт."))+'<div class="table">'+avail.map(function(v,i){return '<button class="sz kv" data-size="'+i+'" aria-pressed="'+(i===vindex)+'"><span>'+esc(i?v.t:"Все")+'</span><span>'+v.nums.length+'</span>'+(i===vindex?icon("right",13):'<span></span>')+'</button>'}).join("")+'</div>';
 else h+='<div class="line"><b>'+esc(detail.label)+'</b><span class="c">'+(active.length===1?"1 шт.":active.length+" шт.")+'</span></div>';
 if(!detail.b){var fam={},fo=[];active.forEach(function(v){var j=member[v].id;if(!fam[j]){fam[j]=[];fo.push(j)}fam[j].push(v)});
  return h+bar("Где стоит",sm(units(fo.length)))+fo.map(function(j){var r=groups[j];return row(r.b.path[r.b.path.length-1],r.b.path.slice(0,-1).join(" › "),'data-jump="'+fam[j][0]+'"',null,amount(fam[j].length))}).join("")}
 var on=window.QO&&QO.has&&QO.has("m:"+n);
 h+='<div class="acts"><button data-shop="1">Магазин</button><button data-order="1" class="'+(on?"on":"")+'">'+(on?"✓ В заказе":"+ В заказ")+'</button></div>';
 if(!meshes(active).length)h+='<p class="notice">Этой позиции нет на 3D-модели — только в каталоге.</p>';
 h+=oeCards(active);
 var nt=uniq(active.map(function(v){return M.notes[v]}).filter(Boolean));h+=nt.map(function(x){return '<p class="help">'+esc(x)+'</p>'}).join("");
 return h}
function draw(scroll){if(!P||!P.classList.contains("open"))return;if(!M){load(function(){branch=branch||root;draw()});return}if(!branch)branch=root;
 where.innerHTML=heading();content.innerHTML=detail?detailHTML():listing();content.scrollTop=scroll||0;
 var cr=where.querySelector(".crumbs");if(cr)while(cr.scrollHeight>40&&cr.querySelectorAll("button").length>2){var b=cr.querySelectorAll("button")[1];b.nextSibling&&b.nextSibling.remove();b.remove()}
 tabT.setAttribute("aria-pressed",String(!fix&&!search));tabF.setAttribute("aria-pressed",String(fix&&!search));clr.style.display=search?"":"none";place();sync()}
/* ---------- раскладка ---------- */
function shown(e){if(!e)return false;var s=getComputedStyle(e);return s.display!=="none"&&s.visibility!=="hidden"}
function place(){if(!P||!P.classList.contains("open"))return;var H=innerHeight;
 /* телефон: меню снизу от большого круга (47% экрана), над ним машина целиком при любом повороте (focus.js sfit); список прокручивается пальцем */
 if(phone()){P.style.top=Math.round(H*0.53)+"px";P.style.bottom="0px";return}
 var top=14,bot=H-14,lb=$("ls");if(shown(lb))top=lb.getBoundingClientRect().bottom+10;else{var hd=document.querySelector("header");if(shown(hd))top=hd.getBoundingClientRect().bottom+10}
 var b=$("bar");if(shown(b)){var r=b.getBoundingClientRect();if(r.left<P.getBoundingClientRect().right+4)bot=r.top-10}
 P.style.top=Math.round(top)+"px";P.style.bottom=Math.round(H-bot)+"px"}
function hideInfo(){var i=$("info");if(i&&i.style.display!=="none")i.style.display="none";document.body.classList.remove("sheet")}
function open(on){if(!P)return;xrBtn();P.classList.toggle("open",on);document.body.classList.toggle("qnav",on);if(ls)ls.classList.toggle("on",on);
 if(on){hideInfo();var m=/[#&]d=([^&]+)/.exec(location.hash),p=m&&decodeURIComponent(m[1]);lastKey="?";
  if(p&&M&&REV[p]!=null)openGroup(member[REV[p]],REV[p],false);else draw(content.scrollTop)}
 else{lastKey="";try{Q().ba()}catch(e){}}
 if(window.QFOC&&QFOC.menu)QFOC.menu(on);else if(window.QFOC&&QFOC.fitAll)setTimeout(function(){QFOC.fitAll(false,true)},30)}
/* деталь выбрали на самой модели — открыть её строку в меню */
function fromModel(p){if(!M||REV[p]==null)return;var n=REV[p],g=member[n];hideInfo();if(!g.hw&&g.nums.length>1){var k=kinds(g.nums);if(k.length>1){keep();resetSearch();detail=g;branch=g.b;fix=false;vindex=1;for(var i=0;i<k.length;i++)if(k[i].nums.indexOf(n)>=0)vindex=i+1;draw();return}}openGroup(g,n)}
addEventListener("DOMContentLoaded",function(){
 P=el("div");P.id="qnav";P.innerHTML='<div class="qtop"><label class="qs">'+icon("search",18)+'<input type="search" autocomplete="off" spellcheck="false" placeholder="Деталь, артикул или размер" aria-label="Поиск по деталям"><button class="clr" aria-label="Очистить">'+icon("x",16)+'</button></label>'+
  '<button class="qx" aria-label="Закрыть меню">'+icon("x",18)+'</button><nav class="tabs"><button data-tab="tree">По узлам</button><button data-tab="fix">Крепёж</button><button data-xr="1" aria-pressed="false">Рентген</button></nav></div><div class="where"></div><div class="list"></div>';
 document.body.append(P);content=P.querySelector(".list");where=P.querySelector(".where");qi=P.querySelector("input");clr=P.querySelector(".clr");tabT=P.querySelector("[data-tab=tree]");tabF=P.querySelector("[data-tab=fix]");ls=$("ls");
 qi.addEventListener("input",function(){if(M)userSearch(qi.value)});
 qi.addEventListener("keydown",function(e){if(e.key==="Enter"){qi.blur();if(hits.length===1)openGroup(hits[0].g,hits[0].hits[0])}});
 clr.onclick=function(e){e.preventDefault();qi.value="";userSearch("")};
 P.querySelector(".qx").onclick=function(){open(false)};
 P.addEventListener("click",function(e){var b=e.target.closest("button");if(!b||!P.contains(b)||!M)return;var a=b.dataset;
  if(a.xr){var x=document.getElementById("xr");if(x)x.click();xrBtn();return}
  if(a.tab){if(a.tab==="tree")jump(search?root:branch,false);else jump(search?root:branch,true);return}
  if(a.back){back();return}
  if(a.node!=null){jump(nd[+a.node]);return}
  if(a.group!=null){openGroup(groups[+a.group]);return}
  if(a.pick!=null){openGroup(picks[+a.pick]);return}
  if(a.filter){jump(branch,true);return}
  if(a.allfix){jump(root,true);return}
  if(a.jump!=null){var n=+a.jump;if(member[n])openGroup(member[n],n);return}
  if(a.result!=null){var r=hits[+a.result];openGroup(r.g,r.hits[0]);return}
  if(a.more){lim+=60;draw(content.scrollTop);return}
  if(a.size!=null){vindex=+a.size;draw(content.scrollTop);return}
  if(a.shop){var cd=codes(active),C=window.QCAR||{},q=cd.length?cd[0]+" "+(C.shop||""):(detail.label+" "+(C.shopName||""));window.open("https://www.google.com/search?tbm=shop&q="+encodeURIComponent(q),"_blank","noopener");return}
  if(a.order){if(!window.QO||!QO.add)return;var n0=active[0];QO.add({n:"m:"+n0,name:detail.hw?detail.label+" "+(desc(n0)||""):title(n0),code:M.map[n0]||"",oe:codes(active),alt:"",q:active.length});draw(content.scrollTop);return}});
 document.addEventListener("click",function(e){var b=e.target&&e.target.closest&&e.target.closest("#ls");if(!b)return;e.stopImmediatePropagation();e.preventDefault();open(!P.classList.contains("open"))},true);
 addEventListener("keydown",function(e){if(e.key==="Escape"&&P.classList.contains("open")&&e.target!==qi&&(detail||search||fix||branch!==root))back()});
 var t=0;addEventListener("resize",function(){clearTimeout(t);t=setTimeout(place,100)});
 var info=$("info");if(info)new MutationObserver(function(){if(!P.classList.contains("open")||info.style.display==="none")return;var m=/[#&]d=([^&]+)/.exec(location.hash);if(m)fromModel(decodeURIComponent(m[1]))}).observe(info,{attributes:true,attributeFilter:["style"]});
});
window.QNAV={open:open,state:function(){return {branch:branch&&branch.path,fix:fix,detail:detail&&detail.label,search:search}}};
})();
