// A shared physical cup, in two different settings. Its trigger is always
// local to the plinth. The clearing has only one opening at x=-4.7, so the
// activation radius never reaches somebody in a parallel passage.
const {cos,sin,PI,hypot}=Math;
const mazeCup={x:0,z:0},returnCup={x:-.92,z:-4.4};
export function cupAt(m){
 return m.id==='maze'?mazeCup:m.id==='graveyard'?returnCup:null
}
export function inReach(p){
 const c=cupAt(p.m);
 return !!c&&hypot(p.x-p.m.x-c.x,p.z-p.m.z-c.z)<=2.95
}
export function hitCup(p,x,y,h){
 if(!inReach(p))return false;
 const c=cupAt(p.m),dx=p.m.x+c.x-p.x,dz=p.m.z+c.z-p.z;
 const flat=dx*sin(p.yaw)+dz*cos(p.yaw),across=dx*cos(p.yaw)-dz*sin(p.yaw);
 const cy=cos(p.pitch),sy=sin(p.pitch),dy=-.23,depth=flat*cy+dy*sy;
 if(depth<=.08)return false;
 const scale=h/(2*Math.tan(p.fov/2)*depth);
 return Math.abs(x-scale*across)<scale*.48+12&&Math.abs(y-scale*(dy*cy-flat*sy))<scale*.64+14
}
export function portkey(b,m){
 const c=cupAt(m);
 if(!c)return;
 b.block(c.x,c.z,1.39,1.39);
 if(b.collisionOnly)return;
 if(m.id==='maze'){
   // Sunken compass rose. Its western ray leads back through the opening.
   const point=(i,r)=>[sin(i*PI/12)*r,.031,cos(i*PI/12)*r];
   for(let k=0;k<24;k++){
     b.quad(point(k,.18),point(k+1,.18),point(k+1,2.55),point(k,2.55),k%2?0xc5c7b6:0xb3b5a5,'stone');
     b.quad(point(k,2.56),point(k+1,2.56),point(k+1,2.74),point(k,2.74),0xb99959,'gold');
     if(!(k%3))b.face(point(k-.44,2.76),point(k+.44,2.76),point(k,k===18?4.14:3.39),null,0xdec782,'gold')
   }
 }
 const yaw=m.id==='maze'?PI/2:Math.atan2(c.x,c.z+6.6);
 b.frame(m.x+c.x,m.y,m.z+c.z,yaw);
 const black=0x393035,slate=0x686b76,gold=0xffc653,pale=0xffe4ad,silver=0xddebf3,ice=0x8be3ff;
 for(const [y,r,s,h,col] of [[.025,.79,.79,.09,black],[.115,.77,.62,.09,slate],[.205,.56,.46,.083,black],[.288,.45,.38,.46,slate],[.748,.4,.53,.094,black],[.842,.58,.57,.082,slate]]){
   b.cyl(0,y,0,r,s,h,col,10,'stone')
 }
 for(let k=0;k<10;k++){
   const a=(k+.5)*PI/5;
   b.beam(.43*sin(a),.261,.43*cos(a),.366*sin(a),.765,.366*cos(a),.036,0xc49e58,5)
 }
 const lathe=(u,r,h)=>[r*sin(u*PI/10),h,r*cos(u*PI/10)];
 // Continuous, fluted open vessel. A fine highlight at the lip,
 // alternating silver panels, inside wall and a luminous liquid surface.
 const shape=[[.242,.925,gold],[.247,.957,gold],[.188,.997,silver],[.073,1.061,pale],[.051,1.129,gold],[.108,1.165,silver],[.061,1.214,pale],[.063,1.295,gold],[.165,1.326,pale],[.236,1.409,silver],[.275,1.54,0x8cccef],[.296,1.684,silver],[.337,1.735,pale],[.342,1.765,gold],[.311,1.765,pale],[.278,1.715,0x76a6c1],[.224,1.564,0x477091]];
 for(let k=0;k<20;k++){
   for(let j=1;j<shape.length;j++){
     const [r,y]=shape[j-1],[R,Y,color]=shape[j];
     b.face(lathe(k,r,y),lathe(k+1,r,y),lathe(k+1,R,Y),lathe(k,R,Y),color,'',0,1,1,(k%2?.86:1)+.09*cos(k*PI/10))
   }
   b.face(lathe(k,.282,1.698),lathe(k+1,.282,1.698),[0,1.698,0],null,ice,'',1);
   if(!(k%2)){
     b.beam(...lathe(k,.166,1.326),...lathe(k,.246,1.41),.011,gold,4,0);
     b.beam(...lathe(k,.246,1.41),...lathe(k,.298,1.684),.011,gold,4,0);
     b.ball(...lathe(k,.278,1.53),.026,.047,.026,0x398fe3,4,1);
   }
 }
 for(let s of [-1,1]){
   const points=[[.244,1.407],[.348,1.414],[.431,1.493],[.497,1.671],[.482,1.749],[.405,1.812],[.348,1.77],[.37,1.719],[.413,1.746]];
   for(let i=1;i<points.length;i++){
     const [x,y]=points[i-1],[u,v]=points[i];
     b.beam(s*x,y,0,s*u,v,0,i>5?.017:.026,i%2?pale:gold,6,0);
   }
   b.beam(s*.281,1.595,0,s*.444,1.557,0,.022,gold,6,0);
 }
 b.frame(m.x,m.y,m.z,m.yaw);
}
export function portkeyLight(b,m,t){
 const c=cupAt(m);
 if(!c)return;
 const x=m.x+c.x,z=m.z+c.z;
 if(b.cam&&hypot(x-b.cam.x,z-b.cam.z)>10)return;
 b.frame(x,m.y,z);
 const u=t.sec;
 b.glow(0,1.74,0,.75+.11*sin(u*1.5),0x6cd9ff,.41+.08*cos(u*1.84));
 for(let j=0;j<12;j++){
   const f=(u*.32+j*.43)%1,r=.135+.217*f,k=2.7*u+3.65*j;
   b.glow(r*cos(k),1.71+f*1.35,r*sin(k),.036+.035*sin(PI*f),0xadf5ff,.97*sin(f*PI));
 }
 b.frame(m.x,m.y,m.z,m.yaw)
}
