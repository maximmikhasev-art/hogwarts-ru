// Camera planes in eye-relative world coordinates. The margin on the side
// planes lets the scene manager prepare adjacent rooms before a visible edge.
// For individual draw ranges the GPU and CPU use the same projection.
export function lens(c,aspect,margin=.057){
 const v=Math.tan(c.fov/2),h=v*aspect+margin;
 const sy=Math.sin(c.yaw),cy=Math.cos(c.yaw),sp=Math.sin(c.pitch),cp=Math.cos(c.pitch);
 const f=[sy*cp,sp,cy*cp],right=[cy,0,-sy],up=[-sy*sp,cp,-cy*sp];
 const side=(dir,span,k)=>[f[0]*span+dir[0]*k,f[1]*span+dir[1]*k,f[2]*span+dir[2]*k,0];
 return [side(right,h,1),side(right,h,-1),side(up,v+margin,1),side(up,v+margin,-1),[-f[0],-f[1],-f[2],c.far+1]]
}

// Positive support point test. Never drop a box crossing the near plane,
// including when the eye is inside a room or looking down a staircase.
export function viewPlanes(c,aspect,margin=.001){
 const planes=lens(c,aspect,margin);
 for(const p of planes)p[3]+=.012-p[0]*c.x-p[1]*c.y-p[2]*c.z;
 return planes
}
export function inView(p,b){
 for(let i=0;i<p.length;i++){
   const a=p[i],x=a[0],y=a[1],z=a[2];
   if(x*(x<0?b.x0:b.x1)+y*(y<0?b.y0:b.y1)+z*(z<0?b.z0:b.z1)+a[3]<0)return false
 }
 return true
}
// The water extends across the submerged village. The facade includes
// spires and side wings beyond the walkable footprint. Checked each season.
export const lakeBounds={x0:-18,x1:18,y0:-2,y1:4,z0:-99,z1:-30};
export const shellBounds={x0:-80,x1:82,y0:-2,y1:84,z0:-3,z1:96};

// Preserve the existing order of triangles within every material. Mesh
// constructors emit contiguous parts (one tree, one table, one arch).
// The index buffer never changes when the camera rotates.
export function ranges(data,index,group){
 // Smaller contiguous pieces reject offscreen details at a hall edge or
 // under tree cover. The renderer joins small gaps to limit draw calls.
 const end=group.cursor,step=3*24,parts=[];
 for(let start=group.head/4;start<end;start+=step){
   const stop=Math.min(end,start+step);
   let x0=Infinity,y0=Infinity,z0=Infinity,x1=-Infinity,y1=-Infinity,z1=-Infinity;
   for(let i=start;i<stop;i++){
     const k=index[i]*10,x=data[k],y=data[k+1],z=data[k+2];
     if(x<x0)x0=x;if(x>x1)x1=x;
     if(y<y0)y0=y;if(y>y1)y1=y;
     if(z<z0)z0=z;if(z>z1)z1=z
   }
   parts.push({x0,y0,z0,x1,y1,z1,start,stop})
 }
 return parts
}
