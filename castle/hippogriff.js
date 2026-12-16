// One articulated mesh per coat and viewing tier, all dimensions in metres.
// Local -Z faces the visitor. The skin stays in object space until submission.
// No material IDs, world transforms or camera data are retained between scenes.
import {Mesh} from './mesh.js?v=e99055d1f7e2';
import {skinLoft} from './creatures.js?v=e99055d1f7e2';
const {sin,cos,min,max,abs,hypot,PI}=Math,TAU=PI*2,sides=[-1,1],cache=new Map(),stance=new Map();
const white={coat:0xa9b6c4,flank:0x8f9cab,mask:0xe6e5dc,down:0xcad1d7,shadow:0x768697,wing:0x536476,tip:0x36465c,hair:0x556273};
const bronze={coat:0x87634b,flank:0x754b36,mask:0xdab582,down:0xb58152,shadow:0x815c45,wing:0x583c35,tip:0x352934,hair:0x3d3034};
function sculpt(brown,tier){
 const far=tier===0,near=tier===2,mid=!far&&!near;
 const {coat,flank,mask,down,shadow,wing,tip,hair}=brown?bronze:white;
 const b=new Mesh(()=>1),pieces=[];
 // A single UV slot marks the soft footprint. Resolve it from the current palette.
 const flush=(kind)=>{
   const v=new Float32Array(b.raw);b.raw.length=0;pieces.push([kind,v]);
 };
 const loft=(rows,col,n=10,axial=false)=>{
   if(mid&&rows.length>6)rows=rows.filter((_,i)=>i===0||i===rows.length-1||i%3!==1);
   skinLoft(b,v=>v,far,rows,col,mid?Math.max(5,Math.round(n*.69)):n,axial);
 };
 const face=(a,c,d,e,col,k=1)=>b.face(a,c,d,e,col,'',0,1,1,k);
 // Each feather has an arched rachis, a broader inner vane and a tapered tip.
 function plume(A,B,w,v,dx,dy,dz,col,k=1){
   const [x,y,z]=A;
   const start=[x-dx*.53,y-dy*.53,z-dz*.53],end=[x+dx*.53,y+dy*.53,z+dz*.53];
   const u=x+(B[0]-x)*.57,h=y+(B[1]-y)*.57,d=z+(B[2]-z)*.57;
   const back=[u-dx,h-dy,d-dz],front=[u+dx,h+dy,d+dz];
   if(far){face(A,back,B,front,col,k);return}
   const ridge=[u+w,h+v,d];
   face(start,back,ridge,A,col,k*.87);face(A,ridge,front,end,col,k*1.06);
   face(back,B,ridge,null,col,k*.81);face(ridge,B,front,null,col,k);
 }
 const patch=(x,z,w,d,k)=>b.face([x-w,.052,z-d],[x+w,.052,z-d],[x+w,.052,z+d],[x-w,.052,z+d],0xffffff,'foot',4,1,1,k);
 patch(0,0,.98,1.78,.5);
 loft([[0,1.43,-1.14,.026,.071,.77],[0,1.46,-1.09,.223,.262],[0,1.47,-.98,.339,.405],
  [0,1.47,-.82,.424,.51],[0,1.48,-.601,.463,.523],[0,1.442,-.37,.453,.501],
  [0,1.428,-.087,.438,.427],[0,1.44,.212,.398,.367],[0,1.48,.427,.36,.36],
  [0,1.49,.695,.424,.412],[0,1.48,.899,.439,.429],[0,1.48,1.061,.346,.35],
  [0,1.51,1.18,.208,.2],[0,1.51,1.22,.01,.017]],coat,14,true);
 for(const s of sides){
   // Hindquarters, stifle, rear-pointing hock, cannon, fetlock, pastern and hoof.
   const X=.241*s,Z=.84+s*.12;
   if(!far)patch(X,Z,.212,.27,.68);
   loft([[X,.026,Z-.04,.126,.168,.61],[X,.052,Z-.04,.127,.167],[X,.155,Z,.105,.133],[X,.193,Z+.021,.076,.092]],0x39353c,8);
   const rear=[[X,.152,Z,.089,.104,.51],[X,.255,Z+.057,.068,.08,.58],[X,.335,Z+.083,.082,.097,.64],
    [X,.463,Z+.098,.056,.063,.68],[X,.613,Z+.113,.068,.084,.71],[X,.758,Z+.174,.093,.111,.81],
    [X,.857,Z+.131,.115,.139],[X,.977,Z+.027,.151,.178],[X,1.138,.762+s*.077,.195,.259],
    [X*.96,1.277,.75,.213,.344],[X*.98,1.442,.809,.221,.341],[X*.81,1.655,.837,.193,.285],[X*.68,1.788,.808,.113,.195]];
   loft(far?rear.filter((_,i)=>[0,2,5,8,12].includes(i)):rear,flank,9);
   // Forelimbs carry the bird's breast. Feathered cuffs end at the scaly tarsus.
   const U=.273*s,V=-.829-s*.087;
   if(!far)patch(U,V-.07,.273,.342,.67);
   loft([[U,.077,V,.087,.087,.72],[U,.15,V+.022,.083,.093],[U,.265,V+.045,.067,.078],
    [U,.461,V+.081,.063,.075],[U,.586,V+.091,.082,.096],[U,.724,V+.073,.088,.094]],0xb77a3d,8);
   loft([[U,.563,V+.077,.075,.109,.69],[U,.632,V+.079,.116,.132],[U,.74,V+.098,.114,.135],
    [U,.89,V+.17,.134,.176],[U,1.102,-.68,.167,.221],[U,1.284,-.693,.192,.267],[U*.91,1.52,-.689,.186,.288],
    [U*.86,1.702,-.71,.105,.172]],down,9);
   if(!far)for(let j=-2;j<=2;j++){
     const f=j*.79;
     plume([U+.142*sin(f),.902,V+.143-.154*cos(f)],[U+.111*sin(f),.506+.04*cos(j*4),V+.066-.14*cos(f)],.008,0,.057*cos(f),0,.057*sin(f),j%2?down:mask);
   }
   if(near)for(let j=0;j<6;j++){
     const h=.205+j*.057,q=V+j*.007;
     face([U-.055,h,q-.036],[U+.055,h,q-.036],[U+.064,h+.013,q-.035],[U-.064,h+.013,q-.035],0xd39a53);
   }
   for(let j=-1;j<=(far?1:2);j++){
     const rear=j===2,d=rear?1:-1,u=rear?0:j*.131;
     const a=[U+.33*u,.118,V],q=[U+u,.091,V+d*(rear?.142:.211-.039*abs(j))];
     if(far){face([U-.066,.11,V],[U+.066,.11,V],[q[0],.035,q[2]-.068],null,0xc98a42);continue}
     b.beam(...a,...q,.046,0xc78d45,near?5:4);
     const p=[q[0]+.14*u,.088,q[2]+d*.047],n=[q[0]+.236*u,.028,q[2]+d*.101];
     for(const t of sides)face([q[0]+t*.044,.053,q[2]],[q[0],.141,q[2]-.036*d],p,n,0x29232b,t<0?.82:1.13);
   }
 }
 // The wing is folded at wrist and elbow. The longest primaries pass behind
 // the croup. Secondary feathers and two rows of coverts overlap them.
 for(const s of sides){
   loft([[s*.317,1.552,-.868,.04,.054],[s*.365,1.577,-.743,.121,.213],
    [s*.43,1.602,-.542,.167,.327],[s*.479,1.626,-.246,.162,.351],
    [s*.495,1.591,.12,.138,.329],[s*.483,1.539,.472,.113,.278],
    [s*.461,1.469,.791,.094,.174],[s*.429,1.379,1.16,.038,.042]],shadow,10,true);
   for(let j=0;j<(far?5:9);j++){
     const t=j/(far?4:8),a=(.454+.072*t)*s;
     plume([a,1.853-t*.383,-.28+.47*t],[s*(.395+.27*sin(t*2.15)),1.331-.322*t,1.753-.818*t],.061*s,.036,.015*s,.103,.017,t<.5?tip:wing,.956+.082*(j%2));
   }
   for(let j=0;j<(far?5:10);j++){
     const t=j/(far?4:9);
     plume([s*(.49+.076*t),1.891-.391*t,-.469-.159*t],[s*(.58+.139*sin(t*3)),1.527-.514*t,1.19-1.18*t],
      .102*s,.014,.009*s,.079,.089,j%3?wing:shadow,1.12-.22*t);
   }
   if(!far)for(let j=0;j<10;j++){
     const t=j/9;
     plume([s*(.433+.083*t),1.84-.284*t,-.718],[s*(.662-.073*t),1.786-.49*t,.498-1.078*t],.146*s,.03,.011*s,.093,.069,j%3?coat:down,1.044-.157*t)
   }
   if(near)for(let j=0;j<8;j++){
     const t=j/7;
     plume([s*.329,1.809-.239*t,-.85],[s*(.569-.107*t),1.875-.61*t,-.268-.539*t],.102*s,.024,.067*s,.081,.054,j%2?down:mask)
   }
 }
 flush(0);
 // The long hair follows the dock in successively lagged channels.
 for(let j=0;j<(far?4:near?13:8);j++){
   const d=cos(j*2.4),a=sin(j*2.4);
   let prev;
   const path=[[1.714,1.073,.074],[1.633,1.322,.122],[1.43,1.465,.134],[1.051,1.504,.129],[.758,1.562,.159],[.461,1.643,.13],[.256+.085*(j%4),1.886+.099*d,.015]];
   for(let i=0;i<path.length;i+=(far?2:1)){
     const [y,z,r]=path[i],x=d*r+sin(i*.56)*.058,w=r*(far?1.4:.536);
     const row=sides.map(s=>[x-s*w*a,y,z+r*a+s*w*d]);
     if(prev)face(prev[0],prev[1],row[1],row[0],hair,.84+.121*(j%4));
     prev=row;
   }
 }
 flush(2);
 // Flexible neck follows the turn and dip of the poll. The rear nape
 // feathers overlap the shoulder during a bow, but never drag the feet.
 loft([[0,1.227,-.768,.259,.261,.79],[0,1.406,-.789,.344,.411,.91],
  [0,1.622,-.792,.388,.436],[0,1.796,-.796,.356,.447],[0,1.949,-.83,.313,.377],
  [0,2.113,-.915,.28,.325],[0,2.281,-1.033,.239,.257],[0,2.434,-1.13,.221,.232],[0,2.536,-1.142,.176,.199]],down,14);
 for(let i=0;i<(far?7:near?20:13);i++){
   const a=i*TAU/(far?7:near?20:13),u=sin(a),v=cos(a),w=far?.156:.084;
   plume([.227*u,2.281,-1.024+.278*v],[.393*u,1.61+.239*v+.083*sin(i*3.4),-.78+.487*v],.057*u,.014,w*v,0,-w*u,i%3?down:mask,1.005+.105*v);
   if(!far)plume([.226*u,2.44,-1.1+.231*v],[.358*u,1.866+.15*v+.089*cos(3*i),-.867+.451*v],.049*u,.017,w*v,0,-w*u,mask,.968+.11*(i%2));
 }
 flush(3);
 // The following parts are rigid, centred on the skull at the origin.
 loft([[0,-.232,.033,.094,.11,.68],[0,-.176,.017,.205,.202,.83],
   [0,-.105,-.003,.261,.263],[0,-.017,-.024,.272,.301],
   [0,.079,-.014,.271,.296],[0,.176,.011,.233,.254],
   [0,.234,.032,.178,.178],[0,.268,.049,.079,.094],[0,.273,.06,.009,.007]],mask,14);
 for(const s of sides){
   // Sloped supraorbital ridge and upswept feather tufts.
   for(let j=0;j<(far?2:5);j++){
     const t=j*.035;
     plume([s*(.097+t),.159-t*.231,-.19+t],[s*(.153+t),.353-t*.96,.304+t],s*.024,.052,.056*s,.012,.012,j%3?down:mask);
     if(!far)plume([s*(.16+t*.55),.029,-.145+t],[s*(.314-t*.34),-.12-t*.64,.211+t],s*.037,0,.007,.04,.012,j%3?down:shadow);
   }
   const line=[[.055,.039,-.326],[.145,.082,-.284],[.235,.122,-.216],[.302,.122,-.034]];
   for(let i=1;i<line.length;i++){
     const edge=(k,j)=>[s*(line[k][0]+.01*j),line[k][1]+.073*j,line[k][2]+.062*j];
     face(edge(i-1,0),edge(i,0),edge(i,1),edge(i-1,1),i===1?shadow:down);
   }
 }
 // A curved upper mandible hooks past the separately shaded lower bill.
 const bill=[[-.224,.124,.075,-.161],[-.326,.118,.064,-.142],[-.406,.094,.044,-.124],[-.467,.071,.006,-.115],[-.498,.05,-.042,-.112],[-.512,.036,-.094,-.143],[-.501,.013,-.171,-.18],[-.478,.004,-.186,-.188]];
 for(const s of sides){
   for(let i=1;i<bill.length;i++){
     const point=(j,a)=>{const [z,w,h,l]=bill[j];return [s*w*[0,.745,1,.69][a],h+(l-h)*[0,.188,.738,1][a],z]};
     for(let j=0;j<3;j++)face(point(i-1,j),point(i,j),point(i,j+1),point(i-1,j+1),[0x8f989e,0x596471,0x30343b][j]);
     face(point(i-1,3),point(i,3),[0,bill[i][3],bill[i][0]],[0,bill[i-1][3],bill[i-1][0]],0x282837);
   }
   face([s*.111,-.115,-.217],[s*.053,-.109,-.461],[0,-.173,-.381],[0,-.193,-.186],0x474b57);
   face([0,-.173,-.381],[s*.053,-.109,-.461],[0,-.126,-.478],null,0x393d48);
   if(!far){
     face([s*.107,.027,-.31],[s*.118,.012,-.343],[s*.104,.009,-.38],[s*.097,.028,-.356],0x252539);
     // Epithelium of the cere follows the root of the steel-coloured bill.
     face([s*.055,.074,-.252],[s*.131,.003,-.275],[s*.121,-.089,-.312],[s*.146,-.036,-.231],0x94724c);
     face([s*.022,.068,-.318],[s*.081,.043,-.301],[s*.086,.022,-.356],[s*.014,.055,-.372],0xaab2ba);
   }
 }
 flush(4);
 // A recessed gold orbit with a dark limbus, pupil and a single catchlight.
 for(const s of sides){
   const n=far?4:near?12:8;
   const pt=(a,r,d)=>[s*(.187+.568*r*cos(a)+.75*d),.029+.673*r*sin(a)+.175*r*cos(a),-.235+.652*r*cos(a)-.66*d];
   for(let i=0;i<n;i++){
     const a=i*TAU/n,v=(i+1)*TAU/n;
     face(pt(a,.084,.008),pt(v,.084,.008),pt(v,.06,.022),pt(a,.06,.022),0x463c38);
     face(pt(a,.06,.022),pt(v,.06,.022),pt(v,.034,.031),pt(a,.034,.031),0xd99834,1.09-.371*sin(a));
     face(pt(a,.034,.031),pt(v,.034,.031),pt(0,0,.035),null,0x191b23);
   }
   if(!far)face(pt(1.644,.028,.037),pt(2.25,.03,.037),pt(2.58,.012,.037),pt(.863,.012,.037),0xfff8d4);
 }
 flush(5);return pieces
}

export function hippogriff(b,x,z,col,bow,time){
 const [X,Y,Z]=b.global(x,0,z),cam=b.cam;
 // Conservative frustum margin includes the entire bow, a moving camera
 // and the pose cache's maximum angular drift between refreshes.
 if(cam?.aspect>0&&abs(cam.pitch)<.59){
   const x=X-cam.x,z=Z-cam.z,a=cos(cam.yaw),d=sin(cam.yaw),depth=x*d+z*a;
   if(depth< -3.1||abs(x*a-z*d)>max(0,depth+4)*Math.tan(cam.fov*.5+.146)*cam.aspect+3.6)return;
 }
 const distance=cam?hypot(cam.x-X,cam.z-Z)*min(1,(cam.fov||1.12)/1.12):0;
 const tier=distance<9?2:distance<17?1:0,brown=col!==0xbfc7c8,key=tier+(brown?3:0);
 if(!cache.has(key))cache.set(key,sculpt(brown,tier));
 const phase=(time||0)*(x<0?1.15:1.36)+x,breath=.022*sin(phase);
 const yaw=b.a+(x>0?.938:x< -5?-.804:-.679);
 const c=cos(yaw),s=sin(yaw),tail=.145*sin(.893*phase);
 const turn=(x>0?-.504:.434)+.076*sin(phase*.676),ct=cos(turn),st=sin(turn);
 const dip=bow*1.122+.018*cos(.83*phase),cd=cos(dip),sd=sin(dip);
 const blink=1-.89*max(0,1-19*abs((phase+70)%6.1-3));
 const hp=dip*.674-.035,cp=cos(hp),sp=sin(hp);
 // Hold the shoulder joint at the withers. The head follows the arc of
 // the neck but independently tilts, so the bill remains above the chest.
 const hy=1.566+.914*cd-.396*sd+breath,hz=-.748-.396*cd-.914*sd;
 const foot=b.tex('foot'),out=b.raw;
 // Submit planted legs, torso and folded wing as one static pose-specific
 // insert. Reuse it exactly like the place settings in the banquet renderer.
 // At most three positions times three tiers. Rebind IDs for a new palette.
 for(const [kind,v] of cache.get(key)){
   if(kind===0&&cam?.staticBatches){
     const slot=tier+(x>0?0:brown?3:6);
     let p=stance.get(slot);
     if(!p||p.X!==X||p.Y!==Y||p.Z!==Z||p.yaw!==yaw||p.foot!==foot){
       const body=v.slice();
       for(let i=0;i<v.length;i+=10){
         body[i]=X+c*v[i]+s*v[i+2];body[i+1]+=Y;body[i+2]=Z+c*v[i+2]-s*v[i];
         if(v[i+8])body[i+8]=foot;
       }
       p={X,Y,Z,yaw,foot,body};stance.set(slot,p);
     }
     cam.staticBatches.push(p.body);continue;
   }
   for(let i=0;i<v.length;i+=10){
     let u=v[i],h=v[i+1],w=v[i+2];
     if(kind===2){
       const q=max(0,1.711-h);u+=q*(tail+q*.046);w+=tail*q*q*.197;
     }else if(kind===3){
       const k=min(1,max(0,(h-1.478)/.794)),l=h-1.566,d=w+.748;
       h+=k*(l*(cd-1)+d*sd+breath);w+=k*(d*(cd-1)-l*sd);
     }else if(kind>=4){
       if(kind===5)h=.029+(h-.029)*blink;
       const q=cp*w-sp*h;
       h=hy+cp*h+sp*w;w=hz+ct*q-st*u;u=ct*u+st*q;
     }
     out.push(X+c*u+s*w,Y+h,Z+c*w-s*u,v[i+3],v[i+4],v[i+5],v[i+6],v[i+7],v[i+8]?foot:0,v[i+9]);
   }
 }
}
