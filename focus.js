/* Камера гаража.
   1) Выбор детали: ждём, пока узел детали доразберётся (sub.js), берём реальную геометрию детали в мировых координатах
      и вписываем её в свободную часть экрана: на ПК — справа от карточки, на телефоне — над нижней карточкой.
   2) Телефон: после «Разобрать», «Рентгена», дверей — вся видимая машина вписывается в свободную часть экрана.
   3) «Снять/Поставить кузов», остановка коленвала и коробки — машина возвращается в исходное положение (всегда одно и то же).
   4) Коленвал и коробка — сразу крупно, под углом, от края до края. */
(function(){
var MAP=null,V3=null;
function Q(){return window.__qt}
function phone(){return matchMedia("(max-width:640px),(max-height:500px)").matches}
function entries(){var q=Q();return q&&q.lr?q.lr():[]}
function byName(n){if(!MAP){MAP={};entries().forEach(function(e){MAP[e.g.name]=e})}return MAP[n]}
function shown(el){if(!el)return false;var s=getComputedStyle(el);return s.display!=="none"&&s.visibility!=="hidden"}
/* свободная часть экрана, px */
function free(){var W=innerWidth,H=innerHeight,r={l:0,t:0,r:W,b:H};
 ["header","#ls","#rem","#ordfab","#qnav","#info","#bar","#ordp","#stop","#carsel","#list"].forEach(function(sel){var e=document.querySelector(sel);if(!shown(e))return;var b=e.getBoundingClientRect();if(b.width<2||b.height<2)return;
  if(sel==="header"){r.t=Math.max(r.t,b.bottom+4);return}
  if(b.left<W*0.2&&b.right<W*0.62&&b.height>H*0.2){r.l=Math.max(r.l,b.right+10);return}
  if(b.left>W*0.45&&b.width<W*0.55&&b.height>H*0.2){r.r=Math.min(r.r,b.left-10);return}
  if(b.top>H*0.35){r.b=Math.min(r.b,b.top-8);return}
  r.t=Math.max(r.t,b.bottom+6)});
 /* на телефоне сверху всегда отступ (вырез экрана, часы): машина не упирается в верхний край */
 if(phone())r.t=Math.max(r.t,H*0.08);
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
function solve(B,dir,R,fill,mg){mg=mg||0.82;var q=Q(),cam=q.cam(),ct=q.ct();V3=V3||cam.position.constructor;
 var W=innerWidth,H=innerHeight,C=B.getCenter(new V3()),S=B.getSize(new V3()),rad=Math.max(S.length()/2,1e-4);
 var t=Math.tan(cam.fov*Math.PI/360),fh=(R.b-R.t)/H,fw=(R.r-R.l)/W;
 var d=rad/Math.min(t*fh,t*cam.aspect*fw)*fill;d=Math.max(d,cam.near*4);
 var sp=cam.position.clone(),sq=cam.quaternion.clone(),T=C.clone(),P=new V3(),corn=[];
 for(var i=0;i<8;i++)corn.push(new V3(i&1?B.max.x:B.min.x,i&2?B.max.y:B.min.y,i&4?B.max.z:B.min.z));
 var rx=(R.l+R.r)/2,ry=(R.t+R.b)/2,right=new V3(),up=new V3(),v=new V3();
 for(var it=0;it<9;it++){
  P.copy(T).addScaledVector(dir,d);cam.position.copy(P);cam.lookAt(T);cam.updateMatrixWorld(true);
  right.setFromMatrixColumn(cam.matrixWorld,0);up.setFromMatrixColumn(cam.matrixWorld,1);
  v.copy(C).project(cam);var px=(v.x+1)/2*W,py=(1-v.y)/2*H,wpp=2*d*t/H;
  T.addScaledVector(right,-(rx-px)*wpp).addScaledVector(up,(ry-py)*wpp);
  if(it>=2){var x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;corn.forEach(function(c){v.copy(c).project(cam);var X=(v.x+1)/2*W,Y=(1-v.y)/2*H;x0=Math.min(x0,X);x1=Math.max(x1,X);y0=Math.min(y0,Y);y1=Math.max(y1,Y)});
   var k=Math.max((x1-x0)/(R.r-R.l),(y1-y0)/(R.b-R.t))/mg;if(isFinite(k)&&k>0&&Math.abs(k-1)>0.04)d=Math.max(cam.near*4,d*Math.min(4,Math.max(0.25,k)))}}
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
/* открыта одна деталь из меню, а её экземпляры стоят в разных местах машины (левый и правый суппорт, 4 колодки, болты по всей машине):
   камера берёт крупно ближайший экземпляр (группа деталей, стоящих рядом), остальные остаются видны */
function nearest(set){var q=Q(),cam=q.cam(),L=[];set.forEach(function(n){var B=box(partMeshes(new Set([n])));if(B)L.push({n:n,B:B,p:L.length})});
 if(L.length<2)return set;var V=cam.position.constructor,par=L.map(function(_,i){return i});function f(i){while(par[i]!==i)i=par[i]=par[par[i]];return i}
 var sz=L.map(function(o){return o.B.getSize(new V()).length()}).sort(function(a,b){return a-b}),thr=Math.max(0.025,sz[sz.length>>1]*0.6);
 for(var i=0;i<L.length;i++)for(var j=i+1;j<L.length;j++){var a=L[i].B,b=L[j].B,dx=Math.max(0,a.min.x-b.max.x,b.min.x-a.max.x),dy=Math.max(0,a.min.y-b.max.y,b.min.y-a.max.y),dz=Math.max(0,a.min.z-b.max.z,b.min.z-a.max.z);
  if(Math.sqrt(dx*dx+dy*dy+dz*dz)<thr)par[f(i)]=f(j)}
 var G={};L.forEach(function(o,i){var r=f(i);(G[r]=G[r]||[]).push(o)});var gs=Object.keys(G).map(function(k){return G[k]});if(gs.length<2)return set;
 var best=null,bd=1e9;gs.forEach(function(g){var B=g[0].B.clone();g.forEach(function(o){B.union(o.B)});var d=B.getCenter(new V()).distanceTo(cam.position);if(d<bd){bd=d;best=g}});
 return new Set(best.map(function(o){return o.n}))}
/* мелкая деталь из меню: рядом видно, где она стоит на машине (mn — наименьший размер кадра, мм) */
function grow(B,mn){var k=Q().fr.matrixWorld.getMaxScaleOnAxis()/6225*mn,d=B.max.distanceTo(B.min);if(d<k)B.expandByScalar((k-d)/3.46)}
function go(set){var q=Q();if(!q||!q.ct||!q.ju)return false;if(window.QNDET)set=nearest(set);var mn=window.QNMIN||0,my=++job,t0=performance.now(),prev=null,still=0,fitted=null,fits=0,checked=false;
 q.sj&&q.sj();q.np&&q.np();
 (function wait(){if(my!==job)return;var B=box(partMeshes(set));if(!B){return}if(mn)grow(B,mn);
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
function fitAll(force,fast){if((!phone()&&force!==true)||blocked())return;
 if(menuOn()){var mq=Q();if(mq&&mq.ct){++fjob;setTimeout(function(){if(menuOn())sfit()},fast?0:400)}return}
 var q=Q();if(!q||!q.ct)return;var my=++fjob,t0=performance.now(),prev=null,still=0,fits=0;
 (function wait(){if(my!==fjob||blocked())return;var B=box(visibleMeshes());if(!B)return;
  var S=B.getSize(B.min.clone()),k=B.min.x+B.min.y*3+B.min.z*7+S.x*11+S.y*13+S.z*17,el=performance.now()-t0;
  still=(prev!==null&&Math.abs(k-prev)<1e-4*Math.max(1,S.length()))?still+1:0;prev=k;
  var anim=q.an&&q.an();
  if(!(fast&&fits===0)&&(still<4||anim||el<350)&&el<20000){setTimeout(wait,150);return}
  if(fits>0&&inside(B,free()))return;
  if(fits>=3)return;fits++;
  var ct=q.ct(),s=solve(B,viewDir(null),free(),1.0);q.np&&q.np();ct.minDistance=0.08;ct.maxDistance=Math.max(5,s.d*2.5);ct.enablePan=true;q.ju(s.P,s.T,fast&&fits===1?0.3:0.8);
  still=0;setTimeout(wait,1100)})()}
/* ---------- телефон, открыто меню деталей: машина целиком над меню при любом повороте ----------
   центр экрана камеры сдвинут в середину свободной части (setViewOffset), камера вращается вокруг центра машины,
   расстояние — по описанной сфере, поэтому ни сверху, ни снизу, ни сбоку машина не уходит под меню */
function menuOn(){var n=document.getElementById("qnav");return phone()&&!!n&&n.classList.contains("open")}
function sfit(dur){var q=Q();if(!q||!q.cam||!q.ct)return false;var cam=q.cam(),W=innerWidth,H=innerHeight,n=document.getElementById("qnav"),top=parseFloat(n&&n.style.top)||H*0.53;
 /* свободная часть: от отступа сверху (часы, вырез) до верха меню — по итоговому месту меню, не по кадру анимации */
 var R={l:8,r:W-8,t:H*0.07,b:top-10};
 window.QVO={x:Math.round(W/2-(R.l+R.r)/2),y:Math.round(H/2-(R.t+R.b)/2)};cam.setViewOffset(W,H,QVO.x,QVO.y,W,H);cam.updateProjectionMatrix(); /* app.js wl() держит этот сдвиг, пока открыто меню */
 var B=box(visibleMeshes());if(!B)return true;var V=cam.position.constructor,C=B.getCenter(new V()),rad=Math.max(B.getSize(new V()).length()/2,1e-4);
 var t=Math.tan(cam.fov*Math.PI/360),a=Math.min(Math.atan(t*(R.b-R.t)/H),Math.atan(t*cam.aspect*(R.r-R.l)/W));
 var d=rad/Math.sin(a)*1.03,P=C.clone().addScaledVector(viewDir(null),d),ct=q.ct();q.np&&q.np();
 ct.minDistance=0.08;ct.maxDistance=Math.max(5,d*2.5);ct.enablePan=false;q.ju(P,C,dur==null?0.35:dur);return true}
function menu(on){var q=Q();if(!q||!q.cam)return;var cam=q.cam();++fjob;
 if(on&&phone()){setTimeout(function(){if(menuOn())sfit()},60);return}
 window.QVO=null;if(cam.view&&cam.view.enabled&&!document.body.classList.contains("sheet")){cam.clearViewOffset();cam.updateProjectionMatrix()}
 var ct=q.ct&&q.ct();if(ct)ct.enablePan=true;setTimeout(function(){fitAll(false,true)},30)}
addEventListener("resize",function(){if(menuOn())setTimeout(function(){sfit(0.2)},120)});
addEventListener("DOMContentLoaded",function(){
 document.addEventListener("click",function(e){var b=e.target&&e.target.closest&&e.target.closest("#bar button,#morep button");if(!b||/^(ls|more|crk|kpb|kpg|rem)$/.test(b.id))return;if(b.id==="kz"){setTimeout(home,30);return}setTimeout(fitAll,60)},false);
 document.addEventListener("change",function(e){if(e.target&&e.target.id==="k")setTimeout(fitAll,60)},false);
});
/* ---------- коленвал / коробка: сразу крупно, под углом, от края до края свободной части экрана ----------
   ax — ось вращения узла (в координатах машины): смотрим под углом ~35° к оси, чуть сверху, со стороны, где сейчас камера */
function unit(names,ax,aw){aw=aw==null?0.5:aw;var q=Q();if(!q||!q.ct)return;++job;++fjob;++hjob;q.np&&q.np();var ms=partMeshes(new Set(names));var B=box(ms);if(!B)return;
 var cam=q.cam(),ct=q.ct(),V=cam.position.constructor,fq=q.fr.getWorldQuaternion(cam.quaternion.clone());
 var A=new V(ax[0],ax[1],ax[2]).applyQuaternion(fq).normalize(),up=new V(0,1,0),r=cam.position.clone().sub(ct.target).normalize();
 var h=r.clone().addScaledVector(A,-r.dot(A));h.y=0;if(h.lengthSq()<1e-4)h.crossVectors(up,A);h.normalize();
 var sA=r.dot(A)>=0?1:-1,dir=new V().addScaledVector(A,aw*sA).addScaledVector(h,0.9).addScaledVector(up,0.5).normalize();
 var s=solve(B,dir,free(),1.0,0.96);ct.minDistance=Math.max(cam.near*2,s.d*0.25);ct.maxDistance=Math.max(s.d*4,5);ct.enablePan=false;q.ju(s.P,s.T,0.7)}
/* ---------- исходное положение машины: всегда одно и то же ---------- */
var hjob=0;window.QNOLIFT=true; /* камера не «едет» за поднимающимся кузовом — её ведёт home() одним плавным движением */
function ki(i){return i<.5?4*i*i*i:1-Math.pow(-2*i+2,3)/2}
function home(){var q=Q();if(!q||!q.ct||!q.hm)return;++job;++fjob;++hjob;q.np&&q.np();
 var ct=q.ct(),cam=q.cam(),V=cam.position.constructor,h=q.hm(),Yu=h[0],juV=h[2]||0,fiNow=h[3]||0,up=h[4]?1:0;
 var dur=Math.max(0.9,Math.abs(up-fiNow)*1.6),P,T;
 if(!up){P=Yu.clone();T=new V(0,q.fr.position.y+0.02,0)}
 else{/* итоговый кадр: видимые детали, кузов — уже в поднятом положении */
  var fr=q.fr,B=null,sh=(ki(1)-ki(fiNow))*juV;
  entries().forEach(function(e){var o=e.g,ok=true;while(o&&o!==fr){if(!o.visible&&o.parent!==fr){ok=false;break}o=o.parent}if(!ok)return;
   e.g.updateMatrixWorld(true);var bb=box(e.ms.filter(function(m){return m.visible}));if(!bb)return;
   if(e.body&&sh){var sy=new V().setFromMatrixScale(e.g.parent.matrixWorld).y;bb.min.y+=sh*sy;bb.max.y+=sh*sy}B=B?B.union(bb):bb});
  if(!B)return;var T0=new V(0,q.fr.position.y+0.02,0),dir=Yu.clone().sub(T0).normalize(),s=solve(B,dir,free(),1.0);P=s.P;T=s.T}
 ct.minDistance=0.08;ct.maxDistance=5;ct.enablePan=true;q.ju(P,T,dur)}
window.QFOC={go:go,fitAll:fitAll,free:free,unit:unit,home:home,menu:function(on){menu(on)}};
})();
