/* Камера гаража.
   1) Выбор детали: ждём, пока узел детали доразберётся (sub.js), берём реальную геометрию детали в мировых координатах
      и вписываем её в свободную часть экрана: на ПК — справа от карточки, на телефоне — над нижней карточкой.
   2) Телефон: после «Разобрать», ползунка, «Снять кузов», «Рентгена», дверей, коленвала, коробки — вся видимая машина
      вписывается в свободную часть экрана над панелью. */
(function(){
var MAP=null,V3=null;
function Q(){return window.__qt}
function phone(){return matchMedia("(max-width:640px),(max-height:500px)").matches}
function entries(){var q=Q();return q&&q.lr?q.lr():[]}
function byName(n){if(!MAP){MAP={};entries().forEach(function(e){MAP[e.g.name]=e})}return MAP[n]}
function shown(el){if(!el)return false;var s=getComputedStyle(el);return s.display!=="none"&&s.visibility!=="hidden"}
/* свободная часть экрана, px */
function free(){var W=innerWidth,H=innerHeight,r={l:0,t:0,r:W,b:H};
 var hd=document.querySelector("header");if(hd&&shown(hd))r.t=Math.max(r.t,hd.getBoundingClientRect().bottom);
 var info=document.getElementById("info"),bar=document.getElementById("bar"),list=document.getElementById("list");
 if(phone()){
  var hc=document.getElementById("hdchip");if(shown(hc))r.t=Math.max(r.t,hc.getBoundingClientRect().bottom+4);
  if(shown(info)){r.t=Math.max(r.t,8);r.b=Math.min(r.b,info.getBoundingClientRect().top-6)}
  else if(shown(bar))r.b=Math.min(r.b,bar.getBoundingClientRect().top-6);
  var mp=document.getElementById("morep");if(shown(mp))r.b=Math.min(r.b,mp.getBoundingClientRect().top-6);
  if(shown(list)&&!shown(info))r.t=Math.max(r.t,list.getBoundingClientRect().bottom+6);
 }else{
  [info,list].forEach(function(p){if(shown(p)){var b=p.getBoundingClientRect();if(b.right<W*0.6)r.l=Math.max(r.l,b.right+12)}});
  if(shown(bar))r.b=Math.min(r.b,bar.getBoundingClientRect().top-8);
  var op=document.getElementById("ordp");if(shown(op)){var b2=op.getBoundingClientRect();if(b2.left>W*0.5)r.r=Math.min(r.r,b2.left-12)}
 }
 if(r.b-r.t<H*0.25){r.t=0;r.b=H*0.6}if(r.r-r.l<W*0.3){r.l=0;r.r=W}
 return r}
function box(ms){var q=Q(),B=null;ms.forEach(function(m){var g=m.geometry;if(!g)return;if(!g.boundingBox)g.computeBoundingBox();var b=g.boundingBox;if(!b||b.isEmpty())return;
  var bb=b.clone().applyMatrix4(m.matrixWorld);B=B?B.union(bb):bb});return B}
function partMeshes(set){var ms=[];set.forEach(function(n){var e=byName(n);if(e){e.g.updateMatrixWorld(true);e.ms.forEach(function(m){ms.push(m)})}});return ms}
/* видимые детали целиком (для «вписать машину») */
function visibleMeshes(){var q=Q(),fr=q.fr,ms=[];
 entries().forEach(function(e){var o=e.g,ok=true;while(o&&o!==fr){if(!o.visible&&o.parent!==fr){ok=false;break}o=o.parent}if(!ok)return;
  e.g.updateMatrixWorld(true);e.ms.forEach(function(m){if(m.visible)ms.push(m)})});return ms}
/* подобрать положение камеры: бокс B вписать в прямоугольник R */
function solve(B,dir,R,fill){var q=Q(),cam=q.cam(),ct=q.ct();V3=V3||cam.position.constructor;
 var W=innerWidth,H=innerHeight,C=B.getCenter(new V3()),S=B.getSize(new V3()),rad=Math.max(S.length()/2,1e-4);
 var t=Math.tan(cam.fov*Math.PI/360),fh=(R.b-R.t)/H,fw=(R.r-R.l)/W;
 var d=rad/Math.min(t*fh,t*cam.aspect*fw)*fill;d=Math.max(d,cam.near*4);
 var sp=cam.position.clone(),sq=cam.quaternion.clone(),T=C.clone(),P=new V3(),corn=[];
 for(var i=0;i<8;i++)corn.push(new V3(i&1?B.max.x:B.min.x,i&2?B.max.y:B.min.y,i&4?B.max.z:B.min.z));
 var rx=(R.l+R.r)/2,ry=(R.t+R.b)/2,right=new V3(),up=new V3(),v=new V3();
 for(var it=0;it<6;it++){
  P.copy(T).addScaledVector(dir,d);cam.position.copy(P);cam.lookAt(T);cam.updateMatrixWorld(true);
  right.setFromMatrixColumn(cam.matrixWorld,0);up.setFromMatrixColumn(cam.matrixWorld,1);
  v.copy(C).project(cam);var px=(v.x+1)/2*W,py=(1-v.y)/2*H,wpp=2*d*t/H;
  T.addScaledVector(right,-(rx-px)*wpp).addScaledVector(up,(ry-py)*wpp);
  if(it>=2){var x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;corn.forEach(function(c){v.copy(c).project(cam);var X=(v.x+1)/2*W,Y=(1-v.y)/2*H;x0=Math.min(x0,X);x1=Math.max(x1,X);y0=Math.min(y0,Y);y1=Math.max(y1,Y)});
   var k=Math.max((x1-x0)/(R.r-R.l),(y1-y0)/(R.b-R.t))/0.82;if(isFinite(k)&&k>0&&Math.abs(k-1)>0.04)d=Math.max(cam.near*4,d*Math.min(4,Math.max(0.25,k)))}}
 P.copy(T).addScaledVector(dir,d);cam.position.copy(sp);cam.quaternion.copy(sq);cam.updateMatrixWorld(true);
 return {P:P,T:T,d:d,rad:rad}}
function viewDir(set){var q=Q(),cam=q.cam(),ct=q.ct(),r=cam.position.clone().sub(ct.target).normalize();
 var n=set&&set.size===1?[...set][0]:"",l=/^(salon_torpedo|salon_rychag|salon_pechka|rul$)/.test(n)?[-1,.45,-.2]:/^(salon_sidenie|salon_divan|salon_yashchik|salon_ruchnik)/.test(n)?[1,.4,.25]:null;
 if(l){var fq=q.fr.getWorldQuaternion(cam.quaternion.clone());r=new (cam.position.constructor)(l[0],l[1],l[2]).normalize().applyQuaternion(fq)}return r}
/* ---------- выбор детали ---------- */
var job=0;
/* бокс целиком в прямоугольнике R при текущей камере? */
function inside(B,R){var cam=Q().cam();cam.updateMatrixWorld(true);var W=innerWidth,H=innerHeight,v=cam.position.clone(),ok=true;
 for(var i=0;i<8;i++){v.set(i&1?B.max.x:B.min.x,i&2?B.max.y:B.min.y,i&4?B.max.z:B.min.z).project(cam);var X=(v.x+1)/2*W,Y=(1-v.y)/2*H;
  if(v.z>1||X<R.l-4||X>R.r+4||Y<R.t-4||Y>R.b+4)ok=false}return ok}
function go(set){var q=Q();if(!q||!q.ct||!q.ju)return false;var my=++job,t0=performance.now(),prev=null,still=0,fitted=null,fits=0,checked=false;
 q.sj&&q.sj();q.np&&q.np();
 (function wait(){if(my!==job)return;var B=box(partMeshes(set));if(!B){return}
  var k=B.min.x+B.min.y*3+B.min.z*7+B.max.x*11+B.max.y*13+B.max.z*17;still=(prev!==null&&Math.abs(k-prev)<1e-6)?still+1:0;prev=k;
  var sub=entries().some(function(e){return e.sub&&e.sk>0.001&&e.sk<0.999}),el=performance.now()-t0,calm=still>=3&&!sub;
  if(fitted===null){if(calm||el>6000){fitted=k;fits++;fit(B,set)}}
  else if(calm&&Math.abs(k-fitted)>1e-5){fitted=k;fits++;checked=false;fit(B,set)}
  else if(calm&&!checked&&!(q.an&&q.an())){checked=true;if(!inside(B,free())&&fits<4){fits++;checked=false;fit(B,set)}}
  if(el<9000)requestAnimationFrame(wait)})();
 return true}
function fit(B,set){var q=Q(),ct=q.ct(),dir=viewDir(set),s=solve(B,dir,free(),1.15);q.np&&q.np();
 ct.minDistance=Math.max(q.cam().near*2,Math.min(s.d*0.3,s.rad*0.5));ct.maxDistance=Math.max(s.d*3,5);ct.enablePan=false;
 q.ju(s.P,s.T,0.8)}
/* ---------- телефон: вписать всю видимую машину (с поднятым кузовом) после действия ---------- */
var fjob=0;
function busy(){return (window.QCR&&QCR.on&&QCR.on())||(window.QDR&&QDR.on&&QDR.on())}
function blocked(){return busy()||shown(document.getElementById("info"))||document.body.classList.contains("sheet")}
function fitAll(){if(!phone()||blocked())return;
 var q=Q();if(!q||!q.ct)return;var my=++fjob,t0=performance.now(),prev=null,still=0,fits=0;
 (function wait(){if(my!==fjob||blocked())return;var B=box(visibleMeshes());if(!B)return;
  var S=B.getSize(B.min.clone()),k=B.min.x+B.min.y*3+B.min.z*7+S.x*11+S.y*13+S.z*17,el=performance.now()-t0;
  still=(prev!==null&&Math.abs(k-prev)<1e-4*Math.max(1,S.length()))?still+1:0;prev=k;
  var anim=q.an&&q.an();
  if((still<4||anim||el<350)&&el<20000){setTimeout(wait,150);return}
  if(fits>0&&inside(B,free()))return;
  if(fits>=3)return;fits++;
  var ct=q.ct(),s=solve(B,viewDir(null),free(),1.0);q.np&&q.np();ct.minDistance=0.08;ct.maxDistance=Math.max(5,s.d*2.5);ct.enablePan=true;q.ju(s.P,s.T,0.8);
  still=0;setTimeout(wait,1100)})()}
addEventListener("DOMContentLoaded",function(){
 document.addEventListener("click",function(e){var b=e.target&&e.target.closest&&e.target.closest("#bar button,#morep button");if(!b||/^(ls|more|crk|kpb|kpg|rem)$/.test(b.id))return;setTimeout(fitAll,60)},false);
 document.addEventListener("change",function(e){if(e.target&&e.target.id==="k")setTimeout(fitAll,60)},false);
});
window.QFOC={go:go,fitAll:fitAll,free:free};
})();
