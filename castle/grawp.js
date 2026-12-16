import {rng,TAU,PI,clamp} from './mesh.js?v=e99055d1f7e2';
// V, 30. Hand-built, side-lying figure. Coordinates in metres. The shoulder,
// head, upper and lower leg centres describe a standing height of about 4.9 m.
// The skin, matted curls and patched hide are generated once on first use.
export function giantTexture(g,w,h,name){
 const R=rng(531209),pic=g.createImageData(w,h),d=pic.data;
 const skin=name==='giantSkin',twine=name==='giantTwine',hair=name==='giantHair';
 const maps=[4,8,16,32,64].map(n=>{
   const m=Float32Array.from({length:n*n},()=>R()-.5);
   return (a,b)=>{
    const x=a*n,y=b*n,i=x|0,j=y|0,u=x-i,v=y-j;
    const s=k=>m[k*n+i]*(1-u)+m[k*n+(i+1)%n]*u;
    return s(j)*(1-v)+s((j+1)%n)*v
   }
 });
 for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){
   const u=x/w,v=y/h,p=maps[0](u,v)*.6+maps[1](u,v)*.55+maps[2](u,v)*.4+maps[3](u,v)*.32+maps[4](u,v)*.22;
   let t=skin?236+43*p+15*(R()-.5):219+64*p+36*(R()-.5);
   if(twine)t+=29*Math.sin(TAU*(u*3+v*8));
   if(hair)t+=21*Math.sin(TAU*(u*32+v+1.8*p));
   if(skin&&R()<.008)t-=R()*54;
   d[i]=t;d[i+1]=t;d[i+2]=t;d[i+3]=255;
 }
 g.putImageData(pic,0,0);
 if(!skin&&!twine)for(let i=0;i<3000;i++){
   let x=R()*w,y=R()*h,k=hair?12:5;
   g.beginPath();g.moveTo(x,y);g.lineTo(x+(R()-.5)*k,y+k*R());
   g.strokeStyle=i%3?'rgba(64,47,26,.13)':'rgba(255,251,241,.25)';g.stroke();
 }
}
const {sin,cos,sqrt,abs,exp}=Math;
const plus=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k];
const cross=([x,y,z],[X,Y,Z])=>[y*Z-z*Y,z*X-x*Z,x*Y-y*X];
const norm=a=>{let d=Math.hypot(...a)||1;return a.map(q=>q/d)};
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1];
const skin='giantSkin',hair='giantHair',hide='giantHide',rope='giantTwine';
const clay=0xc5977d,blush=0xbd806b,earth=0x815238,twist=0xc59b61;
export function sleepingGiant(b,cold){
 const far=b.distant,R=rng(4103),raw=b.raw,centre=[5.31,0,6.14],yaw=.46;
 const toRoom=([x,y,z])=>[centre[0]+x*cos(yaw)+z*sin(yaw),y,centre[2]+z*cos(yaw)-x*sin(yaw)];
 const blocks=(x,z,w,d)=>{
   const [u,,v]=toRoom([x,0,z]);b.block(u,v,w,d)
 };
 blocks(-1.4,-.05,1.71,1.68);blocks(-.12,.06,2.17,2);blocks(1.18,-.2,1.92,2.26);
 blocks(-.62,-1.1,1.86,1.08);blocks(-1.47,-.96,1.18,.84);
 blocks(-.27,.91,1.48,.8);blocks(1.79,.82,.79,.75);blocks(-2.3,-.89,.68,.72);
 const ends=[[-2.91,0,-.19],[2.61,0,1.156]];
 if(b.collisionOnly){for(const [x,,z] of ends)blocks(x,z,.55,.55);return}
 const put=p=>raw.push(p[0],p[1],p[2],p[3],p[4],p[5],p[6],p[7],p[8],p[9]);
 const id=p=>p;
 let space=id;
 // Parametric surfaces share vertices for lighting and continuous UVs. At
 // the wrap boundary the two normals are computed from the same neighbours.
 function surface(U,V,fn,color,tex='',repeat=1,flip=1){
   const n=far?Math.max(4,Math.round(U*.41)):U,m=far?Math.max(3,Math.round(V*.5)):V;
   const t=tex?b.tex(tex):0;
   const grid=Array.from({length:m+1},(_,j)=>Array.from({length:n},(_,i)=>{
     const p=fn(TAU*i/n,j/m);
     return {p:space(p),col:p[4]??color,k:p[3]??1}
   }));
   let prev;
   for(let j=0;j<=m;j++){
     const row=[],g=grid[j];
     for(let i=0;i<=n;i++){
       const a=i%n,{p,col,k}=g[a];
       const du=plus(g[(a+1)%n].p,g[(a+n-1)%n].p,-1);
       const dv=plus(grid[Math.min(m,j+1)][a].p,grid[Math.max(0,j-1)][a].p,-1);
       const normal=norm(cross(du,dv));
       const l=flip*(-.36*normal[0]+.78*normal[1]-.51*normal[2]);
       const c=k*(.825+.26*l+.10*Math.max(0,l)**4)*(.66+.34*clamp((p[1]-.02)*3.6));
       const [x,y,z]=toRoom(p);
       row.push([...b.global(x,Math.max(.021,y),z),i/n*repeat,j/m*(tex===rope?Math.max(1,V/5):repeat*.64),
        (col>>16)*c/255,(col>>8&255)*c/255,(col&255)*c/255,t,0]);
       if(prev&&i){put(prev[i-1]);put(prev[i]);put(row[i]);put(row[i]);put(row[i-1]);put(prev[i-1])}
     }
     prev=row;
   }
 }
 // Polar axis Y. Keep the last few millimetres of each cap non-degenerate.
 function oval(x,y,z,w,h,d,c,tex=skin,N=14,warp=null){
   surface(N,Math.ceil(N*.57),(a,v)=>{
     const e=(v-.5)*(PI-.001),r=cos(e),i=sin(a)*r,j=sin(e),k=cos(a)*r;
     const p=[x+w*i,y+h*j,z+d*k];
     return warp?warp(p,i,j,k,a):p
   },c,tex,Math.max(1,Math.round(w*3)))
 }
 // Tapered loft through an arbitrary list of cross sections. Transport
 // the frame along the centreline so curved fingers do not twist at joints.
 function tube(pts,col,tex='',n=7,axis=Y){
   let last=axis;
   const rows=pts.map((p,i)=>{
     const v=norm(plus(pts[Math.min(i+1,pts.length-1)],pts[Math.max(i-1,0)],-1));
     let h=cross(v,last);
     if(Math.hypot(...h)<.01)h=cross(v,Z);
     const f=norm(h);last=norm(cross(f,v));
     return [p,last,f]
   });
   surface(n,pts.length-1,(a,v)=>{
     const [p,h,f]=rows[Math.round(v*(rows.length-1))];
     const q=plus(plus(p,h,cos(a)*p[3]),f,sin(a)*(p[4]??p[3]));
     q.push(p[5]??1);return q
   },col,tex,1)
 }
 function cord(fn,n,r,c,tx='',k=6,up=Y){
   const a=Array.from({length:n+1},(_,i)=>[...fn(i/n),typeof r==='function'?r(i/n):r]);
   tube(a,c,tx,k,up)
 }
 const roll=1.03,tilt=.175,turn=.13;
 function face([x,y,z]){
   const u=x*cos(roll)-y*sin(roll),v=x*sin(roll)+y*cos(roll),w=z*cos(tilt)+v*sin(tilt);
   return [-1.454+u*cos(turn)+w*sin(turn),.857+v*cos(tilt)-z*sin(tilt),-.047+w*cos(turn)-u*sin(turn)]
 }
 space=face;
 // Oversized round skull, full cheeks, asymmetric jaw, temples and sockets.
 const gauss=(u,v)=>exp(-(u*u+v*v));
 oval(0,0,0,.795,.79,.735,clay,skin,far?26:48,([x,y,z],i,j,k)=>{
   const socket=gauss((abs(x)-.305)/.175,(y-.055)/.105);
   const cheek=gauss((abs(x)-.358)/.235,(y+.14)/.18);
   const chin=gauss(x/.38,(y+.51)/.19),mouth=gauss(x/.4,(y+.32)/.12);
   const front=clamp(-k*3);
   const mud=(.63+.24*sin(41*x+7*y)+.13*cos(52*y-12*x))*(.19*gauss((x-.435)/.156,(y+.22)/.112)+.23*gauss((x+.497)/.128,(y+.08)/.19)+.24*gauss((x-.09)/.21,(y+.538)/.092));
   return [x*(1+.038*cheek),y,z+front*(.052*socket-.101*cheek-.165*chin-.07*mouth),1-front*(.25*socket+.09*mouth+.085*cheek+mud)]
 });
 for(const s of [-1,1]){
   const ear=space;
   space=p=>face([p[0]+s*.044,p[1]+.092,p[2]-.205]);
   oval(.75*s,-.04,.01,.172,.232,.122,blush,skin,18);
   oval(.788*s,-.022,-.074,.098,.154,.056,0x874f40,skin,14);
   if(!far){
     cord(v=>[s*(.778+.102*cos(v*5.5-1.52)),.002+.172*sin(v*5.5-1.52),-.105],19,v=>.022+.018*sin(PI*v),clay,skin,7,Z);
     cord(v=>[s*(.776+.044*sin(4*v)),.068-.167*v,-.132],8,.018,0xd09474,skin,6,Z)
   }
   space=ear;
   // Small, closed eyes with a distinct fold in the lower lid.
   oval(.306*s,.055,-.648,.162,.097,.067,0xab7058,skin,18,([x,y,z],i)=>[x,y,z+.068*i*s]);
   const lid=(v,y,z)=>[s*(.157+.291*v),.061+y-.041*sin(PI*v)+.009*v,-.767+z+.124*v+.019*(v-.42)**2];
   cord(v=>lid(v,.038,.018),10,v=>.007+.032*sin(v*PI),0xc99074,skin,9);
   cord(v=>lid(v,.001,0),11,v=>.003+.009*sin(v*PI),0x402925,'',7);
   if(!far)cord(v=>lid(v,-.046,.021),10,v=>.003+.008*sin(PI*v),0x995f4a,skin,6);
   const brow=v=>[s*(.097+.431*v),.21+.054*sin(PI*v)-.071*v+.011*s,-.71+.186*v**1.8];
   cord(brow,13,v=>.015+.076*sin(PI*v)**.65,0xb78164,skin,10);
   cord(v=>plus(brow(v),[0,.012,-.064]),14,v=>.003+.041*sin(PI*v)**.75,0x473828,hair,9);
   if(!far)for(let i=0;i<9;i++){
     let t=.04+i*.089;
     cord(v=>plus(brow(t+.142*v),[0,.021-.029*v,-.099]),3,v=>.009*(1-.95*v),i%2?0x685237:0x554430,'',4)
   }
 }
 // Short saddle nose, flared alae and inset nostrils.
 oval(0,.036,-.713,.124,.236,.116,clay,skin,20);
 oval(-.017,-.087,-.826,.185,.136,.144,0xcb8e71,skin,26);
 for(let s of [-1,1]){
   oval(.145*s,-.124,-.775,.092,.077,.102,blush,skin,15);
   oval(.123*s,-.16,-.876,.051,.026,.021,0x51322a,'',12,([x,y,z],i)=>[x,y+.009*s*i,z+.021*s*i])
 }
 const lip=(v,h,d)=>{let x=v*2-1;return [.303*x-.019,-.332+h+.035*x+.032*x*x-.014*sin(4*x),-.788+d+.117*x*x]};
 cord(v=>lip(v,-.012,0),20,v=>.001+.051*sin(PI*v)**.78,0x472923,'',9);
 cord(v=>lip(v,.037,-.002),20,v=>.004+(.042+.012*cos(5*PI*v))*sin(PI*v),0xaa705c,skin,10);
 cord(v=>lip(v,-.069,-.002),20,v=>.004+.053*sin(PI*v)**.75,0xb87a60,skin,10);
 for(let i=0;i<3;i++){
   const p=lip(.317+.128*i,.007-.006*(i%2),-.045);
   const plane=t=>Math.sign(t)*abs(t)**.48;
   oval(...p,.035,.024,.015,0xc9ac80,'',10,(_,x,y,z)=>[p[0]+.034*plane(x),p[1]+.023*plane(y)+(i-1)*x*.006,p[2]+.014*plane(z)+(i-1.54)*x*.008])
 }
 // A continuous cap with irregular lobes and separate spiralled locks.
 function cap(a,v,r){
   const edge=1.86+.86*cos(a)+.08*sin(7*a)-.31*abs(sin(a))**12;
   const e=.001+v*edge;
   return [.838*r*sin(a)*sin(e),.843*r*cos(e),.81*r*cos(a)*sin(e)+.042]
 }
 surface(36,16,(a,v)=>cap(a,v,1+.024*sin(12*a+19*v)+.019*cos(27*v-9*a)),0x494634,hair,4,-1);
 if(!far)for(let i=0;i<83;i++){
   const a=i*2.39996,v=sqrt((i+.6)/83),q=cap(a,v,1),n=norm(q),h=norm(cross(n,abs(n[1])>.93?X:Y)),f=cross(n,h);
   if(abs(q[0])>.618&&q[2]<-.015&&q[1]<.31&&q[1]>-.156)continue;
   const radius=.086+R()*.049,offset=R()*TAU;
   const c=[0x595334,0x67603d,0x564e30,0x706747,0x45432e][i%5];
   cord(t=>{
     const ang=t*6.63+offset,bend=radius*(1-.55*t);
     return plus(plus(plus(q,h,bend*cos(ang)),f,bend*sin(ang)),n,.013+.072*sin(PI*t))
   },8,t=>radius*(.29+.34*sin(PI*t)),c,hair,5,n)
 }
 space=id;
 // Continuous broad back with three stitched pelts. The extra material
 // on the upper shoulder bunches against the ground below the hip.
 function robe(a,v,o=0){
   const x=-1.05+2.18*v;
   const radius=(.99-.217*v+.054*sin(PI*v*2.54))*Math.min(1,.43+4.5*v);
   const r=radius+o+.023*sin(15*a+3*v)+.013*cos(9*a-7*v)+.031*sin(6*a+13*v);
   const h=.979-.226*v;
   return [x+.028*sin(11*a+3*v)+.029*sin(5*a),h+r*cos(a)-.104*Math.max(0,-cos(a)),.09+.138*sin(PI*v)+r*.945*sin(a)]
 }
 surface(46,26,(a,v)=>{
   const p=robe(a,v);
   const q=v+.024*sin(4*a)+.012*sin(7*a);
   return [...p,.99+.045*sin(15*a+3*v),q<.366?0x865a42:q<.704?0x694935:0x875b3e]
 },earth,hide,4);
 oval(1.056,.784,.109,.294,.68,.675,0x563c2d,hide,19);
 if(!far){
   for(const v of [.357,.698,.984]){
     const seam=(a,d=0,h=.019)=>robe(a,v-.024*sin(4*a)-.012*sin(7*a)+d,h);
     cord(t=>seam(TAU*t),68,.027,0x493121,hide,5,X);
     for(let i=0;i<30;i++){
       const a=i*TAU/30;
       if(seam(a)[1]<.079)continue;
       cord(t=>seam(a+.062*t,t*.048-.024,.03+.035*sin(PI*t)),3,.012,0xc39863,rope,4)
     }
   }
   // Coarse lacing along the high shoulder.
   const along=(t,k=0)=>robe(.55+.12*sin(t*4)+k,.055+.938*t,.028);
   cord(t=>along(t),36,.031,0x4d3221,hide,6,Y);
   for(let i=0;i<16;i++)cord(t=>along((i+.7*t)/16,t*.16-.08),5,.014,0xc69e6c,rope,5)
 }
 // Upper knee comes forward. The shins run back underneath the robe,
 // ending in two stacked, bare feet, with the soles exposed to the east.
 for(let f=0;f<2;f++){
   const y=.288+f*.506,x=1.794+.082*f,z=.285+.064*f;
   tube([[.66,y+.18,.1,.46],[.864,y+.161,-.231,.45],[.994,y+.118,-.633,.424],[1.11,y+.113,-.862,.378],[1.163,y+.115,-.995,.318],[1.198,y+.1,-1.155,.223],[1.222,y+.102,-1.228,.117],[1.239,y+.102,-1.242,.004]],0x634737,hide,16);
   tube([[1.07,y+.1,-1.13,.06],[1.175,y+.116,-1.084,.224],[1.265,y+.097,-.924,.288],[1.35,y+.079,-.76,.26],[1.46,y+.051,-.521,.264],[1.53,y+.027,-.287,.242],[1.605,y,-.071,.193],[1.694,y,.103,.167],[x,y,z,.163],[x,y,z+.124,.011]],0xb28166,skin,17);
   oval(x,y,z+.224,.211,.241,.526,0xaf8266,skin,20,([a,b,c],i,j,k)=>[a-.063*k,b-.034*k,c,1-.18*Math.max(0,i)]);
   oval(x+.143,y,z+.192,.083,.186,.425,0x936246,skin,15);
   for(let i=0;i<5;i++){
     const size=.089-.008*i;
     oval(x-.049,y+(.164-i*.08)*(f?1:-1),z+.685-.028*i,size*1.38,size*.94,size*1.68,0xae7d5e,skin,10)
   }
 }
 // One arm folds under the face. The other drapes over the chest.
 tube([[-.792,.321,.142,.323],[-.915,.258,-.345,.299],[-1.074,.223,-.683,.211],[-1.19,.22,-.869,.212],[-1.307,.216,-.985,.216],[-1.438,.212,-1.059,.21],[-1.58,.209,-1.088,.194],[-1.912,.22,-1.076,.155],[-2.05,.194,-1.02,.134]],0xb37c62,skin,15);
 oval(-.488,1.535,-.359,.553,.517,.524,0x83583b,hide,23);
 tube([[-.647,1.51,-.16,.316],[-.516,1.567,-.34,.471],[-.411,1.552,-.49,.489],[-.3,1.493,-.634,.456],[-.208,1.394,-.744,.412],[-.149,1.303,-.84,.393],[-.071,1.199,-.955,.364],[-.053,1.166,-.99,.382],[-.035,1.132,-1.021,.338]],0x885a3b,hide,21);
 if(!far){
   const hem=(a,h,r)=>[-.06+.931*r*cos(a)-.366*h,1.166+.252*r*cos(a)+.689*r*sin(a)+.67*h,-.989+.265*r*cos(a)-.723*r*sin(a)+.646*h];
   cord(t=>hem(t*TAU,0,.378),36,.025,0x4a3020,hide,6);
   for(let i=0;i<18;i++)cord(t=>hem((i+.3*t)*TAU/18,.115*t-.033,.369+.037*sin(t*PI)),4,.012,0xd1a460,rope,4);
 }
 tube([[-.108,1.291,-.88,.281],[-.027,1.116,-1.034,.316],[.014,.94,-1.141,.279],[.02,.686,-1.226,.262],[-.009,.514,-1.289,.26],[-.041,.446,-1.328,.259],[-.101,.384,-1.369,.255],[-.183,.342,-1.386,.256],[-.38,.302,-1.433,.248],[-.611,.274,-1.465,.22],[-.847,.276,-1.467,.172],[-1.02,.261,-1.463,.151]],0xc38c6d,skin,18,Z);
 // Hand-local X runs from wrist to fingertips, Z from thumb to little finger.
 function hand(x,y,z,angle,scale){
   space=([u,v,w])=>[x-scale*(cos(angle)*u-sin(angle)*w),y+v*scale,z-scale*(sin(angle)*u+cos(angle)*w)];
   oval(.122,0,0,.273,.149,.216,clay,skin,18);
   for(let i=0;i<4;i++){
     let a=i*.103-.144,l=[.208,.247,.218,.162][i],k=.065-i*.004;
     oval(.271,.046,a,.104,.081,k*1.065,0xc08c6f,skin,9);
     tube([[.241,.029,a,k],[.326,.038,a,k*1.06],[.301+l*.47,.021,a*1.077,k],[.302+l*.747,-.028,a*1.126,.94*k],[.303+l*.957,-.09,a*1.14,k*.83],[.289+l,-.149,a*1.166,k*.769],[.274+l,-.187,a*1.16,.01]],0xb98264,skin,11,Z);
     if(!far){
       oval(.333+l,-.124,a*1.157,.015,.046,.038,0xe0b48b,skin,9);
       cord(t=>[.333+.41*l-.011*sin(t*PI),.022+k*(.85-.73*(t-.5)**2),a*1.079+(t-.5)*k*1.3],5,.0039,0x9b684e)
     }
   }
   tube([[.01,-.007,-.071,.091],[.105,-.019,-.178,.094],[.205,-.05,-.224,.084],[.302,-.089,-.247,.069],[.337,-.136,-.245,.061],[.348,-.181,-.243,.009]],clay,skin,12);
   space=id
 }
 hand(-.995,.236,-1.448,.16,1.09);
 hand(-1.993,.2,-1.05,-.71,.87);
 // Heavy rope on the wrists and ankles, sagging in the grass to a pair
 // of snapped trunks. Eliminate the individual bindings at the far LOD.
 function binding(x,y,z,r,axis){
   for(let i=0;i<(far?1:3);i++){
     cord(t=>{
       const u=.058*(i-1)+.013*sin(TAU*t),a=cos(TAU*t)*r,d=sin(TAU*t)*r;
       return axis?[x+u,y+a,z+d]:[x+a,y+d,z+u]
     },far?10:24,.034,twist,rope,far?4:6,axis?X:Z)
   }
 }
 binding(-.861,.268,-1.459,.184,true);
 binding(-1.884,.213,-1.077,.164,true);
 for(let f=0;f<2;f++)binding(1.62,.285+.507*f,-.015,.199,false);
 for(let [x,,z] of ends){
   const [a,,d]=toRoom([x,0,z]);
   b.cyl(a,0,d,.295,.209,.721,0x674633,12,'bark');
   b.cyl(a,.715,d,.21,.2,.018,0xbf9760,12,'oak');
   b.block(a,d,.55,.55);
   for(let i=0;i<3;i++)cord(t=>[x+.26*cos(t*TAU),.317+i*.062,z+.26*sin(t*TAU)],18,.035,twist,rope,5)
 }
 function tether(a,b,k){
   cord(t=>{
     let x=a[0]+(b[0]-a[0])*t,z=a[2]+(b[2]-a[2])*t;
     const h=a[1]*(1-t)**3+b[1]*t**3;
     return [x+k*.25*sin(PI*t),.057+h,z-k*sin(PI*t)]
   },far?6:22,.032,twist,rope,far?4:7)
 }
 tether([-.868,.165,-1.635],[-2.91,.285,-.396],.766);
 tether([-1.89,.144,-1.213],[-2.906,.364,-.365],.51);
 for(let i=0;i<2;i++)tether([1.8,.25+i*.48,-.037],[2.675,.263+i*.083,.925],.429+.129*i);
}
