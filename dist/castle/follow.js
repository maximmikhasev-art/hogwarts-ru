// Follow the surveyed polyline, at the caller's normal walking speed. The
// camera can turn toward the returned angles independently of the avatar.
const length=(a,b)=>Math.hypot(b.x-a.x,b.y-a.y,b.z-a.z);
const eps=1e-7;

function aim(p,points,index){
  let left=2.6,a=p;
  for(let i=index;i<points.length;i++){
    const b=points[i],d=length(a,b);
    if(d>left){
      const u=left/d;
      a={x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u,z:a.z+(b.z-a.z)*u};
      break;
    }
    left-=d;a=b;
  }
  const dx=a.x-p.x,dz=a.z-p.z,r=Math.hypot(dx,dz);
  return r<eps?{yaw:p.yaw,pitch:p.pitch??0}:
    {yaw:Math.atan2(dx,dz),pitch:Math.atan2(a.y-p.y,r)*.77-.035};
}

export function follow(plan,p,route,step){
  const points=route?.points;
  const idle={yaw:p.yaw,pitch:p.pitch??0,moved:0,blocked:null};
  if(!points?.length||points[0].id!==p.m.id||length(p,points[0])>eps||
    !Number.isFinite(step)||step<0)return idle;

  // Never walk through a locked leaf. Keep enough room for the player
  // to see and operate it. Nothing on the far side is activated here.
  const room=p.m,door=route.doors[0];
  const hold=door&&(door.closed||door.subsurface&&room.type!=='burrow');
  let toGate=Infinity;
  if(hold){
    toGate=0;
    for(let j=1;j<points.length;j++){
      toGate+=length(points[j-1],points[j]);
      if(points[j].id!==room.id)break;
    }
    step=Math.min(step,Math.max(0,toGate-1));
  }

  let i=1,moved=0;
  for(;i<points.length&&step>eps;i++){
    const b=points[i],n=plan.zone(b.id),d=length(p,b);
    if(n!==p.m&&(p.m!==room||!door||door.other(room)!==n||hold))break;
    const u=d<=step+1e-10?1:step/d;
    const dx=(b.x-p.x)*u,dz=(b.z-p.z)*u;
    const pos={x:p.x,y:p.y,z:p.z,m:p.m};
    plan.move(pos,dx,dz);
    if(Math.hypot(pos.x-p.x-dx,pos.z-p.z-dz)>eps)break;
    // Use exact coordinates at thresholds. plan.move uses strict inequalities
    // for crossing a wall, while the polyline assigns the plane to the next room.
    const expected=u===1?n:p.m;
    const x=u===1?b.x:pos.x,z=u===1?b.z:pos.z;
    if((pos.m!==p.m&&pos.m!==expected)||plan.allowed(expected,x,z)!==expected)break;
    p.x=x;p.z=z;p.m=expected;p.y=plan.yAt(expected,z);
    moved+=d*u;step-=d*u;
    if(u!==1)break;
    // A manual step may have stopped exactly on a door plane. Consume
    // the zero-length crossing and take the first step in the next room.
    if(p.m!==room&&moved>eps){i++;break}
  }
  const blocked=hold&&toGate-moved<=1+eps?door:null;
  return {...aim(p,points,i),moved,blocked};
}
