// II.5, III.9, III.17, III.21, VII.32. The willow and the opening share
// one local frame. Facing the tree from the meadow, positive z is forwards.
import {PI,TAU,rng,clamp} from './mesh.js?v=32f04f4ded12';
const {sin,cos,hypot,abs,min,max,pow}=Math;
const bark=0x896345, heart=0x755039, twig=0x654734;
export const root={x:37.4,z:-22.7,yaw:PI};
export const mouth={x:root.x,z:root.z+2.4,width:1.84};
export const floorDepth=d=>-.52*clamp(d,0,6)+.235*clamp(d-10,0,4);
const add=(p,q,k=1)=>[p[0]+k*q[0],p[1]+k*q[1],p[2]+k*q[2]];
const sub=(p,q)=>add(p,q,-1);
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
const norm=p=>p.map(x=>x/(hypot(...p)||1));
const mix=(p,q,k)=>p.map((x,i)=>x+(q[i]-x)*k);
function curve(pts,steps){
 const out=[];
 for(let i=0;i<pts.length-1;i++){
  let a=pts[i-1]||pts[i],b=pts[i],c=pts[i+1],d=pts[i+2]||c;
  for(let j=0;j<steps;j++){
   const t=j/steps;
   out.push(b.map((v,k)=>v+(c[k]-v)*t*t*(3-2*t)+.5*t*(1-t)*((1-t)*(c[k]-a[k])-t*(d[k]-v))))
  }
 }
 return [...out,pts.at(-1)]
}
// Parallel transport keeps the grain running around bends. The mesh is
// continuous along each stem, with irregular longitudinal folds in the bark.
function branch(b,P,n=9,steps=3,col=bark,snow=false,groove=.06){
 const line=steps===1?P:curve(P,steps);
 let axis,prev,uv=0;
 for(let j=0;j<line.length;j++){
  const p=line[j],t=norm(sub(line[j+1]||p,line[j-1]||p));
  if(!axis)axis=abs(t[1])>.85?[1,0,0]:[0,1,0];
  const v=norm(cross(t,axis));axis=norm(cross(v,t));
  const R=max(.004,p[3]),row=[];
  const delta=j?hypot(...sub(p,line[j-1])):0,V=uv+delta/(1.65+R);
  for(let i=0;i<=n;i++){
   const a=i*TAU/n,k=.23*j/steps;
   const r=R*(1+groove*(sin(5*a+k)+.67*sin(9*a-k*.62)+.27*cos(3*a-1.7*k)));
   const ca=cos(a),sa=sin(a),u=add(add([0,0,0],axis,ca),v,sa);
   const onRoot=p[1]<1.25;
   const frosted=snow&&R>.09&&(onRoot||p[1]>4.8)&&u[1]>(onRoot?.787:.695)+.047*sin(3*a+k)
     &&(onRoot?p[2]>-2.05:sin(p[0]*1.34+p[2]*.97)+.91*cos(p[1]*2.72)>-.49);
   const q=add(p,u,r+(frosted?min(.08,R*.22):0));
   row.push(q);
   if(!j||!i)continue;
   const l=.84+.24*u[1]-.15*u[0]-.085*u[2]+.07*sin(a*5+k);
   const snowy=frosted&&row[i-1][1]>p[1]+R*.55;
   const aged=!snowy&&R>.32&&p[1]>.39&&p[1]<5.22&&u[1]>-.15&&
     sin(2.43*q[0]+.93*q[1])+.77*cos(3.18*q[2]-1.26*q[1])+.57*sin(q[0]*4.78+q[2]*2.13)>1.161;
   // UV intervals are continuous for coarse stems, even at a fork.
   const count=R>1?6:R>.48?3:1;
   const start=b.raw.length;
   b.face(q,row[i-1],prev[i-1],prev[i],snowy?0xe2edfa:aged?0x797343:col,snowy?'snow':n<6?'':'bark',0,count/n,V-uv,snowy?1.08:l);
   if(n>=6)for(let a=start;a<b.raw.length;a+=10){
      b.raw[a+3]+=count*(n-i)/n;b.raw[a+4]-=V
   }
  }
  uv=V;prev=row
 }
}
function barkEye(b,x,y,z,r,tilt=0){
 const P=(a,s,h)=>[x+s*r*cos(a),y+s*r*1.19*sin(a),z+r*(h+tilt*s*cos(a))];
 for(let i=0;i<17;i++){
  const a=i*TAU/17,c=a+TAU/17;
  for(const [s,e,h,d,col] of [[1.6,1,.51,-.21,heart],[1,.71,-.21,-.36,0xab8050],[.71,.51,-.36,-.19,0xe0b066],[.51,.001,-.19,-.1,0x3d291d]]){
    b.face(P(a,s,h),P(c,s,h),P(c,e,d),P(a,e,d),col,'bark',0,.14,.1,.87+.18*sin(a))
  }
 }
}
// Bundles of long, flexible shoots. Each narrow leaf grows from the shoot.
function fringe(b,p,g,season,len,angle,spread){
 const bare=season==='winter',fall=season==='autumn',spring=season==='spring';
 const tint=fall?[0xb86a26,0xecaf3b,0xe3922c,0xd6b54d]:spring?[0xa6bd53,0x89ab41,0xc6d569,0x91b450]:[0x536e34,0x719443,0x9dab52,0x789547];
 const along=[sin(angle),0,cos(angle)],right=[along[2],0,-along[0]],wave=g()*TAU;
 const point=t=>add(add(add(p,along,spread*(1-(1-t)**3)+.14*sin(wave+5*t)*t),right,.16*(sin(t*6+wave)-sin(wave))),[0,-len*t**1.45,0]);
 let prev=p;
 for(let j=1;j<=5;j++){
  let q=point(j/5);
  b.beam(...prev,...q,(bare?.042:.028)-.0038*j,bare?0x795744:0x747431,3);
  prev=q
 }
 if(bare){
   // Alternate bare lateral buds and split tips on fine winter switches.
   const from=point(.63),D=add(add(from,right,.245*sin(wave)),along,.163),E=add(D,right,.16*cos(wave));
   D[1]-=.073*len;E[1]-=.215*len;
   b.beam(...from,...D,.018,0x64523c,3);
   b.beam(...D,...E,.009,0x73503a,3);
   return
 }
 const n=Math.floor(len*(spring?4:6))+4;
 for(let j=0;j<n;j++){
   const t=(j+.15)/n,s=j%2?1:-1,A=point(t);
   if(fall&&g()<.33)continue;
   const q=add(add(A,right,(.16+g()*.14)*s),along,(g()-.2)*.39);
   q[1]-=(.16+g()*.36)*(spring?.74:1);
   const u=mix(A,q,.46),w=.04+.048*g(),col=tint[g()*4|0];
   const v=[w*cos(angle+.66*j),.037,w*sin(angle+.66*j)];
   b.face(A,add(u,v),q,add(u,v,-1),col,'leaves',0,.22,.34,.79+.31*g())
 }
}
// Four heavy branches thrust well past the fine hanging crown.
const whips=[[-5.56,6.36,-1.17,-2.21],[-3.05,6.93,-4.02,-2.91],[4.88,5.42,-2.54,2.15],[4.44,7.41,3.32,.97]];
function tree(b,season){
 const g=rng(48874127),leaves=rng(61222),winter=season==='winter';
 const stem=[[0,1.39,.03,1.91],[-.12,2.4,.35,1.73],[-.58,3.54,.29,1.46],[-.5,4.65,-.12,1.39],[.05,5.86,.21,1.47],[.89,6.98,.43,1.08],[1,8.11,.14,.65],[.56,9,-.5,.32],[.88,10,-.38,.09]];
 branch(b,stem,36,4,0x956e52,winter,.085);
 // Exposed central root plate, split at the burrow. The dark space between
 // these roots is actual open geometry, with the path descending underneath.
 for(let i=0;i<15;i++){
   const a=TAU*(i+.08)/15;if(abs(a-PI)<.51)continue;
   const s=sin(a),c=cos(a);
   const rootAt=(l,y,r,u=0)=>[l*s+u*c,y,l*c-u*s,r];
   const L=3.8+g()*2.45,P=[rootAt(.93,3.15+g()*1.72,.42),rootAt(1.27,2.51,.57),rootAt(1.63,1.36,.78),rootAt(2.12,.73,.73,.09),rootAt(2.8,.36,.46,-.12),rootAt(L-.74,.16,.27,.09),rootAt(L+.45,-.09,.048,.4)];
   branch(b,P,10,3,i%3?bark:heart,winter,.08);
   branch(b,[P[4].slice(0,3).concat(.25),rootAt(3.7,.31,.14,-.6),rootAt(4.43,.045,.098,-1.1),rootAt(4.96,-.14,.032,-1.7)],6,2,heart,winter)
 }
 for(const s of [-1,1]){
   branch(b,[[-.61,4.72,-.73,.49],[.12*s,2.55,-1.01,.67],[.4*s,1.76,-1.75,.54],[1.02*s,1.12,-2.08,.46],[1.4*s,.64,-2.75,.38],[1.33*s,.22,-3.67,.27],[1.95*s,.06,-4.6,.12],[2.3*s,-.02,-5.27,.02]],13,4,bark,winter);
   branch(b,[[.13*s,1.72,-2.03,.22],[.57*s,1.54,-2.32,.21],[.88*s,1.19,-2.41,.17],[1.01*s,.22,-2.78,.14],[.92*s,-.11,-3.51,.045]],8,3,heart,winter)
 }
 // Raised lip of the knot and shorter, old storm scars in the bark.
 // The one live knot sits on the exposed side of a right buttress.
 branch(b,[[1.27,.89,-2.13,.33],[1.23,1.05,-2.69,.357],[1.22,1.07,-2.96,.258]],12,3,0x765337);
 barkEye(b,1.22,1.07,-2.978,.234,.048);
 b.ball(1.224,1.075,-3.025,.097,.124,.06,0x976034,10);
 barkEye(b,-.55,3.36,-1.065,.23);
 for(let i=0;i<18;i++){
   const a=TAU*i/18,pts=[];
   for(let j=0;j<=10;j++){
    const p=stem[min(6,1+Math.floor(j/2))],q=mix(p,stem[min(7,2+Math.floor(j/2))],(j%2)*.5);
    const r=q[3]*(.95+.07*sin(i*1.67+j*.69));
    pts.push([q[0]+sin(a+j*.027)*r,q[1],q[2]+cos(a+j*.027)*r,.016+.096*sin(PI*j/10)])
   }
   branch(b,pts,5,1,i%2?0x835b42:0x6e4c36)
 }
 // Irregular primary forks, with upturned tips and low sweeping joints.
 const forks=[
  [[-.63,4.16,0,1],[-1.91,5.5,-.13,.88],[-3.08,6.17,-.56,.69],[-4.4,6.78,-.56,.56],[...whips[0].slice(0,3),.41]],
  [[-.38,4.53,-.26,.83],[-.78,5.91,-1.27,.71],[-1.96,6.45,-1.83,.55],[-2.43,7.33,-3.15,.4],[...whips[1].slice(0,3),.34]],
  [[-.42,3.53,.09,.98],[1.19,4.64,-.64,.92],[2.4,5.68,-1.36,.77],[3.81,5.95,-1.6,.59],[...whips[2].slice(0,3),.45]],
  [[.03,5.67,.49,.99],[1.77,6.32,1.57,.77],[3.05,7.49,2,.63],[3.86,7.95,2.49,.51],[...whips[3].slice(0,3),.33]],
  [[.22,5.38,.33,.87],[-1.25,6.53,1.07,.76],[-2.28,7.82,1.48,.54],[-2.48,9.44,1.99,.36],[-3.89,10.13,1.7,.14]],
  [[.47,6.26,-.1,.77],[1.12,7.95,-.19,.59],[2.14,9.21,-.88,.5],[2.03,10.53,-1.56,.41],[2.46,11.68,-1.45,.17]],
  [[.26,6.83,.27,.68],[-.72,7.86,-.78,.54],[-1.17,9.53,-1.2,.34],[-.8,10.69,-1.61,.26],[-1.5,12.21,-2.1,.1]],
  [[-.39,4.29,.45,.87],[-1.02,5.22,1.78,.71],[-1.4,6.28,3,.58],[-1.97,6.4,4.2,.33],[-2.83,6.16,5.25,.25]]
 ];
 for(const [i,P] of forks.entries()){
  branch(b,P,13,4,i%3?bark:0x845d45,winter,.092);
  for(let j=0;j<5;j++){
   const p=P[j===0?1:j<=2?2:j===3?3:4],a=Math.atan2(p[0],p[2])+(j%2?.76:-.45)+g()*.71;
   const len=1.54+1.85*g()+.34*(4-j),up=g()*1.53+(j<4?1.39:.88);
   const tip=(k,h,r,s=0)=>[p[0]+len*k*sin(a)+s*cos(a),p[1]+h,p[2]+len*k*cos(a)-s*sin(a),r];
   const q=[tip(0,0,min(.36,p[3]*.86)),tip(.24,up*.59,.22,-.28),tip(.58,up,.155,.11),tip(.89,up+.06,.086,-.07),tip(1.12,up-.44,.04,.28)];
   branch(b,q,7,3,bark,winter);
   for(let k=0;k<4;k++){
     const o=q[k+1],v=a+(k%2?-1:1)*(.51+g()),h=.42+g()*1.67,L=1.29+g()*1.08;
     const fork=(t,y,r,u)=>[o[0]+t*L*sin(v+u),o[1]+y,o[2]+t*L*cos(v+u),r];
     const branchlets=[fork(0,0,.096,0),fork(.38,h*.76,.071,.12),fork(.72,h,.053,-.1),fork(1,h-.53,.016,.04)];
     branch(b,branchlets,5,2,twig,winter);
     const B=branchlets[1],T=branchlets[3];
     branch(b,[[...B.slice(0,3),.046],[B[0]-.36*cos(v),B[1]+.68,B[2]+.36*sin(v),.031],[B[0]-.66*cos(v),B[1]+1.06,B[2]+.57*sin(v),.006]],4,1,twig);
     const len=1.69+g()*3.35;
     fringe(b,T.slice(0,3),leaves,season,len,v,.53+g()*.69);
     if(!winter){
       for(let f=0;f<3;f++)fringe(b,branchlets[f].slice(0,3),leaves,season,len*(.66+leaves()*.74),v+.66*f-.32,.66+leaves()*.6);
     }
   }
  }
 }
}

// Worn soil meets the real tunnel mouth, cutting back the snow into an
// irregular lip. Keep every face outside the slot, including at the corners.
function rootBed(b,winter,season){
 const g=rng(42029);
 const path=(i,w)=>{
   const a=(i/28-.5)*PI,R=1.35+.086*cos(3*a)+.074*sin(7*a);
   return [R*sin(a)*w,-.008,-2.4-R*cos(a)*2.66*w]
 };
 for(let i=0;i<28;i++){
   const a=path(i,1),c=path(i+1,1);
   const uv=[0,-.008,-2.401];
   const inner=path(i,.67),next=path(i+1,.67);
   const tint=0x926e53,start=b.raw.length;
   b.face(uv,inner,next,null,tint,'soil',0,.18,.66,.795+.03*sin(i));
   b.face(inner,a,c,next,0x8c704b,'soil',0,.32,.97,.86+.085*sin(i));
   for(let j=start;j<b.raw.length;j+=10){
     b.raw[j+3]=b.raw[j]*.66;b.raw[j+4]=b.raw[j+2]*.66
   }
   for(let j=0;j<5;j++){
     const p=path(i+.9*g(),.56+.59*g());
     const w=.014+.066*g();
     b.face([p[0]-.63*w,-.004,p[2]+w],[p[0],w*.23,p[2]],[p[0]+.73*w,-.005,p[2]-.67*w],null,j%2?0x6d593f:0x584738,'rock')
   }
 }
 for(let s of [-1,1]){
   const y0=[s*.808,-.067,-2.418],y1=[s*.816,.872,-2.331];
   b.quad(y0,[s*1.493,-.011,-2.4],[s*1.493,.811,-2.21],y1,0x584432,'soil');
   b.quad(y0,y1,[s*.882,1.151,-1.442],[s*.827,-.167,-1.442],0x463126,'soil');
   // Fine roots trail down the sides, away from the view into the burrow.
   for(let i=0;i<11;i++){
     const h=g()*.583+.39,u=g()*.267+.89,z=-2.276-g()*.22;
     branch(b,[[s*(u+.18),h+.33,z+.29,.059],[s*u,h,z,.039],[s*(u-.075),h*.48,z-.11,.018],[s*(u-.059),.012,z-.036,.009]],4,1,i%2?heart:twig)
   }
   // Moss and bracket fungi on the gnarled buttresses.
   for(let j of (s===1?[1.5,2.05]:[.24,2.86])){
     const u=s*(1.31+.126*j),z=-3.034-.344*j,y=.632-.138*j;
     for(let i=0;i<(j<1?4:j>2?2:3);i++){
       const a=i*2.43+j,r=.057+.106*g();
       const x=u+.111*sin(a),Y=y+.056*i,w=z+.093*cos(a);
       b.beam(x,Y,w,x-.063*s,Y+.008,w+.139,.033,0x604329,4);
       b.cyl(x,Y,w,.031,r,.049,0xc8b17c,7);
       b.cyl(x,Y+.049,w,r,r*.78,.016,0xedcb90,7);
       b.cyl(x,Y+.065,w,r*.78,.018,.043,j%2?0x9d6338:0x774d31,7);
     }
   }
 }
 // Twigs broken near the root plate. The approach to the knot stays free.
 for(let i=0;i<27;i++){
   const a=i*2.406,r=4.33+g()*2.91,x=r*sin(a),z=r*cos(a);
   if(abs(x)<1.21||z>5.68)continue;
   const L=.273+.611*g(),p=[x,.01,z],q=[x+L*sin(a+.7),.031,z-L*cos(a+.7)],t=mix(p,q,.57);
   branch(b,[[...p,.042],[...t,.026],[...q,.006]],4,1,twig);
   b.beam(...t,t[0]-.214*cos(a),.056,t[2]+.213*sin(a),.013,heart,3)
 }
 for(let i=0;i<215;i++){
   const a=g()*TAU,r=3.37+g()*7.4,x=r*sin(a),z=r*cos(a),w=.041+g()*.139;
   if(abs(x)<1.29&&z<1.81&&z>-3.4)continue;
   const c=winter?0x946d45:season==='autumn'?0xbb8432:i%2?0x927547:0xc2b258;
   b.quad([x-w,.008,z],[x+.073,.017+g()*.022,z+w*.46],[x+w,.012,z-.039],[x-.074,.029,z-.56*w],c,'leaves')
 }
}
export function meadow(b,m,t){
 const g=rng(13827),winter=t.season==='winter';
 const grass={winter:0xe6edfa,spring:0x8eaf65,summer:0x91ac57,autumn:0xb59d57}[t.season];
 b.frame(root.x,0,root.z,PI);
 const left=root.x-m.right,right=root.x-m.left,near=root.z-m.hi,far=root.z-m.lo;
 const spread=(a,z,c,w,h,col,tex='grass')=>b.quad([a,h,w],[c,h,w],[c,h,z],[a,h,z],col,tex,0,(c-a)/3,(w-z)/3);
 for(const [x,z,u,v] of [[left,near,right,-2.4],[left,-2.4,-.91,far],[.91,-2.4,right,far],[-.91,1.75,.91,far]]){
  spread(x,z,u,v,-.018,grass,winter?'snow':'grass')
 }
 // Three exclusion rectangles leave a real traversable slot between the roots.
 for(const s of [-1,1])b.block(s*1.61,-.26,1.34,4.32);
 b.block(0,.71,2.1,2.57);
 rootBed(b,winter,t.season);
 tree(b,t.season);
 for(let i=0;i<160;i++){
  const a=TAU*g(),r=2.45+g()*5.46,x=r*sin(a),z=r*cos(a);
  if(z<-.9&&abs(x)<1.2)continue;
  const w=(.08+g()**3*.62)*(1.2-r/13);
  if(i%4===0)b.ball(x,.005,z,w,.31*w,.85*w,winter?0xd5deec:0x725949,6);
  for(let j=0;j<(winter?4:9);j++){
   const px=x+g()*.66-.33,pz=z+g()*.57-.28,h=.06+g()*.38;
   b.face([px-.029,0,pz],[px+.045,0,pz+.044],[px+.21*g(),h,pz+.13*sin(j)],null,winter?0x977756:j%2?0x718038:0x9a993d)
  }
 }
 // Diffuse shade and broken patches under the canopy, on both snow and grass.
 for(let i=0;i<52;i++){
  const a=i*2.41,r=1.92+g()*5.2,x=sin(a)*r,z=cos(a)*r,w=1.23+1.8*g();
  if(abs(x)<w+1&&z+w>-2.4&&z-w<2.2)continue;
  b.face([x-w,.011,z+w],[x+w,.011,z+w],[x+w,.011,z-w],[x-w,.011,z-w],0xffffff,'shade',4,1,1,.16)
 }
 b.frame(m.x,m.y,m.z,m.yaw)
}
export function tendrils(b,t,cam){
 b.frame(root.x,0,root.z,PI);
 const time=t.willowStill??t.sec,close=clamp(1-(hypot(cam.x-root.x,cam.z-root.z)-4)/11);
 for(const [i,[x,y,z,a]] of whips.entries()){
  // Rotations are propagated through a chain of segments of fixed length.
  const h=time*(1.04+i*.107)+i*2.47,jab=(.5+.5*sin(h))**4*(.24+close*.76);
  let p=[x,y,z],pts=[[...p,.32]];
  for(let j=0;j<7;j++){
   let phi=a+sin(h-j*.34)*.42+.25*cos(j*1.43+i)+.43*jab;
   let pitch=.13-j*.281-.24*sin(h-j*.39)+.18*sin(1.8*j+i)-jab*(j<4?.88:.18);
   const len=j<4?.93:.747;
   p=add(p,[sin(phi)*cos(pitch),sin(pitch),cos(phi)*cos(pitch)],len);
   pts.push([...p,.264-.028*j])
  }
  branch(b,pts,7,2,heart,t.season==='winter');
  for(let d of [-1,1]){
   const q=pts.slice(3).map(([u,v,w],k)=>[u+d*.097*cos(k*2.67+h),v+.08*sin(k*2.67+h),w+d*.10*sin(k*2.67+h),.068]);
   q.push([p[0]+d*.47,p[1]-.51,p[2]-.43,.043],[p[0]+d*.68+.26*sin(h),p[1]-.77,p[2]-.58,.008]);branch(b,q,4,2,twig)
  }
 }
 if(t.willowStill!=null&&t.sec-t.willowStill<1.5){
  const k=clamp((t.sec-t.willowStill-.35)/1.15);
  branch(b,[[2.3,.34,-6,.068],[1.73,.6,-4.29,.059],[1.21,1.07-k,-3.08-k*.46,.02]],6,2,twig)
 }
}
// A narrow, low earth tunnel. Sample the actual height function used for
// movement. No interior house, nameplate, arch, windows or magic lectern.
export function burrow(b,m,t){
 const g=rng(71093),N=18;
 let row;
 for(let i=0;i<=40;i++){
  const D=i*.35,z=D-7,y=floorDepth(D),R=.93+.078*sin(D*1.74),pts=[];
  const roof=1.76+.09*cos(.7*D),flare=clamp((D-12.25)/1.75);
  for(let j=0;j<=N;j++){
    const a=j*PI/N,r=R+g()*.095;
    const point=[cos(a)*r,y+(j===0||j===N?0:roof*pow(sin(a),.64)+g()*.093),z];
    // Ease the round bore into the rectangular cellar jambs at the last
    // five rock courses. No daylight leaks between the frame and the earth.
    point[0]+=flare*(clamp(3-6*j/N,-1,1)-point[0]);
    point[1]+=flare*(y+2.086*Math.min(1,3*j/N,3-3*j/N)-point[1]);
    pts.push(point);
    if(i&&j){
      const k=(.77+g()*.18)*(.61+.18*clamp((4-D)/4)+.34*clamp((D-10)/4))*(.83+.17*sin(a));
      b.face(pts[j-1],point,row[j],row[j-1],j%3===0?0x917057:0xa27c5d,'soil',0,.29,.33,k);
    }
  }
  if(i){
    b.face(pts[0],pts[N],row[N],row[0],0x997555,'soil',0,1.7,.27,.74-.21*sin(D*.23));
    for(const s of [-1,1]){
     const x=(.79+g()*.235)*s;
     b.ball(x,y,z,.05+.17*g(),.013+.15*g()**2,.038+.215*g(),i%3?0x604934:0x493836,5)
    }
  }
  row=pts
 }
 for(let j=0;j<36;j++){
  const d=g()*12.77,z=d-7,y=floorDepth(d),s=j%2?1:-1;
  const x=(.38+g()*.41)*s;
  branch(b,[[s*1.11,y+.75,z,.09],[s*.83,y+1.27,z-.2,.062],[x,y+1.62,z,.047],[x*.36,y+1.79,z+.51,.01]],5,2,0x60412d);
  for(let k=0;k<3;k++){
   const v=x+g()*.11;
   branch(b,[[v,y+1.73,z,.027],[v+.09,y+1.48,z-.09,.018],[v+.1*g(),y+1.38-g()*.44,z,.004]],3,1,0x5b3f2a)
  }
 }
 const y=floorDepth(14);
 // The lintel clears the through doorway by 1.90 m. Retain the sloping
 // dirt floor up to the sill at exactly the same level as the Shack.
 b.box(0,y+2.03,6.92,2.29,.26,.31,0x62432f,0,'oak');
 b.box(0,y-.036,6.94,1.7,.076,.17,0x82563a,0,'oak');
 for(const s of [-1,1]){
  b.box(.948*s,y+.922,6.922,.246,1.969,.255,0x614330,0,'oak');
  b.box(.852*s,y+.94,6.79,.043,1.886,.055,0x97744f,0,'oak');
  for(const h of [.284,1.71,2.024]){
   b.box(.949*s,y+h,6.912,.257,.102,.281,0x413d39,0,'metal');
   b.ball(.947*s,y+h,6.772,.031,.028,.022,0xb29161,5);
  }
 }
 return b.finish()
}

