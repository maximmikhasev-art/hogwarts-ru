// Glades east of the old woodland. Coordinates within a glade are in metres.
// The weathered two-door car is modelled in its own frame, nose along -Z.
import {rng,TAU,PI} from './mesh.js?v=e99055d1f7e2';
import {forestCreatures,forestCreatureMotion} from './creatures.js?v=e99055d1f7e2';
const {cos,sin,abs,min,max}=Math;
const sides=[-1,1], boot=[3.58,4.78,-.386];
const blue=0x73b0cb, lightBlue=0xa8d5e6, navy=0x356478, ink=0x142632, tyre=0x232523,
      ivory=0xe4ede1, chrome=0xd8e0de, steel=0x889da4, rust=0x8f5431, leather=0x634638;
function carFrame(b,cb) {
  const {ox,oy,oz,a}=b,[x,z,yaw]=boot;
  b.frame(...b.global(x,.018,z),a+yaw);
  cb();
  b.frame(ox,oy,oz,a);
}
const blend=(a,c,t)=>a.map((v,i)=>v*(1-t)+c[i]*t);
// At the far side of the wood, keep the reverse rake of the back window,
// roof, open door and wheels. Fittings and the cabin are only visible nearby.
function angliaSilhouette(b){
 const rows=[[-1.866,.795,.70],[-.654,.865,.744],[.886,.883,.74],[1.862,.913,.696]];
 for(let i=1;i<rows.length;i++){
   const [z,y,w]=rows[i-1],[Z,Y,W]=rows[i];
   b.quad([-w,y,z],[w,y,z],[W,Y,Z],[-W,Y,Z],lightBlue);
   for(const s of sides){
     b.quad([s*w,.209,z],[s*w,y,z],[s*W,Y,Z],[s*W,.209,Z],blue);
     if(i!==2||s>0)b.quad([s*w,.71,z],[s*w,.767,z],[s*W,.767,Z],[s*W,.71,Z],i===3?ivory:steel);
   }
 }
 const door=(y,u,x=0)=>[-.744+x*cos(-.78)+u*sin(-.78),y,-.655+u*cos(-.78)-x*sin(-.78)];
 b.quad(door(.246,0),door(.856,0),door(.856,1.102),door(.246,1.102),blue);
 const belt=[door(.856,0),door(1.35,.313,.093),door(1.36,1.108,.116),door(.856,1.108)];
 for(let j=1;j<belt.length;j++)b.beam(...belt[j-1],...belt[j],.027,blue,3);
 for(const s of sides){
   const [z,y,w]=rows[s>0?3:0];
   b.quad([-w,.21,z],[w,.21,z],[w,y,z],[-w,y,z],blue);
   b.box(0,.296,1.923*s,1.482,.114,.13,chrome);
   b.quad([s*.692,.861,-.694],[s*.562,1.37,-.345],[s*.563,1.383,1.14],[s*.697,.895,1.006],0x334951);
   b.quad([s*.566,1.36,.892],[s*.563,1.369,1.14],[s*.697,.899,1.006],[s*.694,.896,.829],ivory);
   b.box(s*.636,.68,1.882,.148,.265,.051,0x9e3023);
   for(const z of [-1.19,1.114]){
     b.beam(.524*s,.305,z,.758*s,.305,z,.30,tyre,8);
     for(let i=0;i<8;i++){
       const p=(x,r,i)=>[x*s,.305+r*cos(TAU*i/8),z+r*sin(TAU*i/8)];
       b.quad(p(.758,.30,i),p(.758,.30,i+1),p(.768,.156,i+1),p(.768,.156,i),tyre);
       b.face(p(.768,.156,i),p(.768,.156,i+1),p(.771,0,0),null,chrome);
     }
   }
   b.ball(s*.57,.701,-1.885,.137,.137,.062,0xffecaa,5,1);
 }
 b.quad([-.691,.86,-.727],[.691,.86,-.727],[.565,1.379,-.357],[-.565,1.379,-.357],0x466c76);
 b.quad([-.691,.877,.982],[.691,.877,.982],[.565,1.38,1.154],[-.565,1.38,1.154],0x44606d);
 b.box(0,1.39,.399,1.18,.075,1.51,ivory);
 b.box(0,.566,-1.879,.93,.295,.028,ink)
}
function anglia(b,season){
 for(const s of sides)b.block(0,s*.96,1.54,1.96);
 b.block(-1.151,-.261,.835,.845);
 if(b.distant)return angliaSilhouette(b);
 const R=rng(416),cold=season==='winter';
 // A set of cross sections defines the rolled front wings and the wheel openings.
 const quad=(a,c,d,e,color,f=1,tex='')=>b.face(a,c,d,e,color,tex,0,1,1,f);
 const beam=(p,q,r,c,n=5)=>b.beam(...p,...q,r,c,n);
 const line=(pts,r,c,n=5)=>{for(let j=1;j<pts.length;j++)beam(pts[j-1],pts[j],r,c,n)};
 const panel=(a,c,u,d,t=.012)=>line([a,c,u,d,a],t,chrome);
 const rail=(x,y,z,radius,profiles,n,axis=0)=>{
   // Concentric profile around X (wheel) or Z (headlamp), with beveled edges.
   let prev;
   for(const [offset,rad,color,f=1,emit=0] of profiles){
     const pts=[];
     for(let j=0;j<=n;j++){
       const a=TAU*j/n,dx=cos(a)*radius*rad,dy=sin(a)*radius*rad;
       pts.push([x+(axis?dx:offset),y+dy,z+(axis?offset:dx)]);
       if(j&&prev){
         const tint=f*(.92+.13*sin(a)+.06*cos(a));
         if(prev[0]===prev[1])b.face(prev[0],pts[j],pts[j-1],null,color,'',emit,1,1,tint);
         else b.face(prev[j-1],prev[j],pts[j],rad?pts[j-1]:null,color,'',emit,1,1,tint);
       }
     }
     prev=rad?pts:[pts[0],pts[0]];
   }
 };
 const profile=(z,s,cut)=>{
   const A=max(0,abs(z)-1.62),f=max(0,(-z-1.43)*1.94),rear=max(0,z-.46);
   const bottom=cut??.186,top=.838-.013*z-.046*f+.059*rear;
   const point=(x,y)=>[s*(x-.24*A*A),y,z];
   return [point(.71,bottom),point(.74,max(.34,bottom+.045)),point(.754,max(.563,bottom+.065)),
           point(.74,.705+.014*z),point(.744,.744+.014*z),point(.734,top-.014),point(.71,top+.015),
           point(.529,top),point(.48,top-.032)];
 };
 const wells=[-1.19,1.114];
 for(const s of sides){
   const panels=[];
   panels.push(profile(-1.865,s),profile(-1.69,s));
   for(const z of wells){
     const r=.353;
     panels.push(profile(z-r-.014,s));
     for(let j=0;j<=14;j++){
       const q=j*PI/14;
       panels.push(profile(z-r*cos(q),s,.281+r*sin(q)));
     }
     panels.push(profile(z+r+.014,s));
     // Two rubber sidewalls, rounded tread, painted rim and polished centre cap.
     const wheel=[[.543,0],[.543,.88,ink],[.568,.96,tyre],[.597,1,0x333632],[.697,1,tyre],
       [.72,.96,0x30332f],[.735,.80,0x212420],[.73,.702,0x3c3b35],[.729,.644,tyre],
       [.735,.634,chrome],[.74,.571,ivory],[.733,.492,steel],[.723,.466,navy],
       [.732,.406,lightBlue],[.747,.397,chrome],[.766,.253,steel],[.77,0,chrome]];
     rail(0,.305,z,.30,wheel.map(([x,r,c])=>[x*s,r,c]),20);
     for(let j=0;j<6;j++){
       const a=TAU*j/6;
       b.ball(.74*s,.305+.152*sin(a),z+.152*cos(a),.009,.014,.02,ink,4);
     }
     // Dark inner wheel arch with a thin painted lip.
     for(let j=0;j<14;j++){
       const arc=(k,x,R)=>[x*s,.281+R*sin(k*PI/14),z-R*cos(k*PI/14)];
       quad(arc(j,.47,.356),arc(j,.709,.354),arc(j+1,.709,.354),arc(j+1,.47,.356),ink);
       quad(arc(j,.755,.345),arc(j,.761,.366),arc(j+1,.761,.366),arc(j+1,.755,.345),navy);
       quad(arc(j,.761,.366),arc(j,.761,.374),arc(j+1,.761,.374),arc(j+1,.761,.366),lightBlue);
     }
     if(z<0)panels.push(profile(-.72,s),profile(-.655,s),profile(.468,s),profile(.563,s));
   }
   panels.push(profile(1.736,s),profile(1.862,s));
   for(let j=1;j<panels.length;j++){
     const p=panels[j-1],q=panels[j];
     if(s===-1&&p[0][2]===-.655)continue;
     for(let k=1;k<p.length;k++){
       const colors=[0,navy,blue,blue,chrome,p[0][2]>=.468?ivory:blue,lightBlue,blue,navy];
       quad(p[k-1],p[k],q[k],q[k-1],colors[k],[0,.77,.94,.9,.97,.99,1,1.065,.854][k]);
     }
   }
   // Wing swages, drip gutter, angled C pillar and rear window with a reverse rake.
   const a=[.691*s,.871,-.694],c=[.561*s,1.363,-.342],d=[.563*s,1.369,1.14],e=[.697*s,.899,1.006];
   const top=[.579*s,1.372,.472],bottom=[.69*s,.864,.472];
   const sideA=[.566*s,1.36,.892],sideB=[.694*s,.896,.829];
   quad(sideA,d,e,sideB,ivory);line([a,c,top,d,e],.033,blue);
   line([a,c,top,d],.014,chrome);line([c,d],.032,ivory);
   quad(bottom,top,sideA,sideB,0x355362);panel(bottom,top,sideA,sideB);
   beam(bottom,top,.032,ink);beam(bottom,top,.018,steel);
   if(s===1) {
     quad(a,c,top,bottom,0x334952);panel(a,c,top,bottom);
     b.box(.763,.696,.335,.062,.028,.155,chrome);
     line([[.753,.72,-.66],[.748,.29,-.66],[.748,.248,.44],[.753,.72,.457]],.006,ink,3);
   }
   // Rear fins follow the corners of the trunk.
   line([[s*.731,.848,.54],[s*.738,.907,1.704],[s*.724,.925,1.861]],.014,chrome);
   b.box(s*.636,.68,1.87,.148,.326,.051,chrome);
   b.box(s*.636,.707,1.905,.124,.226,.027,0x9e3023);
   b.box(s*.636,.575,1.905,.12,.047,.028,0xd28550);
   // Each fender wraps around a bright, fluted round headlamp.
   rail(s*.57,.701,-1.837,.148,[[.116,1.18],[-.013,1.112,blue],[-.061,1.012,lightBlue],[-.083,.99,chrome],
      [-.088,.873,steel],[-.071,.832,ink],[-.091,.767,0xffd58a,1,1],[-.112,0,0xfff6cd,1,1]],18,1);
   rail(s*.553,.471,-1.856,.057,[[0,1],[-.035,.99,steel],[-.049,.788,chrome],[-.054,0,0xe99a43]],10,1);
 }
 b.box(0,.197,0,1.008,.082,3.68,ink);
 b.box(0,.265,-.12,1.401,.062,1.648,0x3d3f3b);
 b.box(0,.509,-1.256,1.037,.571,1.201,ink);
 b.box(0,.517,1.154,1.037,.57,1.41,ink);
 b.box(0,.509,-1.832,1.39,.571,.065,blue);
 b.box(0,.517,1.829,1.402,.614,.066,blue);
 b.box(0,.326,-.075,.112,.062,1.23,tyre);
 beam([0,.32,-.272],[0,.55,-.186],.017,chrome);
 b.ball(0,.562,-.182,.031,.032,.031,tyre,7);
 b.box(0,.542,-.651,1.369,.554,.05,ink);
 for(let i=0;i<3;i++)b.box(-.433+.088*i,.368,-.596,.055,.102,.08,steel);
 b.box(0,.232,-.105,1.436,.082,1.146,navy);
 b.box(-.71,.291,-.105,.03,.021,1.146,chrome);
 // Higher front seat backs, roll-topped rear bench and a thin steering wheel.
 b.box(0,.595,.754,1.24,.513,.331,leather);
 beam([-.551,.811,.719],[.551,.811,.719],.11,leather,9);
 for(const s of sides){
   const x=s*.338;
   b.box(x,.356,-.11,.397,.104,.39,tyre);
   b.box(x,.432,-.117,.517,.134,.493,leather);
   b.box(x,.661,.123,.527,.494,.137,leather);
   beam([x-.254,.897,.12],[x+.254,.897,.12],.066,leather,9);
   beam([x-.254,.439,-.345],[x+.254,.439,-.345],.065,leather,9);
   for(let j=-2;j<=2;j++){
     b.box(x+j*.082,.689,.045,.072,.404,.027,0x815f45);
     b.box(x+j*.082,.503,-.163,.072,.022,.366,0x815f45);
   }
   for(const u of sides){
     const v=x+u*.246;
     line([[v,.401,-.395],[v,.49,-.387],[v,.496,.024],[v,.896,.054],[v,.954,.115]],.007,0xb19373,4);
     b.ball(v,.9,.122,.026,.064,.069,leather,6);
     b.ball(v,.441,-.349,.026,.061,.066,leather,6);
   }
 }
 b.box(0,.744,-.577,1.367,.161,.226,navy);
 b.box(0,.833,-.587,1.367,.044,.281,0x323e41);
 for(let j=0;j<4;j++)rail(-.453+.086*j,.761,-.45,.039,[[0,1],[.006,.83,chrome],[.008,0,ink]],8,1);
 const hub=[-.349,.796,-.332];
 beam([-.349,.615,-.55],hub,.032,ink);
 const st=Array.from({length:19},(_,i)=>[hub[0]+.154*cos(i*TAU/18),hub[1]+.11*sin(i*TAU/18),hub[2]-.11*sin(i*TAU/18)]);
 line(st,.013,ivory);for(let i of [0,6,12])beam(hub,st[i],.009,chrome);
 // A real open driver's door, with an exposed inner trim panel and vent window.
 const angle=-.78;
 const door=(x,y,z)=>[-.744+x*cos(angle)+z*sin(angle),y,-.655+z*cos(angle)-x*sin(angle)];
 for(const [x,col] of [[-.026,blue],[.03,leather]]){
   const q=(a,z)=>door(x+(x<0?-.011:.004)*sin(a*PI),.246+.011*z+.601*a,z);
   const strips=[0,.166,.65,.813,.86,.948,1];
   for(let i=1;i<strips.length;i++){
     const lo=strips[i-1],hi=strips[i];
     quad(q(lo,0),q(lo,1.102),q(hi,1.102),q(hi,0),i===4?chrome:col,[0,.68,.89,.925,.97,1.01,1.11][i]);
   }
 }
 for(const z of [0,1.102])quad(door(-.026,.245,z),door(-.026,.856,z),door(.03,.856,z),door(.03,.245,z),navy);
 quad(door(-.026,.85,0),door(-.026,.856,1.102),door(.03,.856,1.102),door(.03,.85,0),ink);
 const belt=[door(0,.85,0),door(.093,1.35,.313),door(.116,1.362,1.108),door(0,.856,1.108)];
 line([...belt,belt[0]],.024,blue);
 line([...belt,belt[0]],.015,chrome);
 beam(belt[1],door(0,.852,.325),.018,chrome);
 quad(belt[0],belt[1],door(0,.852,.325),null,0x587f8e);
 line([door(-.026,.683,.891),door(-.072,.683,.917),door(-.072,.683,1.029),door(-.026,.683,1.055)],.018,chrome);
 for(let j=0;j<10;j++){
   const z=.047+R()*1.015,y=.288+R()*.109;
   quad(door(-.041,y,z-.036),door(-.041,y+.009,z),door(-.041,y+.004,z+.04),door(-.041,y-.009,z+.014),j%3?rust:0x664935);
 }
 beam(door(.069,.573,.366),door(.069,.573,.726),.03,0x372b24);
 b.ball(...door(-.086,.934,.212),.061,.068,.045,steel,6);
 beam(door(-.074,.892,.212),door(-.029,.829,.232),.013,chrome);
 // Slightly domed bonnet, roof and boot lid, including their rolled edges.
 const arch=(a,c,w,hi)=>{
   const points=[-1,-.943,-.783,-.39,0,.39,.783,.943,1];
   const at=(q,u)=>[q*w,a[1]+(c[1]-a[1])*u+hi*Math.sqrt(max(0,1-q*q)),a[0]+(c[0]-a[0])*u];
   for(let i=1;i<points.length;i++){
     const x=points[i-1],y=points[i];
     quad(at(x,0),at(y,0),at(y,1),at(x,1),a[2],.99+.09*x);
     for(const k of [0,1]){
       const fill=q=>[q*w,(k?c[1]:a[1])-.033,(k?c[0]:a[0])+(k?-.05:.05)];
       quad(at(x,k),at(y,k),fill(y),fill(x),a[2],.94);
     }
   }
   for(let k of [0,1])line(points.map(q=>at(q,k)),.011,chrome,4);
 };
 arch([-1.866,.795,blue],[-.654,.846],.562,.047);
 arch([.884,.847,blue],[1.859,.84],.557,.037);
 arch([-.356,1.363,ivory],[1.154,1.382],.591,.071);
 // Sloped split facets on the curved windscreen, a reflected treeline and wipers.
 const glass=(rear,u,v)=>{
   const x=(u*2-1),r=x*x;
   return [x*(.69-.126*v),(rear?.877:.86)+.495*v+.045*v*(1-r),
     (rear?.982+.172*v:-.727+.37*v)+(rear?-.033:.036)*r];
 };
 for(const back of [false,true])for(let j=0;j<10;j++){
   const p=(k,v)=>glass(back,(j+k)/10,v),hi=k=>.49+.07*cos(k*.85)+.044*sin(k*3.621);
   quad(p(0,0),p(1,0),p(1,hi(j+1)),p(0,hi(j)),0x2b4555,.84+j*.025);
   quad(p(0,hi(j)),p(1,hi(j+1)),p(1,1),p(0,1),0x4c717d,.9+j*.02);
   for(let v of [0,1])beam(p(0,v),p(1,v),.017,chrome,4);
 }
 for(const s of sides){
   const p=glass(false,.5+s*.227,.014);p[2]-=.016;
   beam(p,[p[0]-.223,.924,-.71],.01,ink);
   beam([p[0]-.351,.936,-.701],[p[0]-.063,.916,-.719],.012,tyre);
 }
 // Broad oval aperture, slatted grille, overriders and rubber bumper inserts.
 const grid=(j,k,z)=>{const a=TAU*j/24;return [.468*Math.sign(cos(a))*abs(cos(a))**.53*k,.566+.154*Math.sign(sin(a))*abs(sin(a))**.62*k,z]};
 for(let j=0;j<24;j++){
   quad(grid(j,1,-1.878),grid(j+1,1,-1.878),grid(j+1,.94,-1.889),grid(j,.94,-1.889),chrome);
   quad(grid(j,.94,-1.878),grid(j+1,.94,-1.878),[0,.566,-1.877],null,ink);
 }
 for(let i=-10;i<=10;i++)b.box(i*.041,.563,-1.888,.012,.244-.095*(i/10)**6,.009,steel);
 for(let i=-2;i<=2;i++)b.box(0,.567+.045*i,-1.898,.833-.074*(i/2)**4,.012,.016,chrome);
 b.box(0,.564,-1.917,.1,.092,.026,navy);
 b.box(0,.564,-1.934,.063,.025,.009,ivory);
 // Recessed line of the boot lid, handle, lock and a small exhaust.
 line([[-.542,.84,1.872],[-.542,.479,1.872],[.542,.479,1.872],[.542,.84,1.872]],.009,navy);
 b.box(0,.492,1.888,.318,.025,.042,chrome);
 b.box(0,.605,1.888,.146,.053,.048,steel);
 rail(0,.576,1.89,.027,[[0,1],[.032,.793,chrome],[.034,0,ink]],8,1);
 beam([.436,.171,1.779],[.433,.152,1.983],.044,steel,7);
 rail(.433,.152,1.985,.044,[[0,1],[.01,0,tyre]],8,1);
 // Vintage black plates. The tiny registration is drawn with simple strokes.
 const glyphs=[['0030','3014'],['3000','0002','0232','3034','3404'],['0030','0002','0232','3034','3404'],['0030','3034','3404','0400'],[],['0030','1014'],['0004','0020','2031','3133','3324','2404']];
 for(const s of sides){
   b.box(0,.323,s*1.905,1.48,.111,.111,steel);
   b.box(0,.366,s*1.908,1.46,.033,.116,chrome);
   for(const k of sides){
     b.box(k*.487,.361,s*1.937,.068,.211,.092,chrome);
     b.box(k*.487,.368,s*1.98,.061,.158,.026,ink);
   }
   b.box(0,.314,s*1.967,.428,.105,.01,ink);
   for(const [i,glyph] of glyphs.entries())for(const g of glyph){
     const p=(j,u)=>[s*(.183-i*.054-g[j]*.011+u),.345-g[j+1]*.016+u,s*1.977];
     quad(p(0,-.004),p(0,.004),p(2,.004),p(2,-.004),ivory);
   }
 }
 // Oxide chips follow panels and the wheel arches. Creepers grip the metal.
 for(let i=0;i<69;i++){
   const s=i%2?1:-1;
   const z=-1.77+R()*3.553,y=.36+.355*R(),w=.019+.065*R(),h=.006+R()*.017;
   if(s<0&&z>-.756&&z<.517||wells.some(a=>Math.hypot(z-a,y-.28)<.437))continue;
   const x=s*(.758-.24*max(0,abs(z)-1.62)**2);
   quad([x,y,z-w],[x,y+h,z],[x,y-.011,z+w],[x,y-h,z+w*.27],i%3?rust:0x574130);
 }
 function leaf(x,y,z,size,a,color){
   const p=(q,h)=>[x+size*(sin(a)*q+cos(a)*h),y+size*(.57*h-.46*q),z+size*(cos(a)*q-sin(a)*h)];
   quad(p(0,0),p(.55,-.42),p(.96,-.08),p(1.4,0),color);
   quad(p(0,0),p(.52,.53),p(.96,.169),p(1.4,0),color,.78);
 }
 for(const path of [
   [[-.632,.019,1.55],[-.755,.53,1.633],[-.752,.928,1.65],[-.572,.942,1.119],[-.55,1.394,1.09],[-.172,1.465,.946],[.093,1.476,.32]],
   [[.658,.015,-1.6],[.765,.731,-1.68],[.704,.884,-1.43],[.319,.884,-1.722],[.253,.828,-1.899],[.352,.657,-1.916]],
   [[.662,.026,.364],[.766,.524,.372],[.718,.924,.421],[.58,1.439,.382],[.456,1.475,.1],[.174,1.477,-.286]],
   [[-.176,1.445,1.06],[-.456,1.426,.877],[-.605,1.23,.837],[-.698,1.063,.62],[-.751,.794,.693],[-.785,.646,.837]]
 ]){
   line(path,.013,0x65512f,4);
   for(let j=1;j<path.length;j++)for(let k=0;k<5;k++)leaf(...blend(path[j-1],path[j],k/5),.069+.048*R(),k*2.4+R(),[0x679246,0x81984f,0x3e6843,0x92703b][k%4]);
 }
 for(let i=0;i<37;i++){
   const x=R()-.49,z=R()*1.37-.298,y=1.465-.1*x*x;
   if(cold&&i%4===0)b.ball(x,y-.04,z,.138,.042,.143,0xdfeaf2,6);
   else leaf(x,y,z,.049+.029*R(),R()*TAU,i%2?0xb17334:0x906536);
 }
}

// A few small, three-dimensional botanical groups kept entirely in the
// non-colliding near mesh. Their seed never advances the tree/animal RNG.
function woodlandBank(b,x,z,season,R){
 const spring=season==='spring',autumn=season==='autumn',winter=season==='winter';
 const hue=spring?0x82ac5d:autumn?0x968547:winter?0x457064:0x709444;
 const phase=R()*TAU,h=.31+R()*.18;
 for(let i=0;i<7;i++){
   const a=phase+i*2.4,U=cos(a),V=sin(a),l=h*(.57+.58*R()),height=l*(winter?.52:.65+R()*.5);
   const p=(f,y,q)=>[x+l*f*U-l*q*V,.016+height*y,z+l*f*V+l*q*U];
   const A=p(0,0,0),B=p(.33,.79,0),C=p(.83,.62+.42*R(),0);
   for(const sign of sides)b.face(A,p(.31,.67,.11*sign),C,B,hue,'leaves',0,.21,.37,sign>0?.89:1.13)
 }
 const stalks=spring||winter||R()<.65?2:3;
 for(let j=0;j<stalks;j++){
   const a=phase+j*2.4,U=cos(a),V=sin(a),X=x+.166*U,Z=z+.166*V;
   const y=.018+h*(.96+R()*.46)*(autumn?.55:1);
   const cx=X+U*.063,cz=Z+V*.063;
   b.beam(X,.016,Z,cx,y,cz,autumn?.024:.009,autumn?0xe1bf8d:winter?0x81584a:0x6b8745,autumn?5:3);
   if(autumn){
     // Radial gills under a rolled edge and a domed, patchily coloured cap.
     const radius=.077+.072*R();
     const ring=(n,r,v)=>[cx+radius*r*sin(n*PI/5),y+v*radius,cz+radius*r*cos(n*PI/5)];
     for(let n=0;n<10;n++){
       const A=ring(n,1,0),B=ring(n+1,1,0),C=ring(n,.69,.39),D=ring(n+1,.69,.39);
       b.face(A,B,[cx,y-.058,cz],null,n%2?0xd7b078:0xaa7848);
       b.face(A,B,D,C,0xbe4920,'',0,1,1,.91+.19*cos(n*PI/5));
       b.face(C,D,[cx,y+.57*radius,cz],null,0xf88835,'',0,1,1,1+.12*cos(n*PI/5));
     }
   }else if(winter){
     // Rowan berries above the frost and split evergreen leaves.
     for(let n=0;n<3;n++){
       const u=cos(a+n*TAU/3),v=sin(a+n*TAU/3),X=cx+.035*u,Z=cz+.035*v;
       const p=[X,y+.032,Z],q=[X,y-.037,Z];
       for(let k=0;k<4;k++){
         const point=m=>[X+.037*sin(m*PI/2),y,Z+.037*cos(m*PI/2)];
         b.face(p,point(k+1),point(k),null,k===1?0xff926e:0xe54939);
         b.face(q,point(k),point(k+1),null,0x9b2822)
       }
     }
     b.face([cx-.09*U,y+.027,cz-.09*V],[cx-.047*V,y+.037,cz+.047*U],
        [cx+.08*U,y+.04,cz+.08*V],[cx+.032*V,y+.037,cz-.032*U],0xe0ecfd,'snow')
   }else if(spring){
     // Pendant bluebells bend towards the ground.
     for(let n=0;n<3;n++){
       const yy=y-n*.088,tx=cx+U*(.074-n*.025),tz=cz+V*(.074-n*.025);
       const stem=(yy-.016)/(y-.016);
       b.beam(X+stem*(cx-X),yy,Z+stem*(cz-Z),tx,yy+.021,tz,.006,0x92b357,3);
       const p=(k,r,v)=>[tx+r*sin(k*TAU/5),yy+v,tz+r*cos(k*TAU/5)];
       for(let k=0;k<5;k++){
         b.face([tx,yy+.021,tz],p(k,.035,-.041),p(k+1,.035,-.041),null,0x897ff7,'',0,1,1,.98+.2*cos(k*TAU/5));
         b.face(p(k,.035,-.041),p(k+1,.035,-.041),p(k+.5,.049,-.06),null,0xd9c6ff)
       }
     }
   }else{
     const p=(n,r,v)=>[cx+r*sin(n*TAU/7),y+v,cz+r*cos(n*TAU/7)];
     for(let k=0;k<7;k++){
       b.quad([cx,y,cz],p(k-.49,.054,.017),p(k,.086,.044),p(k+.5,.058,.028),k%2?0xffbf42:0xffe57c);
       b.face([cx,y+.025,cz],p(k,.03,.012),p(k+1,.03,.012),null,0x8b4930)
     }
   }
 }
}

// The tracks are a shallow pair of split hoof marks, catching light on
// one side. Their small arch lies wholly on the snow, clear of collisions.
function hoofprint(b,x,y,z,a){
 const u=cos(a),v=sin(a);
 for(const s of sides){
   const p=(i,t)=>[x+i*u-s*(t+.027)*v,y,z+i*v+s*(t+.027)*u];
   const A=p(-.069,-.017),B=p(.037,-.023),C=p(.073,-.013),D=p(.016,.024),E=p(-.057,.018);
   b.quad(A,B,D,E,0x8296ad);
   b.face(B,C,D,null,0x748b9f);
   b.quad(C,p(.077,-.013),p(.017,.033),D,0xd9e6ed)
 }
}

// Walkable trails meet at the edge of each tile. Dead ends taper into the
// undergrowth. Their own seed keeps all tree positions independent of detail.
export function bridleway(b,season,grasses,axis,from,to){
 const winter=season==='winter',autumn=season==='autumn',seed=547*b.ox+73*b.oz+axis;
 const R=rng(seed),plants=rng(seed^115873);
 const bank=(d,s)=>{
   const offset=.73*sin(d*PI/8)+.295*sin(d*PI/4);
   const fade=min(1,from>-16?(d-from+.07)*.184:1,to<16?(to-d+.07)*.184:1);
   const w=fade*(.8+.138*cos(PI*d/4+s));
   return axis?[offset+s*w,.023,d]:[d,.029,offset+s*w];
 };
 // Carry soil or snow UVs continuously from one strip to the next.
 for(let i=from;i<to;i++){
   const A=bank(i,-1),B=bank(i+1,-1),C=bank(i+1,1),D=bank(i,1);
   const idx=b.raw.length;
   b.quad(A,B,C,D,winter?0xb8cbe0:0xa78c65,winter?'snow':'soil',0,.463,.76);
   if(idx===b.raw.length)continue; // Non-rendering map survey.
   for(let p=idx;p<b.raw.length;p+=10)b.raw[p+3]+=(i+16)*.463;
   if(b.distant)continue;
   for(const k of sides){
     const [x,y,z]=k===-1?A:D;
     if(i%2===0)grasses(b,x,z,.64,R,4,false,winter);
     // Two folded leaves replace six flat diamond-shaped flakes at
     // four fewer triangles per metre on each side. Pale edges follow the upturned half.
     for(let j=0;j<2;j++){
       const u=x+R()-.5,v=z+R()-.5,q=.052+R()*.089,a=R()*TAU;
       const pt=(s,h,f)=>[u+q*(s*cos(a)-f*sin(a)),y+h,v+q*(f*cos(a)+s*sin(a))];
       const start=pt(-1,.006,0),tip=pt(1,.016,0),rib=pt(.13,.012,0);
       const t=(i+18+j)%3;
       const c=winter?0xd5e7ed:autumn?[0xa84726,0xe5a13f,0xe16728][t]:[0x845534,0xb79742,0x7b903d][t];
       for(const s of sides)b.face(start,pt(-.07,.028+.01*s,s*.483),tip,rib,c,
         winter?'snow':'leaves',0,.14,.23,s>0?1.1:.78)
     }
     if(i>from+1&&i<to-1&&abs(i)>1&&((i+32+(k>0?3:0))%7===0)){
       woodlandBank(b,x+(axis?.31*k:0),z+(axis?0:.31*k),season,plants)
     }
   }
   if(winter&&i>from+3&&i<to-2&&abs(i)>1){
     const x=(A[0]+B[0]+C[0]+D[0])/4,z=(A[2]+B[2]+C[2]+D[2])/4;
     const side=.21*sin(i*.62);
     for(const s of sides)hoofprint(b,x+(axis?side+s*.09:s*.161),A[1]+.003,z+(axis?s*.161:side+.09*s),axis?PI/2:0);
   }
 }
}
export function glade(b,id,t,G) {
 const {fir,tree,tuft,stone,grasses,floor,limb,ferns}=G;
 const winter=t.season==='winter',autumn=t.season==='autumn',car=id==='anglia',upper=id==='centaurs',lower=id==='unicorn';
 const R=rng(car?372:upper?1883:1212),brush=rng(car?1271:upper?735:4855);
 const moss=winter?0xacbfcd:0x506449;
 floor(b,0,.018,0,32,32,moss,winter?'snow':'grass',8,8);
 bridleway(b,t.season,grasses,0,-16,9);
 bridleway(b,t.season,grasses,1,lower?-11:-16,upper?10:16);
 // Broad-leaved foreground trees, staggered conifer screens. Clear lanes along both axes.
 const oaks=car?[[8.65,6.2],[-5.25,7.65],[-5.04,-7.3]]:[[8.42,6.9],[-8.63,7.2],[-7.19,-4.917]];
 for(const [x,z] of oaks){
   tree(b,x,z,13+R()*2.95,R,t.season);
   for(let i=0;i<5;i++)ferns(b,x+1.1*sin(i*3.88),z+1.28*cos(i*3.88),R,winter);
 }
 for(let side of sides)for(let sign of sides){
   for(let k=0;k<5;k++){
     const outer=k<3,x=side*(outer?11.72+3.1*R():4.71+(k-3)*3.9+1.15*R()),z=sign*(outer?3.82+k*4.21+R():11.41+R()*3.92);
     fir(b,x,z,11.54+R()*10,R,winter,k%2===0);
     if(k%2!==0)b.block(x,z,.612,.612);
     grasses(b,x+.42,z-.42,1.24,R,7,false,winter);
     if(k%3===0) {
       tuft(b,x+.83,.62,z+.34,.893,.822,.798,R,winter?0xbdced7:autumn?0x945139:0x536b40,winter?'snow':'leaves');
       stone(b,x-.614,.004,z-.69,.758,.668,.834,winter?0xe4ecf8:0x6b736d,R);
     }
   }
 }
 // Close the forest skyline beyond the walkable bounds on the unconnected edges.
 for(const [dx,dz] of [[1,0],...(upper?[[0,1]]:lower?[[0,-1]]:[])]){
   const at=(s,d)=>[dx*d+dz*s,dz*d+dx*s];
   const [x,z]=at(0,31.99);floor(b,x,.009,z,32,32,moss,winter?'snow':'grass',8,8);
   for(let k=0;k<12;k++){
     const delta=-15.1+k*2.724;
     const [u,v]=at(delta,17.63+R()*.61);
     stone(b,u,-.08,v,1.34+R(),.58+R()*.97,1.08+R(),winter?0xe4ecf8:0x575f54,R);
     const [x1,z1]=at(delta+.36,19.22+R()*3.6);
     fir(b,x1,z1,13.79+R()*12,R,winter);
     if(!(k%2))fir(b,...at(delta+1.38,25.74+R()*4),21.43+R()*10,R,winter);
     const [x2,z2]=at(delta-.63,20.74+brush()*2.35);
     tuft(b,x2,1.28,z2,2.13,1.4+brush()*1.31,1.85,brush,winter?0x5d706b:0x425b40,'leaves');
     grasses(b,...at(delta,15.64),1.83,brush,5,false,winter);
   }
 }
 if(!car){
   const d=upper?1:-1;
   floor(b,31.99,.008,d*31.99,32,32,moss,winter?'snow':'grass',8,8);
   for(let i=0;i<5;i++)fir(b,19+brush()*5,d*(18+i*2.15),13+brush()*9,brush,winter);
 }
 // Bracken, sedges, toadstools and decaying limbs around the glade.
 if(!b.distant)for(let i=0;i<29;i++){
   const a=TAU*i/29,r=9.02+2.749*R(),x=sin(a)*r,z=cos(a)*r;
   if(abs(x)<2.54||abs(z)<2.54)continue;
   grasses(b,x,z,1.4,R,9,false,winter);
   if(!(i%3))ferns(b,x,z,R,winter);
   if(i%4===0) {
     const q=[x,.236,z],p=[x+(R()-.5)*2.48,.117,z+.69];
     limb(b,p,q,.143,.179,0x60422c,7);
     b.beam(...blend(p,q,.423),x+.45,.547,z+.53,.065,0x513829,5);
     if(!winter)for(let j=0;j<4;j++){
       const sx=x+.41+.43*R(),sz=z-.42+.56*R(),h=.093+R()*.16;
       b.cyl(sx,.018,sz,.034,.022,h,0xead7aa,5);b.ball(sx,h+.018,sz,.11,.066,.11,0xac562f,6);
     }
   }
 }
 if(car){
   carFrame(b,()=>{
     if(!b.distant)for(const s of sides)for(let i=0;i<24;i++){
       // Wheel ruts emerge from the bridleway and stop at the tyres.
       const p=(j,k,h=.019)=>[s*.635+.57*sin(j*.098)-.041*j+k*(.078+.013*cos(j)),h,-1.19-j*.335];
       b.quad(p(i,1),p(i,-1),p(i+.983,-1),p(i+.983,1),winter?0x92a7b5:0x574732,winter?'snow':'grass');
       if(!(i%2)){
         b.quad(p(i,.71,.023),p(i,-.85,.023),p(i+.13,-.85,.023),p(i+.196,.71,.023),winter?0x8395aa:0x493925);
       }
     }
     anglia(b,t.season);
     if(!b.distant)for(const s of sides)for(let i=0;i<15;i++){
       const x=s*(.82+R()*.842),z=-1.9+i*.298;
       if(s<0&&z>-.963&&z<.52)continue;
       grasses(b,x,z,.423+R()*.54,R,5,false,winter);
       if(i===9||i===13)ferns(b,x,z,R,winter);
     }
   });
 }else forestCreatures(b,id,t);
}
export function gladeMotion(b,id,t){
 if(t.distant)return;
 if(id==='anglia'){
   carFrame(b,()=>{
     const breath=.5+.5*sin(t.sec*1.117);
     for(const s of sides){
       b.glow(.57*s,.706,-1.982,.462+.093*breath,0xffd286,.46+.12*breath);
       b.glow(.636*s,.681,1.924,.193,0xfa4a21,.205+.12*breath);
     }
   });
 }else forestCreatureMotion(b,id,t);
 trailFlight(b,id,t)
}

// Local, fully 3D flutter. Wings hinge about the line of flight. The flock
// traces slow loops beside the trail, reducing to a speck before culling.
export function trailFlight(b,id,t){
 if(t.season==='winter'||t.weather==='storm'||t.weather==='rain'||t.weather==='snow')return;
 const woodland=id==='forest'||id==='deep'||id==='lair';
 const localTime=t.sec+(.73*b.ox+.07*b.oz);
 const day=Math.max(0,Math.min(1,((t.daylight??1)-.26)*2.65));
 if(!woodland&&day<1)for(let j=0;j<17;j++){
    const breath=.5+.5*sin(localTime*1.7+j*2.27);
    b.glow(6.16*sin(j*4.5)+.65*cos(t.sec+j),.55+1.44*(.5+.5*sin(t.sec*.471+j)),
      5.98*cos(j*.92)+.41*sin(j+t.sec*.423),.062+.075*breath,0xffdf8e,(1-day)*(.17+.71*breath))
 }
 if(!day||t.season==='autumn')return;
 const cam=b.cam;
 for(let i=0;i<4;i++){
   const j=localTime*(.63+.081*i)+i*4.63,turn=1.7*j;
   const x=(woodland?1.8+3.44*i:(i%2?1:-1)*(1.33+.34*i))+1.44*cos(j);
   const z=(woodland?(i%2?1.38:-1.38):-4.4+2.6*i)+.73*sin(turn);
   const y=.69+.32*sin(.78*j)+.108*sin(3.2*j);
   const distance=cam?Math.hypot(b.ox+x-cam.x,b.oz+z-cam.z):0;
   if(distance>=12)continue;
   const r=.077*day*min(1,(12-distance)*.24);
   const yaw=Math.atan2(-1.44*sin(j),1.241*cos(turn)),C=cos(yaw),S=sin(yaw);
   const beat=.29+.84*sin(35*t.sec+2.29*i+.64*sin(j));
   const p=(a,q,h=0)=>[x+r*(a*C+q*S),y+h*r,z+r*(q*C-a*S)];
   const front=p(0,.48),rear=p(0,-.54),centre=p(0,0);
   b.face(front,p(.07,0),rear,p(-.07,0),0x34292e);
   for(const d of sides){
     const wing=(a,q)=>p(d*a*cos(beat),q,a*sin(beat));
     const tip=wing(1,.76),edge=wing(.85,.084),tail=wing(.54,-.61);
     const color=i%2?0xf9ad48:0x90c7ff;
     b.face(front,wing(.78,.644),edge,centre,color);
     b.face(wing(.78,.644),tip,edge,null,0x4a3044);
     b.face(centre,edge,tail,rear,i%2?0xe67a30:0x5b8dd5);
   }
 }
}
