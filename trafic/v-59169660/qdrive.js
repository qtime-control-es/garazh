/* Работа коробки PF6: валы, шестерни, синхронизаторы, дифференциал и приводы вращаются по выбранной передаче.
   Передаточные числа и оси — из drive.js пакета PF6. Только на собранной машине; остальное на время скрыто. */
(function(){
var DR=(window.QCAR&&QCAR.drive)||null,W=DR?DR.W:{},G=DR?DR.G:[],AX=DR?DR.AX:{},MM=DR?DR.mm:1;
function entry(k){return DR?DR.entry(k):null}
var on=false,raf=0,deg=0,last=0,gear='1',st=null,btn,gb,paused=false;
function L(){return (window.__qt&&__qt.lr())||[]}
function set(a){var th=a*Math.PI/180,r=DR.speeds(gear);
 st.ps.forEach(function(o){var x=th*r[o.sp],n=o.g;if(!x){n.position.copy(o.p);n.quaternion.copy(o.q);return}
  o.t.setFromAxisAngle(o.ax,x);n.position.copy(o.dl).applyQuaternion(o.t).add(o.or);n.quaternion.multiplyQuaternions(o.t,o.q)})}
function tick(ts){if(!on)return;if(last&&!paused)deg+=(ts-last)*0.36;last=ts;set(deg);raf=requestAnimationFrame(tick)}
function start(){if(!DR||on||!window.__qt||__qt.et()>0.001)return;if(window.QCR&&QCR.on())QCR.stop();var ps=[];
 L().forEach(function(e){var k=e.g.name,en=entry(k);if(!en)return;var p=e.g.position,c=AX[en[0]],or=p.clone().set(c[0][0]/MM,c[0][1]/MM,c[0][2]/MM);
  ps.push({g:e.g,sp:en[1],p:p.clone(),q:e.g.quaternion.clone(),or:or,dl:p.clone().sub(or),ax:p.clone().set(c[1][0],c[1][1],c[1][2]),t:e.g.quaternion.clone()})});
 if(ps.length<DR.min)return;var vis=new Set(ps.map(function(o){return o.g}));
 st={all:L().map(function(e){return {g:e.g,v:e.g.visible}}),ps:ps};L().forEach(function(e){if(!vis.has(e.g))e.g.visible=false});
 try{var c0=AX[entry(ps[0].g.name)[0]];QFOC.unit(ps.filter(function(o){return !DR.focusSkip.test(o.g.name)}).map(function(o){return o.g.name}),DR.view||c0[1],0.22)}catch(x){}
 on=true;paused=false;last=0;deg=0;raf=requestAnimationFrame(tick);upd()}
function stop(){if(!on)return;on=false;cancelAnimationFrame(raf);st.ps.forEach(function(o){o.g.position.copy(o.p);o.g.quaternion.copy(o.q)});st.all.forEach(function(o){o.g.visible=o.v});st=null;upd();try{QFOC.home()}catch(x){}}
function upd(){if(!btn)return;btn.textContent=on?"Стоп коробка":"Коробка";btn.classList.toggle("on",on);gb.style.display=on?"":"none";gb.textContent="Передача: "+gear}
function next(){gear=G[(G.indexOf(gear)+1)%G.length];deg=0;upd()}
window.QDR={start:start,stop:stop,on:function(){return on},n:function(){return st?st.ps.length:0},gear:function(g){if(g!=null&&W.hasOwnProperty(g)){gear=g;deg=0;upd()}return gear},set:function(a){if(on){paused=true;deg=a;set(a)}},play:function(){paused=false}};
addEventListener("DOMContentLoaded",function(){var bar=document.getElementById("bar");if(!bar)return;
 btn=document.createElement("button");btn.id="kpb";btn.textContent="Коробка";btn.style.display="none";btn.title="Работа коробки передач и приводов";btn.onclick=function(){on?stop():start()};
 gb=document.createElement("button");gb.id="kpg";gb.style.display="none";gb.onclick=next;
 var ref=document.getElementById("rem")||document.getElementById("rs");bar.insertBefore(btn,ref);bar.insertBefore(gb,ref);
 var t=setInterval(function(){if(DR&&L().some(function(e){return e.g.name===DR.show})){btn.style.display="";clearInterval(t)}},1000);
 var cb=document.getElementById("crk");if(cb)cb.addEventListener("click",function(){if(on)stop()},true)});
addEventListener("pointerdown",function(e){if(on&&e.target&&/^(go|k|dr|kz)$/.test(e.target.id))stop()},true);
})();
