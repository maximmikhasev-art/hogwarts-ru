// «Кубок огня», главы 21 и 28. Same local axes as the Great Hall.
// The split at z=0 in each long table preserves the cross aisle upstairs.
import {PI} from './mesh.js?v=32f04f4ded12';
import {rows as xs,halves as zs,length,service} from './banquet.js?v=32f04f4ded12';
import {pendant,tavernLamp} from './craft.js?v=32f04f4ded12';
const {cos,sin}=Math;
const sides=[-1,1];
const iron=0x392e33,brass=0xe7ac61,light=0xffda99,copper=0xc56939,wood=0x874626,oak=0x67381f;
function vaults(b){
 // Seven transverse arches with staggered stones and visible soffits.
 const point=(a,r,z)=>[cos(a)*(11.46+r),3.55+sin(a)*(2.58+r),z];
 // The barrel vault is carried by transverse ribs. Map each masonry
 // course at its sloping length so the brick bond is not stretched.
 const shell=(a,z)=>[12*cos(a),3.68+2.817*sin(a),z];
 for(let j=0;j<21;j++){
   const a=j*PI/21,c=a+PI/21,p=shell(a,-24),q=shell(c,-24);
   const d=Math.hypot(p[0]-q[0],p[1]-q[1]);
   b.quad(p,q,shell(c,24),shell(a,24),j%2?0x866e63:0x916f5d,'brick',0,d/2.9,16);
 }
 for(const z of [-19.2,-12.8,-6.4,0,6.4,12.8,19.2]){
  for(const s of sides){
   b.box(11.63*s,1.76,z,.58,3.52,.7,0x968073,0,'stone');
   b.box(11.56*s,3.52,z,.86,.35,.89,0xb7997e,0,'stone');
   b.box(11.55*s,.22,z,.84,.44,.85,0x71594c,0,'stone');
  }
  for(let n=0;n<19;n++){
   const a=PI*n/19,c=PI*(n+1)/19,col=n===9?0xd5b689:n%2?0x927967:0xa48a75;
   for(const s of sides){
    const w=z+s*.292;
    b.quad(point(a,0,w),point(c,0,w),point(c,.38,w),point(a,.38,w),col,'stone',0,.25,.125);
   }
   b.quad(point(a,0,z-.292),point(c,0,z-.292),point(c,0,z+.292),point(a,0,z+.292),0x715d56,'stone',0,.36,.21);
  }
  b.cyl(0,5.93,z,.38,.5,.26,0xab8663,8);
  pendant(b,0,z,6.05,4.11,.99);
  b.zone.lights?.push(b.global(0,4.46,z));
 }
}
// Open-sided copperware. Bands of reflected colour describe the rolled rims.
function tower(b,x,z,base,n,w){
 for(let i=0;i<n;i++){
  const y=base+i*.327,r=w*(1-.52*i/n),height=.307;
  const point=(j,u,v)=>[x+r*u*cos(j*PI/4),y+v,z+r*u*sin(j*PI/4)];
  for(let j=0;j<8;j++){
   const a=point(j,1,height-.04),c=point(j+1,1,height-.04);
   const A=point(j,1.05,.327),C=point(j+1,1.05,.327);
   b.quad(point(j,.837,0),point(j+1,.837,0),c,a,j%4===1?0xe48d52:j%4===0?0x92462e:copper);
   b.quad(a,c,C,A,j%4===0?brass:light);
   b.face([x,y+.322,z],A,C,null,0x5c3020);
  }
  for(const s of sides){
   const k=x+s*(r-.019);
   b.beam(k,y+.223,z,k+.194*s,y+.26,z,.046,brass,4);
  }
 }
}
function dresser(b,s,j,x,z){
 // Full-height cabinetry on every other bay. Leave open stone
 // between the chests for the hanging pans and the working light.
 const f=x-s*.438;
 for(let i=-2;i<=2;i++){
   const q=z+1.054*i;
   b.box(f,.474,q,.04,.616,.976,wood,0,'oak');
   b.box(f-s*.03,.49,q,.033,.447,.798,oak,0,'oak');
   b.box(f-s*.05,.489,q,.035,.39,.748,0x965733,0,'oak');
   b.ball(f-s*.091,.571,q+.207,.071,.055,.054,light,4)
 }
 b.box(x,3.508,z,.982,.129,5.509,oak,0,'oak');
 for(const q of sides){
   b.beam(x+s*.295,2.716,z+q*2.551,x-s*.411,3.461,z+q*2.551,.085,0x6a3724,5);
   b.box(x-s*.484,3.52,z+q*2.551,.074,.23,.146,brass)
 }
 for(const i of [-3,-2,-1,0,1,2,3]){
   const u=x-s*.157,w=z+i*.7,h=.292+.08*cos(j+2*i),r=.192+.025*sin(i+1);
   if((j+i)%3===0)continue;
   const glaze=[0x5b8c82,0xb8955c,0x8e5143,0xd7b890][(i+j+8)%4];
   b.cyl(u,3.571,w,r*.73,r,h,glaze,7);
   b.cyl(u,3.571+h,w,r*1.04,r*.67,.119,glaze,7);
   b.cyl(u,3.691+h,w,r*.76,r*.48,.071,brass,7)
 }
 // Loaves at the ready, a ceramic jar holding ladles or covered pie dishes.
 if((j+s)%2){
   b.box(x,1.061,z, .786,.074,1.556,0xca9466,0,'oak');
   for(const q of sides){
     b.ball(x,1.197,z+q*.347,.226,.161,.312,0xe3a35d,5);
     for(const k of [-1,0,1])b.beam(x-.113,1.317,z+q*.347+.104*k-.043,x+.113,1.317,z+q*.347+.104*k+.043,.019,0xffce81,4)
   }
 }else{
   b.cyl(x,1.025,z,.185,.226,.296,0x73908a,8);
   b.cyl(x,1.303,z,.242,.243,.04,light,8);
   for(let k=-1;k<=1;k++){
     const u=x-.144*s,w=z+k*.328;
     b.beam(x,1.173,z+k*.045,u,1.796,w,.024,k===0?iron:wood,4);
     b.ball(u,1.815,w,.042,.118,.079,k===0?brass:wood,5)
   }
 }
}
function pantry(b,m){
 for(const s of sides){
  // Most of the side walls are lined with tall stacks of sorted pans.
  b.block(s*11.48,0,1.02,39.7);
  for(let j=-3;j<3;j++){
   const z=j*6.4+3.2,x=s*11.41;
   b.box(x,.467,z,.83,.934,5.44,oak,0,'oak');
   b.box(x,.976,z,.95,.096,5.59,0xaf7144,0,'oak');
   b.box(x-s*.473,.902,z,.035,.044,5.6,brass);
   dresser(b,s,j,x,z);
   tower(b,x,z-1.98,1.025,4+(j+3+(s>0?1:0))%4,.398);
   tower(b,x,z+1.96,1.025,3+(3-j)%3,.372);
   const a=x-s*.22;
   b.box(a,3.394,z,.085,.135,4.82,iron);
   for(const k of [-1,0,1]){
    const v=z+1.02*k,y=2.278+(k?0:.137)+.158*cos(j*3+k*2+s),r=(k?.323:.432)+.058*sin(k+j*2);
    b.beam(a,y+.17,v,a,3.43,v,.053,oak,5);
    b.beam(a,3.215,v,a,3.397,v,.069,brass,5);
    // Suspended skillets face the aisle.
    const c=a-s*.125;
    b.beam(a,y,v,c,y,v,r,0xaf552d,12);
    b.beam(c,y,v,c-s*.029,y,v,r*1.039,light,12);
    const ring=(i,q)=>[c-s*.032,y+r*q*sin(i*PI/6),v+r*q*cos(i*PI/6)];
    for(let i=0;i<12;i++){
     b.face([c-s*.06,y,v],ring(i,.813),ring(i+1,.813),null,i<6?0xce7945:0xb4653c);
     b.quad(ring(i,.813),ring(i,1),ring(i+1,1),ring(i+1,.813),i<6?0xffcc85:brass);
    }
   }
  }
  for(let j=-3;j<=3;j++){
    b.frame(m.x+6.4*j,m.y,m.z-s*11.307,m.yaw+s*PI/2);
    tavernLamp(b,0,2.21,-.31)
  }
  b.frame(m.x,m.y,m.z,m.yaw);
  for(const j of [-1,1]){
   const x=s*7.47,z=j*23.22;
   b.box(x,.428,z,4.47,.86,.93,wood,0,'oak');
   b.box(x,.908,z,4.61,.1,1.07,brass,0,'oak');
   b.block(x,z,4.6,1.075);
   for(let k=-1;k<=1;k++)tower(b,x+k*1.23,z,.958,8+k*s*j*3,.49);
   for(const k of sides){
     const X=x+3.15*k;
     b.frame(m.x+23.979*j,m.y,m.z-X,m.yaw+(j>0?0:PI));
     tavernLamp(b,0,2.349,-.339)
   }
   b.frame(m.x,m.y,m.z,m.yaw);
  }
 }
}
function tables(b){
 for(const x of xs)for(const z of zs){
  b.box(x,.855,z,1.62,.16,length,0xb87945,0,'oak');
  b.block(x,z,1.64,length+.02);
  b.box(x,.21,z,.122,.189,length-1.38,oak,0,'oak');
  for(const s of sides){
   b.box(x+s*.771,.742,z,.08,.097,length-.14,oak,0,'oak');
   b.box(x+s*.812,.83,z,.025,.041,length-.01,0xe8a362);
  }
  for(const dz of [-7.76,-3.92,0,3.92,7.76]){
   const q=z+dz;
   b.box(x,.094,q,1.43,.171,.36,0x734225,0,'oak');
   b.box(x,.697,q,1.48,.173,.308,0x734225,0,'oak');
   for(const k of sides){
    b.beam(x+k*.44,.129,q,x+k*.23,.737,q,.145,wood,6);
    b.cyl(x+k*.417,.165,q,.161,.159,.087,brass,6);
   }
  }
 }
}
function fireplace(b){
 // Soot-blackened brick alcove and broad hearth at the opposite end from the pear.
 b.block(0,14.89,6.79,2.19);
 b.box(0,.153,14.892,6.76,.31,2.16,0x927569,0,'stone');
 b.box(0,2.173,15.82,6.43,4.11,.216,0x4c2b28,0,'brick');
 b.box(0,4.864,15.151,6.34,2.99,1.54,0xb76042,0,'brick');
 b.box(0,3.541,14.91,6.74,.24,1.946,oak,0,'oak');
 b.box(0,3.419,14.956,6.57,.117,1.781,0xe9ab72);
 b.box(0,3.78,15.04,6.61,.284,1.692,0xd5825f,0,'brick');
 for(const s of sides) {
  for(let j=0;j<11;j++){
   b.box(s*2.81,.449+j*.281,14.968,.785,.266,1.644,j%3?0xa55036:0xbd6744,0,'brick');
  }
  b.box(s*2.81,2.222,14.954,.93,.217,1.824,0xd79569,0,'brick');
  b.box(s*2.83,.417,14.872,.964,.243,1.83,0x6c5744,0,'stone');
  b.box(s*2.37,.732,14.72,.2,.831,.26,iron);
  b.box(s*2.37,.564,14.72,.217,.193,1.212,iron);
  b.ball(s*2.37,1.189,14.72,.128,.151,.128,0xd0834e,6);
  for(let i=0;i<3;i++){
   const x=s*(1.365+i*.596);
   b.cyl(x,3.923,14.621,.101,.193,.24,0xb8794b,7);
   b.cyl(x,4.163,14.621,.193,.083,.132,0xdb9652,7);
   b.cyl(x,4.295,14.621,.086,.09,.168,brass,7);
  }
 }
 const point=(a,r,z)=>[cos(a)*(2.45+r),2.218+sin(a)*(.69+r),z];
 for(let i=0;i<17;i++){
  const a=PI*i/17,c=PI*(i+1)/17,d=(i===8?.109:0);
  b.quad(point(a,-d,14.019),point(c,-d,14.019),point(c,.54,14.019),point(a,.54,14.019),i===8?0xe4af70:i%2?0xc26947:0xde9163,'brick',0,.28,.178);
  b.quad(point(a,-d,14.019),point(c,-d,14.019),point(c,-d,15.704),point(a,-d,15.704),0x7b3828,'brick',0,.23,.44);
  b.quad(point(a,.54,14.335),point(c,.54,14.335),point(c,.54,14.019),point(a,.54,14.019),0x853d26);
  b.quad(point(a,.34,14.349),point(c,.34,14.349),[point(c,.34,0)[0],3.446,14.349],[point(a,.34,0)[0],3.446,14.349],0x98472a,'brick',0,.278,.4);
 }
 b.beam(-2.53,2.27,14.848,2.53,2.27,14.848,.062,iron,6);
 for(let i=-1;i<=1;i++){
  const x=i*1.493,y=1.03+i*.06;
  for(const s of sides)b.beam(x+s*.547,y+.536,14.816,x+s*.042,2.271,14.841,.027,iron,5);
  b.cyl(x,y,14.816,.391,.55,.301,0x593934,10);
  b.cyl(x,y+.301,14.816,.55,.487,.298,0x78412a,10);
  b.cyl(x,y+.599,14.816,.527,.53,.071,brass,10);
  b.cyl(x,y+.67,14.816,.479,.479,.006,0x7f3f1b,10);
  b.cyl(x,y+.047,14.816,.419,.434,.043,0xe7742d,10,'',1);
 }
 for(let i=0;i<12;i++){
  const x=(i-5.5)*.355;
  b.beam(x-.226,.404,14.365,x+.211,.516,15.432,.109,0x793b26,5);
  b.beam(x-.202,.482,14.76,x+.252,.477,14.588,.061,0xf7681f,4,1)
 }
 for(let i=0;i<=9;i++)b.box(-2.23+i*.496,.504,14.093,.053,.411,.084,iron);
 for(const y of [.416,.645])b.box(0,y,14.093,4.64,.053,.066,iron);
 b.zone.lights?.push(b.global(0,.93,13.272));
 b.quad([-2.82,.026,13.755],[2.82,.026,13.755],[2.82,.026,11.82],[-2.82,.026,11.82],0x99382d,'rug',0,2,1);
 // Winky's stool and a butterbeer bottle.
 b.cyl(-2.961,.473,12.925,.414,.42,.127,wood,10,'oak');
 b.block(-2.961,12.925,.836,.836);
 for(const i of [-1,0,1]){
  const x=sin(i*2*PI/3),z=cos(i*2*PI/3);
  b.beam(-2.961+x*.351,.023,12.925+z*.351,-2.961+x*.217,.506,12.925+z*.217,.063,oak,5)
 }
 b.cyl(-3.055,.601,12.957,.082,.083,.228,0x7e4222,8);
 b.cyl(-3.055,.655,12.957,.085,.086,.13,0xd5ad5d,8);
 b.cyl(-3.055,.829,12.957,.083,.034,.069,0x834729,8);
 b.cyl(-3.055,.898,12.957,.034,.039,.118,0x76441f,8);
}
// Preparation stations in the intervals between the five serving points.
// Keep the complete vertical path clear when the trays rise to the feast.
function preparation(b){
 for(const [j,x] of xs.entries())for(const z of zs){
   for(let n=0;n<3;n++){
     const v=z+Math.sign(z)*[-7.981,-1.677,4.993][n];
     const k=(n+j+(z>0?1:0))%3;
     b.box(x,.961,v,1.235,.051,.719,0xc08956,0,'oak');
     b.face([x-.628,.992,v+.391],[x+.628,.992,v+.391],[x+.628,.992,v-.391],[x-.628,.992,v-.391],0xffffff,'foot',4,1,1,.692);
     if(k===0){
       // Two scored loaves and a linen cloth draped over the end.
       for(const s of sides){
         const u=x+s*.268;
         b.ball(u,1.094,v,.211,.151,.297,0xdf9143,6);
         for(let i=-1;i<=1;i++){
           const V=v+.109*i,y=1.233-.013*i*i;
           b.beam(u-.103,y-.026,V-.046,u+.014,y,V,.017,0xffdb8b,4);
           b.beam(u+.014,y,V,u+.117,y-.031,V+.043,.017,0xffc96c,4);
         }
       }
     }else if(k===1){
       // A raised pastry shell, latticed top and folded edge.
       b.cyl(x,1.002,v,.285,.351,.125,copper,10);
       b.cyl(x,1.123,v,.357,.375,.026,brass,10);
       b.cyl(x,1.147,v,.353,.321,.044,0x9e4728,10);
       for(const i of [-2,-1,0,1,2]){
         const h=Math.sqrt(.091-.011*i*i);
         b.beam(x-h,1.204,v+i*.104,x+h,1.204,v+i*.104,.028,0xf8c572,5);
         b.beam(x+i*.104,1.215,v-h,x+i*.104,1.215,v+h,.025,0xe79f51,5)
       }
     }else{
       // Copper jug and a wooden bowl holding apples.
       const u=x+.274;
       b.cyl(u,.996,v,.172,.227,.283,copper,7);
       b.cyl(u,1.278,v,.227,.114,.109,0xb95e30,7);
       b.cyl(u,1.386,v,.114,.146,.142,brass,7);
       b.cyl(u,1.528,v,.132,.132,.006,0x562413,7);
       for(let i=0;i<7;i++){
         const p=k=>[u+.125+.184*sin(k*PI/7),1.273+.16*cos(k*PI/7),v];
         b.beam(...p(i),...p(i+1),.024,light,4);
       }
       b.cyl(x-.279,.995,v,.211,.286,.136,0x97582c,8);
       b.cyl(x-.279,1.126,v,.295,.291,.03,0xc6763e,8);
       for(let i=0;i<6;i++){
         const U=x-.279+.164*sin(PI*i/3),V=v+.164*cos(PI*i/3);
         b.ball(U,1.191,V,.093,.081,.093,i%2?0x94a63b:0xb33421,4);
       }
       b.ball(x-.279,1.284,v,.115,.097,.115,0xd27421,5);
     }
   }
   // Drying garlands along the inner worktables.
   if(Math.abs(x)<4){
     const X=x+Math.sign(x)*.589;
     for(const s of sides)b.beam(X,3.497,z+s*3.74,X,6.115,z+s*3.74,.023,iron,5);
     b.beam(X,3.51,z-3.808,X,3.51,z+3.808,.051,oak,5);
     for(let i=-4;i<=4;i++){
       const Z=z+.843*i,h=2.923+.174*cos(1.428*i+x);
       b.beam(X,h,Z,X,3.504,Z,.014,brass,4);
       for(let j=0;j<9;j++){
         const u=.271*sin(2.728*j),v=.273*cos(2.728*j),D=.267+.192*cos(j*2.724);
         b.face([X,h+.191,Z],[X+u*.56+v*.276,h,Z+v*.56-u*.276],[X+u,h-D,Z+v],[X+u*.56-v*.276,h,Z+v*.56+u*.276],i%3?j%2?0x7d8a35:0xabb451:j%2?0xc14c23:0xe07637,'leaves')
       }
     }
   }
 }
}

export function kitchen(b,m,t){
 preparation(b);
 tables(b);
 vaults(b);
 pantry(b,m);
 b.frame(m.x+8,m.y,m.z,m.yaw);
 fireplace(b);
 b.frame(m.x,m.y,m.z,m.yaw)
}
export function kitchenMotion(b,m,t){
 b.frame(m.x+8,m.y,m.z,m.yaw);
 const seconds=t.sec;
 for(let j=0;j<19;j++){
  const a=seconds*4.09+j*5.19,x=(j-9)*.218,z=14.562+.207*cos(a*.31),h=.441+.12*sin(a)+.067*cos(a*.68);
  for(let i=0;i<2;i++){
   const width=i?.141:.22,h1=h*(i?.67:1)*(1+.26*sin(1.42*a)),v=z-i*.119,d=.143*cos(a*1.25);
   const peak=[x+d,.49+h1,v-.082],mid=[x-d*.37,.49+h1*.37,v-.128];
   const left=[x-width,.492,v],right=[x+width,.492,v];
   const fire=i?0xffdc53:0xff7020;
   b.face(peak,left,mid,null,fire,'',1);
   b.face(peak,mid,right,null,i?0xfff3b4:0xffb638,'',1);
   b.face(left,right,mid,null,i?0xffe186:0xe34313,'',1);
  }
  if(!(j%3))b.glow(x,.752,14.293,1.4+.226*cos(a),0xff7225,.66);
 }
 for(let j=0;j<9;j++){
  const p=(seconds*.62+j*.23)%1;
  b.glow((j%3-1)*1.49+.114*sin(7*p+j),1.689+p*.98,14.8,.281+p*.17,0xffdeb4,(1-p)*.32)
 }
 b.frame(m.x,m.y,m.z,m.yaw);
 service(b,t,false)
}
