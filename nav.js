/* Меню «Детали» слева: колонка прозрачных кнопок от шапки до низа экрана.
   Уровни: системы → узлы системы → детали узла. Первая кнопка на уровне 2–3 — где мы (нажать — на уровень выше).
   Не помещается — последняя кнопка «Дальше»; на последней странице она становится «Назад» и ведёт обратно.
   Смена страницы и уровня — надписи меняются «как в матрице». Выбор детали — деталь на экране, карточка внизу, меню остаётся. */
(function(){
var nav,ls,st={lv:0,sys:-1,unit:null,page:0,dir:1,sel:null},UN=null;
function Q(){return window.__qt}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function shown(e){if(!e)return false;var s=getComputedStyle(e);return s.display!=="none"&&s.visibility!=="hidden"}
function phone(){return matchMedia("(max-width:640px),(max-height:500px)").matches}
var css=el("style");css.textContent=
"#nav{position:fixed;left:18px;display:none;flex-direction:column;gap:6px;width:270px;z-index:5;pointer-events:none}#nav.open{display:flex}"+
"#nav button{pointer-events:auto;display:flex;align-items:center;gap:8px;width:100%;min-height:40px;height:40px;padding:0 12px;text-align:left;font-size:14px;border-radius:12px;"+
"background:linear-gradient(180deg,rgba(150,190,255,.13),rgba(40,70,150,.06) 60%,rgba(30,50,120,.10));-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px)}"+
"#nav button .t{flex:1 1 auto;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#nav button .n{flex:none;color:var(--mut);font-size:12px}"+
"#nav button.hdr{border-color:rgba(120,240,230,.75);color:#fff;box-shadow:0 0 16px rgba(56,225,208,.35),inset 0 1px 0 rgba(255,255,255,.3)}#nav button.hdr .t::before{content:'▴ ';color:var(--acc)}"+
"#nav button.pg{justify-content:center;color:var(--acc);font-weight:600}"+
"@media (max-width:640px),(max-height:500px){#nav{left:10px;width:min(196px,50vw);gap:5px}#nav button{min-height:36px;height:36px;font-size:13px;padding:0 9px;border-radius:10px}}";
document.head.append(css);
/* ---- данные ---- */
function units(){if(UN)return UN;var L=Q().lr(),m={};L.forEach(function(e){m[e.g.name]=e});UN={of:{},m:m};
 L.forEach(function(e){var n=e.g.name,k=e.par?e.par:(L.some(function(x){return x.par===n})?n:null);UN.of[n]=k});return UN}
function ulab(k,sys){var X=(window.QCAR&&QCAR.unitX)||{};return X[k+"@"+sys]||(window.QSY&&QSY.u[k])||Q().cr(k)}
function sysParts(i){return Q().pl().filter(function(n){return Q().ua(n)===i})}
function list(){var q=Q(),out=[];
 if(st.lv===0){q.oa().forEach(function(s,i){var ps=sysParts(i);if(ps.length)out.push({t:s[0],n:ps.length,go:function(){enter(1,i,null,ps)}})});return out}
 var ps=sysParts(st.sys),U=units();
 if(st.lv===1){var g={},order=[],single=[];ps.forEach(function(p){var k=U.of[p];if(!k){single.push(p);return}if(!g[k]){g[k]=[];order.push(k)}g[k].push(p)});
  order.forEach(function(k){if(g[k].length<2){single.push(g[k][0]);return}var lb=ulab(k,st.sys);out.push({t:lb,n:g[k].length,k:k,go:function(){enter(2,st.sys,k,g[k])}})});
  out.sort(function(a,b){return a.t.localeCompare(b.t,"ru",{numeric:true})});
  single.sort(function(a,b){return q.cr(a).localeCompare(q.cr(b),"ru",{numeric:true})}).forEach(function(p){out.push({t:q.cr(p),p:p,go:function(){pick(p)}})});return out}
 var us=ps.filter(function(p){return U.of[p]===st.unit});us.sort(function(a,b){return a===st.unit?-1:b===st.unit?1:q.cr(a).localeCompare(q.cr(b),"ru",{numeric:true})});
 us.forEach(function(p){out.push({t:q.cr(p),p:p,go:function(){pick(p)}})});return out}
function header(){var q=Q();if(st.lv===1)return {t:q.oa()[st.sys][0],go:function(){up()}};if(st.lv===2)return {t:ulab(st.unit,st.sys),go:function(){up()}};return null}
/* ---- действия ---- */
function enter(lv,sys,unit,ps){st.lv=lv;st.sys=sys;st.unit=unit;st.page=0;st.dir=1;var q=Q();
 try{q.ba();q.iso(ps);q.fo(new Set(ps))}catch(e){}draw(true)}
function up(){var q=Q();if(st.lv===2){var ps=sysParts(st.sys);st.lv=1;st.unit=null;st.page=0;st.dir=1;try{q.ba();q.iso(ps);q.fo(new Set(ps))}catch(e){}}
 else{st.lv=0;st.sys=-1;st.page=0;st.dir=1;try{q.ba()}catch(e){}}draw(true)}
function pick(p){st.sel=p;Q().t0(p);if(ls)ls.classList.add("on");draw(false)}
/* ---- раскладка ---- */
function room(){var H=innerHeight,top=12,bot=H-12;var hd=document.querySelector("header");if(shown(hd))top=Math.max(top,hd.getBoundingClientRect().bottom+8);var lb=document.getElementById("ls");if(shown(lb))top=Math.max(top,lb.getBoundingClientRect().bottom+8);
 ["#info","#bar","#morep"].forEach(function(s){var e=document.querySelector(s);if(shown(e)){var b=e.getBoundingClientRect();if(b.height>2&&b.top>H*0.3)bot=Math.min(bot,b.top-8)}});
 return {top:top,h:Math.max(0,bot-top)}}
var CH="АБВГДЕЖЗИКЛМНОПРСТУФХЦЧШЭЮЯ0123456789#$%&*<>/=+";
function matrix(span,text){var n=text.length,t0=performance.now(),dur=260+Math.random()*160;span.textContent=text;span.dataset.to=text;
 (function f(){if(span.dataset.to!==text)return;var k=Math.min(1,(performance.now()-t0)/dur),done=Math.floor(k*n),s=text.slice(0,done);
  for(var i=done;i<n;i++)s+=text[i]===" "?" ":CH[(Math.random()*CH.length)|0];span.textContent=s;if(k<1)requestAnimationFrame(f);else span.textContent=text})()}
function btn(it,cls,anim){var b=el("button",cls||null),t=el("span","t"),c=it.n!=null?el("span","n",String(it.n)):null;b.append(t);if(c)b.append(c);
 if(anim)matrix(t,it.t);else t.textContent=it.t;b.title=it.t;b.onclick=it.go;if(it.p&&it.p===st.sel)b.classList.add("on");return b}
function draw(anim){if(!nav||!nav.classList.contains("open"))return;var R=room(),bh=phone()?36:40,gap=phone()?5:6;
 nav.style.top=R.top+"px";var cap=Math.max(3,Math.floor((R.h+gap)/(bh+gap))),L=list(),hd=header(),free=cap-(hd?1:0);
 var per=L.length>free?free-1:free,pages=Math.max(1,Math.ceil(L.length/per));if(st.page>=pages)st.page=pages-1;
 nav.innerHTML="";if(hd)nav.append(btn(hd,"hdr",anim));
 L.slice(st.page*per,st.page*per+per).forEach(function(it){nav.append(btn(it,null,anim))});
 if(pages>1){var last=st.page===pages-1,first=st.page===0;if(last)st.dir=-1;if(first)st.dir=1;
  var pb=btn({t:st.dir>0?"Дальше ▾":"Назад ▴",go:function(){st.page+=st.dir;draw(true)}},"pg",anim);nav.append(pb)}}
function open(on){if(!nav)return;nav.classList.toggle("open",on);if(ls)ls.classList.toggle("on",on);if(on)draw(true);
 if(window.QFOC&&QFOC.fitAll)setTimeout(QFOC.fitAll,60)}
addEventListener("DOMContentLoaded",function(){
 nav=el("div");nav.id="nav";document.body.append(nav);ls=document.getElementById("ls");
 document.addEventListener("click",function(e){var b=e.target&&e.target.closest&&e.target.closest("#ls");if(!b)return;e.stopImmediatePropagation();e.preventDefault();open(!nav.classList.contains("open"))},true);
 var t=0;function later(){clearTimeout(t);t=setTimeout(function(){draw(false)},120)}
 addEventListener("resize",later);var info=document.getElementById("info");
 if(info){new MutationObserver(later).observe(info,{attributes:true,attributeFilter:["style","class"]});if(window.ResizeObserver)new ResizeObserver(later).observe(info)}
 addEventListener("hashchange",function(){var m=/[#&]d=([^&]+)/.exec(location.hash);st.sel=m?decodeURIComponent(m[1]):null;later()});
});
window.QNAV={open:open,state:function(){return st}};
})();
