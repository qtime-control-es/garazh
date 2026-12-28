// 3D-сцена планировщика: машина на улице, двери, отсек, вещи.
import * as THREE from 'three';
import {GLTFLoader} from './lib/GLTFLoader.js';
import {OrbitControls} from './lib/OrbitControls.js';
import {MeshoptDecoder} from './lib/meshopt_decoder.module.js';
import {robots} from './robots.js?v=3';

export function start(view,api){
const c=document.getElementById('c'),host=document.getElementById('view'),load=document.getElementById('load');
const phone=matchMedia('(pointer:coarse)').matches||innerWidth<800;
let r;try{r=new THREE.WebGLRenderer({canvas:c,antialias:true,powerPreference:'high-performance'})}catch(e){api.fail('noGL');return}
r.setPixelRatio(Math.min(devicePixelRatio,phone?1.75:2));
r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;r.toneMapping=THREE.ACESFilmicToneMapping;r.outputColorSpace=THREE.SRGBColorSpace;r.localClippingEnabled=true;
const s=new THREE.Scene();s.fog=new THREE.Fog(0xc9d8e8,40,120);
s.add(new THREE.Mesh(new THREE.SphereGeometry(300,24,12),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 p;void main(){float h=max(p.y,0.);vec3 col=mix(vec3(.78,.86,.95),vec3(.32,.55,.86),pow(h,.55));gl_FragColor=vec4(col,1.);}'})));
const cvt=(w,h,f,rep)=>{const e=document.createElement('canvas');e.width=w;e.height=h;f(e.getContext('2d'),w,h);const t=new THREE.CanvasTexture(e);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;if(rep)t.repeat.set(...rep);t.anisotropy=8;return t};
let seed=3;const rand=()=>(seed=(seed*16807)%2147483647)/2147483647;
// земля: стоянка, тротуар, дорога (процедурно — ничего не грузим)
const asph=cvt(512,512,(g,w,h)=>{g.fillStyle='#45474a';g.fillRect(0,0,w,h);for(let i=0;i<14000;i++){const v=50+rand()*45|0;g.fillStyle=`rgb(${v},${v},${v+2})`;g.fillRect(rand()*w,rand()*h,2,2)}},[30,30]);
const ground=new THREE.Mesh(new THREE.PlaneGeometry(120,120),new THREE.MeshStandardMaterial({map:asph,roughness:.95}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;s.add(ground);
const mk=(w,d,h,col,x,z,y=0)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({color:col,roughness:.9}));m.position.set(x,y+h/2,z);m.receiveShadow=true;s.add(m);return m};
mk(120,4,.14,0xbdb7ad,0,-8);mk(120,4,.14,0xbdb7ad,0,9.5);// тротуары
for(let x=-50;x<=50;x+=6)mk(3,.15,.01,0xf2f2f2,x,-12.2,.005);// разметка дороги
// жёлтая зона погрузки за машиной
for(const [w,d,x,z] of [[9,.12,-5.5,-2.6],[9,.12,-5.5,2.6],[.12,5.3,-10,0]])mk(w,d,.012,0xe3b51e,x,z,.004);
s.add(new THREE.HemisphereLight(0xcfe2ff,0x5a5048,.95));
const sun=new THREE.DirectionalLight(0xfff2dd,2.5);sun.position.set(-8,16,10);sun.castShadow=true;const sm=phone?1024:2048;sun.shadow.mapSize.set(sm,sm);
Object.assign(sun.shadow.camera,{left:-12,right:12,top:12,bottom:-12,near:1,far:50});sun.shadow.bias=-.0004;sun.shadow.normalBias=.02;s.add(sun);
const pm=new THREE.PMREMGenerator(r);s.environment=pm.fromScene(s,.01,.1,200,{size:256,position:new THREE.Vector3(0,1.4,0)}).texture;
const paintEnv=(()=>{const R=new THREE.Scene();const B=(c,sx,sy,sz,x,y,z,side)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),new THREE.MeshBasicMaterial({color:new THREE.Color(...c),side:side?THREE.BackSide:THREE.FrontSide}));m.position.set(x,y,z);R.add(m)};
 B([.09,.1,.12],200,100,200,0,50,0,1);B([.01,.012,.02],200,100,200,0,-50.02,0,1);B([2.4,2.45,2.6],200,.5,200,0,45,0);B([7,7,7],80,4,.5,0,9,-30);B([7,7,7],80,4,.5,0,9,30);B([5,5,5],.5,4,80,40,9,0);B([5,5,5],.5,4,80,-40,9,0);B([1.2,1.25,1.35],80,6,.5,0,2,-29.5);B([1.2,1.25,1.35],80,6,.5,0,2,29.5);
 return pm.fromScene(R,.01).texture})();
const cam=new THREE.PerspectiveCamera(phone?50:40,1,.1,400);
const ctl=new OrbitControls(cam,c);ctl.enableDamping=true;ctl.minDistance=2.5;ctl.maxDistance=22;ctl.maxPolarAngle=Math.PI*.49;ctl.enablePan=false;
// камера: машина крупно в кадре (расстояние по ширине экрана)
let camTw=null,camBack=null;
const OUT_DIR=new THREE.Vector3(-8.9,2.3,7.2).normalize();
function fitDist(w,h){const vf=cam.fov*Math.PI/180,hf=2*Math.atan(Math.tan(vf/2)*cam.aspect);return Math.max(h/2/Math.tan(vf/2),w/2/Math.tan(hf/2))*1.06}
function camOut(){ctl.target.set(-.35,1.05,0);cam.position.copy(ctl.target).addScaledVector(OUT_DIR,fitDist(cam.aspect<1.7?7.3:6.6,2.9));ctl.update()}
camOut();window.__v={cam,ctl,view,scene:s};
let camMoved=false;function size(){const w=host.clientWidth,h=host.clientHeight;r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();if(!camMoved&&!camTw)camOut()}size();ctl.addEventListener('start',()=>{camMoved=true});addEventListener('resize',size);new ResizeObserver(size).observe(host);
const ld=new GLTFLoader();ld.setMeshoptDecoder(MeshoptDecoder);
robots.init(s);

// ===== отсек: размеры из vehicles.js =====
let V=api.V();const holdG=new THREE.Group();s.add(holdG);
const W2=()=>V.hold.W/200;
const toWorld=(u,v,w)=>new THREE.Vector3(V.scene.x0-u/100,V.scene.y0+w/100,-W2()+v/100);
const ringMat=new THREE.MeshStandardMaterial({color:0x1fb5a5,emissive:0x0d6b62,emissiveIntensity:0,metalness:.6,roughness:.35});let ringsOn=false;
let frameG=null,glassOn=false;
function buildHold(){holdG.clear();frameG=new THREE.Group();frameG.visible=glassOn;holdG.add(frameG);const H=V.hold,a=toWorld(0,0,0),b=toWorld(H.L,H.W,H.H);
 const box=new THREE.Box3(a.clone().min(b),a.clone().max(b));const edges=new THREE.Box3Helper(box,0x40e0d0);edges.material.transparent=true;edges.material.opacity=.3;edges.material.depthTest=false;edges.renderOrder=5;edges.name='holdEdges';frameG.add(edges);
 // проёмы: задний и боковой
 const dr=V.doorRear,ds=V.doorSide,lm=new THREE.LineBasicMaterial({color:0xffc83d,depthTest:false,transparent:true,opacity:.45});
 const rect=pts=>{const g=new THREE.BufferGeometry().setFromPoints(pts);const l=new THREE.LineLoop(g,lm);l.renderOrder=6;frameG.add(l)};
 const xr=V.scene.x0-H.L/100,zr=dr.w/200;rect([new THREE.Vector3(xr,V.scene.y0,-zr),new THREE.Vector3(xr,V.scene.y0,zr),new THREE.Vector3(xr,V.scene.y0+dr.h/100,zr),new THREE.Vector3(xr,V.scene.y0+dr.h/100,-zr)]);
 const zs=ds.side==='right'?W2():-W2(),x1=V.scene.x0-ds.u0/100,x2=V.scene.x0-ds.u1/100;rect([new THREE.Vector3(x1,V.scene.y0,zs),new THREE.Vector3(x2,V.scene.y0,zs),new THREE.Vector3(x2,V.scene.y0+ds.h/100,zs),new THREE.Vector3(x1,V.scene.y0+ds.h/100,zs)]);
 // кольца крепления
 const rg=new THREE.TorusGeometry(.035,.009,8,16);for(const u of V.rings||[])for(const v of [3,H.W-3]){const m=new THREE.Mesh(rg,ringMat);m.position.copy(toWorld(u,v,.8));m.rotation.x=Math.PI/2;holdG.add(m)}
 holdG.visible=true}
buildHold();

// ===== машина =====
let van=null;const DR=[];let dT=0,dGoal=0;const ease=(t,a,b)=>{const x=Math.min(Math.max((t-a)/(b-a),0),1);return x*x*(3-2*x)};
function doors(gl){const D=V.doors;if(!D)return;const v=(x,y,z)=>gl.localToWorld(new THREE.Vector3(x,y,z));
 function pivot(names,p){const o0=gl.getObjectByName(names[0]);if(!o0)return null;const par=o0.parent,pv=new THREE.Object3D();par.add(pv);pv.position.copy(par.worldToLocal(v(...p)));pv.updateMatrixWorld(true);
  for(const n of names){const o=gl.getObjectByName(n);if(o)pv.attach(o)}const up=par.worldToLocal(v(p[0],p[1]+.1,p[2])).sub(pv.position).normalize();return {pv,par,up,base:pv.position.clone(),q0:pv.quaternion.clone()}}
 for(const h of D.hinge||[]){const d=pivot(h.parts,h.p);if(d)DR.push(t=>{d.pv.quaternion.copy(d.q0).premultiply(new THREE.Quaternion().setFromAxisAngle(d.up,h.ang*ease(t,h.t[0],h.t[1])))})}
 const S=D.slide;if(S){const sd=pivot(S.parts,S.p);if(sd){const L=(x,z)=>sd.par.worldToLocal(v(x,S.p[1],z));const dOut=L(...S.out).sub(sd.base),dSl=L(...S.to).sub(L(...S.out));
  DR.push(t=>{sd.pv.position.copy(sd.base).addScaledVector(dOut,ease(t,S.t[0],S.t[1])).addScaledVector(dSl,ease(t,S.t[2],S.t[3]))})}}}
let slowT=setTimeout(()=>{const e=document.getElementById('loadtxt');if(e)e.textContent=api.t('slow')},12000);
function prepVan(gl){gl.traverse(o=>{if(/_x$/.test(o.name))o.visible=false});
 gl.traverse(o=>{if(!o.isMesh)return;o.castShadow=o.receiveShadow=true;const m=o.material;if(!m)return;
  if(m.name==='paint'){m.color.setRGB(.82,.825,.835);m.roughness=.05;if('ior'in m){m.ior=2.3;m.clearcoat=1;m.clearcoatRoughness=.03;m.specularIntensity=1;m.specularColor&&m.specularColor.setScalar(3)}m.envMapIntensity=.9;m.envMap=paintEnv}
  if(/^(trim|panel|dark|rubber)$/.test(m.name)){m.color.setRGB(.011,.012,.013);m.roughness=.72;m.envMapIntensity=.45}
  if(m.name==='steklo'){m.envMapIntensity=1.6;m.depthWrite=false;o.renderOrder=2}});
 let b=new THREE.Box3().setFromObject(gl,true);const sz=b.getSize(new THREE.Vector3());gl.scale.setScalar(V.length/Math.max(sz.x,sz.z));
 b=new THREE.Box3().setFromObject(gl,true);gl.position.set(-(b.min.x+b.max.x)/2,-b.min.y,-(b.min.z+b.max.z)/2);gl.updateMatrixWorld(true);return gl}
function mountVan(gl){if(van){if(roof){for(const r of roof){r.o.material=r.m;r.o.remove(r.e)}roof=null}s.remove(van);van.traverse(o=>{if(o.isMesh){o.geometry.dispose()}})}
 s.add(gl);van=gl;DR.length=0;doors(gl);for(const f of DR)f(dT);if(glassOn){findRoof();applyGlass(true)}}
// 2 уровня: сначала лёгкая модель (быстро), потом незаметно — полная
function loadVan(){ld.load(V.modelLight||V.model,g=>{clearTimeout(slowT);mountVan(prepVan(g.scene));if(view.doorsOpen)dGoal=1;
 load.style.opacity=0;load.style.pointerEvents='none';setTimeout(()=>load.remove(),500);window.__ok=1;props();
 if(V.modelLight&&V.model!==V.modelLight)setTimeout(loadFull,600)},
 e=>{if(e.total){const p=e.loaded/e.total*100;load.querySelector('#bar i').style.width=p+'%';load.querySelector('#pct').textContent=Math.round(p)+'%'}},
 e=>{clearTimeout(slowT);console.error(e);api.fail('err3d')})}
function loadFull(){ld.load(V.model,g=>{const gl=prepVan(g.scene);const swap=()=>{if(drv||robots.any()){setTimeout(swap,400);return}mountVan(gl);window.__hq=1};swap()},undefined,e=>console.warn('hq',e))}
loadVan();
// лёгкая улица — после машины
function props(){const put=(n,x,z,ry,h)=>ld.load('m/'+n+'.glb',g=>{const w=new THREE.Group(),m=g.scene;m.rotation.y=ry;w.add(m);w.updateMatrixWorld(true);let b=new THREE.Box3().setFromObject(w);w.scale.setScalar(h/b.getSize(new THREE.Vector3()).y);w.updateMatrixWorld(true);b=new THREE.Box3().setFromObject(w);w.position.set(x-(b.min.x+b.max.x)/2,-b.min.y,z-(b.min.z+b.max.z)/2);w.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});s.add(w)},undefined,()=>{});
 put('house3',-8,-22,0,8);put('house3',10,-22,0,7.5);put('house3',26,-22,0,8);put('palm',-14,-9,1,7.5);put('palm',4,-9,2,8);put('palm',16,10.5,3,7.6);put('palm',-18,10.5,4,8);put('lamp',-4,-9.5,Math.PI/2,6);put('lamp',12,-9.5,Math.PI/2,6)}

// ===== вещи =====
const MODELS={};const getModel=n=>MODELS[n]||(MODELS[n]=new Promise(res=>ld.load('m/'+n+'.glb',g=>res(g.scene),undefined,()=>res(null))));
const itemEdge=new THREE.LineBasicMaterial({color:0xf08a24,transparent:true,opacity:.9});
const itemTint=new THREE.MeshBasicMaterial({color:0xff8a1f,transparent:true,opacity:0,depthWrite:false,depthTest:false});
const G=new Map();// id -> {grp, key, target}
const selBox=new THREE.Box3Helper(new THREE.Box3(),0x40e0d0);selBox.material.depthTest=false;selBox.renderOrder=7;selBox.visible=false;s.add(selBox);
function basisFor(P){// P=[base axis along u(X), along w(Y), along v(Z)]; base: 0=L(X),1=H(Y),2=W(Z)
 const cols=[null,null,null];P.forEach((b,ax)=>{const e=new THREE.Vector3();e.setComponent(ax,1);cols[b]=e});
 const m=new THREE.Matrix4().makeBasis(cols[0],cols[1],cols[2]);if(m.determinant()<0){cols[2].negate();m.makeBasis(cols[0],cols[1],cols[2])}return new THREE.Quaternion().setFromRotationMatrix(m)}
const PERMS=[[0,1,2],[2,1,0],[0,2,1],[1,2,0],[1,0,2],[2,0,1]];
function makeInner(it){const g=new THREE.Group();const L=it.L/100,H=it.H/100,W=it.W/100;
 const fb=new THREE.Mesh(new THREE.BoxGeometry(L,H,W),new THREE.MeshStandardMaterial({color:it.def==='own'?0xc8a46e:0xb08c5a,roughness:.85}));fb.castShadow=fb.receiveShadow=true;g.add(fb);
 const edge=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(L*1.005,H*1.005,W*1.005)),itemEdge);edge.renderOrder=5;g.add(edge);
 const tint=new THREE.Mesh(new THREE.BoxGeometry(L,H,W),itemTint);tint.renderOrder=6;tint.userData.tint=1;g.add(tint);// в «Стекле» вещь подсвечена// контур: вещь не сливается с кузовом
 if(it.def!=='own')getModel(it.m).then(sc=>{if(!sc||!g.parent)return;const w=new THREE.Group(),m=sc.clone(true);m.rotation.y=-Math.PI/2;w.add(m);w.updateMatrixWorld(true);
  const b=new THREE.Box3().setFromObject(w),sz=b.getSize(new THREE.Vector3()),ct=b.getCenter(new THREE.Vector3());m.position.sub(ct);w.scale.set(L/sz.x,H/sz.y,W/sz.z);
  w.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true}});g.remove(fb);fb.geometry.dispose();g.add(w)});
 return g}
function targetOf(it,idx){const d=api.dims(it);if(it.in){const p=toWorld(it.u+d.du/2,it.v+d.dv/2,it.w+d.dw/2);return p}
 // не влезло — стоит на земле за машиной
 return new THREE.Vector3(V.scene.x0-V.hold.L/100-2.6-(idx%3)*1.6,d.dw/200,-2+Math.floor(idx/3)*1.8)}
function keyOf(it){return [it.L,it.W,it.H,it.m].join()}
let stepF=null;
// ремень: оранжевая полоска поверх вещи (через верх и по бокам)
const strapMat=new THREE.MeshStandardMaterial({color:0xff7a00,roughness:.7});
function makeStrap(d){const g=new THREE.Group(),du=d.du/100,dw=d.dw/100,dv=d.dv/100;const xs=du>1.2?[-du/4,du/4]:[0];
 for(const x of xs){const top=new THREE.Mesh(new THREE.BoxGeometry(.05,.012,dv+.024),strapMat);top.position.set(x,dw/2+.006,0);g.add(top);
  for(const z of [-1,1]){const sd=new THREE.Mesh(new THREE.BoxGeometry(.05,dw+.024,.012),strapMat);sd.position.set(x,0,z*(dv/2+.006));g.add(sd)}}return g}
// после загрузки вещи — плавно к открытым задним дверям, чтобы груз было видно
function camTo(tt,dir,dist){const from=cam.position.clone(),tf=ctl.target.clone();const sp=new THREE.Spherical().setFromVector3(dir.clone().normalize().multiplyScalar(dist));camTw={from,tf,tt,phi:sp.phi,th:sp.theta,rad:sp.radius,k:0};camMoved=true}
const DOOR_DIR=new THREE.Vector3(-6,2.3,-.7); // почти прямо сзади: открытые двери не закрывают груз
view.focusLoad=()=>{if(glassOn||drv)return;const tt=new THREE.Vector3(V.scene.x0-V.hold.L/200-.6,1.15,0);const d=Math.max(fitDist(3.6,2.7),4.4);
 if(cam.position.distanceTo(tt.clone().addScaledVector(DOOR_DIR.clone().normalize(),d))<.6&&ctl.target.distanceTo(tt)<.3)return;camTo(tt,DOOR_DIR,d)};
view.add=(it,animate,ent)=>{sync(animate?{id:it.id,ent}:null);if(animate)view.focusLoad()};
view.showEntry=(it,ent)=>{if(!ent)return;sync({id:it.id,ent,slow:1});if(!view.doorsOpen)view.setDoors(true)};
view.steps=(ids,hi)=>{stepF=ids?{ids:new Set(ids),hi}:null;sync(null)};
view.remove=it=>{const e=G.get(it.id);if(e){robots.cancel(e.grp);s.remove(e.grp);G.delete(it.id)}};
view.rebuild=it=>{const e=G.get(it.id);if(e)e.key=''};
// путь через проём: снаружи → в проёме (в нужном положении) → внутри → поворот → на место
function entryPath(it,ent,tg){const de=api.dims(it,ent.o),d=api.dims(it);const y=V.scene.y0+de.dw/200+.03;
 if(ent.door==='side'){const zs=V.doorSide.side==='right'?V.hold.W/200:-V.hold.W/200,sg=Math.sign(zs),xc=V.scene.x0-(V.doorSide.u0+V.doorSide.u1)/200;
  return [new THREE.Vector3(xc,de.dw/200,zs+sg*2.6),new THREE.Vector3(xc,y,zs+sg*(de.dv/200+.25)),new THREE.Vector3(xc,y,zs-sg*(de.dv/200+.05)),tg]}
 const xr=V.scene.x0-V.hold.L/100,zc=Math.max(-V.doorRear.w/200+de.dv/200,Math.min(V.doorRear.w/200-de.dv/200,tg.z));
 return [new THREE.Vector3(xr-3.2,de.dw/200,0),new THREE.Vector3(xr-de.du/200-.25,y,zc),new THREE.Vector3(xr+de.du/200+.05,y,zc),tg]}
function sync(anim){const items=api.items(),cur=api.trip();let outIdx=0;
 for(const it of items){let e=G.get(it.id);
  if(!e){const grp=new THREE.Group();grp.userData.id=it.id;s.add(grp);e={grp,key:'',inner:null};G.set(it.id,e)}
  if(e.key!==keyOf(it)){if(e.inner)e.grp.remove(e.inner);e.inner=makeInner(it);e.grp.add(e.inner);e.key=keyOf(it)}
  const q=basisFor(PERMS[it.o]);if(!robots.busy(e.grp)&&!drv)e.grp.quaternion.copy(q);
  const sk=it.strap?[it.L,it.W,it.H,it.o].join():'';if(e.sk!==sk){if(e.strap){e.grp.remove(e.strap);e.strap=null}if(sk){e.strap=makeStrap(api.dims(it));e.grp.add(e.strap)}e.sk=sk}
  if(e.strap)e.strap.quaternion.copy(q).invert();
  const tg=targetOf(it,it.in?0:outIdx++);e.target=tg;
  e.grp.visible=stepF?stepF.ids.has(it.id):(!it.in||it.trip===cur);
  if(anim&&it.id===anim.id){robots.cancel(e.grp);
   if(it.in&&anim.ent){const q0=basisFor(PERMS[anim.ent.o]);e.grp.quaternion.copy(q0);const path=entryPath(it,anim.ent,tg);e.grp.position.copy(path[0]);
    robots.carry(e.grp,path,anim.slow?4.2:2.2,()=>e.grp.quaternion.copy(q),{q0,q1:q})}
   else e.grp.position.copy(tg)}}
 for(const [id,e] of G)if(!items.some(i=>i.id===id)){s.remove(e.grp);G.delete(id)}
 const hid=stepF?stepF.hi:api.sel();const it=items.find(i=>i.id===hid);selBox.visible=!!it&&G.get(it.id).grp.visible;
 if(it){selBox.userData.it=it;selBox.material.color.set(stepF?0xffb703:(api.okDoor(it)?0x40e0d0:0xd7263d))}}
view.sync=()=>{if(!drv)sync(null)};
view.rings=on=>{ringsOn=on};
view.setDoors=o=>{view.doorsOpen=o;dGoal=o?1:0;api.onDoors(o)};
// «Стекло»: крыша остаётся на месте, но становится прозрачной, с тонким контуром
let roof=null;const glassMat=new THREE.MeshStandardMaterial({color:0xa8dcff,transparent:true,opacity:.07,roughness:.1,metalness:0,depthWrite:false,envMapIntensity:.35,side:THREE.DoubleSide});
const edgeMat=new THREE.LineBasicMaterial({color:0x2b4a66,transparent:true,opacity:.45});
function findRoof(){roof=[];if(!van)return;van.updateMatrixWorld(true);const b=new THREE.Box3();
 van.traverse(o=>{if(!o.isMesh||!o.visible||!o.material||o.material.name==='steklo')return;let p=o,vis=true;while(p){if(!p.visible)vis=false;p=p.parent}if(!vis)return;
  o.geometry.computeBoundingBox();b.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);if(b.min.y>(V.roofY||2.05)&&b.max.x-b.min.x>.5){const e=new THREE.LineSegments(new THREE.EdgesGeometry(o.geometry,40),edgeMat);e.visible=false;e.renderOrder=3;o.add(e);roof.push({o,m:o.material,e,cs:o.castShadow})}})}

const itemLight=new THREE.PointLight(0xffffff,0,9,1.2);itemLight.position.set(-1.2,2.3,0);s.add(itemLight);
function applyGlass(on){if(!roof)findRoof();itemLight.intensity=on?6:0;itemTint.opacity=on?.22:0;itemEdge.depthTest=!on;itemEdge.needsUpdate=true;for(const r of roof){r.o.material=on?glassMat:r.m;r.e.visible=on;r.o.castShadow=on?false:r.cs;r.o.renderOrder=on?4:0}if(frameG)frameG.visible=on}
view.glass=on=>{glassOn=on;applyGlass(on);
 // камера плавно чуть выше: отсек виден сверху и сбоку
 const off=cam.position.clone().sub(ctl.target),sp=new THREE.Spherical().setFromVector3(off);
 if(on){camBack={p:cam.position.clone(),t:ctl.target.clone()};camTw={from:cam.position.clone(),tf:ctl.target.clone(),tt:new THREE.Vector3(-1.1,1.1,0),phi:Math.min(sp.phi,.8),th:sp.theta,rad:Math.max(Math.min(sp.radius,phone?9.5:11),7.5),k:0}}
 else if(camBack){const bs=new THREE.Spherical().setFromVector3(camBack.p.clone().sub(camBack.t));camTw={from:cam.position.clone(),tf:ctl.target.clone(),tt:camBack.t,phi:bs.phi,th:bs.theta,rad:bs.radius,k:0};camBack=null}
 if(on&&!view.doorsOpen)view.setDoors(true)};
view.isGlass=()=>glassOn;
view.setVehicle=nv=>{V=nv;buildHold();sync(null)};
// выбор вещи пальцем/мышью
const rc=new THREE.Raycaster(),pt=new THREE.Vector2();let down=null;
c.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY]});
c.addEventListener('pointerup',e=>{if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>6)return;const b=c.getBoundingClientRect();pt.set((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1);rc.setFromCamera(pt,cam);
 const hits=rc.intersectObjects([...G.values()].map(x=>x.grp),true);if(hits.length){let o=hits[0].object;while(o&&o.userData.id==null)o=o.parent;if(o)api.pick(o.userData.id)}});
// ===== «Поехали»: трогается, поворачивает налево, тормозит, возвращается =====
const rig=new THREE.Group();s.add(rig);let drv=null;
const PH=[2.8,5.6,7.4,8.0,10.0];
function pose(t){let x=0,z=0,h=0,v=0;const dt=.02;const vmax=2*5/PH[0];
 for(let k=0;k<Math.min(t,PH[3]);k+=dt){const a=k<PH[0]?vmax/PH[0]:k<PH[1]?0:k<PH[2]?-vmax/(PH[2]-PH[1]):0;v=Math.max(0,k<PH[0]?vmax*k/PH[0]:k<PH[1]?vmax:k<PH[2]?vmax*(1-(k-PH[1])/(PH[2]-PH[1])):0);
  if(k>=PH[0]&&k<PH[1])h+=.6/(PH[1]-PH[0])*dt;x+=v*Math.cos(h)*dt;z-=v*Math.sin(h)*dt}
 const pitch=t<PH[0]?-.012:(t>=PH[1]&&t<PH[2]?.018:0),roll=(t>=PH[0]&&t<PH[1])?.02:0;return {x,z,h,pitch,roll}}
view.drive=(states,loose,done)=>{const items=api.items();const list=states[0].map(x=>items.find(i=>i.id===x.id)).filter(Boolean);
 const P=list.map((it,k)=>states.map(st=>{const d=api.dims(it);return toWorld(st[k].u+d.du/2,st[k].v+d.dv/2,st[k].w+d.dw/2)}));
 selBox.visible=false;dGoal=0;view.doorsOpen=false;api.onDoors(false);
 drv={t:-(dT*2.3+.2),list,P,loose,done,att:null,cam0:cam.position.clone(),tg0:ctl.target.clone(),q0:list.map(it=>basisFor(PERMS[it.o]))}};
const smd=x=>{x=Math.min(Math.max(x,0),1);return x*x*(3-2*x)};
function driveStep(dt){const D=drv;D.t+=dt;if(D.t<0)return;
 if(!D.att){D.att=[van,holdG,...D.list.map(it=>G.get(it.id)&&G.get(it.id).grp)].filter(Boolean);for(const o of D.att)rig.attach(o)}
 const t=D.t;let p;if(t<=PH[3])p=pose(t);else{const e=pose(PH[3]),k=smd((t-PH[3])/(PH[4]-PH[3]));p={x:e.x*(1-k),z:e.z*(1-k),h:e.h*(1-k),pitch:0,roll:0}}
 rig.position.set(p.x,0,p.z);rig.rotation.set(p.roll,p.h,p.pitch,'YXZ');
 // вещи: незакреплённые съезжают по фазам и покачиваются
 const ph=t<PH[0]?1:t<PH[1]?2:3,k0=ph===1?0:PH[ph-2],k=t>=PH[2]?1:smd((t-k0)/(PH[ph-1]-k0));
 D.list.forEach((it,i)=>{const e=G.get(it.id);if(!e)return;const a=t>=PH[2]?D.P[i][3]:D.P[i][ph-1].clone().lerp(D.P[i][ph],k);e.grp.position.copy(a);
  if(D.loose.has(it.id)&&t<PH[3]){const amp=.035*(t<PH[2]?1:Math.max(0,1-(t-PH[2])/.6));const w=new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.sin(t*11)*amp*(ph===2?1:.3),0,Math.sin(t*9)*amp*(ph===2?.3:1)));e.grp.quaternion.copy(w).multiply(D.q0[i])}else e.grp.quaternion.copy(D.q0[i])});
 const rp=new THREE.Vector3(p.x,0,p.z);cam.position.copy(D.cam0).add(rp);ctl.target.copy(D.tg0).add(rp);
 if(t>=PH[4]){rig.position.set(0,0,0);rig.rotation.set(0,0,0);rig.updateMatrixWorld(true);for(const o of D.att)s.attach(o);cam.position.copy(D.cam0);ctl.target.copy(D.tg0);const done=D.done;drv=null;sync(null);done()}}
// ===== снимок: текущий вид + логотип QTime + www.q-time.es =====
let logo=null;
view.snapshot=async()=>{if(!logo)logo=await new Promise(res=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>res(null);i.src='m/qtime.png'});
 const hv=holdG.visible,sv=selBox.visible;holdG.visible=false;selBox.visible=false;r.render(s,cam);
 const W=r.domElement.width,H=r.domElement.height,cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');g.drawImage(r.domElement,0,0);holdG.visible=hv;selBox.visible=sv;
 const m=Math.round(Math.min(W,H)*.035);if(logo){const lw=Math.min(W*.26,H*.5),lh=lw*logo.height/logo.width;g.drawImage(logo,m,H-m-lh,lw,lh)}
 const fs=Math.round(Math.max(14,Math.min(W,H)*.045));g.font=`700 ${fs}px system-ui,sans-serif`;g.textAlign='right';g.textBaseline='bottom';g.shadowColor='rgba(0,0,0,.55)';g.shadowBlur=fs*.4;g.fillStyle='#fff';g.fillText('www.q-time.es',W-m,H-m);
 return await new Promise(res=>cv.toBlob(res,'image/jpeg',.9))};
let last=performance.now();
r.setAnimationLoop(()=>{const n=performance.now(),dt=Math.min((n-last)/1000,.1);last=n;
 if(dT!==dGoal){dT=dGoal>dT?Math.min(dT+dt/2.2,1):Math.max(dT-dt/2.2,0);for(const f of DR)f(dT)}
 robots.update(dt);
 if(drv)driveStep(dt);else for(const e of G.values())if(e.target&&!robots.busy(e.grp))e.grp.position.lerp(e.target,Math.min(1,dt*10));
 if(selBox.visible){const it=selBox.userData.it,e=G.get(it.id);if(e){const pulse=stepF?1+.04*Math.sin(n/160):1;const d=api.dims(it);const h=new THREE.Vector3(d.du/200+.01,d.dw/200+.01,d.dv/200+.01);h.multiplyScalar(pulse);selBox.box.set(e.grp.position.clone().sub(h),e.grp.position.clone().add(h))}}
 ringMat.emissiveIntensity=ringsOn?1.2+Math.sin(n/250)*.8:0;
 if(camTw){camTw.k=Math.min(camTw.k+dt/1.2,1);const e=camTw.k*camTw.k*(3-2*camTw.k);ctl.target.lerpVectors(camTw.tf,camTw.tt,e);const to=ctl.target.clone().add(new THREE.Vector3().setFromSpherical(new THREE.Spherical(camTw.rad,camTw.phi,camTw.th)));cam.position.lerpVectors(camTw.from,to,e);if(camTw.k>=1)camTw=null}
 ctl.update();r.render(s,cam)});
api.onReady();
}
