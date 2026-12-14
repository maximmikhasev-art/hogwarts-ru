// «Кубок огня», гл. 26. In the centre of the underwater square the
// merman is carved from one rock. The pose and pattern of the scales
// are interpretive. Mineral staining picks out the hair and recesses.
const {sin,cos,PI,hypot}=Math, tau=2*PI;
const side=[-1,1],stone=0xb1b8aa,shade=0x788f84,light=0xced2be,
      shadow=0x304d48,hair=0x466e5d,crest=0x6f9481,tail=0x90a79f;
export function monument(b,x,z){
 b.cyl(x,0,z,1.87,1.68,.72,0x708e80,9,'stone');
 b.block(x,z,2.89,2.89);
 // The facade faces the path from the lake. Local depth increases
 // towards the visitor. Keep the caller's mesh frame unchanged.
 const ang=.348,c=cos(ang),s=sin(ang);
 const p=([u,v,w])=>[x+c*u+s*w,v,z+s*u-c*w];
 const face=(A,B,C,D,col,k=1,rock=false)=>b.face(p(A),p(B),p(C),D?p(D):null,col,rock?'rock':'',0,.38,.56,k);
 const pebble=(u,v,w,r,h,d,col,n=6)=>b.ball(...p([u,v,w]),r,h,d,col,n);
 const line=(a,d,r,col,n=5)=>b.beam(...p(a),...p(d),r,col,n);
 const ring=(n,f)=>Array.from({length:n},(_,i)=>f(tau*i/n,i));
 function skin(a,d,col,texture=false){
  const n=a.length;
  for(let j=0;j<n;j++){
   const i=(j+1)%n,t=tau*(j+.5)/n;
   face(a[j],a[i],d[i],d[j],col,.83+.18*cos(t)+.13*sin(t)+.036*sin(j*7),texture)
  }
 }
 // Rake the chisel marks along a changing axis. A continuous normal
 // in the frontal plane keeps the fin rays and tail ridges aligned.
 function sweep(nodes,col,n=8,rock=false){
  let last;
  for(let i=0;i<nodes.length;i++){
   const [u,v,w,r,d=r]=nodes[i],a=nodes[Math.max(0,i-1)],e=nodes[Math.min(nodes.length-1,i+1)];
   const dx=e[0]-a[0],dy=e[1]-a[1],l=hypot(dx,dy)||1;
   const now=ring(n,t=>[u+dy/l*r*sin(t),v-dx/l*r*sin(t),w+d*cos(t)]);
   if(last)skin(last,now,col,rock);
   last=now
  }
 }
 function body(rows,col,n=16){
  let last;
  for(let [v,w,r,d,u=0,k=col] of rows){
   const now=ring(n,t=>[u+sin(t)*r,v,w+d*cos(t)]);
   if(last)skin(last,now,k,true);
   last=now
  }
 }
 b.cyl(x,.69,z,1.685,1.62,.095,shade,9,'rock');
 // The fish tail coils against the plinth and sweeps up on the left.
 const coil=[[-1.15,1.62,-.09,.132,.12],[-1.26,1.25,-.04,.177,.164],
  [-1.04,1.012,.032,.233,.226],[-.54,.996,.17,.275,.283],
  [.035,1.11,.217,.333,.359],[.508,1.33,.134,.414,.419],
  [.655,1.653,.069,.482,.5],[.543,2.022,.012,.534,.541],
  [.246,2.426,0,.628,.573],[.043,2.768,0,.702,.579],[0,3.062,0,.634,.515]];
 sweep(coil,tail,18,true);
 // Each line of scales follows the tilt of a cross section.
 for(let i=1;i<coil.length-1;i++){
  const [u,v,w,r,d]=coil[i],a=coil[i-1],e=coil[i+1],dx=e[0]-a[0],dy=e[1]-a[1],l=hypot(dx,dy);
  const mark=(t,y,h)=>[u+(dy*sin(t)*r+dx*y)/l,v+(-dx*sin(t)*r+dy*y)/l,w+(d+h)*cos(t)];
  const count=i>5?16:12;
  for(let j=0;j<count;j++){
   const t=tau*(j+.5*(i%2))/count,g=PI/count;
   for(const k of side){
    face(mark(t+k*g,.046,.022),mark(t,-.1,.028),mark(t,-.14,.036),mark(t+k*g,.012,.018),k>0?crest:light)
   }
  }
 }
 function fin(origin,tip,control,width,col){
  const P=(t,j)=>{
   const q=1-t;
   return origin.map((v,i)=>q*q*v+2*t*q*control[i]+t*t*tip[i]+(i===2?.076*sin(PI*t)*cos(j*PI):width[i]*j/4*sin(PI*t)))
  };
  for(let j=-4;j<4;j++)for(let i=0;i<6;i++){
   const q=i/6,e=q+1/6;
   face(P(q,j),P(q,j+1),P(e,j+1),P(e,j),col,j%2?.86:1.17,true)
  }
  for(const j of [-4,-2,0,2,4])for(let i=0;i<6;i++)line(P(i/6,j),P((i+1)/6,j),.017,light,4)
 }
 fin([-1.17,1.5,-.08],[-2.12,2.25,-.03],[-1.48,2.25,.02],[.15,-.236],tail);
 fin([-1.17,1.51,-.079],[-.804,2.606,-.117],[-.66,1.962,.146],[.214,-.031],tail);
 fin([.612,2.18,-.094],[1.68,2.53,-.146],[1.487,1.723,.083],[.15,.221],crest);
 // Interlocking planes at the waist, upper body and neck.
 body([[2.787,0,.663,.532],[3.066,.014,.639,.507],[3.35,.013,.572,.454],
       [3.683,0,.656,.484],[3.978,.006,.832,.541],[4.261,-.012,.90,.48],
       [4.44,-.004,.769,.378],[4.564,.0,.404,.307],[4.929,.056,.305,.28]],stone);
 for(const k of side){
  sweep([[k*.096,3.93,.534,.025],[k*.396,4.075,.462,.193,.114],[k*.708,4.166,.277,.14,.126],[k*.769,4.227,.18,.025]],stone,9,true);
  for(let j=0;j<3;j++){
   const t=3.23+j*.206;
   sweep([[k*.047,t,.472,.014],[k*.187,t+.049,.437,.093,.072],[k*.348,t+.089,.383,.009]],stone,7)
  }
  for(let i=0;i<5;i++){
   const a=.36+i*.208;
   pebble(k*.704*sin(a),2.998-.151*cos(a),.55*cos(a),.118,.197,.057,crest,6)
  }
 }
 // Necklace of smooth pebbles and a single pale shell.
 for(let j=-9;j<=9;j++){
  const t=j*1.35/9;
  pebble(.617*sin(t),4.538-.439*cos(t),.59*cos(t),.064,.081,.061,j%3===1?light:shade,6);
 }
 for(let j=-4;j<=4;j++){
  const t=j*.219;
  sweep([[0,4.036,.63,.012],[.08*sin(t),3.945,.665,.024],[.174*sin(t),4.026-.182*cos(t),.628,.026]],light,5)
 }
 // A raised hand and a lower palm. The webs share the first joints of the fingers.
 for(let k of side){
  const high=k>0;
  const X=high?1.501:-1.56,Y=high?4.954:3.652;
  const elbow=[k*1.272,high?3.713:3.427,.004];
  sweep([[k*.552,4.342,-.044,.107],[k*.86,4.244,.014,.309],[k*1.04,4.027,.017,.283],
   [k*1.13,3.837,.073,.232],[...elbow,.183]],stone,12,true);
  pebble(...elbow,.183,.189,.18,stone,8);
  sweep([[...elbow,.171],[k*1.461,high?4.102:3.52,.16,.211],[X, Y-.15,.312,.147],[X,Y,.394,.12]],stone,11,true);
  const hand=(u,v,w=.0)=>[X+k*u-(high?0:v*.79),Y+v*(high?1:.55)-(high?0:u*.64),.389+w];
  sweep([[...hand(0,-.095),.108,.094],[...hand(.006,.103,.026),.162,.086],[...hand(0,.226,.047),.14,.069],[...hand(0,.245,.049),.01]],stone);
  for(let i=0;i<4;i++){
   const f=(i-1.5)*.081,len=[.429,.49,.466,.393][i];
   sweep([[...hand(f,.183,.044),.042],[...hand(f*1.21,.335,.055),.039],[...hand(f*1.56,len,.099),.028],[...hand(f*1.55,len+.025,.119),.002]],stone,6);
   if(i<3)face(hand(f,.197,.036),hand(f+.081,.197,.036),hand((f+.081)*1.2,.313,.049),hand(f*1.2,.298,.05),shade);
  }
  sweep([[...hand(-.087,.043),.059],[...hand(-.189,.115,.097),.052],[...hand(-.244,.209,.143),.036],[...hand(-.26,.224,.154),.002]],stone);
 }
 // Broad jaw, recessed eyes, nose and swept-back ear fins.
 body([[4.614,.226,.123,.13],[4.736,.166,.289,.299],[4.942,.106,.395,.397],
       [5.112,.074,.448,.415],[5.274,.055,.429,.412],[5.479,.017,.446,.429],
       [5.674,-.033,.347,.327],[5.795,-.06,.083,.094]],stone,20);
 for(const k of side){
  const q=(u,v,w)=>[k*u,v,w];
  face(q(.056,5.159,.497),q(.153,5.241,.489),q(.339,5.246,.386),q(.194,5.127,.467),shadow);
  pebble(k*.182,5.189,.461,.089,.051,.052,0xbab789,7);
  pebble(k*.183,5.179,.503,.021,.042,.017,shadow);
  sweep([[...q(.018,5.254,.478),.029],[...q(.136,5.29,.484),.066],[...q(.31,5.317,.395),.049],[...q(.43,5.353,.214),.006]],stone,8);
  sweep([[...q(.071,5.128,.478),.013],[...q(.18,5.104,.458),.038],[...q(.351,5.158,.347),.029],[...q(.437,5.189,.164),.004]],stone);
  face(q(0,5.272,.495),q(.04,5.223,.484),q(.115,4.999,.514),q(0,5.015,.647),stone,k>0?.86:1);
  face(q(0,5.015,.647),q(.115,4.999,.514),q(.061,4.958,.525),q(0,4.973,.559),shade);
  sweep([[...q(0,4.882,.528),.021],[...q(.06,4.892,.52),.025],[...q(.177,4.869,.463),.012]],shade,6);
  sweep([[...q(0,4.843,.521),.028],[...q(.079,4.846,.508),.026],[...q(.153,4.855,.456),.011]],light,6);
  for(let j=0;j<4;j++){
   const A=q(.384,5.161-j*.076,.142),B=q(.745-j*.065,5.461-j*.183,-.028),C=q(.68-j*.065,5.278-j*.183,-.028);
   face(A,B,C,q(.392,5.085-j*.076,.117),crest);
   line(A,B,.026,light)
  }
 }
 // Deep, long grooves in the mass of lifted hair behind the shoulders.
 pebble(0,5.512,-.164,.509,.353,.512,hair,11);
 for(let j=0;j<20;j++){
  const a=tau*j/20,k=sin(a),m=cos(a),v=k<0?-1:1,front=m>.68;
  const end=front?5.563:3.231+.279*cos(j*2.51);
  const path=[[0,5.706,-.117,.119],[.307*k,5.826,.283*m-.061,.164],
  [.482*k,5.581+.04*sin(j*4),.494*m-.049,.135]];
  if(front)path.push([k*.591+ .064,5.377+.111*cos(j*3.4),.472*m+.051,.007]);
  else path.push([k*.583,5.16,m*.529-.181,.155],[k*.649-.123,4.697,m*.581-.356,.164],
    [k*.869-.136,4.05,m*.467-.653,.153],[k*.847+.146,end+.209,m*.516-.614,.104],[k*.728+.238,end,m*.462-.601,.003]);
  sweep(path,j%3===0?crest:hair,7,true);
  if(!front)sweep(path.map(([u,y,w,r])=>[u+r*v*.36,y,w+.878*r,.141*r]),crest,5)
 }
}
