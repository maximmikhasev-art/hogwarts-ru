import {clamp,PI} from './mesh.js?v=32f04f4ded12';
const {sin,cos,min,max,abs,sqrt}=Math;
function spot(b,x,y,z,w,d,map,mode,strength,color=0xffffff,skew=0){
 const X=w/2,Z=d/2;
 b.face([x-X+skew,y,z+Z],[x+X+skew,y,z+Z],[x+X-skew,y,z-Z],[x-X-skew,y,z-Z],color,map,mode,1,1,strength)
}
// Ambient colour and contact darkening baked on the immutable geometry only.
export function ambient(b,m){
 if(m.type==='ramp')return;
 const ext=m.type==='out',hall=m.type==='hall',gallery=m.type==='gallery',roomHeight=(m.type==='foyer'||hall)?13.94:6.52;
 let base=ext?.99:m.f<=0?.89:.952;
 const data=b.raw;
 for(let j=0;j<data.length;j+=10){
   if(data[j+9]!==0)continue;
   const x=data[j],z=data[j+2],y=data[j+1]-m.y;
   let v=base,tint=0;
   if(!ext){
    const edge=min(x-m.left,m.right-x,z-m.lo,m.hi-z),height=y/roomHeight;
    if(edge<-.06)continue;
    // Gradients under furniture, cornices, and stone jambs.
    v*=.78+.22*clamp((y+.025)*2.1);
    v*=.77+.23*clamp(edge*1.86);
    v*=1-.245*clamp((height-.71)/.29);
    tint=.057*clamp(1-y/4)-.045*clamp((height-.52)*3);
    if(y<.05)v=1.02-.29*clamp(1-edge*.84);
   }else if(y>.05)v*=.83+min(.17,y*.29);
   data[j+5]*=v+tint;
   data[j+6]*=v;
   data[j+7]*=v-tint*.56+(ext?0:.043)
 }
 b.frame(0,m.y,0);
 const high=ext?.089:.057;
 if(!['lake','dock','merpeople','tomb'].includes(m.id)){
  for(let [x,z,hw,hd] of m.blocks){
    if(hw*hd>85||hw+hd<.16)continue;
    spot(b,x,high,z,2*hw+.79,2*hd+.79,'shade',4,ext?.41:.64);
    if(!ext&&min(hw,hd)>.28)spot(b,x,high+.0004,z,hw*2.93+.65,hd*2.93+.65,'shade',4,.195)
  }
 }
 if(ext)return;
 for(let [x,y,z] of m.lights){
   const v1=clamp(x,m.left+1.24,m.right-1.24),v2=clamp(z,m.lo+1.24,m.hi-1.24);
   spot(b,v1,high+.002,v2,5.8,5.8,'warm',2,gallery?.29:.37,0xff9933)
 }
 if(hall||m.type==='foyer'){
  for(let sx of [-1,1]){
   const x=m.x+sx*(hall?8:5.85);
   for(let dz of [-5,5])spot(b,x,high+.002,m.z+dz,6.4,6.8,'warm',2,.26,0xff9740)
  }
 }
}
// Camera-space sphere tests for small animated props. The radii include
// the moving extremities and any projected contact shadow. Normalising
// the side planes keeps the test conservative at wide fields of view.
export function inFrame(cam){
 if(!cam?.aspect||!cam.fov)return ()=>true;
 const sa=sin(cam.yaw),ca=cos(cam.yaw),sp=sin(cam.pitch),cp=cos(cam.pitch);
 const sy=Math.tan(cam.fov*.5),sx=sy*cam.aspect,rx=sqrt(1+sx*sx),ry=sqrt(1+sy*sy);
 return (x,y,z,r)=>{
   const dx=x-cam.x,dy=y-cam.y,dz=z-cam.z,f=sa*dx+ca*dz,d=cp*f+sp*dy;
   return d+r>=0&&abs(ca*dx-sa*dz)<=sx*d+r*rx&&abs(cp*dy-sp*f)<=sy*d+r*ry
 }
}

// The three pairs of hall light shafts use the same soft, radial profile.
// In the outer 7% even noon light contributes less than half an 8-bit
// colour step. Clip the dim perimeter and keep the original texture
// coordinates across the lit area, including the shared A-C diagonal.
function shaft(b,A,B,C,D,color,intensity){
 const p=.07,k=1-2*p;
 for(let i=0;i<3;i++){
   const edge=p*(A[i]+C[i]);
   A[i]=k*A[i]+edge;B[i]=k*B[i]+edge;
   C[i]=k*C[i]+edge;D[i]=k*D[i]+edge
 }
 const begin=b.raw.length;
 b.face(A,B,C,D,color,'warm',2,k,k,intensity);
 for(let i=begin;i<b.raw.length;i+=10){b.raw[i+3]+=p;b.raw[i+4]+=p}
}
// The daylit areas extend from their actual window jambs and vary with the sun.
export function sunlight(b,m,t){
 if(!m.windows?.length||t.daylight<.015)return;
 const color=t.hour<8||t.hour>16?0xffb962:0xffe6bc;
 const k=t.daylight*(t.weather==='clear'?.51:t.weather==='fog'?.073:.14);
 const tilt=sin(PI*(t.hour-12)/12);
 for(const win of m.windows){
   b.frame(...win.frame);
   const depth=m.type==='gallery'?4.96:win.base>3?11:6.8;
   const x=win.x+tilt*depth*.127;
   const shift=tilt*depth*.127;
   spot(b,x,.063,win.z-depth*.54,win.w*1.04,depth,'windowlight',2,k,color,-shift);
   // Faint airborne light around each actual reveal. The slices run
   // lengthwise into the room, so the rays never track the camera.
   const high=win.base+min(win.w*1.28,win.base>3?5:2.42);
   // Preserve the end bays and the lower dais panes uncut. Their outer
   // corners set the bounds used to order the hall's translucent layers.
   const inner=m.type==='hall'&&win.base>3&&abs(win.x)+win.w<m.w*.5;
   for(const v of [-.31,.035,.338]){
     const s=win.x+v*win.w,d=win.z-.23,w=win.w*.42,q=d-depth*.87;
     const y=high+v*.34,reach=s+shift*1.75,h=win.base*.35;
     const A=[s-w,y,d],B=[s+w,y,d],C=[reach+w*1.17,h,q],D=[reach-w*1.17,h,q];
     const E=[s,y+.45,d],F=[s,y-1.55,d],G=[reach,h-1.44,q],J=[reach,h+.62,q];
     if(inner){
       shaft(b,A,B,C,D,0xffeaca,.094*k);
       shaft(b,E,F,G,J,0xffead8,.069*k)
     }else{
       b.face(A,B,C,D,0xffeaca,'warm',2,1,1,.094*k);
       b.face(E,F,G,J,0xffead8,'warm',2,1,1,.069*k)
     }
   }
 }
 b.frame(0,0,0)
}
export function shadows(b,people,cam){
 b.frame(0,0,0);
 const visible=inFrame(cam);
 for(const q of people){
   if((q.x-cam.x)**2+(q.z-cam.z)**2>19**2)continue;
   if(['nick','peeves','grey','baron','myrtle','friar','binns'].includes(q.id))continue;
   if(!visible(q.x+.08,q.y+.074,q.z+.15,1.24))continue;
   spot(b,q.x,q.y+.075,q.z,1.33,.93,'foot',4,.59);
   spot(b,q.x+.08,q.y+.074,q.z+.15,1.6,1.83,'foot',4,.215)
 }
}

