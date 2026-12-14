// Node 22+. Run node stress-walk.mjs from the project checkout.
// Exercise the actual 3D navigator and collision engine without drawing.
// One worker per season keeps seasonal furniture and route caches independent.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads';
import {layout} from './dist/castle/plan.js';
import {Mesh} from './dist/castle/mesh.js';
import {buildZone} from './dist/castle/structure.js';
import {prepare,measure} from './dist/castle/measured.js';
import {follow} from './dist/castle/follow.js';

const seasons=['winter','spring','summer','autumn'];
const rooms=JSON.parse(readFileSync(new URL('./dist/data/rooms.json',import.meta.url)));
const names=rooms.map(r=>r.id);
const pace=1.7,bulkSeconds=10,eps=1e-6;
const frameSeconds=[1/120,1/60,1/30,1/24,1/60,1/30,1/50,.093,.255,1/60,1/120];
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
const challenges=[
  ['entrance','hall'],['duel','champions'],['hall','kitchen'],
  ['kitchen','astronomy'],['seventh','requirement'],['restricted','office'],
  ['dorm','chamber'],['stone','library'],['potions','ravenclaw'],
  ['forest','centaurs',390/844],['centaurs','anglia',390/844],['lair','anglia',768/1024],
  ['anglia','unicorn',390/844],['unicorn','hut',320/568],['unicorn','centaurs',844/390],
  ['hut','clearing'],['lair','hogshead'],['gates','greenhouse'],
  ['entrance','tunnel'],['tunnel','entrance'],['village','shack'],
  ['tunnel','shack'],['shack','tunnel'],['cabinet','borgin'],['borgin','cabinet']
];
function exercise(season){
 let aspect=1;
 const plan=layout(Object.fromEntries(rooms.map(r=>[r.id,r])),()=>aspect);
 const time={hour:9,day:0,sec:0,season,weather:'clear',daylight:1};
 // Open ordinary leaves for all-pairs traversal. The separate check-follow
 // test exercises locked leaves. The Willow still needs a manual descent.
 for(const door of plan.doors)door.closed=false;
 plan.revealed=true;
 prepare(plan,time,buildZone,Mesh);
 const hatch=plan.zone('tunnel').doors.find(d=>d.subsurface);
 assert(hatch);
 const stats={pairs:0,arrivals:0,willowStops:0,bulkSteps:0,bulkMetres:0,
   frameTrips:0,frameArrivals:0,frameStops:0,frameSteps:0,frameMetres:0,doorCrossings:0};
 const visitedDoors=new Set();
 const at=id=>({...plan.spawn(id),m:plan.zone(id)});
 function trip(src,dest,frames=false){
   const p=at(src),goal=at(dest);
   const inside=['tunnel','shack'];
   const expectStop=inside.includes(dest)&&!inside.includes(src);
   let route=measure(plan,p,dest);
   const why=detail=>season+' '+src+' → '+dest+' in '+p.m.id+' '+detail;
   if(!route)throw Error(why('no route'));
   const limit=route.distance+20;
   let travelled=0,stepCount=0,stopped=false;
   if(plan.allowed(p.m,p.x,p.z)!==p.m)throw Error(why('blocked origin'));
   while(route.distance>eps){
     // follow stops at each doorway, even with large time budgets. Each
     // call to plan.move still subdivides displacements at 10 cm or less.
     const dt=frames?frameSeconds[stepCount%frameSeconds.length]:bulkSeconds;
     const step=pace*dt,old={x:p.x,y:p.y,z:p.z,m:p.m};
     const leg=follow(plan,p,route,step);
     if(!Number.isFinite(leg.moved+leg.pitch+leg.yaw+p.x+p.y+p.z)||
       leg.moved<0||leg.moved>step+eps||distance(old,p)>leg.moved+eps)
       throw Error(why('invalid movement'));
     if(plan.allowed(p.m,p.x,p.z)!==p.m||Math.abs(p.y-plan.yAt(p.m,p.z))>eps)
       throw Error(why('obstruction or elevation error'));
     if(old.m!==p.m){
       const d=route.doors[0];
       if(!d||d.closed||!old.m.doors.includes(d)||d.other(old.m)!==p.m)
         throw Error(why('invalid door crossing'));
       visitedDoors.add(d);stats.doorCrossings++;
     }
     stepCount++;travelled+=leg.moved;
     if(leg.blocked){
       if(!expectStop||leg.blocked!==hatch||p.m!==plan.zone('willow'))
         throw Error(why('unexpected stop'));
       const gap=Math.hypot(p.x-hatch.x,p.z-hatch.z);
       assert(gap>.47&&gap<=1+eps,why('unsafe clearance at Willow'));
       const retry=follow(plan,p,measure(plan,p,dest),step);
       assert(retry.blocked===hatch&&retry.moved===0,why('moved through hatch on retry'));
       stopped=true;break;
     }
     if(leg.moved<=0||travelled>limit||stepCount>100000)
       throw Error(why('stalled after '+travelled+' m'));
     route=measure(plan,p,dest);
     if(!route)throw Error(why('lost route after motion'));
   }
   assert.equal(stopped,expectStop,why('missed manual stop'));
   if(!stopped)assert(p.m===goal.m&&distance(p,goal)<eps,why('wrong destination'));
   if(frames){
     stats.frameTrips++;stats.frameSteps+=stepCount;stats.frameMetres+=travelled;
     if(stopped)stats.frameStops++;else stats.frameArrivals++;
   }else{
     stats.pairs++;stats.bulkSteps+=stepCount;stats.bulkMetres+=travelled;
     if(stopped)stats.willowStops++;else stats.arrivals++;
   }
 }
 for(const dest of names)for(const src of names)trip(src,dest);
 for(const [src,dest,ratio=1] of challenges){aspect=ratio;trip(src,dest,true)}
 assert.equal(stats.pairs,names.length**2);
 assert.equal(stats.willowStops,2*(names.length-2));
 assert.equal(stats.arrivals+stats.willowStops,stats.pairs);
 assert.equal(stats.frameTrips,challenges.length);
 assert.equal(stats.frameStops,2);
 return {...stats,distinctDoors:visitedDoors.size};
}
function run(season){
 return new Promise((resolve,reject)=>{
   const worker=new Worker(new URL(import.meta.url),{workerData:season});
   let result;
   worker.once('message',data=>{result=data});
   worker.once('error',reject);
   worker.once('exit',code=>{
     if(code!==0||!result)reject(Error(season+' worker exited with '+code));
     else resolve(result)
   })
 })
}
if(isMainThread){
 const started=performance.now();
 const walkSource=readFileSync(new URL('./dist/castle/walk.js',import.meta.url),'utf8');
 assert.equal(Number(walkSource.match(/\bpace=([\d.]+)/)?.[1]),pace,'Update test for the new default pace');
 const results=await Promise.all(seasons.map(run)),total={};
 for(const stats of results)for(const k of Object.keys(stats)){
   if(k!=='distinctDoors')total[k]=(total[k]??0)+stats[k]
 }
 total.bulkMetres=Math.round(total.bulkMetres);total.frameMetres=Math.round(total.frameMetres);
 console.log('Guided walking stress passed',JSON.stringify({
   seasons,locations:names.length,pace,bulkSeconds,frameMilliseconds:frameSeconds.map(s=>+(1000*s).toFixed(3)),
   distinctDoorsBySeason:results.map(s=>s.distinctDoors),...total,elapsedSeconds:+((performance.now()-started)/1000).toFixed(2)
 },null,2));
}else parentPort.postMessage(exercise(workerData));
