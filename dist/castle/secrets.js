// These three optional scenes use the same world positions as the ordinary walk.
// The controller owns the clock, phase transitions and the player's point of view.
import {PI,TAU,clamp} from './mesh.js?v=e99055d1f7e2';
import {rows,halves} from './banquet.js?v=e99055d1f7e2';
const {atan2,cos,sin,hypot,sqrt}=Math;
const paths={meal:['kitchen','hall'],echo:['slytherin','slytherin'],track:['forest','forest']};
const matches=(id,phase,m)=>(phase===0||phase===1)&&Object.hasOwn(paths,id)&&paths[id][phase]===m?.id;
const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
const orb=m=>m.stations?.find(o=>o.id==='slytherin');

// Tray 17 is the roast in the centre of the second table's far half. The
// phase offset (17 * 7 % 17) in banquet.service is zero for this tray.
const roastX=rows[1],roastZ=halves[1];
export function secretPose(id,phase,m,plan){
 if(!matches(id,phase,m))return null;
 let aim,seats;
 if(id==='meal'){
   aim=plan.pos(m,roastX,roastZ);
   aim.y+=phase?1.16:3.15;
   // Look across the vacant centre aisle in the kitchen and from the
   // opposite side of the seated students in the Great Hall.
   seats=phase?[[-5.39,9.15],[-5.36,9.83]]:[[1.85,8.24],[1.9,10.1]];
 }else if(id==='echo'){
   const o=orb(m);if(!o)return null;
   aim={x:o.x,y:o.y+1.6,z:o.z};
   const x=1.39*sin(o.yaw),z=1.39*cos(o.yaw);
   seats=[{x:o.x-x,z:o.z-z},{x:o.x-1.2*x,z:o.z-1.2*z}];
 }else{
   aim=plan.pos(m,6.94,-2.78);aim.y+=.18;
   seats=[[4.35,-.85],[4.47,-.64]];
 }
 for(const seat of seats){
   const {x,z}=Array.isArray(seat)?plan.pos(m,...seat):seat;
   if(plan.allowed(m,x,z)!==m)continue;
   const y=plan.yAt(m,z),dx=aim.x-x,dz=aim.z-z;
   return {x,y,z,yaw:atan2(dx,dz),pitch:atan2(aim.y-y-1.65,hypot(dx,dz)),fov:1.12}
 }
 return null
}

// Two different facets of each ray catch the light. The star is shallow
// enough to read from a distance while remaining a three-dimensional object.
function glint(b,x,y,z,r,a,bright,shade,n=4){
 const point=k=>{
   const h=k*PI/n,d=k%2?r*.346:r;
   return [x+d*sin(h)*cos(a),y+d*cos(h),z-d*sin(h)*sin(a)]
 };
 const centre=[x-.21*r*sin(a),y,z-.21*r*cos(a)];
 let last=point(0);
 for(let k=1;k<=2*n;k++){
   const q=point(k);
   b.face(centre,last,q,null,k%2?bright:shade,'',1);
   last=q
 }
 b.glow(x,y,z,r*1.78,bright,.44)
}
function meal(b,m,t,phase,elapsed,cam){
 const minutes=(18.5-t.hour)*60;
 if(!Number.isFinite(minutes)||minutes< -60||minutes>48)return;
 const lift=clamp(1-minutes/2.15);
 if((lift===1)!==!!phase)return;
 const y=phase?.945:.943+5.696*lift*lift;
 b.frame(m.x,m.y,m.z,m.yaw);
 const c=cam.yaw-m.yaw,a=elapsed*1.89;
 const rim=(u,r)=>[roastX+r*cos(u),y+.084,roastZ+r*sin(u)];
 const radius=.425+.012*sin(a);
 for(let j=0;j<24;j++){
   const u=j*TAU/24+a*.27,v=u+.256;
   b.quad(rim(u,radius),rim(v,radius),rim(v,radius-.024),rim(u,radius-.024),j%5?0xffbb49:0xfffaad,'',1)
 }
 const star=y+.534+.034*sin(a*1.77);
 glint(b,roastX,star,roastZ,.162,c+.31*sin(a),0xfffbb8,0xffae38,5);
 for(const angle of [a,a+PI]){
   glint(b,...rim(angle,radius-.012),.046,c,0xffed7e,0xffdf61)
 }
}

// Local coordinates on the front hemisphere of the real glass orb. The
// slight clearance prevents a ring from disappearing into the faceted glass.
const shell=(x,y,h=0)=>[x,1.64+y,-sqrt(.403**2-x*x-y*y)-h];
function answer(b,age,index){
 if(age<0||age>=3.9)return;
 // Short-lived concentric waves settle at separate radii so even a late
 // glance can count three of them. They recede as the spoon reaches the top.
 const k=clamp(age/1.84),fade=ease((age-2.94)/.96);
 const r=.019+(.246-.070*index)*(1-(1-k)**2),width=(.014-.005*k)*(1-fade);
 const point=(i,d)=>shell(d*cos(i*TAU/28),d*sin(i*TAU/28));
 for(let i=0;i<28;i++){
   b.face(point(i,r),point(i+1,r),point(i+1,r+width),point(i,r+width),
     i<13?0xc6fffe:0x75cfea,'',1,1,1,1-.35*k-.36*fade)
 }
}
function spoon(b,age){
 if(age<=0)return;
 const rise=ease(age/2.71),scale=.23+.77*ease(age/1.28);
 const u=.038*sin(age*1.32),v=-.284+.305*rise+.023*sin(age*2);
 const a=.277*sin(age*1.55)+.40,c=cos(a)*scale,s=sin(a)*scale;
 const p=(x,y,h=0)=>shell(u+c*x+s*y,v+c*y-s*x,.018+h*scale);
 const edge=(i,k,h)=>p(k*.066*cos(i*PI/8),.106+k*.094*sin(i*PI/8),h);
 const centre=p(0,.106);
 const metal=[0x597392,0x7898b4,0xbfd7e1,0xf1fbfa,0xdff8fc,0xc0dfed,0x869eb5,0x6684a6];
 for(let j=0;j<16;j++){
   const A=edge(j,.86,.023),B=edge(j+1,.86,.023),C=edge(j,.49,.006),D=edge(j+1,.49,.006);
   b.face(centre,C,D,null,metal[(j+3)>>2],'',.83);
   b.quad(C,D,B,A,metal[j>>1],'',.87);
   b.quad(A,B,edge(j+1,1,.024),edge(j,1,.024),j<9?0xf7ffff:0xb9d7f1,'',1)
 }
 // Bevel the stem and flare the end of the handle.
 const stem=[[.023,.014],[-.042,.011],[-.153,.017],[-.196,.027],[-.222,.012]];
 for(let j=1;j<stem.length;j++){
   const [y,w]=stem[j-1],[z,q]=stem[j];
   for(const side of [-1,1])b.quad(p(0,y,.026),p(w*side,y,.011),p(q*side,z,.011),p(0,z,.026),
     side>0?0xa0c3d6:0xfdffff,'',.95)
 }
 glint(b,...p(-.046,.168,.031),scale*(.023+.009*sin(age*4)),0,0xffffff,0x8df2ff)
}
function echo(b,m,phase,elapsed){
 const o=orb(m);if(!o)return;
 b.frame(o.x,o.y,o.z,o.yaw);
 const pulse=Math.exp(-elapsed*6);
 b.glow(...shell(0,0),.16+pulse*.34,0x76fdff,.21+.74*pulse);
 if(!phase){
   const k=ease((elapsed-.19)/.46);
   if(k)glint(b,...shell(.063*k,.093*k,.014),(.068+.011*cos(elapsed*3))*k,0,0xeaffff,0x6ef6ff)
 }else{
   for(let j=0;j<3;j++)answer(b,elapsed-.12-.61*j,j);
   spoon(b,elapsed-1.13)
 }
}

// A small side trail on the undisturbed verge, leading to the existing
// granite outcrop at (8.23, -4.81) in outside.woodland. This path does not
// replace the longer hoof trail along the central bridleway.
const steps=[[5.68,-1.64],[5.76,-2.15],[6.32,-2.17],[6.53,-2.64],
             [7.11,-2.71],[7.22,-3.24],[7.73,-3.46],[7.75,-3.94]];
function print(b,x,z,g,age){
 const a=2.46,c=g*cos(a),s=g*sin(a);
 for(const side of [-1,1]){
   const p=(i,r,h)=>{const u=side*(.057+.046*r*cos(i*PI/4)),v=.133*r*sin(i*PI/4);
     return [x+u*c+v*s,.023+h*g,z+v*c-u*s]};
   for(let j=0;j<8;j++){
     const lo=p(j,1,0),hi=p(j+1,1,0);
     b.face(p(0,0,0),lo,hi,null,j<4?0x50647b:0x637b95);
     b.quad(lo,hi,p(j+1,1.22,.014),p(j,1.22,.014),j<4?0xf6fcff:0x94abc2)
   }
 }
 if(age<.91)b.glow(x,.067+age*.094,z,.176*g,0xd7ffff,1-age/.91)
}
function violet(b,x,z,j,age,g){
 const bloom=ease((age-.33)/.91),sway=.032*g*sin(2.4*age+.6*j);
 const X=x+sway,Y=.023+g*(.254+.081*cos(2.48*j)),Z=z-.035*g;
 b.beam(x,.019,z,X,Y,Z,.009*g,0x6ea74e,4,.29);
 for(const side of [-1,1]){
   const base=[x,.028,z],tip=[x+side*.149*g,Y*.56,z-.067*g];
   const mid=[x+side*.073*g,Y*.494,z-.041*g];
   for(const a of [-1,1])b.quad(base,[mid[0],mid[1]-.04*g,mid[2]+a*.051*g],tip,mid,
     side===a?0x74b545:0x438643,'',.19)
 }
 // Flowers face uphill and toward the path. Opening changes the angle of
 // the petals around each hinge, with a short delay after the stem emerges.
 const local=(u,v,h)=>[X+.69*u+.529*v-.494*h,Y+.682*h+.731*v,Z+.724*u-.504*v+.471*h];
 const r=g*(.104+.014*cos(j*2)),angle=1.28-1.12*bloom;
 const root=local(0,0,0);
 for(let k=0;k<5;k++){
   const a=k*TAU/5+.25*sin(j),c=cos(a),s=sin(a);
   const petal=(v,u,h)=>{const v1=r*v*cos(angle),u1=u*r*(.25+.75*bloom);
     return local(c*u1+s*v1,c*v1-s*u1,r*(h+v*sin(angle)))};
   const ridge=petal(.69,0,.08),top=petal(1.1,0,.06);
   const color=k===0||k===4?[0x7853df,0xb18aff]:k===1||k===3?[0xffdfc9,0xfff6ff]:[0xff9626,0xffd451];
   for(const side of [-1,1]){
     const edge=petal(.675,.458*side,.19),tip=petal(1,.306*side,.106);
     b.face(root,edge,ridge,null,color[side>0?1:0],'',.56);
     b.quad(edge,tip,top,ridge,color[side>0?1:0],'',.56)
   }
 }
 b.ball(...local(0,0,.019*g),.026*g,.023*g,.023*g,0xffda58,4,.89);
 if(age<1.56)b.glow(X,Y,Z,.19*g,0xffdd75,.33*sin(PI*age/1.56))
}
function track(b,m,phase,elapsed){
 b.frame(m.x,m.y,m.z,m.yaw);
 for(let i=0;i<steps.length;i++){
   const age=elapsed+.19-i*.507;
   if(age<=0)break;
   const [x,z]=steps[i];
   if(phase)violet(b,x,z,i,age,ease(age/.68));
   else print(b,x,z,ease(age/.31),age)
 }
}
export function secretMotion(b,m,t,cam){
 const q=t.secret;
 if(!q||m!==cam.zone||!matches(q.id,q.phase,m)||!Number.isFinite(q.sec)||!Number.isFinite(t.sec))return;
 const elapsed=t.sec-q.sec;
 if(elapsed<0)return;
 const {ox,oy,oz,a}=b;
 if(q.id==='meal')meal(b,m,t,q.phase,elapsed,cam);
 else if(q.id==='echo')echo(b,m,q.phase,elapsed);
 else track(b,m,q.phase,elapsed);
 b.frame(ox,oy,oz,a)
}
