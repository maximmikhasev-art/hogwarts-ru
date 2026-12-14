import {mouth} from './willow.js?v=10';
// Static, world-space lighting. Interior colour and occlusion are baked on
// zone entry, so the software and WebGL renderers share the same surfaces.
import {Mesh,clamp} from './mesh.js';
const {min,max,ceil,abs,cos,sin}=Math;
const panels=new Set(['floor','stone','oak','rug','marble','hallMosaic']);

// A single quad across a whole wall interpolates four dark corners.
// Give large flat panels enough samples for local lights. Small mouldings,
// UV-adjusted banners and the collision-only builder are unchanged.
export class Architecture extends Mesh{
 quad(a,b,c,d,col,tx='',e=0,ru=1,rv=1){
   if(e||!d||!panels.has(tx)||this.zone.type==='out')return super.quad(a,b,c,d,col,tx,e,ru,rv);
   const U=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
   const V=Math.hypot(d[0]-a[0],d[1]-a[1],d[2]-a[2]);
   if(U*V<6||min(U,V)<.65||max(U,V)>100||a.some((v,i)=>abs(v+c[i]-b[i]-d[i])>.0001))
     return super.quad(a,b,c,d,col,tx,e,ru,rv);
   const step=this.zone.type==='hall'?1.5:1.12;
   const nu=min(54,ceil(U/step)),nv=min(54,ceil(V/step));
   const at=(u,v)=>[0,1,2].map(i=>a[i]+(b[i]-a[i])*u/nu+(d[i]-a[i])*v/nv);
   let row=Array.from({length:nu+1},(_,i)=>at(i,0));
   for(let v=0;v<nv;v++){
     const next=Array.from({length:nu+1},(_,i)=>at(i,v+1));
     for(let u=0;u<nu;u++){
       const n=this.raw.length;
       this.face(row[u],row[u+1],next[u+1],next[u],col,tx,0,ru/nu,rv/nv);
       for(let j=n;j<n+60;j+=10){this.raw[j+3]+=u*ru/nu;this.raw[j+4]+=v*rv/nv}
     }
     row=next
   }
 }
}

// Rasterize a directional height field from the actual opaque triangles.
// Projecting onto the xz plane lets us use the same field for soft cast
// shadows and the occlusion under shelving, window ledges and table tops.
function depthField(a,x0,z0,y0,sx,sz,w,h,dx,dz,limit){
 const heights=new Float32Array(w*h);
 for(let i=0;i<a.length;i+=30){
   if(a[i+9]!==0)continue;
   const ay=a[i+1]-y0,by=a[i+11]-y0,cy=a[i+21]-y0;
   if(min(ay,by,cy)>limit||max(ay,by,cy)<.11)continue;
   const x=(a[i]-x0+dx*ay)*sx-.5,z=(a[i+2]-z0+dz*ay)*sz-.5;
   const X=(a[i+10]-x0+dx*by)*sx-.5,Z=(a[i+12]-z0+dz*by)*sz-.5;
   const T=(a[i+20]-x0+dx*cy)*sx-.5,Q=(a[i+22]-z0+dz*cy)*sz-.5;
   const l=max(0,ceil(min(x,X,T))),r=min(w-1,max(x,X,T));
   const b=max(0,ceil(min(z,Z,Q))),t=min(h-1,max(z,Z,Q));
   if(l>r||b>t)continue;
   const ux=X-x,uz=Z-z,vx=T-x,vz=Q-z,det=ux*vz-uz*vx;
   if(abs(det)<.005)continue;
   const du=vz/det,dv=-uz/det;
   for(let j=b;j<=t;j++){
     let u=(l-x)*du-(j-z)*vx/det,v=(l-x)*dv+(j-z)*ux/det;
     for(let k=l,p=j*w+l;k<=r;k++,p++,u+=du,v+=dv){
       if(u<-.0001||v<-.0001||u+v>1.0001)continue;
       const y=ay+u*(by-ay)+v*(cy-ay);
       if(y>heights[p]&&y<=limit)heights[p]=y
     }
   }
 }
 return heights
}

function shadowMap(map,w,h,out){
 // Separable tent filter. The soft edge masks sub-pixel stair steps and
 // allows detail to fade into the surrounding ambient shade.
 const img=document.createElement('canvas');img.width=w;img.height=h;
 const g=img.getContext('2d',{willReadFrequently:true}),pic=g.createImageData(w,h);
 const tmp=new Float32Array(w*h);
 for(let i=0;i<map.length;i++)map[i]=map[i]>.118?1:0;
 for(let i=2;i<map.length-2;i++)tmp[i]=(map[i-2]+3*map[i-1]+5*map[i]+3*map[i+1]+map[i+2])/13;
 for(let j=2;j<h-2;j++){
   for(let x=2,i=j*w+2;x<w-2;x++,i++){
     const k=(tmp[i-w-w]+3*tmp[i-w]+5*tmp[i]+3*tmp[i+w]+tmp[i+w+w])/13;
     pic.data[4*i+3]=(out?79:93)*k*min(1,(x-1)/3,(w-x-2)/3,(j-1)/3,(h-j-2)/3)
   }
 }
 g.putImageData(pic,0,0);return img
}

function windows(m){
 const list=[];
 for(const {frame:[x,y,z,a],x:X,z:Z,base,w} of m.windows){
   list.push([x+X*cos(a)+(Z-.28)*sin(a),y+base+min(2.1,.67*w),z-X*sin(a)+(Z-.28)*cos(a),w])
 }
 return list
}

// Sample the light pools and grazing sky light at each vertex, once. The
// chromatic difference keeps the recesses cool beside warm practical lights.
export function illuminate(a,m,makeFloor){
 const shell=!m,out=shell||m.type==='out',external=out||m.id==='astronomy';
 if(!shell&&m.type==='burrow')return;
 const floor=!shell&&m.type!=='ramp'&&!m.underground&&!['merpeople','lake','dock','tomb','astronomy'].includes(m.id);
 const y0=shell?0:m.y,x0=shell?-84:m.left,z0=shell?-32:m.lo;
 const spanX=shell?168:m.w,spanZ=shell?160:m.d;
 const W=shell?768:spanX>22?256:128,H=shell?768:spanZ>22?256:128;
 const sx=W/spanX,sz=H/spanZ,dx=external?.68:.32,dz=external?.56:.24;
 const cutoff=external?100:3.45;
 const depth=shell||floor?depthField(a,x0,z0,y0,sx,sz,W,H,dx,dz,cutoff):null;
 const lights=shell?[]:m.lights,panes=shell?[]:windows(m);
 const great=!shell&&(m.type==='hall'||m.type==='foyer');
 const underground=!shell&&(m.underground||m.f<=0);
 for(let i=0;i<a.length;i+=10){
   if(a[i+9]!==0)continue;
   const x=a[i],z=a[i+2],y=a[i+1],h=y-y0;
   let occlusion=0;
   if(depth&&h<cutoff&&h>.103){
     const u=(x-x0+dx*h)*sx-.5,v=(z-z0+dz*h)*sz-.5;
     if(u>0&&v>0&&u<W-1&&v<H-1){
       const X=u|0,V=v|0,k=X+V*W,fx=u-X,fy=v-V,bias=h+(shell?.36:out?.22:.123);
       const n=(depth[k]>bias?1-fx:0)+(depth[k+1]>bias?fx:0);
       const b=(depth[k+W]>bias?1-fx:0)+(depth[k+W+1]>bias?fx:0);
       occlusion=n+fy*(b-n)
     }
   }
   if(external){
     const sky=clamp((h+.25)/3.4);
     const f=.95+.15*sky-.32*occlusion;
     a[i+5]*=f+.045*sky-.085*occlusion;
     a[i+6]*=f-.017*occlusion;
     a[i+7]*=f+.094*occlusion-.043*sky;
     continue
   }
   let amber=0,blue=0;
   for(let k=0;k<lights.length;k++){
     const p=lights[k],X=x-p[0],Y=y-p[1],Z=z-p[2],d=X*X+.76*Y*Y+Z*Z;
     if(d<33)amber+=3.1/(3.1+d)-.086;
   }
   for(let k=0;k<panes.length;k++){
     const p=panes[k],X=x-p[0],Y=y-p[1],Z=z-p[2],d=X*X+.32*Y*Y+Z*Z;
     if(d<62)blue+=p[3]*.37*(6/(6+d)-.088)
   }
   amber=min(amber,1.15);blue=min(blue,.96);
   if(h<.1){amber*=.52;blue*=.4}
   const f=(great?.868:underground?.911:.918)-.235*occlusion;
   const floorBounce=clamp(1-h*.28)*.025;
   const dark=1-clamp((h-.26)*1.25);
   const gold=a[i+5]>a[i+7]*1.82&&a[i+5]>.55?.062:0;
   a[i+5]*=f-.044+amber*.70+blue*.16+gold+floorBounce;
   a[i+6]*=f-.017+amber*.36+blue*.34+gold*.59;
   a[i+7]*=f+.059+amber*.065+blue*.55+dark*.04;
 }
 if(floor&&depth){
   if(m.id==='willow'){
     // Fade the plane out at the hollow instead of darkening the view below it.
     for(let j=0;j<H;j++)for(let i=0;i<W;i++){
       const x=x0+(i+.5)/sx,z=z0+(j+.5)/sz;
       if(abs(x-mouth.x)<2.15&&z<mouth.z+1.65)depth[j*W+i]=0
     }
   }
   makeFloor(shadowMap(depth,W,H,out))
 }
}

