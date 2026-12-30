/* Меню «Детали»: система → узлы → детали. Узел раскрывается по нажатию; при поиске всё раскрыто. */
(function(){
var open={};
function unitOf(n,L){var e=L.find(function(x){return x.g.name===n});if(!e)return null;if(e.par)return e.par;return L.some(function(x){return x.par===n})?n:null}
window.QM={sys:function(t,a,l,u,r,gn,Pl,t0,cr){CUR=l;
 var L=(window.__qt&&__qt.lr())||[];var hd=gn(a+(u.length?" · "+u.length:" · в работе"),function(){Pl(l)});hd.className="sh";t.append(hd);
 var groups={},order=[],single=[];
 u.forEach(function(p){var k=unitOf(p.n,L);if(!k){single.push(p);return}if(!groups[k]){groups[k]=[];order.push(k)}groups[k].push(p)});
 order.sort(function(x,y){return lab(x,cr).localeCompare(lab(y,cr),"ru")});
 order.forEach(function(k){var ps=groups[k];if(ps.length<2&&!r){single.push(ps[0]);return}
  var box=document.createElement("div"),on=!!(r||open[k]);
  var b=gn((on?"▾ ":"▸ ")+lab(k,cr)+" · "+ps.length,function(){open[k]=!open[k];on=open[k];b.textContent=(on?"▾ ":"▸ ")+lab(k,cr)+" · "+ps.length;box.style.display=on?"block":"none"});
  b.className="un";t.append(b);box.className="ub";box.style.display=on?"block":"none";
  ps.sort(function(x,y){return x.n===k?-1:y.n===k?1:x.t.localeCompare(y.t,"ru")}).forEach(function(p){var g=gn(p.t,function(){t0(p.n)});g.className="it";box.append(g)});t.append(box)});
 single.sort(function(x,y){return x.t.localeCompare(y.t,"ru")}).forEach(function(p){var g=gn(p.t,function(){t0(p.n)});g.className="it";t.append(g)});
}};
var X={"kuzov@1":"Петли, замки, ограничители, ролик","kuzov@2":"На кузове: антенна, лючки, жабо, уплотнители","kuzov@6":"Обшивка стоек"};
var CUR=0;function lab(k,cr){var x=X[k+"@"+CUR];return x||(window.QSY&&QSY.u[k])||cr(k)}
})();
