/* Открывание дверей и капота: каждая дверь поворачивается вокруг своей петли, сдвижная — откатывается назад. */
(function(){
var DEF={
 dver_kabiny_lev:{type:"cab",side:-1,with:["nakladka_kabina_lev"],ang:68},
 dver_kabiny_prav:{type:"cab",side:1,with:["nakladka_kabina_prav"],ang:68},
 dver_sdvizhnaya_prav:{type:"slide",side:1,with:["nakladka_sdvizhnaya_prav"]},
 dver_zad_lev:{type:"rear",side:-1,with:["nakladka_zad_dveri_lev"],ang:105},
 dver_zad_prav:{type:"rear",side:1,with:["nakladka_zad_dveri_prav"],ang:105},
 kapot:{type:"hood",ang:52}
};
var D={},ready=false,V3,M4;
function groups(){var L=window.__qt&&window.__qt.lr();var m={};(L||[]).forEach(function(e){m[e.g.name]=e.g});return m}
function bbox(gs,fr){var mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];
 gs.forEach(function(g){g.updateMatrixWorld(true);g.traverse(function(o){if(!o.isMesh)return;var G=o.geometry;if(!G.boundingBox)G.computeBoundingBox();var b=G.boundingBox;
  for(var i=0;i<8;i++){var v=new V3(i&1?b.max.x:b.min.x,i&2?b.max.y:b.min.y,i&4?b.max.z:b.min.z).applyMatrix4(o.matrixWorld);fr.worldToLocal(v);
   mn[0]=Math.min(mn[0],v.x);mn[1]=Math.min(mn[1],v.y);mn[2]=Math.min(mn[2],v.z);mx[0]=Math.max(mx[0],v.x);mx[1]=Math.max(mx[1],v.y);mx[2]=Math.max(mx[2],v.z)}})});
 return {mn:mn,mx:mx}}
function pivot(g,hingeFr,fr){ /* вставить шарнир внутрь группы, сохранив вид */
 var P=new g.constructor();P.name=g.name+"_hinge";var h=fr.localToWorld(new V3(hingeFr[0],hingeFr[1],hingeFr[2]));g.worldToLocal(h);
 var kids=g.children.slice();g.add(P);P.position.copy(h);kids.forEach(function(c){P.add(c);c.position.sub(h)});P.updateMatrixWorld(true);return P}
function setup(){
 var Q=window.__qt;if(!Q)return false;var G=groups();var ks=Object.keys(G);if(!ks.length||!G.kuzov)return false;var fr=Q.fr;
 var any=Object.values(G)[0];V3=any.position.constructor;M4=any.matrixWorld.constructor;
 if(Q.et()>0.001)return false;
 Object.keys(DEF).forEach(function(k){var d=DEF[k];if(!G[k])return;var gs=[G[k]].concat((d.with||[]).map(function(n){return G[n]}).filter(Boolean));
  /* детали, выделенные из двери (ручки, зеркало, стёкла…), открываются вместе с ней */
  Object.keys(G).forEach(function(n){var u=G[n].userData||{};if(u.parent===k&&gs.indexOf(G[n])<0)gs.push(G[n])});
  var b=bbox([G[k]],fr),hin;
  if(d.type==="cab")hin=[b.mx[0]-0.004,(b.mn[1]+b.mx[1])/2,d.side<0?b.mn[2]:b.mx[2]];
  else if(d.type==="rear")hin=[b.mn[0],(b.mn[1]+b.mx[1])/2,d.side<0?b.mn[2]:b.mx[2]];
  else if(d.type==="hood")hin=[b.mn[0],b.mx[1],0];
  else hin=[b.mx[0],b.mn[1],0];
  D[k]={d:d,len:b.mx[0]-b.mn[0],pv:gs.map(function(g){return pivot(g,hin,fr)}),t:0,goal:0}});
 upd();return true}
function apply(o){var d=o.d,s=o.t<.5?4*o.t*o.t*o.t:1-Math.pow(-2*o.t+2,3)/2;
 o.pv.forEach(function(P){P.rotation.set(0,0,0);P.userData.off=P.userData.off||P.position.clone();P.position.copy(P.userData.off);
  if(d.type==="cab")P.rotation.y=(d.side<0?-1:1)*d.ang*Math.PI/180*s;
  if(d.type==="rear")P.rotation.y=(d.side<0?-1:1)*d.ang*Math.PI/180*s;
  if(d.type==="hood")P.rotation.z=d.ang*Math.PI/180*s;
  if(d.type==="slide"){var a=Math.min(1,s/0.15),b=Math.max(0,(s-0.15)/0.85);P.position.z+=d.side*0.011*a;P.position.x-=o.len*0.86*b}})}
var last=performance.now();
function tick(){var now=performance.now(),dt=Math.min(.05,(now-last)/1000);last=now;
 if(!ready){ready=setup()}
 else{var ex=window.__qt.et()>0.001;if(ex&&anyOpen()){Object.keys(D).forEach(function(k){D[k].goal=0;D[k].t=0;apply(D[k])});upd()}Object.keys(D).forEach(function(k){var o=D[k];var goal=o.goal;if(o.t!==goal){o.t=goal>o.t?Math.min(goal,o.t+dt/1.1):Math.max(goal,o.t-dt/1.1);apply(o)}})}
 requestAnimationFrame(tick)}
requestAnimationFrame(tick);
function key(part){if(D[part])return part;for(var k in D)if((D[k].d.with||[]).indexOf(part)>=0)return k;return null}
function anyOpen(){return Object.keys(D).some(function(k){return D[k].goal>0})}
window.QD={
 toggle:function(k){if(!D[k]||window.__qt.et()>0.001)return;D[k].goal=D[k].goal?0:1;upd()},
 all:function(open){if(open&&window.__qt.et()>0.001)return;Object.keys(D).forEach(function(k){D[k].goal=open?1:0});upd()},
 isOpen:function(k){return !!(D[k]&&D[k].goal)},
 card:function(box,part){var k=key(part);if(!k||!ready)return;var row=document.createElement("div");row.className="row";var b=document.createElement("button");
  var lbl=function(){return D[k].goal?(k==="kapot"?"Закрыть капот":"Закрыть дверь"):(k==="kapot"?"Открыть капот":"Открыть дверь")};b.textContent=lbl();
  b.onclick=function(){QD.toggle(k);b.textContent=lbl()};row.append(b);box.append(row)},
 _D:D
};
var btn;function upd(){if(btn){btn.style.display=Object.keys(D).length?"":"none";var o=anyOpen();btn.textContent=o?"Закрыть двери":"Открыть двери";btn.classList.toggle("on",o)}}
addEventListener("DOMContentLoaded",function(){var bar=document.getElementById("bar");if(!bar)return;btn=document.createElement("button");btn.id="dr";btn.textContent="Открыть двери";btn.style.display="none";
 btn.onclick=function(){QD.all(!anyOpen())};bar.insertBefore(btn,document.getElementById("rem")||document.getElementById("rs"))});
})();
