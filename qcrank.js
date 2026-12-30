/* Прокрутка коленвала: коленвал вращается, шатуны качаются, поршни ходят (ход 101,3 мм). Формула из crank.js пакета двигателя M9T.
   Работает только на собранной машине; остальные детали на время прячутся. */
(function(){
var RE=/^(kolenval|porshen_\d|kolco_(maslo|vtor|verh)_\d|palec_porshnya_\d|stopor_palca_[ab]_\d|shatun_\d|kryshka_shatuna_\d|vtulka_shatuna_\d|bolt_shatuna_[ab]_\d|vkladysh_shatuna_(verh|niz)_\d)$/;
var on=false,raf=0,deg=0,last=0,saved=null,btn,paused=false;
function L(){return (window.__qt&&__qt.lr())||[]}
function parts(){return L().filter(function(e){return RE.test(e.g.name)})}
function set(d){var sc=1/6225,a=-d*Math.PI/180,s=Math.sin(a),c=Math.cos(a);
 saved.ps.forEach(function(o){var n=o.g,k=n.name,p=o.p;var t=k==="kolenval"?0:/[14]$/.test(k)?50.65:-50.65;var q=Math.asin(-t*s/157.25);n.position.copy(p);
  if(t===0||k.indexOf("shatun")>=0){var r=t===0?a:q,cr=Math.cos(r),sr=Math.sin(r),x=p.x/sc-2380,y=p.y/sc-530-t;
   n.position.x=(2380-t*s+x*cr-y*sr)*sc;n.position.y=(530+t*c+x*sr+y*cr)*sc;n.rotation.set(0,0,r)}
  else n.position.y+=(t*(c-1)+157.25*(Math.cos(q)-1))*sc});}
function tick(ts){if(!on)return;if(last&&!paused)deg=(deg+(ts-last)*0.12)%360;last=ts;set(deg);raf=requestAnimationFrame(tick)}
function start(){if(on||!window.__qt||__qt.et()>0.001)return;var ps=parts();if(ps.length<57)return;
 saved={all:L().map(function(e){return {g:e.g,v:e.g.visible}}),ps:ps.map(function(e){return {g:e.g,p:e.g.position.clone(),q:e.g.quaternion.clone()}})};
 L().forEach(function(e){if(!RE.test(e.g.name))e.g.visible=false});
 try{__qt.fo(new Set(ps.map(function(e){return e.g.name})))}catch(x){}
 on=true;paused=false;last=0;raf=requestAnimationFrame(tick);upd()}
function stop(){if(!on)return;on=false;cancelAnimationFrame(raf);saved.ps.forEach(function(o){o.g.position.copy(o.p);o.g.quaternion.copy(o.q)});saved.all.forEach(function(o){o.g.visible=o.v});saved=null;upd()}
function upd(){if(!btn)return;btn.textContent=on?"Стоп коленвал":"Коленвал";btn.classList.toggle("on",on)}
window.QCR={start:start,stop:stop,on:function(){return on},deg:function(){return deg},set:function(d){if(on){paused=true;deg=d;set(d)}},play:function(){paused=false}};
addEventListener("DOMContentLoaded",function(){var bar=document.getElementById("bar");if(!bar)return;btn=document.createElement("button");btn.id="crk";btn.textContent="Коленвал";btn.style.display="none";btn.title="Прокрутить коленвал: видно ход поршней";
 btn.onclick=function(){on?stop():start()};bar.insertBefore(btn,document.getElementById("rem")||document.getElementById("rs"));
 var t=setInterval(function(){if(parts().length>=57){btn.style.display="";clearInterval(t)}},1000)});
/* разборка/двери во время прокрутки — сначала вернуть детали */
addEventListener("pointerdown",function(e){if(on&&e.target&&/^(go|k|dr|kz)$/.test(e.target.id))stop()},true);
})();
