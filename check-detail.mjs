// Full geometry stays authoritative for collision and interaction.
// Optional argument: an earlier dist directory for binary near-mesh comparisons.
import {layout} from './dist/castle/plan.js'
import {facade,buildZone} from './dist/castle/structure.js'
import {Mesh,rng} from './dist/castle/mesh.js'
import {Architecture} from './dist/castle/radiance.js'
import {viewPlanes,inView,ranges,shellBounds,lakeBounds} from './dist/castle/bounds.js'
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const old=process.argv[2]?(await import(pathToFileURL(resolve(process.argv[2],'castle','structure.js')))).buildZone:null;
const plan=layout(Object.fromEntries(JSON.parse(readFileSync(new URL('./dist/data/rooms.json',import.meta.url))).map(x=>[x.id,x])));
const materials=new Map(),tex=name=>{if(!materials.has(name))materials.set(name,materials.size+1);return materials.get(name)};
const forest=new Set(['forest','deep','woods','woodedge','lair','clearing','anglia','centaurs','unicorn']);
const result={indoorMatches:0,cases:0,identical:0,forestCases:0,near:0,distant:0,boxes:0,rays:0,visible:0};
const random=rng(1427);
function contains(data,box){
 for(let j=0;j<data.length;j+=10){
   assert(data[j]>=box.x0&&data[j]<=box.x1&&data[j+1]>=box.y0&&data[j+1]<=box.y1&&data[j+2]>=box.z0&&data[j+2]<=box.z1);
 }
}
function checkRanges(data,zone){
 const index=Uint32Array.from({length:data.length/10},(_,i)=>i);
 const bounds=ranges(data,index,{head:0,cursor:index.length});
 assert.equal(bounds.at(-1).stop,index.length);
 let end=0;
 for(const box of bounds){
   result.boxes++;assert.equal(box.start,end);end=box.stop;
   contains(data.subarray(10*box.start,10*box.stop),box);
 }
 // Independent perspective test. A vertex inside the viewport may never
 // belong to a rejected draw range, even when looking almost straight up.
 for(let n=0;n<8;n++){
   const camera={x:zone.x+random()*16-8,y:1.6,z:zone.z+random()*16-8,yaw:random()*6.283,pitch:random()*2.98-1.49,far:45+random()*63,fov:.48+random()*1.4};
   const aspect=.36+random()*2.1,planes=viewPlanes(camera,aspect);
   const a=Math.cos(camera.yaw),b=Math.sin(camera.yaw),c=Math.cos(camera.pitch),d=Math.sin(camera.pitch),v=Math.tan(camera.fov/2);
   for(const box of bounds){
     const kept=inView(planes,box);
     for(let k=box.start;k<box.stop;k+=13){
       const j=index[k]*10,x=data[j]-camera.x,y=data[j+1]-camera.y,z=data[j+2]-camera.z;
       const f=x*b+z*a,depth=f*c+y*d;
       result.rays++;
       if(depth>.052&&depth<=camera.far&&Math.abs(x*a-z*b)<=depth*v*aspect&&Math.abs(y*c-f*d)<=depth*v){
         result.visible++;assert(kept,zone.id+' false rejection')
       }
     }
   }
 }
}
for(const season of ['winter','spring','summer','autumn']){
 const t={season,day:0,hour:9.2,daylight:1,sec:1,weather:'clear'};
 const shell=new Mesh(tex);facade(shell,t);contains(shell.finish(),shellBounds);
 for(const m of plan.all.filter(i=>i.type==='out')){
   const snapshot=old?.(m,plan,t,tex,new Architecture(tex,m));
   const previous=JSON.stringify([m.blocks,m.stations]);
   const near=buildZone(m,plan,t,tex,new Architecture(tex,m));
   const physical=JSON.stringify([m.blocks,m.stations]);
   result.cases++;
   if(snapshot){
     assert.equal(previous,physical);
     assert(!Buffer.compare(Buffer.from(near.buffer),Buffer.from(snapshot.buffer)),m.id+' close geometry changed');result.identical++
   }
   if(m.id==='lake')contains(near,lakeBounds);
   if(season==='winter')checkRanges(near,m);
   if(!forest.has(m.id))continue;
   const proxy={...m},far=buildZone(proxy,plan,{...t,distant:true},tex,new Architecture(tex,proxy));
   assert(far.every(Number.isFinite)&&far.length%30===0&&far.length<near.length);
   assert.equal(JSON.stringify([proxy.blocks,proxy.stations]),physical);
   assert.equal(JSON.stringify([m.blocks,m.stations]),physical);
   result.forestCases++;result.near+=near.length/30;result.distant+=far.length/30
 }
 for(const id of ['hall','girls','library','entrance']){
   const m=plan.zone(id),snapshot=old?.(m,plan,t,tex,new Architecture(tex,m));
   const near=buildZone(m,plan,t,tex,new Architecture(tex,m));
   if(snapshot){
     assert(!Buffer.compare(Buffer.from(near.buffer),Buffer.from(snapshot.buffer)),m.id+' static interior changed');
     result.indoorMatches++
   }
   if(season==='winter')checkRanges(near,m)
 }
}
console.log(JSON.stringify(result))
