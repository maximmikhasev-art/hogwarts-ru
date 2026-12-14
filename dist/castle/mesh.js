// Batched triangle geometry for the castle. Metres, Y up. Local +Z faces the back of the room.
export const PI=Math.PI,TAU=2*PI,clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v;
export const rng=seed=>()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
const unit={};
function ring(n){return unit[n]||(unit[n]=Array.from({length:n+1},(_,i)=>[Math.sin(i*TAU/n),Math.cos(i*TAU/n)]))}
const size={stone:3.8,oak:2.1,brick:3,floor:4,marble:3.2,books:2.3,slate:4,leaves:2.2,grass:4,tile:3,water:8,metal:1.4,bark:2.2,snow:4};
const uv=[[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]], corner=[0,1,2,0,2,3];
export class Mesh{
 constructor(tex,zone={},camera=null){
  this.tex=tex;this.zone=zone;this.raw=[];this.cam=camera;this.frame(zone.x||0,zone.y||0,zone.z||0,zone.yaw||0);
 }
 frame(x,y,z,a=0){this.ox=x;this.oy=y;this.oz=z;this.a=a;this.c=Math.cos(a);this.s=Math.sin(a);return this}
 global(x,y,z){return [this.ox+x*this.c+z*this.s,this.oy+y,this.oz+z*this.c-x*this.s]}
 block(x,z,w,d){const p=this.global(x,0,z),c=Math.abs(this.c),s=Math.abs(this.s);this.zone.blocks?.push([p[0],p[2],(w*c+d*s)/2,(d*c+w*s)/2])}
 // RGB lighting baked by face orientation. Warm pools of light near floor lamps.
 face(A,B,C,D,color,texture='',emit=0,rU=1,rV=1,k=1){
  const vs=[A,B,C,D],u=this.raw;
  let tex=texture?this.tex(texture):0,kr=(color>>16&255)/255*k,kg=(color>>8&255)/255*k,kb=(color&255)/255*k;
  for(let j=0;j<(D?6:3);j++){
   const v=vs[corner[j]],x=v[0],y=v[1],z=v[2];
   u.push(this.ox+x*this.c+z*this.s,this.oy+y,this.oz+z*this.c-x*this.s,uv[j][0]*rU,uv[j][1]*rV,kr,kg,kb,tex,emit)
  }
 }
 quad(a,b,c,d,col,tex='',e=0,ru=1,rv=1){this.face(a,b,c,d,col,tex,e,ru,rv)}
 box(x,y,z,w,h,d,color,a=0,tx='',e=0){
  const c=Math.cos(a)*w/2,s=-Math.sin(a)*w/2,p=Math.sin(a)*d/2,q=Math.cos(a)*d/2;
  const L=y-h/2,H=y+h/2;
  const a0=[x-c-p,L,z-s-q],b0=[x+c-p,L,z+s-q],c0=[x+c+p,L,z+s+q],d0=[x-c+p,L,z-s+q];
  const a1=[a0[0],H,a0[2]],b1=[b0[0],H,b0[2]],c1=[c0[0],H,c0[2]],d1=[d0[0],H,d0[2]];
  const sw=size[tx],U=sw?Math.max(.08,w/sw):1,V=sw?Math.max(.08,h/sw):1,T=sw?Math.max(.08,d/sw):1;
  this.face(a1,b1,b0,a0,color,tx,e,U,V);
  this.face(c1,d1,d0,c0,color,tx,e,U,V,e?1:.88);
  this.face(d1,a1,a0,d0,color,tx,e,T,V,e?1:.72);
  this.face(b1,c1,c0,b0,color,tx,e,T,V,e?1:.82);
  this.face(d1,c1,b1,a1,color,tx,e,U,T,e?1:1.08);
  this.face(a0,b0,c0,d0,color,tx,e,U,T,e?1:.53);
 }
 cyl(x,y,z,r,R,h,col,n=8,tx='',e=0){
  let pts=ring(n),lo=pts.map(([a,b])=>[x+a*r,y,z+b*r]),hi=pts.map(([a,b])=>[x+a*R,y+h,z+b*R]);
  for(let i=0;i<n;i++){
   if(R)this.face(hi[i],hi[i+1],lo[i+1],r&&R?lo[i]:null,col,tx,e,1,1,e?1:.83-.15*pts[i][0]-.09*pts[i][1]);
   if(!R&&r)this.face(lo[i],lo[i+1],hi[i],null,col,tx,e,1,1,e?1:.83-.15*pts[i][0]-.09*pts[i][1]);
   if(i&&i<n-1){
    if(R)this.face(hi[0],hi[i],hi[i+1],null,col,tx,e,1,1,1.07);
    if(r)this.face(lo[0],lo[i],lo[i+1],null,col,tx,e,1,1,e?1:.56)
   }
  }
 }
 ball(x,y,z,rx,ry,rz,col,n=7,e=0){
  const p=ring(n),k=Math.max(3,Math.round(n*.6));let row;
  for(let j=0;j<=k;j++){
   const a=PI*(j/k-.5),f=Math.cos(a),g=Math.sin(a);
   const next=p.map(([u,v])=>[x+rx*u*f,y+ry*g,z+rz*v*f]);
   if(row)for(let i=0;i<n;i++)this.face(next[i],next[i+1],row[i+1],row[i],col,'',e,1,1,e?1:.78+.29*g-.15*p[i][0]);
   row=next;
  }
 }
 beam(x,y,z,X,Y,Z,r,col,n=5,e=0){
  let a=X-x,b=Y-y,c=Z-z,l=Math.hypot(a,b,c)||1;a/=l;b/=l;c/=l;
  let s=Math.hypot(a,c),u=s>1e-6?c/s:1,v=s>1e-6?-a/s:0;
  let last,first;
  for(const [cs,sn] of ring(n)){
    let i=r*(u*cs+b*v*sn),j=r*((c*u-a*v)*sn),k=r*(v*cs-b*u*sn),L=[x+i,y+j,z+k],H=[X+i,Y+j,Z+k];
    if(last)this.face(first,H,L,last,col,'',e,1,1,e?1:.84+.14*sn);
    last=L;first=H
  }
 }
 glow(x,y,z,r,color,alpha=1){
   let a=(this.cam?.yaw||0)-this.a,dx=r*Math.cos(a),dz=-r*Math.sin(a);
   this.face([x-dx,y+r,z-dz],[x+dx,y+r,z+dz],[x+dx,y-r,z+dz],[x-dx,y-r,z-dz],color,'halo',2,1,1,alpha)
 }
 finish(dynamic=false){const a=new Float32Array(this.raw);this.raw=null;a.dynamic=dynamic;return a}
}

