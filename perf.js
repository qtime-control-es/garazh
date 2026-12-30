/* Скорость гаража на телефоне.
   1) Неподвижная машина (собрана или разобрана, никто не двигается ~0,5 с) рисуется склеенными сетками: одна сетка на материал.
      Отдельные детали остаются в сцене невидимыми — по ним работает нажатие и всё остальное.
   2) Пока что-то двигается (разлёт, двери, коленвал, коробка, выбор детали): одинаковые мелкие детали (болты, гайки, хомуты)
      рисуются одной сеткой с повторами (instancing).
   3) Мелочь (меньше 4 см) не рисуется издалека — только при приближении.
   4) В собранном виде не рисуются внутренности двигателя и коробки (их не видно за блоком и картером); в рентгене и разлёте — видны. */
(function(){
var INNER=/^(porshen|kolco_(maslo|vtor|verh)|palec_|stopor_palca|shatun|kryshka_shatuna|vtulka_shatuna|bolt_shatuna|vkladysh|kolenval|kryshka_korennaya|bolt_korennoy|polukolco|sedlo_v|klapan_vp|klapan_vyp|vtulka_klapana|kolpachok_v|opora_pruzh|pruzhina_v|tarelka_v|suhar|gidrokompensator|koromyslo|os_rolika|rolik_rokera|raspredval|kulachok|postel_|kryshka_opory_v|bolt_opory_v|shesternya|cep_|grm\d|maslo\d|bashmak|gidronatyazhitel|bolt_bashmak|bolt_natyazhitelya|bolt_zvezdy|maslonasos|kryshka_maslonasosa|bolt_maslonasosa|val_maslonasosa|rotor_nasosa|maslopriemnik|setka_maslopriemnika|kanal_davleniya|stator_generatora|rotor_generatora|val_turbo|kartridzh|krylchatka_t|krylchatka_k|val_kpp|igolchatyy|stupica_sinhr|mufta_sinhr|kolco_sinhr|stopor_muften|oboyma_kpp|separator_kpp|vtulka_kpp|shtok_kpp|stopor_shtoka|vilka_kpp|suhar_vilki|shtift_kpp|diff_(venec|fl_bolt|korpus|os|dyubel|satellit|podkladka|poluos|shayba)|dm_|sd_|vc_(porshen|uplotnenie|podshipnik|shariki|napravlyayushchaya)|termostat_(sedlo|oboyma|pruzhina|termoelement|klapan)|pompa_(val|podshipnik|manzheta|krylchatka)|tripod|zvezda_shrusa|separator_shrusa|sharik_shrusa|zaglushka_bloka|probka_kanala|prokladka_gbc|bolt_gbc|zagluska_gbc|doc_(soty|mat)|dpf_(soty|mat)|scr_(soty|mat|vihrit|rassekatel)|glush_(perforaciya|peregorodka)|blf_(klema|kontakt|pin_|korpus_fishki|sedlo|pruzhina|patron|podlozhka|radiator_dho|plata_dho|kontroller|oboyma|kolco_uk|pyl_|uplot_)|zf_(kontakt|massa|shina|gnezdo|plata|vtulka|vint_platy)|ptf_(vtulka|kolco)|dt_sender_(amort|derzh|filtr_setka|gofra|kontakt|korzina|kril|lepes|magnit|naprav|oboyma|plata|polzun|poplavok|provod|pruzhina|richag|rotor|sharn|signal|sliv|stakan|tok|tor|vhod)|dt_filter_(core|pleats|packing|liner|spring|heater|heatpin|heatsock|probe|waterpin|watersock|shim|top|bottom|head_seal|in_ring|out_ring)|air_cartridge|air_sensor_(chip|film|ntc|plata|lopatka|pin_|socket|okno|osnova)|dm_(front|reg|sl|rear)_|el2_(pcb|processor|drivers)|aux_[a-z]+_(pcb|chips|contacts|coil|magnet|diaphragm|disc|basket|surround)|hv_(radiator|evap|flap|shaft|bush|gear|turbine|hub|blower|filter|plenum|branch|expvalve)|srs_(drv_pillow|pass_bag|drv_ribbon|ctl_board)|ws_(wheel|worm|shaft)|qt_srs_|srs_(drv_wire|front_port|ctl_port)|qt_(cargo|floor_|door_|latch_|sliding|marker|upper|supply|dp|fascia|column|hvac|radio|display|diagnosis|aux|fan|pedal|numinner|stop|ant|rain|mirror)|hv_)/;
var SMALL_MM=40,NEAR_MM=1600,HIDE=5;
var Q,fr,model,cam,V,M4,M3,Mesh,BG,BA,IM,ready=false,L=1,mm=1;
var parts=[],meshes=[],sig=null,sigPrev=null,stable=0,frame=0;
var batch=null,building=null,inst=[],mode='dyn',stat={calls:0,tris:0,mode:'',build:0,inst:0,instMembers:0,small:0};
window.QPERF={stat:stat,on:true};
function T(){return Q&&Q.lr()}
function init(){Q=window.__qt;var lr=T();if(!Q||!lr||!lr.length||!Q.pi)return false;
 fr=Q.fr;var g=lr[0].g;model=g;while(model.parent&&model.parent!==fr)model=model.parent;if(model.parent!==fr)return false;
 var m0=null;lr.forEach(function(e){e.ms.forEach(function(m){if(!m0)m0=m})});if(!m0)return false;
 V=m0.position.constructor;M4=m0.matrixWorld.constructor;M3=m0.normalMatrix.constructor;Mesh=m0.constructor;BG=m0.geometry.constructor;BA=m0.geometry.index.constructor;IM=Q.T();
 tm=new M4();inv=new M4();zero=new M4().makeScale(0,0,0);cp=new V();wp=new V();tr=new M4();fr.updateMatrixWorld(true);
 // масштаб: 1 мм в мировых единицах = длина машины / 6225
 var mn=new V(1e9,1e9,1e9),mx=new V(-1e9,-1e9,-1e9),v=new V();
 lr.forEach(function(e){e.ms.forEach(function(m){var gm=m.geometry;if(!gm.boundingBox)gm.computeBoundingBox();var b=gm.boundingBox;[b.min,b.max].forEach(function(c){v.copy(c).applyMatrix4(m.matrixWorld);mn.min(v);mx.max(v)})})});
 mm=Math.max(mx.x-mn.x,mx.z-mn.z,mx.y-mn.y)/6225;
 lr.forEach(function(e){var bm=new V(1e9,1e9,1e9),bx=new V(-1e9,-1e9,-1e9);e.ms.forEach(function(m){var b=m.geometry.boundingBox;[b.min,b.max].forEach(function(c){v.copy(c).applyMatrix4(m.matrixWorld);bm.min(v);bx.max(v)})});
  var d=bx.clone().sub(bm).length()/mm;var P={e:e,name:e.g.name,small:d<SMALL_MM,inner:INNER.test(e.g.name),c:new V()};parts.push(P);
  e.ms.forEach(function(m){m.userData.__p=P;meshes.push(m)})});
 sig=new Float32Array(meshes.length*5);sigPrev=new Float32Array(meshes.length*5);
 buildInstances();ready=true;return true}
function mkey(m){var a=m.material;return [a.type,a.color&&a.color.getHex(),a.roughness,a.metalness,a.opacity,a.transparent,a.depthWrite,a.side,a.map&&a.map.uuid,a.envMap&&a.envMap.uuid,a.envMapIntensity,a.clearcoat,a.clearcoatRoughness,a.ior,a.emissive&&a.emissive.getHex(),a.emissiveIntensity,m.renderOrder,a.name].join('|')}
function vis(m){if(!m.visible)return false;var o=m.parent;while(o&&o!==model){if(!o.visible)return false;o=o.parent}return true}
function computeSig(){for(var i=0;i<meshes.length;i++){var m=meshes[i],e=m.matrixWorld.elements,k=i*5;sig[k]=e[12];sig[k+1]=e[13];sig[k+2]=e[14];sig[k+3]=e[0]+e[5]*2+e[9]*3;sig[k+4]=(vis(m)?1:0)+m.material.opacity*2+(m.material.transparent?4:0)+(m.material.emissiveIntensity||0)*8+(m.material.emissive?m.material.emissive.r*16:0)}}
function sameSig(a,b){for(var i=0;i<a.length;i++){if(Math.abs(a[i]-b[i])>1e-6)return false}return true}
/* ---------- склейка ---------- */
function startBuild(){var inv=new M4().copy(fr.matrixWorld).invert(),hideInner=Q.et()<0.001&&!Q.hx(),groups={};
 meshes.forEach(function(m){var P=m.userData.__p;if(!vis(m))return;if(hideInner&&P.inner)return;var g=m.geometry;if(!g.attributes.normal||!g.index)return;
  var k=(P.small?'s|':'b|')+mkey(m)+'|'+(m.material.map&&g.attributes.uv?'uv':'');(groups[k]=groups[k]||{k:k,small:P.small,mat:m.material,list:[],nv:0,ni:0,uv:!!(m.material.map&&g.attributes.uv),ro:m.renderOrder});
  var G=groups[k];G.list.push(m);G.nv+=g.attributes.position.count;G.ni+=g.index.count});
 building={cpu:0,inv:inv,groups:Object.keys(groups).map(function(k){return groups[k]}),gi:0,mi:0,out:[],sig:sig.slice(),t0:performance.now(),cur:null}}
function rd(at){var arr,st,of;if(at.isInterleavedBufferAttribute){arr=at.data.array;st=at.data.stride;of=at.offset}else{arr=at.array;st=at.itemSize;of=0}
 var k=1;if(at.normalized){k=arr instanceof Int8Array?1/127:arr instanceof Uint8Array?1/255:arr instanceof Int16Array?1/32767:arr instanceof Uint16Array?1/65535:1}return {a:arr,s:st,o:of,k:k}}
function stepBuild(budget){var B=building,t=performance.now(),mw=new M4(),nm=new M3();
 while(B.gi<B.groups.length){var G=B.groups[B.gi];
  if(!B.cur){B.cur={pos:new Float32Array(G.nv*3),nor:new Int8Array(G.nv*3),uv:G.uv?new Float32Array(G.nv*2):null,idx:new Uint32Array(G.ni),vo:0,io:0}}
  var C=B.cur;
  while(B.mi<G.list.length){var m=G.list[B.mi++],g=m.geometry,pa=g.attributes.position,ix=g.index,cnt=pa.count;
   mw.multiplyMatrices(B.inv,m.matrixWorld);nm.getNormalMatrix(mw);var e=mw.elements,q=nm.elements,base=C.vo;
   var P=rd(pa),N=rd(g.attributes.normal),pos=C.pos,nor=C.nor;
   for(var i=0;i<cnt;i++){var j=P.o+i*P.s,x=P.a[j]*P.k,y=P.a[j+1]*P.k,z=P.a[j+2]*P.k,o=(base+i)*3;
    pos[o]=e[0]*x+e[4]*y+e[8]*z+e[12];pos[o+1]=e[1]*x+e[5]*y+e[9]*z+e[13];pos[o+2]=e[2]*x+e[6]*y+e[10]*z+e[14];
    j=N.o+i*N.s;x=N.a[j]*N.k;y=N.a[j+1]*N.k;z=N.a[j+2]*N.k;var nx=q[0]*x+q[3]*y+q[6]*z,ny=q[1]*x+q[4]*y+q[7]*z,nz=q[2]*x+q[5]*y+q[8]*z,l=127/(Math.sqrt(nx*nx+ny*ny+nz*nz)||1);
    nor[o]=nx*l;nor[o+1]=ny*l;nor[o+2]=nz*l}
   if(C.uv){var U=rd(g.attributes.uv);for(i=0;i<cnt;i++){C.uv[(base+i)*2]=U.a[U.o+i*U.s]*U.k;C.uv[(base+i)*2+1]=U.a[U.o+i*U.s+1]*U.k}}
   var arr=ix.array,io=C.io,idx=C.idx;for(var jj=0;jj<ix.count;jj++)idx[io+jj]=arr[jj]+base;
   C.vo+=cnt;C.io+=ix.count;
   if(performance.now()-t>budget)return false}
  var geo=new BG();geo.setAttribute('position',new BA(C.pos,3));geo.setAttribute('normal',new BA(C.nor,3,true));if(C.uv)geo.setAttribute('uv',new BA(C.uv,2));geo.setIndex(new BA(C.idx,1));geo.computeBoundingSphere();
  var mat=G.mat.clone();var me=new Mesh(geo,mat);me.renderOrder=G.ro;me.matrixAutoUpdate=false;me.userData.small=G.small;me.raycast=function(){};B.out.push(me);
  B.cur=null;B.gi++;B.mi=0;
  if(performance.now()-t>budget)return false}
 return true}
function finishBuild(){var B=building;building=null;dropBatch();var grp=new (fr.constructor)();grp.name='__batch';B.out.forEach(function(me){grp.add(me)});grp.visible=false;fr.add(grp);
 batch={grp:grp,sig:B.sig,small:B.out.filter(function(x){return x.userData.small})};stat.build=Math.round(performance.now()-B.t0)}
function dropBatch(){if(!batch)return;fr.remove(batch.grp);batch.grp.children.forEach(function(me){me.geometry.dispose();me.material.dispose()});batch=null}
/* ---------- повторы одинаковых мелких деталей ---------- */
function gkey(m){var g=m.geometry,p=g.attributes.position;if(!g.index||p.count>4000)return null;var s=[p.count,g.index.count],v0=new V().fromBufferAttribute(p,0),v=new V();
 for(var i=1;i<Math.min(p.count,40);i++){v.fromBufferAttribute(p,i).sub(v0);s.push(Math.round(v.x/mm*20),Math.round(v.y/mm*20),Math.round(v.z/mm*20))}return s.join(',')}
function buildInstances(){var by={};
 meshes.forEach(function(m){var P=m.userData.__p;var k=gkey(m);if(!k)return;k+='|'+mkey(m);(by[k]=by[k]||[]).push(m)});
 Object.keys(by).forEach(function(k){var list=by[k];if(list.length<3)return;var t=list[0],p=t.geometry.attributes.position;var v0=new V().fromBufferAttribute(p,0);
  var geo=t.geometry.clone();geo.translate(-v0.x,-v0.y,-v0.z);geo.computeBoundingSphere();
  var im=new IM(geo,t.material.clone(),list.length);im.frustumCulled=false;im.raycast=function(){};im.renderOrder=t.renderOrder;im.visible=false;
  var mem=list.map(function(m){return {m:m,o:new V().fromBufferAttribute(m.geometry.attributes.position,0),on:false}});
  fr.add(im);inst.push({im:im,mem:mem,key:mkey(t)});stat.instMembers+=list.length});
 stat.inst=inst.length}
var tm,inv,zero,cp,wp,tr;
function camNear(m){wp.setFromMatrixPosition(m.matrixWorld);var gb=m.geometry.boundingSphere;if(gb){wp.copy(gb.center).applyMatrix4(m.matrixWorld)}return cp.distanceTo(wp)<NEAR_MM*mm}
function updInstances(checkMembers){inv.copy(fr.matrixWorld).invert();
 inst.forEach(function(I){var any=false;I.mem.forEach(function(r,i){var m=r.m;
   if(checkMembers){var ok=vis(m)&&mkey(m)===I.key&&!m.userData.__far;if(ok!==r.on){r.on=ok;m.userData.__inst=ok;lay(m)}}
   if(r.on){tm.multiplyMatrices(inv,m.matrixWorld);tm.multiply(tr.makeTranslation(r.o.x,r.o.y,r.o.z));I.im.setMatrixAt(i,tm);any=true}else I.im.setMatrixAt(i,zero)});
  I.im.instanceMatrix.needsUpdate=true;I.im.visible=any})}
var innerOff=false;
function lay(m){var P=m.userData.__p;m.layers.set(m.userData.__far||m.userData.__inst||(innerOff&&P&&P.inner)?HIDE:0)}
function updInner(){var io=Q.et()<0.001&&!Q.hx()&&!(window.QCR&&QCR.on())&&!(window.QDR&&QDR.on());if(io===innerOff)return;innerOff=io;parts.forEach(function(P){if(P.inner)P.e.ms.forEach(lay)})}
function hideInstances(){inst.forEach(function(I){I.im.visible=false;I.mem.forEach(function(r){if(r.on){r.on=false;r.m.userData.__inst=false;lay(r.m)}})})}
/* мелочь издалека — не рисуем (по нажатию она всё равно выбирается) */
function cullSmall(){var n=0;parts.forEach(function(P){if(!P.small)return;P.e.ms.forEach(function(m){var far=!camNear(m);if(far)n++;
  if(far!==!!m.userData.__far){m.userData.__far=far;lay(m)}})});stat.small=n}
/* ---------- режимы ---------- */
function setMode(md){if(mode===md)return;mode=md;stat.mode=md;
 if(md==='stat'){hideInstances();model.visible=false;batch.grp.visible=true}
 else{if(batch)batch.grp.visible=false;model.visible=true}}
function tick(){requestAnimationFrame(tick);frame++;
 if(!ready){if(frame%30===0)init();return}
 if(!QPERF.on){setMode('dyn');return}
 cam=Q.cam();cp.setFromMatrixPosition(cam.matrixWorld);var info=Q.pi.info.render;stat.calls=info.calls;stat.tris=info.triangles;
 if(frame%6===0){updInner();var t=sigPrev;sigPrev=sig;sig=t;computeSig();
  if(sameSig(sig,sigPrev))stable++;else{stable=0;if(building)building=null}
  if(batch&&mode==='stat'&&!sameSig(sig,batch.sig))setMode('dyn');
  if(mode==='dyn'&&batch&&sameSig(sig,batch.sig))setMode('stat');
  if(mode==='dyn'&&!QPERF.nobatch&&stable>=5&&!building&&!(batch&&sameSig(sig,batch.sig)))startBuild()}
 if(building){var tb=performance.now(),done=stepBuild(20);building.cpu+=performance.now()-tb;if(done){stat.cpu=Math.round(building.cpu);finishBuild();if(sameSig(sig,batch.sig))setMode('stat')}}
 if(mode==='stat'){if(frame%10===0&&batch)batch.small.forEach(function(me){me.visible=cp.distanceTo(fr.position)<NEAR_MM*mm*2.2})}
 else{if(frame%10===0)cullSmall();updInstances(frame%10===0)}}
requestAnimationFrame(tick);
})();
