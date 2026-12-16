// Зал и кухня. Their long tables share the same axes, seat spacing and
// service points. Dimensions are model choices. The four lines are described
// in «Философский Камень», гл. 7 and «Кубок огня», гл. 21.
import {inFrame} from './lighting.js?v=e99055d1f7e2';
import {Mesh,PI,TAU,rng,clamp} from './mesh.js?v=e99055d1f7e2';
import {escutcheon} from './joinery.js?v=e99055d1f7e2';
import {tapestry,lancet} from './craft.js?v=e99055d1f7e2';
const {abs,cos,sin,hypot}=Math;
const sides=[-1,1],gold=0xf2c471,brass=0xbc7c3f,wood=0x8a4928,oak=0x62311e;
const houses=[2,0,3,1],colors=[0xa11f30,0xeeb344,0x244b8c,0x15664d];
export const rows=[-7.54,-3.34,3.34,7.54],halves=[-9.6,9.6],length=16.8,spacing=.84;
export const staffX=j=>(j%2===0?-1:1)*(2.54+1.22*(j>>1));
const staffZ=21.04;
export const chairZ=staffZ+1.01;
// Both floors refer to the same service. Small waves of food rise from
// below and appear on the matching runner. Time is simulation time.
const trays=rows.flatMap(x=>halves.flatMap(z=>[-6.7,-3.35,0,3.35,6.7].map(d=>[x,z+d])));
export function service(b,t,above,visible){
 let delta=Infinity;
 for(const h of [7.5,12,18.5])if(abs(h-t.hour)<abs(delta))delta=(h-t.hour)*60;
 if(above?delta>8||delta< -60:delta>48||delta<0)return;
 visible??=inFrame(b.cam);
 for(const [i,[x,z]] of trays.entries()){
   const lift=clamp(1+((i*7%17)*.31-delta)/2.15);
   if(above?lift<1:lift>=1)continue;
   const y=above?.945:.943+5.696*lift*lift;
   if(b.cam){
     if(!visible(b.ox+z,b.oy+y+.16,b.oz-x,!above&&lift>.01?1.45:.48))continue;
     const dx=b.ox+z-b.cam.x,dz=b.oz-x-b.cam.z;
     const forward=dx*sin(b.cam.yaw)+dz*cos(b.cam.yaw);
     if(forward< -1&&Math.abs(b.cam.pitch)<.62)continue;
     // At this distance the entire platter spans only a few pixels. Keep
     // the silhouette and the same table position instead of an empty board.
     if(hypot(dx,dz)>6.9){
       const br=i%2?0xc87736:0xe5ab4b,point=j=>[x+.302*sin(j*PI/3),y+.066,z+.302*cos(j*PI/3)];
       for(let j=0;j<6;j++){
         const u=point(j),v=point(j+1);
         b.face([x,y,z],u,v,null,gold);
         b.face([x,y+.326,z],u,v,null,j%2?br:i%2?0x974523:0x86a043);
       }
       continue
     }
   }
   b.cyl(x,y,z,.23,.332,.057,brass,8);
   b.cyl(x,y+.056,z,.324,.316,.015,0xffebba,8);
   if(i%2){
    b.ball(x,y+.156,z,.197,.124,.228,0xb86529,5);
    for(const s of sides)b.ball(x+s*.168,y+.137,z-.085,.091,.073,.113,0xd28337,4)
   }else{
    for(let j=0;j<5;j++)b.ball(x+.142*sin(j*PI*.4),y+.151,z+.142*cos(j*PI*.4),.087,.082,.088,j%2?0xe59f32:0x9da13a,4)
   }
   if(!above&&lift>.01)b.glow(x,y+.239,z,.96,0xffcd78,.61*sin(PI*lift))
 }
}
function cloth(b,x,z,y,w,d,c){
 b.quad([x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2],c,'rug',0,1,d/(1.77*w))
}
// Use open rings for the flared cup, foot and platter bevel. The rims
// alternate bright and shaded facets. No intersecting stacks of solids.
const rim=Array.from({length:9},(_,i)=>[cos(i*PI/4),sin(i*PI/4)]);
function setting(b,x,z,y,s){
 const U=x+.535*s,V=x+.414*s,Z=z+.254*s;
 for(let i=0;i<8;i++){
  const a=rim[i],c=rim[i+1],point=(q,r,h)=>[U+q[0]*r,y+h,z+q[1]*r];
  b.quad(point(a,.13,.011),point(c,.13,.011),point(c,.181,.035),point(a,.181,.035),i%3===0?0xffefaf:0xe8a74b);
  b.face([U,y+.011,z],point(a,.13,.011),point(c,.13,.011),null,0xffdf8f);
 }
 const point=(q,r,h)=>[V+r*sin(q*TAU/6),y+h,Z+r*cos(q*TAU/6)];
 for(let i=0;i<6;i++){
   const u=point(i,.075,.216),v=point(i+1,.075,.216);
   b.face([V,y+.035,Z],point(i,.064,.004),point(i+1,.064,.004),null,gold);
   b.quad(point(i,.029,.093),point(i+1,.029,.093),v,u,[0xd59b50,0xffed92,0x984927,0xffdd79,0xffcc68,0xa56536][i]);
   b.face([V,y+.193,Z],u,v,null,0x652b23)
 }
 for(const q of [0,1]){
   const a=q?.017:0,c=q?0:.017;
   b.quad([V-a,y+.097,Z-c],[V+a,y+.097,Z+c],[V+a,y+.023,Z+c],[V-a,y+.023,Z-c],gold)
 }
 // Flatware on both sides of the plate.
 for(const t of sides){
   const X=U+.086*s;
   b.quad([X-.101,y+.008,z+.224*t],[X+.101,y+.008,z+.224*t],[X+.101,y+.008,z+.246*t],[X-.101,y+.008,z+.246*t],0xe6bc84)
 }
 // Linen folded into a crown beside the cup. Six planes leave the
 // plate clear and allow a different colour on each turned-back flap.
 const a=V-.057*s,c=V+.062*s,k=z-.344*s,l=z-.19*s;
 const apex=[V-.016*s,y+.142,z-.284*s];
 b.face([a,y+.006,k],[c,y+.006,k],apex,null,0xdbc28f,'cloth');
 b.face([a,y+.006,k],[a,y+.006,l],apex,null,0xe7cf9d,'cloth');
 b.face([a,y+.006,l],[c,y+.006,l],apex,null,0xffedd0,'cloth');
 const fold=[c+.009*s,y+.047,z-.269*s];
 b.face([c,y+.006,k],fold,apex,null,0xfff1d5,'cloth');
 b.face([c,y+.006,l],fold,apex,null,0xf6d9a1,'cloth');
 b.face([c,y+.006,k],[c,y+.006,l],fold,null,0xc78c3e);
 // Keep the hard rim and the underside visually separate from the oak.
 b.face([U-.274,y+.002,z-.252],[U+.274,y+.002,z-.252],[U+.274,y+.002,z+.252],[U-.274,y+.002,z+.252],0xffffff,'foot',4,1,1,.93);
}
// Tableware is built once per side and enamel colour, then only the
// nearby settings inside the frustum need their own cached mesh.
// The simpler silhouettes underneath stay in the immutable hall mesh.
const placeMeshes=new WeakMap();
const enamel=[0x8b202e,0xbb7116,0x234879,0x0b594c];
function spun(b,x,y,z,n){
 const ring=Array.from({length:n+1},(_,i)=>{
   const a=i*TAU/n,s=sin(a),c=cos(a);
   // Broad warm reflections of the candles and a thin cool window stripe.
   const a1=Math.max(0,.8*s+.6*c),a2=Math.max(0,-.94*s-.342*c);
   const k=.68+.19*cos(3*a+.6)+.1*s+.44*a1**14+.55*a2**24;
   return [s,c,k]
 });
 const point=(i,r,h)=>[x+ring[i][0]*r,y+h,z+ring[i][1]*r];
 function band(r,h,R,H,tone,gain=1,flute=0){
   for(let i=0;i<n;i++){
     const l=(1+gain*(ring[i][2]-1))*(i%2?1-flute:1);
     const k=(1+gain*(ring[i+1][2]-1))*(i%2?1:1-flute);
     const j=b.raw.length,u=b.raw;
     b.quad(point(i,r,h),point(i+1,r,h),point(i+1,R,H),point(i,R,H),tone);
     for(let t=0;t<6;t++){
       const at=j+10*t+5,q=t===0||t===3||t===5?l:k;
       u[at]*=q;u[at+1]*=q;u[at+2]*=.87*q+.13
     }
   }
 }
 function disk(r,h,tone){
   for(let i=0;i<n;i++)b.face([x,y+h,z],point(i,r,h),point(i+1,r,h),null,tone)
 }
 return {point,band,disk}
}
function closeSetting(b,s,accent){
 const y=.935,V=-.121*s,W=.254*s;
 const p=spun(b,0,y,0,32);
 p.disk(.116,.015,0xf9dfa8);
 p.band(.116,.015,.128,.020,0xdd9958,.66);
 p.band(.128,.020,.153,.033,0xffecaa,.5);
 p.band(.153,.033,.172,.040,accent,.38);
 p.band(.172,.040,.185,.038,0xffedaa,.47);
 p.band(.185,.038,.183,.023,0xe49e45,.96);
 p.band(.183,.023,.136,.005,0x995122,.65);
 // Inset gilt lozenges and a compass rose in the centre of the dish.
 for(let i=0;i<32;i+=2){
   b.quad(p.point(i,.163,.0377),p.point(i+1,.171,.0405),
          p.point(i+2,.163,.0377),p.point(i+1,.154,.0345),i%4?gold:0xffedac);
   const h=.0161;
   b.face(p.point(i,.048,h),p.point(i+1,.021,h),[0,y+h,0],null,0xe5b675);
   b.face(p.point(i+1,.021,h),p.point(i+2,.048,h),[0,y+h,0],null,0xf1c786)
 }
 const cup=spun(b,V,y,W,20);
 cup.band(.068,.004,.068,.011,0xe09245);
 cup.band(.068,.011,.024,.034,0xffd575);
 cup.band(.024,.034,.020,.078,0xeab260);
 cup.band(.020,.078,.031,.091,0xffe891);
 cup.band(.031,.091,.062,.129,0xc38748,1,.21);
 cup.band(.062,.129,.077,.172,0xffcb6f,1,.15);
 cup.band(.077,.172,.079,.183,accent,.53);
 cup.band(.079,.183,.080,.216,0xffd684);
 cup.band(.080,.216,.082,.227,0xc8883e);
 cup.band(.082,.227,.074,.228,0xfff0bd,.44);
 cup.band(.074,.228,.069,.218,0x894221);
 cup.disk(.069,.218,0x60212b);
 // Arced meniscus with reflected points of light.
 for(let i=2;i<8;i++)b.quad(cup.point(i,.065,.2186),cup.point(i+1,.065,.2186),
       cup.point(i+1,.061,.2186),cup.point(i,.061,.2186),i===4?0xffdf9e:0xb95e45);
 for(let i=0;i<20;i+=2){
   const a=cup.point(i+1,.081,.182),c=cup.point(i+1,.079,.173);
   b.face(cup.point(i,.080,.178),a,c,null,0xffe491);
   b.face(cup.point(i+2,.080,.178),a,c,null,0xc07e38)
 }
 // A coloured selvedge and ivory piping on the folded linen.
 const apex=[V-.016*s,y+.144,-.284*s],fold=[V+.073*s,y+.047,-.269*s];
 const towards=(p,t)=>p.map((x,i)=>x+(apex[i]-x)*t);
 for(const [u,v,col] of [[.12,.14,0xffedb7],[.14,.19,accent],[.19,.21,gold]]){
   for(const z of [.344,.19]){
     const a=[V+.065*s,y+.006,-z*s];
     b.quad(towards(a,u),towards(fold,u),towards(fold,v),towards(a,v),col)
   }
 }
}
function engraving(tex,s,accent){
 const b=new Mesh(tex).frame(0,0,0,PI/2),y=.935,V=-.121*s,W=.254*s;
 if(accent)closeSetting(b,s,accent);
 else {
  for(let i=0;i<8;i++){
    const a=rim[i],c=rim[i+1],plate=(q,r,h)=>[q[0]*r,y+h,q[1]*r];
    b.quad(plate(a,.181,.035),plate(c,.181,.035),plate(c,.181,.022),plate(a,.181,.022),0xac5e24);
    b.quad(plate(a,.181,.035),plate(c,.181,.035),plate(c,.169,.032),plate(a,.169,.032),i%3?0xffefc2:0xd67e35)
  }
  const cup=(q,r,h)=>[V+r*sin(q*TAU/6),y+h,W+r*cos(q*TAU/6)];
  for(let i=0;i<6;i++){
    b.quad(cup(i,.078,.216),cup(i+1,.078,.216),cup(i+1,.075,.204),cup(i,.075,.204),0xffe289);
    b.quad(cup(i,.078,.216),cup(i+1,.078,.216),cup(i+1,.069,.217),cup(i,.069,.217),0xfff4c5)
  }
 }
 for(const q of sides){
   const p=(d,v,h=0)=>[s*(.086+.68*d),y+.012+h,s*q*(.235+v)];
   b.quad(p(.151,-.013),p(.151,.013),p(.017,.01),p(.017,-.01),0x875022);
   b.quad(p(.031,-.013),p(.031,.013),p(.007,.013),p(.007,-.013),gold);
   if(accent){
     b.quad(p(.15,-.009,.001),p(.15,.009,.001),p(.031,.006,.003),p(.031,-.006,.003),accent);
     b.quad(p(.149,-.012,.002),p(.149,.012,.002),p(.137,.012,.003),p(.137,-.012,.003),0xffdf97);
     b.quad(p(.139,-.002,.004),p(.139,.002,.004),p(.033,.002,.004),p(.033,-.002,.004),0xffeca9)
   }
   if(q>0){
     b.quad(p(.007,-.008),p(.007,.008),p(-.071,.024),p(-.071,-.024),0xefcf8d);
     for(const t of [-.018,0,.018])b.face(p(-.069,t-.006),p(-.069,t+.006),p(-.148,t,.006),null,0xffedb6)
   }else {
     b.quad(p(.008,-.024),p(.008,.012),p(-.151,.012),p(-.127,-.024),0xe2d1bd);
     b.quad(p(.008,-.024,.001),p(.008,-.014,.001),p(-.135,-.014,.002),p(-.127,-.024,.002),0xfff7e1)
   }
 }
 return new Float32Array(b.raw)
}
function candlestick(tex){
 const b=new Mesh(tex).frame(0,0,0,PI/2),turn=spun(b,0,.943,0,16);
 turn.band(.107,.003,.105,.014,0xb56a35);
 turn.band(.105,.014,.079,.027,0xffe594);
 turn.band(.079,.027,.071,.081,0xca8844,1,.22);
 turn.band(.071,.081,.055,.103,0xffdb86);
 turn.band(.055,.103,.098,.151,0xde9b4a);
 turn.band(.098,.151,.104,.168,0xffd572);
 turn.band(.104,.168,.047,.161,0x9f5b32);
 turn.band(.047,.161,.046,.529,0xffedbd,.43);
 // Irregular collar of melted wax, with three long drips.
 for(let i=0;i<16;i++){
   const edge=k=>turn.point(k,.048,.507-.011*cos(k*PI/2)-([2,7,13].includes(k)?.103:0));
   b.quad(edge(i),edge(i+1),turn.point(i+1,.049,.531),turn.point(i,.049,.531),0xfff6d7)
 }
 return new Float32Array(b.raw)
}
const candleOffsets=[-5,-1.68,1.68,5];
function stamp(u,a,X,Y,H,cache,key,batches){
 if(batches){
   // Keep the solid detail in one immutable draw per nearby place. The
   // GPU's room pool can then reuse these buffers on the next frame.
   let mesh=cache.get(key);
   if(mesh)cache.delete(key);
   else {
     mesh=a.slice();
     for(let i=0;i<mesh.length;i+=10){
       mesh[i]+=X;mesh[i+1]+=Y;mesh[i+2]+=H
     }
   }
   cache.set(key,mesh);
   if(cache.size>24)cache.delete(cache.keys().next().value);
   batches.push(mesh);
   return
 }
 for(let i=0;i<a.length;i+=10)u.push(X+a[i],Y+a[i+1],H+a[i+2],a[i+3],a[i+4],a[i+5],a[i+6],a[i+7],a[i+8],a[i+9])
}
function silverwork(b,m,cam,visible,t){
 let samples=placeMeshes.get(b.tex);
 if(!samples)placeMeshes.set(b.tex,samples=[]);
 const x0=m.z-cam.z,z0=cam.x-m.x,u=b.raw,cache=samples.nearby??=new Map();
 for(let row=0;row<rows.length;row++)for(const z of halves){
   const x=rows[row];
   if(abs(x0-x)>3.79||abs(z0-z)>11.58)continue;
   const offset=row*100+(z>0?50:0);
   for(let j=0;j<20;j++)for(const s of sides){
     const Z=z+(j-9.5)*spacing,U=x+.535*s,V=x+.414*s,W=Z+.254*s;
     if((U-x0)**2+(Z-z0)**2>9.9225)continue;
     const X=m.x+Z,Y=m.y,H=m.z-U;
     if(!visible(X,Y+1.04,H,.61))continue;
     const near=(V-x0)**2+(W-z0)**2<5.8;
     const index=(s===1?1:0)+(near?2+2*row:0);
     const a=samples[index]??=engraving(b.tex,s,near?enamel[houses[row]]:0);
     stamp(u,a,X,Y,H,cache,offset+j*2+(s>0?1:0),near&&cam.staticBatches);
     if(near)b.face([V-.165,.938,W-.151],[V+.193,.938,W-.151],[V+.193,.938,W+.23],[V-.165,.938,W+.23],0xffffff,'foot',4,1,1,.73)
   }
   for(let i=0;i<candleOffsets.length;i++){
     const Z=z+candleOffsets[i];
     if((x-x0)**2+(Z-z0)**2>9.0||!visible(m.x+Z,m.y+1.23,m.z-x,.63))continue;
     stamp(u,samples[10]??=candlestick(b.tex),m.x+Z,m.y,m.z-x,cache,offset+40+i,cam.staticBatches);
     const pulse=.89+.075*sin(5.43*t.sec+x*2+Z*5)+.035*sin(13.21*t.sec-Z);
     b.glow(x,1.534,Z,.116,0xffd082,.71*pulse);
     b.face([x-.57,.945,Z-.58],[x+.57,.945,Z-.58],[x+.57,.945,Z+.58],[x-.57,.945,Z+.58],0xffa554,'warm',2,1,1,.30*pulse)
   }
 }
}

// Festival standards hang from the hammer beams on the axes of the
// stone piers. The cord runs to the beam rather than the enchanted sky.
const standards=[-12,-6,6,12];
function standardsAndCanopies(b){
 for(const s of sides){
   for(const [k,z] of standards.entries()){
     const x=s*7.34,house=houses[s<0?k%2:3-k%2];
     const y=10.656;
     for(const d of sides){
       const X=x+d*1.19;
       b.beam(x,11.762,z,X,y,z,.024,gold,4);
       b.cyl(X,y-.044,z,.085,.085,.093,brass,6);
       // Openwork three-leaf finials on each end of the hanging rail.
       for(const f of [-1,0,1]){
         const p=[X+d*.178,y+f*.078,z],t=[X+d*(f?.247:.391),y+f*.144,z];
         b.face([X,y,z],[p[0],p[1]+.062,z],t,[p[0],p[1],z-.056],0xffdd88);
         b.face([X,y,z],[p[0],p[1]-.062,z],t,[p[0],p[1],z-.056],brass);
       }
     }
     tapestry(b,x,y-2.62,z,2.06,5.104,house);
     // The pale border and two weighted cords are visible from the dais.
     for(const d of sides){
       const X=x+d*1.016;
       b.beam(X,y-.074,z+.025,X,y-4.74,z+.025,.022,brass,4);
       b.beam(X,y-4.676,z+.025,X,y-5.13,z-.089,.019,gold,4);
     }
   }
   for(let k=-3;k<3;k++){
     const x=s*7.34,z=k*6;
     let last;
     for(let j=0;j<=10;j++){
       const u=j/10,y=12.404-3.81*u*(1-u),Z=z+6*u,point=[x,y,Z];
       if(last)b.beam(...last,...point,.036,brass,4);
       if(j%2){
         const l=j===5?.615:.236;
         b.cyl(x,y-l,Z,.015,.012,l,gold,4);
         b.cyl(x,y-l-.16,Z,.003,.097,.162,0xc07d34,5);
         b.cyl(x,y-l,Z,.097,.004,.128,0xfcebba,5, '',1);
       }
       last=point;
     }
   }
 }
}
// Hollow burnished ewers with alternating specular facets. Their handles
// run along the table, clear of the adjacent settings and platters.
function pitcher(b,x,z,s){
 const y=.943,colors=[0xac6430,0xf7c667,0x985023,0x673822,0xe09f46,0xffebac,0xbc8033,0x904324];
 const lip=(i,r,h)=>[x+sin(i*PI/4)*r,y+h,z+s*cos(i*PI/4)*r];
 const profile=[[.121,0],[.083,.06],[.149,.162],[.139,.276],[.069,.354],[.062,.412],[.1,.467]];
 for(let i=0;i<8;i++){
   const line=j=>profile.map(([r,h],k)=>k===6&&j%8===0?lip(j,.165,.51):lip(j,r,h));
   const a=line(i),c=line(i+1);
   for(let k=0;k<6;k++)b.face(a[k],c[k],c[k+1],a[k+1],k===4||k===0?gold:colors[i], '',0,1,1,k===1?.81:k===3?1.09:1);
   // Repoussé lozenges inset between two brass hoops.
   const pp=(j,h)=>lip(j,.151-.088*(h-.162),h);
   for(const h of [.169,.245])b.quad(pp(i,h),pp(i+1,h),pp(i+1,h+.009),pp(i,h+.009),0xc28a40);
   const nose=[x+.142*sin((i+.5)*PI/4),y+.211,z+s*.142*cos((i+.5)*PI/4)];
   const X=pp(i,.21),Y=pp(i+1,.21),side=[(X[0]+Y[0])*.5,y+.184,(X[2]+Y[2])*.5];
   b.face(nose,X,side,null,0xffda7f);b.face(nose,Y,side,null,brass);
   side[1]=y+.238;b.face(nose,X,side,null,0xbd783d);b.face(nose,Y,side,null,0xffedba);
   b.face([x,y+.42,z],a[6],c[6],null,0x461828);
 }
 const handle=[[.07,.395],[.167,.413],[.217,.335],[.187,.224],[.137,.183]];
 for(let j=1;j<handle.length;j++){
   const [u,h]=handle[j-1],[v,H]=handle[j];
   b.beam(x,y+h,z-s*u,x,y+H,z-s*v,.016,gold,4)
 }
 b.face([x-.29,y+.002,z-.31],[x+.29,y+.002,z-.31],[x+.29,y+.002,z+.31],[x-.29,y+.002,z+.31],0xffffff,'foot',4,1,1,.68)
}
function joinery(b,x,z,c){
 for(const s of sides){
   const u=x+s*1.10;
   // Contrasting inlaid fillets, an eased bench edge and iron feet.
   for(const q of sides){
     b.box(u+q*.157,.541,z,.012,.004,length-.134,0xdab06d);
     b.box(u+q*.192,.483,z,.013,.018,length-.11,0xc88b47)
   }
   b.box(u,.381,z,.365,.053,length-.14,oak,0,'oak');
   for(const a of [-7.76,-3.92,0,3.92,7.76]){
     const v=z+a;
     b.box(u,.343,v,.298,.058,.283,0x884326,0,'oak');
     b.box(u,.306,v,.262,.024,.209,brass);
     b.box(u,.214,v,.251,.056,.209,0x352324,0,'metal');
     for(const d of sides){
       const X=u+.197*d;
       b.quad([X,.504,v],[X,.451,v+.094],[X,.398,v],[X,.451,v-.094],0xc4934e)
     }
   }
   // Metal-thread binding on the ends of the table runners.
   const end=z+s*(length*.5+.027);
   b.quad([x-.254,.319,end],[x+.254,.319,end],[x+.254,.286,end],[x-.254,.286,end],gold);
   for(let j=-3;j<=3;j++){
     const X=x+j*.071;
     b.face([X-.031,.286,end],[X+.031,.286,end],[X,.16+.021*abs(j),end+s*.023],null,j%2?gold:c)
   }
 }
 // Two pitchers per length. The food floats to its own positions between them.
 pitcher(b,x,z-7.67,-1);pitcher(b,x,z+7.67,1);
}

function tables(b){
 const h=length/2;
 for(const [j,x] of rows.entries())for(const z of halves){
   const c=colors[houses[j]];
   b.box(x,.855,z,1.62,.16,length,0xb77544,0,'oak');
   b.block(x,z,2.6,length+.02);
   cloth(b,x,z,.94,.508,length,c);
   joinery(b,x,z,c);
   for(const s of sides){
     b.box(x+s*.804,.89,z,.029,.035,length+.01,gold);
     // Eased edge and two flush inlay strips on the two long sides.
     for(const [d1,h1,d2,h2,tone] of [[.808,.936,.824,.922,0xce884a],[.824,.922,.818,.905,0x703718],
         [.734,.936,.741,.936,0x6a3518],[.742,.936,.748,.936,0xe0a649]]){
       b.quad([x+s*d1,h1,z-h],[x+s*d1,h1,z+h],[x+s*d2,h2,z+h],[x+s*d2,h2,z-h],tone)
     }
     b.box(x+s*1.10,.46,z,.39,.16,length-.1,wood,0,'oak');
     b.box(x+s*.771,.728,z,.082,.13,length-.21,oak,0,'oak');
     for(let k=0;k<20;k++)setting(b,x,z-h+(k+.5)*spacing,.935,s);
     b.quad([x-.254,.94,z+s*h],[x+.254,.94,z+s*h],[x+.254,.296,z+s*(h+.02)],[x-.254,.296,z+s*(h+.02)],c,'rug')
   }
   for(const f of [-7.76,-3.92,0,3.92,7.76]){
     b.box(x,.381,z+f,1.178,.762,.151,wood,0,'oak');
     b.box(x,.103,z+f,2.463,.17,.238,oak,0,'oak');
     for(const s of sides)b.box(x+s*1.1,.24,z+f,.21,.36,.149,wood,0,'oak')
   }
   for(const k of candleOffsets){
     b.cyl(x,.943,z+k,.082,.038,.148,brass,6);
     b.cyl(x,1.091,z+k,.044,.043,.383,0xffecb5,5);
     b.cyl(x,1.474,z+k,.051,.005,.148,0xffdd8a,4,'',1);
     b.glow(x,1.547,z+k,.434,0xff9531,.9)
   }
 }
}
function highTable(b){
 // A split between the two lengths leaves a walkable path through the
 // centre into the chamber behind the teachers' table.
 for(const s of sides){
   const x=5.59*s;
   b.box(x,.077,staffZ+.37,7.64,.148,3.14,0xb8946b,0,'stone');
   b.box(x,.095,staffZ-1.211,7.64,.039,.035,gold);
   b.box(x,.945,staffZ,7.33,.185,1.18,oak,0,'oak');
   b.block(x,staffZ+.35,7.64,3.14);
   b.box(x,.553,staffZ-.531,7.24,.787,.084,0x761b2a,0,'cloth');
   for(const y of [.21,.939,1.01])b.box(x,y,staffZ-.591,7.329,.042,.045,gold);
   for(const dx of [-2.91,0,2.91])b.box(x+dx,.445,staffZ,.311,.851,.806,wood,0,'oak');
   for(let j=0;j<=6;j++){
     const X=x+(j-3)*1.2,Y=.599,Z=staffZ-.587;
     b.box(X,Y,Z,.024,.75,.023,brass);
     if(j===6)continue;
     const star=q=>[X+.6+(q%2?.097:.248)*sin(q*PI/4),Y+(q%2?.082:.29)*cos(q*PI/4),Z];
     for(let k=0;k<8;k++)b.face([X+.6,Y,Z-.062],star(k),star(k+1),null,k%2?brass:gold);
   }
 }
 for(let j=0;j<12;j++){
   const x=staffX(j),z=chairZ+.339,h=j===0?2.46:1.94;
   b.box(x,.36,chairZ,.724,.493,.573,oak,0,'oak');
   b.box(x,.619,chairZ,.783,.128,.61,0x972e36);
   b.box(x,h/2+.14,z,.807,h,.165,wood,0,'oak');
   b.box(x,h/2+.275,z-.112,.674,h-.424,.085,j===0?0x4d285d:0x912238,0,'cloth');
   for(const s of sides){
    b.box(x+.36*s,h/2+.221,z-.073,.086,h+.149,.14,oak,0,'oak');
    b.cyl(x+.36*s,h+.218,z-.074,.083,.007,.257,gold,5);
    b.beam(x+.36*s,h+.128,z-.178,x,h+.435,z-.178,.071,gold,5);
   }
   b.ball(x,h+.432,z-.165,.078,.114,.07,gold,4);
   b.cyl(x,1.042,staffZ+.128,.146,.17,.036,0xffd275,8);
   b.cyl(x+.305,1.042,staffZ+.021,.092,.023,.13,brass,6);
   b.cyl(x+.305,1.172,staffZ+.021,.058,.098,.131,gold,8)
 }
}
// Carved tracery stands proud of the stained glass. Clip the texture to a
// circle so its corners cannot cover the masonry outside the bezel.
function roseWindow(b,Y,Z,r){
 const point=(i,R,z)=>[R*sin(i*TAU/48),Y+R*cos(i*TAU/48),Z-z];
 for(let i=0;i<48;i++){
   const start=b.raw.length;
   b.face([0,Y,Z],point(i,r,0),point(i+1,r,0),null,0xfffbf5,'rose',1);
   const vertices=[-1,i,i+1];
   for(let j=0;j<3&&start<b.raw.length;j++){
     const k=start+j*10,a=vertices[j]*TAU/48;
     b.raw[k+3]=.5+(j?.5*sin(a):0); b.raw[k+4]=.5-(j?.5*cos(a):0)
   }
   b.quad(point(i,r-.045,.02),point(i+1,r-.045,.02),point(i+1,r+.18,.21),point(i,r+.18,.21),0xffdda4);
   b.quad(point(i,r+.18,.21),point(i+1,r+.18,.21),point(i+1,r+.494,.14),point(i,r+.494,.14),i%2?0x99816e:0xb59a7a);
   b.quad(point(i,r+.494,.14),point(i+1,r+.494,.14),point(i+1,r+.503,-.05),point(i,r+.503,-.05),0x866747);
   if(i%4===2){
     b.beam(...point(i,r*.3,.072),...point(i,r,.072),.06,0xe6c68d,5);
     b.ball(...point(i,r+.28,.217),.118,.118,.092,gold,4)
   }
 }
}
function daisWall(b,m){
 const cream=0xd3b282;
 roseWindow(b,8.95,23.848,3.51);
 for(const s of sides){
  for(const j of [0,1]){
   const x=(5.68+3.38*j)*s,index=(s<0?1-j:2+j);
   b.box(x,8.193,23.883,2.95,9.9,.164,0x73533c,0,'oak');
   tapestry(b,x,8.008,23.507,2.69,8.314,houses[index]);
  }
  for(const k of [4.018,7.39,10.776]){
   const x=s*k;
   b.box(x,7.786,23.691,.268,10.6,.403,cream,0,'stone');
   for(const y of [2.875,3.058,11.795,12.106])b.box(x,y,23.607,.446,.086,.577,gold);
  }
 }
 b.box(0,4.904,23.537,4.871,.132,.368,0x713923,0,'oak');
 escutcheon(b,0,4.973,23.234,.792);
 // Reverse view above the inner leaves of the double oak doors.
 b.frame(m.x-24,m.y,m.z,m.yaw+PI);
 for(const s of sides){
   lancet(b,s*7.244,-.159,2.5,4.2,10.13);
   b.box(s*3.7,6.478,-.342,.39,12.924,.483,cream,0,'stone');
   for(const y of [1.003,1.211,8.059,8.225,12.836])b.box(s*3.7,y,-.342,.615,.087,.737,gold)
 }
 roseWindow(b,10.981,-.191,1.728);
 b.frame(m.x,m.y,m.z,m.yaw)
}
function borders(b){
 // One compass course per four metres, set inside the brass aisle border.
 b.quad([-1.854,.023,23.48],[1.854,.023,23.48],[1.854,.023,-23.48],[-1.854,.023,-23.48],0xf0e5da,'hallMosaic',0,1,12);
 for(const s of sides){
   for(const k of [1.915,2.109]){
    const x=k*s;
    b.quad([x-.028,.027,-23.9],[x+.028,.027,-23.9],[x+.028,.027,23.9],[x-.028,.027,23.9],gold)
   }
   for(let j=0;j<48;j++){
     const x=2.008*s,z=j-23.5;
     b.quad([x-.091,.028,z],[x,.028,z+.232],[x+.091,.028,z],[x,.028,z-.232],j%4?0xaa8058:gold)
   }
   // Fine ribs of stone beneath each window jamb.
   for(let j=-3;j<=3;j++)for(const t of sides){
     const x=s*11.236,z=6*j+t*.307;
     b.cyl(x,.698,z,.139,.125,8.092,0xe4c598,6,'stone');
     b.cyl(x,.106,z,.241,.192,.593,brass,6);
     b.cyl(x,8.79,z,.126,.27,.374,0xedcf99,6);
   }
 }
}
// IV.22. Six trees to each side, hung with lighted acorns and gold owls.
const firPositions=[-21,-14.72,-5.76,5.76,14.72,20.69];
function firs(b){
 const rand=rng(24122);
 for(const s of sides)for(const [k,z] of firPositions.entries()){
   const x=s*10.358,h=k===0||k===5?6.661:5.492;
   b.block(x,z,1.697,1.697);
   b.cyl(x,0,z,.233,.147,1.065,wood,7,'oak');
   b.cyl(x,0,z,.456,.565,.52,0x803a2e,8);
   for(let j=0;j<6;j++){
     const y=h*(.14+.125*j),r=1.307*(1-.139*j),a0=rand()*TAU;
     for(let i=0;i<10;i++){
       const point=(u,w,v)=>[x+r*w*cos(a0+u*PI/5),y+v*h,z+r*w*sin(a0+u*PI/5)];
       const tip=point(i,.922+.085*rand(),-.035*rand()),top=point(i,.083,.238),centre=point(i,.704,.071);
       for(const t of sides){
         const wing=point(i+.5*t,.775,.028);
         b.quad(tip,wing,top,centre,t<0?0x224e43:0x346751,'leaves');
         b.face(wing,tip,[x,y+h*.056,z],null,0x18342d)
       }
       if((i+j)%3===1){
         const [u,v,w]=point(i,1,-.018);
         b.cyl(u,v-.137,w,.017,.075,.154,0xffd564,4,'',1);
         b.cyl(u,v+.017,w,.081,.028,.077,brass,4);
         b.glow(u,v-.042,w,.438,0xffac37,.79);
       }
     }
   }
   // Fine gilt chain wrapped around the actual taper, with a drooping
   // section between the red glass drops. The links stay on the branches.
   const loop=j=>{
     const u=j/72,a=u*TAU*3+.6*k,r=1.29*(1-.759*u);
     return [x+r*cos(a),h*(.177+.588*u)-.117*sin((j%6)*PI/6),z+r*sin(a)]
   };
   for(let j=0;j<72;j++){
     const [X,Y,Z]=loop(j),[T,V,W]=loop(j+1);
     b.quad([X,Y,Z],[T,V,W],[T,V-.023,W],[X,Y-.023,Z],0xf4c05f, '',1);
     if(j%6!==3)continue;
     for(let d of [0,1]){
       const eye=y=>[X+.079*d,y,Z+.079*(1-d)],side=y=>[X-.079*d,y,Z-.079*(1-d)];
       b.quad([X,Y,Z],eye(Y-.069),[X,Y-.187,Z],side(Y-.069),d?0x9c2335:0xd43836)
     }
   }
   for(let i=0;i<10;i++){
     const p=j=>[x+(j%2?.133:.331)*sin(j*PI/5),h+(j%2?.133:.331)*cos(j*PI/5),z];
     b.face([x,h,z-.078],p(i),p(i+1),null,i%2?0xe5ae42:0xffee94,'',1)
   }
   b.glow(x,h,z,.814,0xffc963,.71);
 }
}
function owls(b,t,cam,m,visible){
 for(const s of sides)for(const [i,z] of firPositions.entries()){
   const x=s*9.335,y=1.725+.317*(i%3),phase=2.366*i+s+.74*t.sec;
   if(!visible(m.x+z,m.y+y+.08,m.z-x,.52))continue;
   if(hypot(cam.x-m.x-z,cam.z-m.z+x)>8.2){
     b.cyl(x,y-.228,z,.095,.186,.437,brass,5);
     b.cyl(x,y+.201,z,.211,.149,.249,gold,5);
     continue
   }
   const a=.58*sin(phase),u=-s*cos(a),v=sin(a);
   b.ball(x,y,z,.199,.292,.178,0xd58832,6);
   b.ball(x,y+.306,z,.195,.158,.181,gold,7);
   for(const q of sides){
     b.ball(x,y,z+q*.158,.117,.266,.076,brass,5);
     const X=x+.162*u-.076*q*v,Z=z+.162*v+.076*q*u;
     b.ball(X,y+.318,Z,.044,.051,.051,0xffdb8f,5,1);
     b.ball(X+.036*u,y+.316,Z+.036*v,.022,.033,.023,0x301c14,4);
   }
   b.cyl(x+u*.179,y+.209,z+v*.179,0,.054,.091,0xb86921,5)
 }
}
export function banquet(b,m,t){
 tables(b);
 highTable(b);
 borders(b);
 standardsAndCanopies(b);
 daisWall(b,m);
 if(t.season==='winter')firs(b);
}
// Deterministic 4 × 32 × 16 bands above the house tables. A broad gap
// across the middle and the clear span over the aisle keep the sightline
// to the far end open. The outer rows stop short of the stone ribs.
const lights=(()=>{
 const r=rng(3341),out=[];
 for(const row of rows)for(let j=0;j<32;j++)for(let k=0;k<16;k++){
   const x=row+(r()-.5)*(abs(row)>5?2.84:3.35);
   let z=(j-16+r())*1.058+Math.sign(j-15.5)*.926;
   if(abs(abs(x)-7.34)<1.3&&standards.some(Z=>abs(z-Z)<.33))z+=.657;
   // Over a side table the carved brackets project further into the room.
   const ceiling=abs(x)>6.77?9.145:11.426;
   const y=4.28+(ceiling-4.28)*(k+.15+.7*r())/16;
   const h=.154+.264*r(),radius=.017+.022*r(),halo=.216+.154*r(),phase=TAU*r();
   out.push({x,y,z,h,r:radius,halo,phase,sa:sin(phase),ca:cos(phase)});
 }
 return out;
})();
// Emit camera-facing surfaces directly into the shared dynamic mesh.
// Coordinate axes in the Hall are +Z east, +X south. The sheet normal is
// therefore the same for every taper regardless of its row and height.
function glow(u,id,x,y,z,dx,dz,r,k){
 const left=x-dx,right=x+dx,lz=z-dz,rz=z+dz,top=y+r,bottom=y-r;
 const g=k*(173/255),b=k*(72/255);
 u.push(left,top,lz,0,0,k,g,b,id,2, right,top,rz,1,0,k,g,b,id,2, right,bottom,rz,1,1,k,g,b,id,2);
 u.push(left,top,lz,0,0,k,g,b,id,2, right,bottom,rz,1,1,k,g,b,id,2, left,bottom,lz,0,1,k,g,b,id,2)
}
function taper(u,x,y,z,h,dx,dz,flicker){
 const l=x-dx,r=x+dx,a=z-dz,b=z+dz,t=y+h;
 const g=239/255,c=202/255;
 u.push(l,t,a,0,0,1,g,c,0,1, r,t,b,1,0,1,g,c,0,1, r,y,b,1,1,1,g,c,0,1);
 u.push(l,t,a,0,0,1,g,c,0,1, r,y,b,1,1,1,g,c,0,1, l,y,a,0,1,1,g,c,0,1);
 dx*=1.24;dz*=1.24;
 u.push(x,t+.118+.022*flicker,z,0,0,1,187/255,93/255,0,1,
        x+dx,t,z+dz,1,0,1,187/255,93/255,0,1, x-dx,t,z-dz,1,1,1,187/255,93/255,0,1)
}
export function banquetMotion(b,m,t,used,cam){
 b.frame(m.x,m.y,m.z,m.yaw);
 const visible=inFrame(cam);
 service(b,t,true,visible);
 silverwork(b,m,cam,visible,t);
 if(t.season==='winter')owls(b,t,cam,m,visible);
 const lift=1.516*sin(PI*clamp(1-(t.sec-(used.hall??-60))/6));
 const ca=cos(cam.yaw),sa=sin(cam.yaw),cp=cos(cam.pitch),sp=sin(cam.pitch);
 const half=Math.tan((cam.fov||1.12)*.5),side=half*(cam.aspect||2);
 const sec=t.sec,S=sin(.976*sec),C=cos(.976*sec),F=sin(sec*5.714),G=cos(sec*5.714);
 const mesh=b.raw,texture=b.tex('halo');
 for(let i=0;i<lights.length;i++){
   const light=lights[i],x=m.x+light.z,z=m.z-light.x,h=light.h;
   const dx=x-cam.x,dz=z-cam.z,forward=sa*dx+ca*dz;
   const y=m.y+light.y+.118*(S*light.ca+C*light.sa)+lift;
   const high=y+.5*h-cam.y,depth=cp*forward+sp*high;
   const horizontal=abs(ca*dx-sa*dz),vertical=abs(cp*high-sp*forward);
   if(depth<-.8||horizontal>side*depth+1||vertical>half*depth+1)continue;
   const a=light.phase,r=light.r,flicker=light.sa*G+light.ca*F,tip=y+h;
   const glowSize=depth<11||a>3.5?light.halo*(1+.066*flicker):0;
   // Include the full projected halo and flame, even at the edge of a
   // wide lens. The near cylindrical model is deliberately untouched.
   if(depth>4.8){
     const radius=Math.max(r*1.65,glowSize),v=h*.5+Math.max(.14,glowSize+.035);
     const far=depth+abs(sp)*v;
     if(horizontal>side*far+radius+.003||vertical>half*far+cp*v+.003)continue
   }
   if(depth>15){
     const u=ca*r*1.65,v=-sa*r*1.65,g=a>3?239/255:222/255,k=a>3?200/255:153/255;
     mesh.push(x+u,tip,z+v,0,0,1,g,k,0,1, x-u,tip,z-v,1,0,1,g,k,0,1, x,y,z,1,1,1,g,k,0,1)
   }else if(depth<4.8&&r>.022){
     b.cyl(light.x,y-m.y,light.z,r,.94*r,h,0xffedcd,5,'',1);
     b.cyl(light.x,tip-m.y,light.z,r*1.096,0,.101+.014*flicker,0xffcc6b,4,'',1)
   }else taper(mesh,x,y,z,h,ca*r,-sa*r,flicker);
   if(glowSize)glow(mesh,texture,x,tip+.035,z,ca*glowSize,-sa*glowSize,glowSize,.476+.062*flicker)
 }
}
