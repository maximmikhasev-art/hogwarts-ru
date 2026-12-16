// A disused churchyard seen across a broken processional path.
// Coordinates are local to the isolated 32 m cell. All walkers can turn back
// from the south aisle. No clock, texture upload or lighting state is changed.
const {cos,sin,PI,atan2,hypot}=Math,TAU=PI*2,signs=[-1,1];
const stone=0x989da2,ash=0x545866,iron=0x282837,trim=0xbabdaa,patina=0x879c90;
const cx=1,cz=-.46;
const witnesses=[
 [-3.46,-1.26,1.84,.18],[-2.26,.6,1.66,-.1],[-1.38,2.15,1.93,.02],
 [-.19,3.19,1.73,.23],[2.54,3.13,1.89,-.36],[3.79,2.06,1.77,.17],
 [4.31,.33,1.91,-.06],[4.46,-1.41,1.67,.22]
];
const trees=[[-5.93,.42,7.1],[6.67,-2.14,8.28],[-8.28,9.61,7.87],[-2.18,11.34,9.8],
 [-13.33,4.34,6.4],[-12.3,-10.34,7.18],[9.7,-9.58,7.26],[-3.54,-12.97,5.22],[13.42,5.38,5.5]];
const candles=[[-3.48,-3.19,1.09],[3.23,-3.14,1.14],[-4.85,3.86,1.2],[8.58,8.02,1.36],
 [-.87,7.42,.33],[-.52,7.43,.19],[5.7,-8.03,.39],[-9.25,-6.58,.44],[-2.18,-12.53,.48]];
function random(seed){
 return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
}
function plane(b,x,y,z,w,d,c,tex,e=0,k=1,u=1,v=1){
 b.face([x-w,y,z+d],[x+w,y,z+d],[x+w,y,z-d],[x-w,y,z-d],c,tex,e,u,v,k)
}
// Open lathe for turned rims and vessels. No hidden caps at adjoining rings.
function vessel(b,x,z,profile,n=16){
 for(let j=1;j<profile.length;j++){
  const [y,r]=profile[j-1],[h,R,c,e=0]=profile[j];
  const q=(i,H,W)=>[x+W*sin(i*TAU/n),H,z+W*cos(i*TAU/n)];
  for(let i=0;i<n;i++){
   const a=TAU*(i+.5)/n;
   b.face(q(i,h,R),q(i+1,h,R),q(i+1,y,r),q(i,y,r),c,'',e,1,1,
     e?1:.86-.18*cos(a)-.16*sin(a)+.08*cos(4*a))
  }
 }
}
function reliquary(b){
 // Two narrow ribs frame the empty place above the basin. The angle
 // between their broken finials stays open to the sky from the entry.
 const z=1.12;
 b.block(cx,z-.192,2.79,1.4); b.block(cx,cz,1.31,1.2);
 if(b.collisionOnly)return;
 b.box(cx,.108,z,2.81,.215,1.02,ash,0,'rock');
 b.box(cx,.277,z,2.57,.123,.86,patina,0,'rock');
 b.box(cx,.42,z,2.38,.19,.606,ash,0,'stone');
 for(const s of signs){
  const x=cx+s*.98;
  b.box(x,.78,z,.53,.79,.63,stone,0,'rock');
  b.box(x,.769,z-.325,.398,.548,.038,0x50575b,0,'rock');
  for(const r of signs){
   b.beam(x,.99,z-.356,x+r*.122,.763,z-.356,.015,trim,4);
   b.beam(x,.544,z-.356,x+r*.122,.763,z-.356,.015,trim,4)
  }
  b.ball(x,.768,z-.364,.04,.072,.026,0x83aea4,6);
  b.box(x,1.15,z,.6,.13,.68,trim,0,'rock');
  b.box(x,1.89,z,.41,1.44,.48,ash,0,'stone');
  for(const i of signs){
   b.cyl(x+i*.148,1.21,z-.22,.074,.074,1.37,stone,8,'ribStone');
   b.cyl(x+i*.148,1.21,z-.22,.093,.081,.11,patina,8)
  }
  b.box(x,2.64,z,.57,.16,.64,trim,0,'rock');
  b.box(x,2.81,z,.4,.19,.47,stone,0,'rock');
  b.cyl(x,2.9,z,.26,.048,s===1?.69:.38,ash,6,'rock');
  b.cyl(x,2.9,z,.287,.23,.08,trim,6);
  const at=(t,w,d)=>[cx+s*(.91-.9*t*t+w*(1-.53*t)),2.69+1.44*t+w*.51*t,z+d];
  const end=s===1?9:11;
  for(let i=0;i<end;i++){
   const a=i/12,d=(i+1)/12;
   for(const j of signs){
    const v=.225*j;
    b.face(at(a,-.19,v),at(d,-.19,v),at(d,.19,v),at(a,.19,v),i%3?stone:patina,'rock',0,.29,.28);
    b.face(at(a,.19*j,-.225),at(d,.19*j,-.225),at(d,.19*j,.225),at(a,.19*j,.225),j<0?0x74a999:trim,'',0);
    b.beam(...at(a,.146*j,-.245),...at(d,.146*j,-.245),.034,trim,4)
   }
  }
  const a=end/12;
  b.quad(at(a,-.19,-.225),at(a,.19,-.225),at(a,.19,.225),at(a,-.19,.225),stone,'rock');
  // Delicate infill between the pointed ribs and the buttresses.
  for(let i=0;i<3;i++){
   const h=1.81+.26*i,u=.73-.07*i;
   b.beam(cx+s*.78,h,z,cx+s*u,h+.17,z,.034,patina);
   b.beam(cx+s*u,h+.17,z,cx+s*.69,h+.48,z,.031,trim)
  }
  for(let j=0;j<3;j++){
   const u=cx+s*(.74+.241*j),v=z-.708-.03*j;
   const h=.196+.119*j;
   b.cyl(u,.009,v,.101,.097,h,ash,6,'rock');
   b.cyl(u,h+.006,v,.11,.111,.04,trim,6)
  }
 }
 // Broad cast rim, copper repair hoops and the open liquid surface.
 for(const s of signs){
  b.cyl(cx+s*.36,.018,cz-.21,.084,.047,.38,iron,6);
  for(let i=0;i<8;i++){
   const pt=t=>[cx+s*(.54+.151*sin(t)),.757+.143*cos(t),cz];
   b.beam(...pt(i*PI/8),...pt((i+1)*PI/8),.023,0xa07f60,5)
  }
 }
 b.cyl(cx,.018,cz+.31,.078,.04,.32,iron,6);
 vessel(b,cx,cz,[[.183,.19],[.255,.398,iron],[.456,.531,0x494851],[.535,.546,0x89705b],
   [.593,.542,0x665440],[.75,.49,0x55575b],[.806,.483,0x345553],[.823,.56,0x73ab9d],
   [.887,.56,0x4c7f70],[.896,.46,0x91dbb7,1],[.79,.45,0x386e57]],22);
 b.cyl(cx,.806,cz,.46,.46,.014,0x57e9ad,22,'',1);
 plane(b,cx,.081,cz,2.67,2.7,0x3bb781,'warm',2,.36);
 for(let i=0;i<16;i++){
  const a=i*TAU/16;
  b.ball(cx+.545*sin(a),.563,cz+.545*cos(a),.024,.024,.024,0xd3985c,4)
 }
}
// Anonymous witnesses. Vary the lean, height and stance, keep the deep
// recess between the hood and cowl in shadow from every approach.
function witness(b,index,info){
 const [x,z,h,bend]=info;
 b.block(x,z,.68,.62);
 if(b.collisionOnly)return;
 const saved=[b.ox,b.oy,b.oz,b.a];
 b.frame(...b.global(x,0,z),b.a+atan2(x-cx,z-cz)+bend);
 const B=[0x2c293b,0x272d3b,0x393440,0x27363a][index%4],edge=0x647675;
 const lean=(index%2?.042:-.042),drape=.97+.066*cos(index*3);
 const shape=[[.008,.383,.30,.043],[.154,.335,.262,.02],[.463,.239,.211,.019],[.626,.226,.203,0],
              [.717,.275,.188,0],[.782,.296,.193,.012],[.821,.171,.157,.013]];
 const point=([v,w,d,o],a)=>{
  const f=.051*cos(a*9+v*1.48+index)+.035*cos(a*6-v+index*.32);
  return [(w*(1+f)*drape)*sin(a)+lean*v,h*v+(v<.02?.016*(1+cos(7*a+index)):0),o-d*(1+f)*cos(a)]
 };
 for(let i=0;i<22;i++){
  const a=i*TAU/22,r=(i+1)*TAU/22;
  for(let j=1;j<shape.length;j++){
   const u=shape[j-1],v=shape[j];
   b.face(point(v,a),point(v,r),point(u,r),point(u,a),B,'',0,1,1,.75+.28*cos(8*a+j*.29)+.12*j-.14*sin(a));
  }
 }
 // Hood opening is a separate, recessed oval behind the folded lip.
 const brow=.889*h,hood=(a,w,d,lift)=>[lean+w*sin(a)*(.91+.16*cos(a)),brow+.113*h*lift*cos(a),d-.045*cos(a)];
 for(let i=0;i<16;i++){
  const a=i*TAU/16,r=(i+1)*TAU/16;
  const p=(u,k)=>hood(u,...[[.008,.155,.05],[.172,.105,.98],[.18,-.146,1.05],[.135,-.222,.794],[.117,-.194,.675]][k]);
  for(let j=0;j<4;j++){
   const front=cos(a);
   b.face(p(a,j),p(r,j),p(r,j+1),p(a,j+1),j===3?edge:B,'',0,1,1,.93+.31*front-.22*sin(a)+.11*j)
  }
  b.face(p(a,4),p(r,4),[lean,brow,-.085],null,0x0b0e17);
  b.face(p(r,0),p(a,0),[lean,brow,.158],null,B);
 }
 for(const s of signs){
  const resting=(index===0||index===4||index===6)&&s===1;
  const hand=resting?[s*.29+lean,h*.393,-.107]:[s*.064+lean,h*(.58+bend*s*.23+.041*cos(index)), -.228];
  const elbow=[s*.284,h*.576,-.024];
  const shoulder=[s*.203+lean,h*.758,0];
  b.beam(...shoulder,...elbow,.116,B,9);
  b.ball(...elbow,.116,.114,.115,B,7);
  b.ball(...shoulder,.115,.113,.119,B,7);
  b.beam(...elbow,...hand,.094,B,9);
  b.ball(...hand,.079,.064,.059,0x27232c,7);
  const apex=[lean,.73*h,-.222];
  b.beam(s*.197+lean,h*.805,-.135,...apex,.017,edge,5);
  const p=(v,u)=>[lean*v+s*u,h*v,-.229-.089*(.7-v)+.156*u];
  b.face(p(.696,.001),p(.72,.149),p(.02,.297),p(.013,.021),0x393748,'',0,1,1,.89+s*.18);
  b.beam(...p(.70,.009),...p(.024,.021),.007,0x4a6061,4);
 }
 // Scalloped shoulder mantle, a thin lit edge on the side facing the coals.
 for(let j=0;j<18;j++){
  const at=(i,v)=>{
   const a=TAU*i/18;
   const r=v===2?.345:v===1?.296:.152;
   return [lean*.8+sin(a)*r,h*(v===2?.721+.024*cos(3*a+index):v===1?.789:.842),
           -cos(a)*r*(v===0?1.18:.72)];
  };
  for(let v=0;v<2;v++)b.face(at(j,v),at(j+1,v),at(j+1,v+1),at(j,v+1),0x434153,'',0,1,1,
    .69+.21*cos(j*TAU/18)+.23*cos(j*2.58));
 }
 b.ball(lean,.722*h,-.238,.046,.045,.019,0x95a89b,7);
 b.frame(...saved)
}
// Broken limestone and granite headstones, seen from both sides.
function grave(b,x,z,h,id){
 const r=random(id*387+7),w=.274+r()*.22,base=1.22*w;
 const crooked=(r()-.5)*.23,angle=(r()-.5)*.54;
 b.block(x,z,2*base+.09,.58);
 if(b.collisionOnly)return;
 const obelisk=id%6===3;
 const rock=[0x97988e,0xbbbba7,0x889598,0xaababc,0xb8b59d][id%5];
 const home=[b.ox,b.oy,b.oz,b.a];
 b.frame(...b.global(x,0,z),b.a+angle);
 const foot=(a,y,d)=>[a*w+crooked*y,y,d];
 b.box(0,.095,0,base*2,.19,.48,0x6c7c77,0,'rock');
 b.box(0,.208,0,base*1.92,.062,.416,rock,0,'rock');
 if(obelisk){
  b.box(0,.468,0,1.71*w,.47,.35,rock,0,'rock');
  b.box(0,.739,0,2*w,.084,.42,trim,0,'rock');
  b.cyl(0,.768,0,.78*w,.48*w,h*.76,rock,4,'rock');
  b.cyl(0,.768+h*.76,0,.48*w,0,.25,trim,4,'rock')
 }else if(id%7===4){
  const H=.515+h;
  b.box(0,.386,0,1.97*w,.33,.38,rock,0,'rock');
  b.box(0,.576,0,2.1*w,.083,.405,trim,0,'rock');
  b.box(0,.609+(H-.609)*.5,0,.36*w,H-.609,.142,stone,0,'rock');
  b.box(0,H-.269,0,1.62*w,.35*w,.156,stone,0,'rock');
  b.box(0,H-.269,-.09,.59*w,.59*w,.058,rock,PI/4,'rock');
 }else{
  const crown=id%4===0?[[0,.03]]:id%4===1?[[-.32,.038],[-.29,.137],[.43,.094],[.64,-.021]]:
   id%4===2?[[-.94,0],[-.68,.03],[0,.24],[.68,.03],[.94,0]]:
    Array.from({length:9},(_,k)=>[-cos((k+1)*PI/10),sin((k+1)*PI/10)*.28]);
  const top=[[-1,h],...crown.map(([p,d])=>[p,h+d]),[1,h-.015]],D=.108;
  for(const side of signs){
   for(let i=1;i<top.length;i++){
    const [p,y]=top[i-1],[q,Y]=top[i];
    b.face(foot(p,y,D*side),foot(q,Y,D*side),foot(q,.231,D*side),foot(p,.231,D*side),rock,'rock',0,(q-p)*.6,h*.64,side<0?1:.72);
    if(side<0)b.quad(foot(p,y,-D),foot(q,Y,-D),foot(q,Y,D),foot(p,y,D),trim,'rock',0,.21,.24)
   }
   const y=side<0?h:h-.015;
   b.face(foot(side,.231,-D),foot(side,y,-D),foot(side,y,D),foot(side,.231,D),rock,'rock',0,.19,.86,.78);
  }
  for(let j=0;j<3;j++){
   const y=.244+(h-.244)*(.34+j*.132),l=(.27+r()*.285);
   b.quad(foot(-l,y,-.111),foot(l,y,-.111),foot(l,y+.018,-.111),foot(-l,y+.018,-.111),0x464e53)
  }
  if(id%3===0){
   let y=h-.122;
   b.quad(foot(-.207,y,-.113),foot(0,y+.085,-.113),foot(.207,y,-.113),foot(0,y-.105,-.113),patina,'rock')
  }
 }
 for(let i=0;i<6;i++){
  let u=(r()-.5)*1.31,v=-.246-.14*r(),height=.09+.25*r();
  b.face([u-.062,.015,v],[u+.03,.015,v],[u+.16*(r()-.5),height,v-.03],null,0x5d785e)
 }
 b.frame(...home)
}
// Tapered self-shadowed boughs. The outermost twigs reduce to crossed triangles.
function yew(b,x,z,h,index){
 b.block(x,z,.935,.935);
 if(b.collisionOnly)return;
 const r=random(9284+index*903);
 const twig=(A,B,d,D,n)=>{
  const u=B[0]-A[0],v=B[1]-A[1],w=B[2]-A[2],l=hypot(u,v,w)||1,g=hypot(u,w);
  const ca=g?w/g:1,sa=g?-u/g:0;
  const p=(P,t,W)=>[P[0]+W*(ca*cos(t)+v/l*sa*sin(t)),P[1]+W*g/l*sin(t),P[2]+W*(sa*cos(t)-v/l*ca*sin(t))];
  if(d<.044){
   for(const a of [0,PI/2])b.face(p(A,a,d),p(A,a+PI,d),B,null,0x353637);
   return
  }
  for(let j=0;j<n;j++){
   const a=j*TAU/n,c=a+TAU/n;
   b.face(p(A,a,d),p(B,a,D),p(B,c,D),p(A,c,d),0x555045,'bark',0,.315,.88,.87+.25*sin(a))
  }
 };
 let prev=[x,-.02,z];
 for(let j=0;j<7;j++){
  const a=j*TAU/7,R=.64+.38*r();
  twig([x,.365,z],[x+R*cos(a),-.011,z+R*sin(a)],.238,.044,5)
 }
 for(let i=0;i<5;i++){
  const p=[x+(.92-.13*i)*(r()-.5),h*(.24+.148*i),z+(r()-.5)*.82];
  twig(prev,p,.52-.093*i,.415-.098*i,7);
  for(let j=0;j<2;j++){
   const a=(j*PI+2*i+.92*r()),len=h*(.163+r()*.18)*(1-.09*i);
   const q=[p[0]+sin(a)*len*.66,p[1]+h*(.023+r()*.097),p[2]+cos(a)*len*.66];
   const d=[q[0]+sin(a-.63)*len*.36,q[1]+len*.38,q[2]+cos(a-.63)*len*.36];
   twig(p,q,.153-i*.022,.073-i*.009,5);
   twig(q,d,.087-i*.011,.036,4);
   for(let k=0;k<3;k++){
    const v=a+2.2*k,S=k===2?q:d;
    const f=[S[0]+sin(v)*len*.3,S[1]+(.21+.29*r())*len,S[2]+cos(v)*len*.3];
    twig(S,f,.041,0,3)
   }
  }
  prev=p
 }
}
// A low enclosure and a ruined belfry set the silhouette against the mist.
function enclosure(b){
 const home=[b.ox,b.oy,b.oz,b.a];
 for(let side=0;side<4;side++){
  b.frame(home[0],home[1],home[2],home[3]+side*PI/2);
  b.block(0,15.55,32,.86);
  if(b.collisionOnly)continue;
  b.box(0,.61,15.69,32,1.22,.59,ash,0,'stone');
  b.box(0,1.26,15.66,32,.152,.67,stone,0,'rock');
  for(let k=0;k<8;k++){
   const x=k*3.885-15.54;
   b.box(x,1.18,15.546,.55,2.37,.65,ash,0,'stone');
   b.box(x,2.32,15.546,.704,.147,.75,stone,0,'rock');
   b.cyl(x,2.39,15.54,.32,.094,.26,patina,4);
   for(const y of [1.54,1.994])b.box(x+1.94,y,15.58,3.87,.044,.07,iron);
   for(let n=1;n<11;n++){
    const a=x+n*3.885/11,h=2.036+.199*cos(n*TAU/11);
    const pt=(dx,y,dz=0)=>[a+dx,y,15.58+dz];
    b.quad(pt(-.028,1.32),pt(-.028,h),pt(.028,h),pt(.028,1.32),iron);
    b.quad(pt(0,1.32,-.028),pt(0,h,-.028),pt(0,h,.028),pt(0,1.32,.028),iron);
    b.face(pt(-.079,h),pt(.079,h),pt(0,h+.175),null,iron)
   }
   // Far cypresses beyond the wall, in the unused backs of the narrow piers.
   if(side===0&&(k===5||k===6))continue;
   for(let j=0;j<2;j++){
    const u=x+.88+1.82*j,v=15.83;
    const h=3.25+1.62*cos(k*6.84+j*9.73+side*2.83);
    for(let q=0;q<3;q++){
     const y=1.04+h*q*.193,d=1.03-q*.186;
     b.face([u-d,y,v],[u+.218,y+h*(.612+.129*q),v],[u+d,y,v],null,0x213d42,'leaves');
     b.face([u-.88*d,y,v-.07],[u-.073,y+h*(.672+.074*q),v-.07],[u+.19*d,y,v-.07],null,0x2f4849,'leaves')
    }
   }
  }
 }
 b.frame(...home);
 const X=8.33,Z=12.61;
 b.block(X,Z,5.94,4.88);
 if(b.collisionOnly)return;
 b.box(X,1.96,Z,5.33,3.92,4.27,ash,0,'stone');
 b.box(X,4.01,Z,5.79,.23,4.62,stone,0,'rock');
 for(const s of signs){
  b.box(X+s*2.53,2.31,Z-2.12,.54,4.72,.792,0x626970,0,'stone');
  b.box(X+s*2.53,4.72,Z-2.12,.65,.16,.94,stone,0,'rock');
  b.cyl(X+s*2.53,4.8,Z-2.12,.344,.03,.94,ash,5,'rock');
  b.box(X+s*1.42,5.83,Z,.628,3.65,3.12,ash,0,'stone');
  b.box(X+s*1.42,7.72,Z,.8,.153,3.29,stone,0,'rock');
 }
 b.box(X,7.44,Z,3.44,.48,3.15,ash,0,'stone');
 b.box(X,7.87,Z,3.56,.17,3.42,stone,0,'rock');
 b.cyl(X,5.43,Z-.711,.68,.31,1.06,0x746650,9,'metal');
 b.cyl(X,5.36,Z-.711,.843,.62,.149,0x917d61,9,'metal');
 b.cyl(X,6.46,Z-.711,.102,.117,.91,iron);
 b.cyl(X,5.069,Z-.711,.121,.127,.36,iron);
 const roof=[[X-1.98,7.93,Z-1.87],[X+1.98,7.93,Z-1.87],[X+1.98,7.93,Z+1.87],[X-1.98,7.93,Z+1.87]];
 for(let j=0;j<4;j++)b.face(roof[j],roof[(j+1)%4],[X,10.82,Z],null,j%2?0x2c323e:0x4b5264,'slate',0,1.75,1.5);
 b.cyl(X,10.7,Z,.09,.015,.95,iron,5);
 for(let j=-1;j<=1;j++){
  const x=X+j*1.48;
  b.box(x,1.25,Z-2.158,.87,2.48,.078,0x26242b);
  for(const s of signs){
   b.face([x+s*.44,2.47,Z-2.189],[x,3.234,Z-2.189],[x,2.468,Z-2.189],null,0x26242b);
   b.beam(x+s*.47,2.46,Z-2.234,x,3.28,Z-2.234,.058,stone,5);
   b.box(x+s*.478,1.19,Z-2.188,.119,2.63,.19,stone,0,'rock');
  }
  for(let i=0;i<3;i++)b.box(x+.214*(i-1),1.97,Z-2.219,.071,1.62,.02,0xb7894a,0,'',1);
  b.glow(x,2.08,Z-2.24,1.73,0xffb971,.219)
 }
}
function lamps(b){
 for(const [x,z,h] of candles){
  if(h>.8)b.block(x,z,.36,.36);
  if(b.collisionOnly)continue;
  if(h>.8){
   b.cyl(x,.018,z,.178,.114,.236,ash,7,'rock');
   b.cyl(x,.244,z,.068,.046,h-.39,iron,7,'metal');
   b.cyl(x,h-.174,z,.09,.188,.121,0x97835b,7,'metal');
   for(let i=0;i<4;i++){
    const a=i*PI/2+PI/4;
    b.beam(x+.161*sin(a),h-.07,z+.161*cos(a),x+.131*sin(a),h+.267,z+.131*cos(a),.014,iron,4)
   }
   b.cyl(x,h+.251,z,.195,.031,.185,iron,7,'metal');
   b.cyl(x,h+.438,z,.051,.022,.077,0xab9660,7);
   b.cyl(x,h-.057,z,.117,.093,.292,0xffb35e,6,'',1)
  }else b.cyl(x,.024,z,.071,.062,h-.017,0xf0c280,6);
  plane(b,x,.077,z,h>.8?1.54:.92,h>.8?1.67:1.04,0xff912d,'warm',2,h>.8?.32:.222)
 }
}
function path(b){
 plane(b,0,.015,0,16,16,0x84958c,'grass',0,1,8,8);
 plane(b,.21,.022,-7.29,1.495,7.71,0x8e918b,'soil',0,1,1,6);
 const r=random(92817);
 for(let i=0;i<32;i++){
  const x=.192+.043*i+.14*cos(i*.71)+i%3*.021-.47;
  const z=-14.65+i*.455;
  for(let j=0;j<3;j++){
   const a=x+.88*(j-1),w=.41-.08*r(),d=.21-.063*r();
   if(r()<.085)continue;
   const p=(s,g)=>[a+s*w+(r()-.5)*.09,.043,z+g*d+(r()-.5)*.07];
   b.quad(p(-1,-1),p(1,-1),p(1,1),p(-1,1),i%2?0x959790:patina,'rock',0,.51,.29)
  }
 }
 for(let j=0;j<260;j++){
  const x=(r()-.5)*29.64,z=(r()-.5)*29.42;
  if(Math.abs(x)<1.93&&z<1.91)continue;
  const w=.158+r()*.396,h=.12+r()*.329;
  for(const a of [1.81*j,1.81*j+1.48]){
   const p=(s,y)=>[x+s*w*cos(a),y,z+s*w*sin(a)];
   b.quad(p(-1,h),p(1,h),p(1,.006),p(-1,.006),0x579275,'meadowGrass')
  }
 }
}
export function cemetery(b,t){
 if(!b.collisionOnly)path(b);
 enclosure(b);reliquary(b);lamps(b);
 witnesses.forEach((p,i)=>witness(b,i,p));
 trees.forEach(([x,z,h],i)=>yew(b,x,z,h,i));
 const r=random(42015);
 let n=0;
 for(const i of signs){
  for(let j=0;j<8;j++){
   for(let k=0;k<4;k++){
    const x=i*(3.71+2.936*k+.32*(r()-.5)),z=-12.5+j*3.64+.63*(r()-.5);
    if(Math.abs(x)<5.1&&Math.abs(z)<3.55||x>5&&z>9.29||r()<.105)continue;
    if(trees.some(([a,c])=>hypot(x-a,z-c)<1.78)||candles.some(([a,c])=>hypot(x-a,z-c)<1.22))continue;
    grave(b,x,z,.726+.64*r(),++n);
   }
  }
 }
 grave(b,-.75,7.776,1.27,4);
 grave(b,2.13,8.348,.845,66)
}
function moon(b,s){
 // A disk in a tangent plane at constant angular size. Keep it behind the
 // silhouette of the belfry even when the visitor walks to the North wall.
 const cam=b.cam;if(!cam)return;
 const yy=.347,az=-.313,D=28.82;
 const point=(u,v)=>[
  cam.x-b.ox+sin(az)*(D*cos(yy)-v*sin(yy))+u*cos(az),
  cam.y-b.oy+D*sin(yy)+v*cos(yy),
  cam.z-b.oz+cos(az)*(D*cos(yy)-v*sin(yy))-u*sin(az)
 ];
 const p=(i,r=1.48)=>point(cos(i*TAU/28)*r,sin(i*TAU/28)*r);
 for(let i=0;i<28;i+=2){
  b.quad(p(i),p(i+1),p(i+2),point(0,0),0xcddfea,'',3);
 }
 b.face(point(-5,5),point(5,5),point(5,-5),point(-5,-5),0xb0e0fa,'halo',2,1,1,.433);
 // A few wisps moving over the moon. The aperture stays defined at low
 // resolution without changing the scene's global weather or clock.
 const cloud=(x,h,w,r,k)=>{
  const p=(u,v)=>[cam.x-b.ox+(D-1)*sin(az)*cos(yy)+x+w*u,
   cam.y-b.oy+(D-1)*sin(yy)+h+r*v,cam.z-b.oz+(D-1)*cos(az)*cos(yy)];
  b.face(p(-1,1),p(1,1),p(1,-1),p(-1,-1),0xffffff,'warm',4,1,1,k);
 };
 cloud(-1.36+sin(.089*s)*1.29,-.48,5.98,.786,.155);
 cloud(1.87+sin(.082*s)*1.44,-.86,3.34,.526,.126);
}
export function vigil(b,t){
 const s=t.sec||0;
 moon(b,s);
 // A fixed number of sparks drift towards the gap in the memorial.
 const pulse=.92+.076*sin(2.17*s);
 b.glow(cx,.983,cz,1.96,0x4bf8b2,.638*pulse);
 for(let j=0;j<15;j++){
  const u=(j*.618+s*.286)%1,phase=u*5.15+j*2.42+s*.677;
  const r=.19+.16*cos(j*3.21);
  const x=cx+.132*sin(u*6+s*.73)+r*cos(phase),z=cz+1.197*u+r*sin(phase);
  const k=sin(PI*u);
  b.glow(x,.91+u*2.83,z,.117+k*.092,j%3?0x9effc6:0x6dc7dd,.76*k)
 }
 for(let j=0;j<9;j++){
  const u=(s*.27+j*.473)%1;
  b.glow(cx+sin(u*7+s*1.16+j*1.119)*.176,.89+1.71*u,cz+.837*u,.51+.45*u,0x62ecac,.256*(1-u))
 }
 for(let j=0;j<candles.length;j++){
  const [x,z,h]=candles[j],y=h+.083,r=.93+.04*cos(j+s*4.22)+.051*sin(j*1.7+s*6.32);
  b.glow(x,y,z,(h>.8?1.33:.656)*r,0xff9944,.64*r);
  if(h<.8)b.cyl(x,h,z,.047,.004,.174*r,0xffcf65,4,'',1)
 }
 // Faint banks of ground mist broken up by solid stones and tree trunks.
 for(let j=0;j<14;j++){
  const a=.717+TAU*j/14,x=2*sin(.229*s+j)+8*sin(a),z=8*cos(a);
  const w=4.2+.73*cos(j),y=.38+.113*sin(.82*s+2.7*j),v=.44+.09*cos(j);
  const p=(q,d)=>[x+q*w*cos(a),y+v*d,z-q*w*sin(a)];
  b.face(p(-1,1),p(1,1),p(1,-1),p(-1,-1),0x8ab6ba,'warm',2,1,1,.135)
 }
}
