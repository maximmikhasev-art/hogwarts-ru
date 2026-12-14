// Run from the project root with node check-measures.mjs.
// Independently walk every distinct directed segment, and verify the sum of
// lengths and the physical door sequence for every origin/destination pair.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const load = name => import(pathToFileURL(resolve('dist/castle', name+'.js')).href);
const [{layout,H},{Mesh},{buildZone},{prepare,measure},{createTracker}] =
  await Promise.all(['plan','mesh','structure','measured','residents'].map(load));
const rooms = JSON.parse(readFileSync('dist/data/rooms.json','utf8'));
const plan = layout(Object.fromEntries(rooms.map(r=>[r.id,r])));
const ids=rooms.map(r=>r.id), ep=1e-5;
const hours={day:12,hour:10.25,sec:24.75,weather:'clear',season:'summer',daylight:.75};
const at=id=>({...plan.spawn(id),m:plan.zone(id)});
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
const seen=new Set();
let pairs=0, segments=0, residents=0, samples=0, goals=0;
function walk(a,b){
  const key=[a.id,a.x,a.z,b.id,b.x,b.z].join(':');
  if(seen.has(key))return;
  const p={...a,m:plan.zone(a.id)};
  assert.equal(plan.allowed(p.m,p.x,p.z),p.m,'Illegal segment origin '+key);
  const dx=b.x-a.x,dz=b.z-a.z,n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.37));
  for(let j=0;j<n;j++){
    plan.move(p,dx/n,dz/n);
    assert.ok(Math.abs(p.x-a.x-dx*(j+1)/n)<ep&&Math.abs(p.z-a.z-dz*(j+1)/n)<ep,'Collision '+key);
    assert.ok(plan.allowed(p.m,p.x,p.z)===p.m,'Obstruction '+key);
  }
  assert.ok(dist(p,b)<ep,'Wrong elevation at end of '+key);
  segments++;seen.add(key);
}
function route(start,target,goal){
  const name=start.m.id+' / '+target;
  const result=measure(plan,start,target,goal);
  assert.ok(result,'No physical route '+name);
  const {distance,points,doors}=result;
  const first=points[0],last=points.at(-1),dest=goal?.m||plan.zone(target);
  assert.ok(first.id===start.m.id&&dist(first,start)<ep,'Wrong start '+name);
  assert.equal(last.id,dest.id,'Wrong destination '+name);
  if(!goal)assert.ok(dist(last,plan.spawn(target))<ep,'Wrong arrival point '+name);
  assert.ok(plan.allowed(dest,last.x,last.z)===dest,'Blocked destination '+name);
  let measured=0,doorCount=0;
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i];
    if(a.id!==b.id){
      const door=doors[doorCount++],m=plan.zone(a.id);
      assert.ok(m.doors.includes(door)&&door.other(m).id===b.id,'Missing door '+name);
      assert.ok(Math.abs(b[door.axis]-door[door.axis])<ep&&Math.hypot(b.x-door.x,b.z-door.z)<door.w*.5-.24,'Off door plane '+name);
    }
    walk(a,b);
    measured+=dist(a,b);
  }
  assert.equal(doorCount,doors.length);
  assert.ok(Math.abs(measured-distance)<ep&&distance+ep>=dist(first,last),'Incorrect measured distance '+name);
  return result;
}
for(const season of ['winter','spring','summer','autumn']){
  seen.clear();
  prepare(plan,{...hours,season},buildZone,Mesh);
  for(const target of ids)for(const src of ids){
    const {distance,points}=route(at(src),target);
    if(src===target)assert.ok(distance<ep);
    if(src==='entrance'&&target==='astronomy'){
      const gain=points.slice(1).reduce((d,p,i)=>d+Math.max(0,p.y-points[i].y),0);
      assert.ok(Math.abs(gain-H*(plan.zone(target).f-plan.zone(src).f))<ep,'Missed a stair flight');
    }
    pairs++;
  }
  // Replan mid-step from both sides of every door to catch jamb collisions.
  for(const d of plan.doors)for(const m of [d.a,d.b]){
    const x=d.x+(d.axis==='x'?.11*Math.sign(m.x-d.x):0);
    const z=d.z+(d.axis==='z'?.11*Math.sign(m.z-d.z):0);
    route({m,x,z,y:plan.yAt(m,z)},'library');
    samples++;
  }
}
const track=createTracker(plan);
for(const hour of [8,8.93,9.35,12.25,18.74]){
  for(const goal of track({...hours,season:'autumn',hour,sec:hour*60})){
    assert.ok(goal.m&&Number.isFinite(goal.x+goal.z),'Missing resident cell '+goal.id);
    route(at('entrance'),goal.m.id,goal);
    residents++;
  }
}
// Exercise recovery from seated positions in the middle of a collision box.
for(const id of ['hall','potions','library','kitchen','paddock']){
  const m=plan.zone(id);
  for(const [x,z] of m.blocks){
    route(at('entrance'),id,{m,x,z,y:plan.yAt(m,z)});
    goals++;
  }
}
console.log('Measured routes passed',{pairs,segments,seasons:4,doorApproaches:samples,residents,obstructedGoals:goals});
