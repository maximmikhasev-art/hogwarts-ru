// Distances are metres along the 3D model's collision surfaces. The model uses
// inclined planes for stairs. Magical transitions have no measured length and
// deliberately do not create navigation edges.
const graphs = new WeakMap(), seasons = new WeakMap();
const radius=.24, buffer=.063, margin=radius+buffer, pad=.405;
const length=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
const point=(plan,m,x,z)=>({x,y:plan.yAt(m,z),z,id:m.id});

// Survey the physical footprint with the SAME furniture builders as the scene,
// but suppress tessellation, textures and GPU work. Repeat after a season change.
export function prepare(plan,t,buildZone,Mesh){
  if(seasons.has(plan)&&seasons.get(plan)===t.season)return;
  class Floors extends Mesh{
    collisionOnly=true;
    box(){} cyl(){} ball(){} beam(){} glow(){} quad(){} face(){}
  }
  const empty=()=>0;
  for(const m of plan.all)buildZone(m,plan,t,empty,new Floors(empty,m));
  graphs.delete(plan);
  seasons.set(plan,t.season);
}

// The avatar can be closer than its radius to a wall only within a door.
// Limit the initial lateral motion until the body is clear of the jamb.
function exits(m,a,b){
  const axis=a.x<m.left+radius || a.x>m.right-radius ? 'x' :
    a.z<m.lo+radius || a.z>m.hi-radius ? 'z' : '';
  if(!axis)return true;
  const dir=axis==='x'?'z':'x';
  if(Math.abs(a[dir]-b[dir])<1e-6)return true;
  const lo=axis==='x'?m.left:m.lo,hi=axis==='x'?m.right:m.hi;
  const depth=radius-Math.min(a[axis]-lo,hi-a[axis]);
  const f=Math.min(1,depth/Math.abs(b[axis]-a[axis]));
  const lateral=a[dir]+(b[dir]-a[dir])*f;
  return m.doors.some(d=>d.axis===axis&&Math.abs(a[axis]-d[axis])<radius+1e-6&&
    Math.abs(a[dir]-d[dir])<d.w*.5-radius&&Math.abs(lateral-d[dir])<d.w*.5-radius-.1);
}
// Intersect a segment with the expanded furniture rectangles. Include enough
// clearance for separate X and Z steps in plan.move. A player already closer
// than this margin can still step away from the nearest face.
function clear(m,a,b){
  if(!exits(m,a,b)||!exits(m,b,a))return false;
  const dx=b.x-a.x,dz=b.z-a.z;
  for(const [x,z,w,h] of m.blocks){
    const u=a.x-x,v=a.z-z;
    const W=w+radius-1e-8,H=h+radius-1e-8;
    if((u<=-W&&u+dx<=-W)||(u>=W&&u+dx>=W)||
       (v<=-H&&v+dz<=-H)||(v>=H&&v+dz>=H))continue;
    if(!dx||!dz)return false;
    const X=w+margin,Z=h+margin;
    const a0=(-X-u)/dx,a1=(X-u)/dx,b0=(-Z-v)/dz,b1=(Z-v)/dz;
    if(Math.max(0,Math.min(a0,a1),Math.min(b0,b1))<
       Math.min(1,Math.max(a0,a1),Math.max(b0,b1)))return false;
  }
  return true;
}
function graph(plan){
  const nodes=[],cells=new Map(),targets=new Map();
  function add(m,x,z,r=margin){
    if(plan.allowed(m,x,z,r)!==m)return;
    const node={p:point(plan,m,x,z),index:nodes.length,adj:[]};
    nodes.push(node);cells.get(m).push(node);return node
  }
  function link(a,b,door=null,edge=null){
    const cost=edge?length(a.p,edge)+length(edge,b.p):length(a.p,b.p);
    const u={to:b,cost,door,edge},v={to:a,cost,door,edge};
    u.reverse=v;v.reverse=u;
    a.adj.push(u);
    b.adj.push(v);
  }
  for(const m of plan.all){
    cells.set(m,[]);
    add(m,m.x,m.z);
    for(const [x,z,w,h] of m.blocks){
      for(const u of [-1,1])for(const v of [-1,1]){
        const a=x+u*(w+margin+.025),b=z+v*(h+margin+.025);
        const clampedX=Math.max(m.left+.25,Math.min(a,m.right-.25));
        const clampedZ=Math.max(m.lo+.25,Math.min(b,m.hi-.25));
        if(!add(m,clampedX,clampedZ,radius)){
          // Very narrow gaps can fit the avatar but not its extra corner buffer.
          const X=x+u*(w+radius+.01),Z=z+v*(h+radius+.01);
          add(m,clampedX,Z,radius)||add(m,X,clampedZ,radius)||add(m,X,Z,radius);
        }
      }
    }
  }
  // Keep narrow doors centred. Broad outdoor edges have several crossing
  // points, so routes can cut diagonally across the grounds.
  for(const d of plan.doors){
    const {a,b}=d,atX=d.axis==='x';
    const dx=atX?Math.sign(b.x-a.x)*pad:0,dz=atX?0:Math.sign(b.z-a.z)*pad;
    const n=d.w>14?5:0;
    for(let j=-n;j<=n;j++){
      const offset=n?j*(d.w/2-.9)/n:0;
      const x=d.x+(atX?0:offset),z=d.z+(atX?offset:0);
      const u=add(a,x-dx,z-dz),v=add(b,x+dx,z+dz);
      const edge=point(plan,a,x,z);
      if(u&&v&&clear(a,u.p,edge)&&clear(b,v.p,edge))link(u,v,d,edge);
    }
  }
  for(const [m,list] of cells)for(let i=0;i<list.length;i++)for(let j=0;j<i;j++){
    const a=list[i],b=list[j];
    if(clear(m,a.p,b.p))link(a,b);
  }
  // Isolated space inside a sealed pen or behind solid scenery cannot serve
  // as a meeting point. Mark nodes connected to the castle entrance.
  const entry=cells.get(plan.zone('entrance'))?.[0]||nodes[0];
  const reachable=new Set([entry]);
  for(const u of reachable)for(const e of u.adj)reachable.add(e.to);
  return {nodes,cells,targets,reachable}
}

// Dijkstra from the destination. The same tree serves every frame while
// walking, and any other visitor starting elsewhere on the same plan.
function tree(g,m,end){
  const costs=new Float64Array(g.nodes.length).fill(Infinity);
  const next=new Array(g.nodes.length),heap=[];
  function relax(i,d,via){
    if(costs[i]<=d)return;
    costs[i]=d;next[i]=via;
    let j=heap.length;
    while(j){
      const k=(j-1)>>1;
      if(heap[k].d<=d)break;
      heap[j]=heap[k];j=k;
    }
    heap[j]={i,d};
  }
  for(const v of g.cells.get(m))if(clear(m,end,v.p))relax(v.index,length(end,v.p),null);
  while(heap.length){
    const {i,d}=heap[0],tail=heap.pop();
    if(heap.length){
      let j=0;
      for(;;){
        let k=2*j+1;
        if(k>=heap.length)break;
        if(k+1<heap.length&&heap[k+1].d<heap[k].d)k++;
        if(heap[k].d>=tail.d)break;
        heap[j]=heap[k];j=k;
      }
      heap[j]=tail;
    }
    if(costs[i]!==d)continue;
    for(const {to,cost,reverse} of g.nodes[i].adj){
      if(costs[to.index]>d+cost)relax(to.index,d+cost,reverse);
    }
  }
  return {costs,next};
}

// Project a seated or obstructed resident to a reachable side of the object.
// For an enclosed yard prefer the closest accessible side of the fence.
function approach(plan,g,m,goal){
  const list=g.cells.get(m),gap=margin+.04;
  const x=Math.max(m.left+gap,Math.min(m.right-gap,goal.x));
  const z=Math.max(m.lo+gap,Math.min(m.hi-gap,goal.z));
  let best=Infinity,end;
  function candidate(u,v){
    const d=(u-x)**2+(v-z)**2;
    if(!(d<best)||plan.allowed(m,u,v,margin)!==m)return;
    const p=point(plan,m,u,v);
    if(list.some(n=>g.reachable.has(n)&&clear(m,n.p,p))){best=d;end=p}
  }
  candidate(x,z);
  if(!best)return end;
  for(const [a,b,w,h] of m.blocks)for(const s of [-1,1]){
    candidate(a+s*(w+gap),z);candidate(x,b+s*(h+gap));
  }
  for(const v of list)if(g.reachable.has(v))candidate(v.p.x,v.p.z);
  return end||plan.spawn(m.id);
}

// A waypoint owns its outgoing segment. A door-plane waypoint therefore
// belongs to the room being entered. Start and arrival use the actual player
// position and plan.spawn(targetId), including distinct destinations in a hall.
// Optional goal {x,y,z,m} can follow a moving resident between rooms.
export function measure(plan,p,targetId,goal){
  const from=p.m||plan.zone(p.id)||plan.all.find(m=>
    Math.abs(plan.yAt(m,p.z)-p.y)<1e-5&&plan.allowed(m,p.x,p.z)===m);
  const dest=(typeof goal?.m==='string'?plan.zone(goal.m):goal?.m)||plan.zone(targetId);
  if(!from||!dest||from.id==='graveyard'||dest.id==='graveyard')return null;
  let g=graphs.get(plan);
  if(!g){g=graph(plan);graphs.set(plan,g)}
  const spawn=goal?approach(plan,g,dest,goal):plan.spawn(targetId);
  const start=point(plan,from,p.x,p.z),end=point(plan,dest,spawn.x,spawn.z);
  const points=[start],doors=[];
  function append(pt){
    const prev=points[points.length-1];
    // Measure along the two slopes and level section of the burrow floor.
    if(prev.id==='tunnel'&&Math.abs(pt.z-prev.z)>1e-6){
      const burrow=plan.zone('tunnel');
      for(const d of pt.z<prev.z?[6,10]:[10,6]){
        const z=burrow.hi-d,f=(z-prev.z)/(pt.z-prev.z);
        if(f>0&&f<1)points.push(point(plan,burrow,prev.x+f*(pt.x-prev.x),z));
      }
    }
    if(prev.id!==pt.id||length(prev,pt)>1e-7)points.push(pt);
  }
  if(from!==dest||!clear(from,start,end)){
    const key=goal?'@live':targetId;
    const cached=g.targets.get(key);
    if(!cached||cached.end.id!==end.id||length(cached.end,end)>1e-6){
      g.targets.set(key,{end,...tree(g,dest,end)});
    }
    const {costs,next}=g.targets.get(key);
    let v=null,best=Infinity;
    for(const u of g.cells.get(from)){
      const total=length(start,u.p)+costs[u.index];
      if(total<best&&clear(from,start,u.p)){v=u;best=total}
    }
    if(!v)return null;
    while(v){
      const n=next[v.index];
      // Once in the doorway, never turn around to reach its approach point.
      const inDoor=n?.door&&points.length===1&&
        Math.abs(start[n.door.axis]-n.edge[n.door.axis])<pad&&
        Math.hypot(start.x-n.edge.x,start.z-n.edge.z)<n.door.w*.5-.28&&
        clear(from,start,n.edge);
      if(!inDoor)append(v.p);
      if(n?.door){
        doors.push(n.door);
        append({...n.edge,id:n.to.p.id});
      }
      v=n?.to;
    }
  }
  append(end);
  let distance=0;
  for(let i=1;i<points.length;i++)distance+=length(points[i-1],points[i]);
  return {points,distance,doors}
}
