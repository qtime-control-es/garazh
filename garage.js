/* Витрина гаража: карточки машин из cars.json. Нажал — открылась машина (?car=<id>). */
(function(){
var css=document.createElement("style");css.textContent=
"html.vitrina #c,html.vitrina header,html.vitrina #bar,html.vitrina #load,html.vitrina #info,html.vitrina #list{display:none!important}"+
"html.vitrina body{overflow:auto;background:radial-gradient(ellipse at 50% 0%,#17335c 0%,#0b1930 55%,#060e1d 100%) fixed}"+
"#garage{max-width:1080px;margin:0 auto;padding:28px 18px calc(28px + env(safe-area-inset-bottom))}"+
"#garage h1{margin:0;font-size:24px;font-weight:600}#garage>p{margin:4px 0 22px;color:var(--mut);font-size:15px}"+
"#garage .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:16px}"+
"#garage a.car{display:block;text-decoration:none;color:var(--ink);background:var(--pan);border:1px solid #23406b;border-radius:16px;overflow:hidden;transition:border-color .15s,transform .15s}"+
"#garage a.car:hover,#garage a.car:focus-visible{border-color:var(--acc);transform:translateY(-2px);outline:none}"+
"#garage .pv{aspect-ratio:16/10;background:radial-gradient(ellipse at 50% 70%,#1d3d6b,#0b1930 70%);display:grid;place-items:center}"+
"#garage .pv img{width:100%;height:100%;object-fit:cover;display:block}"+
"#garage .tx{padding:12px 14px 14px}#garage .tx b{display:block;color:var(--acc);font-size:18px}"+
"#garage .tx div{color:var(--mut);font-size:14px;margin-top:3px}#garage .tx .n{color:var(--ink);margin-top:8px}";
document.head.append(css);
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function cnt(n){var k=Math.floor(n/1000)*1000;return (k>=1000?k.toLocaleString("ru-RU")+"+":String(n))+" деталей"}
addEventListener("DOMContentLoaded",function(){
 document.title="Гараж QTime — 3D-модели машин";
 var g=el("main");g.id="garage";g.append(el("h1",null,"Гараж: машины на детали"),el("p",null,"Выберите машину: 3D-модель разбирается до каждой детали, у деталей — заводские номера."));
 var grid=el("div","grid");g.append(grid);document.body.prepend(g);
 fetch("cars.json?v=2",{cache:"no-cache"}).then(function(r){return r.json()}).then(function(j){
  (j.cars||[]).forEach(function(c){var a=el("a","car");a.href="?car="+encodeURIComponent(c.id);
   var pv=el("div","pv");if(c.preview){var im=el("img");im.src=c.preview;im.alt=c.name;im.loading="lazy";pv.append(im)}
   var tx=el("div","tx");tx.append(el("b",null,c.name),el("div",null,c.gen||c.years),el("div",null,[c.engine,c.gearbox].filter(Boolean).join(" · ")),el("div","n",cnt(c.parts||0)));
   a.append(pv,tx);grid.append(a)})}).catch(function(){grid.append(el("p",null,"Нет связи. Откройте один раз с интернетом."))});
});
})();
