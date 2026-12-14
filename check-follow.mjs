import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {layout,tunnels,reverseArrival} from './dist/castle/plan.js';
import {prepare,measure} from './dist/castle/measured.js';
import {buildZone} from './dist/castle/structure.js';
import {Mesh} from './dist/castle/mesh.js';
import {follow} from './dist/castle/follow.js';

const rooms=JSON.parse(readFileSync('dist/data/rooms.json'));
const plan=layout(Object.fromEntries(rooms.map(r=>[r.id,r])));
const at=id=>({...plan.spawn(id),m:plan.zone(id)});
const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
const eps=1e-6;
const t={day:0,hour:9,sec:1,season:'winter',weather:'clear',daylight:1};
prepare(plan,t,buildZone,Mesh);

let intervals=0,trips=0,blocked=0;
function walk(start,dst,gate=null,stride=.37){
  const p=typeof start==='string'?at(start):start;
  const name=p.m.id+' to '+dst;
  let route=measure(plan,p,dst),travelled=0;
  assert(route,name);
  const limit=route.distance+20;
  for(let j=0;route.distance>eps;j++){
    const step=stride||((j%7+1)*.033);
    const from={...p};
    const leg=follow(plan,p,route,step);
    const desc=name+' in '+p.m.id+' distance '+route.distance;
    assert(Number.isFinite(leg.yaw+leg.pitch+leg.moved),desc);
    assert(from.yaw===p.yaw&&from.pitch===p.pitch,desc);
    assert(leg.moved<=step+eps&&d(from,p)<=leg.moved+eps,desc);
    assert(plan.allowed(p.m,p.x,p.z)===p.m,desc);
    assert(Math.abs(plan.yAt(p.m,p.z)-p.y)<eps,desc);
    if(from.m!==p.m)assert(route.doors[0]?.other(from.m)===p.m,desc);
    intervals++;travelled+=leg.moved;
    if(leg.blocked){
      assert(leg.blocked===gate,desc+' unexpected gate');
      assert(p.m===gate.a||p.m===gate.b,desc);
      // The approach can bend in the last metre, especially in the meadow.
      const separation=Math.hypot(p.x-gate.x,p.z-gate.z);
      assert(separation<=1+eps&&separation>.47,desc);
      assert.equal(follow(plan,p,measure(plan,p,dst),step).moved,0);
      blocked++;
      return p;
    }
    assert(leg.moved>0&&travelled<limit,desc+' stalled '+JSON.stringify([p.x,p.z,route.points.slice(0,4)]));
    route=measure(plan,p,dst);assert(route,desc);
  }
  assert(!gate,name+' missed a gate');
  assert(p.m===plan.zone(dst)&&d(p,at(dst))<eps,name);
  trips++;
  return p;
}
for(const id of ['hall','kitchen','stairs','astronomy','restricted','dorm','office','stone','chamber','willow']){
  walk('entrance',id,null,0);
  walk(id,'entrance');
}
for(const gate of plan.doors.filter(d=>d.finish||d.subsurface||d.a.id==='seventh')){
  const source=gate.owner||gate.a,target=gate.other(source).id;
  gate.closed=!gate.subsurface;
  const stop=walk(source.id,target,gate);
  if(!gate.subsurface){
    gate.closed=false;
    walk(stop,target);
  }
  walk(target,source.id);
}
for(const {id} of rooms)walk('entrance',id,['tunnel','shack'].includes(id)?plan.zone('tunnel').doors[0]:null,1.35);
for(const [a,b] of [['tunnel','shack'],['cabinet','borgin']]){
  walk(a,b,null,0);walk(b,a,null,0);
}
for(const [id,[castle,village]] of Object.entries(tunnels)){
  walk({...reverseArrival(plan,id,village),m:plan.zone(id)},castle,null,0);
}
// Starting directly on a door plane must not produce a stalled frame.
const entrance=plan.zone('entrance'),hall=plan.zone('hall');
const door=entrance.doors.find(d=>d.other(entrance)===hall);
const p={...at('entrance'),x:door.x,z:door.z};
const original=measure(plan,p,'hall');
assert(follow(plan,p,original,.05).moved>0&&p.m===hall);
assert.equal(follow(plan,p,original,.05).moved,0,'stale route reused');
console.log('Guided route tests passed',{trips,intervals,blocked});
