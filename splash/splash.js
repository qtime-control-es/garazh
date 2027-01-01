/* Заставка загрузки гаража: изогнутые стеклянные экраны, в центре узлы Master в рентгене (двигатель → подвеска → коробка).
   Показывается, пока грузится машина, и держится не меньше 30 с с момента открытия страницы; «Открыть сейчас» — сразу.
   Процент берётся из строки загрузки гаража (#load), данные машины — из cars.json и её menu.json. */

import * as THREE from './lib/three.module.min.js?v=1';
import {GLTFLoader} from './lib/GLTFLoader.js?v=1';
import {MeshoptDecoder} from './lib/meshopt_decoder.module.js?v=1';
const SKIP=navigator.webdriver&&!/[?&]splash\b/.test(location.search);
if(SKIP){const q=document.getElementById('qs');if(q)q.remove()}else{
const $=id=>document.getElementById(id),MIN=30000,T0=0,PHONE=matchMedia('(pointer:coarse)').matches||innerWidth<820,DPR=Math.min(2,devicePixelRatio||1),D2R=Math.PI/180;
let prog=0,ready=false,closing=false,cache=null;
/* данные машины (на сайте — из cars.json / menu.json выбранной машины) */
const ID=(window.QBOOT&&QBOOT.car)||'master',CAR={name:'',model:'',yrs:'',body:'',eng:'',gb:'',parts:0,sys:[]};
fetch('cars.json').then(r=>r.json()).then(j=>{const c=(j.cars||[]).find(x=>x.id===ID);if(!c)return;CAR.name=(c.name||'').toUpperCase();CAR.model=c.name||'';CAR.yrs=c.years||'';CAR.body=(c.config||'').split('·')[0].trim();CAR.eng=c.engine||'—';CAR.gb=(c.gearbox||'—').split(',')[0];CAR.parts=c.parts||0;$('qs-fn').textContent=CAR.name}).catch(()=>{});
fetch('cars/'+ID+'/menu.json').then(r=>r.json()).then(m=>{const n={};for(const [p,rows] of m.branches||[])for(const r of rows)n[p[0]]=(n[p[0]]||0)+r[2].length;CAR.sys=Object.entries(n).sort((a,b)=>b[1]-a[1]).slice(0,5)}).catch(()=>{});
const SP=new URL('.',import.meta.url).href;
const UN=[{f:'engine.glb',n:'ДВИГАТЕЛЬ',i:['M9T 2.3 dCi · 4 цилиндра','Рабочий объём 2 298 см³','Деталей в узле 548']},
 {f:'susp.glb',n:'ПЕРЕДНЯЯ ПОДВЕСКА',i:['Стойка McPherson · ступица','Тормозной механизм','Деталей в узле 92']},
 {f:'gear.glb',n:'КОРОБКА ПЕРЕДАЧ',i:['PF6 · 6 ступеней','Сцепление · главная передача','Деталей в узле 297']}];
/* ---------- звёзды ---------- */
const sc=$('qs-stars'),sg=sc.getContext('2d');let S=[];function VW(){return document.documentElement.clientWidth||innerWidth}function VH(){return document.documentElement.clientHeight||innerHeight}
function stars(){sc.width=VW()*DPR;sc.height=VH()*DPR;S=[];for(let i=0;i<170;i++)S.push([Math.random()*sc.width,Math.random()*sc.height,Math.random()*1.3*DPR,Math.random()*6.28])}
addEventListener('resize',stars);stars();
/* ---------- 3D-сцена ---------- */
const cv=$('qs-gl'),R=new THREE.WebGLRenderer({canvas:cv,antialias:!PHONE,alpha:true,powerPreference:'low-power'});
/* телефон сбросил 3D (не хватило памяти) — сразу открываем машину, а не держим пустую заставку */
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();close()});R.setPixelRatio(DPR);
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(38,1,.05,100),TGT=new THREE.Vector3(0,-.2,-4);
const PX=PHONE?140:190;/* пикселей текстуры на единицу */
const CY='#aef6ff',GL='#5fdcff';
/* ---- отрисовка стекла на canvas ---- */
function rr(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
function glass(g,w,h,m,r){g.clearRect(0,0,w,h);const x=m,y=m,W=w-2*m,H=h-2*m;
 rr(g,x,y,W,H,r);const gr=g.createLinearGradient(0,y,W*.4,y+H);gr.addColorStop(0,'rgba(110,215,255,.30)');gr.addColorStop(.35,'rgba(30,110,170,.16)');gr.addColorStop(.75,'rgba(15,60,110,.18)');gr.addColorStop(1,'rgba(80,190,250,.26)');g.fillStyle=gr;g.fill();
 g.save();g.shadowColor=GL;g.shadowBlur=m*.9;g.lineWidth=5;g.strokeStyle='rgba(170,245,255,.95)';rr(g,x,y,W,H,r);g.stroke();g.shadowBlur=m*.45;g.stroke();g.restore();
 g.lineWidth=2;g.strokeStyle='rgba(150,235,255,.25)';rr(g,x+10,y+10,W-20,H-20,Math.max(2,r-8));g.stroke();
 const sh=g.createLinearGradient(0,y,0,y+H*.35);sh.addColorStop(0,'rgba(220,250,255,.14)');sh.addColorStop(1,'rgba(220,250,255,0)');g.fillStyle=sh;rr(g,x+4,y+4,W-8,H*.35,r);g.fill()}
function tx(g,s,x,y,sz,col,wt,al,glow){g.font=`${wt||500} ${sz}px "SF Pro Display",-apple-system,"Segoe UI",Roboto,Arial,sans-serif`;g.textAlign=al||'left';g.textBaseline='alphabetic';g.fillStyle=col||'#d2f4ff';if(glow){g.shadowColor=GL;g.shadowBlur=glow}g.fillText(s,x,y);g.shadowBlur=0}
function bar(g,x,y,w,v,h){h=h||9;g.fillStyle='rgba(120,220,255,.16)';rr(g,x,y,w,h,h/2);g.fill();if(v<=0)return;const gr=g.createLinearGradient(x,0,x+w,0);gr.addColorStop(0,'#2ab0e6');gr.addColorStop(1,'#b0f7ff');g.fillStyle=gr;g.shadowColor=GL;g.shadowBlur=12;rr(g,x,y,Math.max(h,w*v),h,h/2);g.fill();g.shadowBlur=0}
function spark(g,x,y,w,h,t,seed,col){g.save();g.beginPath();for(let i=0;i<=w;i+=3){const yy=y+h*.55-Math.sin(i*.05+t*1.6+seed)*h*.2-Math.sin(i*.13+t*.9+seed*2)*h*.14-(i/w)*h*.18;i?g.lineTo(x+i,yy):g.moveTo(x+i,yy)}
 g.strokeStyle=col||'#9ff4ff';g.lineWidth=2.5;g.shadowColor=GL;g.shadowBlur=10;g.stroke();g.shadowBlur=0;g.lineTo(x+w,y+h);g.lineTo(x,y+h);g.closePath();const gr=g.createLinearGradient(0,y,0,y+h);gr.addColorStop(0,'rgba(111,232,255,.28)');gr.addColorStop(1,'rgba(111,232,255,0)');g.fillStyle=gr;g.fill();g.restore()}
function bars(g,x,y,w,h,t,seed,n){n=n||12;for(let i=0;i<n;i++){const v=.2+.75*Math.abs(Math.sin(i*1.7+seed+t*.8));g.fillStyle=`rgba(150,238,255,${.35+.55*v})`;g.fillRect(x+i*w/n,y+h-v*h,w/n-4,v*h)}}
function ring(g,cx,cy,r,v,t,lw){g.lineWidth=lw||6;g.strokeStyle='rgba(140,230,255,.18)';g.beginPath();g.arc(cx,cy,r,0,6.283);g.stroke();g.strokeStyle='#a8f6ff';g.shadowColor=GL;g.shadowBlur=14;g.beginPath();g.arc(cx,cy,r,-1.57,-1.57+6.283*v);g.stroke();g.shadowBlur=0;g.lineWidth=2;g.strokeStyle='rgba(150,235,255,.6)';g.beginPath();g.arc(cx,cy,r*.72,t,t+4);g.stroke()}
/* ---- изогнутая панель на цилиндре ---- */
const RAD=6;const panels=[];
function curved(th0,th1,y0,y1,r,draw,m,px){m=m||26;px=px||PX;const w=Math.round(r*(th1-th0)*D2R*px),h=Math.round((y1-y0)*px);const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');
 const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;
 const geo=new THREE.PlaneGeometry(1,1,40,1),p=geo.attributes.position;for(let i=0;i<p.count;i++){const th=(th0+(p.getX(i)+.5)*(th1-th0))*D2R,y=y0+(p.getY(i)+.5)*(y1-y0);p.setXYZ(i,r*Math.sin(th),y,-r*Math.cos(th))}geo.computeBoundingSphere();
 const mesh=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,side:THREE.DoubleSide}));mesh.renderOrder=1;scene.add(mesh);
 const P={c,g,tex,w,h,m,draw,mesh};panels.push(P);return P}
/* ---------- панели ---------- */
const sysRows=CAR.sys;
const PL=curved(-54.2,-19.2,-1.25,2.75,RAD,(g,P,t,p)=>{const m=P.m;glass(g,P.w,P.h,m,26);const L=m+30,Rr=P.w-m-30;
 tx(g,'СТАТУС',L,m+62,40,'#eafcff',600,'left',12);tx(g,'ЗАГРУЗКИ',L,m+106,40,'#eafcff',600,'left',12);
 const el=(performance.now()-T0)/1000;tx(g,'Таймлайн',L,m+150,24,'#cdeefa');tx(g,`00:${String(Math.floor(el)%60).padStart(2,'0')}`,Rr,m+150,24,'#fff',600,'right');bar(g,L,m+164,Rr-L,Math.min(1,el*1000/MIN));
 tx(g,'ОТСЛЕЖИВАНИЕ',L,m+214,24,CY,600,'left',6);tx(g,'УЗЛОВ',L,m+242,24,CY,600,'left',6);
 const gy=(m+262+P.h-m-100)/2;globe(g,(L+Rr)/2+12,gy,Math.min((Rr-L)/2-70,(P.h-m-100-(m+262))/2-10),t,p);
 g.strokeStyle='rgba(140,230,255,.5)';g.lineWidth=2;g.beginPath();g.moveTo(L+4,m+262);g.lineTo(L+4,P.h-m-110);g.stroke();for(let i=0;i<6;i++){g.beginPath();g.arc(L+4,m+268+i*(P.h-2*m-380)/5,5,0,6.283);g.fillStyle=i/6<p?'#b0f7ff':'rgba(140,230,255,.3)';g.fill()}
 const by=P.h-m-70;const gr=g.createRadialGradient(L+14,by-4,3,L+20,by,20);gr.addColorStop(0,'#9be8ff');gr.addColorStop(1,'#0b3a6a');g.fillStyle=gr;g.beginPath();g.arc(L+20,by,18,0,6.283);g.fill();
 tx(g,'Память телефона',L+50,by+8,24,'#d7f5ff');tx(g,cache==null?'—':cache?'есть':'нет',Rr,by+8,24,'#fff',600,'right');spark(g,L,by+20,Rr-L,40,t,1)});
const LAND=[];for(let i=0;i<3200;i++){const la=Math.asin(Math.random()*2-1),lo=Math.random()*6.283;const n=Math.sin(lo*3+la*2)+Math.sin(lo*5-la*4)*.6+Math.cos(la*6+lo)*.5;if(n>.3)LAND.push([la,lo])}
function globe(g,cx,cy,R0,t,p){const gr=g.createRadialGradient(cx-R0*.35,cy-R0*.4,R0*.1,cx,cy,R0);gr.addColorStop(0,'#86e2ff');gr.addColorStop(.5,'#1f74b6');gr.addColorStop(1,'#06223f');g.fillStyle=gr;g.beginPath();g.arc(cx,cy,R0,0,6.283);g.fill();
 for(const [la,lo] of LAND){const l=lo+t*.25,x=Math.cos(la)*Math.sin(l),z=Math.cos(la)*Math.cos(l);if(z<0)continue;g.fillStyle=`rgba(205,250,220,${.3+.6*z})`;g.fillRect(cx+x*R0-2,cy-Math.sin(la)*R0-2,4,4)}
 g.save();g.shadowColor=GL;g.shadowBlur=20;g.strokeStyle='rgba(180,248,255,.95)';g.lineWidth=2.5;g.beginPath();g.arc(cx,cy,R0,0,6.283);g.stroke();g.restore();
 for(let k=0;k<3;k++){g.save();g.translate(cx,cy);g.rotate(-.5+k*.6);const rx=R0*1.2+k*R0*.14,ry=R0*.3+k*R0*.18;g.strokeStyle=`rgba(150,235,255,${.6-k*.14})`;g.lineWidth=1.6;g.beginPath();g.ellipse(0,0,rx,ry,0,0,6.283);g.stroke();
  const a=t*(.6+k*.25)+k*2;g.fillStyle='#e8fdff';g.shadowColor='#9ff4ff';g.shadowBlur=12;g.beginPath();g.arc(Math.cos(a)*rx,Math.sin(a)*ry,4.5,0,6.283);g.fill();g.restore()}}
const PC=curved(-20.6,20.6,-1.25,2.75,RAD,(g,P,t,p,pc,u)=>{const m=P.m;glass(g,P.w,P.h,m,26);const L=m+32,Rr=P.w-m-32,C=P.w/2;
 tx(g,u?u.n:'ДВИГАТЕЛЬ',C,m+58,38,'#eafcff',600,'center',12);
 tx(g,'Телеметрия',L,m+104,24,'#ff6464',500,'left');tx(g,p<1?'ЗАГРУЗКА':'ГОТОВО',Rr,m+104,24,p<1?'#ff6464':'#8fffd0',600,'right');
 (u?u.i:UN[0].i).forEach((s,i)=>tx(g,s,L,m+142+i*30,23,'#cdeefa'));
 const cx=Rr-46,cy=m+200;g.save();g.shadowColor=GL;g.shadowBlur=14;g.strokeStyle='#b0f7ff';g.lineWidth=3;g.beginPath();g.arc(cx,cy,40,0,6.283);g.stroke();g.beginPath();g.arc(cx,cy,30,t,t+4.2);g.stroke();g.lineWidth=4;g.beginPath();g.moveTo(cx-11,cy-11);g.lineTo(cx+11,cy+11);g.moveTo(cx+11,cy-11);g.lineTo(cx-11,cy+11);g.stroke();g.restore();
 const y1=P.h-m-178,hw=(Rr-L-40)/2;tx(g,'Геометрия',L,y1,23,'#cdeefa');tx(g,pc+'%',L+hw,y1,23,'#fff',600,'right');bar(g,L,y1+12,hw,p);
 const p2=Math.max(0,Math.min(1,p*1.15-.15));tx(g,'Материалы',L+hw+40,y1,23,'#cdeefa');tx(g,Math.round(p2*100)+'%',Rr,y1,23,'#fff',600,'right');bar(g,L+hw+40,y1+12,hw,p2);
 const by=P.h-m-128;g.strokeStyle='rgba(140,225,255,.4)';g.lineWidth=2;rr(g,L,by,Rr-L,100,12);g.stroke();g.fillStyle='rgba(60,160,210,.08)';g.fill();
 tx(g,'СОСТОЯНИЕ МОДЕЛИ',L+16,by+32,22,'#eafcff',700);tx(g,pc<40?'Кузов: загрузка':pc<80?'Агрегаты: загрузка':'Модель: собрана',L+16,by+62,21,'#cdeefa');tx(g,pc<60?'Каталог: ожидание':'Каталог: готов',L+16,by+88,21,'#cdeefa');
 spark(g,Rr-250,by+14,232,76,t,3)});
const PR=curved(19.2,54.2,-1.25,2.75,RAD,(g,P,t,p,pc)=>{const m=P.m;glass(g,P.w,P.h,m,26);const L=m+30,Rr=P.w-m-30;
 tx(g,'АВТОМОБИЛЬ',L,m+62,40,'#eafcff',600,'left',12);tx(g,CAR.model,L,m+104,24,'#cdeefa');
 [['Годы',CAR.yrs],['Кузов',CAR.body],['Двигатель',CAR.eng],['Коробка',CAR.gb],['Деталей',CAR.parts.toLocaleString('ru-RU')]].forEach((r,i)=>{tx(g,r[0],L,m+140+i*30,23,'#cdeefa');tx(g,r[1],Rr,m+140+i*30,23,'#fff',600,'right')});
 bar(g,L,m+286,Rr-L,p);tx(g,'СИСТЕМЫ',L,m+336,24,CY,600,'left',6);
 [['Кузов и защита',30],['Двигатель',60],['Трансмиссия',90]].forEach((r,i)=>{tx(g,r[0],L,m+370+i*30,23,'#cdeefa');tx(g,pc>=r[1]?'готово':Math.round(pc/r[1]*100)+'%',Rr,m+370+i*30,23,pc>=r[1]?'#8fffd0':'#fff',600,'right')});
 bar(g,L,m+450,Rr-L,Math.max(0,p*1.1-.1));tx(g,'УЗЛЫ',L,m+500,24,CY,600,'left',6);
 ['Подвеска и колёса','Салон и сиденья'].forEach((s,i)=>{const y=m+514+i*50;g.strokeStyle='rgba(140,225,255,.35)';g.lineWidth=2;rr(g,L,y,Rr-L,40,8);g.stroke();g.fillStyle='rgba(60,160,210,.08)';g.fill();tx(g,s,L+14,y+27,21,'#cdeefa')})});
const TAG=curved(-10,10,2.95,3.35,RAD,(g,P,t,p)=>{const m=P.m;glass(g,P.w,P.h,m,(P.h-2*m)/2);tx(g,p<1?'ЗАГРУЗКА СИСТЕМ':'СИСТЕМЫ В НОРМЕ',P.w/2,P.h/2+9,25,'#d4f8ff',600,'center',10);
 g.strokeStyle=CY;g.lineWidth=2;rr(g,m+26,P.h/2-9,16,18,3);g.stroke();g.beginPath();g.arc(P.w-m-34,P.h/2,8,0,4.5);g.stroke()},20);
const RAIL=curved(-58.5,-55,-.2,1.9,RAD-.1,(g,P,t)=>{const m=P.m;glass(g,P.w,P.h,m,(P.w-2*m)/2);const cx=P.w/2;g.strokeStyle=CY;g.lineWidth=2.5;g.shadowColor=GL;g.shadowBlur=8;
 const n=6,y0=m+28,st=(P.h-2*m-56)/(n-1);for(let i=0;i<n;i++){const y=y0+i*st;g.beginPath();if(i==0){g.moveTo(cx-9,y+4);g.lineTo(cx,y-5);g.lineTo(cx+9,y+4)}else if(i==n-1){g.moveTo(cx-9,y-4);g.lineTo(cx,y+5);g.lineTo(cx+9,y-4)}else if(i==1){g.arc(cx,y,10,0,6.283);g.moveTo(cx-10,y);g.lineTo(cx+10,y)}else if(i==2){g.arc(cx,y,10,.6,5.8)}else if(i==3){rr(g,cx-8,y-10,16,20,3)}else{rr(g,cx-5,y-11,10,16,5)}g.stroke()}g.shadowBlur=0},18);
/* нижние панели — на меньшем радиусе, наклонены */
function tilt(P,rz,rx){const gp=new THREE.Group();scene.remove(P.mesh);gp.add(P.mesh);scene.add(gp);gp.rotation.z=rz;gp.rotation.x=rx||0;return gp}
const PBL=curved(-64,-33,-2.75,-1.25,4.1,(g,P,t,p,pc)=>{const m=P.m;glass(g,P.w,P.h,m,22);const L=m+28,Rr=P.w-m-28;tx(g,'РАЗБОР ПО УЗЛАМ',L,m+50,32,'#eafcff',600,'left',10);
 const gr=g.createLinearGradient(L,0,Rr,0);gr.addColorStop(0,'rgba(150,235,255,0)');gr.addColorStop(.5,'rgba(150,235,255,.6)');gr.addColorStop(1,'rgba(150,235,255,0)');g.fillStyle=gr;g.fillRect(L,m+66,Rr-L,2);
 CAR.sys.forEach((s,i)=>{const y=m+106+i*42,on=pc>=(i+1)*19;g.strokeStyle='rgba(150,235,255,.7)';g.lineWidth=2;g.beginPath();g.arc(L+15,y-8,15,0,6.283);g.fillStyle=on?'rgba(111,232,255,.4)':'rgba(0,0,0,0)';g.fill();g.stroke();
  tx(g,String(i+1),L+15,y,17,'#d8faff',600,'center');tx(g,s[0],L+42,y,23,'#d7f5ff');tx(g,String(s[1]),Rr,y,22,'#fff',600,'right')})},22,250);
tilt(PBL,-.07,.1);
const PBR=curved(33,64,-2.55,-1.35,4.1,(g,P,t,p,pc)=>{const m=P.m;glass(g,P.w,P.h,m,22);const L=m+28,Rr=P.w-m-28;tx(g,'СВЯЗЬ С QTIME',L,m+50,32,'#eafcff',600,'left',10);
 tx(g,'Каталог деталей: '+(pc<60?'ожидание':'готов'),L,m+88,22,'#cdeefa');tx(g,'Коды QTime: '+(pc<85?'ожидание':'готовы'),L,m+116,22,'#cdeefa');
 tx(g,'Скорость',L,m+146,22,'#cdeefa');tx(g,p<1?(3.6+Math.sin(t)*.8).toFixed(1)+' МБ/с':'—',Rr,m+146,22,'#fff',600,'right');bar(g,L,P.h-m-34,Rr-L,p)},22,250);
tilt(PBR,.03,.1);
/* пульт управления — три кнопки и капсула, смотрят в камеру */
const CTL=curved(-17,17,-2.95,-2.45,3.1,(g,P,t,p,pc)=>{const m=P.m,h=P.h-2*m,cy=P.h/2,W=P.w;
 function btn(cx,k){g.save();g.shadowColor=GL;g.shadowBlur=16;g.fillStyle='rgba(40,130,180,.25)';g.strokeStyle='rgba(170,245,255,.85)';g.lineWidth=3;g.beginPath();g.arc(cx,cy,h/2-4,0,6.283);g.fill();g.stroke();g.restore();
  g.strokeStyle=CY;g.lineWidth=2.5;g.beginPath();if(k){g.moveTo(cx-14,cy-6);g.lineTo(cx-14,cy-14);g.lineTo(cx-6,cy-14);g.moveTo(cx+14,cy+6);g.lineTo(cx+14,cy+14);g.lineTo(cx+6,cy+14);g.moveTo(cx+14,cy-6);g.lineTo(cx+14,cy-14);g.lineTo(cx+6,cy-14);g.moveTo(cx-14,cy+6);g.lineTo(cx-14,cy+14);g.lineTo(cx-6,cy+14);g.moveTo(cx+5,cy);g.arc(cx,cy,5,0,6.283)}else{g.moveTo(cx-15,cy);g.lineTo(cx+15,cy);g.moveTo(cx,cy-15);g.lineTo(cx,cy+15);g.moveTo(cx-5,cy-10);g.lineTo(cx,cy-15);g.lineTo(cx+5,cy-10);g.moveTo(cx-5,cy+10);g.lineTo(cx,cy+15);g.lineTo(cx+5,cy+10)}g.stroke()}
 g.clearRect(0,0,W,P.h);btn(m+h/2,0);btn(W-m-h/2,1);
 const pw=W*.42,px=(W-pw)/2;g.save();g.shadowColor=GL;g.shadowBlur=16;g.fillStyle='rgba(40,130,180,.25)';g.strokeStyle='rgba(170,245,255,.85)';g.lineWidth=3;rr(g,px,m+2,pw,h-4,(h-4)/2);g.fill();g.stroke();g.restore();
 ring(g,px+h/2+2,cy,h/2-18,p,t*2,5);tx(g,'МОДЕЛЬ',px+h+10,cy-4,17,'#d4f8ff',600);tx(g,pc+'%',px+h+10,cy+20,17,'#fff',600);
 g.strokeStyle=CY;g.lineWidth=3;g.beginPath();g.moveTo(px+pw-38,cy-10);g.lineTo(px+pw-28,cy);g.lineTo(px+pw-38,cy+10);g.stroke()},14,230);
/* ---------- изогнутая консоль-стол ---------- */
const CON={th0:-29,th1:29,r0:3.5,r1:4.55,y:-1.95,th:.18,rise:.45};const cy_=r=>CON.y+(r-CON.r0)/(CON.r1-CON.r0)*CON.rise;
(function(){const c=document.createElement('canvas'),w=1500,h=300;c.width=w;c.height=h;const g=c.getContext('2d');const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;
 const n=64,pos=[],uv=[],idx=[];for(let i=0;i<=n;i++){const th=(CON.th0+(CON.th1-CON.th0)*i/n)*D2R;for(const [j,r] of [[0,CON.r0],[1,CON.r1]]){pos.push(r*Math.sin(th),cy_(r),-r*Math.cos(th));uv.push(i/n,j)}}
 for(let i=0;i<n;i++){const a=i*2;idx.push(a,a+2,a+1,a+1,a+2,a+3)}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(idx);
 const top=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,side:2}));top.renderOrder=1;scene.add(top);
 /* передний борт */
 const fp=[],fi=[];for(let i=0;i<=n;i++){const th=(CON.th0+(CON.th1-CON.th0)*i/n)*D2R;fp.push(CON.r0*Math.sin(th),CON.y,-CON.r0*Math.cos(th),(CON.r0+.15)*Math.sin(th),CON.y-CON.th,-(CON.r0+.15)*Math.cos(th))}
 for(let i=0;i<n;i++){const a=i*2;fi.push(a,a+2,a+1,a+1,a+2,a+3)}const fg=new THREE.BufferGeometry();fg.setAttribute('position',new THREE.Float32BufferAttribute(fp,3));fg.setIndex(fi);
 const front=new THREE.Mesh(fg,new THREE.MeshBasicMaterial({color:0x3aa8d8,transparent:true,opacity:.22,depthWrite:false,side:2,blending:THREE.AdditiveBlending}));scene.add(front);
 /* светящиеся кромки */
 const lp=[];function arc(r,y){for(let i=0;i<n;i++){const a=(CON.th0+(CON.th1-CON.th0)*i/n)*D2R,b=(CON.th0+(CON.th1-CON.th0)*(i+1)/n)*D2R;lp.push(r*Math.sin(a),y,-r*Math.cos(a),r*Math.sin(b),y,-r*Math.cos(b))}}
 arc(CON.r0,CON.y);arc(CON.r1,cy_(CON.r1));arc(CON.r0+.15,CON.y-CON.th);
 for(const d of [CON.th0,CON.th1]){const a=d*D2R;lp.push(CON.r0*Math.sin(a),CON.y,-CON.r0*Math.cos(a),CON.r1*Math.sin(a),cy_(CON.r1),-CON.r1*Math.cos(a));lp.push(CON.r0*Math.sin(a),CON.y,-CON.r0*Math.cos(a),(CON.r0+.15)*Math.sin(a),CON.y-CON.th,-(CON.r0+.15)*Math.cos(a))}
 const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(lp,3));
 scene.add(new THREE.LineSegments(lg,new THREE.LineBasicMaterial({color:0xb8f8ff,transparent:true,opacity:.95,blending:THREE.AdditiveBlending,depthWrite:false})));
 panels.push({c,g,tex,w,h,m:0,draw:(g,P,t,p,pc)=>{g.clearRect(0,0,w,h);const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'rgba(120,220,255,.34)');gr.addColorStop(1,'rgba(40,120,180,.18)');g.fillStyle=gr;g.fillRect(0,0,w,h);
  g.fillStyle='rgba(200,250,255,.5)';g.fillRect(0,0,w,3);g.fillRect(0,h-3,w,3);for(let k=0;k<22;k++){const x=40+k*65;g.save();g.shadowColor=GL;g.shadowBlur=8;g.fillStyle=(k+Math.floor(t*2))%5==0?'rgba(190,250,255,.9)':'rgba(120,220,255,.35)';rr(g,x,h-34,48,16,6);g.fill();g.restore()}
  const cells=[[60,230],[310,220],[550,400],[970,220],[1210,230]];cells.forEach(([x,cw],i)=>{g.strokeStyle='rgba(170,245,255,.55)';g.lineWidth=3;rr(g,x,30,cw,h-84,16);g.stroke();g.fillStyle='rgba(20,80,130,.25)';g.fill();
   if(i==0)bars(g,x+22,70,cw-44,h-150,t,1,10);if(i==1)spark(g,x+14,70,cw-28,h-150,t,5);if(i==3)spark(g,x+14,70,cw-28,h-150,t,8,'#c4b2ff');if(i==4)bars(g,x+22,70,cw-44,h-150,t,4,10);
   if(i==2){ring(g,x+cw/2,h/2,80,p,t,8);tx(g,pc+'%',x+cw/2,h/2+14,40,'#eafcff',600,'center',10);for(let k=0;k<6;k++){g.fillStyle=k/6<p?'#b0f7ff':'rgba(140,230,255,.3)';g.fillRect(x+30,70+k*28,40,10);g.fillRect(x+cw-70,70+k*28,40,10)}}})}});
})();
/* соединительные линии пульта */
(function(){const lp=[-.92,-2.7,-2.96, -2.2,-2.45,-3.4, .92,-2.7,-2.96, 2.2,-2.35,-3.4];const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(lp,3));scene.add(new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:0x8ff0ff,transparent:true,opacity:.6,blending:THREE.AdditiveBlending,depthWrite:false})))})();
/* ---------- голограмма узла над центральной панелью ---------- */
const vs='varying vec3 vN;varying vec3 vV;void main(){vec4 mv=modelViewMatrix*vec4(position,1.0);vV=-mv.xyz;vN=normalize(normalMatrix*normal);gl_Position=projectionMatrix*mv;}';
const fs='uniform float o;varying vec3 vN;varying vec3 vV;void main(){float f=1.0-abs(dot(normalize(vN),normalize(vV)));f=pow(f,2.0);gl_FragColor=vec4(vec3(0.02,0.16,0.24)+vec3(0.2,0.6,0.9)*f*0.7,(0.55+0.3*f)*o);}';
const fill=new THREE.ShaderMaterial({uniforms:{o:{value:1}},vertexShader:vs,fragmentShader:fs,transparent:true,depthWrite:true,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:2});
const lnV=new THREE.LineBasicMaterial({color:0x8feeff,transparent:true,opacity:.8,depthWrite:false});
const lnH=new THREE.LineBasicMaterial({color:0x3fc8f0,transparent:true,opacity:.16,blending:THREE.AdditiveBlending,depthWrite:false,depthTest:false});
const holo=new THREE.Group();holo.position.set(0,.2,-5.2);scene.add(holo);
for(let i=0;i<3;i++){const m=new THREE.Mesh(new THREE.RingGeometry(.8+i*.17,.813+i*.17,96),new THREE.MeshBasicMaterial({color:0x7fe9ff,transparent:true,opacity:.6-i*.17,side:2,blending:THREE.AdditiveBlending,depthWrite:false}));m.rotation.x=-Math.PI/2;m.renderOrder=3;holo.add(m)}
const spin=new THREE.Group();holo.add(spin);
if(ID!=='master')UN.forEach(u=>{u.i=[u.i[0].split(' · ')[0]+' — образец Master','Узлы этой машины — в гараже',''];});
const ld=new GLTFLoader();ld.setMeshoptDecoder(MeshoptDecoder);
function build(gltf){const root=new THREE.Group(),src=gltf.scene;src.updateMatrixWorld(true);const box=new THREE.Box3().setFromObject(src),c=box.getCenter(new THREE.Vector3()),sz=box.getSize(new THREE.Vector3()),s=1.5/Math.max(sz.x,sz.y,sz.z);
 /* контуры деталей посчитаны заранее и лежат в файле узла (линии) — при смене узла телефон ничего не считает */
 src.traverse(o=>{const M=o.matrixWorld;if(o.isMesh){const m=new THREE.Mesh(o.geometry,fill);m.matrixAutoUpdate=false;m.matrix.copy(M);m.renderOrder=2;root.add(m)}
  else if(o.isLineSegments){const lh=new THREE.LineSegments(o.geometry,lnH);lh.matrixAutoUpdate=false;lh.matrix.copy(M);lh.renderOrder=3;root.add(lh);const lv=new THREE.LineSegments(o.geometry,lnV);lv.matrixAutoUpdate=false;lv.matrix.copy(M);lv.renderOrder=4;root.add(lv)}});
 const w=new THREE.Group();root.position.copy(c).multiplyScalar(-1);w.add(root);w.scale.setScalar(s);w.position.y=sz.y*s/2+.02;return w}
const U=[];let cur=-1,tSw=0;
async function loadU(i){if(U[i])return U[i];return U[i]=build(await ld.loadAsync(SP+UN[i].f))}
/* в памяти только показанный узел и следующий; ушедший — выгружаем */
function free(i){const u=U[i];if(!u)return;u.traverse(o=>{if(o.geometry)o.geometry.dispose()});U[i]=null}
let loading=false;function want(i){if(U[i]||loading)return;loading=true;loadU(i).catch(()=>{}).then(()=>{loading=false})}
function show(i){if(cur>=0)spin.remove(U[cur]);cur=i;spin.add(U[i]);tSw=performance.now()}
const U0=+((location.search.match(/splash=(\d)/)||[])[1]||0)%3;
loading=true;loadU(U0).then(()=>{loading=false;show(U0)}).catch(()=>{loading=false});
/* ---------- кадр камеры: всё видно на любом экране ---------- */
const KEY=[];scene.updateMatrixWorld(true);scene.traverse(o=>{if((o.isMesh||o.isLineSegments)&&!holo.getObjectById(o.id)){const p=o.geometry.attributes.position;for(let k=0;k<p.count;k+=3)KEY.push(new THREE.Vector3().fromBufferAttribute(p,k).applyMatrix4(o.matrixWorld))}});
function size(){const w=VW(),h=VH();R.setPixelRatio(DPR);R.setSize(w,h,false);cam.aspect=w/h;cam.fov=w<h?52:42;cam.clearViewOffset();cam.updateProjectionMatrix();
 /* отступаем камерой, пока сцена не влезет по ширине и высоте */
 const top=.92,bot=w<h?-.42:-.55,hy=(top-bot)/2;
 for(let d=0;d<40;d+=.1){cam.position.set(0,.8+d*.16,d);cam.lookAt(TGT);cam.updateMatrixWorld();let mx=0,y0=9,y1=-9;for(const k of KEY){const v=k.clone().project(cam);mx=Math.max(mx,Math.abs(v.x));y0=Math.min(y0,v.y);y1=Math.max(y1,v.y)}
  if(mx<.97&&(y1-y0)/2<hy){window.__fit={d,c:(y1+y0)/2,y0,y1}}if(mx<.97&&(y1-y0)/2<hy){const c=(y1+y0)/2,want=w<h?.1:.16;cam.setViewOffset(w,h,0,Math.round((want-c)*h/2),w,h);cam.updateProjectionMatrix();break}}}
addEventListener('resize',size);size();
/* iPhone при запуске с иконки может сначала дать неверный размер экрана — перепроверяем, иначе картинка мыльная */
setInterval(()=>{const w=VW(),h=VH();if(Math.abs(cv.width-Math.round(w*DPR))>2||Math.abs(cv.height-Math.round(h*DPR))>2){size();stars()}},500);
/* ---------- цикл ---------- */
let pi=-1;
function frame(now){const t=(now-T0)/1000,el=now-T0;if(!closing&&(el>=MIN&&ready))return close();const p=prog,pc=Math.round(p*100);
 sg.clearRect(0,0,sc.width,sc.height);for(const s of S){sg.fillStyle=`rgba(200,225,255,${.35+.35*Math.sin(t*1.3+s[3])})`;sg.fillRect(s[0],s[1],s[2],s[2])}
 /* экраны обновляем по одному за кадр — без рывков от перерисовки всех сразу */
 {const P=panels[pi=(pi+1)%panels.length];P.draw(P.g,P,t,p,pc,cur>=0?UN[cur]:null);P.tex.needsUpdate=true}
 if(cur>=0){spin.rotation.y=t*.45;const nx=(cur+1)%3;if(now-tSw>3000&&(ready||!PHONE))want(nx);if(now-tSw>8700&&U[nx]){const old=cur;show(nx);free(old)}
  /* плавно: проявление 0,9 с, перед сменой — угасание 0,7 с */
  const a=(now-tSw)/900,b=U[nx]?(8700-(now-tSw))/700:1;let k=Math.max(0,Math.min(1,a,b));k=k*k*(3-2*k);fill.uniforms.o.value=k;lnV.opacity=.62*k;lnH.opacity=.035*k}
 holo.children.forEach((m,i)=>{if(m.isMesh)m.rotation.z=t*(i%2?.3:-.2)});
 R.render(scene,cam);
 const left=Math.max(0,Math.ceil((MIN-el)/1000));$('qs-fp').textContent=!ready?`ЗАГРУЗКА МОДЕЛИ · ${pc}%`:`МОДЕЛЬ ГОТОВА · ОТКРЫТИЕ ЧЕРЕЗ ${left} С`;if(ready)$('qs-go').classList.add('on');
 raf=requestAnimationFrame(frame)}
let raf=requestAnimationFrame(frame);

/* ---------- связь с гаражом ---------- */
function readLoad(){const l=document.getElementById('load');if(!l){if(!ready){ready=true;prog=1;dispatchEvent(new Event('qsplash-ready'))}return}
 const t=l.textContent||'';if(cache==null&&/памяти/.test(t))cache=true;const m=t.match(/([\d.]+)\s*из\s*([\d.]+)/);if(m&&+m[2]>0){prog=Math.max(prog,Math.min(.95,+m[1]/+m[2]*.95));if(cache==null)cache=false}
 if(/Ошибка|Не удалось/.test(t)){ready=true;prog=1}}
new MutationObserver(readLoad).observe(document.body,{childList:true,subtree:true,characterData:true});setInterval(readLoad,300);readLoad();
$('qs-go').addEventListener('click',()=>close());
/* пока заставка на экране, гараж машину не рисует (она под заставкой не видна) — телефон не тянет две картинки сразу */
const QR=window.__qt&&__qt.pi,RND=QR&&QR.render;if(RND)QR.render=function(){};
function close(){if(closing)return;closing=true;if(RND)QR.render=RND;const q=$('qs');q.style.transition='opacity .6s';q.style.opacity='0';
 setTimeout(()=>{cancelAnimationFrame(raf);scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){if(o.material.map)o.material.map.dispose();o.material.dispose()}});R.dispose();R.forceContextLoss();q.remove();dispatchEvent(new Event('qsplash-closed'))},650)}

}
