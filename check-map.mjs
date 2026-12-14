// Offline sightline tests shared with map integration tests.
import assert from 'node:assert/strict';
import {layout,tunnels,tunnelTarget,reverseArrival,throughArch,offsite} from './dist/castle/plan.js';
import {visibleZones} from './dist/castle/scene.js';
import {readFileSync} from 'node:fs';
const loadRooms=()=>Object.fromEntries(JSON.parse(readFileSync('dist/data/rooms.json')).map(r=>[r.id,r]));
const p=layout(loadRooms());
const cam=(m,x,z,yaw,pitch=0,fov=1.12)=>({x,z,y:p.yAt(m,z)+1.65,yaw,pitch,fov,far:108});
let face=0,side=0,raySteps=0,rayCones=0;
const idset=(m,c,aspect=1.75)=>new Set(visibleZones(p,m,c,aspect).map(a=>a.id));
for(const d of p.doors)for(const m of [d.a,d.b]){
 const n=d.other(m);
 const a=d.axis,b=a==='x'?'z':'x',s=Math.sign(d[a]-m[a]);
 const u=s*(a==='x'?Math.PI/2:0)+(s===-1&&a==='z'?Math.PI:0);
 for(const fraction of [-.88,0,.88])for(const delta of [0,.0005,.125,1.1,3.1]){
   const loc={[a]:d[a]-s*delta,[b]:d[b]+fraction*d.w*.5};
   if(!p.allowed(m,loc.x,loc.z))continue;
   const tilt=Math.atan2(p.yAt(m,d.z)-p.yAt(m,loc.z),delta);
   for(const aspect of [.52,1.78,2.38]){
    const c=cam(m,loc.x,loc.z,u,tilt);
    assert.ok(idset(m,c,aspect).has(n.id),'lost opening '+m.id+' -> '+n.id+' at '+JSON.stringify(c));
    ++face
   }
 }
 // With a near-vertical pitch, even a portrait screen may see the
 // opening horizontally behind it. Aim the camera 180° away and put the
 // top of the arch near the edge of the viewing cone.
 if(m.type!=='out'&&n.type!=='out'){
   const loc={[a]:d[a]-s*.60,[b]:d[b]};
   const c=cam(m,loc.x,loc.z,u+Math.PI,1.38);
   assert.ok(idset(m,c,.51).has(n.id),'pitched aperture '+m.id+' -> '+n.id);
   ++side
 }
}
// Independent direct rays through rectangular portals. The same zone
// is not necessarily the only thing in the frustum, but none of these
// true sight lines may be lost.
function rays(m,c){
 const ax=Math.sin(c.yaw)*Math.cos(c.pitch),ay=Math.sin(c.pitch),az=Math.cos(c.yaw)*Math.cos(c.pitch);
 let last=0,chain=[];
 while(m.type!=='out'){
   const tx=(((ax>0?m.right:m.left)-c.x)/ax)||Infinity;
   const tz=(((az>0?m.hi:m.lo)-c.z)/az)||Infinity;
   const near=Math.min(tx,tz);if(near<=last||near>c.far)break;
   const x=c.x+ax*near,y=c.y+ay*near,z=c.z+az*near;
   const d=m.doors.find(d=>d.axis===(tx<tz?'x':'z')&&Math.abs(d.z-z)+Math.abs(d.x-x)<.5*d.w-.03);
   if(!d||d.closed)break;
   const n=d.other(m),tall=new Set([m.type,n.type]).has('hall')&&new Set([m.type,n.type]).has('foyer');
   const height=tall?8.3:d.w>6?5.85:d.w>4?5.3:4.25;
   if(y<p.yAt(m,z)+.05||y>p.yAt(m,z)+height-.05)break;
   chain.push(n);m=n;last=near
 }
 return chain
}
for(const m of p.all){
 if(m.type==='out')continue;
 for(let i=0;i<72;i++)for(let j=-4;j<=4;j++){
  let c=cam(m,m.x,m.z,Math.PI*(i+.07)/36,.152*j,.73);
  const chain=rays(m,c); if(!chain.length)continue;
  let visible=idset(m,c,.61);
  ++rayCones;
  for(const n of chain){
   assert.ok(visible.has(n.id),'lost along ray '+m.id+' '+n.id+' '+JSON.stringify(c));++raySteps;
  }
 }
}
for(const m of p.all.filter(m=>m.type==='ramp')){
 const low=m.doors.find(d=>d.other(m).f===m.f),high=m.doors.find(d=>d!==low);
 const s=Math.sign(high.z-low.z);
 for(const sign of [1,-1]){
   const prev=(sign===1?low:high).other(m),next=(sign===1?high:low).other(m);
   const z=(sign===1?low:high).z-s*sign*.66;
   const c=cam(prev,m.x,z,s*sign>0?0:Math.PI,Math.atan2(sign*7.2,14));
   assert.ok(idset(prev,c,.53).has(next.id),'missing landing: '+m.id+' from '+prev.id);
 }
}
const from=p.zone('grounds'),c=cam(from,0,-1,0,.28);
assert.ok(idset(from,c).has('level2'),'upper landing should be visible from the gate');
const stacks=p.zone('library');
assert(stacks.doors.some(d=>d.other(stacks).id==='restricted'));
assert(idset(stacks,cam(stacks,stacks.x,stacks.z,stacks.yaw)).has('restricted'));
const library=p.zone('restricted');
for(const view of [0,.2,1.1,-.8]){
 const g=idset(library,cam(library,library.x,library.z,library.yaw,view));
 assert.deepEqual([...g],['restricted'],'back wall of the Restricted Section must conceal adjacent zones');
}
const closed=library.doors[0],orig=closed.closed;
closed.closed=true;
assert.deepEqual([...idset(library,cam(library,library.x,library.z,library.yaw+Math.PI))],['restricted']);
closed.closed=orig;
// No ray can pass out of one room and immediately back through another
// opening on the same gallery wall.
for(const m of p.all.filter(x=>x.type==='gallery'))for(const d of m.doors){
 const n=d.other(m);if(n.type!=='room'||n.doors.length>1)continue;
 const c=cam(n,d.x,n.z,Math.atan2(0,d.z-n.z),0,1.23);
 const ids=idset(n,c,2.18);
 for(const s of m.doors){
  if(s===d||s.axis!==d.axis||s[s.axis]!==d[d.axis])continue;
  assert.ok(!ids.has(s.other(m).id),'same-wall leak '+n.id+' -> '+s.other(m).id);
 }
}
console.log({face,side,rayCones,raySteps})


import {tendrils,root} from './dist/castle/willow.js';
import {Mesh} from './dist/castle/mesh.js';
import {buildZone} from './dist/castle/structure.js';
import {measure,prepare} from './dist/castle/measured.js';
import {createTracker} from './dist/castle/residents.js';
import {bookVisible,layers,fullLayers,storey,projection,drawFloor,drawRoute,inkDots} from './dist/castle/parchment.js';
const track=createTracker(p),t={hour:9.25,season:'winter',weather:'clear',sec:1,day:0,daylight:1};
const R=loadRooms(),cell=id=>p.zone(id),at=id=>({...p.spawn(id),m:cell(id)});
const eq=(u,v)=>assert.ok(Math.abs(u-v)<1e-6,u+' vs '+v);
const first=at('entrance');
const hidden=['inner','portrait','requirement','hidden','cabinet'];
for(const id of hidden)assert(!bookVisible(cell(id)));
assert(bookVisible(cell('seventh')));
assert.equal(Object.keys(R).filter(k=>bookVisible(cell(k))).length,84);
const clearings={centaurs:['forest','anglia'],anglia:['lair','centaurs','unicorn'],unicorn:['deep','anglia']};
for(const [id,adjacent] of Object.entries(clearings)){
 const m=cell(id);
 assert.equal(storey(m),10);
 assert(bookVisible(m));
 assert.equal(m.w*m.d,1024);
 assert.deepEqual(m.doors.map(d=>d.other(m).id).sort(),adjacent.sort());
 assert.deepEqual([...R[id].links].sort(),adjacent.filter(next=>R[next]));
 assert.equal(R[id].art,id);
}
assert.equal(cell('fatlady').f,8);
assert.equal(cell('divination').f,9);
assert.equal(cell('shortcut').f,4);
// Every destination must load a complete, valid WebP container in 2D.
for(const {id,art} of Object.values(R)){
 const illustration=readFileSync('dist/art/'+art+'.webp');
 assert.equal(illustration.toString('ascii',0,4),'RIFF',id);
 assert.equal(illustration.toString('ascii',8,12),'WEBP',id);
 assert.equal(illustration.readUInt32LE(4)+8,illustration.length,id);
}
// Check the actual volume of every room, including the headroom over
// stairs and the double-height entrance and dining halls. The burrow
// lies under the meadow. Its far threshold and the paired cupboards
// connect separate interiors using local coordinates on each side.
assert.deepEqual(p.all.filter(a=>a.remote).map(a=>a.id).sort(),['borgin','shack']);
const top=m=>m.f+Number(['ramp','foyer','hall'].includes(m.type));
for(const a of p.all)for(const b of p.all){
 if(a.id>=b.id||a.remote!==b.remote||a.type==='burrow'||b.type==='burrow'||top(a)<b.f||top(b)<a.f)continue;
 const depth=Math.min(a.hi,b.hi)-Math.max(a.lo,b.lo);
 const width=Math.min(a.right,b.right)-Math.max(a.left,b.left);
 assert.ok(depth<=1e-6||width<=1e-6,'Shared volume '+a.id+' / '+b.id)
}
assert.equal(cell('entrance').ageLine,3);
assert.equal(cell('hall').w,48);assert.equal(cell('hall').d,24);
assert.equal(cell('bathroom').f,3);assert.equal(cell('umbridge').f,4);
assert.equal(p.all.filter(m=>m.type==='ramp'&&!m.underground).length,28);
assert.equal(p.all.filter(m=>m.type==='ramp'&&m.underground).length,8);
for(const d of p.doors)if(!d.subsurface)eq(p.yAt(d.a,d.z),p.yAt(d.b,d.z));
function sequence(src,dst){
 let m=cell(src),ids=[m.id];
 for(const d of p.itinerary(src,dst)){m=d.other(m);ids.push(m.id)}
 return ids;
}
for(const line of [
 'entrance level1 east0 eastCellar pantryWalk pear kitchen',
 'entrance level1 rise0 level0 dungeon slydoor slytherin',
 'gryffindor westDorm dorm','gryffindor westGirls girls',
 'seventh inner hidden cabinet borgin','willow tunnel shack',
 'gargoyle headStair office','shortcut tapestryTop secretLanding tapestryFoot shortFoot',
 'trapdoor vault0 vaultTurn2 vault1 vaultTurn1 vault2 vaultTurn0 vault3 snares keys chess troll riddle stone',
 'bathroom drain0 drainTurn2 drain1 drainTurn1 drain2 drainTurn0 drain3 pipe chamber'
]){
 const ids=line.split(' ');
 assert.deepEqual(sequence(ids[0],ids.at(-1)),ids);
}
assert.deepEqual(sequence('entrance','restricted').slice(-2),['library','restricted']);
assert.equal(p.doors.filter(d=>d.portal).length,2);
for(const [from,to] of [['tunnel','shack'],['cabinet','borgin']]){
 const m=cell(to),gate=m.doors[0];
 assert.equal(m.remote,offsite[to]);
 assert(!bookVisible(m)&&!layers.includes(storey(m))&&fullLayers.includes(storey(m)));
 assert(m.doors.length===1&&gate.portal&&gate.other(m).id===from,'Invalid remote entrance '+to);
 assert.deepEqual(sequence('village',to).slice(-2),[from,to]);
}
assert(!tunnelTarget('tunnel','willow')&&!throughArch({...p.pos(cell('tunnel'),0,6.4),m:cell('tunnel')}));
assert.equal(tunnelTarget('portrait','inner'),'hogshead');
assert.equal(tunnelTarget('portrait','hogshead'),'requirement');
for(const id of ['tomb','willow','lane3','village']){
 const m=cell(id);
 for(let i=0;i<12;i++){
   const zones=idset(m,cam(m,m.x,m.z,i*Math.PI/6,-.16),2.38);
   assert(!zones.has('shack')&&!zones.has('borgin'),'Remote room visible outdoors from '+id);
 }
}
const leaves=p.doors.filter(x=>x.finish);assert.equal(leaves.length,12);
for(const d of leaves){
 const a=d.owner,b=d.other(a),c=cam(a,a.x,a.z,Math.atan2(d.x-a.x,d.z-a.z));
 d.closed=true;assert(!idset(a,c).has(b.id),'View past closed '+a.id);
 d.closed=false;assert(idset(a,c).has(b.id),'View blocked after opening '+a.id);
 delete d.closed;
}
console.log('Checked volumes, door heights, stair and passage order, and 12 movable thresholds');
let frames=0,samples=0,lateralChecks=0;
for(const season of ['winter','spring','summer','autumn']){
  prepare(p,{...t,season},buildZone,Mesh);
  // The phone camera backs up on approach. Test the whole interval for
  // split views, phones and tablets, including changes in seasonal scenery.
  for(const id of Object.keys(clearings))for(let i=30;i<=100;i++){
    const aspect=i/100,camera=p.spawn(id,aspect),m=cell(id);
    assert.equal(p.allowed(m,camera.x,camera.z),m,'Blocked arrival '+id+' '+season+' '+aspect);
    assert.equal(p.allowed(m,camera.x+.5*Math.sin(camera.yaw),camera.z+.5*Math.cos(camera.yaw)),m,'First step '+id+' '+season+' '+aspect);
  }
  // Sample both sides across the whole width, including outdoor tile
  // boundaries. A blocked step is safe. Stepping inside a collider is not.
  for(const d of p.doors)for(const m of [d.a,d.b]){
    const n=d.other(m),axis=d.axis,lateral=axis==='x'?'z':'x',sign=Math.sign(n[axis]-d[axis]);
    const advance=(q,r)=>p.move(q,axis==='x'?sign*r:0,axis==='z'?sign*r:0);
    for(let v=-d.w/2+.246;v<d.w/2-.24;v+=.091){
      const q={m,[axis]:d[axis]-sign*.4,[lateral]:d[lateral]+v};
      if(p.allowed(m,q.x,q.z)!==m)continue;
      advance(q,.52);
      assert(p.allowed(q.m,q.x,q.z)===q.m,'Trapped crossing '+m.id+' / '+n.id);
      advance(q,-.52);
      assert(q.m===m&&p.allowed(m,q.x,q.z)===m,'Cannot reverse from '+n.id+' to '+m.id);
      lateralChecks++;
    }
  }
  const willow=cell('willow'),burrow=cell('tunnel'),hatch=burrow.doors[0];
  assert(burrow.type==='burrow'&&burrow.doors.length===2&&hatch.other(burrow)===willow&&hatch.subsurface);
  const traveller={...at('willow'),x:hatch.x,z:hatch.z+1};
  p.move(traveller,0,-7.5);
  assert(traveller.m===burrow&&traveller.y< -3);
  p.move(traveller,0,7.5);
  assert(traveller.m===willow&&Math.abs(traveller.y)<.001);
  // The Hogsmeade arch is the arrival plane on return. Route back through
  // the actual castle doorway, never into the backdrop behind the visitor.
  for(const [id,[castle,village]] of Object.entries(tunnels)){
    assert.equal(reverseArrival(p,id,castle),undefined);
    const m=cell(id),q={...reverseArrival(p,id,village),m};
    assert(!throughArch(q)&&p.allowed(m,q.x,q.z)===m);
    const path=measure(p,q,castle),firstDoor=path.doors[0];
    assert.equal(firstDoor.other(m).id,id==='portrait'?'inner':'third');
    assert((firstDoor.z-q.z)*Math.cos(q.yaw)>0);
    assert(path.points.filter(w=>w.id===id).every(w=>w.z<=q.z&&!throughArch({...w,m})));
    p.move(q,0,-12.82);
    assert.equal(q.m,firstDoor.other(m));
    const back={...reverseArrival(p,id,village),m};
    p.move(back,0,1.15);
    assert(throughArch(back));
  }
  // Both destination thresholds are traversable on foot in either direction.
  for(const [from,to] of [['tunnel','shack'],['cabinet','borgin']]){
    const m=cell(to),d=m.doors[0],s=Math.sign(m.z-d.z);
    const q={m:cell(from),x:d.x,z:d.z-s,y:p.yAt(cell(from),d.z-s)};
    p.move(q,0,2*s);
    assert(q.m===m);eq(q.z,d.z+s);eq(q.y,m.y);
    p.move(q,0,-2*s);
    assert(q.m===cell(from));eq(q.z,d.z-s);eq(q.y,p.yAt(q.m,q.z));
  }
  const tex=new Set(),emit=key=>{tex.add(key);return 1};
  buildZone(willow,p,{...t,season},emit);
  buildZone(burrow,p,{...t,season},emit);
  assert(tex.has('bark')&&tex.has('soil')&&![...tex].some(k=>k.startsWith('sign:')||k==='stone'));
  const bough=(sec,willowStill)=>{
    const b=new Mesh(emit);
    tendrils(b,{...t,sec,season,willowStill},{x:root.x,z:root.z+4});
    return b.finish(true)
  };
  assert.deepEqual(bough(6,3),bough(11,3));
  assert.notDeepEqual(bough(6),bough(11));
  const hall=cell('hall'),kitchen=cell('kitchen');
  for(const k of ['x','z','w','d','yaw'])eq(hall[k],kitchen[k]);
  assert(kitchen.f===hall.f-1);
  for(const [x,z] of hall.blocks.slice(0,8)){
    assert(kitchen.blocks.some(([a,b,w])=>Math.hypot(a-x,b-z)<1e-6&&w>4.5));
  }
  const hut=cell('hut'),edge=cell('woodedge');
  const back=hut.doors.find(d=>d.other(hut)===edge);
  eq(Math.min(...edge.blocks.map(a=>a[1]))-back.z,10*.3048);
  const path={...p.pos(hut),m:hut};p.move(path,0,10.048);
  assert.equal(path.m.id,edge.id);eq(path.z,edge.treeLine);
  const maze=cell('maze'),mouth=maze.doors.find(d=>d.other(maze).id==='pitch');
  const [stop,,sw]=maze.blocks[0],[start,,ew]=maze.blocks[2],fork=(stop+sw+start-ew)*.5;
  eq(mouth.x-fork,20);
  for(const sign of [-1,1]){
    const q={x:mouth.x,z:mouth.z,m:maze,y:0};p.move(q,-20,0);eq(q.x,fork);
    p.move(q,0,sign*8);eq(q.z,mouth.z+sign*8)
  }
}
const lesson=track({...t,hour:17.3});
assert(lesson.some(a=>a.m.id==='requirement'));
assert(!lesson.filter(a=>bookVisible(a.m)).some(a=>hidden.includes(a.m.id)));
for(let i=0;i<24*12;i++){
 const people=track({...t,hour:i/12,sec:i*10});assert.equal(people.length,50);
 for(const a of people){
   assert(a.m&&a.name&&Number.isFinite(a.x+a.y+a.z));assert(a.x>=a.m.left-.0001&&a.x<=a.m.right+.0001&&a.z>=a.m.lo-.0001&&a.z<=a.m.hi+.0001);
   samples++
 }
}
for(const [w,h] of [[300,126],[640,107],[330,225],[850,520],[1450,900]])for(const full of [false,true]){
 const seen=new Set();
 for(const f of full?fullLayers:layers){
  const sheet=projection(p,f,full,w,h,{k:1,dx:0,dy:0});
  assert(sheet.cells.length&&Number.isFinite(sheet.s),'Empty sheet '+f);
  if(f>10)assert(full&&sheet.cells.length===1&&sheet.cells[0].remote);
  sheet.cells.forEach(m=>seen.add(m.id));
  const markup=drawFloor(p,sheet,'library',R)+inkDots(sheet,lesson,first,'harry')+drawRoute(p,sheet,measure(p,first,'astronomy'));
  if(f===10)for(const id of Object.keys(clearings)){
    const m=cell(id);
    assert(markup.includes('data-m="room:'+id+'"'),'Map target missing '+id);
    assert(sheet.X(m.left)>=0&&sheet.X(m.right)<=w&&sheet.Y(m.hi)>=0&&sheet.Y(m.lo)<=h,'Map clipping '+id+' at '+w+'×'+h);
  }
  assert(!/NaN|undefined|Infinity/.test(markup),'Invalid map '+f);
  if(!full)for(const id of hidden)assert(!markup.includes('room:'+id+'"'));frames++
 }
 assert(p.all.every(m=>seen.has(m.id)===(full||bookVisible(m))));
}
console.log('Map checks passed',{frames,samples,lateralChecks,measuredLandmarks:4});
await import('./check-measures.mjs')

