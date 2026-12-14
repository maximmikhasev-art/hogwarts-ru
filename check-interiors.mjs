// Node 22+ from the repository root. Check the built room, not only the room data.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {layout} from './dist/castle/plan.js';
import {Mesh} from './dist/castle/mesh.js';
import {buildZone} from './dist/castle/structure.js';
import {prepare,measure} from './dist/castle/measured.js';
import {bedsByRoom} from './dist/castle/dormitory.js';
import {artifacts} from './dist/castle/magic.js';
const rooms=JSON.parse(readFileSync('dist/data/rooms.json'));
const R=Object.fromEntries(rooms.map(r=>[r.id,r])),plan=layout(R);
const near=(a,b)=>Math.abs(a-b)<.002;
const at=(p,x,z)=>near(x,p.x)&&near(z,p.z);
const dist=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z);
const by=(m,id)=>m.doors.some(d=>d.other(m).id===id);
let beds=0,objects=0;
assert.match(R.girls.name,/Спальня девочек/);
assert.equal(artifacts.girls.name,'Светильник в спальне');
for(const season of ['winter','spring','summer','autumn']){
 const t={season,weather:'clear',daylight:1,hour:9.2,day:0,sec:0};
 prepare(plan,t,buildZone,Mesh);
 for(const [id,stair] of [['girls','westGirls'],['dorm','westDorm']]){
   const m=plan.zone(id),flight=plan.zone(stair),quilt=[];
   assert(by(m,stair)&&by(flight,'gryffindor'));
   // Each quilt top is a textured surface on a mattress with a solid frame.
   class Inspect extends Mesh{
     face(a,b,c,d,color,texture,...args){
       if(texture==='quilt'&&d){
         const [x,y,z]=this.global(...a.map((v,i)=>(v+c[i])/2));
         if(y-m.y>.6&&y-m.y<.85)quilt.push({x,z});
       }
       super.face(a,b,c,d,color,texture,...args);
     }
   }
   const tex=()=>0;
   buildZone(m,plan,t,tex,new Inspect(tex,m));
   assert.equal(quilt.length,5,id+' must have five visible beds');
   for(const {x,z,yaw} of bedsByRoom[id]){
     const bed=plan.pos(m,x,z),foot=plan.pos(m,x-1.725*Math.sin(yaw),z);
     assert(quilt.some(p=>dist(p,bed)<.5),id+' missing quilt near '+z);
     assert(m.blocks.some(([u,v,w,d])=>at(bed,u,v)&&near(w,1.19)&&d>.75),id+' no solid bed');
     assert(m.blocks.some(([u,v,w,d])=>at(foot,u,v)&&near(w,.3555)&&d>.5),id+' no trunk at foot');
     const path=measure(plan,{...plan.spawn(id),m},id,{...bed,m});
     assert(path&&dist(path.points.at(-1),bed)<1.8,id+' cannot approach bed');
     beds++;
   }
 }
 // The narrow burrow uses the visitor's wand, which moves with the camera.
 const stationary=new Set(Object.keys(artifacts).filter(id=>id!=='tunnel'));
 assert.equal(artifacts.tunnel.verb,'Люмос');
 assert.equal(plan.zone('tunnel').stations.length,0);
 for(const m of plan.all)for(const o of m.stations){
   assert(stationary.delete(o.id),'Duplicate or unknown station '+o.id);
   const label=season+' '+o.id;
   // Pear and both large mirrors are intentionally mounted on existing geometry.
   if(!['pear','mirror','erised'].includes(o.id)){
     const hits=m.blocks.filter(([x,z,w,d])=>Math.abs(x-o.x)<w+.5&&Math.abs(z-o.z)<d+.5);
     assert.equal(hits.length,1,label+' plinth collides with other furniture');
     assert(at(o,...hits[0]),label+' missing plinth collider');
   }
   const path=measure(plan,{...plan.spawn(o.id),m},o.id,{...o,m});
   assert(path&&dist(path.points.at(-1),o)<2,label+' no accessible interaction point');
   if(o.id==='prefects')assert(Math.abs(o.z-m.z)>6.15+.51,'egg is inside the pool');
   if(o.id==='trapdoor')assert(Math.abs(o.x-m.x)<.01&&o.z<m.z+1.25,'harp behind the dog');
   objects++;
 }
 assert.deepEqual([...stationary],[],'Missing interactive objects');
}
console.log('Interior checks passed',{beds,objects,seasons:4});
