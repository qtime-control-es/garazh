/* Сборка cars/trafic из src/navesnoe03 (кузов + навесное). Из корня репозитория: node cars/trafic/tools/build.mjs
   Нужен пакет meshoptimizer (npm i meshoptimizer); путь к нему можно дать в MESHOPT=<папка пакета>. */
import fs from 'fs';import crypto from 'crypto';import path from 'path';import {pathToFileURL} from 'url';
const MO=await import(process.env.MESHOPT?pathToFileURL(path.resolve(process.env.MESHOPT,'index.module.js')):'meshoptimizer');
const {MeshoptDecoder:D,MeshoptEncoder:E,MeshoptSimplifier:SM}=MO;await D.ready;await E.ready;await SM.ready;
const R='cars/trafic/',SRC=R+'src/navesnoe03/',U=6225;
const raw=fs.readFileSync(SRC+'QTime_Trafic_03_meshopt.glb'),jl=raw.readUInt32LE(12),g=JSON.parse(raw.subarray(20,20+jl)),bin=raw.subarray(28+jl);
const cat=JSON.parse(fs.readFileSync(SRC+'catalog.json')),doors=JSON.parse(fs.readFileSync(SRC+'Doors.json')).groups;
/* ---------- чтение ---------- */
const vc={};
function view(i){if(vc[i])return vc[i];const v=g.bufferViews[i],e=v.extensions?.EXT_meshopt_compression;if(!e)return vc[i]=new Uint8Array(bin.subarray(v.byteOffset||0,(v.byteOffset||0)+v.byteLength));
 const o=new Uint8Array(e.count*e.byteStride);D.decodeGltfBuffer(o,e.count,e.byteStride,new Uint8Array(bin.subarray(e.byteOffset||0,(e.byteOffset||0)+e.byteLength)),e.mode,e.filter);return vc[i]=o}
const CT={5126:[4,'getFloat32'],5125:[4,'getUint32'],5123:[2,'getUint16'],5122:[2,'getInt16'],5120:[1,'getInt8'],5121:[1,'getUint8']},NRM={5122:32767,5120:127};
function read(i,c){const a=g.accessors[i],v=g.bufferViews[a.bufferView],u=view(a.bufferView),[sz,fn]=CT[a.componentType],st=v.byteStride||v.extensions?.EXT_meshopt_compression?.byteStride||c*sz,d=new DataView(u.buffer,u.byteOffset),o=c===1?new Uint32Array(a.count):new Float32Array(a.count*c),k=a.normalized?NRM[a.componentType]:1;
 for(let n=0;n<a.count;n++)for(let j=0;j<c;j++)o[n*c+j]=d[fn]((a.byteOffset||0)+n*st+j*sz,true)/k;return o}
const prim=p=>({mat:g.materials[p.material].name,p:read(p.attributes.POSITION,3),n:read(p.attributes.NORMAL,3),i:read(p.indices,1)});
/* ---------- ключи: одинаковые с Master детали называются как у Master ---------- */
const KEY=k=>k.replace(/^dver_pered_(lev|prav)$/,'dver_kabiny_$1');
const root=g.nodes[g.scenes[0].nodes[0]],shellNode=g.nodes[root.children.find(c=>g.nodes[c].name==='kuzov_a')],shell=new Set(shellNode.children.map(c=>g.nodes[c].extras.key));
const IT=[];for(const c of root.children){const n=g.nodes[c];if(n.mesh==null||!n.name.endsWith('_a'))continue;const k=n.extras.key;if(shell.has(k))continue;IT.push({src:k,k:KEY(k),t:n.translation||[0,0,0],mesh:n.mesh,c:cat[k]})}
const has=new Set(IT.map(x=>x.k)),DOOR={cab_lev:'dver_kabiny_lev',cab_prav:'dver_kabiny_prav',rear_lev:'dver_zad_lev',rear_prav:'dver_zad_prav',slide_prav:'dver_sdvizhnaya_prav',kapot:'kapot',fuel:'luchok_baka'},inDoor={};
for(const d in doors)for(const k of doors[d].keys)inDoor[KEY(k)]=DOOR[d];
/* ---------- узел, за которым деталь следует: дверь — всегда; остальное — свой агрегат или кузов ---------- */
const S=k=>/_prav/.test(k)?'prav':'lev',RULE=[
 [/^(krylo|povt|bolt_kryla|lapka_kryla)/,k=>'krylo_pered_'+S(k)],[/^(piston|skoba)_(pered|zad)_arki/,k=>`podkrylok_${/_pered_/.test(k)?'pered':'zad'}_${S(k)}`],[/^podkrylok/,k=>k],
 [/^ptf_/,k=>'ptf_korpus_'+S(k)],[/^fara_/,k=>'fara_korpus_'+S(k)],[/^(oboyma_fonarya|fonar_|ta_(?!bumper))/,k=>'oboyma_fonarya_'+S(k)],
 [/^(reshetka|ushko_reshetki|vint_reshetki)/,()=>'reshetka_korpus'],[/^(ta_bumper|bamper_zad|ugol_bamper|usilitel_zad|stupen_zad|otrazhatel)/,()=>'bamper_zad'],
 [/^(bamper_pered|nomer_vint|usilitel_bampera|absorber|krash|plastina_krash|vint_krash|bok_naprav|vint_naprav|klipsa_bamp|pered_)/,()=>'bamper_pered'],
 [/^(shina|disk_kolesa|kolpak|bolt_kolesa|ventil|kolpachok_ventil).*_(pered|zad)_(lev|prav)$/,k=>'disk_kolesa_'+k.match(/(pered|zad)_(lev|prav)$/)[0]],
 [/^(lobovoe|kant_lobovogo|klej_lobovogo|upor_lob)/,()=>'lobovoe'],[/^(zhabo|setka_zhabo|piston_zhabo|stok_zhabo)/,()=>'zhabo'],
 [/^(dvornik_|vtulka_vala|val_dvornika|manzheta_vala|gaika_povodka|kolpak_povodka|osnovanie_povodka|lenta_|pruzhina_(sch|pov)|spoiler_|tor_|zamok_schetki|knopka_|pyata_|os_pyaty|krivoship|sharnir|rama_trap|tyaga_|privod_dv|motor_dv|kryshka_mot|razem_dv|opora_motor|vint_mot)/,()=>'rama_trapecii'],
 [/^(plita_zamka|zamok_kapota|kryuk|skoba_rycha|palec_zamka|pruzhina_zamka|tros_zamka|ruchka_otkr|bolt_zamka)/,()=>'zamok_kapota'],[/^(peregorodka|lyuk_per)/,()=>'peregorodka'],
 [/_vod$/,()=>'osnovanie_vod'],[/_(pass|centr)$/,k=>/^(podushka|spinka|podgolovnik|osnovanie|zamok_remnya)/.test(k)?'osnovanie_pass':'torpedo_osnova'],
 [/^(rul_|kozhuh_kolonki|pereklyuchatel)/,()=>'rul_obod'],[/^(torpedo|yashik|deflektor|kozyrek|shchitok|konsol|media|upravlenie|rukoyatka)/,()=>'torpedo_osnova'],[/^(nakladka_zad|panel_otsek)/,k=>k]];
for(const x of IT){let p=inDoor[x.k];if(!p)for(const [re,f] of RULE)if(re.test(x.k)){p=f(x.k);break}p=p||'kuzov';if(p!=='kuzov'&&!has.has(p))throw Error('нет узла '+p+' для '+x.k);x.par=p===x.k?(x.k==='luchok_baka'?'kuzov':null):p}
IT.sort((a,b)=>(a.par?1:0)-(b.par?1:0)||a.c.num-b.c.num);
/* ---------- краска: наружные панели и каркасы дверей — цвет кузова; чёрное матовое; стекло — как у Master ---------- */
const lin=h=>[1,3,5].map(i=>{const x=parseInt(h.slice(i,i+2),16)/255;return +(((x+.055)/1.055)**2.4).toFixed(4)});
const M={paint_grey:{pbrMetallicRoughness:{baseColorFactor:[...lin('#565960'),1],metallicFactor:.35,roughnessFactor:.38},extensions:{KHR_materials_clearcoat:{clearcoatFactor:.8,clearcoatRoughnessFactor:.12}}}};
for(const m of g.materials)M[m.name]={...m};
const C=(n,c,m,r)=>Object.assign(M[n].pbrMetallicRoughness,{baseColorFactor:[...c,1],metallicFactor:m,roughnessFactor:r});
C('black',[.014,.015,.016],0,.82);C('rubber2',[.012,.012,.013],0,.85);C('primer',[.13,.135,.145],.1,.6);C('fabric',[.018,.019,.021],0,.95);C('fabric2',[.04,.042,.046],0,.95);Object.assign(M.glass,{alphaMode:'BLEND'});Object.assign(M.glass.pbrMetallicRoughness,{baseColorFactor:[.06,.11,.13,.34],metallicFactor:.2,roughnessFactor:.06});
Object.assign(M.silver.pbrMetallicRoughness,{baseColorFactor:[.34,.35,.36,1],metallicFactor:.6,roughnessFactor:.42});
const PAINTED=/^(panel_dveri_|vnutr_dver_sdvizh|karkas_zad_|nisha_|cab_hinge_|cab_mirror_anchor)/;
const mat=(k,m)=>m==='paint'||(m==='primer'&&PAINTED.test(k))?'paint_grey':m;
/* ---------- запись: позиции int16 в своей рамке, нормали int8, meshopt ---------- */
function weld(P){const dv=P.p.length/3,mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];for(let v=0;v<dv;v++)for(let j=0;j<3;j++){const x=P.p[v*3+j];mn[j]=Math.min(mn[j],x);mx[j]=Math.max(mx[j],x)}return {mn,mx}}
function compact(P,c,s){const map=new Map(),q=[],m=[],ix=new Uint32Array(P.i.length);
 for(let k=0;k<P.i.length;k++){const v=P.i[k],a=[0,1,2].map(j=>Math.round((P.p[v*3+j]-c[j])/s*32767)),l=Math.hypot(P.n[v*3],P.n[v*3+1],P.n[v*3+2])||1,b=[0,1,2].map(j=>Math.round(P.n[v*3+j]/l*127)),key=a.join()+','+b.join();
  let r=map.get(key);if(r===undefined){r=q.length/3;map.set(key,r);q.push(...a);m.push(...b)}ix[k]=r}
 const o=[];for(let k=0;k<ix.length;k+=3)if(ix[k]!==ix[k+1]&&ix[k+1]!==ix[k+2]&&ix[k]!==ix[k+2])o.push(ix[k],ix[k+1],ix[k+2]);return {q,m,i:Uint32Array.from(o)}}
/* внутренние ручки: в исходнике серебро заходит на плоскую подложку остриями — грани подложки возвращаем чёрной; форма не меняется */
function cleanSplit(ps){const s=ps.find(p=>p.mat==='silver'),b=ps.find(p=>p!==s);if(!s||!b)return ps;
 const T=[];for(const P of [b,s])for(let k=0;k<P.i.length;k+=3){const v=[0,1,2].map(j=>P.i[k+j]),A=v.map(x=>[0,1,2].map(j=>P.p[x*3+j]*U)),u=A[1].map((x,j)=>x-A[0][j]),w=A[2].map((x,j)=>x-A[0][j]),c=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],l=Math.hypot(...c)||1;T.push({P,v,n:c.map(x=>x/l),k:A.map(a=>a.map(x=>Math.round(x*20)).join()),black:P===b})}
 const E=new Map();for(const t of T)for(let j=0;j<3;j++){const e=[t.k[j],t.k[(j+1)%3]].sort().join('|');(E.get(e)||E.set(e,[]).get(e)).push(t)}
 const q=T.filter(t=>t.black);while(q.length){const t=q.pop();for(let j=0;j<3;j++)for(const o of E.get([t.k[j],t.k[(j+1)%3]].sort().join('|')))if(!o.black&&o.n[0]*t.n[0]+o.n[1]*t.n[1]+o.n[2]*t.n[2]>.9995){o.black=true;q.push(o)}}
 const mk=(m,f)=>{const o={mat:m,p:[],n:[],i:[]};for(const t of T.filter(f))for(const v of t.v){o.i.push(o.p.length/3);for(let j=0;j<3;j++){o.p.push(t.P.p[v*3+j]);o.n.push(t.P.n[v*3+j])}}return {mat:m,p:Float32Array.from(o.p),n:Float32Array.from(o.n),i:Uint32Array.from(o.i)}};
 return [mk(b.mat,t=>t.black),mk('silver',t=>!t.black)]}
/* облегчение для телефона: только крупные сетки, крашеные панели не трогаем (на блике видно складки), отклонение формы не больше tol мм */
function lighten(P,tol){if(P.i.length/3<900||P.mat==='paint_grey')return P;const id=new Map(),pos=[],to=new Uint32Array(P.p.length/3);for(let v=0;v<to.length;v++){const k=[0,1,2].map(j=>Math.round(P.p[v*3+j]*U*200)).join();let r=id.get(k);if(r===undefined){r=pos.length/3;id.set(k,r);pos.push(P.p[v*3],P.p[v*3+1],P.p[v*3+2])}to[v]=r}
 const [r]=SM.simplify(new Uint32Array(P.i),P.p,3,Math.floor(P.i.length/3*.35)*3,tol/U,['ErrorAbsolute']);return {...P,i:r}}
function write(file,tol){
 const mats=[],mi={},views=[],acc=[],meshes=[],nodes=[{name:'QTime_Trafic',children:[],extras:{mm_per_unit:U,variant:'X82 Van L2H1 2018'}}],chunks=[];let len=0,off=0,tris=0;const cache={};
 const M_=n=>{if(mi[n]==null){mi[n]=mats.length;mats.push({...M[n],name:n==='glass'?'steklo':n})}return mi[n]};
 const put=(a,count,st,mode,tg)=>{const e=mode==='INDICES'?E.encodeGltfBuffer(a,count,st,'TRIANGLES'):E.encodeGltfBuffer(a,count,st,'ATTRIBUTES');const pad=(4-len%4)%4;if(pad){chunks.push(Buffer.alloc(pad));len+=pad}
  const v={buffer:1,byteOffset:off,byteLength:count*st,target:tg,extensions:{EXT_meshopt_compression:{buffer:0,byteOffset:len,byteLength:e.length,byteStride:st,count,mode:mode==='INDICES'?'TRIANGLES':'ATTRIBUTES'}}};if(mode!=='INDICES')v.byteStride=st;views.push(v);chunks.push(Buffer.from(e));len+=e.length;off+=Math.ceil(count*st/4)*4;return views.length-1};
 function mesh(name,prims){const b=prims.map(weld),c=[0,1,2].map(j=>(Math.min(...b.map(x=>x.mn[j]))+Math.max(...b.map(x=>x.mx[j])))/2),s=Math.max(...[0,1,2].map(j=>Math.max(...b.map(x=>x.mx[j]))-c[j]),1e-6);
  const pr=prims.map(P=>{const w=compact(tol?lighten(P,tol):P,c,s);let nv=w.q.length/3,ix=w.i;if(!ix.length)return null;const [rm,un]=E.reorderMesh(ix,true,true);const q=new Int16Array(un*4),m=new Int8Array(un*4),mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];
   for(let v=0;v<nv;v++){const r=rm[v];if(r===0xffffffff)continue;for(let j=0;j<3;j++){q[r*4+j]=w.q[v*3+j];m[r*4+j]=w.m[v*3+j];mn[j]=Math.min(mn[j],w.q[v*3+j]);mx[j]=Math.max(mx[j],w.q[v*3+j])}}nv=un;tris+=ix.length/3;
   const a=acc.length;acc.push({bufferView:put(new Uint8Array(q.buffer),nv,8,'A',34962),componentType:5122,normalized:true,count:nv,type:'VEC3',min:mn,max:mx},{bufferView:put(new Uint8Array(m.buffer),nv,4,'A',34962),componentType:5120,normalized:true,count:nv,type:'VEC3'});
   const sh=nv<65536,iv=sh?Uint16Array.from(ix):ix;acc.push({bufferView:put(new Uint8Array(iv.buffer,iv.byteOffset,iv.byteLength),ix.length,sh?2:4,'INDICES',34963),componentType:sh?5123:5125,count:ix.length,type:'SCALAR'});
   return {attributes:{POSITION:a,NORMAL:a+1},indices:a+2,material:M_(P.mat)}}).filter(Boolean);
  meshes.push({name,primitives:pr});return {i:meshes.length-1,c,s,t:pr.reduce((x,p)=>x+acc[p.indices].count/3,0)}}
 const add=(k,me,t,ex)=>{nodes[0].children.push(nodes.length);nodes.push({name:k,children:[nodes.length+1],...(t?{translation:t}:{}),...(ex?{extras:ex}:{})});nodes.push({name:k+'__0',mesh:me.i,translation:me.c,scale:[me.s,me.s,me.s]})};
 /* цельный кузов: один меш, один материал */
 const B={mat:'paint_grey',p:[],n:[],i:[]};for(const c of shellNode.children){const n=g.nodes[c],t=n.translation||[0,0,0];for(const p of g.meshes[n.mesh].primitives.map(prim)){const b=B.p.length/3;for(let v=0;v<p.p.length;v++){B.p.push(p.p[v]+t[v%3]);B.n.push(p.n[v])}for(const i of p.i)B.i.push(b+i)}}
 B.p=Float32Array.from(B.p);B.n=Float32Array.from(B.n);B.i=Uint32Array.from(B.i);add('kuzov',mesh('kuzov',[B]),null,{dir:[0,0,0]});let drawn=meshes[0].primitives.reduce((x,p)=>x+acc[p.indices].count/3,0);
 for(const x of IT){const ps=g.meshes[x.mesh].primitives,sig=x.mesh+'|'+ps.map(p=>mat(x.k,g.materials[p.material].name)).join();const me=cache[sig]||(cache[sig]=mesh(x.k,(/^ruchka_vnutr_(lev|prav|zad_lev)$/.test(x.k)?cleanSplit:a=>a)(ps.map(p=>{const q=prim(p);q.mat=mat(x.k,q.mat);return q}))));drawn+=me.t;
  add(x.k,me,x.t,{...(x.par?{parent:x.par}:{}),...(x.par?{}:{dir:x.c.offset_mm.map(v=>+(v*1.5/U).toFixed(4))})})}
 const J={asset:{version:'2.0',generator:'QTime Trafic build.mjs'},extensionsUsed:['EXT_meshopt_compression','KHR_mesh_quantization','KHR_materials_clearcoat'],extensionsRequired:['EXT_meshopt_compression','KHR_mesh_quantization'],
  buffers:[{byteLength:0},{byteLength:off,extensions:{EXT_meshopt_compression:{fallback:true}}}],bufferViews:views,accessors:acc,materials:mats,meshes,nodes,scenes:[{name:'Scene',nodes:[0]}],scene:0};
 if(len%4){chunks.push(Buffer.alloc(4-len%4));len+=4-len%4}J.buffers[0].byteLength=len;let j=Buffer.from(JSON.stringify(J));j=Buffer.concat([j,Buffer.alloc((4-j.length%4)%4,32)]);
 const h=Buffer.alloc(20);h.writeUInt32LE(0x46546C67,0);h.writeUInt32LE(2,4);h.writeUInt32LE(28+j.length+len,8);h.writeUInt32LE(j.length,12);h.writeUInt32LE(0x4E4F534A,16);const h2=Buffer.alloc(8);h2.writeUInt32LE(len,0);h2.writeUInt32LE(0x004E4942,4);
 fs.writeFileSync(file,Buffer.concat([h,j,h2,...chunks]));console.log(file,(fs.statSync(file).size/1e6).toFixed(1)+' МБ',drawn+' треугольников',nodes[0].children.length+' деталей')}
write(R+'full.glb',0);write(R+'lite.glb',.35);
/* ---------- названия ---------- */
function title(x){let t=x.c.title;
 const fix={nisha_kab_lev:'Углубление под ручку двери кабины, лев.',nisha_kab_prav:'Углубление под ручку двери кабины, прав.',nisha_sd_prav:'Углубление под ручку сдвижной двери',ruchka_vnutr_zad_lev:'Внутренняя ручка задней двери',lenta_dvornika_lev:'Чистящая лента щётки водителя',lenta_dvornika_prav:'Чистящая лента щётки пассажира',fonar_lev_7:'Секция задней противотуманной лампы, лев.',high_stop_base:'Цоколь лампы P21W'};t=fix[x.src]||t;
 t=t.replace(/·\s*(переднее|заднее) (левое|правое)$/,(m,a,b)=>'· '+(a==='переднее'?'спереди ':'сзади ')+(b==='левое'?'слева':'справа'));
 t=t.replace(/,\s*(лев|прав)\.\s*№\s*(\d+)$/,' № $2, $1.');
 return t.replace(/\s*[,·]?\s*(лев\.|левая|левый|слева)$/,m=>/спереди|сзади/.test(t)?m:' · слева').replace(/\s*[,·]?\s*(прав\.|правая|правый|справа)$/,m=>/спереди|сзади/.test(t)?m:' · справа')}
for(const x of IT)x.title=title(x);
/* ---------- меню: система → узел → строки ---------- */
const KB='Кузов и защита',DV='Двери и замки',ST='Стёкла и обзор',SV='Свет и оптика',SL='Салон и сиденья';
function place(x){const k=x.k,c=x.c.category,d=x.par==='kuzov'||!x.par?k:x.par,cab=/dver_kabiny/.test(d),sd=/sdvizh/.test(d),rr=/dver_zad/.test(d);
 switch(c){
 case'Боковые накладки':case'Лючок и горловина':return[KB,'Лючок топливного бака'];
 case'Уплотнители':return/dveri|proema/.test(k)?[DV,'Двери кабины','Дверь и уплотнители']:/sd/.test(k)?[DV,'Сдвижная дверь','Дверь и уплотнители']:[DV,'Задние двери','Створки и уплотнители'];
 case'Подкрылки':return[KB,'Подкрылки'];case'Крылья':return[KB,'Передние крылья'];case'Крыша':return[KB,'Крыша'];case'Молдинги':case'Крепёж молдингов':return[KB,'Молдинги'];
 case'Передний бампер':return[KB,'Передний бампер',/usil|absorb|krash/.test(k)?'Усилитель':/nomer|zagl|buksir/.test(k)?'Номер и буксирная проушина':'Облицовка и крепление'];
 case'Бамперы':case'Крепление заднего бампера':return[KB,'Задний бампер'];case'Задние накладки':return/stupen/.test(k)?[KB,'Задний бампер']:[KB,'Накладки задних стоек'];
 case'Решётка радиатора':case'Крепления решётки':return[KB,'Решётка радиатора'];
 case'Капот':return[KB,'Капот','Капот и петли'];case'Замок капота':return[KB,'Капот','Замок капота'];case'Газовые упоры':return[KB,'Капот','Газовые упоры'];
 case'Двери кабины':return[DV,'Двери кабины','Дверь и уплотнители'];case'Петли дверей кабины':return[DV,'Двери кабины','Петли'];case'Ограничители дверей':return[DV,'Двери кабины','Ограничители'];
 case'Замки дверей кабины':return[DV,'Двери кабины','Замки'];case'Стеклоподъёмники':return[DV,'Двери кабины','Стеклоподъёмники'];case'Электрика дверей':return[DV,'Двери кабины',/loom/.test(k)?'Жгут двери':'Клавиши'];case'Акустика дверей':return[DV,'Двери кабины','Динамики'];
 case'Крепёж обшивки':return[DV,'Двери кабины','Обшивка'];case'Обшивка':return/panel_otsek/.test(k)?['Грузовой отсек','Панели борта']:cab?[DV,'Двери кабины','Обшивка']:sd?[DV,'Сдвижная дверь','Обшивка']:[DV,'Задние двери','Обшивка'];
 case'Ручки':return cab?[DV,'Двери кабины','Ручки']:sd?[DV,'Сдвижная дверь','Ручки и тяги']:[DV,'Задние двери','Ручки'];
 case'Сдвижная дверь':return/napravl|rel_/.test(k)?[DV,'Сдвижная дверь','Направляющие']:[DV,'Сдвижная дверь','Дверь и уплотнители'];case'Направляющие сдвижной двери':return[DV,'Сдвижная дверь','Направляющие'];
 case'Крепёж сдвижной двери':case'Механизм сдвижной двери':case'Замок сдвижной двери':return[DV,'Сдвижная дверь',/^sd_clip/.test(k)?'Обшивка':/^sd_(top|low|rail_mid|mid_stop).*(screw|stop)/.test(k)?'Направляющие':/^sd_top/.test(k)?'Верхняя каретка':/^sd_low/.test(k)?'Нижняя каретка':/^sd_mid/.test(k)?'Средняя каретка':/^sd_(lever|inlever|outlever|handle|bowden)/.test(k)?'Ручки и тяги':/^sd_(pin|connector|loom|retainer)/.test(k)?'Фиксаторы и контакты':'Замок'];
 case'Задние двери':return/petlya/.test(k)?[DV,'Задние двери','Петли']:/nomer|tablichka/.test(k)?[SV,'Подсветка номера']:[DV,'Задние двери','Створки и уплотнители'];
 case'Петли задних дверей':return[DV,'Задние двери','Петли'];case'Замки задних дверей':return[DV,'Задние двери','Замки'];case'Механизмы задних дверей':return[DV,'Задние двери',/stop/.test(k)?'Ограничители':'Жгуты дверей'];
 case'Крепёж задних дверей':return[DV,'Задние двери',/_stop_/.test(k)?'Ограничители':/^rz_clip/.test(k)?'Обшивка':/handle/.test(k)?'Ручки':/^rz_(low|up)_(post|door)/.test(k)?'Петли':'Замки'];
 case'Стёкла':return/lobov/.test(k)?[ST,'Лобовое стекло']:[ST,'Стёкла дверей кабины'];case'Лобовое стекло':return[ST,'Лобовое стекло'];case'Передок':case'Панель под стеклом':return[ST,'Панель под стеклом (жабо)'];
 case'Зеркала':return[ST,'Наружные зеркала'];case'Стеклоочистители':return[ST,'Стеклоочиститель',/trapec|privod|_mot|razem|tyaga_motor|opora_motor/.test(k)?'Трапеция и мотор':'Поводки и щётки'];case'Омыватель':return[ST,'Омыватель стекла'];
 case'Передняя оптика':case'Блок-фары':case'Крепления фар':return[SV,'Фары',/bolt|pad|_niz_|kreplenie|reg_|zub_/.test(k)?'Крепление и регулировка':/povorot|turn/.test(k)?'Указатель поворота':/blizh|low/.test(k)?'Ближний свет':/daln|high/.test(k)?'Дальний свет':/motor|stem/.test(k)?'Корректор':'Корпус и стекло'];
 case'Противотуманные фары':return[SV,'Противотуманные фары'];case'Боковые повторители':return[SV,'Боковые повторители'];
 case'Задние фонари':return[SV,'Задние фонари',/^ta_(tail|turn|reverse|fog)/.test(k)?'Лампы и патроны':/^ta_(upper|lower_(?!ref))/.test(k)?'Корпус и разъёмы':'Секции фонаря'];
 case'Светотехника':return/povtor/.test(k)?[SV,'Боковые повторители']:/stop/.test(k)?[SV,'Верхний стоп-сигнал']:[SV,'Световозвращатели'];case'Подсветка номера':return[SV,'Подсветка номера'];case'Дополнительный стоп-сигнал':return[SV,'Верхний стоп-сигнал'];
 case'Грузовой отсек':return['Грузовой отсек','Перегородка'];case'Колёса':return['Подвеска и колёса','Колёса'];case'Сиденья':return[SL,/_vod/.test(k)?'Кресло водителя':'Пассажирское сиденье'];case'Ремни безопасности':return['Безопасность','Замки ремней'];
 case'Органы управления':return['Рулевое управление','Руль и колонка'];case'Панель приборов':return[SL,'Панель и консоль']}
 throw Error('нет места в меню: '+c+' '+k)}
const HW=[['Болты',/(^|, )болт/i],['Гайки',/^гайка/i],['Винты',/(^|, )винт(?! регулировки)/i],['Шпильки',/^шпилька/i],['Шайбы',/(^|, )шайба|^Шайба/i],['Заклёпки',/(^|, )заклёпка/i],['Пистоны',/^пистон|^фиксатор (обшивки|по кромке)/i],['Клипсы',/^клипса|^держатель изоляции|^(нижний )?фиксатор (угла )?бампера/i]];
const hw=t=>(HW.find(h=>h[1].test(t))||[])[0];
const ORDER=[KB,DV,ST,SV,SL,'Рулевое управление','Подвеска и колёса','Безопасность','Грузовой отсек'],ICON=['kuzov','dveri','naruzhnoe','elektrika','salon','rul_tormoza','podveska','dnishe','salon'];
const br=new Map();for(const x of [...IT].sort((a,b)=>a.c.num-b.c.num)){x.path=place(x);const k=x.path.join('|');if(!br.has(k))br.set(k,{p:x.path,r:[],h:{}});const b=br.get(k),h=hw(x.title);x.hw=h;if(h)(b.h[h]=b.h[h]||[]).push(x.c.num);else b.r.push([x.title,0,[x.c.num]])}
const NOTE='Форма и устройство — по фото аналога / предположение. Номер детали сверять по VIN.',mm=JSON.parse(fs.readFileSync('cars/master/menu.json')),mp=JSON.parse(fs.readFileSync('cars/master/parts.json'));
const menu={note:'Дерево — как у Master; m — номер позиции → деталь 3D-модели',icons:ICON,branches:[[[KB,'Кузов в сборе'],[['Кузов (каркас в сборе)',0,[20000]]]],...[...br.values()].sort((a,b)=>ORDER.indexOf(a.p[0])-ORDER.indexOf(b.p[0])).map(b=>[b.p,[...b.r,...Object.entries(b.h).map(([h,n])=>[h,1,n])]])],
 order:mm.order,spec:{},notes:Object.fromEntries(IT.filter(x=>x.c.num>=503).map(x=>[x.c.num,NOTE])),ext:{20000:['Кузов',[]],...Object.fromEntries(IT.map(x=>[x.c.num,[x.title,[]]]))},oe:[],map:{20000:'kuzov',...Object.fromEntries(IT.map(x=>[x.c.num,x.k]))},extra:[['kuzov','Кузов','Кузов и силовой каркас']]};
const J=(f,o)=>fs.writeFileSync(R+f,JSON.stringify(o));J('menu.json',menu);J('catalog.json',{updated:'2027-01-01',note:'Номера Renault для Trafic X82 ещё не подобраны: сверять по VIN.',items:[]});
/* ---------- коды: код = ключ детали, постоянный ---------- */
const MAIN={dver_kabiny_lev:['Дверь водителя','Puerta del conductor'],dver_kabiny_prav:['Дверь пассажира','Puerta del acompañante'],dver_sdvizhnaya_prav:['Сдвижная дверь','Puerta corredera'],dver_zad_lev:['Задняя дверь, левая створка','Puerta trasera izquierda'],dver_zad_prav:['Задняя дверь, правая створка','Puerta trasera derecha'],kapot:['Капот','Capó'],krylo_pered:['Переднее крыло','Aleta delantera'],bamper_pered:['Передний бампер','Paragolpes delantero'],bamper_zad:['Задний бампер','Paragolpes trasero'],reshetka_korpus:['Решётка радиатора','Calandra'],fara_korpus:['Фара','Faro'],ptf_korpus:['Противотуманная фара','Faro antiniebla'],oboyma_fonarya:['Задний фонарь','Piloto trasero'],povtoritel:['Боковой повторитель','Intermitente lateral'],stop_verh:['Верхний стоп-сигнал','Tercera luz de freno'],lobovoe:['Лобовое стекло','Parabrisas'],steklo_pered:['Опускное стекло двери','Cristal de puerta'],zerkalo:['Наружное зеркало','Retrovisor exterior'],rama_trapecii:['Трапеция стеклоочистителя','Varillaje del limpiaparabrisas','omyvatel'],motor_dvornika:['Мотор стеклоочистителя','Motor del limpiaparabrisas','omyvatel'],lenta_dvornika:['Щётка стеклоочистителя','Escobilla limpiaparabrisas','omyvatel'],forsunka:['Форсунка омывателя','Surtidor del lavaparabrisas','omyvatel'],zhabo:['Панель под стеклом (жабо)','Rejilla bajo parabrisas'],podkrylok_pered:['Передний подкрылок','Guardabarros delantero'],podkrylok_zad:['Задний подкрылок','Guardabarros trasero'],disk_kolesa_pered:['Переднее колесо, диск','Llanta delantera','kolesa'],disk_kolesa_zad:['Заднее колесо, диск','Llanta trasera','kolesa'],shina_pered:['Передняя шина','Neumático delantero','kolesa'],shina_zad:['Задняя шина','Neumático trasero','kolesa'],cab_latch:['Замок двери кабины','Cerradura de puerta delantera'],cab_lift_motor:['Мотор стеклоподъёмника','Motor del elevalunas'],cab_lift_track:['Стеклоподъёмник','Elevalunas'],ruchka_kab:['Наружная ручка двери кабины','Manilla exterior delantera'],ruchka_sd_prav:['Ручка сдвижной двери','Manilla de puerta corredera'],ruchka_zad:['Ручка задней двери','Manilla trasera'],sd_lock_box:['Замок сдвижной двери','Cerradura de puerta corredera'],sd_top_base:['Верхняя каретка сдвижной двери','Rodillo superior de corredera'],sd_mid_base:['Средняя каретка сдвижной двери','Rodillo central de corredera'],sd_low_base:['Нижняя каретка сдвижной двери','Rodillo inferior de corredera'],rz_lock_shell_lev:['Замок задней двери','Cerradura trasera'],zamok_kapota:['Замок капота','Cerradura del capó'],gas_cylinder:['Газовый упор капота','Amortiguador del capó'],luchok_baka:['Крышка лючка бака','Tapa del depósito'],peregorodka:['Перегородка кабины','Mampara'],osnovanie_vod:['Сиденье водителя','Asiento del conductor'],osnovanie_pass:['Пассажирское сиденье','Asiento del acompañante'],torpedo_osnova:['Панель приборов','Salpicadero'],rul_obod:['Рулевое колесо','Volante','rulevoe']};
const parts=[{code:'kuzov',ru:'Кузов',es:'Carrocería',node:'kuzov',models:['trafic'],catalog:[]}];
for(const x of IT){const b=x.k.replace(/_(lev|prav)$/,''),m=MAIN[x.k]||MAIN[b],sd=x.k.match(/_(lev|prav)$/),s=m&&!MAIN[x.k]&&sd;x.main=!!m;if(m)x.code=m[0]+(s?sd[1]==='lev'?' · слева':' · справа':'');
 parts.push(m?{code:x.k,ru:x.code,es:m[1]+(s?sd[1]==='lev'?' izquierdo/a':' derecho/a':''),node:m[2]||'kuzov',models:['trafic'],catalog:[x.c.num]}:{code:x.k,ru:x.title,node:x.path[0]==='Подвеска и колёса'?'kolesa':'kuzov',models:['trafic'],catalog:[x.c.num],tech:1})}
J('parts.json',{schema:'qtime-parts/1',updated:'2027-01-01',rules:mp.rules,models:{trafic:'Renault Trafic III X82 2018, L2H1, фургон'},nodes:mp.nodes.map(n=>n.code==='dvigatel'?{...n,ru:'Двигатель R9M',es:'Motor R9M'}:n),parts});
/* ---------- системы и подсказки ---------- */
const SY=[['kuzov','Кузов и силовой каркас','Сварной кузов L2H1: боковины, стойки, крыша, пол, пороги, передок и задний проём.'],['dveri','Двери, стёкла и обшивки','Двери кабины, сдвижная и задние двери с замками, петлями, стёклами и обшивкой.'],['naruzhnoe','Наружное навесное','Капот, крылья, бамперы, решётка, молдинги, подкрылки, фары и фонари.'],['podveska','Передняя и задняя подвески'],['rul_tormoza','Рулевое управление и тормоза','Рулевое колесо и подрулевые органы.'],['kolesa','Колёса, диски, резина и запаска','Стальные диски 16 дюймов, шины 215/65 R16C, болты и колпачки.'],['salon','Салон и грузовой отсек','Сиденья, панель приборов, замки ремней, перегородка, панели борта.'],['dvigatel','Двигатель'],['kpp','Трансмиссия'],['ohlazhdenie','Охлаждение'],['toplivo','Топливная система'],['vpusk','Впуск и выхлоп'],['elektrika','Электрооборудование'],['kondicioner','Кондиционер и отопление'],['mehanizmy','Внутренние механизмы'],['dnishe','Днище и защита']];
const sys=x=>({[KB]:2,[DV]:1,[ST]:1,[SV]:2,'Рулевое управление':4,'Подвеска и колёса':5})[x.path[0]]??6,used=new Set([0,...IT.map(sys)]);
const un={kuzov:'Кузов'};for(const x of IT)if(!x.par&&x.code)un[x.k]=x.code;
const H=x=>x.c.num>=503?'Устройство — по фото аналога / предположение.':'Форма показана для наглядности; каталожный номер сверять по VIN.',s=o=>JSON.stringify(o);
fs.writeFileSync(R+'chassis.js','/* Trafic: названия и подсказки деталей. Создано tools/build.mjs */\nwindow.QCH='+s({t:{kuzov:'Кузов',...Object.fromEntries(IT.map(x=>[x.k,x.title]))},s:{},g:{},h:{kuzov:'Кузов в сборе. Форма показана для наглядности.',...Object.fromEntries(IT.map(x=>[x.k,H(x)]))}})+';\n');
fs.writeFileSync(R+'systems.js','/* Trafic: 16 систем (ключи и порядок как у Master). Создано tools/build.mjs */\nwindow.QSY='+s({list:SY.map(([k,t,d],i)=>({k,t,d:used.has(i)?d:'Детали этой системы ещё не добавлены.',c:[],r:null})),s:{kuzov:0,...Object.fromEntries(IT.map(x=>[x.k,sys(x)]))},u:un,t:{},h:{}})+';\n');
/* ---------- версии файлов: меняются сами, чтобы телефон не показывал старое ---------- */
const h=(...f)=>crypto.createHash('sha1').update(Buffer.concat(f.map(x=>fs.readFileSync(R+x)))).digest('hex').slice(0,8),ed=(f,fn)=>fs.writeFileSync(f,fn(fs.readFileSync(f,'utf8')));
const V=h('menu.json','parts.json','catalog.json','chassis.js','systems.js');ed(R+'car.js',t=>t.replace(/v:"\w+"\}/,`v:"${h('full.glb','lite.glb')}"}`).replace(/\?v=\w+/g,'?v='+V));
ed('boot.js',t=>t.replace(/trafic:"\w+"/,`trafic:"${h('car.js')}"`));ed('cars.json',t=>{const i=t.indexOf('"trafic"');return t.slice(0,i)+t.slice(i).replace(/"parts": \d+/,'"parts": '+(IT.length+1))});
console.log('меню:',menu.branches.length,'узлов; крепёж:',IT.filter(x=>x.hw).length,'; на дверях:',IT.filter(x=>inDoor[x.k]).length,'; самостоятельных узлов:',IT.filter(x=>!x.par).map(x=>x.k).join(' '));
