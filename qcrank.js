/* Прокрутка коленвала: коленвал вращается, шатуны качаются, поршни ходят (ход 101,3 мм). Формула из crank.js пакета двигателя M9T.
   Работает только на собранной машине; остальные детали на время прячутся. */
(function(){
var CK=(window.QCAR&&QCAR.crank)||null,RE=CK?CK.re:/^$/;
var on=false,raf=0,deg=0,last=0,saved=null,btn,paused=false;
function L(){return (window.__qt&&__qt.lr())||[]}
function parts(){return L().filter(function(e){return RE.test(e.g.name)})}
function set(d){var sc=1/CK.mm,X=CK.axis[0],Y=CK.axis[1],R=CK.rod,a=-d*Math.PI/180,s=Math.sin(a),c=Math.cos(a);
 saved.ps.forEach(function(o){var n=o.g,k=n.name,p=o.p;var t=CK.thr(k);var q=Math.asin(-t*s/R);n.position.copy(p);
  if(t===0||CK.swing(k)){var r=t===0?a:q,cr=Math.cos(r),sr=Math.sin(r),x=p.x/sc-X,y=p.y/sc-Y-t;
   n.position.x=(X-t*s+x*cr-y*sr)*sc;n.position.y=(Y+t*c+x*sr+y*cr)*sc;n.rotation.set(0,0,r)}
  else n.position.y+=(t*(c-1)+R*(Math.cos(q)-1))*sc});}
function tick(ts){if(!on)return;if(last&&!paused)deg=(deg+(ts-last)*CK.speed)%360;last=ts;set(deg);raf=requestAnimationFrame(tick)}
function start(){if(!CK||on||!window.__qt||__qt.et()>0.001)return;var ps=parts();if(ps.length<CK.min)return;
 saved={all:L().map(function(e){return {g:e.g,v:e.g.visible}}),ps:ps.map(function(e){return {g:e.g,p:e.g.position.clone(),q:e.g.quaternion.clone()}})};
 L().forEach(function(e){if(!RE.test(e.g.name))e.g.visible=false});
 try{QFOC.unit(ps.map(function(e){return e.g.name}),CK.view||[0,0,1])}catch(x){}
 on=true;paused=false;last=0;raf=requestAnimationFrame(tick);upd()}
function stop(){if(!on)return;on=false;cancelAnimationFrame(raf);saved.ps.forEach(function(o){o.g.position.copy(o.p);o.g.quaternion.copy(o.q)});saved.all.forEach(function(o){o.g.visible=o.v});saved=null;upd();try{QFOC.home()}catch(x){}}
function upd(){if(!btn)return;btn.textContent=on?"Стоп коленвал":"Коленвал";btn.classList.toggle("on",on)}
window.QCR={start:start,stop:stop,on:function(){return on},deg:function(){return deg},set:function(d){if(on){paused=true;deg=d;set(d)}},play:function(){paused=false}};
addEventListener("DOMContentLoaded",function(){var bar=document.getElementById("bar");if(!bar)return;btn=document.createElement("button");btn.id="crk";btn.textContent="Коленвал";btn.style.display="none";btn.title="Прокрутить коленвал: видно ход поршней";
 btn.onclick=function(){on?stop():start()};bar.insertBefore(btn,document.getElementById("rem")||document.getElementById("rs"));
 var t=setInterval(function(){if(CK&&parts().length>=CK.min){btn.style.display="";clearInterval(t)}},1000)});
/* разборка/двери во время прокрутки — сначала вернуть детали */
addEventListener("pointerdown",function(e){if(on&&e.target&&/^(go|k|dr|kz)$/.test(e.target.id))stop()},true);
})();
