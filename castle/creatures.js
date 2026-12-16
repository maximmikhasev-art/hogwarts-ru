// Forest encounters. Local -Z is forward, Y up, all dimensions in metres.
// The coat, limbs and faces are cached with the clearing. Only tail, ears,
// forelock and small secondary movements need geometry in the frame loop.
const {sin,cos,PI,hypot,min,max,pow}=Math, TAU=2*PI;
const sides=[-1,1],dark=0x241d24,gold=0xc6924f;
const herds={
 unicorn:[
   {x:2.57,z:5.25,yaw:1,scale:1,coat:0xe5e8ec,hair:0xe4dccb,muzzle:0xabafb8,foot:0xb79b68,phase:2},
   {x:-2.57,z:5.9,yaw:-1.15,scale:.78,coat:0xb8c9d5,hair:0xc7d1e3,muzzle:0x848993,foot:0x898995,phase:5}
 ],
 centaurs:[
   {x:2.57,z:5.25,yaw:.98,scale:1,coat:0x995029,hair:0x72361f,skin:0xca8862,cloth:0x604434,foot:0x49382f,phase:3},
   {x:-2.57,z:5.9,yaw:-1.12,scale:1.04,coat:0x49414a,hair:0x30262a,skin:0xb37455,cloth:0x3a373c,foot:0x272631,phase:6}
 ]
};
const tint=(c,k)=>min(255,Math.round((c>>16)*k))*65536+min(255,Math.round((c>>8&255)*k))*256+min(255,Math.round((c&255)*k));
const blend=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);

 // Sweep elliptic sections with per-vertex shading from the normal of the
 // loft. This keeps the withers, fetlocks and jaw smooth at grazing angles.
 // Sections [x,y,z,radiusX,radiusDepth,optional tone]. For horizontal
 // sections 'axial', depth is the distance to the top of the back.
export function skinLoft(b,P,distant,sections,color,n=10,axial=false){
   // At the far edge of the woods the figures are only a few dozen pixels
   // high. Reuse the same sections, world transform, pose and smooth shading.
   if(distant){
     n=n>=16?8:n>=11?6:4;
     if(n>=6&&sections.length>=6)sections=sections.filter((_,i)=>i%2===0||i===sections.length-1);
   }
   const rings=sections.map(([x,y,z,rx,rd,k=1])=>Array.from({length:n},(_,i)=>{
     const a=i*TAU/n,h=cos(a)*rd;
     return P([x+sin(a)*max(.0003,rx),y+(axial?h:0),z+(axial?0:h)]);
   }));
   const light=rings.map((row,j)=>row.map(([X,Y,Z],i)=>{
     const a=row[(i+n-1)%n],d=row[(i+1)%n],g=rings[max(0,j-1)][i],h=rings[min(rings.length-1,j+1)][i];
     const u=d[0]-a[0],v=d[1]-a[1],w=d[2]-a[2],r=h[0]-g[0],l=h[1]-g[1],m=h[2]-g[2];
     let nx=v*m-w*l,ny=w*r-u*m,nz=u*l-v*r;
     const center=P(sections[j]),length=hypot(nx,ny,nz)||1;
     const flip=nx*(X-center[0])+ny*(Y-center[1])+nz*(Z-center[2])<0?-1:1;
     const value=(-.44*nx+.79*ny-.42*nz)*flip/length;
     return (.835+.2*value+.09*max(0,ny*flip/length)+.105*pow(max(0,value),14))*(sections[j][5]??1);
   }));
   for(let j=1;j<rings.length;j++)for(let i=0;i<n;i++){
     const k=(i+1)%n,at=b.raw.length,top=rings[j],base=rings[j-1];
     b.face(base[i],base[k],top[k],top[i],color);
     if(b.raw.length===at)continue; // A collision-only survey emits no vertices.
     const l=light[j-1],v=light[j];
     let index=at+5;
     for(const a of [l[i],l[k],v[k],l[i],v[k],v[i]]){
       b.raw[index]*=a;b.raw[index+1]*=a;b.raw[index+2]*=a;index+=10
     }
   }
 }

function figure(b,f,motion,time,distant=false){
 const {scale,coat,hair,x,z,yaw,foot,phase,skin}=f;
 const c=cos(yaw),s=sin(yaw),isFoal=scale<.9;
 // The young unicorn grazes. Its poll is the pivot for
 // the lowered head. Ears and forelock follow it in the animated pass.
 let graze=false;
 const P=([u,v,w])=>{
   if(graze){
     const h=v-2.122,d=w+1.131;
     v=.734+.816*h+.578*d;
     w=-1.595-.578*h+.816*d;
   }
   return [x+scale*(c*u+s*w),scale*v,z+scale*(c*w-s*u)];
 };
 const face=(a,d,g,h,color,e=0)=>b.face(P(a),P(d),P(g),h?P(h):null,color,'',e);
 const orb=(x,y,z,w,h,d,col,n=6,e=0)=>{
   if(distant)return; // Catchlights, buttons and jewellery are below a pixel.
   // Align the long axes of small details with the head or torso.
   const {ox,oy,oz,a}=b;
   b.frame(...b.global(...P([x,y,z])),a+yaw);
   b.ball(0,0,0,w*scale,h*scale,d*scale,col,n,e);
   b.frame(ox,oy,oz,a);
 };
 const loft=(...args)=>skinLoft(b,P,distant,...args);
 // A tapered, curved lock or narrow strip. A different bend at each
 // station prevents a rigid planar silhouette in side views.
 function lock(path,w,col,angle=0){
   let prev;
   if(distant)path=path.filter((_,i)=>i%2===1||i===0||i===path.length-1);
   for(let i=0;i<path.length;i++){
     const t=i/(path.length-1),h=w*(1-.95*t*t),a=angle+t*.58;
     const [x,y,z]=path[i],row=sides.map(s=>[x+s*h*cos(a),y,z+s*h*sin(a)]);
     if(prev)face(prev[0],prev[1],row[1],row[0],tint(col,1.08-.23*t));
     prev=row;
   }
 }
 const leg=(sign,rear)=>{
    const stance=sign*(rear?.10:-.115)+(isFoal?.04:0),X=sign*(rear?.193:.188);
    const z=rear?.655:-.638;
    // Shank, pastern, fetlock, cannon, carpal joint or hock, muscle.
    const hoof=z+stance+(rear?.015:-.09);
    const spot=(a,d)=>P([X+a*.19,.042,hoof+d*.23]);
    b.face(spot(-1,-1),spot(-1,1),spot(1,1),spot(1,-1),0xffffff,'foot',4,1,1,.64);
    loft([[X,.012,hoof-.017,.085,.114,.68],[X,.027,hoof-.017,.087,.118,.85],[X,.095,hoof+.003,.076,.096],[X,.127,hoof+.014,.068,.076],[X,.15,hoof+.027,.05,.063]],foot,9);
    const low=[[X,.104,hoof+.011,.067,.08,.64],[X,.177,hoof+.041,.052,.051,.9],[X,.232,hoof+.055,.061,.066],[X,.264,hoof+.064,.064,.067],
      [X,.304,hoof+.057,.048,.054],[X,.42,z+stance*.91+(rear?.096:-.009),.043,.052,.92]];
    const high=rear?[
      [X,.514,z+.137+stance*.78,.054,.071],[X,.585,z+.16+stance*.67,.067,.083],
      [X,.636,z+.155+stance*.61,.071,.09],[X,.701,z+.096+stance*.5,.079,.115],
      [X,.814,z+.03+stance*.35,.11,.158],[X,.944,z-.061+stance*.22,.143,.214],
      [X,1.102,z-.027,.174,.272],[X,1.256,z-.017,.166,.252],
      [X,1.372,z,.127,.19],[X*.88,1.48,z,.043,.087]
    ]:[
      [X,.527,z+.015+stance*.69,.054,.065],[X,.562,z+.002+stance*.64,.066,.074],
      [X,.619,z+.01+stance*.59,.066,.074],[X,.686,z+.029+stance*.54,.062,.086],
      [X,.825,z+.066+stance*.4,.092,.12],[X,.952,z+.071+stance*.24,.124,.142],
      [X,1.1,z+.004,.154,.187],[X,1.235,z+.029,.148,.181],
      [X*.92,1.381,z+.106,.108,.134],[X*.79,1.499,z+.144,.05,.074]
    ];
    if(skin){
      for(let i=0;i<low.length;i++)low[i][5]=.53+.041*i;
      high[0][5]=.82;high[1][5]=.892;high[2][5]=.945;
    }
    // Keep the exact knees and hocks even where the pastern is subpixel.
    if(distant)loft([low[0],low[3],high[2],high[4],high[6],high[8],high[9]],coat,4);
    else loft([...low,...high],coat,10);
 };
 function body(){
   loft([
    [0,1.174,-.886,.008,.036,.82],[0,1.184,-.859,.144,.192],[0,1.194,-.792,.242,.294],
    [0,1.211,-.647,.302,.347],[0,1.215,-.519,.324,.37],[0,1.183,-.359,.339,.357],
    [0,1.146,-.174,.358,.338],[0,1.136,.041,.349,.314],[0,1.161,.209,.319,.292],
    [0,1.205,.357,.29,.277],[0,1.215,.49,.312,.302],[0,1.213,.658,.345,.323],
    [0,1.236,.762,.32,.282],[0,1.251,.864,.246,.208],[0,1.267,.924,.145,.133],
    [0,1.283,.951,.002,.02,.83]
   ],coat,18,true);
   for(const i of sides){leg(i,false);leg(i,true)}
 }
 // The dock stays fixed to the croup. Distal tufts lag behind the base.
 function tail(t){
   const sway=(i,j)=>sin(t*1.38+phase-i*.22+j*.04)*(.038+.107*pow(max(0,sin(.65*t+phase)),10));
   const path=[[0,1.41,.819],[.013,1.399,1.011],[.041,1.28,1.144],[.059,1.072,1.178],
     [.032,.83,1.209],[-.025,.632,1.252],[-.044,.459,1.336],[-.012,.304,1.434],[.073,.224,1.505]];
   for(let j=0;j<14;j+=distant?3:1){
     const a=j*2.4,k=j%3;
     const strands=path.map(([x,y,z],i)=>{
       const u=i/8,amount=.052+.047*sin(3*u);
       return [x+cos(a+u*.86)*amount+u*sway(i,j*2),y+k*u*.049,z+amount*sin(a+u*.86)+u*.032*cos(t+i*.6)];
     });
     lock(strands,distant?.105:.052,tint(hair,.71+.105*(j%5)),a+PI*.5);
   }
 }
 function horseHead(){
   if(isFoal){
     // Chest to poll, with the crest bending around the lowered neck.
     loft([[0,1.266,-.525,.241,.303],[0,1.247,-.717,.222,.298],
       [0,1.202,-.87,.207,.278],[0,1.161,-1.039,.181,.248],
       [0,1.09,-1.192,.158,.204],[0,.996,-1.33,.138,.187],
       [0,.889,-1.451,.114,.178],[0,.782,-1.552,.112,.153],
       [0,.715,-1.61,.089,.086]],coat,14,true);
     const top=[[1.51,-.608],[1.454,-.923],[1.324,-1.166],[1.172,-1.347],[1.013,-1.515],[.841,-1.615]];
     for(let j=0;j<36;j+=distant?3:1){
       const side=j%2?1:-1, i=j%5;
       const [y,z]=blend(top[i],top[i+1],Math.floor(j/5)/7),X=side*(.221-.017*i);
       lock([[.01*side,y-.061,z],[.057*side,y+.026,z+.011],[X*.78,y-.031,z+.042],
         [X,y-.139,z+.062],[X*.96,y-.229,z+.047],[X*1.124,y-.296+.058*sin(j),z+.082]],distant?.104:.066,tint(hair,.947+.067*sin(3.386*j)),1.39);
     }
     graze=true;
   }else loft([
    [0,1.086,-.698,.134,.105],[0,1.23,-.718,.23,.228],[0,1.371,-.688,.251,.325],
    [0,1.496,-.695,.223,.359],[0,1.606,-.765,.185,.309],[0,1.741,-.838,.149,.277],
    [0,1.861,-.918,.132,.224],[0,1.987,-1.018,.118,.173],
    [0,2.087,-1.109,.109,.129],[0,2.132,-1.133,.073,.079],[0,2.149,-1.14,.005,.01]
   ],coat,14);
   loft([
    [0,1.643,-1.521,.061,.05,.8],[0,1.697,-1.485,.093,.104,.87],
    [0,1.755,-1.403,.097,.151],[0,1.808,-1.295,.119,.216],
    [0,1.854,-1.242,.145,.231],[0,1.938,-1.215,.146,.209],[0,2.005,-1.202,.14,.173],
    [0,2.071,-1.191,.124,.134],[0,2.109,-1.164,.098,.103],[0,2.131,-1.135,.019,.032]
   ],coat,14);
   loft([[0,1.602,-1.528,.01,.014],[0,1.625,-1.532,.072,.096],[0,1.65,-1.545,.112,.113],
     [0,1.697,-1.546,.119,.113],[0,1.734,-1.512,.097,.098],[0,1.759,-1.49,.064,.067]],f.muzzle,12);
   if(!distant)for(const d of sides){
     // Tear ducts, dark-rimmed eyes, catchlights, nostrils and lower lip.
     orb(.119*d,1.957,-1.306,.017,.024,.034,0x827879,7);
     orb(.123*d,1.959,-1.308,.015,.017,.027,0x202637,7);
     orb(.137*d,1.965,-1.318,.003,.003,.004,0xd6effb,4,.64);
     // Recessed ovals laid tangent to the sloping plane of the muzzle.
     const nose=(a,r)=>[d*(.081+.014*cos(a)*r-.006*sin(a)*r),1.693+.018*sin(a)*r,
                       -1.628+.014*cos(a)*r+.005*sin(a)*r];
     for(let j=0;j<9;j++){
       const a=j*TAU/9,c=(j+1)*TAU/9;
       face(nose(a,0),nose(a,1),nose(c,1),null,0x463947);
       face(nose(a,1),nose(a,1.23),nose(c,1.23),nose(c,1),j<5?0x847c83:0xaaa1a8);
     }
     const lip=t=>[.113*d*sin(t),1.646+.003*cos(t*3),-1.545-.115*cos(t)];
     for(let j=1;j<7;j++){
       const p=lip((j-1)*.23),q=lip(j*.23);
       face(p,q,[q[0],q[1]+.004,q[2]],[p[0],p[1]+.004,p[2]],0x675b63);
     }
     lock([[d*.14,1.969,-1.27],[d*.133,1.98,-1.297],[d*.114,1.989,-1.325],[d*.096,1.986,-1.35]],.006,tint(coat,.73),.76);
   }
   // Tapered spiralling ridges. The younger, silver animal has a short horn.
   const H=isFoal?.153:.493,steps=distant?2:isFoal?7:20;
   const path=Array.from({length:steps+1},(_,i)=>{
      const u=i/steps,r=.039*pow(1-u,.89)+.001;
      return [0,2.048+H*u,-1.294-H*.743*u,r,r*1.21,1.04+.13*sin(u*33)]
   });
   loft(path,0xf6dcc0,9);
   let prev;
   if(!distant)for(let j=0;j<=steps*3;j++){
     const a=j*TAU/11, u=j/(steps*3),r=.039*pow(1-u,.89)+.001;
     const p=[r*cos(a),2.048+H*u,-1.294-H*.743*u+r*sin(a)*1.21];
     const q=[p[0],p[1]+r*.36,p[2]-r*.27];
     if(prev)face(prev[0],p,q,prev[1],j%11<4?0xffedcc:gold,.26);
     prev=[p,q];
   }
   if(isFoal)return;
   const crest=[[2.115,-1.091],[2.071,-.981],[1.995,-.853],[1.889,-.716],
     [1.761,-.578],[1.657,-.489],[1.581,-.354],[1.511,-.262]];
   // A raised ridge keeps the parted mane continuous from either flank.
   loft(crest.map(([y,z],i)=>[0,y-.044,z-.014,.064-.003*i,.124-.006*i,.97-.022*i]),hair,9);
   for(let j=0;j<49;j+=distant?3:1){
     const i=j%7,k=Math.floor(j/7),side=k%2===1?-1:1;
     const u=k*.141, y=crest[i][0]*(1-u)+crest[i+1][0]*u,z=crest[i][1]*(1-u)+crest[i+1][1]*u;
     const X=side*(.153+.016*i),length=.237+.027*i+.055*sin(j*17);
     lock([[0,y-.05,z-.06],[.037*side,y+.036,z+.006],
       [X*.62,y-.012,z+.043],[X*.93,y-.087,z+.073],[X*1.05,y-length*.62,z+.034],
       [X*1.13,y-length*.84,z+.052],[X*1.04,y-length,z+.11]],distant?.106:.046,tint(hair,1+.092*sin(4.7241*j)),1.42);
   }
 }
 function horseMotion(t){
   graze=isFoal;
   for(const d of sides){
     const twitch=.079*pow(max(0,cos(1.12*t+d+phase)),24);
     const p=[d*.085,2.064,-1.127],q=[d*.113,2.184,-1.103+twitch*.4],r=[d*.147,2.272,-1.115+twitch];
     const left=[q[0]-.049,q[1],q[2]],right=[q[0]+.049,q[1],q[2]],back=[q[0],q[1]-.023,q[2]+.068];
     face(p,left,r,right,coat);face(left,r,back,p,tint(coat,.82));face(back,r,right,p,tint(coat,.91));
     face([p[0],p[1]+.051,p[2]-.009],[q[0]-.029,q[1],q[2]-.007],[r[0],r[1]-.026,r[2]-.004],[q[0]+.029,q[1],q[2]-.007],0xb58f87);
   }
   for(let j=-2;j<=2;j++){
      const x=.03*j;
      lock([[x,2.095,-1.135],[x,2.153,-1.223],[x-.02,2.127,-1.303],
        [x-.051,2.035,-1.347],[x-.06,1.988,-1.412+.017*sin(t*1.8+j)]],.019,tint(hair,1-.097*j));
   }
   if(!isFoal&&!distant)b.glow(...P([0,2.048+.97*.493,-1.294-.97*.493*.743]),.114,0xffedcf,.14+.095*sin(t*2));
 }
 function centaur(){
   const {cloth}=f, sable=phase>4;
   // Front of the torso clears the equine breast. A wrap laps over the
   // withers and is secured with a weathered belt and a cast brass clasp.
   loft([
     [0,1.303,-.661,.175,.137,.76],[0,1.423,-.685,.184,.147],[0,1.527,-.697,.186,.152],
     [0,1.612,-.709,.181,.148,.81],[0,1.676,-.707,.184,.144],
     [0,1.797,-.701,.238,.155],[0,1.891,-.69,.272,.177],
     [0,1.966,-.68,.273,.148],[0,2.016,-.678,.221,.125],[0,2.051,-.674,.123,.083,.83]
   ],cloth,16);
   loft([[0,1.523,-.704,.205,.174],[0,1.532,-.704,.208,.176],[0,1.587,-.71,.198,.161],[0,1.596,-.708,.193,.16]],0x684530,14);
   if(!distant)for(const y of [1.53,1.584])loft([[0,y,-.71,.208,.178],[0,y+.006,-.71,.209,.179]],0xbb9459,14);
   orb(0,1.56,-.888,.049,.04,.016,gold,7);
   orb(0,1.562,-.899,.028,.025,.009,0x3d5758,7);
   for(const d of sides){
     const bend=d===(sable?-1:1);
     // Deltoid, elbow and palm, with separate wrapped bracers.
     const sleeve=[
       [.306*d,1.842,-.678,.091,.101],[.288*d,1.921,-.683,.103,.117],
       [.274*d,1.995,-.677,.086,.091],[.244*d,2.023,-.674,.037,.043]
     ];
     loft(sleeve,cloth,11);
     loft([[d*.307,1.847,-.678,.093,.105],[d*.306,1.866,-.678,.097,.109]],0xb3955e,11);
     const hand=[(bend?.26:.374)*d,bend?1.46:1.349,bend?-.965:-.823];
     const elbow=[(bend?.375:.347)*d,1.667,bend?-.744:-.625];
     const arm=[
       [...hand,.039,.048],[...blend(hand,elbow,.37),.058,.071],
       [...blend(hand,elbow,.72),.072,.091],[...elbow,.069,.085],
       [.332*d,1.747,-.666,.079,.092],[.304*d,1.844,-.677,.081,.096],[.295*d,1.889,-.68,.074,.084]
     ];
     loft(arm,skin,10);
     if(distant){
       loft([[...hand,.04,.06],[...blend(hand,elbow,.59),.081,.097]],0x674433,4);
       loft([[...hand,.046,.05],[hand[0],hand[1]-.124,hand[2]-.05,.031,.038]],skin,4);
       continue;
     }
     for(let i=0;i<4;i++){
       const row=t=>[...blend(hand,elbow,t),.05+.037*t,.065+.048*t];
       loft([row(.17+i*.112),row(.282+i*.112)],i%2?0x734937:0x53372c,10);
     }
     for(const t of [.15,.58])loft([[...blend(hand,elbow,t),.052+.037*t,.068+.048*t],
       [...blend(hand,elbow,t+.039),.053+.037*t,.069+.048*t]],gold,10);
     const [hx,hy,hz]=hand;
     loft([[hx,hy+.04,hz,.022,.032],[hx,hy-.011,hz-.012,.039,.052],[hx,hy-.069,hz-.018,.036,.055],[hx-.013*d,hy-.099,hz-.026,.021,.049]],skin,8);
     for(let j=0;j<4;j++) {
       const z=hz-.057+.023*j,y=hy-.139+Math.abs(j-1)*.009;
       loft([[hx,hy-.065,z,.022,.013],[hx-.009*d,hy-.109,z,.022,.012],[hx-.032*d,y,z,.012,.009]],skin,5);
     }
     orb(hx-.009*d,hy-.054,hz-.072,.023,.043,.022,skin,6);
   }
   // Cross-body leather baldric and a short gathered shoulder cape.
   const strap=[[-.165,1.576,-.804],[-.108,1.697,-.845],[.015,1.83,-.877],[.104,1.935,-.852],[.2,2.019,-.782],[.216,2.039,-.661]];
   for(let i=1;i<strap.length;i++){
     const r=(j,d)=>[strap[j][0]+.037*d,strap[j][1]-.014*d,strap[j][2]-.004];
     face(r(i-1,-.82),r(i-1,.82),r(i,.82),r(i,-.82),0x472a20);
     for(const d of sides)face(r(i-1,d),r(i-1,.82*d),r(i,.82*d),r(i,d),0xa67d4b);
   }
   if(!distant)for(const d of sides){
     const collar=[[d*.11,2.058,-.722],[d*.124,2.032,-.777],[d*.113,1.993,-.822],[d*.061,1.961,-.844],[0,1.943,-.847]];
     for(let j=1;j<collar.length;j++){
       const p=collar[j-1],q=collar[j];
       const edge=([x,y,z])=>[x+.017*d,y-.013,z-.011];
       face(p,q,edge(q),edge(p),0x9a7349);
     }
   }
   for(const a of [-1,-.58,.58,1]){
     orb(.2*sin(a),1.56,-.704-.178*cos(a),.01,.01,.009,gold,5);
   }
   orb(.121,1.949,-.844,.049,.048,.012,gold,8);
   orb(.121,1.95,-.855,.032,.032,.009,0x406867,7);
   // Continuous folds with a woven border at the hem.
   let last;
   for(let j=-9;j<=9;j+=distant?3:1){
     const x=j/9,d=.024*cos(j*2.65),h=1.49+.041*cos(x*7);
     const next=[[x*.24,2.019,-.641],[x*.313,1.954,-.59],[x*.29,1.843,-.488+d*.38],
       [x*.285,1.756,-.419+d*.67],[x*.273,1.662,-.369+d],[x*.296,h+.019,-.235+d],
       [x*.296,h,-.224+d],[x*.296,h-.008,-.22+d]];
     if(last)for(let k=1;k<next.length;k++)
       face(last[k-1],next[k-1],next[k],last[k],tint(k===6?0x9e7645:cloth,.88+.21*cos(j*2.65)));
     last=next;
   }
   // Layered jaw, lips, pronounced brow, almond eyes and a thick beard.
   const brow=tint(hair,.63);
   loft([[0,1.934,-.68,.1,.088],[0,2.022,-.684,.101,.091],[0,2.123,-.703,.072,.084],[0,2.198,-.702,.084,.09]],skin,10);
   loft([[0,2.101,-.778,.045,.062],[0,2.119,-.755,.077,.09],[0,2.163,-.739,.094,.11],
     [0,2.211,-.729,.112,.112],[0,2.251,-.717,.11,.115],[0,2.301,-.715,.111,.125],[0,2.36,-.715,.101,.099],[0,2.381,-.715,.064,.062]],skin,12);
   if(!distant)loft([[0,2.179,-.854,.017,.012],[0,2.193,-.855,.021,.027],[0,2.211,-.847,.015,.025],[0,2.26,-.829,.015,.014]],skin,7);
   if(!distant)for(const d of sides){
      orb(d*.108,2.201,-.712,.021,.041,.019,skin,6);
      orb(d*.044,2.23,-.828,.023,.01,.01,0x724732,6);
      orb(d*.044,2.232,-.834,.019,.007,.008,0xe6cbad,6);
      orb(d*.042,2.231,-.842,.007,.007,.005,dark,5);
      lock([[d*.017,2.247,-.848],[d*.045,2.258,-.844],[d*.076,2.253,-.827],[d*.09,2.244,-.805]],.009,brow,.89);
      lock([[d*.004,2.177,-.859],[d*.027,2.172,-.862],[d*.063,2.145,-.844]],.009,hair,.7);
   }
   orb(0,2.156,-.85,.037,.005,.007,0x754534,6);
   loft([[0,2.293,-.713,.12,.137],[0,2.347,-.719,.119,.132],[0,2.39,-.703,.096,.105],[0,2.407,-.7,.048,.069],[0,2.412,-.698,.013,.008]],hair,12);
   for(let j=-7;j<=7;j+=distant?2:1){
     const a=j/7,X=sin(a*2.12),Z=cos(a*2.12);
     lock([[.08*X,2.396,-.7+.08*Z],[.128*X,2.338,-.7+.141*Z],[.126*X,2.252,-.679+.141*Z],
        [.143*X,2.159,-.661+.125*Z],[.125*X,2.106,-.642+.146*Z],[.168*X,2.038+.037*sin(j*14),-.637+.162*Z],
        [.203*X,(sable?1.969:1.897)+.046*cos(j*8),-.589+.177*Z]],distant?.052:.027,tint(hair,1.07+.23*sin(j*4)),a*-2.1);
     const w=sin(a*1.45),d=cos(a*1.45);
     lock([[.099*w,2.139+Math.abs(a)*.073,-.748-.108*d],[.093*w,2.115,-.751-.114*d],
       [.073*w,2.078,-.758-.095*d],[.046*w,2.037+Math.abs(a)*.021,-.796-.083*d],
       [.029*w,(sable?2.036:1.96)+.045*Math.abs(a)+.017*sin(j*6),-.867]],distant?.027:.015,tint(hair,.92+.21*cos(j*7)),a*.98);
   }
 }
 if(!motion){
   body();if(skin)centaur();else horseHead();
   // Distant clearings skip the per-frame animation pass.
   if(distant){graze=false;tail(0);if(!skin)horseMotion(0)}
 }else{
   tail(time);
   if(!skin)horseMotion(time);
   else for(let j=-5;j<=5;j++){
     const a=.126*j;
     lock([[a*.2,2.25,-.586],[a*.28,2.073,-.536],[a*.321,1.982,-.505],
       [a*.37+.041*sin(time*1.5+phase+j*.17),1.873+.067*sin(j*15),-.415+.03*cos(time*1.4+j)]],.024,tint(hair,1+.22*sin(j*3)));
   }
 }
}

export function forestCreatures(b,id,t){
 const group=herds[id];if(!group)return;
 for(const f of group){
   const {scale,x,z,yaw,skin}=f;
   const L=skin?1.96:2.72,D=skin?.014:-.339;
   const u=sin(yaw),v=cos(yaw);
   b.block(x+scale*u*D,z+scale*v*D,scale*(L*Math.abs(u)+.78*Math.abs(v)),scale*(L*Math.abs(v)+.78*Math.abs(u)));
   if(b.raw)figure(b,f,false,0,t?.distant===true)
 }
}
export function forestCreatureMotion(b,id,t){
 const group=herds[id];if(!group)return;
 for(const f of group)figure(b,f,true,t.sec);
}
