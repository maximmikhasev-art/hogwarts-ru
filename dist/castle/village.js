// Elevations in room-local coordinates. Pilasters, sills and glazing sit inside
// the existing wall clearance. Projecting wooden hoods are above head height.
const styles={
 // Plaster / joinery / shop colour / slate / eaves / ridge / peak offset.
 honeydukes:[0xf7e7c9,0x234444,0xb34356,0x335452,7.3,11.4,.7],
 broomsticks:[0xe5c99e,0x462c27,0x742f27,0x573d3c,8.6,14.3,-1.2],
 hogshead:[0x938779,0x302427,0x5c4d35,0x303342,6.5,10.1,.15],
 joke:[0xe9b865,0x552f3d,0x61396b,0x58415f,7.1,13.9,1.3],
 tea:[0xf6d9bf,0x945152,0x9c465c,0x835262,6.8,10.6,0],
 post:[0xe7d5b9,0x303e41,0x2f595a,0x344758,8.6,12.8,-.7],
 borgin:[0x807875,0x23272e,0x374248,0x393848,8.36,12.9,.9],
 shack:[0x817467,0x403434,0x453e38,0x464449,7.14,12.8,-1.55]
};
const pair=[-1,1],gold=0xf3bd68,pale=0xf4e7c9,iron=0x2b2630,snow=0xe9f1f8;
export function shopfront(b,m,t){
 const id=m.id,cold=t.season==='winter';
 if(id==='hut')return logHouse(b,m,cold);
 if(!styles[id])return;
 const shack=id==='shack';
 const dark=id==='hogshead'||id==='borgin'||shack;
 const bright=id==='honeydukes'||id==='tea'||id==='joke';
 const [wall,wood,accent,roof,eave,ridge,peak]=styles[id];
 const rect=(x,y,z,w,h,c,tex='',light=0,ru=1,rv=1)=>b.quad(
  [x-w/2,y+h/2,z],[x+w/2,y+h/2,z],[x+w/2,y-h/2,z],[x-w/2,y-h/2,z],c,tex,light,ru,rv);
 const beam=(x,y,u,v,z,r,c)=>b.beam(x,y,z,u,v,z,r,c,4);
 const tri=(a,d,e,c,mat='')=>b.face(a,d,e,null,c,mat);
 // Open-backed wooden box with a raised edge visible from either side.
 function casing(x,y,w,h,z,d,c,tex='oak'){
   const l=x-w/2,r=x+w/2,hi=y+h/2,lo=y-h/2;
   rect(x,y,z,w,h,c,tex,0,Math.max(.65,w/3),Math.max(.6,h/2));
   for(let u of [l,r])b.quad([u,hi,z+d],[u,hi,z],[u,lo,z],[u,lo,z+d],wood,tex);
   b.quad([l,hi,z+d],[r,hi,z+d],[r,hi,z],[l,hi,z],c,tex);
   b.quad([l,lo,z+d],[r,lo,z+d],[r,lo,z],[l,lo,z],iron,tex)
 }
 function window(x,y,w,h,z,display=false){
   // A band of leaded lights above the shop displays.
   rect(x,y,z,w+.3,h+.34,wood,'oak');
   const tint=shack?0x463a2d:dark?0xbaa07d:0xffefcf;
   if(display){
    rect(x,y-h*.087,z-.012,w,h*.826,0xf7e2bb,'art:'+id,1);
    rect(x,y+h*.412,z-.017,w,h*.176,tint,'litPane',1,4,.5);
   }else rect(x,y,z-.012,w,h,tint,'litPane',1,w>1.5?2:1,1);
   for(let v of [-.5,.5]){
    const cap=y+h*v;
    if(h<=1.95){
      rect(x,cap,z-.088,w+.4,.14,wood,'oak');
      if(v<0)b.quad([x-w/2-.2,cap+.07,z],[x+w/2+.2,cap+.07,z],[x+w/2+.2,cap+.07,z-.088],[x-w/2-.2,cap+.07,z-.088],wood,'oak')
    }else casing(x,cap,w+.42,.14,z-.11,.13,display?accent:wood);
    if(cold&&v<0)rect(x,cap+.081,z-.12,w+.42,.056,snow);
    rect(x+v*w,y,z-.061,.122,h+.1,display?accent:wood,'oak');
   }
   if(shack){
    rect(x,y,z-.025,w,h,0x171518);
    for(let j=-2;j<=2;j++){
      const a=w*.56,Y=y+j*h*.189,v=.19*h/2,d=z-.08-.018*(j+2);
      const u=.064*Math.sin(17*j+x),e=j===-1?-.182:.039*Math.cos(14*j+x);
      b.quad([x-a,Y+u+v,d],[x+a,Y+e+v,d],[x+a,Y+e-v+.018,d],[x-a,Y+u-v+.02,d],j%2?0x7a614e:0x5e503f,'oak',0,1,.123);
      for(const q of pair)rect(x+q*w*.495,Y+(q<0?u:e),d-.008,.045,.045,iron)
    }
    if(h>2)beam(x-w*.5,y-.93,x+w*.5,y+.78,z-.169,.091,0x503728);
    return
   }
   const n=display?4:w>1.5?2:1;
   for(let i=1;i<n;i++)rect(x+w*(i/n-.5),y,z-.043,.062,h,wood);
   rect(x,y+(display?.32:.05)*h,z-.05,w,.066,wood);
   if(display){
    rect(x,y-h*.225,z-.051,w,.043,wood);
    rect(x,y+h*.59,z-.094,w+.44,.039,gold)
   }
 }
 function entry(){
   for(const s of pair){
    const x=s*1.772;
    casing(x,1.56,.31,3.12,-7.185,.18,wood);
    casing(x,.255,.34,.51,-7.219,.2,accent);
    casing(x,3.01,.345,.194,-7.22,.2,dark?0x86735c:gold);
    const p=(a,r)=>[s*Math.sin(a)*r,3.02+Math.cos(a)*(r-.35),-7.143];
    for(let i=0;i<7;i++){
     const u=i*Math.PI/14,v=(i+1)*Math.PI/14;
     b.quad(p(u,1.6),p(v,1.6),p(v,1.95),p(u,1.95),i%2?accent:wood,'oak');
     const band=(a,r)=>{const v=p(a,r);v[2]-=.016;return v};
     b.quad(band(u,1.60),band(v,1.60),band(v,1.666),band(u,1.666),dark?0xa18f72:gold)
    }
    // Lanterns on scrolled brackets, clear of the door and the user's eye.
    if(!shack&&id!=='hogshead'){
     const X=s*2.24,Z=-7.55;
     b.beam(X,3.91,-7.044,X,3.91,Z,.052,iron,4);
     b.beam(X,3.92,Z,X,3.61,Z,.032,iron,3);
     b.cyl(X,3.029,Z,.123,.217,.5,0xffce74,4,'',1);
     b.cyl(X,3.529,Z,.272,.062,.16,iron,4);
     b.cyl(X,2.91,Z,.04,.175,.124,iron,4);
     b.glow(X,3.22,Z-.12,1.13,0xff8738,.78)
    }
   }
   if(shack||id==='hogshead')return;
   casing(0,5.134,5.79,1.078,-7.287,.27,wood);
   rect(0,5.13,-7.307,5.59,.982,0xffe8c6,'sign:'+m.name,1);
   b.box(0,5.763,-7.308,6.03,.178,.72,accent,0,'oak');
   if(cold)rect(0,5.877,-7.682,6.02,.08,snow)
 }
 const mat=shack?'oak':dark?'stone':'cloth';
 // Projecting timber upper storeys with continuous backs and side returns.
 for(let s of pair){
  rect(s*4.3,eave/2,-7.022,5.4,eave,wall,mat,0,1.36,1.7);
  rect(s*4.3,.37,-7.052,5.4,.74,dark?0x675c56:0xa29586,'stone',0,1.9,.35);
  const a=s*7.024;
  b.quad([a,eave,-7],[a,eave,7],[a,0,7],[a,0,-7],wall,'stone',0,4,2);
  casing(s*6.782,eave*.5,.345,eave,-7.15,.2,wood);
  casing(s*2.07,eave*.5,.19,eave,-7.115,.14,wood);
 }
 rect(0,(eave+4.25)/2,-7.024,3.22,eave-4.25,wall,mat);
 rect(0,(eave+6.51)/2,7.02,14,eave-6.51,wall,mat);
 // Cover narrow alleys between houses with paving and a high rear fence.
 for(const q of pair){
   const X=7.5*q;
   b.quad([X-.506,.01,-7],[X+.506,.01,-7],[X+.506,.01,7],[X-.506,.01,7],cold?snow:0x786457,cold?'snow':'floor',0,.4,4);
   b.box(X,1.18,2.45,1.016,2.36,.13,0x6e5141,0,'oak');
   b.box(X,2.4,2.45,1.016,.129,.173,cold?snow:wood)
 }
 const home=shack||id==='hogshead',W=home?2.64:3.72;
 for(const s of pair){
  const x=s*4.455;
  if(id==='hogshead')bay(b,x,cold);
  else {
   window(x,2.29,W,home?2.21:2.67,-7.083,!home);
   if(!home)merchandise(b,id,x,wood,accent)
  }
  for(const k of pair){
   const u=x+k*(W*.5+.33);
   if(shack) {
    rect(u+k*.17,2.29,-7.12,.588,2.32,wood,'oak');
    for(let y of [1.55,3.08])rect(u+k*.17,y,-7.17,.64,.135,iron);
   }else if(!home){
    rect(x+k*.9,.59,-7.094,1.76,.85,accent,'oak');
    rect(x+k*.9,.59,-7.121,1.45,.57,wood,'oak');
    rect(x+k*.9,.59,-7.143,1.37,.495,accent,'oak')
   }
  }
  if(bright){
   const a=x-2.09;
   for(let j=0;j<9;j++){
    const L=a+j*.464,R=L+.465,c=j%2?pale:accent;
    b.quad([L,4.621,-7.06],[R,4.621,-7.06],[R,3.947,-8.192],[L,3.947,-8.192],c,'cloth');
    if(id==='tea'){
      for(let n=0;n<6;n++){
        const p=i=>[L+.232-.233*Math.cos(i*Math.PI/6),3.93-.241*Math.sin(i*Math.PI/6),-8.193];
        tri([L+.232,3.95,-8.192],p(n),p(n+1),c,'cloth')
      }
    }else b.quad([L,3.947,-8.192],[R,3.947,-8.192],[R-.063,3.7,-8.199],[L+.063,3.7,-8.199],c,'cloth')
   }
  }else{
   casing(x,3.963,W+.68,.196,-7.325,.32,wood);
   if(cold)rect(x,4.084,-7.35,W+.69,.08,snow)
  }
  if(!shack){
   // Each pair of scissor braces carries the edge of the jettied upper floor.
   for(let u of pair)beam(x+u*1.84,4.23,x+u*.51,5.88,-7.136,.137,wood);
   window(x,5.096,1.17,1.18,-7.044)
  }
 }
 entry();
 if(shack)abandoned(b,cold);else if(id==='hogshead')boar(b,cold);

 casing(0,6.166,14.17,.35,-7.34,.38,wood);
 const roofCol=cold?snow:roof,roofMat=cold?'snow':'slate';
 {
  const high=eave>7.3;
  if(high){
   for(let i=-2;i<3;i++)window(i*2.62,(6.35+eave)*.5,1.12,eave-6.78,-7.06);
   for(let i=-3;i<3;i++)rect((i+.5)*2.62,(6.35+eave)*.5,-7.14,.171,eave-6.35,wood,'oak')
  } else {
   for(let i=-5;i<=5;i++){
    const x=i*1.19;
    rect(x,(6.211+eave)*.5,-7.115,.135,eave-6.211,wood,'oak')
   }
  }
  casing(0,eave,14.47,.27,-7.335,.32,wood);
  // The ridge is intentionally displaced on some roofs.
  for(let z of [-7.24,7.024])tri([peak,ridge,z],[-7,eave,z],[7,eave,z],wall,mat);
  for(let s of pair){
   let x=s*7.61,h=eave-(ridge-eave)*.61/(7-peak*s);
   b.quad([peak,ridge,-7.88],[peak,ridge,7.48],[x,h,7.48],[x,h,-7.88],roofCol,roofMat,0,6,3);
   b.quad([peak,ridge,-7.93],[x,h,-7.93],[x,h-.27,-7.93],[peak,ridge-.29,-7.93],wood,'oak',0,4,.25);
   b.quad([peak,ridge-.27,-7.94],[x,h-.27,-7.94],[x,h-.13,-7.23],[peak,ridge-.13,-7.23],wood,'oak',0,3,.25);
   beam(peak,ridge-.189,x,h-.183,-7.965,.061,dark?wood:gold);
   rect(peak+s*.163,(ridge+eave-.18)/2,-7.332,.208,ridge-eave-.18,wood,'oak');
   beam(peak+s*3.557,eave+.008,peak+s*.35,eave+.64*(ridge-eave),-7.35,.13,wood);
   b.beam(x,h,-7.97,x,h,7.47,.219,wood,4);
   if(cold){
    beam(peak,ridge+.064,x,h+.064,-7.98,.128,snow);
    for(let i=0;i<6;i++){
      let u=.43+i*.103,xx=peak+(x-peak)*u,y=ridge+(h-ridge)*u;
      tri([xx-.049,y,-8.052],[xx+.05,y,-8.052],[xx,y-.32-.41*((i*7)%4)/3,-8.03],snow)
    }
   }
  }
  const G=eave+(ridge-eave)*.347;
  if(id==='broomsticks')brooms(b,peak,G);
  else if(id==='post')dovecote(b,peak,G,cold);
  else if(id==='tea')teapot(b,peak,G);
  else if(id==='honeydukes'||id==='joke')pinwheel(b,peak,G,id==='joke');
  else window(peak,G,1.27,Math.min(1.9,(ridge-eave)*.44),-7.42);
  b.beam(peak,ridge,-8.1,peak,ridge,7.73,.224,wood,4);
  if(id==='joke'){
   b.beam(peak,ridge,-7.96,peak,ridge+2,-7.96,.066,iron,4);
   b.cyl(peak,ridge+1.91,-7.96,.173,0,.49,gold,5);
   tri([peak,ridge+1.78,-7.96],[peak+1.55,ridge+1.43,-7.91],[peak,ridge+1.09,-7.96],accent)
  }
 }
 roofIdentity(b,id,peak,eave,ridge,wood,cold);
 const chX=(peak>0?-1:1)*4.15;
 const chY=id==='hogshead'?ridge+.8:ridge-.31;
 b.box(chX,(chY+6.54)*.5,-2.93,1.38,chY-6.54,1.265,shack?0x765961:0x916e59,0,'stone');
 b.box(chX,chY,-2.93,1.56,.23,1.43,wood,0,'stone');
 for(const d of pair){
  const xx=chX+d*.345,h=.658+d*.09;
  b.cyl(xx,chY+.105,-2.93,.316,.246,h,0xa05c4a,5,'brick');
  b.cyl(xx,chY+h+.099,-2.93,.316,.321,.15,iron,5)
 }
}


// I.8 and IV.13: the forester lives in a log cabin. Use a half-round
// profile on each timber so raking light and shadow follow the logs.
function logHouse(b,m,cold){
 const oak=0x744325, sap=0xb67b44,trim=0x493022,brass=0xba8046;
 const roof=cold?snow:0x705034,skin=cold?'snow':'slate';
 const post=(x,y,z,w,h,d,c)=>b.box(x,y,z,w,h,d,c,0,'oak');
 const line=(x,y,z,X,Y,Z,r,c)=>b.beam(x,y,z,X,Y,Z,r,c,6);
 const side=(s)=>b.frame(m.x||0,m.y||0,m.z||0,(m.yaw||0)+s*Math.PI/2);
 function pane(x){
   const y=2.32;
   post(x,y,-7.152,2.22,2.35,.105,trim);
   for(let i=0;i<3;i++)for(let j=0;j<3;j++){
    const u=x+(i-1)*.641,v=y+(j-1)*.68;
    b.quad([u-.288,v+.309,-7.214],[u+.288,v+.309,-7.214],[u+.288,v-.309,-7.214],[u-.288,v-.309,-7.214],
      j===0?0xfbb559:j===1?0xfad98b:0xd8b579,'cloth',1)
   }
   for(const s of pair){
     post(x+s*1.02,y,-7.201,.108,2.14,.082,sap);
     post(x,y+s*1.05,-7.2,2.32,.123,.132,sap);
     post(x+s*1.444,y,-7.174,.665,2.04,.134,s<0?0x536552:0x556c5c);
     for(let j=-1;j<=1;j++)post(x+s*1.444+j*.202,y,-7.239,.015,2.03,.012,trim);
     for(const k of pair){
       const u=x+s*1.38,v=y+k*.67;
       post(u,v,-7.251,.53,.092,.039,0x342f29);
       b.ball(u+.138*s,v,-7.281,.046,.046,.033,brass,5)
     }
   }
   for(const s of pair){
     // Folded curtains gathered against the jamb.
     for(let i=0;i<5;i++){
       const knot=v=>[x+s*(.932-.041*v),2.019,-7.223-.009*(v%2)];
       const edge=(v,top)=>[x+s*(.935-(top?.116:.078)*v),top?3.305:1.367,-7.223-.009*(v%2)];
       for(const top of [false,true])b.quad(edge(i,top),edge(i+1,top),knot(i+1),knot(i),i%2?0x963c33:0xb56341,'cloth')
     }
   }
   post(x,1.17,-7.221,2.44,.166,.289,oak);
   if(cold)b.box(x,1.29,-7.309,2.39,.086,.158,snow);
 }
 for(let i=0;i<4;i++){
   side(i);
   const door=i%2===0;
   post(0,5.38,-7.014,14,2.26,.018,trim);
   for(const s of pair){
     post(s*(door?4.3:3.5),2.126,-7.013,door?5.4:7,4.252,.019,trim);
     b.box(s*(door?4.3:3.5),.252,-7.08,door?5.4:7,.504,.151,0x928176,0,'stone')
   }
   for(let j=0;j<16;j++){
     const h=.379,y=.506+j*h,d=.142+(j%3)*.006,c=[0xa76c3d,0x9c6941,0xb27c4d,0xb17649,0x955a37][(2*j+i)%5];
     const u=7.09+(i+j)%2*.126;
     for(const s of pair){
       const x=s*u,l=s*(door&&j<10?1.6:0);
       const profile=[[0,.028],[.19,d*.82],[.66,d],[.935,.057]];
       for(let k=0;k<3;k++){
         const [v,z]=profile[k],[v1,z1]=profile[k+1];
         b.face([l,y+h*v1,-7-z1],[x,y+h*v1,-7-z1],[x,y+h*v,-7-z],[l,y+h*v,-7-z],c,'oak',0,(u-Math.abs(l))/2,.105,[.65,1,1.14][k]);
       }
       if((i+j)%2) {
         // Cross-cut ends lap the logs around the corner.
         const end=(a,r)=>[x,y+.18+r*Math.cos(a),-7.02+r*Math.sin(a)];
         for(let k=0;k<8;k++)b.face(end(k*Math.PI*.25,.176),end((k+1)*Math.PI*.25,.176),end(0,0),null,k%4?0xc48d55:0xa87042)
       }
     }
   }
   if(!door){pane(-3.5);pane(3.5);continue}
   if(i===0){pane(-4.455);pane(4.455)}
   const z=-7.158;
   for(const s of pair){
     post(1.766*s,2.15,z,.355,4.3,.272,trim);
     post(1.714*s,2.15,z-.145,.084,4.3,.064,sap);
     for(const y of [.36,3.79])post(1.77*s,y,z,.467,.21,.357,iron);
     line(1.721*s,3.22,z, .805*s,4.303,z,.147,trim);
     if(i===0){
       const x=s*2.27;
       line(x,3.647,z,x,3.647,z-.69,.046,iron);
       line(x,3.414,z,x,3.647,z-.435,.042,iron);
       line(x,3.672,z-.643,x,3.315,z-.643,.032,iron);
       b.cyl(x,2.755,z-.643,.166,.188,.514,0xffc771,6,'',1);
       b.cyl(x,3.269,z-.643,.263,.026,.177,iron,6);
       b.cyl(x,2.61,z-.643,.038,.208,.145,iron,6);
       for(const k of pair)line(x+k*.142,2.731,z-.752,x+k*.16,3.31,z-.752,.023,iron);
       b.glow(x,3.07,z-.75,1.34,0xff973d,.82)
     }
   }
   post(0,4.363,z,4.24,.373,.341,trim);
   post(0,4.288,z-.207,4.15,.066,.101,sap);
   for(const s of pair)b.ball(s*1.73,4.375,z-.164,.085,.085,.061,brass,6);
   if(i===0) {
     // The pair of overshoes hanging from pegs above the front door.
     for(const s of pair){
       const x=.247*s;
       line(x,5.29,z,x,5.29,z-.38,.046,sap);
       b.cyl(x,4.616,z-.331,.14,.173,.649,0x36413d,8);
       b.cyl(x,5.176,z-.331,.184,.184,.083,0x172222,8);
       b.ball(x+.074*s,4.682,z-.373,.239,.136,.193,0x465149,8);
       b.ball(x+.162*s,4.648,z-.397,.224,.091,.186,0x27332d,8);
       b.box(x+.122*s,4.571,z-.35,.541,.063,.35,0x1f1c1a);
     }
     // Shelter projects over the threshold; heavy braces land on the jambs.
     for(const s of pair){
       const w=3.037*s;
       b.quad([0,6.405,-7.15],[w,5.17,-7.15],[w,5.03,-8.932],[0,6.25,-8.932],roof,skin,0,1.3,.67);
       b.quad([0,6.312,-7.14],[w,5.081,-7.14],[w,4.94,-8.932],[0,6.158,-8.932],trim,'oak');
       line(0,6.155,-8.934,w,4.94,-8.934,.131,trim);
       line(s*1.792,3.906,z-.17,s*1.792,5.27,-8.806,.124,trim);
       line(s*1.79,5.302,z,s*1.79,5.302,-8.955,.113,oak)
     }
   }
 }
 side(0);
 for(const s of pair){
   // A compact hipped roof with a wide overhang, supported by projecting rafters.
   const eave=6.38,top=11.86;
   b.quad([-3.88,top,.54],[3.88,top,.54],[7.82,eave,7.78*s],[-7.82,eave,7.78*s],roof,skin,0,4.54,3.46);
   b.face([3.88*s,top,.54],[7.82*s,eave,7.78],[7.82*s,eave,-7.78],null,roof,skin,0,2.3,3.69);
   for(const q of pair)line(3.88*s,top,.54,7.82*s,eave,7.78*q,.153,cold?snow:trim);
   post(0,6.296,7.735*s,15.68,.322,.261,trim);
   post(7.73*s,6.296,0,.26,.322,15.46,trim);
   for(let j=-5;j<=5;j++)post(j*1.324,6.143,7.484*s,.158,.19,.99,oak);
   if(cold)post(0,6.49,7.762*s,15.61,.133,.284,snow)
 }
 post(0,11.886,.54,7.85,.269,.394,cold?snow:oak);
 // The stack rises above the stone hearth in the back left corner.
 b.box(-4.069,8.783,5.983,1.225,4.72,1.33,0xa3977f,0,'stone');
 for(let y of [10.45,11.08])b.box(-4.069,y,5.983,1.427,.327,1.54,0x796550,0,'stone');
 b.cyl(-4.069,11.184,5.983,.497,.411,.87,0x964e32,8,'brick');
 b.cyl(-4.069,12.008,5.983,.53,.53,.137,cold?snow:0x72371f,8);
}

// V.16. The inn is identified by an old board hung from rusty brackets.
// A weathered, painted boar relief replaces the generic title panel.
function boar(b,cold){
 const rust=0x754331;
 for(const s of pair){
   const x=s*1.053;
   b.beam(x,6.167,-7.14,x,6.167,-8.09,.057,rust,6);
   b.beam(x,5.647,-7.21,x,6.17,-7.85,.049,rust,4);
   b.beam(x,6.17,-7.93,x,5.76,-7.93,.044,rust,6)
 }
 for(let i=0;i<5;i++){
   const v=4.244+i*.336;
   b.box(.048*Math.cos(i),v,-7.943,2.772+.081*Math.sin(28*i),.329,.116,i%2?0x82613e:0x63482f,0,'oak')
 }
 for(const s of pair){
   b.box(s*1.09,4.908,-8.013,.091,1.668,.025,rust);
   for(let j=0;j<5;j++)b.ball(s*1.09,4.263+.334*j,-8.044,.037,.037,.023,iron,4)
 }
 const shape=(coords,z,c)=>{
   for(let j=1;j<coords.length-1;j++)b.face([...coords[0],z],[...coords[j],z],[...coords[j+1],z],null,c)
 };
 shape([[-1.017,4.519],[.99,4.64],[.847,4.23],[-.867,4.331]],-8.039,0xc7b797);
 shape([[-.785,4.959],[-.04,5.389],[.297,5.688],[.843,5.359],[.657,4.735],[.202,4.532],[-.741,4.647]],-8.061,0x342522);
 shape([[.015,5.178],[-.216,5.61],[.214,5.407]],-8.064,0x51352c);
 shape([[-.88,5.034],[-.632,4.965],[-.688,4.637],[-.901,4.79]],-8.093,0x945843);
 shape([[-.598,4.728],[-.572,5.098],[-.447,4.755]],-8.112,0xeeddb6);
 shape([[.021,4.656],[.18,4.612],[.123,4.302]],-8.088,0x91332e);
 b.ball(-.19,5.086,-8.094,.085,.057,.027,gold,6);
 if(cold)b.box(0,5.81,-7.938,2.79,.127,.163,snow)
}
function bay(b,x,cold){
 const v=[[-1.91,-7.037],[-1.108,-7.246],[0,-7.246],[1.108,-7.246],[1.91,-7.037]];
 for(let i=0;i<4;i++){
   const [l,a]=v[i],[r,d]=v[i+1];
   const p=(t,y,z=0)=>[x+l+t*(r-l),y,a+t*(d-a)+z];
   b.quad(p(0,3.77),p(1,3.77),p(1,.98),p(0,.98),0x725744,'litPane',1);
   b.quad(p(0,.98),p(1,.98),p(1,.28),p(0,.28),0x57453c,'oak');
   b.quad(p(0,3.766,-.102),p(1,3.766,-.102),p(1,4.28,.024),p(0,4.28,.024),cold?snow:0x54423b,'slate');
   for(let j=0;j<9;j++) {
     const u=j/9,lo=j=>3.1-.42*Math.sin(j*1.27+i*2.613)-.15*Math.cos(j*3.1+i);
     b.quad(p(u,3.71,-.011),p(u+1/9,3.71,-.011),p(u+1/9,lo(j+1),-.011),p(u,lo(j),-.011),0x433a31,'stone');
     b.quad(p(u,1.026,-.011),p(u+1/9,1.026,-.011),p(u+1/9,2.92-lo(j+1)*.523,-.011),p(u,2.92-lo(j)*.523,-.011),0x39332a,'stone')
   }
   for(const t of [0,1])b.beam(...p(t,.272),...p(t,3.77),.073,0x33251f,4);
   for(const y of [.973,2.56,3.73])b.beam(...p(0,y),...p(1,y),.056,0x382922,4)
 }
}
// III.14. Loose shutters, a dilapidated fence and brambles. The central
// walkway remains available as a deliberate shortcut to the interior.
function abandoned(b,cold){
 const wood=0x594735;
 b.box(0,4.625,-7.224,4.17,.29,.345,wood,0,'oak');
 for(const s of pair){
   b.beam(s*1.76,3.98,-7.383,s*.45,5.923,-7.363,.142,wood,4);
   for(const y of [.412,.84])b.beam(s*2.207,y,-7.173,s*6.87,y+.18,-7.161,.066,wood,4);
   for(let i=0;i<17;i++){
     const x=s*(2.364+i*.27),w=.106,h=1.013+.21*Math.sin(i*7.13)+i*.011;
     const X=x+.214*Math.sin(i*6.89+s),z=-7.22-.007*Math.cos(i);
     if(i%7!==3){
       b.quad([x-w,.01,z],[x+w,.01,z],[X+w,h,z],[X-w,h,z],wood,'oak');
       b.face([X-w,h,z],[X+w,h,z],[X,h+.192,z],null,wood)
     }
     for(let j=-2;j<=2;j++){
       b.face([x-.056,.01,z-.012],[x+.061,.01,z-.012],[x+.235*j,.36+.528*Math.abs(Math.sin(i*9+j*.76)),z-.048],null,cold?0x987756:j%2?0x575d38:0x465134)
     }
   }
   const points=[[6.566,.174],[6.386,1.649],[6.921,2.893],[6.424,4.367],[5.403,4.913],[4.792,6.172],[3.273,6.853]];
   for(let i=1;i<points.length;i++){
     const [a,h]=points[i-1],[x,y]=points[i];
     b.beam(s*a,h,-7.291,s*x,y,-7.34,.112-i*.012,0x372720,6);
     b.beam(s*x,y,-7.34,s*(x-.65),y+.21,-7.35,.047,wood,4);
     b.beam(s*(x-.65),y+.21,-7.35,s*(x-.893),y+.67,-7.37,.026,wood,4);
     if(!cold)for(let j=0;j<8;j++) {
       const u=s*(x-j*.11),v=y+.33*Math.sin(j*4.25);
       b.face([u-.174,v,-7.392],[u+.112,v+.077,-7.392],[u,v-.267,-7.411],null,j%2?0x536242:0x3b4728)
     }
   }
   for(let i=0;i<9;i++){
     const a=s*(.44+i*.721),h=6.01-.65*Math.abs(Math.sin(1.2*i));
     b.face([a,6.27,-7.163],[a+.193,6.27,-7.163],[a+.261,h,-7.163],null,0x4b3d32,'oak')
   }
 }
}
// Reliefs project from the display backing and sit behind the lead bars.
// An outdoor visitor can approach the glazing but cannot walk into the stock.
function merchandise(b,id,x,wood,accent){
 const shades=[0xe8778d,0x67b48f,0xeab84b,0x7654a2,0xd65842,0x52a6bf];
 if(id==='tea'){
   for(const s of pair){
     for(let i=0;i<6;i++){
       const point=(j,v)=>[x+s*(1.796-j*(v===0?.162:v===1?.052:.105)),[3.093,1.847,1.061][v],-7.134-.011*(j%2)];
       for(let v=0;v<2;v++)b.quad(point(i,v),point(i+1,v),point(i+1,v+1),point(i,v+1),i%2?0xeaa9a6:0xffdfc9,'cloth')
     }
     const X=x+1.653*s;
     for(const k of pair)b.face([X,1.84,-7.18],[X+.269*k,1.996,-7.18],[X+.269*k,1.662,-7.18],null,accent);
     b.ball(X,1.821,-7.193,.088,.087,.07,gold,5)
   }
   return
 }
 if(id==='broomsticks'){
   for(const s of pair){
    const a=x+s*1.285;
    for(const k of [-1,0,1]){
      const y=1.095,h=k===0?.505:.344;
      b.cyl(a+k*.225,y,-7.147,.086,.081,h,0xeac784,6);
      b.cyl(a+k*.225,y+h,-7.147,.025,.001,.121,0xffb342,5,'',1);
    }
    b.glow(a,1.62,-7.23,.766,0xffa84d,.58)
   }
   return
 }
 if(id==='post'){
   for(let j=0;j<4;j++){
     const a=x+(j-1.5)*.893,z=-7.136,y=1.039+(j%2)*.133;
     b.box(a,y,z,.787,.098,.207,shades[j+(x>0?2:0)]);
     if(j%2)for(const s of pair)b.box(a+s*.27,1.057,z,.05,.139,.088,wood);
     owl(b,a,y+.048,z,j,.92)
   }
   return
 }
 if(id==='borgin'){
   // VI.6, VI.12. The opal necklace in the front window.
   const chain=u=>[x+.752*u,1.992+1.062*u*u,-7.179];
   for(let i=-9;i<9;i++){
     b.beam(...chain(i/9),...chain((i+1)/9),.016,0xb9a56b,4);
     if(x>0)b.ball(...chain(i/9),.059,.077,.034,i%2?0x9ebac1:0xe4edeb,5)
   }
   if(x>0)b.ball(x,1.872,-7.198,.099,.126,.044,0x98d3d8,7);
   else for(let j=-3;j<=3;j++)b.beam(x+j*.477,.93,-7.206,x+j*.477,3.623,-7.206,.034,iron,4)
 }
 for(let i=0;i<7;i++){
   const a=x+(i-3)*.482,z=-7.144,c=shades[(i+(x<0?1:4))%6],h=.284+.207*Math.sin(i*4.62+x)**2;
   if(id==='borgin'){
     if(i%3){
       b.cyl(a,1.042,z,.112,.134,h,i%2?0x253d3a:0x604237,7,'glass');
       b.cyl(a,1.042+h,z,.138,.044,.121,0x50625a,7);
       b.cyl(a,1.153+h,z,.055,.059,.117,0x977856,7);
       b.box(a,1.046+h/2,z-.116,.159,.115,.023,0xb8a071,0,'paper')
     }else{
       b.ball(a,1.255,z,.167,.165,.111,0xc1af92,7);
       b.box(a,1.122,z-.058,.192,.128,.114,0xc9b79c);
       for(const q of pair)b.ball(a+q*.072,1.227,z-.098,.051,.054,.024,0x221f20,5)
     }
   }else if(id==='joke'){
     b.box(a,1.042+h/2,z,.398,h,.158,c,0,'paper');
     b.box(a,1.04+h,z,.444,.081,.18,shades[5-i%6]);
     b.box(a,1.078+h/2,z,.057,h+.092,.188,gold);
     for(let j=0;j<5;j++){
       const p=(t,u)=>[a+u*Math.cos(t),1.042+h/2+u*Math.sin(t),z-.101];
       b.face(p(j*1.257,.142),p(j*1.257+2.514,.142),p(j*1.257+5.028,.142),null,pale)
     }
   }else{
     // Confectioners' jars, sweets and brass knobs.
     b.cyl(a,1.058,z,.153,.157,h,c,8,'cloth');
     b.cyl(a,1.058+h,z,.176,.083,.068,gold,7);
     b.ball(a,1.146+h,z,.052,.043,.052,wood,4);
     b.box(a,1.044+h/2,z-.134,.179,.117,.025,pale,0,'paper');
     b.box(a,1.044+h/2,z-.151,.117,.023,.016,accent)
   }
 }
}
function owl(b,x,y,z,i,k){
 // Rest on the actual perch. A bird's size, tilt and pose are independent
 // of the height of the neighbouring perch. The upper roost has deep sills.
 const pattern=(i+(x>0?2:0)+(z< -7.6?1:0))%5;
 const coat=[0x8d6852,0xbb9977,0xe5d8bf,0x56463e,0xa08c86][pattern];
 const cream=[0xebcca0,0xffeac6,0xf8f4ec,0xbf9c7b,0xe9dec6][pattern];
 const stripe=[0x543629,0x704734,0x917f6a,0x322623,0x54463e][pattern];
 const {sin,cos,PI}=Math,turn=[-.28,.227,-.112,.381,-.281][pattern];
 const tilt=[-.098,.066,.004,.153,-.123][pattern],sleep=pattern===3;
 const t=k*[.97,.913,1.124,1.03,.986][pattern],a=cos(turn),c=sin(turn),u=cos(tilt),v=sin(tilt);
 const P=(r,h,d)=>[x+r*t,y+h*t,z+d*t];
 const head=(r,h,d)=>P(a*(r*u-h*v)+c*d,.565+r*v+h*u-.052*sleep,-.033-c*(r*u-h*v)+a*d);
 const rows=(Q,levels,n=9)=>{
   let last;
   for(const [h,w,r,col] of levels){
     const row=Array.from({length:n},(_,j)=>Q(w*sin(2*PI*j/n),h,r*cos(2*PI*j/n)));
     if(last)for(let j=0;j<n;j++){
       const m=(j+1)%n;
       b.face(last[j],last[m],row[m],row[j],col,'',0,1,1,.881-.17*cos((j+.4)*2*PI/n));
     }
     last=row;
   }
 };
 rows(P,[[.051,.061,.034],[.123,.143,.086,coat],[.242,.198,.142,cream],[.39,.201,.144,cream],[.49,.152,.11,cream],[.508,.063,.047,coat]]);
 rows(head,[[-.155,.075,.054],[-.084,.184,.126,coat],[.03,.213,.154,coat],[.109,.177,.131,coat],[.151,.093,.074,coat],[.16,.002,.004,coat]]);
 for(const s of pair){
   // Nested discs and one dark rim replace a stack of intersecting spheres.
   const eye=(j,r,d)=>{
     const q=.088+r*sin(j*PI/5);
     return head(s*q,.004+r*1.09*cos(j*PI/5),d+q*q*1.77)
   };
   for(let j=0;j<10;j++){
     b.quad(eye(j,.095,-.151),eye(j+1,.095,-.151),eye(j+1,.077,-.176),eye(j,.077,-.176),j<4?stripe:coat);
     b.face(eye(j,.077,-.176),eye(j+1,.077,-.176),eye(j,0,-.177),null,cream);
     if(!sleep){
       b.quad(eye(j,.048,-.182),eye(j+1,.048,-.182),eye(j+1,.028,-.189),eye(j,.028,-.189),0xd18d3d);
       b.face(eye(j,.028,-.189),eye(j+1,.028,-.189),eye(j,0,-.19),null,0x201b20);
     }
   }
   if(sleep)for(let j=-2;j<2;j++){
     const p=(q,h)=>head(s*(.088+.023*q),-.018+.005*q*q+h,-.188);
     b.quad(p(j,0),p(j+1,0),p(j+1,.007),p(j,.007),stripe);
   }else b.quad(eye(1,.022,-.193),eye(2,.018,-.193),eye(2,.004,-.193),eye(0,.011,-.193),0xfff9d6);
   if(pattern===0||pattern===4){
     b.face(head(s*.065,.118,-.087),head(s*.194,.055,-.05),head(s*.211,.216,.018),null,stripe);
     b.face(head(s*.188,.082,.049),head(s*.194,.055,-.05),head(s*.211,.216,.018),null,coat);
   }
   // Fold the primaries down the sides and hook the feet over the rail.
   for(let j=0;j<6;j++){
     const l=j/5,h=.491-.052*l;
     const p=P(s*(.174-.069*l),h,-.094+.145*l),q=P(s*(.242-.02*l),.347,-.091+.177*l);
     const r=P(s*(.127-.031*l),.073-.043*l,.031+.116*l);
     b.face(p,q,r,null,j%2?coat:stripe);
     b.quad(q,P(s*.169,.217,-.079+.176*l),r,P(s*(.156-.053*l),.094-.032*l,.018+.196*l),j%2?stripe:coat);
   }
   b.cyl(...P(.076*s,.015,-.02),.032*t,.029*t,.113*t,0xc49246,5);
   for(let j=-1;j<=1;j++){
     const toe=u=>P((.078+j*.026+u)*s,.047,-.027);
     b.face(toe(-.024),toe(.024),P((.077+j*.032)*s,.006,-.113),P((.058+j*.032)*s,.005,-.098),0xdba14e);
   }
   b.face(head(s*.036,-.021,-.163),head(0,-.008,-.197),head(0,-.099,-.194),null,s<0?0xb5783a:0xd99b4a);
 }
 for(let j=-1;j<=1;j++)for(let i=0;i<3;i++){
   const q=j*.069,h=.364-i*.078-.018*(j%2);
   const d=-[.151,.151,.14][i]+.009*Math.abs(j);
   b.face(P(q-.023,h,d),P(q,h-.013,d-.007),P(q+.023,h,d),P(q,h-.036,d+.006),coat);
 }
}

// Hand-made gable details are readable from the other end of the street.
function brooms(b,x,y){
 for(const j of [-1,0,1]){
   const p=(a,h)=>[x+j*h*.617+a,y+h+.27,-7.581+j*.101];
   b.beam(...p(0,1.413),...p(0,-.931),.082,0x4b2b21,6);
   b.beam(...p(0,-.69),...p(0,-1.631),.195,0x512616,7);
   for(let k=-3;k<=3;k++)b.beam(...p(.019*k,-.608),...p(.103*k,-1.611+Math.abs(k)*.03),.064,k%2?0x9f5323:0x713c1f,4);
   b.beam(...p(-.183,-.809),...p(.183,-.809),.082,gold,4)
 }
}
function dovecote(b,x,y,cold){
 const c=0x313b3b;
 b.box(x,y,-7.47,3.154,1.812,.476,c,0,'oak');
 for(let j=-1;j<2;j++){
   const u=x+j*.933;
   b.box(u,y,-7.746,.79,1.47,.128,0x191c1d);
   owl(b,u,y-.657,-7.874,j+1,1.326)
 }
 b.box(x,y-.737,-7.887,3.497,.163,1.38,0x795436,0,'oak');
 b.box(x,y+.851,-7.761,3.48,.139,1.027,cold?snow:c);
 for(let j=0;j<2;j++)b.box(x+(j-.5)*.945,y-.086,-7.853,.103,1.586,.279,0x674527,0,'oak')
}
function teapot(b,x,y){
 b.ball(x,y,-7.662,.807,.612,.449,0xb65c65,12);
 b.cyl(x,y+.481,-7.665,.577,.141,.173,0xc4787c,10);
 b.ball(x,y+.725,-7.665,.162,.115,.106,gold,6);
 b.beam(x-.613,y-.035,-7.639,x-1.021,y+.065,-7.641,.166,pale,7);
 b.beam(x-1.021,y+.065,-7.641,x-1.344,y+.554,-7.641,.114,pale,7);
 for(let j=0;j<12;j++){
   const p=i=>[x+.839+.373*Math.cos(i*Math.PI/6),y+.117+.377*Math.sin(i*Math.PI/6),-7.67];
   b.beam(...p(j),...p(j+1),.092,pale,5)
 }
 for(const s of pair)b.ball(x+.096*s,y+.118,-8.109,.131,.115,.052,pale,6);
 b.face([x-.229,y+.095,-8.138],[x+.229,y+.095,-8.138],[x,y-.186,-8.138],null,pale)
}
function pinwheel(b,x,y,joke){
 const p=(a,r,z=-7.414)=>[x+Math.cos(a)*r,y+Math.sin(a)*r,z];
 const cols=joke?[0xf4d86a,0x72478e,0xd75744,0x496780]:[0xc83749,pale];
 if(!joke)b.beam(x,y,-7.371,x,y-1.52,-7.371,.079,pale,6);
 for(let j=0;j<16;j++){
   const a=j*Math.PI/8,d=a+Math.PI/8,c=cols[j%cols.length],s=joke?1.4:.963;
   b.face(p(a,.52),p(d,.52),p(a-.54,0),null,c);
   b.quad(p(a,.52),p(d,.52),p(d+.455,s*(joke?.421:1)),p(a+.455,s),c)
 }
 b.ball(x,y,-7.46,.227,.227,.109,joke?gold:pale,7)
}

// The silhouettes are interpretations; the books do not specify roof pitches.
function roofIdentity(b,id,x,e,r,c,cold){
 if(id==='honeydukes'){
   // Stepped parapet, with contrasting coping above the sloping roof.
   for(const s of pair)for(let i=0;i<8;i++){
     const w=(7.56-x*s)/8,u=x+s*w*(i+.5),y=r+(e-r)*i*w/(7-x*s);
     b.box(u,y-.214,-7.987,w+.001,1.085,.279,c,0,'oak');
     b.box(u,y+.332,-8.046,w+.113,.166,.453,cold?snow:0xf0c582);
     b.box(u,y+.117,-8.127,w*.763,.108,.083,0xba4652)
   }
 }else if(id==='post'){
   // Small raised lantern on the ridge with open arches for flying owls.
   const z=-6.271;
   b.cyl(x,r-.922,z,1.403,1.355,1.242,c,8,'oak');
   b.cyl(x,r+.32,z,1.437,1.437,.149,cold?snow:0xc78c47,8);
   b.cyl(x,r+.455,z,.81,.81,1.176,0x2a2324,8);
   for(let j=0;j<8;j++)b.cyl(x+1.129*Math.cos(j*Math.PI/4),r+.421,z+1.129*Math.sin(j*Math.PI/4),.103,.075,1.226,0x9c6840,5);
   b.cyl(x,r+1.635,z,1.612,.132,2.052,cold?snow:0x37565e,8,cold?'snow':'slate');
   b.ball(x,r+3.697,z,.178,.211,.178,gold,6)
 }else if(id==='broomsticks'){
   // Tall paired gables above the two window seats.
   for(const s of pair){
     const u=s*4.925,v=e+.29,top=v+3.664;
     b.face([u-1.984,v-.272,-8.039],[u+1.984,v-.272,-8.039],[u,top,-8.039],null,0xe5c99e,'cloth');
     b.box(u,v-.245,-7.681,4.08,.239,1.05,c,0,'oak');
     for(const k of pair){
       const a=u+k*2.174;
       b.quad([u,top,-8.431],[a,v-.693,-8.431],[a,v-.693,-4.317],[u,top,-4.317],cold?snow:0x573d3c,cold?'snow':'slate');
       b.beam(u,top,-8.471,a,v-.691,-8.471,.169,c,4);
       b.beam(u,top,-8.049,a,v-.691,-8.049,.116,c,4);
       b.beam(u,top,-4.317,a,v-.691,-4.317,.127,c,4)
     }
     b.box(u,v+.85,-8.142,1.299,1.885,.335,c,0,'oak');
     b.quad([u-.482,v+1.647,-8.322],[u+.482,v+1.647,-8.322],[u+.482,v+.083,-8.322],[u-.482,v+.083,-8.322],0xffefcf,'litPane',1)
   }
 }else if(id==='shack'){
   for(let i=0;i<12;i++){
     const z=-7.701+i*.662,w=.95+Math.sin(i*7)*.33;
     b.beam(7.412,e-.727,z,7.964,e-w,z+.22,.137,c,4)
   }
 }else if(id==='borgin'){
   for(let i=-1;i<=1;i++){
     const X=x+i*2.219,y=r-Math.abs(i)*1.644;
     b.cyl(X,y-.824,-7.71,.188,.121,1.391,iron,6);
     b.cyl(X,y+.531,-7.71,.228,0,1.117,iron,6);
     b.cyl(X,y+.441,-7.71,.213,.213,.102,0x8a784f,6)
   }
 }
}
