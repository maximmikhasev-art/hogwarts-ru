import {lens,viewPlanes,inView,lakeBounds,shellBounds} from './bounds.js?v=e99055d1f7e2';
import {Architecture,illuminate} from './radiance.js?v=e99055d1f7e2';
import {mouth} from './willow.js?v=e99055d1f7e2';
import {shadows,sunlight} from './lighting.js?v=e99055d1f7e2';
import {baked,prepareSeason,frontReveal} from './modelbank.js?v=e99055d1f7e2';
import {Mesh,clamp} from './mesh.js?v=e99055d1f7e2';
import {makeRenderer} from './render.js?v=e99055d1f7e2';
import {buildZone,facade,moving} from './structure.js?v=e99055d1f7e2';
import {createResidents} from './residents.js?v=e99055d1f7e2';
import {palette} from './texture.js?v=e99055d1f7e2';
import {skyFor,skyMotion} from './atmosphere.js?v=e99055d1f7e2';
const {abs,hypot,sin,cos,atan2}=Math;
export const angle=a=>atan2(sin(a),cos(a));
export const daylight=t=>{
 const duration={winter:8.2,summer:16.6,autumn:11,spring:13.3}[t.season];
 const v=clamp((duration/2-abs(t.hour-12)+1.1)/2.2);
 return v*v*(3-2*v)
};

const sideOf=(p,a)=>p[0]*a[0]+p[1]*a[1]+p[2]*a[2]+p[3];
// Clip the next opening against all the preceding ones. Clipping polygons,
// rather than testing just their corners, preserves thin and off-axis views.
function intersects(poly,planes){
 for(const p of planes){
  const q=[];
  let a=poly.at(-1),A=sideOf(p,a);
  for(const b of poly){
   const B=sideOf(p,b);
   if((A<0)!==(B<0)){
    const k=A/(A-B);
    q.push([a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k])
   }
   if(B>=0)q.push(b);
   a=b;A=B
  }
  if(!q.length)return false;
  poly=q
 }
 return true
}
function opening(plan,c,m,d,planes){
 const a=d.axis,b=a==='x'?'z':'x',sign=Math.sign(d[a]-m[a]);
 const dist=(d[a]-c[a])*sign;
 // Reject the back of the wall. In particular, a ray cannot leave one
 // classroom and enter a different classroom along the SAME gallery wall.
 if(dist< -1e-6 || d.closed)return null;
 const n=d.other(m),tall=(m.type==='hall'&&n.type==='foyer')||(n.type==='hall'&&m.type==='foyer');
 const height=tall?8.3:d.w>6?5.85:d.w>4?5.3:4.25;
 const low=plan.yAt(m,d.z)-c.y-.035,high=low+height+.07;
 const u=d[b]-c[b],L=u-d.w/2-.035,R=u+d.w/2+.035;
 // On the plane of the arch itself its projection is degenerate.
 if(dist<.001)return L<=0&&R>=0&&low<=0&&high>=0?planes:null;
 function pt(x,y,z){return a==='x'?[z,y,x]:[x,y,z]}
 const f=dist*sign;
 if(!intersects([pt(L,low,f),pt(R,low,f),pt(R,high,f),pt(L,high,f)],planes))return null;
 // Four new planes through the eye and each edge of the opening.
 return [...planes,[...pt(dist,0,-L*sign),0],[...pt(-dist,0,R*sign),0],
                    [...pt(0,dist,-low*sign),0],[...pt(0,-dist,high*sign),0]]
}
function exteriorInView(c,m,planes){
 // Trees and shopfronts extend beyond their grid cell. Bounds also include
 // the roof peaks, Quidditch towers and depressed banks of the lake.
 const house=m.type==='house',h=house?10:15;
 const dx=m.x-c.x,dy=m.y+h-2-c.y,dz=m.z-c.z;
 const rx=m.w*.5+(house?2.5:3.5),rz=m.d*.5+(house?2.5:3.5);
 return planes.every(([a,b,d,k])=>a*dx+b*dy+d*dz+k+abs(a)*rx+abs(b)*h+abs(d)*rz>=0)
}
export function visibleZones(plan,start,c,aspect){
 if(start.id==='graveyard')return [start];
 if(c.y==null||c.pitch==null||c.far==null)c={y:plan.yAt(start,c.z)+1.65,pitch:0,far:108,...c};
 const seen=new Set([start]);
 // The far end of the shortened burrow uses its own interior frame.
 // Do not draw the surface terrain through the Shack, or vice versa.
 const below=start.type==='burrow'||start.id==='shack'?plan.zone('shack'):null;
 function openAir(planes){
  // Outside there are no walls between terrain tiles. Keep the outdoor
  // view clipped to the arch when the viewer is looking out from indoors.
  for(const m of plan.all){
   if(m.type!=='out'&&m.type!=='house')continue;
   if(below&&m.left<below.right&&m.right>below.left&&m.lo<below.hi&&m.hi>below.lo)continue;
   if(!exteriorInView(c,m,planes))continue;
   seen.add(m);
   if(m.type!=='out')continue;
   for(const d of m.doors){
    const n=d.other(m);
    if(n.type==='out'||n.type==='house'||seen.has(n))continue;
    const view=opening(plan,c,m,d,planes);
    if(view)visit(n,view)
   }
  }
 }
 function visit(m,planes){
  seen.add(m);
  if(m.type==='out'){openAir(planes);return}
  for(const d of m.doors){
   const n=d.other(m);if(seen.has(n)||n.id==='shack'&&!below)continue;
   const view=opening(plan,c,m,d,planes);
   if(view)visit(n,view)
  }
 }
 visit(start,lens(c,aspect));
 return [...seen]
}


// The route is a polyline. Its first point is the walker, and each point's
// id denotes the cell of the next segment. A threshold belongs to both
// spaces; preview a few steps beyond it only through a clear opening.
function trace(b,plan,p,t,route,cam){
 if(!route?.length)return;
 const old=typeof route[0].other==='function',limit=old?1:route.length;
 let a=p,m=p.m,walked=0,gate=null,finish=null;
 let next=1.02+(t.sec*1.42)%1.05;
 for(let i=old?0:1;i<limit&&walked<23;i++){
  const q=route[i],n=old?q.other(m):plan.zone(q.id);
  const dx=q.x-a.x,dz=q.z-a.z,dy=plan.yAt(m,q.z)-plan.yAt(m,a.z);
  const length=hypot(dx,dy,dz);
  let door;
  if(n!==m){
   if(gate)break;
   door=m.doors.find(d=>d.other(m)===n&&abs(q[d.axis]-d[d.axis])<.045&&
     abs(d.axis==='x'?q.z-d.z:q.x-d.x)<d.w*.5+.01);
   if(!door||door.closed)break
  }
  const reach=Math.min(walked+length,gate?gate.distance+5.2:23);
  for(;next<=reach&&length>1e-6;next+=1.05){
   const f=(next-walked)/length,x=a.x+f*dx,z=a.z+f*dz;
   if(gate){
    const d=gate.d,u=d.axis==='x'?x:z,v=d.axis==='x'?z:x,along=d.axis==='x'?'z':'x';
    const fraction=(d[d.axis]-p[d.axis])/(u-p[d.axis]||1e-8);
    if(abs(p[along]+(v-p[along])*fraction-d[along])>d.w*.5-.19)continue
   }
   const power=clamp((23.5-next)/4)*(gate?clamp((gate.distance+5.4-next)*.48):1);
   const wave=sin(next*1.2-t.sec*2.7),h=plan.yAt(m,z)+(m.type==='ramp'?.48:.29)+.045*wave;
   b.glow(x,h,z,.225+.027*wave,0xffb335,.86*power);
   b.glow(x,h,z,.087,0xffef8d,1.1*power)
  }
  walked+=length;
  if(door){
   if(!cam.rooms.has(n.id))break;
   gate={distance:walked,d:door};finish=q;
   m=n
  }else if(!gate&&i===limit-1)finish=q;
  a=q
 }
 if(finish){
  const distance=hypot(finish.x-p.x,finish.z-p.z);
  const power=clamp((distance-.32)/1.3)*clamp((24-distance)/4);
  if(!power)return;
  const h=plan.yAt(p.m,finish.z)+.95+.13*sin(t.sec*2);
  b.glow(finish.x,h,finish.z,.46,0xffbc39,.9*power);
  b.glow(finish.x,h,finish.z,.17,0xffed98,power)
 }
}

// Reuse a growable staging buffer for the sky and trail. These meshes are
// regenerated every frame. Keep doubles up to the same boundary as Mesh.finish
// so the roof clipping tests and final coordinates are unchanged.
class AirBuffer {
 constructor(){this.data=new Float64Array(2048);this.length=0}
 push(x,y,z,u,v,r,g,b,id,e){
   const i=this.length;
   let d=this.data;
   if(i+10>d.length){const old=d;d=this.data=new Float64Array(old.length*2);d.set(old)}
   d[i]=x;d[i+1]=y;d[i+2]=z;d[i+3]=u;d[i+4]=v;
   d[i+5]=r;d[i+6]=g;d[i+7]=b;d[i+8]=id;d[i+9]=e;
   this.length=i+10
 }
 finish(){
   const a=new Float32Array(this.data.subarray(0,this.length));
   a.dynamic=a.ambient=true;this.length=0;return a
 }
}

// Draw the outside sky and precipitation through an open gate. Filter only
// the nearby weather particles that would otherwise float inside the room.
function weather(b,t,cam,visible,out){
 if(!out)skyMotion(b,t,cam,false);
 if(!out&&!visible.some(m=>m.type==='out'))return;
 const start=b.raw.length;
 skyMotion(b,t,cam,true);
 const roofs=visible.filter(m=>m.id!=='astronomy'&&m.type!=='out'&&m.type!=='burrow'&&cam.x>m.left-12&&cam.x<m.right+12&&cam.z>m.lo-12&&cam.z<m.hi+12);
 if(!roofs.length)return;
 const u=b.raw.data||b.raw,end=b.raw.length;
 let dst=start;
 for(let i=start;i<end;i+=30){
  const x=u[i],y=u[i+1],z=u[i+2];
  if(y<cam.y+8&&y>cam.y-8&&roofs.some(m=>x>m.left&&x<m.right&&z>m.lo&&z<m.hi))continue;
  if(i!==dst)for(let j=0;j<30;j++)u[dst+j]=u[i+j];
  dst+=30
 }
 b.raw.length=dst
}
function exposure(m,c){
 if(m.type==='out'||m.id==='astronomy')return 1;
 for(const d of m.doors){
  if(d.other(m).type!=='out'||d.closed)continue;
  const a=d.axis,b=a==='x'?'z':'x';
  const k=clamp(1-hypot(c[a]-d[a],Math.max(0,abs(c[b]-d[b])-d.w*.5))/8);
  return k*k*(3-2*k)
 }
 return 0
}


// The outside elevations include solid tower cores. Cut away the parts
// inside the entrance and beyond its side arches; otherwise they cap the
// view into the Great Hall right up until the visitor crosses the gate.
// Do this only once per seasonal build, interpolating UVs along cut edges.
export function cutFacade(shell,plan){
 const foyer=plan.zone('entrance');
 if(!foyer)return shell;
 const cuts=[[foyer.left-.02,foyer.right+.02,foyer.lo+.06,foyer.y+13.94]];
 for(const d of foyer.doors){
  if(d.axis!=='x')continue;
  const n=d.other(foyer);
  cuts.push([n.left-.02,n.right+.02,n.lo+.06,n.y+(n.type==='hall'?13.94:6.52)])
 }
 for(const [l,r,near,top] of cuts){
  const runs=[],planes=[[0,1,l],[0,-1,r],[2,1,near],[1,-1,top]];
  let start=0;
  for(let i=0;i<shell.length;i+=30){
   if(Math.max(shell[i],shell[i+10],shell[i+20])<l||Math.min(shell[i],shell[i+10],shell[i+20])>r||
      Math.max(shell[i+2],shell[i+12],shell[i+22])<near||Math.min(shell[i+1],shell[i+11],shell[i+21])>top)continue;
   if(i>start)runs.push(shell.subarray(start,i));
   start=i+30;
   if(Math.min(shell[i],shell[i+10],shell[i+20])>=l&&Math.max(shell[i],shell[i+10],shell[i+20])<=r&&
      Math.min(shell[i+2],shell[i+12],shell[i+22])>=near&&Math.max(shell[i+1],shell[i+11],shell[i+21])<=top)continue;
   let poly=[0,10,20].map(j=>shell.subarray(i+j,i+j+10));
   for(const [a,s,k] of planes){
    const inside=[],outside=[];
    let A=poly.at(-1),u=(A[a]-k)*s;
    for(const B of poly){
     const v=(B[a]-k)*s;
     if((u<0)!==(v<0)){
      const q=u/(u-v),cross=A.map((x,j)=>x+(B[j]-x)*q);
      outside.push(cross);inside.push(cross)
     }
     (v<0?outside:inside).push(B);A=B;u=v
    }
    for(let j=2;j<outside.length;j++)runs.push(outside[0],outside[j-1],outside[j]);
    if(inside.length<3)break;
    poly=inside
   }
  }
  runs.push(shell.subarray(start));
  shell=new Float32Array(runs.reduce((n,b)=>n+b.length,0));
  let offset=0;
  for(const run of runs){shell.set(run,offset);offset+=run.length}
 }
 return shell
}


export function createScene(canvas,plan,R){
 const engine=makeRenderer(canvas),pal=palette(engine,R),cache=new Map(),residents=createResidents(plan.path);
 let surface,reveal,lastSeason;
 const prefs=document.documentElement?.dataset||{},stats=prefs.tvMeter==='1';
 const eased=prefs.tvPacked==='1'&&prefs.tvProfile!=='detail'&&engine.backend==='webgl2';
 const smooth=prefs.tvProfile==='smooth';
 const scratch=eased?new AirBuffer():null;
 let label,latest=null,intervals=[],started=0;
 function recordFrame(){
   const now=performance.now();
   if(!label){
     label=document.createElement('output');
     label.style.cssText='pointer-events:none;position:fixed;top:18%;right:2%;z-index:10;font:600 clamp(15px,1.15vw,44px) system-ui;text-align:right;line-height:1.5;color:#fff5ce;background:#0c1626e8;border:1px solid #d5c59b70;padding:.45em .8em;border-radius:.55em;white-space:pre';
     label.textContent='Замер частоты кадров…';
     canvas.parentNode.append(label)
   }
   // Wall time between completed render submissions, including slow frames.
   // An explicit pause resets this window, to exclude time spent in menus.
   if(latest===null){latest=started=now;return}
   intervals.push(now-latest);latest=now;
   if(now-started<1800)return;
   const rate=(intervals.length*1000/(now-started)).toFixed(1);
   const tail=intervals.sort((a,b)=>a-b)[Math.ceil(intervals.length*.95)-1];
   const s=engine.stats,width=s?.width||canvas.width,height=s?.height||canvas.height;
   const backend=engine.backend==='webgl2'?'WebGL 2':'CPU';
   const calls=Number.isFinite(s?.tris)&&Number.isFinite(s?.draws)?
    '\n'+Math.round(s.tris/100)/10+' тыс. треуг.   ·   '+s.draws+' отрисовок'+(s.tier?'   ·   '+s.tier:''):'';
   label.textContent=rate+' кадр/с   ·   '+width+' × '+height+'   ·   '+backend+'\n95% кадров ≤ '+
    Math.ceil(tail)+' мс   ·   макс. '+Math.ceil(intervals.at(-1))+' мс'+calls;
   started=now;intervals=[]
 }
 // Keep distant woodland meshes separate from the physical plan. Only a
 // full build may populate collision boxes, stations, windows and lights.
 const woodland=new Set(['forest','lair','deep','clearing','woods','woodedge','anglia','centaurs','unicorn']);
 const distant=new Map(),farMode=new Set();
 function remote(m,cam){
  if(!woodland.has(m.id))return false;
  const dx=Math.max(0,m.left-cam.x,cam.x-m.right),dz=Math.max(0,m.lo-cam.z,cam.z-m.hi);
  const zoom=Math.max(1,.7/Math.tan(cam.fov*.5));
  const threshold=(farMode.has(m)?36:42)*zoom;
  if(dx*dx+dz*dz<threshold*threshold){farMode.delete(m);return false}
  farMode.add(m);return true
 }
 function distantZone(m,t){
  let entry=distant.get(m);
  if(!entry){
    const proxy={...m};
    const ready=baked(t.season,'far-'+m.id,pal.tex,engine.indexed===true);
    if(ready)entry=ready.mesh;else {
    entry=buildZone(proxy,plan,{...t,distant:true},pal.tex,new Architecture(pal.tex,proxy));
    illuminate(entry,proxy);
    }
    distant.set(m,entry)
  }
  return entry
 }
 // Pool shadow texture slots with exactly the same lifetime as their zones.
 const available=[];let slot=0;
 function recycle(entry){
   if(entry.shadowID)available.push(entry.shadowID)
 }
 function zone(m,t){
  if(t.season!==lastSeason){
    prepareSeason(t.season);
    for(const entry of cache.values())recycle(entry);
    cache.clear();distant.clear();farMode.clear();surface=reveal=null;lastSeason=t.season
  }
  let entry=cache.get(m);
  if(!entry){
    const pre=baked(t.season,m.id,pal.tex,engine.indexed===true);
    if(pre)Object.assign(m,pre.fields);
    const mesh=pre?.mesh||buildZone(m,plan,t,pal.tex,new Architecture(pal.tex,m));
    entry={mesh};
    const putShadow=image=>{
      entry.shadowID=available.pop()||pal.tex('cast:'+slot++);
      engine.texture(entry.shadowID,image);
      const q=new Mesh(()=>entry.shadowID),y=m.y+(m.type==='out'?.051:.044);
      q.quad([m.left,y,m.lo],[m.right,y,m.lo],[m.right,y,m.hi],[m.left,y,m.hi],0xffffff,'cast',4);
      entry.cast=q.finish()
    };
    if(!pre)illuminate(mesh,m,putShadow);else if(pre.image)putShadow(pre.image)
  }
  cache.delete(m);cache.set(m,entry);return entry.mesh
 }
 // Retain only the last poses in the visible cells. A cached pose contains
 // world-space vertices, never a screen image, so the camera still moves and
 // reprojects every frame. Menus, time jumps and interactions bypass the cache.
 let poses=new Map(),crowd=null,lastView=null;
 function resetMotion(){
   poses.clear();crowd=lastView=null;
 }
 function motion(batches,cam,t,visible,used){
   const prev=lastView,heavy=!!engine.pressure?.();
   const walking=prev&&(cam.x!==prev.x||cam.z!==prev.z||cam.y!==prev.y||
     cam.pitch!==prev.pitch||cam.yaw!==prev.yaw);
   const event=!!t.secret||t.sec-(t.willowStill??-10)<1.6||t.sec-(t.bow??-10)<4.5;
   const period=walking?((heavy||smooth) ? .101 : .081):((heavy||smooth) ? .078 : .054);
   const snapshot=lastView={x:cam.x,y:cam.y,z:cam.z,yaw:cam.yaw,pitch:cam.pitch,aspect:cam.aspect,
     fov:cam.fov,zone:cam.zone,sec:t.sec,hour:t.hour,season:t.season,weather:t.weather,
     reveal:plan.revealed,stars:t.mailStars,still:t.willowStill,event};
   // Radial view changes can uncover nearby tableware, shafts or silhouettes
   // much faster than the ambient animation tick, especially through a zoom lens.
   const zoom=Math.min(1,cam.fov/1.12);
   function fresh(a,limit){
     if(!a||event||a.event||t.sec<a.sec||t.sec-a.sec>=limit||a.zone!==cam.zone||
       a.season!==t.season||a.weather!==t.weather||a.fov!==cam.fov||a.aspect!==cam.aspect||
       a.reveal!==plan.revealed||a.stars!==t.mailStars||a.still!==t.willowStill||
       abs(t.hour-a.hour)>.004||abs(cam.pitch-a.pitch)>.094*zoom||abs(cam.yaw-a.yaw)>.115*zoom)return false;
     return (cam.x-a.x)**2+(cam.y-a.y)**2+(cam.z-a.z)**2<.15*zoom*zoom
   }
   const retained=new Map(),dynamic=[];
   for(const m of visible){
     if(m.type==='out'&&(m.x-cam.x)**2+(m.z-cam.z)**2>=45**2)continue;
     // Include both the near banquet inserts and the motion generated in the
     // same pass. Never let a reused animation lose its solid place settings.
     let pose=poses.get(m);
     const gate=m.gates?.some(d=>d.openedAt!=null&&t.sec-d.openedAt<1.3);
     const active=gate||m.stations?.some(q=>used[q.id]!=null&&t.sec-used[q.id]<(q.id==='astronomy'?16.1:6.1));
     const distant=m!==cam.zone&&((m.x-cam.x)**2+(m.z-cam.z)**2>20**2);
     if(active||!fresh(pose?.view,distant?period*1.5:period)){
       const b=new Mesh(pal.tex,{},cam),inserts=[];
       cam.staticBatches=inserts;moving(b,m,t,plan,used,cam);
       pose={view:snapshot,inserts,mesh:b.finish(true)};
     }
     retained.set(m,pose);
     if(pose.inserts.length)batches.push(...pose.inserts);
     if(pose.mesh.length)dynamic.push(pose.mesh);
   }
   poses=retained;cam.staticBatches=batches;
   // Keep interaction range current, including actors walking across a
   // doorway. A change to the set of rooms cannot reuse a hidden crowd.
   if(!fresh(crowd?.view,crowd?.close ? .04 : period)||crowd.rooms.size!==cam.rooms.size||
     visible.some(m=>!crowd.rooms.has(m.id))){
     const b=new Mesh(pal.tex,{},cam),people=residents(b,t,cam);
     shadows(b,people,cam);
     crowd={view:snapshot,rooms:cam.rooms,mesh:b.finish(true),people,
       close:people.some(q=>(q.x-cam.x)**2+(q.z-cam.z)**2<5.6**2)};
   }
   batches.push(...dynamic,crowd.mesh);
   return crowd.people;
 }
 function draw(p,t,used,route,lamp){
  const out=p.m.type==='out',ext=exposure(p.m,p),submerged=p.m.id==='merpeople',sub=p.m.type==='burrow';
  const isolated=p.m.id==='graveyard';
  // Keep the school's time, season and weather intact on both journeys.
  if(isolated)t={...t,hour:0,weather:'clear',daylight:0};
  const ducking=sub?1:p.m.id==='shack'?clamp(1-hypot(Math.max(0,abs(p.x-p.m.x)-p.m.doors[0].w/2),p.z-p.m.hi)/1.55):
    p.m.id==='willow'&&t.willowStill!=null?clamp(1-hypot(p.x-mouth.x,p.z-mouth.z)/2):0;
  const cam={zone:p.m,x:p.x,y:p.y+1.65-.555*ducking,z:p.z,yaw:p.yaw,pitch:p.pitch,far:83+ext*(t.weather==='fog'?-38:25),fov:p.fov||1.12};
  // The understorey masks the far skyline. Blend continuously into a
  // shorter view through dense woodland, independent of cell boundaries.
  // A narrowed lens restores the normal range for distant inspections.
  if(out&&t.weather!=='fog'){
    const depth=clamp(Math.min((p.x-70)/42,(p.z+111)/25,(21-p.z)/29,(cam.fov-.68)/.43));
    if(depth>0){
      cam.hazeStart=cam.far;
      cam.far-=36*depth*depth*(3-2*depth)
    }
  }
  t.daylight=daylight(t);
  const sky=skyFor(t,ext===1),aspect=(canvas.clientWidth||canvas.width)/(canvas.clientHeight||canvas.height);
  if(ext>0&&ext<1){
   const openSky=skyFor(t,true);
   for(const key of ['light','fog'])sky[key]=sky[key].map((v,i)=>v+(openSky[key][i]-v)*ext)
  }
  if(isolated){
    sky.top=[.04,.058,.14];sky.bottom=[.28,.36,.49];sky.fog=[.21,.29,.37];
    sky.light=[.61,.76,.97];sky.day=0;sky.twilight=0;cam.far=30;
    delete cam.hazeStart;
  }
  if(submerged){
    const k=.55+.45*t.daylight;
    sky.top=[.14*k,.51*k,.55*k];sky.bottom=sky.fog=[.032*k,.222*k,.248*k];
    sky.light=[.54*k,.96*k,1.03*k];cam.far=25
  }
  if(sub){
    sky.light=[.81,.78,.75];sky.fog=[.069,.048,.037];
    if(p.m.hi-p.z>4.5&&cos(p.yaw)<0)cam.far=32
  }
  if(lamp)sky.light=sky.light.map((a,i)=>Math.max(a,[1.11,1.1,1.17][i]));
  pal.update(t,sky);
  if(engine.backend==='webgl2')sky.finishes=['floor','hallMosaic','metal','stone'].map(pal.tex);
  const visible=submerged?[p.m]:visibleZones(plan,p.m,cam,aspect).filter(m=>m.id!=='merpeople');
  if(sub&&!visible.includes(plan.zone('willow'))&&p.m.hi-p.z<2)visible.push(plan.zone('willow'));
  const outdoorView=!isolated&&!submerged&&visible.some(m=>m.type==='out');
  const planes=outdoorView?viewPlanes(cam,aspect,.057):null;
  if(outdoorView&&!visible.includes(plan.zone('lake'))&&inView(planes,lakeBounds))visible.push(plan.zone('lake'));
  // Always prepare the occupied room first. In particular this invalidates
  // both caches on the very first draw following a season change.
  let fullCount=0;
  const batches=visible.map(m=>{
    if(m!==p.m&&remote(m,cam))return distantZone(m,t);
    fullCount++;
    return zone(m,t)
  });
  if(outdoorView&&inView(planes,shellBounds)){
    if(!surface){
     surface=baked(t.season,'shell',pal.tex,engine.indexed===true)?.mesh;
     if(!surface){const shell=new Mesh(pal.tex);facade(shell,t);surface=cutFacade(shell.finish(),plan);illuminate(surface,null)}
     // From indoors keep the exterior reveal of the gate only.
     reveal=frontReveal(surface)
    }
    batches.push(out||sub||p.m.type==='house'?surface:reveal)
  }
  const key=[Math.floor(t.hour*6),t.weather,t.season].join(':');
  // Cache window projections with their rooms, so they are already present
  // when seen through an arch and stay put during the crossing.
  for(const m of visible){
    if(m!==p.m&&farMode.has(m))continue;
    const entry=cache.get(m);
    if(entry.cast)batches.push(entry.cast);
    if(!m.windows?.length)continue;
    if(entry.key!==key){
      const light=new Mesh(pal.tex);
      sunlight(light,m,t);entry.shafts=light.finish();entry.key=key
    }
    if(entry.shafts.length)batches.push(entry.shafts)
  }
  const b=new Mesh(pal.tex,{},cam);
  cam.rooms=new Set(visible.map(m=>m.id));cam.aspect=aspect;cam.staticBatches=batches;
  let people;
  if(eased){
    people=motion(batches,cam,t,visible,used);
    scratch.length=0;b.raw=scratch
  }
  else{
    for(const m of visible)if(m.type!=='out'||hypot(m.x-cam.x,m.z-cam.z)<45)moving(b,m,t,plan,used,cam);
    people=residents(b,t,cam);shadows(b,people,cam);
  }
  b.frame(0,0,0);
  trace(b,plan,p,t,route,cam);
  if(!isolated&&!submerged&&!sub)weather(b,t,cam,visible,out||p.m.id==='astronomy');
  const air=eased?scratch.finish():b.finish(true);
  batches.push(air);
  const submitted=engine.render(batches,cam,sky);
  if(submitted===false){latest=null;intervals=[];resetMotion()}
  else if(stats)recordFrame();
  // A hall can cost ten small rooms. Keep the recent-room cache on
  // phones and tablets within a byte budget, retaining the entire view
  // regardless of its size and never dropping visible collision data.
  let remaining=Infinity;
  if(engine.touch || globalThis.document?.documentElement?.dataset?.castleStart){
    remaining=(engine.touch?36:56)*1024*1024;
    for(const e of distant.values())remaining-=e.byteLength+(e.elements?.byteLength||0);
    for(const e of cache.values())remaining-=e.mesh.byteLength+(e.mesh.elements?.byteLength||0)+(e.shafts?.byteLength||0)
  }
  while(cache.size>fullCount&&(remaining<0||cache.size>32)){
    const [old,e]=cache.entries().next().value;
    remaining+=e.mesh.byteLength+(e.mesh.elements?.byteLength||0)+(e.shafts?.byteLength||0);
    recycle(e);cache.delete(old)
  }
  return people
 }
 return {draw,zone,resetMeter(){latest=null;started=0;intervals=[];resetMotion();engine.resetClock?.()},backend:engine.backend,
   dispose(){label?.remove();pal.dispose();engine.dispose();cache.clear();distant.clear();farMode.clear();resetMotion()}}
}
