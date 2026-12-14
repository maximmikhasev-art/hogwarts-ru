// Run with Node 22+ from the project root: node check-castle.mjs
// Exercises actual collision and mesh builders. No browser, network or test packages.
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';

const load = file => import(pathToFileURL(resolve('dist/castle',file+'.js')).href);
const read = file => JSON.parse(readFileSync(resolve('dist/data',file+'.json'),'utf8'));
const [{layout,H,tunnels,tunnelTarget,throughArch},{Mesh},{buildZone,moving,facade},{createResidents,timetable,schedules,residentLine},{artifacts}] =
  await Promise.all(['plan','mesh','structure','residents','magic'].map(load));
const rooms = read('rooms'), people=read('people'), routes=read('routes');
const R=Object.fromEntries(rooms.map(r=>[r.id,r])), P=layout(R);
const texIDs = new Map(), tex = key => {
  if (!texIDs.has(key)) texIDs.set(key,texIDs.size+1);
  return texIDs.get(key);
};
const hours={day:12,hour:10.25,sec:24.75,weather:'clear',season:'summer',daylight:.75};
const seasonList = ['summer','autumn','winter','spring'];
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const eps=.0001;
const roomIDs=Object.keys(R);
let steps=0, stationCount=0, traversals=0, walkChecks=0, nStatic=0, nDynamic=0, nActors=0, nRamps=0;
function validPoint(pt,what) {
  assert([pt.x,pt.y,pt.z].every(Number.isFinite),'Non-finite coordinates for '+what);
}
function validMesh(mesh,name,required=true) {
  assert.equal(mesh.length%30,0,'Truncated mesh: '+name);
  if(required)assert(mesh.length>0,'Empty mesh: '+name);
  // Finite floats alone do not catch misordered radii or lengths.
  for(let i=0;i<mesh.length;i++) if(!Number.isFinite(mesh[i]) || (i%10<3 && Math.abs(mesh[i])>700)) {
    assert.fail('Invalid mesh component in '+name+' at '+i+' ('+mesh[i]+')');
  }
  return mesh.length/30;
}
function loc(m,x=m.x,z=m.z) {return {x,y:P.yAt(m,z),z,m};}
function free(m,p) {return P.allowed(m,p.x,p.z)===m;}
function step(p,to,m=p.m) {
  // Move in short strides with the real movement function, not by teleport.
  const dx=to.x-p.x, dz=to.z-p.z, n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.358));
  for(let j=0;j<n;j++) {
    const h=p.y;
    P.move(p,dx/n,dz/n);
    steps++;
    if(!Number.isFinite(p.y) || Math.abs(h-p.y)>.21 || !free(p.m,p))return false;
    if(Math.abs(p.y-P.yAt(p.m,p.z))>eps)return false;
  }
  return p.m===m && dist(p,to)<eps;
}
function walkLegs(m,from,points) {
  const p=loc(m,from.x,from.z);
  for(const point of points)if(!step(p,point))return false;
  return true;
}
function walkRoundTrip(m,to,why) {
  const a=P.anchor(m),center=loc(m,a.x,a.z);
  const routes = [[to],[{x:to.x,z:m.z},to],[{x:m.x,z:to.z},to]];
  // Stalls and other long obstacles may need an intermediate aisle.
  for (const f of [.13,.87,.25,.75,.34,.66]) {
    const x=m.left+f*m.w,z=m.lo+f*m.d;
    routes.push([{x,z:m.z},{x,z:to.z},to],[{x:m.x,z},{x:to.x,z},to]);
  }
  if(free(m,to)) for(const path of routes) {
    if(walkLegs(m,center,path)&&walkLegs(m,to,[...path.slice(0,-1).reverse(),center])){
      walkChecks++;return true;
    }
  }
  if(why) assert.fail('Could not walk round trip in '+m.id+' to '+why+' ('+to.x+', '+to.z+')');
  return false;
}
function throat(m,door){
  const s=door.axis==='x'?Math.sign(m.x-door.x):Math.sign(m.z-door.z);
  return loc(m,door.x+(door.axis==='x'?s*.78:0),door.z+(door.axis==='z'?s*.78:0));
}
function checkDoors(){
  for(const door of P.doors) {
    const {a,b,x,z,w}=door;
    assert(w>.55 && Number.isFinite(x+z+w),'Invalid door '+a.id+' / '+b.id);
    assert(a.doors.includes(door)&&b.doors.includes(door),'Unpaired door');
    assert(Math.abs(P.yAt(a,z)-P.yAt(b,z))<eps,'Unequal door elevations '+a.id+' / '+b.id);
    for(const m of [a,b]) {
      const n=door.other(m),name=m.id+'→'+n.id;
      const side=throat(m,door),end=throat(n,door);
      walkRoundTrip(m,side,'door '+name);
      assert(step(side,end,n),'Doorway impassable: '+name);
      traversals++;
    }
  }
  for(const m of P.all.filter(m=>m.type==='ramp')){
    assert.equal(m.doors.length,2,'Stair exits: '+m.id);
    for(const direction of [1,-1]){
      const [lower,upper]=m.doors.slice().sort((a,b)=>P.yAt(m,a.z)-P.yAt(m,b.z));
      const start=direction===1?lower:upper,end=direction===1?upper:lower;
      const p=throat(start.other(m),start),startY=p.y;
      assert(step(p,throat(m,start),m),'Cannot enter '+m.id);
      assert(step(p,throat(m,end),m),'Cannot climb '+m.id);
      assert(step(p,throat(end.other(m),end),end.other(m)),'Cannot exit '+m.id);
      assert(Math.abs(p.y-startY-direction*H)<eps,'Wrong rise: '+m.id);
      nRamps++;
    }
  }
}
function checkRoutes(){
  let tests=0;
  for(const src of roomIDs)for(const dst of roomIDs){
    const route=P.itinerary(src,dst);
    let m=P.zone(src);
    assert(route,'No graph route '+src+'→'+dst);
    for(const d of route){
      assert(d.a===m||d.b===m,'Bad itinerary link for '+src+'→'+dst);
      m=d.other(m);
    }
    assert.equal(m.id,P.zone(dst).id,'Wrong itinerary endpoint '+dst);
    tests++;
  }
  for(const [a,b] of routes){
    assert(P.itinerary(a,b)&&P.itinerary(b,a),'Missing book connection '+a+' / '+b);
  }
  return tests;
}
function approach(m,s){
  for(const d of [1.19,1.48,1.73]) {
    for(const angle of [0,Math.PI/2,-Math.PI/2,Math.PI,.77,-.77]){
      const a=(s.yaw||0)+angle;
      const target=loc(m,s.x-d*Math.sin(a),s.z-d*Math.cos(a));
      if(walkRoundTrip(m,target))return true;
    }
  }
  return false;
}
function checkRooms(t){
  const used = {},stations=new Set();
  for(const m of P.all){
    const mesh=buildZone(m,P,t,tex);
    nStatic+=validMesh(mesh,m.id+'/'+t.season);
    for(const r of m.blocks){
      assert(r.every(Number.isFinite) && r[2]>0&&r[3]>0,'Malformed collision footprint '+m.id);
    }
    assert(free(m,P.anchor(m)),'Blocked meeting point '+m.id);
    for(const s of m.stations){
      validPoint(s,'station '+s.id);
      assert(!stations.has(s.id),'Duplicate station '+s.id);
      stations.add(s.id);
      assert(artifacts[s.id],'No interaction for '+s.id);
      assert(approach(m,s),'No walkable approach to '+s.id);
      used[s.id]=t.sec-1.25;
    }
    if(t.season==='summer'||m.type==='out'){
      const cam={...P.pos(m),y:P.yAt(m,m.z)+1.65,pitch:0,yaw:m.yaw};
      const b=new Mesh(tex,{},cam);
      moving(b,m,t,P,used,cam);
      nDynamic+=validMesh(b.finish(true),'active geometry '+m.id,m.stations.length>0);
    }
  }
  const bat=new Mesh(tex);
  facade(bat,t);
  nStatic+=validMesh(bat.finish(),'exterior '+t.season);
  for(const id of roomIDs){
    const m=P.zone(id);
    assert(m,'Unknown room '+id);
    const p=P.spawn(id);
    validPoint(p,'spawn '+id);
    assert(Math.abs(P.yAt(m,p.z)-p.y)<eps && free(m,p),'Invalid spawn '+id);
    walkRoundTrip(m,p,'spawn '+id);
  }
  stationCount=stations.size;
  checkDoors();
  // Walk exactly down the centre line from a freshly spawned position.
  for(const [id,[a,b]] of Object.entries(tunnels)){
    const m=P.zone(id),p={...P.spawn(id),m};
    assert(R[id].links.includes(a)&&R[id].links.includes(b));
    assert.equal(tunnelTarget(id,a),b);
    assert.equal(tunnelTarget(id,b),a);
    assert(!throughArch(p));
    assert(step(p,P.pos(m,0,6.3),m)&&throughArch(p),'Obstructed secret passage '+id)
  }
}
function checkActors(){
  const ids=Object.keys(schedules),directory=new Set(people.map(p=>p.id));
  const act=createResidents(P.path), seen=new Set();
  const sample=(room,hour)=>{
    const p=P.spawn(room);
    const camera={...p,y:p.y+1.64,pitch:0};
    const t={...hours,hour,sec:hour*60},b=new Mesh(tex,{},camera);
    const actors=act(b,t,camera);
    nActors+=validMesh(b.finish(true),'actor batch '+room+' @ '+hour,actors.length>0);
    for(const a of actors){
      validPoint(a,a.id);
      assert(schedules[a.id] && R[a.room] && a.activity,'Incomplete actor '+a.id);
      seen.add(a.id);
    }
    return actors;
  };
  assert.equal(ids.length,50,'Scheduled residents');
  assert.equal(timetable.length,30,'Class sessions');
  let transitions=0;
  for(const id of ids){
    assert(directory.has(id),'Character missing from directory: '+id);
    const events=schedules[id];
    for(const [i,[h,room,action]] of events.entries()){
      assert(Number.isFinite(h)&&h>=0&&h<24&&action&&R[room]&&(!i||h>events[i-1][0]),'Invalid schedule '+id+' '+h);
      const next=events[(i+1)%events.length][1],path=P.path(room,next);
      assert(path?.length,'No route '+id+' '+room+'→'+next);
      for(const v of path)validPoint(v,id+' '+room);
      assert(dist(path[0],P.anchor(P.zone(room)))<eps && dist(path.at(-1),P.anchor(P.zone(next)))<eps,'Wrong resident route '+id);
      assert(residentLine(id,h,room)?.trim(),'No dialogue: '+id+' '+room);
      transitions+=room!==next;
    }
  }
  for(const l of timetable) {
    assert(l.start<l.end && R[l.id] && schedules[l.teacher], 'Invalid class '+l.id);
    const actors=sample(l.id,(l.start+l.end)/2);
    assert(actors.some(a=>a.id===l.teacher&&a.lesson===l.id),'Teacher missing '+l.id+' @ '+l.start);
    assert(actors.some(a=>a.id!==l.teacher&&a.room===l.id),'Empty class '+l.id+' @ '+l.start);
  }
  for (const h of [7.8,12.25,18.76])sample('hall',h);
  for(const id of ids) if(!seen.has(id)){
    for(const [h,room,action] of schedules[id]){
      if(action==='Спит')continue;
      sample(room,h+.015);
      if(seen.has(id))break;
    }
  }
  assert.deepEqual(ids.filter(id=>!seen.has(id)),[],'Residents never seen in play');
  return {actors:ids.length,lessons:timetable.length,transitions};
}
assert.equal(rooms.length,95);
assert.equal(roomIDs.length,rooms.length);
const pairs=checkRoutes();
for(const season of seasonList)checkRooms({...hours,season,weather:season==='winter'?'snow':'clear'});
const result=checkActors();
console.log('Castle checks passed', {destinations:roomIDs.length,zones:P.all.length,routePairs:pairs,doors:P.doors.length,doorCrossings:traversals,stairTraversals:nRamps,roundTrips:walkChecks,strides:steps,seasons:seasonList.length,stations:stationCount,...result,triangles:{static:nStatic,moving:nDynamic,residents:nActors}});
