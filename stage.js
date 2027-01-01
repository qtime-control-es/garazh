/* Подиум и появление меню (общие для всех машин).
   1) Под машиной — светящийся подиум: тёмный диск в две ступени, светящиеся кольца по кромкам, вращающиеся дуги сверху,
      полосы света по борту, мягкий луч вверх и ореол снизу. Небо остаётся прежним. В рентгене подиум скрыт.
   2) После загрузки на экране только машина на подиуме и подсказка «Нажмите на машину». По нажатию на машину меню плавно
      вылетает от машины на свои места; к меню тянутся тонкие светящиеся линии от машины. */
(function(){
var Q=null,X=null,root=null,arcs=null,beam=null,T0=performance.now();
var R1=.6,R2=.69;                             /* верхняя и нижняя ступени: подиум виден целиком, машина стоит на нём */
var Y1=-0.006,Y0=-0.05,YB=-0.085;              /* верх подиума, стык ступеней, низ */
function cv(w,h,draw){var c=document.createElement("canvas");c.width=w;c.height=h;draw(c.getContext("2d"),w,h);return c}
function geo(pos,uv,idx){var g=new X.BufferGeometry();g.setAttribute("position",new X.BufferAttribute(new Float32Array(pos),3));g.setAttribute("uv",new X.BufferAttribute(new Float32Array(uv),2));g.setIndex(idx);return g}
/* кольцо в плоскости пола; uv — планарные (для кругового рисунка) */
function disc(r0,r1,y,seg,planar){var p=[],u=[],ix=[];for(var i=0;i<=seg;i++){var a=i/seg*Math.PI*2,c=Math.cos(a),s=Math.sin(a);
  p.push(r0*c,y,r0*s,r1*c,y,r1*s);if(planar)u.push(.5+.5*c*r0/r1,.5+.5*s*r0/r1,.5+.5*c,.5+.5*s);else u.push(i/seg,0,i/seg,1)}
 for(i=0;i<seg;i++){var k=i*2;ix.push(k,k+1,k+2,k+1,k+3,k+2)}return geo(p,u,ix)}
/* борт (цилиндрическая лента) */
function band(r,y0,y1,seg,rep){var p=[],u=[],ix=[];for(var i=0;i<=seg;i++){var a=i/seg*Math.PI*2;p.push(r*Math.cos(a),y0,r*Math.sin(a),r*Math.cos(a),y1,r*Math.sin(a));u.push(i/seg*rep,0,i/seg*rep,1)}
 for(i=0;i<seg;i++){var k=i*2;ix.push(k,k+2,k+1,k+1,k+2,k+3)}return geo(p,u,ix)}
function build(){
 var sn=Q.sn,El=null;sn.children.forEach(function(o){if(o.children&&o.children[0]&&o.children[0].geometry&&o.children[0].geometry.type==="CircleGeometry")El=o});
 if(!El)return false;
 var Mesh=El.children[0].constructor,Tex=El.children[0].material.map.constructor,Grp=El.constructor,ADD=El.children[0].material.blending,DS=El.children[1]?El.children[1].material.side:2;
 El.visible=false;                              /* прежние круги на полу заменяет подиум */
 function tex(c,rep){var t=new Tex(c);t.colorSpace="srgb";t.anisotropy=8;if(rep){t.wrapS=1000;t.needsUpdate=true}return t}
 function M(o){o.transparent=true;o.depthWrite=false;return new X.MeshBasicMaterial(o)}
 root=new Grp();root.name="qstage";sn.add(root);
 function add(g,m,ro){var x=new Mesh(g,m);x.renderOrder=ro||0;x.frustumCulled=false;root.add(x);return x}
 /* верх: тёмный металл + концентрические светящиеся круги и риски */
 var top=cv(1024,1024,function(g,w){var c=w/2,gr=g.createRadialGradient(c,c,0,c,c,c);gr.addColorStop(0,"#0c2a4a");gr.addColorStop(.6,"#081a33");gr.addColorStop(.93,"#0a2244");gr.addColorStop(1,"#123a66");
  g.fillStyle=gr;g.beginPath();g.arc(c,c,c,0,7);g.fill();
  [[.98,7,1],[.9,3,.7],[.78,4,.75],[.62,3,.6],[.5,2.5,.5],[.36,2.5,.45]].forEach(function(r){g.save();g.shadowColor="#4fd8ff";g.shadowBlur=18;g.strokeStyle="rgba(120,230,255,"+r[2]+")";g.lineWidth=r[1];g.beginPath();g.arc(c,c,c*r[0],0,7);g.stroke();g.restore()});
  g.strokeStyle="rgba(120,230,255,.45)";g.lineWidth=2;for(var i=0;i<120;i++){var a=i/120*Math.PI*2,l=i%10?.93:.87;g.beginPath();g.moveTo(c+Math.cos(a)*c*l,c+Math.sin(a)*c*l);g.lineTo(c+Math.cos(a)*c*.96,c+Math.sin(a)*c*.96);g.stroke()}});
 add(disc(0,R1,Y1,160,true),M({map:tex(top),opacity:1,depthWrite:true}),0).material.depthWrite=true;
 /* вращающиеся дуги (свет) поверх верха */
 var arc=cv(1024,1024,function(g,w){var c=w/2;g.lineCap="round";[[.84,10,0,1.1],[.84,10,2.2,3.0],[.84,10,4.1,5.3],[.7,5,.6,2.4],[.7,5,3.4,5.6],[.56,4,1.2,2.2],[.56,4,4.0,4.6]].forEach(function(r){g.save();g.shadowColor="#5fe0ff";g.shadowBlur=26;g.strokeStyle="rgba(170,245,255,.95)";g.lineWidth=r[1];g.beginPath();g.arc(c,c,c*r[0],r[2],r[3]);g.stroke();g.restore()})});
 arcs=add(disc(0,R1,Y1+.0008,160,true),M({map:tex(arc),blending:ADD,opacity:.95}),1);
 /* кромка верхней ступени: яркое кольцо */
 add(disc(R1-.012,R1+.004,Y1+.0006,180),M({color:0x9ff3ff,blending:ADD,opacity:.95}),1);
 /* борт верхней ступени: полосы света */
 var side=cv(512,64,function(g,w,h){g.fillStyle="#071a30";g.fillRect(0,0,w,h);var gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,"rgba(120,230,255,.0)");gr.addColorStop(.5,"rgba(120,230,255,.08)");gr.addColorStop(1,"rgba(120,230,255,.0)");g.fillStyle=gr;g.fillRect(0,0,w,h);
  g.save();g.shadowColor="#5fe0ff";g.shadowBlur=14;g.fillStyle="#a8f6ff";for(var i=0;i<4;i++){g.fillRect(20+i*128,h*.42,86,h*.16)}g.restore();
  g.fillStyle="rgba(150,235,255,.7)";g.fillRect(0,0,w,3);g.fillRect(0,h-3,w,3)});
 var sm=new X.MeshBasicMaterial({map:tex(side,1)});sm.map.repeat&&sm.map.repeat.set(1,1);add(band(R1,Y0,Y1,160,10),sm,0);
 /* нижняя ступень: верх, кромка, борт */
 add(disc(R1,R2,Y0,160),new X.MeshBasicMaterial({color:0x0a2140}),0);
 add(disc(R2-.01,R2+.004,Y0+.0006,180),M({color:0x7fe9ff,blending:ADD,opacity:.8}),1);
 var side2=cv(512,64,function(g,w,h){g.fillStyle="#061427";g.fillRect(0,0,w,h);g.save();g.shadowColor="#5fe0ff";g.shadowBlur=10;g.fillStyle="rgba(140,235,255,.9)";for(var i=0;i<8;i++)g.fillRect(10+i*64,h*.45,40,h*.1);g.restore();g.fillStyle="rgba(150,235,255,.5)";g.fillRect(0,0,w,2)});
 add(band(R2,YB,Y0,160,12),new X.MeshBasicMaterial({map:tex(side2,1)}),0);
 /* ореол под подиумом */
 var halo=cv(512,512,function(g,w){var c=w/2,gr=g.createRadialGradient(c,c,c*.5,c,c,c);gr.addColorStop(0,"rgba(80,200,255,.55)");gr.addColorStop(.35,"rgba(60,170,255,.22)");gr.addColorStop(1,"rgba(40,120,255,0)");g.fillStyle=gr;g.fillRect(0,0,w,w)});
 add(disc(0,R2*1.75,YB+.001,96,true),M({map:tex(halo),blending:ADD,opacity:.9}),0);
 /* мягкий луч вверх от кромки */
 var bm=cv(64,256,function(g,w,h){var gr=g.createLinearGradient(0,h,0,0);gr.addColorStop(0,"rgba(120,230,255,.55)");gr.addColorStop(.35,"rgba(90,200,255,.14)");gr.addColorStop(1,"rgba(90,200,255,0)");g.fillStyle=gr;g.fillRect(0,0,w,h)});
 beam=add(band(R1*.98,Y1,.34,120,1),M({map:tex(bm),blending:ADD,opacity:.5,side:DS}),2);
 return true}
function tick(){if(!root)return;var t=(performance.now()-T0)/1000;arcs.rotation.y=t*.12;beam.material.opacity=.38+.1*Math.sin(t*1.3);root.visible=!document.documentElement.classList.contains("xray")}

/* ---------- появление меню по нажатию на машину ---------- */
var hidden=false,hint=null,svg=null,lines=[];
var IDS=["ls","rem","go","kz","xr","dr","crk","kpb"];
function els(){var a=[document.querySelector("header"),document.getElementById("bar")];IDS.forEach(function(i){var e=document.getElementById(i);if(e)a.push(e)});return a.filter(Boolean)}
function center(){try{var c=Q.cam(),v=Q.ct().target.clone().project(c);return [(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight]}catch(e){return [innerWidth/2,innerHeight*.45]}}
function css(){var s=document.createElement("style");s.textContent=
 "body.qhide header,body.qhide #bar,body.qhide #ls,body.qhide #rem,body.qhide #bar button{opacity:0!important;pointer-events:none!important}"+
 ".qfly{transition:transform .95s cubic-bezier(.16,.84,.24,1),opacity .7s ease!important}"+
 "#qtap{position:fixed;left:50%;bottom:calc(9% + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:4;pointer-events:none;font:600 14px/1 system-ui,-apple-system,sans-serif;letter-spacing:.16em;text-transform:uppercase;white-space:nowrap;color:#d6f7ff;"+
 "padding:12px 22px;border-radius:999px;border:1px solid rgba(150,235,255,.6);background:rgba(20,70,120,.25);box-shadow:0 0 18px rgba(80,210,255,.45),inset 0 0 12px rgba(80,210,255,.2);text-shadow:0 0 10px rgba(120,230,255,.9);animation:qtp 2.4s ease-in-out infinite;transition:opacity .5s}"+
 "@keyframes qtp{0%,100%{opacity:.55}50%{opacity:1}}"+
 "#qlines{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:1;opacity:0;transition:opacity 1s .5s}#qlines.on{opacity:1}"+
 "#qlines line{stroke:#7fe6ff;stroke-width:1.2;opacity:.55;filter:drop-shadow(0 0 3px #4fd8ff)}#qlines circle{fill:#bff6ff;filter:drop-shadow(0 0 4px #4fd8ff)}"+
 "html.xray #qlines{display:none}";document.head.append(s)}
function hide(){hidden=true;document.body.classList.add("qhide");hint=document.createElement("div");hint.id="qtap";hint.textContent="Нажмите на машину";document.body.append(hint)}
function reveal(){if(!hidden)return;hidden=false;var C=center(),list=els();
 /* каждое меню стартует из машины (сдвиг к центру машины и уменьшение), затем плавно встаёт на место */
 list.forEach(function(e,i){var r=e.getBoundingClientRect();if(!r.width)return;var dx=C[0]-(r.left+r.width/2),dy=C[1]-(r.top+r.height/2);
  e.classList.remove("qfly");e.style.transform="translate("+dx+"px,"+dy+"px) scale(.25)";e.style.transitionDelay=(e.tagName==="BUTTON"?.08+i*.05:0)+"s"});
 document.body.classList.remove("qhide");list.forEach(function(e){e.getBoundingClientRect()});
 requestAnimationFrame(function(){list.forEach(function(e){e.classList.add("qfly");e.style.transform=""});
  setTimeout(function(){list.forEach(function(e){e.classList.remove("qfly");e.style.transitionDelay=""})},1700)});
 if(hint){hint.style.opacity="0";setTimeout(function(){hint&&hint.remove();hint=null},600)}
 if(svg)svg.classList.add("on")}
function mkLines(){svg=document.createElementNS("http://www.w3.org/2000/svg","svg");svg.id="qlines";document.body.append(svg);
 ["ls","rem","bar","cfgb"].forEach(function(id){var l=document.createElementNS(svg.namespaceURI,"line"),a=document.createElementNS(svg.namespaceURI,"circle"),b=document.createElementNS(svg.namespaceURI,"circle");a.setAttribute("r","3");b.setAttribute("r","2");svg.append(l,a,b);lines.push([id,l,a,b])})}
function updLines(){if(!svg||hidden)return;var C=center();lines.forEach(function(L){var e=document.getElementById(L[0]);var show=e&&e.getClientRects().length>0&&getComputedStyle(e).visibility!=="hidden";L[1].style.display=L[2].style.display=L[3].style.display=show?"":"none";if(!show)return;
  var r=e.getBoundingClientRect(),ex=Math.max(r.left,Math.min(C[0],r.right)),ey=Math.max(r.top,Math.min(C[1],r.bottom));
  /* линия от меню к машине, но не до самой машины — обрывается на 38% пути, чтобы не перечёркивать её */
  var x2=ex+(C[0]-ex)*.38,y2=ey+(C[1]-ey)*.38;L[1].setAttribute("x1",ex);L[1].setAttribute("y1",ey);L[1].setAttribute("x2",x2);L[1].setAttribute("y2",y2);
  L[2].setAttribute("cx",ex);L[2].setAttribute("cy",ey);L[3].setAttribute("cx",x2);L[3].setAttribute("cy",y2)});
 /* при открытой карточке/меню деталей на телефоне линии мешают — прячем */
 var busy=document.body.classList.contains("sheet")||!!document.querySelector("#qnav.open");svg.style.visibility=busy?"hidden":""}
function taps(){var d=null;
 addEventListener("pointerdown",function(e){d=(hidden&&e.target&&e.target.id==="c")?[e.clientX,e.clientY,performance.now(),e.pointerId]:null},true);
 addEventListener("pointerup",function(e){if(!hidden||!d||e.target.id!=="c")return;var tap=Math.hypot(e.clientX-d[0],e.clientY-d[1])<8&&performance.now()-d[2]<600;if(!tap)return;
  /* первое нажатие только открывает меню: деталь не выбираем, вращение отпускаем */
  e.stopImmediatePropagation();try{e.target.dispatchEvent(new PointerEvent("pointercancel",{pointerId:e.pointerId,pointerType:e.pointerType,bubbles:true}))}catch(_){}
  reveal()},true)}
function init(){Q=window.__qt;if(!Q||!Q.sn||!Q.X3||!Q.pi){return setTimeout(init,200)}X=Q.X3();
 if(!build())return setTimeout(init,300);
 var pi=Q.pi,R0=pi.render;pi.render=function(){tick();return R0.apply(this,arguments)};
 css();mkLines();setInterval(updLines,90);taps();
 /* автотесты и ссылки на деталь (#...) — меню сразу на месте */
 var skip=(navigator.webdriver&&!/[?&]stage\b/.test(location.search))||!!location.hash;
 if(!skip)hide();
 window.QSTAGE={reveal:reveal,hidden:function(){return hidden},foot:function(){return root&&root.visible&&Q.et&&Q.et()<0.001?R1:0}}}
init();
})();
