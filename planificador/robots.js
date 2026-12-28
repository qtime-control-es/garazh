// ===== Место под 3D-роботов QTime =====
// Сейчас роботов нет: вещь просто плавно «въезжает» в машину по пути path.
// Потом сюда вставить: загрузку модели робота (init), анимацию «двое несут вещь,
// вещь закреплена между ними» (carry) и шаги/руки (update). Остальной код менять не нужно:
// планировщик вызывает только init / carry / update / busy.
import * as THREE from 'three';

const jobs=[];
export const robots={
 ready:false,           // true, когда модель робота загружена
 scene:null,
 init(scene){this.scene=scene;
  // TODO роботы: загрузить m/robot.glb, поставить двоих у задних дверей, this.ready=true
 },
 // rot — {q0,q1}: положение вещи в проёме и на месте (поворот — на последнем отрезке, уже внутри)
 // obj — 3D-вещь, path — точки [Vector3...] от земли у дверей до места в отсеке, done — вызвать в конце
 carry(obj,path,dur=1.6,done,rot){
  // TODO роботы: если this.ready — двое роботов идут по path[0..n-2], вещь прикреплена между ними
  // (obj на средней точке между их руками), у порога передают вещь внутрь, затем отходят.
  jobs.push({obj,path,dur,t:0,done,rot})},
 busy(obj){return jobs.some(j=>j.obj===obj)},
 any(){return jobs.length>0},
 cancel(obj){for(let i=jobs.length-1;i>=0;i--)if(jobs[i].obj===obj)jobs.splice(i,1)},
 update(dt){
  for(let i=jobs.length-1;i>=0;i--){const j=jobs[i];j.t=Math.min(j.t+dt/j.dur,1);
   const n=j.path.length-1,x=j.t*n,k=Math.min(Math.floor(x),n-1),f=x-k,e=f*f*(3-2*f);
   j.obj.position.lerpVectors(j.path[k],j.path[k+1],e);
   if(j.rot&&k===n-1)j.obj.quaternion.slerpQuaternions(j.rot.q0,j.rot.q1,Math.min(1,e*1.6)); // поворот уже внутри отсека
   if(j.t>=1){jobs.splice(i,1);j.done&&j.done()}}
  // TODO роботы: анимация шагов
 }
};
