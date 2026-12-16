import {hippogriff} from './hippogriff.js?v=e99055d1f7e2';
import {sleepingGiant} from './grawp.js?v=e99055d1f7e2';
import {smoothOval} from './resting.js?v=e99055d1f7e2';
import {glade,gladeMotion,bridleway,trailFlight} from './forest.js?v=e99055d1f7e2';
import {escutcheon} from './joinery.js?v=e99055d1f7e2';
import {mazeWalls,pathStones,relief} from './labyrinth.js?v=e99055d1f7e2';
import {monument} from './monument.js?v=e99055d1f7e2';
// Ландшафт и детали по русскому изданию. Размеры, кроме указанных в тексте, условны.
const PI = Math.PI, TAU = 2 * PI, sin = Math.sin, cos = Math.cos;
const both = [-1,1], brass = 0xe7af51, iron = 0x354353, wood = 0x885439, bark = 0x674633, ink = 0x24303a, amber = 0xffd179, snow = 0xe4ecf8;
function random(seed) {
  return () => ((seed = Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
}
function floor(b,x,y,z,w,d,col,tex='',repeatU=1,repeatV=1) {
  const l=x-w/2,r=x+w/2,f=z+d/2,n=z-d/2;
  b.quad([l,y,f],[r,y,f],[r,y,n],[l,y,n],col,tex,0,repeatU,repeatV);
}
function ring(b,x,y,z,rx,ry,rz,th,col,steps=18,emit=0) {
  const p=(k,s)=>[x+rx*cos(k*TAU/steps)*s,y+ry*sin(k*TAU/steps)*s,z+rz*sin(k*TAU/steps)*s];
  for(let i=0;i<steps;i++) b.quad(p(i,1),p(i+1,1),p(i+1,1-th),p(i,1-th),col,'',emit);
}
function lantern(b,x,y,z,scale=1){
  const r=.16*scale;
  b.cyl(x,y,z,r,r*1.28,r*1.9,amber,5,'',1);
  b.cyl(x,y+r*1.9,z,r*1.63,r*.35,r*1.05,iron,5);
  b.cyl(x,y-r*.3,z,r*.85,r*1.32,r*.32,brass,5);
  for(let n=0;n<5;n++) {
    const a=n*TAU/5, point=(t,h)=>[x+(1.045+h*.28)*r*cos(t),y+h*1.91*r,z+(1.045+h*.28)*r*sin(t)];
    b.quad(point(a-.108,1),point(a+.108,1),point(a+.088,0),point(a-.088,0),iron);
  }
  b.glow(x,y+r,z,scale*.75,0xffaf3e,.49);
}
// Tapered limbs, roots, and broken crowns. Derive one stable seed per plant,
// so that growing leaves in spring does not move any nearby trunks.
function side(b,A,B,C,D,c,tex,k=1,u=1,v=1) {
  b.face(A,B,C,D,c,tex,0,u,v,k);
}
function limb(b,p,q,r,s,col=bark,n=5) {
  if(b.distant){
    if(r<.049){
      // Crossed tapered twigs preserve the winter end points from every view.
      const dx=q[0]-p[0],dz=q[2]-p[2],d=Math.hypot(dx,dz)||1;
      const u=dz/d*r,v=-dx/d*r;
      side(b,[p[0]+u,p[1],p[2]+v],q,[p[0]-u,p[1],p[2]-v],null,col,'bark',.87);
      side(b,[p[0]+v,p[1]+r,p[2]-u],q,[p[0]-v,p[1]-r,p[2]+u],null,col,'bark',.82);
      return
    }
    n=Math.min(n,r>.28?5:r>.145?4:3)
  }
  const a=q[0]-p[0],h=q[1]-p[1],d=q[2]-p[2],l=Math.hypot(a,h,d)||1;
  const w=Math.hypot(a,d),u=w?d/w:1,v=w?-a/w:0;
  const point=(c,x,y,z,r)=>[c[0]+r*x,c[1]+r*y,c[2]+r*z];
  let a0,b0;
  for(let j=0;j<=n;j++) {
    const t=TAU*j/n,x=u*cos(t)+h*v/l*sin(t),y=w/l*sin(t),z=v*cos(t)-h*u/l*sin(t);
    const A=point(p,x,y,z,r), B=point(q,x,y,z,s);
    if(j) side(b,b0,B,A,a0,col,'bark',.85+.09*y-.16*x,.38,Math.max(.5,l/2));
    a0=A;b0=B;
  }
}
// Triangulated tufts replace full spheres; the silhouette has a broad base,
// a tilted crown and smaller irregular outgrowths facing the light.
function tuft(b,x,y,z,rx,ry,rz,R,c,tex='leaves',n=6) {
  // Small fruit and fungi disappear at distance. Still advance the same
  // random stream, as their neighbours may rely on it for placement.
  if(b.distant && Math.max(rx,ry,rz)<.4){
    for(let j=0;j<3+4*n;j++)R();
    return
  }
  const angle=R()*TAU, pole=[x+rx*(R()-.5)*.63,y+ry,z+rz*(R()-.5)*.63];
  const L=[],H=[];
  for(let i=0;i<n;i++){
    const a=angle+TAU*i/n,k=.88+.25*R(),g=.51+.38*R();
    if(b.distant){
      L.push([x+rx*k*sin(a)*1.08,y-ry*(.04+.34*R()),z+rz*k*cos(a)*1.08]);
      R();continue
    }
    L.push([x+rx*k*sin(a),y-ry*(.26+.47*R()),z+rz*k*cos(a)]);
    H.push([x+rx*g*sin(a+.27),y+ry*(.17+.42*R()),z+rz*g*cos(a+.27)]);
  }
  const belly=[x,y-ry,z];
  for(let i=0;i<n;i++){
    const j=(i+1)%n,t=.14*cos(angle+i*TAU/n);
    if(b.distant){
      side(b,L[i],L[j],pole,null,c,tex,.92+t);
      side(b,L[i],L[j],belly,null,c,tex,.633+t);
      continue
    }
    side(b,H[i],H[j],L[j],L[i],c,tex,.79+t);
    side(b,H[i],H[j],pole,null,c,tex,1.02+t);
    side(b,L[i],L[j],belly,null,c,tex,.58+t);
  }
}
// Preserve the mass of the canopy, with lobed leaves around its exposed rim.
function oakSprays(b,centre,r,palette,seed,count) {
  const [x,y,z]=centre;
  for(let i=0;i<count;i++){
    const a=TAU*i/count+seed()*.48,s=sin(a),c=cos(a);
    const w=r*(.358+seed()*.218),drop=.91+seed()*.427;
    const point=(side,t)=>{
      const d=(.51+.57*t)*r,lift=.231+.44*sin(a*3.16)-drop*t;
      return [x+d*c+w*side*s,y+lift*r,z+d*s-w*side*c]
    };
    side(b,point(-1,0),point(1,0),point(1,1),point(-1,1),palette[i%palette.length],'leafSpray',.83+seed()*.48);
  }
}
// Overlapping sprays with ragged tips. Keep the same three samples from
// the zone RNG so walking clearances are invariant under changes in detail.
function fir(b,x,z,h,R,winter,near=false,base=0) {
  const w=h*(.132+R()*.082),a=R()*6;
  const needles=[0x326b56,0x315545,0x3c664c,0x27504b,0x356448][Math.floor(R()*5)];
  const g=random(Math.floor((x*67123+z*4173)*31));
  const lean=(g()-.5)*.56,depth=(g()-.5)*.4;
  const at=(angle,r,y)=>[x+lean*y+sin(angle)*r*w,base+h*y,z+depth*y+cos(angle)*r*w];
  // A cut-out spray follows the bough. The trunk and core stay solid.
  function spray(v,top,low,r0,r1,span,snow,lit){
    const pt=(s,r,q)=>[x+lean*q+w*(sin(v)*r+cos(v)*span*s),
      base+h*q,z+depth*q+w*(cos(v)*r-sin(v)*span*s)];
    side(b,pt(-1,r0,top),pt(1,r0,top),pt(1,r1,low),pt(-1,r1,low),
      snow?0xffffff:needles,snow?'snowyNeedles':'needles',lit);
  }
  limb(b,at(0,0,-.01),at(0,0,.83),w*(near?.129:.088),w*.023,bark,near?7:4);
  if(near) {
    b.block(x,z,w*.28,w*.28);
    for(let j=0;j<4;j++){
      const angle=a+j*PI*.5+.28*g();
      limb(b,at(angle,.06,.056),at(angle+.16,.33+g()*.21,-.004),w*.078,w*.014,0x553c2b,3);
    }
  }
  // Snow lies on the ridges. A darker row of needles remains below it.
  const layers=near?6:5, low=.211+g()*.113;
  for(let i=0;i<layers;i++){
    const t=i/(layers-1),y=low+(.846-low)*t, r=(1-t*.69)*(1+g()*.21);
    const n=near?7-i%3:4+i%2,angle=a+2.4*i,turn=TAU/n;
    const high=at(0,0,i===layers-1?1.011:y+.189-.026*t);
    const rim=[];
    for(let j=0;j<n;j++){
      const u=angle+j*turn;
      rim.push(at(u,r*(.59+.21*g()),y+.028+g()*.061));
    }
    for(let j=0;j<n;j++){
      const u=angle+(j+.53)*turn, reach=.84+.32*g(),tip=at(u,r*reach*.84,y+g()*.045-.026);
      const A=rim[j],B=rim[(j+1)%n],k=.76+.18*t+.16*cos(u)+.082*g();
      const snowy=winter&&(g()>.16||t>.67);
      side(b,A,tip,high,null,snowy?0xd2e4ee:needles,snowy?'snow':'leaves',k);
      side(b,tip,B,high,null,snowy?0xe4edf4:needles,snowy?'snow':'leaves',k*1.13);
      spray(u,y+.117-.067*t,y-.09+.042*t,r*.35,r*(reach+.186),r*(near?.636:.815),snowy,1.17*k);
      if(near&&!b.distant&&i<4){
        spray(u-.43*turn,y+.065,y-.115+.065*t,r*.576,r*.864,r*.447,false,1.05*k);
      }
      if(near) {
        const foot=at(u-.043,r*(.81+.18*g()),y-.041+g()*.025);
        // Retain the snow ridges and outside needle sprays verbatim. The
        // lit underside uses two triangles instead of four and a branch.
        if(b.distant){
          const edge=at(0,0,y+.098);
          side(b,A,foot,B,edge,needles,'leaves',k*.59);
          continue
        }
        side(b,A,tip,foot,null,needles,'leaves',k*.78);
        side(b,tip,B,foot,null,needles,'leaves',k*.64);
        const centre=at(0,0,y+.098);
        side(b,A,foot,centre,null,needles,'leaves',k*.52);
        side(b,B,foot,centre,null,needles,'leaves',k*.43);
        if(i<2&&j%2===0)limb(b,at(0,0,y+.062),foot,w*.028,.008,0x594334,3);
      }
    }
  }
}
function lampPost(b,x,z,h=2.85) {
  b.cyl(x,0,z,.2,.115,.32,iron,5,'metal');
  b.cyl(x,.28,z,.087,.061,h-.28,iron,5,'metal');
  b.cyl(x,h-.18,z,.06,.22,.2,brass,5);
  lantern(b,x,h,z,1.25);
}
// Rocks share a bedding direction. Dark split faces, thin mineral seams
// and upper snowcaps belong to the stone, never a blockwork material.
function stone(b,x,y,z,w,h,d,color=0x8b908e,R=()=>.2){
  const a=R()*PI,n=6,top=[],belt=[],bottom=[],large=h>1.15;
  const g=random(43771*x+3879*z+913*w),tilt=.21*(g()-.5),frost=color===snow;
  const mat=frost?0x898e94:color;
  for(let k=0;k<n;k++){
    const xx=w*sin(a+k*TAU/n),zz=d*cos(a+k*TAU/n),r=.56+.28*R(),v=R();
    top.push([x+xx*r+tilt*w,y+h*(.75+.25*v),z+zz*r]);
    if(large)belt.push([x+xx*(.91+.12*v),y+h*(.31+.29*v),z+zz*(.85+.18*r)]);
    bottom.push([x+xx,y-.02,z+zz]);
  }
  const summit=[x+tilt*w,y+h*1.016,z+d*(g()-.5)*.21];
  for(let k=0;k<n;k++){
    const j=(k+1)%n,m=.81+.23*cos(a+k*TAU/n),edge=large?belt:bottom;
    const A=top[k],B=top[j],C=edge[j],D=edge[k],U=Math.max(.3,w*.56),V=Math.max(.3,h*.37);
    side(b,A,B,C,null,mat,'rock',m+.07,U,V);
    side(b,C,D,A,null,mat,'rock',m-.01,U,V);
    if(large) {
      side(b,belt[k],belt[j],bottom[j],bottom[k],mat,'rock',m*.77,U,V);
      if(k%2===0) {
        // A fractured plate below the upper rim on large outcrops.
        const point=(t,s,v)=>[x+((1-t)*(A[0]-x)+t*(B[0]-x))*s,A[1]*(1-t)+B[1]*t-v*h,z+((1-t)*(A[2]-z)+t*(B[2]-z))*s];
        const peak=point(.38,1.38,.28);
        side(b,A,B,peak,null,mat,'rock',m+.19,U,V);
        side(b,A,peak,D,null,mat,'rock',m-.13,U,V);
        side(b,peak,B,C,D,mat,'rock',m-.04,U,V);
      }
    }
    if(frost){
      const lip=(p,q)=>[p[0]*.8+q[0]*.2,p[1]*.8+q[1]*.2,p[2]*.8+q[2]*.2];
      side(b,A,B,lip(B,C),lip(A,D),0xb5c9d8,'snow',m+.17);
    }
    side(b,A,B,summit,null,frost?snow:mat,frost?'snow':'rock',1.02+.083*g());
  }
}
// One skeleton in every season. Twigs, knots, fruiting bodies and exposed
// roots remain in the same positions when a crown sheds its leaves.
function tree(b,x,z,h,R,season){
  const seed=Math.floor((x*131+z*417+h)*101937),g=random(seed),leaves=random(seed^7512),winter=season==='winter';
  const sprays=random(seed^37);
  const pal=season==='autumn'?[0xdd9431,0xc36a28,0xbb7436,0x9f4130]:season==='spring'?[0xb8d976,0x81b05b,0x9ebb59,0x689944]:[0x709447,0x49844b,0x7e9947,0x386850];
  const pivot=g()*TAU,shade=Math.floor(g()*4),oak=b.zone.id==='forest',wide=oak?1.24:.93+.19*g();
  function pos(a,r,y){return [x+cos(a)*r*h*wide,h*y,z+sin(a)*r*h*wide]}
  const trunk=[x,-.02,z],joint=pos(pivot,.026,.25),fork=pos(pivot-.76,.032,.48),top=pos(pivot-1.26,.05,.84);
  const weight=oak?1.33:1;
  limb(b,trunk,joint,h*.064*weight,h*.046*weight,bark,8);
  limb(b,joint,fork,h*.049*weight,h*.034,bark,8);
  limb(b,fork,top,h*.036,h*.011,bark,6);
  b.block(x,z,h*.098,h*.098);
  for(let i=0;i<7;i++){
    const a=pivot+i*2.39996+g()*.18;
    const outer=pos(a,.096+.029*g(),.02);
    const reach=.17+g()*.048;
    if(!b.distant){
      limb(b,pos(a,.028,.16),outer,h*.028*weight,h*.015,0x634737,5);
      limb(b,outer,pos(a+.21,reach,-.008),h*.017,h*.004,bark,4)
    }
    if(i<2) {
      const y=.134+.108*g(),r=.049*weight;
      for(let j=0;j<3;j++){
        const q=pos(a+j*.11,r,y+.011*j);
        tuft(b,q[0]+joint[0]-x,q[1],q[2]+joint[2]-z,.018*h,.005*h,.017*h,g,0xc59060,'bark',4);
      }
    }
    const low=i<3, u=low?.31+g()*.13:.49+g()*.18;
    const foot=low?joint:fork, elbow=pos(a,.098+.025*g(),u),knee=pos(a-.19,.163+.059*g(),u+.108);
    limb(b,foot,elbow,h*(low?.029:.022)*weight,h*.018,0x654838,5);
    limb(b,elbow,knee,h*.019,h*.012,bark,5);
    const b1=pos(a+.053,.222+.056*g(),u+.203+.092*g()),b2=pos(a-.65,.148+.079*g(),u+.229+.093*g());
    limb(b,knee,b1,h*.013,h*.004,bark,4);
    limb(b,elbow,b2,h*.013,h*.005,0x584034,4);
    if(winter) {
      for(const [i,q] of [b1,b2].entries()) {
        const v=a-.53*i,j=q[1]/h;
        const n=pos(v-.054,.246+.043*g(),j+.072);
        limb(b,q,n,.0048*h,.0027*h,bark,3);
        for(let s of both){
          limb(b,n,pos(v+.17*s,.273+.061*g(),j+.084+.066*g()),.0032*h,.0006*h,bark,3);
          limb(b,q,pos(v+s*.29,.24+.066*g(),j+.063+.055*g()),h*.0035,.0008*h,0x4d3b31,3);
        }
      }
      // Fine lateral tips, with no extra higher-level RNG calls.
      if(!b.distant&&['grounds','village','courtyard'].includes(b.zone.id))for(let k=0;k<8;k++){
        const root=k%2?b2:b1,q=pos(a-(k%2?.64:.021)+(leaves()-.5)*.56,.263+.092*leaves(),root[1]/h+leaves()*.126-.029);
        const M=q.map((v,j)=>.471*v+.529*root[j]+.33*(leaves()-.5));
        limb(b,root,M,h*.00278,h*.00196,0x5c493c,3);
        limb(b,M,q,h*.00217,h*.00034,0x574139,3)
      }
      const ridge=(p,r,d)=>[p[0]+d*r,p[1]+r,p[2]];
      side(b,ridge(elbow,h*.018,-.67),ridge(knee,h*.012,-.67),ridge(knee,h*.012,.67),ridge(elbow,h*.018,.67),0xcfdce7,'snow');
    }else{
      const c=pal[(shade+i%2)%4],s=h*(season==='spring'?.127:.146);
      tuft(b,...b1,s*1.18,s*.91,s,leaves,c,'leaves',6);
      tuft(b,...b2,s*1.21,s*.89,s*1.29,leaves,pal[(shade+1)%4],'leaves',6);
      if(!b.distant&&(low||oak)){
        oakSprays(b,b1,s,pal,sprays,8);
        oakSprays(b,b2,s,pal,sprays,8);
      }
      for(let d of both){
        const q=[b1[0]+.7*s*cos(a+.8*d),b1[1]-s*.44,b1[2]+.7*s*sin(a+.8*d)];
        tuft(b,...q,s*.61,s*.5,s*.56,leaves,pal[(shade+2)%4],'leaves',4);
      }
    }
  }
  if(!winter)tuft(b,...top,.181*h,.19*h,.20*h,leaves,pal[shade]);
}
function frond(b,x,y,z,a,h,w,col,tip,tex='leaves'){
  const pt=(r,v,q)=>[x+h*r*cos(a)-q*w*sin(a),y+h*v,z+h*r*sin(a)+q*w*cos(a)];
  const base=pt(0,0,0),end=pt(.94,tip,0),rib=pt(.42,.66,0);
  for(const d of both){
    const shoulder=pt(.31,.51,d*.89),edge=pt(.62,.56,d*.77);
    side(b,base,shoulder,edge,rib,col,tex,d<0?.79:1.04);
    side(b,rib,edge,end,null,col,tex,d<0?.93:1.14);
  }
}
function ferns(b,x,z,g,winter){
  if(b.distant){
    // Same two random draws for each frond. Its ribs are below pixel scale.
    for(let i=0;i<6;i++){g();g()}
    return
  }
  const col=winter?0xaa906c:0x658950;
  for(let i=0;i<6;i++){
    const a=i*2.4+g()*.4,h=.41+.48*g();
    const p=(t,s=0)=>[x+h*cos(a)*t-h*sin(a)*s,.024+h*(.96*t-.71*t*t),z+h*sin(a)*t+h*cos(a)*s];
    for(let k=0;k<4;k++){
      const t=k*.21,r=(1-t)*.16;
      for(let d of both){
        side(b,p(t),p(t+.31,d*r),p(t+.21),null,col,'leaves',.82+.058*k+d*.08);
        side(b,p(t+.09),p(t+.39,d*r*.82),p(t+.23),null,col,'leaves',1.04+.07*k);
      }
    }
    side(b,p(.76),p(.94,.073),p(1),p(.93,-.07),col,'leaves',1.22);
  }
}
function grasses(b,x,z,r,R,n=12,flowers=false,cold=false) {
  for(let i=0;i<n;i++){
    const a=R()*TAU,u=x+r*cos(a)*R(),v=z+r*sin(a)*R(),y=.055,h=.16+R()*.32;
    if(b.distant)continue;
    // Crossed clusters of individual blades, using the same triangle budget
    // and random sequence as four single flat blades.
    for(let k=0;k<2;k++){
      const dx=sin(a+k*PI/2),dz=cos(a+k*PI/2),g=h*(k?.86:1);
      const p=(side,top)=>[u+dz*side*g*.637+dx*top*g*.136,.012+g*top,v-dx*side*g*.637+dz*top*g*.136];
      side(b,p(-1,1),p(1,1),p(1,0),p(-1,0),cold?0xc8b990:[0x809451,0x95a762,0x718d4e][(i+k)%3],'meadowGrass');
    }
    if(flowers&&i%3===0&&!cold) {
      const p=[u,y+h,v], color=[0xffbc48,0xc8baf4,0xfc88b1,0xfff7ed][i%4];
      b.quad([u-.014,y+h,v],[u+.014,y+h,v],[u+.024,.01,v],[u-.024,.01,v],0x567435);
      for(let j=0;j<5;j++) {
        const ang=TAU*j/5+a,pt=q=>[u+.093*cos(q),y+h+.064,v+.093*sin(q)];
        side(b,p,pt(ang-.55),pt(ang+.55),null,color,'',1.11);
      }
    }
  }
}
function bench(b,x,z,sign=1) {
  for(let d of both) b.box(x+d*1.1,.29,z,.23,.58,.68,0xafafa6,0,'stone');
  for(let j=-1;j<=1;j++)b.box(x,.58,z+j*.25,3,.15,.234,j===0?0x815b45:wood,0,'oak');
  for(let d of both){
    const X=x+d*1.21;
    b.box(x+d*1.1,.426,z,.32,.084,.699,0xd0b99d,0,'stone');
    b.box(x+d*1.1,.149,z,.34,.271,.713,0x897871,0,'stone');
    b.beam(X,.64,z-.263*sign,X,.894,z-.276*sign,.043,iron,5);
    b.beam(X,.894,z-.276*sign,X,.894,z+.284*sign,.049,iron,5);
    b.cyl(X,1.2,z+.29*sign,.079,.031,.172,brass,5);
  }
  for(let d of both)b.box(x+d*1.2,.87,z+.29*sign,.1,.7,.12,bark,0,'oak');
  for(let j of both)b.box(x,1.03+j*.091,z+.29*sign,2.93,.149,.12,j<0?wood:0xa37244,0,'oak');
  b.block(x,z,2.94,.74);
}
function flag(b,x,y,z,col,trim=brass,w=1.7,h=3.1,alongX=1,alongZ=0) {
  const q=(u,v)=>[x+u*w*alongX,y-v*h,z+u*w*alongZ];
  b.quad(q(-.5,0),q(.5,0),q(.5,.8),q(-.5,.8),col,'cloth');
  b.quad(q(-.5,.8),q(.5,.8),q(.5,.85),q(-.5,.85),trim,'cloth');
  b.quad(q(-.5,.85),q(.5,.85),q(.014,1),q(-.014,1),col,'cloth');
  b.beam(...q(-.6,0),...q(.6,0),.054,trim,4);
  const p=(u,v,d)=>[x+u*w*alongX+d*.015*alongZ,y-v*h,z+u*w*alongZ-d*.015*alongX];
  for(let d of both){
    for(let k of both)b.quad(p(.44*k,.01,d),p(.476*k,.01,d),p(.476*k,.8,d),p(.44*k,.8,d),trim);
    b.quad(p(0,.12,d),p(.27,.4,d),p(0,.68,d),p(-.27,.4,d),trim);
    b.quad(p(0,.17,d*1.6),p(.225,.4,d*1.6),p(0,.63,d*1.6),p(-.225,.4,d*1.6),col);
    for(let k of both)b.quad(p(0,.4,d*2),p(k*.155,.39,d*2),p(k*.04,.36,d*2),p(0,.26,d*2),trim);
    b.quad(p(-.1,.43,d*2),p(.1,.43,d*2),p(.027,.47,d*2),p(0,.535,d*2),trim);
  }
}
const house = [0xad2534,0x214a9b,0xe3ad32,0x1f735c];
function stadium(b){
  floor(b,0,.021,0,31.95,31.95,0x8fbc63,'grass',6,6);
  const cream=0xffefc7, g=0xffc84f;
  ring(b,0,.032,0,12.75,0,12.75,.012,cream,52);
  ring(b,0,.032,0,2.97,0,2.97,.042,cream,26);
  // т. 1, гл. 10. Противоположные тройки шестов высотой 20 м.
  for(let d of both)for(let k of [-1,0,1]){
    const x=(10.9*d+4.35*k)*Math.SQRT1_2,z=(10.9*d-4.35*k)*Math.SQRT1_2;
    b.cyl(x,0,z,.37,.27,.77,0xb68138,7,'gold');
    b.cyl(x,.7,z,.146,.102,19.3,g,7,'gold');
    b.block(x,z,.57,.57);
    const pt=(a,r)=>[x+r*cos(a)*Math.SQRT1_2,21.37+r*sin(a),z-r*cos(a)*Math.SQRT1_2];
    for(let j=0;j<24;j++){
      const a=TAU*j/24,c=a+TAU/24;
      b.quad(pt(a,1.53),pt(c,1.53),pt(c,1.23),pt(a,1.23),g,'',1);
      
    }
  }
  for(let i=0;i<8;i++) {
    const a=(i+.5)*PI/4, x=14.34*sin(a),z=14.34*cos(a),c=house[(i>>1)%4],trim=i===2||i===3?0xbe8447:i===4||i===5?ink:i>=6?0xbfc9c9:brass;
    b.cyl(x,0,z,1.67,1.43,10,c,8,'cloth');
    b.block(x,z,2.87,2.87);
    for(let y of [2.28,5.1,7.99])b.cyl(x,y,z,1.7-y*.024,1.68-y*.024,.7,trim,8,'cloth');
    b.box(x,10,z,3.7,.51,3.08,bark,a,'oak');
    for(const s of both) b.box(x+s*1.53*cos(a),11.36,z-s*1.53*sin(a),.21,2.5,.21,wood,a,'oak');
    b.cyl(x,12.38,z,2.23,.08,3,c,6,'cloth');
    b.cyl(x,15.28,z,.075,.05,1.68,brass,4);
    b.quad([x,17,z],[x+1.85,16.52,z+.15],[x+1.8,16.48,z+.15],[x,16,z],c,'cloth');
    flag(b,x-sin(a)*1.72,9.73,z-cos(a)*1.72,c,trim,1.23,4,cos(a),-sin(a));
    // Высокие трибуны. Входы на поле оставлены открытыми под настилами.
    for(let d of both) {
      const ar=a+.39;
      const pt=(u,h,r)=>[sin(ar)*r+u*cos(ar),h,cos(ar)*r-u*sin(ar)];
      b.beam(...pt(d*3.86,6.52,13.45),...pt(d*3.86,8.73,15.11),.11,bark,4);
      b.beam(...pt(d*3.99,4.62,14.35),...pt(d*3.86,6.52,13.45),.13,wood,4);
    }
    for(let k=0;k<4;k++){
      const A=a+PI/8, r=13.45+k*.55;
      b.box(sin(A)*r,6.7+k*.72,cos(A)*r,8.35,.24,.8,wood,A,'oak');
    }
  }
}
// A resting lion's body follows the hedge. The forepaws stop short of
// both walking lines through the measured fork, facing the arriving visitor.
function sphinx(b){
  const cream=0xeec789,skin=0xe4ac78,hair=0x362328,lapis=0x173d59;
  const x=-6.08,z=-.32;
  b.block(x-.06,.21,1.34,2.34);
  // The forequarters sit higher than the folded hind legs. Continuous
  // transverse sections avoid separate balls for the chest and haunch.
  const coat=0xe1aa60,flax=0xffde9a,brown=0x9b552f;
  function loft(rows,point,base,n=16){
    let ring;
    for(const row of rows){
      const next=Array.from({length:n},(_,i)=>point(row,cos(TAU*i/n),sin(TAU*i/n)));
      if(ring)for(let i=0;i<n;i++){
        const j=(i+1)%n,a=TAU*(i+.5)/n;
        side(b,ring[i],ring[j],next[j],next[i],row[5]||base,'',.89+.19*sin(a)+.067*cos(a))
      }
      ring=next
    }
  }
  const flank=([u,a,h,w,r],c,s)=>[x+a+c*w,h+r*s,u];
  loft([[-.90,.035,.93,.009,.024],[-.816,.065,.89,.26,.38],[-.677,.028,.874,.438,.59],
    [-.41,0,.90,.518,.696],[-.21,-.024,.907,.538,.674],[.044,-.047,.83,.54,.627],
    [.28,-.11,.753,.492,.511],[.62,-.109,.722,.47,.438],[.87,-.072,.705,.512,.503],
    [1.12,-.058,.659,.543,.517],[1.385,-.09,.727,.439,.401],[1.57,-.095,.718,.272,.248],
    [1.64,-.108,.711,.014,.028]],flank,coat,18);
  const vertical=([y,a,u,w,r],c,s)=>[x+a+c*w,y,u+r*s];
  loft([[.388,.124,z,.182,.296],[.582,.104,z,.289,.352],[.873,.076,z,.416,.445],
    [1.154,.031,z,.477,.473],[1.449,.009,z,.454,.442],[1.649,0,z,.282,.293],
    [1.818,0,z,.207,.217,skin],[1.979,.013,z,.208,.208,skin]],vertical,coat,18);
  for(const d of both){
    const haunch=d*.289;
    loft([[.398,haunch,.24,.061,.084],[.526,haunch,.19,.139,.162],[.795,haunch,.317,.152,.206],
       [.901,haunch,.473,.213,.329],[1.018,haunch,.61,.274,.482],[1.23,haunch,.65,.274,.48],
       [1.432,haunch,.619,.193,.343],[1.503,haunch,.619,.029,.065]],flank,coat);
    if(d===1)b.ball(x+.368,.19,.486,.17,.136,.271,flax,10);
    const v=z+d*.364;
    loft([[.125,.262,v,.21,.157],[.27,.203,v,.19,.168],[.382,.139,v,.176,.157],
      [.605,.105,v,.194,.173],[.879,.024,v,.223,.189],[1.148,.023,v,.309,.186],
      [1.323,.01,v,.237,.125],[1.391,.01,v,.081,.049]],vertical,coat);
    b.ball(x+.355,.177,v,.259,.156,.19,cream,12);
    for(let j=-1.5;j<2;j++){
      const a=x+.536-.019*j*j;
      b.ball(a,.128,v+j*.091,.121,.105,.054,flax,8);
      b.beam(a+.116,.092,v+j*.091,a+.149,.057,v+j*.091,.014,0x925735,4);
    }
    // Old gold cuffs with blue glass inserts and a line of beads.
    for(const [h,r,c] of [[.35,.187,brass],[.395,.183,lapis],[.44,.186,brass]]){
      b.cyl(x+.137,h,v,r,r-.006,.046,c,13,'metal')
    }
    b.ball(x+.321,.417,v,.025,.036,.035,0x3ecfa6,6,1);
    for(let j=0;j<27;j++){
      const u=(j%9)/9,S=Math.floor(j/9),a=.143+.14*S+.156*u;
      const begin=[x+.528-.132*S-.091*u,1.321-.174*S-.193*u,z+d*a];
      const end=[begin[0]+.06,begin[1]-.204,z+d*(a+.154)];
      side(b,begin,[begin[0]+.028,begin[1]-.013,z+d*(a+.055)],end,null,j%3?0xd18b47:cream,'',.9);
    }
  }
  // Tapered bib below the necklace, edged in amber strands.
  for(const d of both){
    const edge=(t,u)=>[x+.537+.055*sin(PI*t)-.141*t*t,u,z+d*(.273*(1-t)+.03)];
    for(let j=0;j<13;j++){
      const a=j/13,h=(j+1)/13,y=1.38-.76*a,Y=1.38-.76*h;
      const center=(t,k)=>[x+.574+.049*sin(PI*t)-.136*t*t,k,z];
      side(b,center(a,y),edge(a,y+.045),edge(h,Y+.045),center(h,Y),j%3?flax:cream,'',.87+.14*cos(a*PI));
      side(b,edge(a,y+.044),[x+.38,y+.044,z+d*.28],edge(h,Y+.044),null,coat,'')
    }
  }
  const tail=[[x-.27,.64,1.25],[x-.39,.401,1.61],[x-.32,.225,1.91],[x-.08,.173,2.053],[x+.19,.143,2.092],
    [x+.356,.125,1.96],[x+.441,.128,1.761]];
  for(let i=1;i<tail.length;i++)b.beam(...tail[i-1],...tail[i],.063,coat,7);
  b.ball(...tail.at(-1),.093,.088,.194,brown,8);
  // Broad beaded collar, striated linen and dark plaits around the cheeks.
  for(let i=0;i<6;i++)b.cyl(x+.135-i*.018,1.435+i*.046,z,.556-i*.046,.514-i*.046,.052,[brass,lapis,brass,0x3a9693,lapis,brass][i],15,'metal');
  for(let j=-7;j<=7;j++){
    const a=j*.179,q=x+.135+.556*cos(a),v=z+.556*sin(a);
    b.ball(q,1.43-.036*cos(a),v,.031,.042,.031,0xfad77d,5);
    if(j%3===0)b.ball(q,1.362-.036*cos(a),v,.023,.053,.025,0x34b7a0,5,1)
  }
  b.ball(x+.632,1.407,z,.055,.143,.124,brass,7);
  b.ball(x+.68,1.407,z,.026,.087,.078,0x20978c,7);
  b.ball(x-.104,2.16,z,.37,.511,.442,hair,10);
  for(const d of both){
    const p=(u,t)=>[x+.12+.21*t-.34*u,2.528-1.074*t+.05*u,z+d*(.245+.17*t+.221*u+.066*sin(t*PI))];
    for(let i=0;i<17;i++){
      const t=i/17,h=(i+1)/17,c=i%3===1?0xe6b357:lapis;
      side(b,p(0,t),p(1,t),p(1,h),p(0,h),c,'cloth');
      side(b,p(1,t),p(1,h),[x-.36,1.96,z+d*.207],null,lapis,'cloth');
    }
    b.beam(x+.192,2.33,z+d*.29,x+.29,1.74,z+d*.369,.05,hair,6);
    b.ball(x+.292,1.725,z+d*.369,.074,.108,.074,brass,6);
  }
  // Taper the face from the brow to the chin. Small inlaid facets catch
  // available light in the shade of the hedges.
  const profile=[[1.793,.089,.213,.144],[1.888,.219,.317,.061],[2.057,.303,.35,.023],[2.232,.318,.344,.017],[2.413,.319,.313,.012],[2.546,.235,.239,0]];
  const point=([h,w,r,a],i)=>[x+a+r*cos(i*PI/9),h,z+w*sin(i*PI/9)];
  for(let i=0;i<18;i++)for(let j=1;j<profile.length;j++){
    const a=profile[j-1],h=profile[j];
    side(b,point(a,i),point(a,i+1),point(h,i+1),point(h,i),skin,'',.82+.121*cos((i+1)*PI/9)+.046*j);
  }
  b.cyl(x,2.386,z,.363,.354,.068,brass,14,'metal');
  b.ball(x+.357,2.415,z,.044,.089,.079,0x20978c,7);
  for(const d of both){
    const pt=(u,h,a=0)=>[x+.374-u*u*1.98+a,h,z+u*d];
    side(b,pt(.044,2.155),pt(.125,2.206),pt(.255,2.197,.023),pt(.122,2.12),hair,'');
    side(b,pt(.056,2.154,.005),pt(.123,2.185,.009),pt(.197,2.173,.005),pt(.124,2.133,.009),0xffe8c2,'');
    b.ball(...pt(.123,2.156,.013),.019,.034,.033,0x2c1e1a,6);
    b.ball(...pt(.112,2.166,.031),.007,.009,.007,0xfff6cb,5,1);
    side(b,pt(.054,2.231),pt(.146,2.28),pt(.243,2.24),pt(.153,2.25),hair,'');
    side(b,[x+.37,2.187,z],pt(.056,2.017),[x+.428,2.014,z],[x+.403,2.096,z],skin,'',d>0?.83:1.12);
    side(b,[x+.389,1.941,z],pt(.102,1.948),[x+.385,1.902,z],null,0x903e3c,'');
  }
}
function labyrinth(b,R){
  // Keep each collision plane identical to the corresponding ink mark.
  // Hide the old cross path under continuous turf.
  if(!b.collisionOnly)pathStones(b,floor);
  for(const [x,z,w,d] of mazeWalls){
    b.block(x,z,w,d);
    if(b.collisionOnly)continue;
    const g=random(x*94127+z*8612),len=Math.max(w,d),r=Math.min(w,d)*.5;
    const h=5.85+.34*g();
    relief(b,x,z,w,d,h,g);
    const n=Math.ceil(len/2.62);
    for(let i=0;i<n;i++) {
      const v=((i+.5)/n-.5)*len,u=x+(w>d?v:0),a=z+(w>d?0:v);
      tuft(b,u,h,a,w>d?1.26:.51,.54+R()*.36,w>d?.51:1.26,g,0x557444,'leaves',5);
    }
  }
  // Leave the eastern approach to the guardian and both arms of its
  // T-junction passable. Behind it, a hedge blocks the false direct path.
  const {ox,oy,oz}=b;
  b.frame(ox+15.77,oy,oz-.34);
  if(b.collisionOnly)b.block(-6.14,.21,1.34,2.34);
  else sphinx(b);
  b.frame(ox,oy,oz);
  if(b.collisionOnly)return;
  // Bronze gate, three house-coloured pennants and two warm lanterns.
  // Posts lie in the east boundary hedges, not in the walkable opening.
  for(const s of both){
    const z=s*1.48;
    b.box(15.69,1.83,z,.51,3.64,.42,0x5e4730,0,'oak');
    b.box(15.7,.29,z,.54,.58,.45,0xb9a68a,0,'stone');
    for(const y of [.6,2.99,3.51])b.box(15.69,y,z,.58,.105,.5,brass,0,'gold');
    b.beam(15.57,2.39,z,15.57,3.54,s*.47,.093,wood,6);
    lantern(b,15.82,2.32,s*1.09,.91);
  }
  b.box(15.72,3.58,0,.51,.3,3.34,0x563f2b,0,'oak');
  for(let i=-1;i<=1;i++){
    const z=i*.51,color=[0x8b212e,0x315a9f,0x316b55][i+1];
    b.face([15.99,3.49,z-.226],[15.99,3.49,z+.226],[15.99,3.03,z+.226],[15.99,3.03,z-.226],color,'cloth');
    b.face([15.99,3.04,z-.226],[15.99,3.04,z+.226],[15.99,2.83,z],null,color,'cloth');
    b.quad([15.999,3.39,z],[15.999,3.23,z+.095],[15.999,3.07,z],[15.999,3.23,z-.095],0xffcc68);
  }
  // The cold glints near the final turn hint at the object beyond.
  for(const [i,x,z] of [[0,10.35,-3.45],[1,6.9,10.35],[2,-6.9,6.9],[3,-13.8,-3.45],[4,-6.9,-3.45],[5,0,-13.8]]){
    const u=x+.99,v=z+.98;
    b.cyl(u,.01,v,.099,.079,1.83,wood,6,'oak');
    lantern(b,u,1.83,v,.81);
    flag(b,u,1.75,v,[0x7f3444,0x295678,0x7b522b,0x25596e,0x28467d,0x395636][i],brass,.39,.62,0,1)
  }
}
// Stonework courses and petal channels around the court's two water surfaces.
function fountain(b,x,z,cold){
  const pale=0xd7c5ac,bright=0xf1dfbf,dark=0x746259,verdigris=0x54776c;
  const pier=(y,r,R,h,c,tex='marble')=>b.cyl(x,y,z,r,R,h,c,16,tex);
  const at=(a,v,h)=>[x+v*cos(a),h,z+v*sin(a)];
  // Hollow curb. Avoid a closed cylinder covering the water in the basin.
  const profile=[[3.526,.14,0x6b5651],[3.561,.24,0xa99681],[3.559,.369,0x67544c],
    [3.53,.44,pale],[3.612,.5,bright],[3.60,.59,cold?snow:0xd2ba95],[3.19,.59,dark],[3.176,.49,0xa59a8c]];
  for(let i=0;i<12;i++){
    const a=i*TAU/12,A=(i+1)*TAU/12;
    for(let j=0;j<profile.length-1;j++){
      const [r,y,c]=profile[j],[R,Y]=profile[j+1];
      side(b,at(a,r,y),at(A,r,y),at(A,R,Y),at(a,R,Y),c,'marble',.87+.181*cos(a),1,.81)
    }
    const u=a+PI/12;
    b.quad(at(u-.082,3.538,.297),at(u,3.502,.423),at(u+.082,3.538,.297),at(u,3.502,.185),0x9e7951,'metal');
  }
  pier(.516,3.25,3.25,.03,0x3f797b,'water');
  pier(.541,.97,.94,.176,dark,'stone');
  pier(.712,.964,.76,.164,pale);
  pier(.876,.758,.697,.075,verdigris,'metal');
  pier(.941,.615,.44,.881,0x927e6b,'stone');
  pier(1.806,.51,.73,.216,pale);
  pier(2.02,.745,.762,.122,verdigris,'metal');
  pier(2.14,.769,1.481,.351,dark);
  pier(2.49,1.481,1.554,.079,pale);
  pier(2.569,1.551,1.542,.043,0xc49755,'metal');
  pier(2.612,1.467,1.467,.011,0x519289,'water');
  for(let k=0;k<16;k++){
    const a=TAU*k/16;
    b.beam(...at(a,.644,.912),...at(a,.453,1.833),.078,pale,5);
    for(let d of both)side(b,at(a,.743,2.061),at(a+.186*d,1.068,2.239),at(a,1.476,2.492),at(a,1.208,2.225),d>0?0xb49b75:bright,'marble');
    if(k%2)continue;
    b.beam(...at(a,1.412,2.55),...at(a,1.631,2.546),.094,verdigris,6);
    const stream=t=>at(a,1.597+.835*t,2.574+.28*t-2.309*t*t);
    for(let j=0;j<6;j++){
      const p=stream(j/6),q=stream((j+1)/6);
      b.beam(...p,...q,.056-j*.003,0x94cdde,4);
      b.beam(p[0]+.041*cos(a),p[1],p[2]+.041*sin(a),q[0]+.041*cos(a),q[1],q[2]+.041*sin(a),.011,0xd4f5fe,3,1);
    }
    const [U,,V]=stream(1);
    ring(b,U,.554,V,.32,0,.32,.07,0x6ca9ab,14);
    b.face([U-.51,.553,V-.51],[U+.51,.553,V-.51],[U+.51,.553,V+.51],[U-.51,.553,V+.51],0x8fd8e5,'warm',2,1,1,.38)
  }
  pier(2.612,.355,.267,.233,pale);
  pier(2.845,.266,.337,.103,verdigris,'metal');
  pier(2.948,.276,.14,.384,dark);
  for(let k=0;k<8;k++){
    const a=TAU*k/8;
    for(const d of both)b.face(at(a,.245,2.957),at(a+.36*d,.266,3.218),at(a,.347,3.552),at(a,.343,3.236),d>0?0x967042:brass,'metal')
  }
}
function quadCourt(b,R,season) {
  floor(b,0,.027,0,32,32,0xbeb6a2,'floor',8,8);
  for(let u of both) for(let v of both) {
    const x=u*9,z=v*9;
    floor(b,x,.045,z,10,10,0x978362,'floor',4,4);
    bench(b,x,4.1*v,v);
    lampPost(b,3.3*u,3.36*v,2.76);
    b.cyl(x,.043,z,3.52,3.52,.47,0xd7c9af,12,'stone');
    b.block(x,z,5.6,5.6);
    if(u===1&&v===1) {
      fountain(b,x,z,season==='winter');
    } else {
      // Raised borders retain a ring of evergreen leaves throughout the year.
      const g=random(Math.round((x+z*38)*3137));
      b.cyl(x,.422,z,3.59,3.59,.126,season==='winter'?snow:0xc8ac8c,12,'marble');
      for(let j=0;j<27;j++){
        const a=j*TAU/27,R=2.64+g()*.19;
        tuft(b,x+R*cos(a),.717,z+R*sin(a),.53,.259+.23*g(),.56,g,j%2?0x335146:0x466f52,'leaves',5);
        if(season==='winter')tuft(b,x+R*cos(a),.941,z+R*sin(a),.486,.139*g()+.192,.485,g,snow,'snow',4);
      }
      b.cyl(x,.48,z,3.26,3.26,.06,season==='winter'?snow:0x61854b,12,season==='winter'?'snow':'grass');
      tree(b,x,z,7+R()*3,R,season);
    }
  }
  // Банка с синим огоньком (книга 1).
  b.cyl(-9.8,.655,4.11,.14,.13,.25,0x429bff,7,'',1);
  b.cyl(-9.8,.9,4.11,.135,.135,.05,brass,6);
  b.glow(-9.8,.78,4.11,.8,0x44aaff);
}
// Irregular curved verges and coursed stone borders soften the four lawns.
function verge(b,x,z,w,d,R,frost) {
  let edge=[x+w,0,z],inside=[x+w*.46,.29,z];
  for(let i=1;i<=12;i++) {
    const a=i*TAU/12,g=i===12?1:.84+R()*.17;
    const E=[x+w*cos(a)*g,-.013,z+d*sin(a)*g],I=[x+w*.46*cos(a),.252+R()*.081,z+d*.44*sin(a)];
    side(b,edge,E,I,inside,frost?snow:0x88a861,frost?'snow':'grass',.92+.09*sin(a));
    side(b,inside,I,[x,.4,z],null,frost?snow:0x829e58,frost?'snow':'grass');
    edge=E;inside=I;
  }
}
function border(b,x,z,d,season) {
  const cold=season==='winter',g=random((d+2)*4812+x*32+z),v=Math.sign(z);
  const p=(q,h,i)=>[x+d*(2.16*(1-cos(q))+.19*cos(q)*i),h,z+v*(3.23*sin(q)-.19*sin(q)*i)];
  for(let j=0;j<8;j++){
    const a=PI/2*j/8,t=PI/2*(j+1)/8,h=.39+.05*g(),c=cold?snow:0xcdb899;
    for(let k of both){
      side(b,p(a,h,k),p(t,h,k),p(t,0,k),p(a,0,k),0x9e8b72,'stone',k<0?.79:1.01);
      side(b,p(a,h+.13,k*1.29),p(t,h+.13,k*1.29),p(t,h,k*1.29),p(a,h,k*1.29),c,'stone',.93);
    }
    side(b,p(a,h+.13,-1.29),p(t,h+.13,-1.29),p(t,h+.13,1.29),p(a,h+.13,1.29),c,cold?'snow':'stone',1.05);
    const pt=p((a+t)*.5,.34,3.2);
    tuft(b,...pt,.59,.34+.42*g(),.61,g,cold?snow:season==='autumn'?0xb77e3f:j%2?0x4b7247:0x73934a,cold?'snow':'leaves',4);
  }
  // Use small separate blocks instead of closing the corner of the path.
  for(let i=0;i<4;i++) {
    const [u,,w]=p((i+.5)*PI/8,0,0);
    b.block(u,w,.82,1.07);
  }
}
function grounds(b,R,season) {
  const frost=season==='winter';
  // Retain the path dimensions. Carved dark borders, brass studs and
  // a compass rose are inlaid in the pavement under the crossing.
  for(let s of both){
    floor(b,2.52*s,.031,0,.217,31.96,0x685d55,'marble',1,29);
    floor(b,2.367*s,.033,0,.049,31.96,0xcaa26a,'metal',1,21);
    for(let j=-10;j<=10;j++){
      const z=j*1.38,x=s*2.521;
      b.quad([x-.09,.036,z],[x,.036,z+.16],[x+.09,.036,z],[x,.036,z-.16],0xedd8af,'marble')
    }
    for(let z of [-12,-4,4,12]){
      const x=s*2.19;
      b.cyl(x,.027,z,.329,.292,.185,0x4a4441,8,'metal');
      b.cyl(x,.205,z,.294,.254,.174,0x6c6158,8,'metal');
      for(let h of [.41,1.35,1.63])b.cyl(x,h,z,h<1?.263:.216,h<1?.245:.212,.071,brass,8,'metal');
      for(let j=0;j<7;j++){
        const a=j*TAU/7;
        b.beam(x+.224*sin(a),.47,z+.224*cos(a),x+.19*sin(a),1.372,z+.19*cos(a),.023,0x9d8560,4)
      }
      b.cyl(x,2.563,z-.12,.054,.012,.149,brass,5,'metal');
    }
  }
  ring(b,0,.032,0,2.18,0,2.18,.099,0x584a43,48);
  ring(b,0,.034,0,2.095,0,2.095,.02,0xd2b073,48);
  for(let i=0;i<16;i++){
    const uv=(q,r)=>[r*sin((i+q)*PI/8),.033,r*cos((i+q)*PI/8)];
    for(let s of both)b.face(uv(0,.174),uv(s*.5,.87),uv(0,i%2?1.39:1.945),null,s===1?0x9e7661:0x69574b,'marble')
  }
  // Дорожки расходятся перед парадной лестницей, оставляя обзор замка.
  for(let d of both) {
    floor(b,d*9.3,.024,0,13.4,3.6,frost?0xa8a8b1:0xc5a880,'floor',4,1);
    floor(b,d*2.76,.025,0,.26,32,0xb39b77,'stone',1,12);
    for(let v of both)border(b,d*3.65,v*6.27,d,season);
    for(let k=0;k<5;k++) {
      if(k===2)continue;
      const z=12-k*6, x=d*3.65;
      b.box(x,.43,z,.8,.86,.8,0x99877b,0,'stone');
      b.box(x,.131,z,.98,.25,.98,0x938677,0,'stone');
      b.box(x,.772,z,.895,.083,.895,0xb69e80,0,'stone');
      b.quad([x-d*.405,.735,z-.28],[x-d*.405,.735,z+.28],[x-d*.405,.275,z+.28],[x-d*.405,.275,z-.28],0x5e5453,'stone');
      b.quad([x-d*.411,.702,z],[x-d*.411,.51,z+.152],[x-d*.411,.309,z],[x-d*.411,.51,z-.152],0xeabf71,'gold');
      b.block(x,z,.8,.8);
      b.box(x,.885,z,.96,.095,.96,0xd5b99b,0,'stone');
      if(k===4) {
        b.cyl(x,.9,z,.105,.061,6.6,wood,6,'oak');
        flag(b,x,7.21,z,d<0?0x9d2731:0x204478,brass,1.4,3.7);
        b.ball(x,7.52,z,.152,.17,.152,brass,5);
      } else if(k===0) {
        b.cyl(x,.917,z,.402,.27,.24,0xbdab99,8,'stone');
        b.ball(x,1.295,z,.231,.235,.231,0xd4bea4,6);
      } else lantern(b,x,.99,z,1.57);
      grasses(b,d*5.64,z+.47,1.16,R,9,true,frost);
    }
    for(let v of both) {
      const x=d*(10.32+1.8*R()), z=v*(8.5+R()*2.5);
      const g=random((x+z*5)*1721);
      verge(b,x,z,3.61,4.21,g,frost);
      for(let i=0;i<5;i++) {
        const y=z+v*(g()-.5)*3.8;
        stone(b,x+d*(2.11+g()),.01,y,.7+g(),.39+g()*.72,.73,frost?snow:0x969582,g);
      }
      tree(b,x,z,9+R()*2,R,season);
      // Juniper branches and red berries break up the lawn edges.
      for(let j=0;j<11;j++){
        const a=(j+g()*.23)*TAU/11,u=x+2.64*cos(a),w=z+2.84*sin(a),h=.486+.344*g();
        tuft(b,u,h*.79,w,.831,h*.73,.892,g,j%2?0x3e724e:0x305547,'leaves',6);
        if(frost)tuft(b,u,h*1.28,w,.672,.305*h,.615,g,snow,'snow',5);
        for(let k=0;k<4;k++){
          const q=a+(g()-.5)*1.87;
          tuft(b,u+.57*cos(q),h*1.064,w+.57*sin(q),.067,.062,.069,g,frost?0xba3529:season==='autumn'?0xe28852:0xcebb91,'',3);
        }
      }
      for(let i=0;i<3;i++)stone(b,x+(R()-.5)*4,0,z+1.4+R(),.48+R()*.4,.2+.6*R(),.67,frost?snow:0x9eaba5,R);
    }
  }
  floor(b,0,.025,0,5.32,32,0xd6c7b9,'floor',2,11);
  for(let i=0;i<4;i++) {
    const z=13.6+i*.63;
    b.box(0,.01+.016*i,z,6.1+i*.28,.061+.035*i,.63,0xc8bcb0,0,'stone');
  }
}
function garden(b,R,season,mandrake) {
  const frost=season==='winter',frame=0x4d7263;
  const x=mandrake?8.4:-8.4,z=8.67;
  // Дверной проём оставлен открытым. Лицевые стёкла не перекрывают обзор растений.
  floor(b,x,.056,z,10,12,0xb68968,'brick',4,5);
  floor(b,x,.045,1.27,2.5,3.77,0xb99d73,'floor',1,2);
  for(let k of both) {
    const xx=x+5*k;
    b.box(xx,.48,z,.25,.96,12,0x9b6852,0,'brick');
    b.block(xx,z,.27,12);
    b.box(xx,4.19,z,.16,.22,12,frame,0,'metal');
    for(let j=0;j<3;j++) {
      const t=z-6+4*j,u=t+4;
      b.quad([x,6.32,t],[x,6.32,u],[xx,4.26,u],[xx,4.26,t],0x97bcae,'glass',0,2,3);
      b.quad([xx,4.22,t],[xx,4.22,u],[xx,.92,u],[xx,.92,t],0x94b4ac,'glass',0,2,2);
    }
    for(let j=0;j<=3;j++) {
      const tz=z-6+4*j;
      b.box(xx,2.1,tz,.24,4.24,.24,frame,0,'metal');
      b.beam(xx,4.29,tz,x,6.39,tz,.126,frame,4);
    }
    b.box(x+1.58*k,2.13,z-6,.23,4.26,.23,frame,0,'metal');
    b.box(x+3.25*k,.46,z-6,3.4,.92,.22,0xb38668,0,'brick');
    b.block(x+3.25*k,z-6,3.42,.26);
    const sx=x+3.15*k;
    b.box(sx,.99,z,1.84,.18,8.4,wood,0,'oak');
    b.block(sx,z,1.84,8.45);
    for(let d of both)b.box(sx,.48,z+d*3.8,1.26,.96,.25,bark,0,'oak');
    for(let j=0;j<5;j++) {
      const tz=z-3.3+j*1.65;
      const g=random(23771+j*71+sx*102),herbs=Array.from({length:7},()=>R());
      if(mandrake && j===1){
        // II.6. A deep nursery box holds about a hundred seedlings.
        b.box(sx,1.26,tz,1.59,.36,1.57,wood,0,'oak');
        b.box(sx,1.448,tz,1.48,.028,1.46,0x43352c,0,'rock');
        for(let d of both){
          b.box(sx+d*.765,1.48,tz,.073,.11,1.58,0xaf774a,0,'oak');
          b.box(sx,1.48,tz+d*.755,1.52,.11,.065,0xaf774a,0,'oak');
        }
        for(let row=0;row<10;row++)for(let n=0;n<10;n++){
          const u=sx+(row-4.5)*.142,v=tz+(n-4.5)*.141,h=1.63+.08*g();
          for(let l=0;l<3;l++){
            const a=l*TAU/3+row+n;
            const p=(r,s,y)=>[u+cos(a)*r-s*sin(a),y,v+sin(a)*r+s*cos(a)];
            side(b,p(0,0,1.458),p(.05,-.031,h-.068),p(.09,0,h),p(.05,.031,h-.063),l?0x668447:0x895379,'leaves',.86+.34*g());
          }
        }
        continue
      }
      b.cyl(sx,1.08,tz,.27,.411,.47,0xa85e3e,10);
      b.cyl(sx,1.496,tz,.441,.453,.083,0xc68256,10);
      b.cyl(sx,1.574,tz,.392,.393,.011,0x483329,10,'rock');
      for(let i=0;i<7;i++){
        const c=mandrake?[0x904e76,0x658942,0x5b813c][i%3]:[0x3f9251,0x89ad56,0x388462][(i+j)%3];
        const h=(.73+.32*herbs[i])*(mandrake?.61:.88);
        frond(b,sx,1.572,tz,i*2.398+j,h,.22*h,c,i%2?.33:1.21);
      }
      if(!mandrake){
        const y=2.51+.34*g(),c=[0xe3b438,0x9364b0,0xd97565,0xf0e6bb,0xbc5c9d][j];
        b.cyl(sx,1.57,tz,.031,.024,y-1.57,0x51713a,5);
        for(let i=0;i<8;i++)frond(b,sx,y,tz,i*PI/4,.32,.14,c,.36,'');
        b.ball(sx,y+.06,tz,.14,.18,.14,brass,5);
      }
    }
  }
  b.box(x,6.39,z,.24,.26,12.52,frame,0,'metal');
  b.box(x,4.24,z-6,10,.22,.2,frame,0,'metal');
  b.box(x,2.14,z+6,10,4.3,.23,0x77b3ae,0,'glass'); b.block(x,z+6,10,.28);
  for(let q=0;q<(mandrake?3:1);q++)b.box(x+(q-(mandrake?1:0))*.28,4.8,z-6,.12,.71,.13,brass,0,'',1);
  if(mandrake) {
    for(let k of both){
      const x0=x+k*3.1;
      b.beam(x0,5.08,z,x0,3.27,z,.055,0x478048,4);
      for(let i=0;i<13;i++){
        const a=i*TAU/13,p=(r,d,h)=>[x0+r*cos(a)-d*sin(a),h,z+r*sin(a)+d*cos(a)];
        for(let d of both){
          side(b,p(0,0,3.41),p(.56,d*.24,3.31),p(.91,d*.16,3.03),p(.52,0,3.18),d>0?0xe8ad90:0xd27c80,'');
          side(b,p(.52,0,3.18),p(.91,d*.16,3.03),p(.83,0,2.78+.084*sin(i)),null,0xf6c4b6,'');
        }
        b.beam(...p(.08,0,3.19),...p(.32,0,2.89+.094*sin(i)),.023,brass,3);
      }
      b.ball(x0,3.2,z,.25,.17,.25,brass,5);
      // Ear defenders rest on the edges of the benches, clear of the aisle.
      b.box(x0-k*.92,1.069,z, .43,.099,7.98,0x95613e,0,'oak');
      for(let i=0;i<10;i++){
        const a=x0-k*.92,v=z-3.6+i*.789;
        const col=i===0&&k<0?0xe598b5:[0x854637,0x40484c,0xa6835f,0x6a6d58][i%4];
        for(let d of both)b.ball(a,1.196,v+d*.143,.092,.101,.084,col,4);
        const p=(t,w)=>[a+w,1.213+.239*sin(t*PI/6),v+.158*cos(t*PI/6)];
        for(let q=0;q<6;q++)b.quad(p(q,-.041),p(q,.041),p(q+1,.041),p(q+1,-.041),iron);
      }
    }
  }
  for(let j=0;j<3;j++){
    floor(b,-x+j*3.2-3.2,.038,8,2.8,10,0x79553c,'bark',1,3);
    for(let i=0;i<5;i++) {
      const u=-x+j*3.2-3.2,v=4.2+i*1.88;
      if(!frost) {
        b.ball(u,.46,v,.62,.54,.62,season==='autumn'?0xe78e24:0x7da34a,5);
        b.cyl(u,.92,v,.08,.055,.29,bark,4);
      } else stone(b,u,0,v,.65,.44,.61,snow,R);
    }
  }
  for(let k of both) {
    fir(b,k*13,-11.2,7.3+R()*2,R,frost,true);
    grasses(b,k*9,-8.75,4,R,14,true,frost);
  }
}
function corral(b,R,season) {
  // Две огороженные секции с центральным проходом.
  for(let k of both) {
    const x=k*8.8,z=8.89;
    for(let d of both){
      for(let j=0;j<4;j++) {
        b.box(x+d*5.5,.87,z+(j-1.5)*3.67,.24,1.74,.24,wood,0,'oak');
        if(j===1||j===2)b.box(x+(j-1.5)*4,.87,z+d*5.5,.24,1.74,.24,wood,0,'oak');
      }
      b.block(x+d*5.5,z,.24,11);b.block(x,z+d*5.5,11,.24);
      for(let h of [.57,1.33]){
        b.box(x+d*5.5,h,z,.17,.18,11.3,0xbd8454,0,'oak');
        if(d<0&&h>1){
          // Shallow dip between the front posts leaves room to see a bow.
          for(const sign of both){
            b.box(x+sign*3.825,h,z-5.5,3.65,.18,.17,0xbd8454,0,'oak');
            b.beam(x+sign*2,h,z-5.5,x+sign*1.63,.96,z-5.5,.098,0xac7547,6);
          }
          b.box(x,.96,z-5.5,3.38,.135,.17,0xbd8454,0,'oak')
        }else b.box(x,h,z+d*5.5,11.3,.18,.17,0xbd8454,0,'oak');
      }
    }

    for(let i=0;i<4;i++)fir(b,k*(12.2-2.5*i),-8-R()*5,8+5*R(),R,season==='winter',i===0);
  }
}
// В русской версии т. 2, гл. 7–8 тыквы к Хэллоуину
// вырастают до размеров кареты. Весной здесь видна рассада.
function pumpkins(b,season){
  const frost=season==='winter',autumn=season==='autumn';
  const R=random(3041);
  floor(b,8.22,.041,11.9,9.86,7.84,frost?0xc4d1db:0x80543b,frost?'snow':'floor',4,3);
  b.block(8.22,11.9,9.84,7.82);
  for(let i=0;i<5;i++){
    const x=3.38+2.42*i;
    b.cyl(x,0,8.07,.097,.129,1.16,bark,5,'bark');
    if(frost)b.cyl(x,1.16,8.07,.133,.097,.09,snow,5);
    if(i<4)for(let y of [.38,.89])b.beam(x,y,8.06,x+2.42,y+.08,8.06,.076,wood,4);
  }
  if(frost){
    for(let i=0;i<5;i++){
      const x=4.76+R()*6,z=10.35+R()*4;
      stone(b,x,0,z,1.72,.46+R()*.71,1.36,snow,R);
    }
    return;
  }
  for(let i=0;i<6;i++){
    const x=4.97+(i%3)*3.21,z=i<3?10.17:14.02;
    const r=(.8+.2*R())*(autumn?1.75:season==='summer'?.73:.21);
    const lo=[x,r*.71,z],hi=[x,r*1.45,z],mat=autumn?0xe57520:season==='summer'?0xd8a535:0x9cbe6b;
    for(let j=0;j<20;j++){
      const lobes=(n,h,w)=>[x+w*r*sin(n*PI/10)*(n%2?.903:1),h*r,z+w*r*cos(n*PI/10)*(n%2?.903:1)];
      const u=lobes(j,1.56,.47),v=lobes(j+1,1.56,.47),o=lobes(j,.82,1),p=lobes(j+1,.82,1),c=lobes(j,.09,.58),d=lobes(j+1,.09,.58);
      const k=.87+.096*sin(j*.3)+.11*(j%2);
      side(b,hi,u,v,null,mat,'',k*1.14);
      side(b,u,v,p,o,mat,'',k);
      side(b,o,p,d,c,mat,'',k*.74);
      if(j%4===0)side(b,lo,[x+r*.65*sin(j),.51,z+r*.55*cos(j)],[x+1.54*sin(j),.16,z+1.63*cos(j)],null,0x446832,'leaves');
    }
    limb(b,hi,[x+.14,1.83*r,z-.12],.118*r,.076*r,0x59622c,5);
  }
}
function woodland(b,id,R,season) {
  const cold=season==='winter';
  floor(b,0,.018,0,32,32,cold?0xacbfcd:0x506449,cold?'snow':'grass',8,8);
  if(['forest','lair','deep'].includes(b.zone.id))bridleway(b,season,grasses,0,0,16);
  const grove=id==='forest',spider=id==='lair';
  // The central bridleways remain clear between the adjoining cells.
  for(let a of both)for(let d of both){
    if(grove&&a>0&&d>0){
      if(b.zone.id==='forest')pumpkins(b,season);
      for(let j=0;j<4;j++)fir(b,14.79,4.96+2.75*j,11+R()*8,R,cold,j%2===0);
      continue
    }
    for(let j=0;j<7;j++){
      const x=a*(j<3?12+R()*3:3.4+(j-3)*2.3+R()),z=d*(j<3?4.2+j*3.62:13+R()*2);
      fir(b,x,z,10+R()*14,R,cold,j%3===0);
    }
    if(grove) {
      tree(b,a*(4.08+R()),d*(4.67+R()*3),10+R()*3,R,season);
      fir(b,a*(8.1+R()),d*(7.4+R()*3),12+R()*6,R,cold,true);
    }
    for(let j=0;j<3;j++){
      let x=a*(3.6+R()*8.5),z=d*(4+R()*8.5);
      // Keep stones and their collision boxes outside the sleeper's footprint.
      if(id==='clearing'&&x>0&&x<9.55&&z>0&&z<9.35)z=9.76+z*.23;
      stone(b,x,0,z,.5+R(),.36+.49*R(),.52+R(),cold?snow:0x6c776f,R);
      grasses(b,x+.5,z+.3,1.2,R,6,false,cold);
    }
  }
  // Oak roots and silver tracks from the first book belong to the
  // forest edge only. The trail and the pine stand have their own ground.
  const g=random(id==='lair'?192:b.zone.id==='woods'?216:332);
  for(let k of both)for(let j=0;j<5;j++){
    const x=k*(2.83+g()*2.12),z=-13+j*6.3+g()*1.51;
    if(j%2===0)ferns(b,x,z,g,cold);
    const a=g()*PI;
    for(let i=0;i<9;i++){
      const u=x+k*g(),v=z+g()*1.42,t=a+i*2.4;
      const pt=(r,h,q)=>[u+r*cos(t)-q*sin(t),.023+h,v+r*sin(t)+q*cos(t)];
      if(b.distant){if(cold)g();continue}
      if(!cold)side(b,pt(0,0,0),pt(.08,.027,.046),pt(.19,.009,0),pt(.079,.018,-.038),i%2?0xb28339:0x825137,'leaves');
      else side(b,pt(0,0,0),pt(.08,.18+.19*g(),.08),pt(.04,0,.011),null,0x8d805c,'leaves');
    }
  }
  if(grove && b.zone.id!=='forest'){
    const pine=b.zone.id==='deep';
    for(let k of both)for(let j=0;j<5;j++){
      const x=k*(4.66+2.28*j),z=4.79+(pine?1.16:3.4)*g();
      if(pine)fir(b,x,z,11+g()*10,g,cold);
      else {
        verge(b,x,z,2.31,2.9,g,cold);
        tuft(b,x,.58,z,1.1,.69,1.25,g,cold?snow:0x506a42,cold?'snow':'leaves',6);
      }
    }
  } else if(grove) {
    for(let i=0;i<16;i++){
      const z=-14+i*1.76,x=sin(z*.45)*1.37;
      if(b.distant){R();R();continue}
      b.ball(x,.041,z,.04+R()*.09,.015,.06+R()*.151,0xcdf5ff,4,1);
      b.glow(x,.105,z,.32,0xb3e8ff,.6);
    }
  } else if(spider) {
    // Купол паутины собран из радиальных нитей, а не из плоской вывески.
    const x=-7.35,z=7.55;
    const pt=(i,t)=>[x+4.58*sin(i*TAU/10)*t,6.25-5.9*t*t-(i%1)*.29,z+4.62*cos(i*TAU/10)*t];
    for(let i=0;i<10;i++){
      for(let j=1;j<=4;j++) {
        const p=pt(i,j*.25),q=pt(i,(j-1)*.25),c=pt(i+1,j*.25);
        b.beam(...p,...q,.029,0xa6bbc6,3);
        b.beam(...p,...c,.018,0x9aacbd,3);
      }
      if(i%2===0)b.beam(...pt(i,.75),x+6*sin(i*TAU/10),7.4,z+6*cos(i*TAU/10),.026,0xd8dfe5,3);
    }
    const oval=(...args)=>b.distant?b.ball(...args,7):smoothOval(b,(...p)=>p,...args,12);
    oval(x,1.35,z+1.08,1.38,1.32,1.85,0x463834);
    oval(x,1.3,z-.71,1.24,.91,1.16,0x665956);
    b.block(x,z,3.24,3.96);
    // Fine bristles break up the silhouette of the old spider. Its two
    // curved mandibles sit under the clouded eyes (II.15, VI.22).
    for(let j=0;j<192;j++){
      const a=g()*TAU,u=g()*1.8-.73,s=j%2?1:0;
      const p=(r,q)=>[x+sin(a+q)*cos(u)*(s?1.38:1.24)*r,1.3+sin(u)*(s?1.32:.91)*r,z+(s?1.08:-.71)+cos(a+q)*cos(u)*(s?1.85:1.16)*r];
      side(b,p(.87,.08),p(1.16+g()*.09,.013),p(.95,-.07),null,j%3?0x382e2f:0x887b70,'');
    }
    for(let d of both){
      const root=[x+.39*d,1.13,z-1.61],joint=[x+.51*d,.89,z-2.21],end=[x+.13*d,.61,z-2.33];
      limb(b,root,joint,.23,.17,0x403435,7);
      limb(b,joint,end,.17,.013,0x231f25,6);
      if(!b.distant)b.ball(...joint,.193,.195,.194,0x544039,6);
      b.ball(x+.59*d,1.94,z-1.13,.36,.24,.39,0x5b4c43,6);
    }
    for(let k of both)for(let i=0;i<4;i++){
      const u=x+k*(2.21+sin(i*PI/3)*.79),v=z+i*1.08-1.72+.17*sin(i*2+k);
      const joint=[u,2.18+.41*sin(i*PI/3)+.14*k*cos(i*3),v],knee=[u+.44*k,1.19,v+.29*(i-1)];
      limb(b,[x+k*.57,1.36,z+i*.39-.75],joint,.21,.141,0x443835,6);
      limb(b,joint,knee,.148,.097,0x352e30,5);
      const contact=[x+k*(2.88+sin(i*PI/3)),.016,v+.5*(i-1)];
      if(b.distant){
        limb(b,knee,contact,.099,.022,0x352e30,5);
        b.ball(...joint,.178,.177,.175,0x695952,5)
      }else{
        const ankle=[contact[0]-.092*k,.235,contact[2]+.076];
        limb(b,knee,ankle,.103,.056,0x594748,5);
        limb(b,ankle,contact,.06,.022,0x291f25,4);
        b.ball(...joint,.182,.173,.17,0x806958,4)
      }
      // Each of the eight lenses sits on the curved carapace. A recessed
      // rim, milky lens and a tiny catchlight share a single static batch.
      const X=k*[.17,.38,.623,.84][i],Y=[.086,.347,.229,.45][i];
      const Z=-.71-1.16*Math.sqrt(1-(X/1.24)**2-(Y/.91)**2);
      const radius=[.149,.11,.096,.081][i];
      if(b.distant)b.ball(x+X,1.3+Y,z+Z,radius,radius,radius,0xcfdce6,4);
      else{
        const eye=(n,r,h)=>{
          const dx=radius*r*sin(n*PI/3),dy=radius*r*cos(n*PI/3);
          return [x+X+dx,1.3+Y+dy,z+Z-radius*h+.76*X*dx+.95*Y*dy]
        };
        for(let n=0;n<6;n++){
          const A=eye(n,.86,.59),B=eye(n+1,.86,.59);
          b.face(eye(n,1.52,-.74),eye(n+1,1.52,-.74),B,A,0x332931);
          b.face(A,B,eye(0,0,1),null,0xcfdce6,'',0,1,1,n%5?.86:1.18);
        }
        b.face(eye(0,.61,.84),eye(5,.67,.82),eye(5.3,.21,1.03),null,0xffffff,'',1)
      }
    }
  } else {
    // Примятая площадка среди сломанных стволов.
    for(let k of both)for(let i=0;i<2;i++){
      let x=k*(5.5+i*3.5),z=-7-R()*4;
      b.cyl(x,0,z,.65,.51,1.87,bark,7,'bark');
      b.cyl(x,1.87,z,.49,.47,.04,0xcead76,7,'oak');
      for(let j=0;j<3;j++)b.beam(x+R()*.45,1.54,z+R()*.25,x+R()-.4,2.38+R()*.42,z-R()*.33,.092,wood,4);
      b.beam(x,.5,z+1.19,x+R(),.26,z+4.84,.49,bark,6);b.block(x,z+2.86,1.05,3.7);
    }
    sleepingGiant(b,cold);
  }
}
function squid(b,a){
  const x=6.06+.41*sin(a*.34),z=6.24+.59*cos(a*.19);
  const [X,,Z]=b.global(x,0,z),c=b.cam;
  const range=c?Math.hypot(X-c.x,Z-c.z)*Math.min(1,(c.fov||1.12)/1.12):0;
  const close=range<13,n=close?12:7,m=close?8:5,base=0x753746;
  // Only the upper mantle and three arms clear the water. The mantle
  // tapers away from the crown, with translucent-looking lateral fins.
  const lift=.044+.071*sin(a*.67),u=x-.072;
  const axis=(f,j)=>{
    const q=f*PI/2,t=j*PI/5,d=.98*cos(q);
    return [u+sin(t)*d,lift+.413*cos(q)*cos(t)+Math.min(f,0)*.86,z-.52+(f<0?.832:1.88)*sin(q)];
  };
  for(let j=-3;j<3;j++){
    for(let l=-3;l<5;l++){
      const f=l/5,h=(l+1)/5;
      side(b,axis(f,j),axis(f,j+1),axis(h,j+1),axis(h,j),base,'',.94+.22*cos((j+.5)*PI/5)-.048*l)
    }
  }
  for(const d of both){
    side(b,[x+.74*d,lift+.06,z],[x+1.39*d,lift+.029,z+1.01],[u+.071*d,lift+.088,z+1.39],[u,lift+.23,z+.56],0x9a515a,'');
    if(close){
      const U=u+.587*d,V=lift+.238,W=z-.765;
      b.ball(U,V,W,.224,.193,.237,0x8a4552,6);
      b.ball(U+.067*d,V+.025,W-.127,.151,.136,.115,0xd6a468,6);
      b.ball(U+.079*d,V+.026,W-.196,.118,.082,.078,0x2a1c2a,5);
      b.ball(U+.058*d,V+.06,W-.267,.02,.017,.012,0xffefdb,4);
    }
  }
  // Sweep perpendicular rings along the centreline. The tip curls over
  // as the arm rises. Neighbouring joints share exactly the same ring.
  for(let i=0;i<3;i++){
    const phase=.69*a+2.1*i,k=i-1,h=1.13+.827*sin(phase),v=z-.656+.247*k*k;
    const root=x+.85*k,turn=k*.537+.271*sin(phase+.936),vx=sin(turn),vz=-cos(turn);
    const path=f=>{
      const run=.422+f*.45+f*f*(.693+.194*sin(phase*.5));
      const lateral=.212*f*sin(4.73*f+phase)-k*(.052+.157*f);
      return [root+vx*run+vz*lateral,-.018+h*sin(f*2.173)+.211*f,v+vz*run-vx*lateral]
    };
    let prev;
    for(let j=0;j<=n;j++){
      const f=j/n,P=path(f),A=path(f-.014),B=path(f+.014),r=.038+.194*(1-f)**.9;
      const dx=B[0]-A[0],dy=B[1]-A[1],dz=B[2]-A[2],len=Math.hypot(dx,dy,dz)||1;
      const lx=dx/len,ly=dy/len,lz=dz/len;
      const px=-ly*vx,py=lz*vz+lx*vx,pz=-ly*vz;
      const length=Math.hypot(px,py,pz)||1,ux=px/length,uy=py/length,uz=pz/length;
      const wx=ly*uz-lz*uy,wy=lz*ux-lx*uz,wz=lx*uy-ly*ux;
      const point=(v,scale=1)=>{
        const a=TAU*v/m,s=sin(a)*r*scale,c=cos(a)*r*scale;
        return [P[0]+ux*c+wx*s,P[1]+uy*c+wy*s,P[2]+uz*c+wz*s];
      };
      const row=Array.from({length:m},(_,q)=>point(q));
      if(prev)for(let t=0;t<m;t++){
        const next=(t+1)%m;
        side(b,prev[t],row[t],row[next],prev[next],t<m*.375?0xe09c78:base,'',.867+.152*sin(t*TAU/m));
      }
      if(close&&j>0&&j<n-1)for(const q of [.71,2.04]){
        const o=point(q,1.024),f1=point(q-.32,1.11),f2=point(q+.32,1.11),d=r*.248;
        const U=[o[0]+lx*d,o[1]+ly*d,o[2]+lz*d],V=[o[0]-lx*d,o[1]-ly*d,o[2]-lz*d];
        side(b,U,f2,V,f1,0xf9cc9d,'');
        side(b,point(q-.126,1.134),point(q+.126,1.134),V,null,0xae6553,'');
      }
      if(j===n)for(let t=0;t<m;t++)side(b,row[t],row[(t+1)%m],[P[0]+lx*r,P[1]+ly*r,P[2]+lz*r],null,base,'');
      prev=row;
    }
    const f=(a*.282+i*.34)%1,r=path(0);
    ring(b,r[0],.067,r[2],.39+f*.74,0,.34+f*.72,.059*(1-f),0x93c4c9,12);
  }
}
// Клёпаная лодка с приподнятым носом и двумя скамьями.
function boat(b,x,z) {
  const points=[[0,-2.66,.93],[.75,-2.15,.78],[1.06,-1.43,.71],[1.17,.18,.69],[1.06,1.18,.78],[.73,1.96,.88],[0,2.78,1.11]];
  for(let k of both) {
    const p=(i,t)=>[x+k*points[i][0]*(.61+.39*t),.062+points[i][2]*t,z+points[i][1]*(.77+t*.23)];
    for(let j=1;j<points.length;j++){
      const A=p(j-1,1),B=p(j,1);
      side(b,A,B,p(j,.72),p(j-1,.72),0x683322,'oak',.93);
      side(b,p(j-1,.72),p(j,.72),p(j,0),p(j-1,0),0x96552c,'oak');
      b.beam(...A,...B,.056,0xe6b882,4);
      if(j%2)b.beam(...p(j,.04),...p(j,.92),.04,bark,4);
      side(b,p(j-1,0),p(j,0),[x,.059,p(j,0)[2]],[x,.059,p(j-1,0)[2]],0x915438,'oak');
    }
    b.box(x,.59,z+k*.91,1.99,.13,.41,wood,0,'oak');
    b.beam(x+.19*k,.71,z-1.56,x+.5*k,.74,z+1.35,.033,0x975531,4);
    side(b,[x+.5*k,.74,z+1.35],[x+.61*k,.74,z+1.44],[x+.68*k,.85,z+1.96],[x+.47*k,.85,z+1.96],0xce935b,'oak');
  }
  b.cyl(x,.44,z+2.37,.05,.05,1.21,iron,5);lantern(b,x,1.65,z+2.37,.9);
  b.block(x,z,2.24,4.62);
}
function rushes(b,x,z,R,cold,density=14) {
  for(let i=0;i<density;i++) {
    const a=R()*TAU,u=x+R()*cos(a)*.87,v=z+R()*sin(a)*.87,h=.38+.97*R(),c=cold?0xc8b597:i%3?0x778448:0x678454;
    const pt=(s,w,d)=>[u+s*cos(a)*d+w*sin(a),.04+s*h,v+s*sin(a)*d-w*cos(a)];
    for(let d of [-.34,.18,.38]){
      const t=d===.18?1:.7;
      side(b,pt(0,-.03,d),pt(0,.03,d),pt(.39,.023,d*.53),pt(.39,-.023,d*.53),c,'leaves',.81);
      side(b,pt(.39,-.023,d*.53),pt(.39,.023,d*.53),pt(t,0,d),null,c,'leaves',1.09);
    }
    if(i%5===0){
      const p=pt(1,0,.18);
      b.beam(...p,p[0]+.024,h+.27,p[2]+.033,.044,0x70412c,5);
      b.beam(p[0]+.024,h+.27,p[2]+.033,p[0]+.031,h+.39,p[2]+.041,.009,0xc3a368,3);
    }
  }
}
function waterLilies(b,x,z,R) {
  for(let i=0;i<5;i++) {
    const u=x+1.65*(R()-.5),v=z+1.25*(R()-.5),r=.15+R()*.23,a=TAU*R(),h=.062+i*.002;
    const p=(j,w,y)=>[u+r*w*cos(a+j),h+y,v+r*w*sin(a+j)];
    for(let j=1;j<7;j++) {
      side(b,[u,h,v],p(j*.9,1,.002),p((j+1)*.9,1,.002),null,i%2?0x44795d:0x73a351,'grass');
      if(i===2)side(b,p(j,.17,.016),p(j-.54,.37,.093),p(j,.55,.176),p(j+.54,.37,.093),j%2?0xffdeb6:0xffc4cd,'',1.12);
    }
  }
}
function pier(b,vertical) {
  for(let d of both) {
    for(let j=0;j<3;j++) {
      const p=3.3+5.75*j;
      for(let k of both) {
        const P=(v,y)=>vertical?[d*2.27,y,k*v]:[k*v,y,d*2.27];
        b.cyl(...P(p,0),.19,.166,1.27,bark,6,'oak');
        b.cyl(...P(p,1.27),.198,.198,.121,brass,6,'metal');
        if(j===2)lantern(b,...P(p,1.49),.86);
        else {
          for(let l=0;l<5;l++) {
            const Q=n=>P(p+1.15*n,1.16-.34*sin(n*PI/5));
            b.beam(...Q(l),...Q(l+1),.027,0xb99a6b,3);
          }
        }
      }
    }
  }
  // Only the top of a board is visible; share the edge beams underneath.
  for(let d of both)b.box(vertical?d*2:0,.078,vertical?0:d*2,vertical?.13:32,.135,vertical?32:.13,0x633f2b,0,'oak');
  for(let j=-32;j<32;j++) {
    const q=(j+.5)*.5;
    if(vertical&&Math.abs(q)<2)continue;
    const a=.494-.003*sin(j*12),w=4.17+.039*cos(j*7);
    floor(b,vertical?0:q,.161,vertical?q:0,vertical?w:a,vertical?a:w,[0x9c714d,0xae8154,0xa77951,0x926642][Math.abs(j)%4],'oak');
  }
}
function lakeScene(b,id,R,season) {
  const dock=id==='dock',tomb=id==='tomb',lake=id==='lake';
  if(tomb)floor(b,-9.44,.038,0,13.12,32,0x50829b,'water',4,6);
  else if(dock)floor(b,7.96,.038,0,16.08,32,0x497b93,'water',4,6);
  else floor(b,0,.038,0,32,32,0x50829b,'water',7,7);
  // Open water is not a footpath. At every boundary the pier aligns with the adjoining walk.
  for(let k of both)for(let d of both) {
    if(lake || (tomb && k<0) || (dock && k>0)) {
      const near=tomb?2.9:2.11;
      b.block(k*(16+near)*.5,d*9.055,16-near,13.89);
    }
  }
  if(lake){
    // The lake continues above the submerged cell. Rings at the foot of
    // the ladder mark the descent without putting up an architectural gate.
    floor(b,0,.038,-32,32,32,0x396984,'water',7,7);
    const bank=random(3291);
    for(let k of both){
      for(let j=0;j<7;j++){
        const x=k*(14.88+.46*bank()),z=-18-j*4.55;
        stone(b,x,0,z,.86+bank()*.78,.44+bank()*.51,2.17,0x727b78,bank);
        rushes(b,x-k*.77,z+.6,bank,season==='winter',11);
      }
      for(let j=0;j<5;j++){
        const x=k*(1.65+j*3.24);
        stone(b,x,0,-47.56,1.84,.71+.53*bank(),1.49,0x717a7e,bank);
        rushes(b,x,-46.26,bank,season==='winter',9);
      }
      const pt=a=>[k*1.12,.85+.35*sin(a),-15.88+.35*cos(a)];
      const brace=pt(0),rail=pt(PI);
      for(let i=0;i<8;i++)b.beam(...pt(i*PI/8),...pt((i+1)*PI/8),.049,brass,6);
      b.beam(...brace,brace[0],.16,brace[2],.052,brass,6);
      b.beam(...rail,rail[0],-.01,rail[2],.052,brass,6);
      b.glow(rail[0],.18,rail[2],.75,0x56edf7,.75);
      b.cyl(k*1.12,.16,-15.53,.098,.089,.1,iron,7);
      for(let j=0;j<2;j++){
        const x=k*.22,z=-15.06-j*.174;
        b.beam(x,.19,z,0,.19,z-.181,.028,brass,4,1);
      }
    }
    ring(b,0,.173,-15.21,.51,0,.51,.069,brass,12,1);
    pier(b,true);pier(b,false);
    // Флотилия лодок у берега (т. 1, гл. 6).
    boat(b,-6.32,6.18);
    boat(b,-9.42,5.38);
    boat(b,-6.02,-6.84);
    boat(b,-9.16,-6.27);
    boat(b,7.35,-6.55);
    const wet=random(47);
    for(let k of both)for(let d of both){
      const u=k*(11.52+wet()),v=d*(12.35+wet()*1.18),c=season==='winter';
      verge(b,u,v,3.6,3.51,wet,c);
      tuft(b,u+.4,.55,v-.1,1.63,.71,1.76,wet,c?snow:0x5d7b46,c?'snow':'leaves');
      for(let j=0;j<3;j++)stone(b,u-2*k,.08,v-d*(2.4+wet()),.53+wet(),.31+wet()*.68,.9,c?snow:0x807e74,wet);
      rushes(b,u-3.37*k,v-2.77*d,wet,c);
      rushes(b,3.55*k,6*d,wet,c,9);
      if(!c)waterLilies(b,5*k,3.83*d,wet);
    }
    for(let i=0;i<14;i++){
      const d=i%2?1:-1,a=i%4<2?1:-1;
      stone(b,d*(11+R()*4),0,a*(10+R()*5),.8+R(),.17+R()*.86,1.58,0x9ea49a,R);
    }
  }
  if(dock) {
    for(let i=0;i<14;i++)b.box(i+2.43,.11,0,.976,.135,4.32,wood,0,'oak');
    for(let j=-8;j<8;j++)b.box(.08,.095,2*j+1,4.27,.126,1.963,0xb8b2a2,0,'stone');
    // The boats pass through an ivy-curtained cleft into a natural cavern.
    // Fluted, tilted stone ribs replace the horizontal masonry ceiling.
    const seams=random(63351);
    floor(b,-8,.049,0,16,31.98,0x646d67,'rock',6,8);
    for(let s of both){
      const roof=(x,q)=>[x,5.24-.78*q*q+.28*sin(.81*x+q)+.16*cos(q*12+x*.7),s*q*7.6];
      for(let j=0;j<13;j++){
        const x=-15.5+j*2.38,u=x+2.38;
        for(let k=0;k<6;k++){
          const v=k/6,w=(k+1)/6;
          side(b,roof(x,v),roof(x,w),roof(u,w),roof(u,v),0x6b7079,'rock',.72+.21*seams());
          if(k<4&&seams()<.51){
            const sx=x+seams()*1.34,z=s*v*7.6;
            stone(b,sx,3.94+seams()*.56,z,1.75,.91+seams()*.58,1.16,0x75736c,seams);
            const A=roof(x,v),B=roof(u,w),C=roof(x,w),tip=[sx,3.15+.86*seams(),z+.23*s];
            side(b,A,B,tip,null,0x5b615b,'rock');
            side(b,A,C,tip,null,0x74756d,'rock');
            side(b,C,B,tip,null,0x4e554d,'rock');
          }
        }
      }
      for(let i=0;i<8;i++){
        const z=s*(4.32+i*1.45),x=-3.2-1.23*seams();
        stone(b,x,.02,z,1.1+seams()*.6,.68+seams()*.88,1.53,0x6e7771,seams);
      }
      for(let i=0;i<14;i++){
        const z=s*(3.54+seams()*3.14),x=13.53+1.09*seams();
        const h=1.95+seams()*2.8;
        const pt=t=>[x+.16*sin(t*6),4.77-h*t,z+.21*cos(t*7)];
        for(let j=0;j<7;j++){
          const from=pt(j/7),to=pt((j+1)/7);
          side(b,from,[from[0]+.036,from[1],from[2]+.11],[to[0]+.037,to[1],to[2]+.101],to,0x435e35,'leaves');
          const q=Math.sign(cos(j*3)),[u,v,w]=from;
          side(b,from,[u+.16,v-.044,w+.34*q],[u+.09,v-.39,w+.46*q],[u-.18,v-.27,w+.123*q],j%3?0x3e764b:0x689347,'leaves');
        }
      }
    }
    for(let d of both) {
      for(let j=0;j<4;j++) {
        const x=[-12.42,-5.75,5.75,12.42][j],z=d*(j===3?11:8.1);
        stone(b,x,-.15,z,3.3,6.74+R()*2.8,j===3?3.79:4.83,0x747472,R);
        b.block(x,z,6.23,j===3?6.8:7.1);
      }
      for(let q=0;q<3;q++) {
        b.cyl(2.45+q*6,0,d*2.44,.171,.17,.86,bark,5,'oak');lantern(b,2.45+q*6,.91,d*2.44,.82);
      }
    }
    // Расщелина с опускающимся к воде плющом (том 1, глава 6).
    for(let d of both)stone(b,d*7.3,4.35,0,9.45,2.87,8.03,0x888989,R);
    for(let i=0;i<23;i++){
      const x=13.07+R(),z=(R()-.5)*7.88;
      b.quad([x-.13,4.85,z-.29],[x+.13,4.85,z+.29],[x,3.94-R()*1.61,z+.28],[x-.14,3.86-R()*1.52,z-.23],0x466844,'leaves');
    }
    boat(b,11.59,-4.82);
    boat(b,8.21,4.88);
    const drip=random(7812);
    for(let k of both) {
      for(let i=0;i<8;i++) {
        const x=12+.45*drip(),z=k*(2.11+drip()*2.82),h=2.18+drip()*.71;
        const end=[x-.31,h,z+.24];
        b.beam(x,4.7,z,...end,.024,0x3f6346,3);
        for(let j=0;j<5;j++){
          const a=x-.31+.31*j/5,y=h+j*(4.7-h)/5,v=z+.24-j*.048,d=j%2?1:-1;
          side(b,[a,y,v],[a+.08,y,v+d*.29],[a+.023,y-.31,v+.44*d],[a-.12,y-.23,v+.11*d],j%2?0x477843:0x739a58,'leaves');
        }
      }
    }
  }
  if(tomb) {
    floor(b,-.37,.063,0,5.35,3.72,0xbca785,'floor');
    for(let i=0;i<13;i++)b.box(-15.45+i,.106,0,.98,.12,4.16,i%2?0x9c714d:0xaa8259,0,'oak');
    const shore=random(131);
    for(let k of both) {
      for(let i=0;i<4;i++){
        const z=k*(3.91+3.2*i);
        stone(b,-3.03,.02,z,.76+shore()*.52,.28+shore()*.36,1.84,0xa49883,shore);
        rushes(b,-3.32,z+.49,shore,season==='winter',8);
      }
      if(season!=='winter')waterLilies(b,-5.36,k*7.12,shore);
    }
    // Белая гробница на берегу.
    b.block(3.85,6.85,3.47,5.02);
    for(let i=0;i<3;i++)b.box(3.85,.112+i*.224,6.85,3.64-i*.44,.224,5.13-i*.48,0xd8d9e3,0,'marble');
    b.box(3.85,1.13,6.85,2.17,.91,3.81,0xf8f5e9,0,'marble');
    b.box(3.85,1.68,6.85,2.42,.194,4.02,0xffffff,0,'marble');
    b.box(3.85,1.86,6.85,2.12,.17,3.71,0xe6ecf8,0,'marble');
    for(let d of both) {
      for(let i=0;i<4;i++){
        const u=3.85+d*1.104,v=5.5+i*.89;
        b.box(u,1.12,v,.14,.78,.139,0xfcfaf7,0,'marble');
        b.box(u,1.49,v,.18,.146,.204,0xcfcdd1,0,'stone');
      }
      tree(b,10.4,10*d,9.3,R,season);
      if(d===1)bench(b,7.2,-5.5,-1);
      for(let i=0;i<4;i++)grasses(b,3.5+R()*2,d*(4+R()*8.7),1.12,R,10,true,season==='winter');
    }
  }
}
// Layered rock on the chamber's four sides. Only the east and north paths
// have openings. Both cracks follow the centre line of the walking route.
function fissure(b,alongX,sign){
  const g=random((alongX?25323:90131)+sign);
  const point=(r,h,v)=>alongX?[r*sign,h,v]:[v,h,r*sign];
  const cut=sign>0,heights=[-.04,.65,1.59,2.39,3.78,4.76,6.69,8.25];
  const cols=[-9.34,-6.77,-4.37,-2.28,-.71,.71,2.47,4.67,6.84,9.34];
  const wall=heights.map((h,j)=>cols.map((v,i)=>{
    const slit=cut&&(i===4||i===5)&&j<=3;
    const u=slit?v+Math.sign(v)*g()*.13:v+(g()-.5)*.66;
    const y=h+(j===0?0:(g()-.5)*.33);
    return [point(8.25-.074*j+.66*g(),y,u),point(10.68+.94*g()-.37*j,y,u)];
  }));
  for(let i=1;i<cols.length;i++){
    for(let j=1;j<heights.length;j++){
      const [a,A]=wall[j-1][i-1],[c,C]=wall[j][i-1],[e,E]=wall[j][i],[f,F]=wall[j-1][i];
      if(cut&&i===5&&j<=3){
        side(b,a,A,C,c,0x7e6d5b,'rock',.87);
        side(b,f,F,E,e,0x9e8672,'rock',.91);
        if(j===3)side(b,c,C,E,e,0x6c594e,'rock',.73);
        continue;
      }
      const tone=[0x665952,0x837165,0x75665a,0x695d52,0x86766a,0x75685f,0x645852][j-1];
      const k=.83+.23*g();
      side(b,a,c,e,null,tone,'rock',k,.93,.81);
      side(b,e,f,a,null,tone,'rock',k+.075,.93,.81);
      side(b,A,C,E,F,0x98897c,'rock',k,1.03,.83);
      if(j===heights.length-1)side(b,c,C,E,e,0x857c74,'rock');
    }
  }
  for(const k of both){
    const [x,,z]=point(9.72,0,5.06*k);
    b.block(x,z,alongX?3.13:8.54,alongX?8.54:3.13);
    const [a,,u]=point(7.91,0,4.39*k);
    stone(b,a,0,u,1.13,1.54+g(),1.25,0x736256,g);
    b.block(a,u,1.91,1.96);
  }
  if(!cut){
    const [x,,z]=point(9.72,0,0);
    b.block(x,z,alongX?3.13:1.84,alongX?1.84:3.13);
  }
}
function sandstoneCave(b,R) {
  for(const d of both){
    fissure(b,true,d);
    fissure(b,false,d);
  }
  for(let k of both) {
    for(let j=0;j<4;j++) {
      const x=k*(10.29+R()*.89),z=[-11.85,-6.66,6.66,11.85][j];
      stone(b,x,0,z,4.5,7.76+R()*5,4.3,0x8b817d,R);
      if(Math.abs(z)>4)b.block(x,z,6.68,3.84);
    }
    for(let j=0;j<6;j++) {
      const x=k*(6.66+R()*.91), z=(j%2?1:-1)*(4.4+R()*6);
      stone(b,x,0,z,.67+R(),R()*1.14,.8+R()*.6,0x716862,R);
    }
    // Overlapping weathered ledges extend into the cave mouth.
    const g=random(17225+k);
    const vault=(u,v)=>[u*k,7.18-.39*u+.21*cos(1.73*u+v)+.16*sin(v*.65),v];
    for(let j=0;j<9;j++)for(let l=0;l<6;l++){
      const u=l*1.44,v=j*1.86-8.37;
      side(b,vault(u,v),vault(u+1.44,v),vault(u+1.44,v+1.86),vault(u,v+1.86),0x817066,'rock',.78+.23*g());
      if(g()<.39){
        const [x,y,z]=vault(u,v);
        const peak=[x+.2*k,y-.39-g()*.72,z+.32];
        side(b,vault(u,v),vault(u+1.44,v),peak,null,0x807b6c,'rock');
        side(b,vault(u,v),peak,vault(u,v+1.86),null,0x584f4b,'rock');
        side(b,vault(u,v+1.86),peak,vault(u+1.44,v),null,0x837966,'rock');
      }
    }
    for(let i=0;i<5;i++)stone(b,k*(i*2.1),6.71-.32*i,.58,3.3,3.73+g()*1.76,10.4,0x847970,g);
    for(let i=0;i<7;i++){
      const x=k*(1.61+.52*g()),z=7.53+.71*i;
      stone(b,x,0,z,.69+.22*g(),.32+1.24*g(),.88,0x9e8b75,g);
    }
  }
  floor(b,0,.022,0,22,22,0x8f7a62,'rock',6,6);
  const x=-1.83,z=3.87;
  b.block(x,z,1.39,1.38);
  for(let k=0;k<8;k++)stone(b,x+.59*cos(k*PI/4),0,z+.59*sin(k*PI/4),.23,.18+R()*.17,.21,0x676763,R);
  for(let i=0;i<6;i++)b.cyl(x+R()*.55-.26,.05,z+R()*.52-.26,.17,.017,.41+R()*.48,i%2?amber:0xf28938,4,'',1);
  b.glow(x,.54,z,1.96,0xffa54e,.65);
  for(const d of both)b.beam(x-d*.51,.11,z-.39,x+d*.49,.18,z+.39,.084,bark,6);
  b.cyl(x-.94,.03,z-.23,.147,.218,.219,0x72655a,9,'metal');
  b.cyl(x-.94,.249,z-.23,.194,.194,.005,0x3d3025,9);
  // Straw, a rolled blanket, and the hippogriff's tether at the rear.
  b.box(3.35,.089,5.42,1.42,.153,2.61,0x78644b,0,'straw');
  b.box(3.35,.171,5.02,1.31,.103,1.82,0x854833,0,'cloth');
  for(const z of [4.37,4.46,5.69])b.box(3.35,.224,z,1.28,.008,.04,0xce9555);
  b.beam(2.76,.304,6.26,3.94,.304,6.26,.169,0x896249,9);
  b.block(-4.07,5.87,1.46,3.24);
  floor(b,-4.07,.03,5.93,2.17,3.67,0x96805d,'straw');
  for(let i=0;i<5;i++)ring(b,-5.4,.046+.022*i,5.45,.39-.042*i,0,.32-.042*i,.119,0xad8651,14);
}
// A planted bank keeps the end of the south lane and western road
// continuous where the paving stops. This scenery is beyond the walk.
function bankBeyond(b,g,cold,road){
  const col=cold?0xdbe4ed:0x81935d,tx=cold?'snow':'grass';
  if(road)floor(b,-52,-.078,0,72.01,32.04,col,tx,14,8);
  else floor(b,-16,-.053,-34,64.02,36.01,col,tx,14,8);
  for(let i=0;i<16;i++){
    const u=-15+i*2;
    const fx=road?-16.26:u,fz=road?u:-16.25;
    const x=road?-19-g()*2:u,z=road?u:-19-g()*2;
    b.cyl(fx,-.16,fz,.117,.084,1.43,bark,5,'bark');
    if(cold)b.cyl(fx,1.27,fz,.112,.073,.075,snow,5);
    for(let d of [.47,1.03])b.beam(fx,d,fz,fx+(road?0:2),d,fz+(road?2:0),.082,wood,5);
    stone(b,x,0,z,1.36+g(),.57+g()*1.28,1.94,cold?snow:0x77846c,g);
    if(i%2===0)fir(b,x,z,6+g()*7,g,cold);
    if(i%3===0)fir(b,x-(road?4:0),z-(road?0:4),11+g()*6,g,cold);
    grasses(b,fx,fz,.68,g,6,false,cold);
  }
}
function gate(b,season) {
  bankBeyond(b,random(21576),season==='winter',false);
  floor(b,0,.02,0,6,32,0xc3b7a3,'floor',2,8);
  for(let d of both) {
    const x=d*4,z=3.78;
    b.box(x,3.13,z,1.85,6.26,1.85,0xaaa395,0,'stone');
    b.block(x,z,1.85,1.85);
    for(let h of [.31,5.76,6.31])b.box(x,h,z,2.24,.41,2.24,0xb9b1a7,0,'stone');
    lantern(b,x,3.82,z-1.13,1.74);
    // Скульптуры крылатых кабанов на каменных колоннах.
    const metal=0x67766e;
    b.ball(x,7.26,z,.61,.63,.98,metal,6);
    b.ball(x,7.23,z-.76,.49,.49,.57,metal,6);
    b.ball(x,7.09,z-1.31,.3,.23,.21,0x58645a,5);
    for(let k of both) {
      b.cyl(x+k*.31,7.49,z-.68,.18,.01,.45,metal,4);
      // Кабаньи клыки, ноздри и гребень крыльев (т. 3, гл. 5).
      b.ball(x+k*.137,7.095,z-1.482,.056,.051,.044,0x354138,4);
      b.ball(x+k*.284,7.32,z-1.205,.056,.053,.041,0x343a31,4);
      limb(b,[x+k*.24,6.972,z-1.12],[x+k*.39,7.05,z-1.36],.074,.051,brass,5);
      limb(b,[x+k*.39,7.05,z-1.36],[x+k*.44,7.32,z-1.48],.051,.007,brass,5);
      b.beam(x+k*.39,7.51,z-.52,x+k*1.355,8.97,z-.385,.075,0x828973,5);
      for(let s of both)b.cyl(x+k*.34,6.48,z+s*.47,.14,.22,.66,metal,5);
      for(let i=0;i<5;i++) {
        const u=x+k*(1.06+i*.073),v=z+.89-i*.32;
        b.quad([x+k*.2,7.05,z-.46],[x+k*.21,7.53,z-.58],[u,8.12+i*.211,v],[u,7.72+i*.21,v+.31],i%2?0x657c71:0x8b9480,'metal');
      }
    }
    // Створки распахнуты внутрь к замку.
    for(let j=0;j<9;j++) {
      const sx=x-d*(.49+.056*j),sz=z+1.1+j*.36,ht=4.25+j*.16;
      b.box(sx,ht/2,sz,.078,ht,.078,ink);
      b.cyl(sx,ht,sz,.123,.005,.42,brass,4);
    }
    for(let y of [.59,3.88])b.beam(x-d*.45,y,z+.95,x-d*.95,y,z+4.04,.107,iron,4);
    b.block(x-d*.68,z+2.56,.52,3.33);
    for(let j=0;j<11;j++)b.box(x+d*(1.7+j),1.41,z,.123,2.82,.123,iron);
    for(let y of [.22,2.21])b.box(d*10.34,y,z,10.58,.152,.138,iron);
    b.block(d*10.34,z,10.58,.18);
    lampPost(b,3.7*d,-7.4);
    for(let i=0;i<9;i++){
      const p=x+d*(1.7+i);
      b.quad([p,2.32,z],[p+.46*d,1.86,z],[p+d,2.32,z],[p+d*.54,1.97,z],brass,'metal');
      b.cyl(p,2.82,z,.158,.005,.37,0xb3853d,4,'gold');
    }
    for(let h of [1.87,3.328,5.43])b.box(x,h,z,1.98,.128,1.98,0xbda987,0,'stone');
    for(let q of both){
      const u=x+.77*q;
      b.cyl(u,.515,z-.931,.119,.107,4.878,0xe3d1af,6,'marble');
      for(let h of [.529,1.711,3.399,5.221])b.cyl(u,h,z-.931,.164,.17,.093,0x776453,6,'metal');
      b.beam(u,4.9,z-.936,x,5.351,z-.936,.087,0xe6d1a9,5)
    }
    // Narrow scrollwork between the fence pickets, carried by a crossbar.
    b.box(d*10.34,.834,z,10.55,.071,.139,iron);
    for(let j=0;j<9;j++){
      const v=x+d*(2.2+j);
      for(let q of both){
        const scroll=t=>[v+q*(.227+.21*(1-.59*t)*cos(t*TAU)),.834+1.246*t+.151*sin(t*TAU),z-.018];
        for(let i=0;i<8;i++){
          const [u,h,w]=scroll(i/8),[U,H,W]=scroll((i+1)/8);
          b.quad([u-.031,h,w],[u+.031,h,w],[U+.031,H,W],[U-.031,H,W],iron)
        }
        b.beam(v+.369*q,2.053,z,v+.402*q,2.216,z,.027,iron,3);
      }
      b.quad([v,1.21,z-.029],[v+.114,1.455,z-.029],[v,1.737,z-.029],[v-.114,1.455,z-.029],brass,'metal')
    }
    b.box(x,2.58,z-.945,1.21,1.5,.096,0x72675d,0,'stone');
    escutcheon(b,x,2.65,z-1.047,.572);
    b.quad([x,3.14,z-1.02],[x+.46,2.6,z-1.02],[x,2,z-1.02],[x-.46,2.6,z-1.02],brass,'gold');
  }
}
// Filled ends for the horizontal cylinders of the train.
function disk(b,x,y,z,rad,col,alongX=false,n=10) {
  const p=i=>[x+(alongX?0:rad*cos(i*TAU/n)),y+rad*sin(i*TAU/n),z+(alongX?rad*cos(i*TAU/n):0)];
  for(let j=1;j<n-1;j+=2)b.quad(p(0),p(j),p(j+1),p(j+2),col);
}
function station(b) {
  // The line runs beside the eastern embankment. The path from the
  // gates to the lake and village no longer cuts through the train.
  const origin=b.global(0,0,0),yaw=b.a;
  b.frame(...origin,yaw+PI/2);
  const red=0xb9292f, black=0x262935;
  floor(b,0,.024,2.9,31.99,6.8,0xac9484,'floor',8,2);
  floor(b,0,.024,9.6,31.99,5.54,0x76635a,'stone',10,2);
  for(let j=-15;j<=15;j++)b.box(j,.055,9.6,.28,.13,3.43,wood,0,'oak');
  for(let k of both) b.box(0,.17,9.6+k*1.26,32,.18,.12,iron,0,'metal');
  b.block(0,9.6,25.41,3.31);
  b.box(0,1.42,9.6,.92,.21,.37,iron,0,'metal');
  for(const k of both){
    b.beam(-.45,1.66,9.6+k*1.08,.45,1.66,9.6+k*1.08,.15,black,7);
    disk(b,0,1.66,9.6+k*1.08,.194,iron,true);
    // Fluted platform edge, two brass lanterns and buffers at the stop.
    floor(b,k*8,.039,6.09,15.89,.145,0xe8d5a4);
    b.beam(15.62,.23,9.6+k*1.26,14.76,1.51,9.6+k*1.26,.141,iron,6);
    b.beam(14.76,.25,9.6+k*1.26,14.76,1.62,9.6+k*1.26,.136,iron,6);
    lantern(b,14.76,1.83,9.6+k*1.26,.75);
  }
  b.box(14.76,1.573,9.6,.34,.44,3.28,red,0,'oak');
  b.block(15.14,9.6,1.03,3.34);
  for(let d of both) {
    const x=d*6.5;
    b.box(x,1.66,9.6,12.33,.56,3.12,black,0,'metal');
    for(let i=0;i<5;i++){
      const u=x+(i-2)*2.26;
      b.beam(u,.92,8.19,u,.92,11.01,.73,black,9);
      b.beam(u,.92,8.14,u,.92,8.19,.59,red,9);
      b.beam(u,.92,8.08,u,.92,8.14,.24,brass,6);
      for (let q=0;q<9;q++){
        const point=(a,r)=>[u+cos(a)*r,.92+sin(a)*r,8.127],t=TAU*q/9;
        b.quad(point(t-.04,.606),point(t+.04,.606),point(t+.113,.2),point(t-.113,.2),0x763831,'metal');
      }
      disk(b,u,.92,8.19,.73,black);disk(b,u,.92,8.14,.59,red);
      disk(b,u,.92,8.08,.24,brass,false,6);disk(b,u,.92,11.01,.73,black);
    }
    b.box(x,.79,8.01,9.31,.12,.12,0xbfb8a1);
    for(let i of both) {
      b.box(x+i*5.94,2.69,8.008,.11,1.63,.076,brass,0,'metal');
      const u=x+i*2.38,v=3.31;
      b.box(u,.377,v,.81,.736,.55,0x773f30,0,'oak');
      b.block(u,v,.81,.55);
      for(let k of both)b.box(u+k*.23,.38,v,.113,.77,.593,0x432f27,0,'cloth');
      b.box(u,.809,v,.22,.099,.147,brass,0,'metal');
    }
    if(d>0) {
      b.beam(4.47,3.03,9.6,12.01,3.03,9.6,1.24,red,12);
      for(let u of [6.08,8.08,10.08,12.08])b.beam(u,3.03,9.6,u-.14,3.03,9.6,1.27,brass,12);
      b.beam(12.31,3.03,9.6,11.86,3.03,9.6,1.33,black,12);
      b.beam(12.36,3.03,9.6,12.28,3.03,9.6,.72,0x947044,9);
      disk(b,12.31,3.03,9.6,1.33,black,true,12);disk(b,12.36,3.03,9.6,.72,0x947044,true);
      b.cyl(10.88,3.91,9.6,.46,.51,1.87,black,9);
      b.cyl(10.88,5.54,9.6,.72,.68,.36,brass,8);
      b.cyl(8.0,4.07,9.6,.69,.49,.7,0xdda63f,9,'metal');
      b.box(2.54,3.24,9.6,4.01,3.42,3.2,red,0,'metal');
      b.box(2.54,5,9.6,4.44,.28,3.6,black);
      for(let k of both){
        b.box(2.54+k*.92,3.88,7.98,1.17,1.32,.084,amber,0,'',1);
        b.box(2.54+k*.92,3.88,7.924,.065,1.32,.052,black);
        b.box(2.54+k*.92,4.17,7.924,1.22,.06,.052,black);
        b.beam(4.44,2.29,9.6+k*1.21,11.76,2.29,9.6+k*1.21,.064,brass,6);
        for(let j=0;j<4;j++)b.cyl(5.07+j*2.05,1.92,9.6+k*1.21,.047,.047,.393,black,5);
      }
      lantern(b,12.57,2.58,9.6,1.31);
    } else {
      b.box(x,3.11,9.6,12.17,3.22,3.13,red,0,'metal');
      b.box(x,4.79,9.6,12.4,.36,3.37,black);
      for(let i=0;i<6;i++)b.box(x-4.85+i*1.94,3.49,7.96,1.51,1.35,.12,0xffc984,0,'',1);
      for(let i=0;i<6;i++) {
        b.box(x-4.85+i*1.94,3.49,7.878,.068,1.4,.092,black);
        b.box(x-4.85+i*1.94,3.83,7.871,1.52,.064,.091,black);
      }
      for(let y of [2.61,4.28])b.box(x,y,7.97,12.13,.131,.13,brass);
    }
    lampPost(b,x,5.44);
    bench(b,x,3.31,1);
    // Закрытая карета на извилистой дороге.
    b.box(x,1.44,-7.31,2.74,2.23,4.22,0x294136,0,'oak');
    b.block(x,-7.31,3.23,4.23);
    b.box(x,2.63,-7.31,2.92,.18,4.7,black);
    b.box(x,1.86,-5.16,2.18,.88,.138,0xb2bea4,0,'glass');
    for(let k of both) {
      b.beam(x-1.62,.74,-7.31+k*1.36,x+1.62,.74,-7.31+k*1.36,.72,black,8);
      for(let d of both)disk(b,x+d*1.62,.74,-7.31+k*1.36,.72,black,true,8);
      lantern(b,x+1.06*k,1.43,-4.97,.76);
    }
  }
  b.frame(...origin,yaw);
}
function market(b,R,season) {
  const cold=season==='winter';
  floor(b,0,.025,0,28.4,28.4,cold?snow:0xb5a599,cold?'snow':'floor',7,7);
  let i=0;
  for(let k of both)for(let d of both){
    const x=k*6.46,z=d*6.83, col=[0x9e3e41,0xd18f38,0x386675,0x355e48][i++];
    b.block(x,z,5.17,3.26);
    b.box(x,.52,z,5.16,1.04,3.22,wood,0,'oak');
    b.box(x,1.05,z,5.4,.12,3.47,0xd2ad70,0,'oak');
    for(let a of both){
      for(let v of both)b.box(x+2.42*a,1.75,z+1.45*v,.127,3.5,.127,bark,0,'oak');
      for(let j=0;j<7;j++){
        const x0=x-2.8+j*.8;
        b.quad([x0,4.11,z],[x0+.8,4.11,z],[x0+.8,3.21,z+1.99*a],[x0,3.21,z+1.99*a],j%2?0xe6d2aa:col,'cloth');
        // Scalloped awnings have a rolled welt, hanging tassels and a brass bell.
        const hem=(q,h)=>[x0+.8*q,3.21-(.173+.194*sin(q*PI))*h,z+a*(1.99+.089*h)];
        for(let k=0;k<5;k++){
          const t=k*.2,v=t+.2;
          b.quad(hem(t,0),hem(v,0),hem(v,.89),hem(t,.89),j%2?0xe6d2aa:col,'cloth');
          b.quad(hem(t,.89),hem(v,.89),hem(v,1),hem(t,1),j%2?col:0xd0a255)
        }
        b.cyl(x0+.4,2.756,z+2.081*a,.017,.013,.108,0xb58f54,4);
        b.cyl(x0+.4,2.696,z+2.081*a,.068,.027,.073,brass,6,'metal');
        if(cold)side(b,[x0,4.126,z],[x0+.801,4.126,z],[x0+.79,4.006,z+.28*a],[x0+.02,4.006,z+.28*a],snow,'snow');
      }
    }
    // Затенённые стороны прилавка, натяжные стропы и нарядные глухие фронтоны.
    for(let sign of both) {
      const v=z+sign*1.638,sx=x+2.588*sign;
      b.box(x,.168,v,5.22,.174,.098,0x63402b,0,'oak');
      side(b,[sx,4.07,z],[sx,3.2,z-1.92],[sx,3.2,z+1.92],null,col,'cloth');
      for(let j=-2;j<=2;j++) {
        const p=x+j*1.001;
        side(b,[p-.422,.899,v],[p+.422,.899,v],[p+.422,.289,v],[p-.422,.289,v],j%2?0x9b6d45:0x845539,'oak');
      }
      for(let q of both){
        b.beam(sx,2.38,z+q*1.45,sx,3.56,z+q*.66,.066,wood,4);
        b.box(sx,.598,z+q*1.412,.127,1.019,.126,0x613b2d,0,'oak');
        b.box(sx,.909,z+q*1.412,.169,.134,.172,0xcb964c,0,'metal');
      }
      b.box(sx,.213,z,.123,.165,3.22,0x5d3423,0,'oak');
      b.box(sx,.898,z,.102,.08,3.22,brass,0,'metal');
      for(let q of [-1,0,1]){
        const p=(y,u,s=1)=>[sx+sign*.064*s,y,z+q*.941+u];
        side(b,p(.84,-.421),p(.84,.421),p(.295,.421),p(.295,-.421),col,'cloth');
        b.quad(p(.769,0,1.11),p(.57,.225,1.11),p(.362,0,1.11),p(.57,-.225,1.11),brass,'metal')
      }
      for(let q=-2;q<=2;q++){
        const X=x+1.001*q;
        b.box(X,.562,v,.885,.065,.083,0x764631,0,'oak');
        for(let dir of both)b.box(X+.449*dir,.566,v,.057,.759,.097,0x694730,0,'oak');
        b.quad([X-.21,.573,v+.055*sign],[X,.78,v+.055*sign],[X+.21,.573,v+.055*sign],[X,.366,v+.055*sign],brass,'metal')
      }
    }
    b.beam(x-2.78,4.12,z,x+2.78,4.12,z,.083,bark,4);
    b.box(x,1.269,z+d*.76,4.38,.32,.85,0x985635,0,'oak');
    b.box(x,1.48,z+d*.76,4.47,.114,.91,0xd4ac66,0,'oak');
    const berry=[0xe4656d,0xf6ad48,0x93bd58,0x7f4e87,0xa5354e,0xf3d565];
    for(let j=0;j<5;j++) {
      const tx=x-1.86+.93*j, tz=z-d*(.86+R()*.27);
      if(i===1) {
        // Угощения под полосатым навесом.
        b.cyl(tx,1.12,tz,.27,.31,.34,0xca804c,5,'straw');
        for(let q=0;q<3;q++){
          const u=tx+.16*cos(q*TAU/3),v=tz+.16*sin(q*TAU/3);
          tuft(b,u,1.5,v,.16,.156,.16,R,berry[j],'',4);
        }
      } else if(i===2) {
        // Пёстрые корешки и стопки книг у торговца букинистическими изданиями.
        for(let q=0;q<=j%3+1;q++) {
          const y=1.187+.147*q, c=house[(j+q)%4];
          b.box(tx,y,tz,.67,.146,.49,c,(q-1)*.07,'books');
          side(b,[tx-.2,y+.036,tz-d*.278],[tx+.23,y+.036,tz-d*.278],[tx+.23,y-.036,tz-d*.278],[tx-.2,y-.036,tz-d*.278],0xd8b16e,'gold');
        }
      } else if(i===3) {
        // Разноцветные коробки со сладостями, перевязанные лентами.
        const h=.31+.36*R();
        b.box(tx,1.12+h*.5,tz,.64,h,.65,j%2?0x288b87:0xc55c57,0,'paper');
        b.box(tx,1.13+h,tz,.72,.096,.72,0xffcd76,0,'paper');
        b.box(tx,1.14+h*.5,tz,.11,h+.134,.735,0x843440,0,'cloth');
        b.box(tx,1.14+h*.5,tz,.723,h+.131,.11,0x843440,0,'cloth');
        for(const s of both){
          const a=[tx,1.222+h,tz],c=[tx+.214*s,1.373+h,tz+.04*s];
          const A=[tx+.126*s,1.377+h,tz-.05*s],B=[tx+.217*s,1.253+h,tz+.054*s];
          b.quad(a,A,c,B,0xbf3947,'cloth');
          b.face(a,B,[tx+.18*s,1.224+h,tz+.31],null,0xb72c3e,'cloth');
        }
      } else {
        const h=.28+R()*.34,c=berry[(j+3)%6];
        b.cyl(tx,1.11,tz,.25,.19,h,c,7,'glass');
        b.cyl(tx,1.1+h,tz,.19,.072,.116,c,6,'glass');
        b.cyl(tx,1.216+h,tz,.084,.082,.17,0xc19e6c,5,'oak');
        side(b,[tx-.127,1.35,tz-d*.254],[tx+.127,1.35,tz-d*.254],[tx+.127,1.196,tz-d*.254],[tx-.127,1.196,tz-d*.254],0xe7d9b9,'paper');
      }
      const v=z+d*.77,h=R()*.32+.63;
      b.box(tx,1.537+h*.5,v,.66,h,.52,j%2?col:0x704c3f,0,'oak');
      b.box(tx,1.562+h,v,.693,.073,.575,brass,0,'metal');
      side(b,[tx-.242,1.979,v-d*.271],[tx+.242,1.979,v-d*.271],[tx+.242,1.682,v-d*.271],[tx-.242,1.682,v-d*.271],0xffdb9f,'paper');
    }
    lantern(b,x-2.31*k,2.37,z-1.61*d,.81);
    tree(b,11.8*k,11.8*d,7.1,R,season);
    lampPost(b,3.28*k,12*d);
  }
  for(let d of both) {
    b.beam(4.14*d,3.48,5.43*d,0,3.08,5.43*d,.025,iron,3);
    b.beam(-4.14*d,3.48,5.43*d,0,3.08,5.43*d,.025,iron,3);
    for(let i=-4;i<=4;i++) {
      const y=3.06+Math.abs(i)*.079;
      b.cyl(i*.7,y,5.43*d,.044,.041,.21,0xd6aa76,4);
      b.cyl(i*.7,y+.21,5.43*d,.064,.005,.15,amber,4,'',1);
      b.glow(i*.7,y+.33,5.43*d,.31,amber,.5);
    }
  }
}
// The vault spans only the underwater zone. The north gap matches the
// 3.8 m opening to the lake. Short lapping crescents pick up surface light.
function waterCeiling(b){
  const g=random(6427);
  for(let k=0;k<4;k++){
    const x=sin(k*PI/2),z=cos(k*PI/2);
    const p=(u,y,d=16)=>[x*d+u*z,y,z*d-u*x];
    const heights=[-.5,3.3,6.5,9.7,12.7];
    for(let i=0;i<4;i++){
      const low=heights[i],high=heights[i+1];
      const col=[0x0b333a,0x0c3b45,0x104754,0x155362][i];
      for(const d of both) {
        const l=k===0&&i===0?d*1.9:0,r=d*16;
        b.quad(p(l,high),p(r,high),p(r,low),p(l,low),col,'water',0,2,2);
      }
    }
    if(k===0)for(let i=0;i<=10;i++){
      const a=i*PI/10;
      stone(b,2.93*cos(a),2.73+1.08*sin(a),15.5,.85,.97,.63,0x497776,g);
    }
  }
  for(let i=0;i<8;i++)for(let j=0;j<8;j++){
    const x=-16+i*4,z=-16+j*4;
    const point=(u,v)=>[u,12.46-.19*cos(u*.6+v*.74)-.0067*(u*u+v*v),v];
    b.quad(point(x,z),point(x+4,z),point(x+4,z+4),point(x,z+4),(i+j)%2?0x41828b:0x377b80,'water');
  }
  for(let i=0;i<58;i++){
    const x=28*g()-14,z=26*g()-13,y=11.68-.15*g()-.0067*(x*x+z*z),w=.3+1.48*g();
    b.quad([x-w,y,z],[x,y-.12,z+.18],[x+w,y,z],[x,y-.085,z+.048],0x7bb4bd,'water',1);
    if(i%4===0)b.glow(x,y-.15,z,.82+2*g(),0x5599ab,.51);
  }
}
function undersea(b,R) {
  waterCeiling(b);
  const g=random(1935);
  // Площадь среди каменных хижин. На дальнем краю прохода стоит статуя тритона.
  floor(b,0,.031,0,32,32,0x307871,'rock',7,7);
  for(let i=0;i<68;i++){
    const x=g()*28-14,z=g()*28-14;
    stone(b,x,.028,z,.12+g()*.36,.065+g()*.13,.12+g()*.28,0x668778,g);
    if(i%7===0)for(let j=0;j<4;j++)frond(b,x,.03,z,j*1.51,.27+g()*.28,.09,0x74aa61,.52);
  }
  for(let k of both)for(let d of both) {
    const x=9.81*k,z=9.81*d;
    b.cyl(x,0,z,4.42,3.63,4.19,0x6f8178,8,'stone');
    b.cyl(x,4.12,z,4.01,.76,2.08,0x465c48,8,'leaves');
    b.block(x,z,7.84,7.84);
    b.box(x,1.28,z-d*4,1.41,2.56,.58,0x153e3c,0,'bark');
    // Goblet of Fire, chapter 26. Gardens of twisting ribbons of weed
    // surround the stone huts. Keep each entrance legible.
    for(let j=0;j<12;j++){
      const n=j%2?1:-1,u=x+n*(1.12+R()*2.8),v=z-d*(4+R()*1.8),h=R()*3.66+.44;
      for(let q=0;q<3;q++){
        const height=h*(q===0?1:.66+.25*g()),a=g()*6.28;
        const pt=(s,w)=>[u+.33*sin(s*5+a)+w*.159*cos(a+2*s),.04+height*s,v+.36*cos(s*4+a)+w*.159*sin(a+2*s)];
        for(let l=0;l<5;l++){
          const s=l*.2,t=s+.2;
          side(b,pt(s,1),pt(s,-1),pt(t,l===4?0:-1),l===4?null:pt(t,1),q===0?0x509573:0x316954,'leaves',.74+l*.096);
        }
      }
    }
    for(let i=0;i<11;i++){
      const a=.35+i*.507;
      for(let s=0;s<2;s++)frond(b,x+cos(a)*2.67,5.21,z+sin(a)*2.67,a+s*.08,1.9,.46,0x326055,-.66);
    }
    for(let q=0;q<4;q++)stone(b,4.8*k+R(),0,(6+q)*d,.88,.36+R(),1,0x627976,R);
  }
  monument(b,-3.72,4.71);
}
function wayside(b,R,season,hill){
  if(!hill)bankBeyond(b,random(1277),season==='winter',true);
  // The walkable routes remain at grade. Clusters of bracken, turf
  // and surface stones make the hilly verge distinct from the road.
  const cold=season==='winter';
  for(let k of both)for(let d of both){
    const x=k*(hill?10.1:13),z=d*(8.8+R()*2);
    if(hill)verge(b,x,z,5.13,4.44,R,cold);
    for(let i=0;i<7;i++){
      const u=x+(R()-.49)*3.31,v=z+(R()-.5)*5,h=i%2?.22:.38;
      stone(b,u,hill?.19:0,v,.38+.43*R(),h+.41*R(),.44+.27*R(),cold?snow:0x828778,R);
    }
    for(let j=0;j<3;j++){
      const t=d*(4.02+j*4.35);
      grasses(b,k*(hill?4.58:3.72),t,1.41,R,8,hill,cold);
      if(j===1)ferns(b,k*5.86,t,R,cold);
    }
  }
}
export function outside(b,id,t) {
  b.distant=t.distant===true;
  const R=random(Array.from(id).reduce((s,c)=>Math.imul(31,s)+c.charCodeAt(0),94)), season=t.season;
  switch(id){
    case 'woodedge':{
      const z=b.zone.treeLine-b.zone.z,cold=season==='winter';
      floor(b,0,.016,(16+z)/2,32,16-z,cold?0xa4b6be:0x48633e,cold?'snow':'grass',8,8);
      floor(b,0,.027,-6,2.34,20.03,cold?0xd7dfeb:0xaa895e,cold?'snow':'floor',1,7);
      for(let k of both){
        tree(b,3.1*k,z,11.4+R()*3,R,season);
        for(let i=0;i<4;i++)fir(b,k*(6.1+i*2.74),z,11+R()*7,R,cold,true);
        for(let i=0;i<13;i++){
           const x=k*(2.86+R()*11.9),v=z+5+R()*23;
           if(i%4===0)tree(b,x,v,11+R()*4,R,season);
           else fir(b,x,v,12+R()*10,R,cold,i%3===0)
        }
        for(let i=0;i<7;i++){
           const x=k*(2.3+R()*2.34);
           grasses(b,x,z-.47+R(),1.16,R,6,false,cold)
        }
      }
      for(let i=-3;i<=3;i++)fir(b,i*4.6,14.4,17.3+R()*4,R,cold,true);
      break
    }
    case 'road':case 'hill':wayside(b,R,season,id==='hill');break;
    case 'grounds': grounds(b,R,season); break;
    case 'pitch': stadium(b); break;
    case 'maze': labyrinth(b,R); break;
    case 'courtyard': quadCourt(b,R,season); break;
    case 'green1': case 'greenhouse': garden(b,R,season,id==='greenhouse'); break;
    case 'paddock': corral(b,R,season); break;
    case 'anglia':case 'centaurs':case 'unicorn': glade(b,id,t,{fir,tree,tuft,stone,grasses,floor,limb,ferns}); break;
    case 'forest':case 'clearing':case 'lair': woodland(b,id,R,season); break;
    case 'lake': case 'dock': case 'tomb': lakeScene(b,id,R,season); break;
    case 'cave': sandstoneCave(b,R); break;
    case 'gates': gate(b,season); break;
    case 'station': station(b); break;
    case 'village': market(b,R,season); break;
    case 'lane3': bankBeyond(b,R,season==='winter',false); break;
    case 'merpeople': undersea(b,R); break;
  }
}
// Condensation forms at the chimney lip, then disperses into two eddies.
// Reuse the soft elliptical alpha mask from ground shadows. The grey core
// attenuates a bright sky and the second pass catches light on the vapour.
function vapour(b,t){
  const a=t.sec,yaw=(b.cam?.yaw||0)-b.a,pitch=b.cam?.pitch||0;
  const X=cos(yaw),Z=-sin(yaw),u=Z*sin(pitch),v=cos(pitch),w=-X*sin(pitch);
  const daylight=t.daylight??1,cold=t.season==='winter';
  const wind=t.weather==='storm'?7:cold?4.7:3.7;
  for(let i=0;i<17;i++){
    const age=(a*.158+i/17)%1,life=Math.min(1,age*21)*(1-age*age)**2;
    const phase=i*2.4+a*.82,r=.46+age*1.85;
    const x=9.6+age*(.71*sin(phase)+.45*cos(a*.91));
    const y=5.89+age*(cold?6.76:5.94)+age*.42*cos(phase);
    const z=-10.88+age*(age*wind+.59*sin(phase+.48));
    for(let j=0;j<3;j++){
      const f=j===0?1:.8,d=j?1:0;
      const cx=x+d*.43*r*cos(phase+j*3),cy=y+r*(j===1?.24:-.16);
      const cz=z+d*.31*r*sin(phase+j*3);
      const point=(s,h)=>[cx+r*f*(s*X+h*u),cy+r*f*h*v,cz+r*f*(s*Z+h*w)];
      const opacity=life*(j?.25:.48)*(cold?1:.79);
      b.face(point(-1,1),point(1,1),point(1,-1),point(-1,-1),j?0xf3f4fe:0xffffff,'foot',j?2:4,1,1,
        opacity*(j?.20+.80*daylight:.32))
    }
  }
}
// Moving, non-colliding detail only. The static geometry is independent of the time of day.
export function outsideDynamic(b,id,t) {
  if(id==='anglia'||id==='centaurs'||id==='unicorn')return gladeMotion(b,id,t);
  if(id==='forest'||id==='deep'||id==='lair')trailFlight(b,id,t);
  const a=t.sec;
  if(id==='paddock'){
    for(let k of both){
      const brown=k<0,elapsed=a-(t.bow??-10)-(brown?1.26:.75);
      const bow=Math.sin(Math.max(0,Math.min(1,elapsed/2.6))*PI)*(brown?.72:1.04);
      const rest=brown?.217+.167*cos(a*.69):.048+.041*sin(a*.58);
      hippogriff(b,8.8*k,8.89,brown?0x70665c:0xbfc7c8,bow+rest*(1-bow),a)
    }
  } else if(id==='cave'){
    hippogriff(b,-4.07,6.2,0xbfc7c8,.079+.041*cos(a*.51),a);
  } else if(id==='lake'||id==='dock'||id==='tomb'){
    if(id==='lake'){
      squid(b,a);
      for(let i=0;i<3;i++){
        const t=(a*.35+i/3)%1,r=.12+2.97*t;
        ring(b,0,.059,-17.66,r,0,.69*r,.048*(1-t),i===1?0x86cace:0x79dfea,24,1);
      }
      for(let j=0;j<11;j++){
        const t=(j*.294+a*.47)%1;
        b.glow(sin(51*j)*.89,.13+1.17*t,-16.62+.72*cos(j),.08+.07*sin(j),0x98eff5,.82*(1-t));
      }
    }
    for(let i=0;i<24;i++){
      const x=id==='tomb'?-5-(i*7%9):id==='dock'?3+i*7%12:(i%2?1:-1)*(3+i*7%12);
      const z=(i*19%28)-14,u=x+.29*sin(a+i),v=z+.31*cos(a*.7+i),w=.17+.46*(.5+.5*sin(a*2+i));
      if(Math.abs(v)>2.17)b.quad([u-w,.057,v],[u+.13,.057,v+.042],[u+w,.057,v],[u-.14,.057,v-.044],t.daylight>.42?0x9bcacb:0x6692a3,'',1);
    }
  } else if(id==='courtyard'){
    const jet=t=>[9+.73*t,3.324+3.991*t*(1-t)-.706*t,9+.12*t];
    for(let i=0;i<12;i++){
      b.beam(...jet(i/12),...jet((i+1)/12),.054-.0018*i,0x8accdb,4,1);
      const u=(a*.894+i/12)%1;
      b.ball(...jet(u),.047,.064,.047,i%2?0xd3e9f1:0x92c5e4,4,1);
    }
    for(let j=0;j<8;j++){
      const theta=j*TAU/8,x=9+2.432*cos(theta),z=9+2.432*sin(theta);
      const u=(a*1.383+j*.463)%1,r=.083+.485*u;
      ring(b,x,.559,z,r,0,r,.116*(1-u)+.011,0x8ad3d3,12);
      for(let k=0;k<3;k++){
        const v=(u*3.36+k/3)%1,h=.557+.564*v*(1-v),d=theta+k*TAU/3;
        b.face([x+v*.21*cos(d),h+.063,z+v*.21*sin(d)],[x-.041+v*.21*cos(d),h,z+v*.21*sin(d)],[x+.041+v*.21*cos(d),h,z+v*.21*sin(d)],null,0xe1f0ff,'',1)
      }
    }
  } else if(id==='station') {
    vapour(b,t)
  } else if(id==='merpeople'&&b.cam?.zone?.id==='merpeople') {
    b.glow(0,1.77,15.72,2.68,0x59d2da,.55);
    for(let j=0;j<14;j++){
      const t=(j*.294+a*.4)%1;
      b.glow(sin(51*j)*1.45,.06+2.47*t,15.51+.29*cos(j),.11+.07*sin(j),0xaff6f6,.86*(1-t));
    }
    for(let i=0;i<22;i++){
      const x=11*cos(i*4.68)+.44*sin(a*.86+i),z=13*sin(i*2.3)+.39*sin(a+i),w=.66+.39*sin(i+a*.72);
      b.quad([x-w,.045,z],[x,.045,z+.29],[x+w,.045,z],[x,.045,z+.113],0x589893,'water',1);
      b.glow(x,1.13+(i*.847+a*.145)%7,z,.048+.094*(.5+.5*cos(a+i)),0xa2d2cd,.76);
    }
    for(let i=0;i<8;i++){
      const u=(a*.21+i*.27)%1;
      b.ball(-3.6+sin(i*24)*2+.22*cos(a+i),.12+7.2*u,4.29+2*cos(i*38),.073,.084,.073,0x98dddc,4,1);
    }
  } else if(id==='forest'||id==='clearing'||id==='grounds'||id==='village') {
    if(t.daylight<.55&&t.season!=='winter')for(let i=0;i<13;i++) {
      const x=11*sin(65*i)+.74*cos(.51*a+i),z=11*cos(23*i)+.91*sin(.7*a+i),y=1.37+.7*sin(.91*a+i);
      b.glow(x,y,z,.22+.12*cos(a+i),i%2?0xc8ff70:0xffdf87,.87);
    }
  }
}
