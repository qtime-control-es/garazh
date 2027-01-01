// Распаковывает GLB (meshopt) → позиции, нормали, индексы всех деталей ветви kuzov_a одним мешем, в координатах машины.
import fs from 'fs';import path from 'path';import {pathToFileURL} from 'url';
const tmp=process.argv[4];fs.copyFileSync('ulica/lib/meshopt_decoder.module.js',tmp+'/dec.mjs');
const {MeshoptDecoder:D}=await import(pathToFileURL(path.resolve(tmp,'dec.mjs')));await D.ready;
const b=fs.readFileSync(process.argv[2]),n=b.readUInt32LE(12),g=JSON.parse(b.subarray(20,20+n)),bin=b.subarray(28+n),cache={};
function view(i){if(cache[i])return cache[i];const v=g.bufferViews[i],e=v.extensions?.EXT_meshopt_compression;if(!e)return cache[i]=new Uint8Array(bin.subarray(v.byteOffset||0,(v.byteOffset||0)+v.byteLength));
 const o=new Uint8Array(e.count*e.byteStride);D.decodeGltfBuffer(o,e.count,e.byteStride,new Uint8Array(bin.subarray(e.byteOffset||0,(e.byteOffset||0)+e.byteLength)),e.mode,e.filter);return cache[i]=o}
function read(i,c){const a=g.accessors[i],v=g.bufferViews[a.bufferView],u=view(a.bufferView),T={5126:Float32Array,5125:Uint32Array,5123:Uint16Array}[a.componentType],s=v.byteStride||c*T.BYTES_PER_ELEMENT,o=new T(a.count*c),d=new DataView(u.buffer,u.byteOffset),R={5126:'getFloat32',5125:'getUint32',5123:'getUint16'}[a.componentType];
 for(let k=0;k<a.count;k++)for(let j=0;j<c;j++)o[k*c+j]=d[R]((a.byteOffset||0)+k*s+j*T.BYTES_PER_ELEMENT,true);return o}
const P=[],N=[],I=[];let base=0;
for(const c of g.nodes.find(x=>x.name==='kuzov_a').children){const nd=g.nodes[c],t=nd.translation||[0,0,0];if(nd.rotation||nd.scale||nd.matrix)throw Error(nd.name);
 for(const p of g.meshes[nd.mesh].primitives){const q=read(p.attributes.POSITION,3),m=read(p.attributes.NORMAL,3),ix=read(p.indices,1);for(let k=0;k<q.length;k++)q[k]+=t[k%3];P.push(q);N.push(m);I.push(Uint32Array.from(ix,x=>x+base));base+=q.length/3}}
const w=(f,a,T)=>{const l=a.reduce((s,x)=>s+x.length,0),o=new T(l);let k=0;for(const x of a){o.set(x,k);k+=x.length}fs.writeFileSync(process.argv[3]+f,Buffer.from(o.buffer))};
w('pos.f32',P,Float32Array);w('nor.f32',N,Float32Array);w('idx.u32',I,Uint32Array);
