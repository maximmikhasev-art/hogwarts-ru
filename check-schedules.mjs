// Node 22+, project root. Test the shared map and 3D routines against the
// actual furniture survey, including the walk to each occupied bed.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {layout} from './dist/castle/plan.js';
import {prepare,measure} from './dist/castle/measured.js';
import {Mesh} from './dist/castle/mesh.js';
import {buildZone} from './dist/castle/structure.js';
import {bedsByRoom} from './dist/castle/dormitory.js';
import {schedules,createTracker,createResidents} from './dist/castle/residents.js';

const rooms=JSON.parse(readFileSync('dist/data/rooms.json','utf8'));
const plan=layout(Object.fromEntries(rooms.map(r=>[r.id,r])));
const track=createTracker(plan),draw=createResidents(plan.path);
const boys=['dean','harry','neville','ron','seamus'];
const girls=['hermione','lavender','parvati'];
const owners=[...boys,...girls,'hagrid'].sort();
const spirits=new Set(['nick','grey','baron','myrtle','friar','binns','peeves']);
const expected=new Map();
for(const [room,ids] of Object.entries({dorm:boys,girls})){
 const beds=bedsByRoom[room];
 assert.equal(beds.length,5);
 assert.deepEqual(beds.map(b=>b.owner).filter(Boolean).sort(),ids);
 for(const bed of beds)if(bed.owner)expected.set(bed.owner,{...bed,room});
}
expected.set('hagrid',{room:'hut',x:4.06,z:4.264});
for(const [id,agenda] of Object.entries(schedules)){
 assert.equal(agenda.some(([,room,act])=>act==='Спит'),!spirits.has(id),id+' needs a rest or is a spirit');
}
const t={season:'winter',weather:'clear',sec:0,hour:0,day:0,daylight:0};
const at=(hour,sec=hour*120)=>track({...t,hour,sec});
const names=list=>list.map(a=>a.id).sort();
const sleepers=list=>list.filter(a=>a.sleeping&&!a.offstage);
let samples=0,paths=0,steps=0;
for(const season of ['winter','spring','summer','autumn']){
 t.season=season;
 prepare(plan,t,buildZone,Mesh);
 const night=at(3.5);
 assert.equal(night.length,50);
 assert.deepEqual(names(night.filter(a=>!a.sleeping)),[...spirits].sort());
 assert.deepEqual(names(sleepers(night)),owners);
 assert.deepEqual(names(sleepers(at(0))),owners);
 assert.deepEqual(names(sleepers(at(23.75))),owners);
 assert.deepEqual(names(sleepers(at(22.75)).filter(a=>a.m.id==='girls')),['lavender','parvati']);
 assert(at(22.75).some(a=>a.id==='hermione'&&a.m.id==='astronomy'&&!a.sleeping));
 assert(at(.5).some(a=>a.id==='filch'&&!a.offstage&&!a.sleeping));
 assert(at(9.25).every(a=>!a.offstage&&!a.sleeping));
 const arrivals=new Set(),departures=new Set();
 for(const a of sleepers(night)){
  const {room,x,z}=expected.get(a.id),m=plan.zone(room),p=plan.pos(m,x,z);
  assert.equal(a.m.id,room);
  assert(Math.hypot(a.x-p.x,a.z-p.z)<1e-7,a.id+' is not at the assigned bed');
  assert(!plan.allowed(m,a.x,a.z,0),a.id+' has no solid bed');
  const source=room==='hut'?'grounds':'gryffindor';
  const path=measure(plan,{...plan.spawn(source),m:plan.zone(source)},room,a);
  assert(path,'No route to '+a.id);
  const end=path.points.at(-1);
  assert.equal(end.id,room);
  assert(plan.allowed(m,end.x,end.z)===m);
  assert(Math.hypot(end.x-a.x,end.z-a.z)<1.95,'Cannot get close enough to '+a.id);
  paths++;
 }
 for(let minute=0;minute<1440;minute++){
  const actors=at(minute/60);
  assert.equal(actors.length,50);
  samples+=actors.length;
  const solid=[];
  for(const a of actors){
   assert.equal(a.offstage,a.sleeping&&!expected.has(a.id),a.id+' map visibility');
   if(a.sleeping){
    assert(!a.walking&&!a.seated);
    continue;
   }
   if(spirits.has(a.id)||a.seated)continue;
   if(a.walking){
    steps++;
    if(a.m.id===expected.get(a.id)?.room){
     if(minute<720)departures.add(a.id);
     else if(a.activity==='Возвращается на ночлег')arrivals.add(a.id);
    }
   }
   // The dining hall's broad collision boxes include the seats being
   // entered and vacated. Elsewhere the floor must be free underfoot.
   if(a.m.id!=='hall')assert(plan.allowed(a.m,a.x,a.z,.22)===a.m,
      season+' '+minute+': '+a.id+' is inside furniture in '+a.m.id);
   for(const b of solid){
    if(a.m!==b.m)continue;
    const clearance=a.walking||b.walking ? .22 : .44;
    assert(Math.hypot(a.x-b.x,a.z-b.z)>=clearance,
      season+' '+minute+': '+a.id+' overlaps '+b.id+' in '+a.m.id);
   }
   solid.push(a);
  }
 }
 assert.deepEqual([...arrivals].sort(),owners,'All residents must walk back to their own bed');
 assert.deepEqual([...departures].sort(),owners,'All residents must walk out in the morning');
}

// Isolate the dynamic room mesh. Only occupied beds have curtains drawn.
// Check the actual vertices against the separate bed transforms.
for(const room of ['girls','dorm']){
 const m=plan.zone(room),cam={...plan.spawn(room),y:m.y+1.64,rooms:new Set([room])};
 const beds=bedsByRoom[room].map(b=>({...plan.pos(m,b.x,b.z),owner:b.owner}));
 for(const hour of [0,10,22.75]){
  const mesh=new Mesh(()=>0,{},cam);
  const residents=draw(mesh,{...t,hour,sec:hour*120},cam);
  assert(!residents.some(a=>a.room===room),'Sleeping student drawn standing');
  const marks=new Set();
  for(let i=0;i<mesh.raw.length;i+=10){
   const x=mesh.raw[i],z=mesh.raw[i+2];
   const bed=beds.find(b=>Math.hypot(b.x-x,b.z-z)<1.6);
   if(bed)marks.add(bed.owner);
  }
  assert.deepEqual([...marks].sort(),names(sleepers(at(hour)).filter(a=>a.m===m)),room+' curtains at '+hour);
 }
}
console.log('Schedule checks passed',{residents:50,occupiedBeds:owners.length,paths,samples,walkingSamples:steps});
