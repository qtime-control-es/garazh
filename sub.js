/* Разборка в 2 уровня: «Разобрать» разносит только крупные узлы (дверь вместе с ручками, зеркалом и стёклами;
   кузов вместе с петлями, молдингами…). Когда в карточке выбрана деталь — её узел плавно разбирается дальше. */
(function(){
var cur=null,raf=0;
function entries(){var Q=window.__qt;return Q&&Q.lr?Q.lr():[]}
function root(part){var L=entries(),e=L.find(function(x){return x.g.name===part});if(!e)return null;
 if(e.par)return e.par;return L.some(function(x){return x.par===part})?part:null}
function step(){raf=0;var L=entries(),moving=false;
 L.forEach(function(e){if(!e.sub)return;var goal=(cur&&e.par===cur)?1:0,k=e.sk||0;if(k!==goal){k+=(goal>k?1:-1)*0.045;k=Math.max(0,Math.min(1,k));
  e.sk=k;moving=true}});
 if(window.__qt&&window.__qt.na)window.__qt.na();if(moving)raf=requestAnimationFrame(step)}
window.QSUB={pick:function(part){var r=part?root(part):null;if(r===cur)return;cur=r;if(!raf)raf=requestAnimationFrame(step)},cur:function(){return cur}};
})();
