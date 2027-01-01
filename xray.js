/* Рентген (как чертёж-рентген двигателя): детали тёмные полупрозрачные и закрывают то, что за ними; видимые рёбра — яркие чёткие линии,
   скрытые рёбра — слабые линии, по силуэту лёгкое свечение, фон тёмно-бирюзовый.
   Один вид и для всей машины, и для узла, открытого в меню (рентген показывает то, что сейчас видно).
   Линии рёбер собираются в одну сетку (одна отрисовка), пока ничего не двигается; при движении — только свечение деталей. */
(function(){
var Q,X,fr,mi=null,on=false,lines=null,cache={},job=null,sig=0,stableN=0,frame=0,dirty=true;
var THR_DEG=32,BUDGET=700000;
function css(){var s=document.createElement("style");s.textContent=
 "html.xray,html.xray body{--bg:#06283a;background:radial-gradient(120% 90% at 50% 45%,#0c4a66 0%,#06283a 55%,#031722 100%)!important}"+
 "html.xray #xr{box-shadow:0 0 18px rgba(80,220,255,.75)}";document.head.append(s)}
function mats(){
 var vs="varying vec3 vN;varying vec3 vV;void main(){vec4 mv=modelViewMatrix*vec4(position,1.0);vV=-mv.xyz;vN=normalize(normalMatrix*normal);gl_Position=projectionMatrix*mv;}";
 var fs="uniform vec3 c;uniform float a;uniform float g;varying vec3 vN;varying vec3 vV;void main(){float f=1.0-abs(dot(normalize(vN),normalize(vV)));f=pow(f,2.2);vec3 d=vec3(0.012,0.09,0.12);gl_FragColor=vec4(d+c*g*f,a+0.25*f);}";
 function M(col,a,g){var m=new X.ShaderMaterial({uniforms:{c:{value:new X.Color(col)},a:{value:a},g:{value:g}},vertexShader:vs,fragmentShader:fs});
  m.transparent=true;m.depthWrite=true;m.depthTest=true;m.side=2;m.polygonOffset=true;m.polygonOffsetFactor=1;m.polygonOffsetUnits=2;m.name="qt_xray";return m}
 window.QXRAY={mat:M(0x2fb8e8,0.5,0.55),sel:M(0x9ff6ff,0.75,1.1),dbg:function(){return {stableN:stableN,dirty:dirty,job:job&&job.i+"/"+job.ms.length,on:on,lines:!!lines}}};
 /* линии: видимые рёбра — яркие и чёткие (проверка глубины), скрытые за деталями — слабые, чтобы было видно, что внутри */
 var lm=new X.LineBasicMaterial({color:0x8ff0ff});lm.transparent=true;lm.opacity=0.9;lm.depthWrite=false;lm.depthTest=true;lm.blending=2;lm.name="qt_xray_line";QXRAY.line=lm;
 var lh=new X.LineBasicMaterial({color:0x3fc8f0});lh.transparent=true;lh.opacity=0.15;lh.depthWrite=false;lh.depthTest=false;lh.blending=2;lh.name="qt_xray_hid";QXRAY.hid=lh}
/* рёбра одной геометрии (в её координатах): граница или излом больше THR_DEG; вершины свариваются по положению */
function edgesOf(g){var id=g.uuid;if(cache[id])return cache[id];
 var P=g.attributes.position,I=g.index,n=P.count,cnt=I?I.count:n;var px=new Float32Array(n*3);for(var i=0;i<n;i++){px[i*3]=P.getX(i);px[i*3+1]=P.getY(i);px[i*3+2]=P.getZ(i)}
 if(!g.boundingBox)g.computeBoundingBox();var bb=g.boundingBox,sz=Math.max(bb.max.x-bb.min.x,bb.max.y-bb.min.y,bb.max.z-bb.min.z)||1,q=2e5/sz;
 var weld=new Int32Array(n),key={},nid=0;for(i=0;i<n;i++){var k=Math.round(px[i*3]*q)+","+Math.round(px[i*3+1]*q)+","+Math.round(px[i*3+2]*q);var v=key[k];if(v===undefined){v=key[k]=nid++}weld[i]=v}
 var cos=Math.cos(THR_DEG*Math.PI/180),E=new Map(),out=[],fn=[];
 for(var t=0;t<cnt;t+=3){var a=I?I.getX(t):t,b=I?I.getX(t+1):t+1,c=I?I.getX(t+2):t+2;
  var ux=px[b*3]-px[a*3],uy=px[b*3+1]-px[a*3+1],uz=px[b*3+2]-px[a*3+2],vx=px[c*3]-px[a*3],vy=px[c*3+1]-px[a*3+1],vz=px[c*3+2]-px[a*3+2];
  var nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,l=Math.hypot(nx,ny,nz);if(l<1e-20)continue;nx/=l;ny/=l;nz/=l;var f=fn.length/3;fn.push(nx,ny,nz);
  var tri=[a,b,c];for(var e=0;e<3;e++){var p=tri[e],r=tri[(e+1)%3],wp=weld[p],wr=weld[r];if(wp===wr)continue;var kk=wp<wr?wp*67108864+wr:wr*67108864+wp;var o=E.get(kk);
   if(o===undefined)E.set(kk,[f,p,r]);else if(o!==null){var d=fn[o[0]*3]*nx+fn[o[0]*3+1]*ny+fn[o[0]*3+2]*nz;if(d<cos)out.push(p,r);E.set(kk,null)}}}
 E.forEach(function(o){if(o)out.push(o[1],o[2])});
 var seg=new Float32Array(out.length*3);for(i=0;i<out.length;i++){seg[i*3]=px[out[i]*3];seg[i*3+1]=px[out[i]*3+1];seg[i*3+2]=px[out[i]*3+2]}
 return cache[id]=seg}
/* родителя-модель ускоритель прячет, когда рисует склейку: его видимость не считаем */
function vis(m){if(!m.visible)return false;var o=m.parent;while(o&&o!==fr&&o.parent!==fr){if(!o.visible)return false;o=o.parent}return true}
function visible(){var r=[];for(var i=0;i<mi.length;i++)if(vis(mi[i]))r.push(mi[i]);return r}
function computeSig(){var s=0,v=0;for(var i=0;i<mi.length;i++){var m=mi[i];if(!vis(m))continue;var e=m.matrixWorld.elements;v++;s+=e[12]*(1+i%7)+e[13]*(2+i%5)+e[14]*(3+i%3)}return s+v*1e-3}
var hidL=null;function dropLines(){if(lines){fr.remove(lines);if(hidL)fr.remove(hidL);lines.geometry.dispose();lines=null;hidL=null}}
function startJob(){var ms=visible();level(ms.length);var few=ms.length<900;
 ms.forEach(function(m){if(!m.geometry.boundingSphere)m.geometry.computeBoundingSphere()});
 ms.sort(function(a,b){return b.geometry.boundingSphere.radius*b.matrixWorld.getMaxScaleOnAxis()-a.geometry.boundingSphere.radius*a.matrixWorld.getMaxScaleOnAxis()});
 job={ms:ms,i:0,parts:[],n:0,few:few,inv:fr.matrixWorld.clone().invert()}}
function stepJob(budgetMs){var t0=performance.now();while(job.i<job.ms.length&&performance.now()-t0<budgetMs){var m=job.ms[job.i++];
  var P=m.userData.__p;if(!job.few&&P&&P.small)continue;if(job.n>BUDGET)break;
  var seg=edgesOf(m.geometry);if(!seg.length)continue;var M=job.inv.clone().multiply(m.matrixWorld).elements;var w=new Float32Array(seg.length);
  for(var i=0;i<seg.length;i+=3){var x=seg[i],y=seg[i+1],z=seg[i+2];w[i]=M[0]*x+M[4]*y+M[8]*z+M[12];w[i+1]=M[1]*x+M[5]*y+M[9]*z+M[13];w[i+2]=M[2]*x+M[6]*y+M[10]*z+M[14]}
  job.parts.push(w);job.n+=seg.length/6}
 return job.i>=job.ms.length||job.n>BUDGET}
/* яркость под количество: деталей и линий много — каждая слабее, иначе всё сливается в белое */
function level(n,seg){if(seg){var r=231000/seg;QXRAY.line.opacity=Math.max(0.45,Math.min(0.95,0.75*Math.pow(r,0.35)));QXRAY.hid.opacity=Math.max(0.03,Math.min(0.22,0.1*Math.pow(r,0.8)))}}
/* фон: тёмно-бирюзовый градиент на время рентгена */
var bgOld=null,bgX=null;function bg(on){var S=Q.sn;if(!S||!S.background||!S.background.isTexture&&!bgOld)return;
 if(on){if(!bgX){var c=document.createElement("canvas");c.width=4;c.height=256;var g=c.getContext("2d"),t=g.createLinearGradient(0,0,0,256);t.addColorStop(0,"#021820");t.addColorStop(.55,"#05303e");t.addColorStop(1,"#0a4a5c");g.fillStyle=t;g.fillRect(0,0,4,256);bgX=new S.background.constructor(c);bgX.colorSpace=S.background.colorSpace;bgX.needsUpdate=true}
  if(S.background!==bgX){bgOld=S.background;S.background=bgX}}
 else if(bgOld){S.background=bgOld;bgOld=null}}
function finishJob(){var tot=0;job.parts.forEach(function(a){tot+=a.length});var all=new Float32Array(tot),o=0;job.parts.forEach(function(a){all.set(a,o);o+=a.length});
 dropLines();var g=new X.BufferGeometry();g.setAttribute("position",new X.BufferAttribute(all,3));level(job.ms.length,tot/6);hidL=new X.LineSegments(g,QXRAY.hid);hidL.frustumCulled=false;hidL.renderOrder=9;fr.add(hidL);lines=new X.LineSegments(g,QXRAY.line);lines.frustumCulled=false;lines.renderOrder=10;fr.add(lines);
 window.QXRAY.stat={segments:tot/6,meshes:job.ms.length};job=null}
function set(v){if(v===on)return;on=v;document.documentElement.classList.toggle("xray",on);if(window.__sh)window.__sh.visible=!on;bg(on);if(!on){dropLines();job=null}else{dirty=true;stableN=0}}
function tick(){requestAnimationFrame(tick);frame++;
 if(!Q){var q=window.__qt;if(!q||!q.X3||!q.lr||!q.lr().length)return;Q=q;X=Q.X3();fr=Q.fr;mats();css();var seen=new Set();mi=[];Q.lr().forEach(function(e){e.ms.forEach(function(m){if(!seen.has(m)){seen.add(m);mi.push(m)}})})}
 set(!!Q.hx());if(!on)return;
 if(frame%8===0){var s=computeSig();if(Math.abs(s-sig)>1e-6){sig=s;stableN=0;dirty=true;if(lines){lines.visible=false;if(hidL)hidL.visible=false}job=null}else stableN++}
 if(dirty&&stableN>=3&&!job){startJob();dirty=false}
 if(job){if(stepJob(10))finishJob()}}
requestAnimationFrame(tick);
})();
