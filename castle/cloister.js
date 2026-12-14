// Stonework, handrails and suspended fittings. Geometry is in metres.
// Gallery: longitudinal X. Every stair frame points +Z uphill.
import {H} from './plan.js?v=32f04f4ded12';
import {PI,TAU,rng} from './mesh.js?v=32f04f4ded12';
const {sin,cos,min,max,abs,round}=Math;
const sides=[-1,1], brass=0xca9347, bright=0xf1c579, iron=0x40393a, oak=0x643723;
const silks=[0x493b51,0x2a4747,0x892537,0x234b72,0x693754,0x2e6365,0x7f392f,0x3e5171,0x9c3d38,0x59436e,0x2a5075];
const tint=m=>silks[m.f+1]||0x543247;
const scenes=['grounds','lake','hall','forest','courtyard','willow','library','astronomy','pitch','village','owlery','dorm'];
function colours(m){
 const below=m.f<=0,tower=!below&&(m.id.startsWith('east')||m.id==='north8'||m.f===9);
 const dorm=m.id==='westDorm'||m.id==='westGirls'||m.id==='westSpire';
 const hidden=m.id.startsWith('tapestry')||m.id==='secretLanding',head=m.id==='headStair';
 const timber=(m.id.startsWith('west')||hidden)&&!below;
 const study=!below&&!tower&&(m.id==='rise3'||m.id==='rise4'||m.id==='west3'||m.id==='west4');
 return {
  below,tower,timber,study,hidden,head,dorm,
  web:below?0x6c6c74:head?0x493c63:tower?0x506080:timber?0x654537:study?0x766252:0x93806c,
  rib:below?0x979181:timber?0x926446:tower?0xacaab7:0xc7ac88,
  edge:below?0x635956:timber?0xaf7b4c:tower?0xd4cad4:0xedd5aa,
  trim:below?0x786351:tower?0xcbaf78:brass,
  cloth:head?0x554475:dorm?0x942334:tower?0x263960:tint(m)
 }
}
// A pointed transverse arch. z runs from the springing to the ridge,
// with a nearly vertical tangent at the wall. Two mouldings share the curve.
const vaultPoint=(side,r,u,low,crest)=>[
 side*r*(1-.19*u-.81*u*u),low+(crest-low)*(1-(1-u)*(1-.67*u))
];
function blossom(b,x,y,z,c,scale=1){
 const r=scale;
 b.cyl(x,y-.1*r,z,.235*r,.31*r,.135*r,c.rib,8);
 for(let j=0;j<8;j++){
   const a=j*PI/4,l=a-.38,h=a+.38;
   const p=(k,w,d)=>[x+r*cos(k)*w,y-r*d,z+r*sin(k)*w];
   b.quad(p(a,.055,.171),p(l,.193,.139),p(a,.282,.062),p(h,.193,.139),j%2?c.trim:c.edge);
 }
 b.cyl(x,y-.23*r,z,.061*r,.132*r,.114*r,c.trim,6)
}
// An amber hexagonal lantern in a blackened bronze cage.
function lantern(b,x,top,z,drop,c,scale=1){
 const r=scale,y=top-drop,dark=c.below?0x272325:0x49332b;
 b.cyl(x,y+.51*r,z,.024,.024,drop-.5*r,iron,4);
 for(const k of [.32,.65])b.cyl(x,y+.51*r+k*(drop-.51*r),z,.052,.052,.05,c.trim,5);
 b.cyl(x,y-.387*r,z,.072*r,.298*r,.144*r,dark,6);
 b.cyl(x,y-.266*r,z,.311*r,.311*r,.052*r,c.trim,6);
 b.cyl(x,y-.223*r,z,.237*r,.233*r,.487*r,0xffd188,6,'',1);
 b.cyl(x,y+.249*r,z,.322*r,.322*r,.053*r,dark,6);
 b.cyl(x,y+.286*r,z,.345*r,.072*r,.237*r,c.trim,6);
 b.cyl(x,y+.485*r,z,.102*r,.049*r,.107*r,dark,6);
 b.cyl(x,y-.525*r,z,0,.097*r,.173*r,c.trim,6);
 for(let j=0;j<6;j++){
   const p=(a,h)=>[x+.24*r*sin(a),y+h*r,z+.24*r*cos(a)],a=j*PI/3;
   b.beam(...p(a,-.23),...p(a,.263),.022*r,dark,4);
   b.face(p(a,.26),p(a+.524,.098),p(a+PI/3,.26),null,dark)
 }
 for(let j=0;j<2;j++){
   const w=1.5*r,dx=j?0:w,dz=j?w:0;
   b.face([x-dx,y+w,z-dz],[x+dx,y+w,z+dz],[x+dx,y-w,z+dz],[x-dx,y-w,z-dz],0xffa34e,'halo',2,1,1,.62)
 }
 b.zone.lights?.push(b.global(x,y,z))
}
// A marble and brass border, including a compass medallion at stair heads.
function pavement(b,m,c){
 const X=m.w/2,depth=m.d/2;
 for(const s of sides){
   const strip=(z,w,h,col,tx='')=>b.quad([-X,h,s*z+w],[X,h,s*z+w],[X,h,s*z-w],[-X,h,s*z-w],col,tx,0,m.w/3,1);
   strip(1.46,.257,.01,c.below?0x373c42:0x55493f,'marble');
   strip(1.46,.203,.012,c.below?0x8a7d75:0xd0b697,'marble');
   strip(1.214,.017,.015,c.trim);
   strip(1.697,.017,.015,c.trim);
   const n=max(1,round(m.w/.85)),dx=m.w/n;
   for(let i=0;i<n;i++){
     const x=-X+(i+.5)*dx,z=1.46*s;
     b.quad([x-dx*.419,.018,z],[x,.018,z+.192],[x+dx*.419,.018,z],[x,.018,z-.192],i%2?c.cloth:0x474044);
     b.quad([x-.088,.019,z],[x,.019,z+.054],[x+.088,.019,z],[x,.019,z-.054],c.trim)
   }
 }
 for(const door of m.doors){
   if(door.axis!=='z'||door.other(m).type!=='ramp')continue;
   const x=door.x-m.x,z=Math.sign(door.z-m.z)*(depth-.862);
   const p=(i,r,y)=>[x+r*sin(i*PI/8),y,z+r*cos(i*PI/8)];
   for(let i=0;i<16;i++){
     b.face(p(i,.808,.026),p(i+1,.808,.026),p(i+1,.75,.026),p(i,.75,.026),c.trim);
     b.face(p(i,.755,.026),p(i+1,.755,.026),p(i+1,.625,.026),p(i,.625,.026),i%2?c.rib:0x453537);
     b.face(p(i,.625,.026),p(i+1,.625,.026),p(i,0,.026),null,c.cloth);
     const tip=j=>p(j,j%2?.196:j%4?.402:.608,.028);
     b.face(tip(i),tip(i+1),p(i,0,.028),null,i%2?0x99633b:bright)
   }
 }
}
// Bay spacing can change with the corridor. Raise ribs over stair labels,
// ogees and side passages so a new doorway never cuts through a bracket.
export function galleryDetails(b,m,t){
 if(buried(m))return shaftLanding(b,m);
 const c=colours(m),X=m.w/2,R=m.d/2,crest=6.374;
 const bays=max(2,round(m.w/(c.below?6.6:7.95))),step=m.w/bays;
 const clearance=(s,ax,bx)=>{
   let low=c.below?3.72:4.08;
   for(const d of m.doors){
     if(d.axis==='x'){
       if(abs(d.x-m.x-ax)<.45||abs(d.x-m.x-bx)<.45)low=max(low,d.w>4?5.65:4.71);
       continue
     }
     if((d.z-m.z)*s<=0)continue;
     const u=d.x-m.x,w=d.w/2+.66;
     if(u+w<ax||u-w>bx)continue;
     const extra=d.other(m).type==='ramp'?.98:d.w>4?.55:1.16;
     low=max(low,min(6.34,(d.w>6?5.85:d.w>4?5.3:4.25)+extra))
   }
   return low
 };
 pavement(b,m,c);
 for(const s of sides){
   if(c.below||c.hidden||m.doors.some(d=>d.axis==='x'&&(d.x-m.x)*s>0))continue;
   rose(b,s,s*(X-.01),4.49,0,c,.773);
 }
 // Quarter vault webs and transverse ribs set out at the bay divisions.
 for(let i=0;i<=bays;i++){
   const x=-X+step*i,from=max(-X,x-step),to=min(X,x+step);
   for(const s of sides){
     const low=clearance(s,from,to),next=clearance(s,x,min(X,to+step));
     const point=(u,X0=x,y=low)=>{const [z,h]=vaultPoint(s,R,u,y,crest);return [X0,h,z]};
     const free=clearance(s,x-.68,x+.68)<4.6;
     if(free&&i>0&&i<bays){
       const z=s*(R-.136);
       b.box(x,low-.067,z,.59,.162,.277,c.rib,0,'stone');
       b.box(x,low-.176,z,.485,.065,.285,c.trim);
       b.cyl(x,low-.447,z,.058,.222,.277,c.edge,6)
     }
     for(let j=0;j<5;j++){
       const u=j/5,v=(j+1)/5,a=point(u),q=point(v);
       if(i<bays)b.face(a,point(u,to,next),point(v,to,next),q,c.web,c.timber?'oak':'stone',0,step/3,.277,.72+j*.057);
       if(i>0&&i<bays){
         b.beam(...a,...q,.149,c.rib,5);
         b.beam(a[0],a[1]-.122,a[2],q[0],q[1]-.122,q[2],.043,c.edge,4)
       }
       if(i>=bays)continue;
       for(const d of sides){
         const cross=k=>{
           const f=(d<0?0:1)-d*(k*.45+k*k*.55)*.5;
           const p=point(k,x+f*step,low*(1-f)+next*f);p[1]-=.045;return p
         };
         b.beam(...cross(u),...cross(v),.086,c.rib,4);
         // An extra tierceron rises from each corbel of the two main landings.
         if((m.id==='level1'||m.id==='level2')&&abs(x)<22){
           const short=k=>{
             const f=(d<0?0:1)-d*(k*.45+k*k*.55)*.25;
             const q=point(k,x+f*step,low*(1-f)+next*f);
             q[1]-=.034;
             return q
           };
           b.beam(...short(u),...short(v),.065,c.trim,5)
         }
       }
     }
   }
   if(i>0&&i<bays)blossom(b,x,crest-.14,0,c,.93);
   if(i===bays)break;
   const mid=x+step*.5;
   blossom(b,mid,crest-.09,0,c,1.23);
   if((m.id==='level1'||m.id==='level2')&&abs(x)<22){
     for(const d of sides)blossom(b,mid+d*step*.25,crest-.114,0,c,.796)
   }
   b.box(mid,crest-.038,0,step,.112,.129,c.trim);
   lantern(b,mid,crest-.3,0,c.below?2.74:2.06,c,c.below?.84:1.075)
 }
}


// Continuous handrails with turned newels, inset ribbons of ironwork, and
// Christmas icicles on the marble flight (Goblet of Fire, chapter 22).
function banister(b,m,c,s,t){
 const W=m.w*.5,L=m.d*.5,x=s*(W-.163),rail=c.timber?0x573221:c.below?iron:0x643827;
 const lift=z=>H*(z+L)/m.d;
 for(const [y,r,col] of [[1.072,.065,rail],[.959,.031,c.trim],[.283,.045,rail]])
   b.beam(x,y,-L,x,y+H,L,r,col,6);
 const count=14,gap=(m.d-.6)/count;
 for(let j=0;j<=count;j++){
   const z=-L+.3+j*gap,h=lift(z),post=j===0||j===count;
   if(post){
     b.box(x,h+.634,z,.238,1.232,.24,c.below?iron:oak,0,'oak');
     b.box(x,h+1.179,z,.275,.05,.275,brass);
     b.cyl(x,h+1.221,z,.151,.077,.157,c.edge,6);
     b.ball(x,h+1.422,z,.122,.159,.122,c.trim,5);
     b.cyl(x,h+1.536,z,.063,0,.104,bright,5)
   }else{
     b.cyl(x,h,z,.041,.038,1.06,c.below?iron:rail,5);
     b.cyl(x,h+.472,z,.089,.049,.21,c.rib,5);
     b.cyl(x,h+.692,z,.063,.063,.055,c.trim,5)
   }
   if(j===count)break;
   // Flatten the iron curls against the wall to pick up a fine brass highlight.
   const ribbon=(a,bw,q)=>{
     const p=(i,d)=>{
       const a=i*PI/6,zz=z+gap*(.5+(.454+d)*cos(a));
       const k=.618+(.301+d)*sin(a);
       return [x-.021*s,lift(zz)+k,zz]
     };
     b.quad(p(a,-bw),p(a+1,-bw),p(a+1,bw),p(a,bw),q)
   };
   if(c.below||c.timber){
     const zz=z+gap*.5;
     b.cyl(x,lift(zz)+.218,zz,.024,.031,.765,iron,4);
     b.cyl(x,lift(zz)+.51,zz,.024,.084,.102,c.trim,4);
     b.cyl(x,lift(zz)+.61,zz,.084,.024,.102,c.trim,4)
   }else{
     for(let i=0;i<12;i++)ribbon(i,.022,i%3===2?c.trim:iron);
     const zz=z+gap*.5,y=lift(zz);
     b.beam(x,y+.317,zz,x,y+.928,zz,.022,c.trim,4);
     b.cyl(x,y+.48,zz,0,.119,.14,c.trim,4);
     b.cyl(x,y+.62,zz,.119,0,.14,bright,4)
   }
 }
 if(m.id==='rise1'&&t?.season==='winter'){
   const rand=rng(s===1?14444:1229);
   for(let z=-L+.4;z<L-.42;z+=.09+rand()*.18){
     const y=lift(z)+1.054,h=.126+rand()**2*.51,r=.022+h*.059;
     const X=x-s*.058;
     b.cyl(X,y-h,z,0,r,h,0xb7d8ef,5,'',1);
     b.face([X-s*r,y-.022,z],[X-s*r*.6,y-.022,z+.019],[X-s*.008,y-.81*h,z],null,0xe4f9ff,'',1);
     if(h>.53)b.glow(X,y-h+.037,z,.157,0xbeddfc,.58)
   }
 }
}
function hungPicture(b,s,x,y,z,w,h,art,c){
 const plane=(delta,W,T,col,tx='',emit=0)=>{
   const u=x-delta*s;
   b.quad([u,y+T,z+s*W],[u,y+T,z-s*W],[u,y-T,z-s*W],[u,y-T,z+s*W],col,tx,emit)
 };
 plane(.019,w+.177,h+.177,0x36251e);
 plane(.027,w+.137,h+.137,c.trim);
 plane(.034,w+.063,h+.063,0x59321d);
 plane(.04,w+.025,h+.025,bright);
 plane(.044,w,h,0xe8d1ac,art.startsWith('$')?art.slice(1):'art:'+art,1);
 for(const d of sides){
   b.box(x-.076*s,y+d*(h+.118),z,.095,.046,w*2+.27,bright);
   b.box(x-.076*s,y,z+d*(w+.118),.095,h*2+.27,.046,bright);
   for(const u of sides){
     const Y=y+u*(h+.117),Z=z+d*(w+.118);
     b.ball(x-.113*s,Y,Z,.054,.089,.089,brass,4)
   }
 }
 // Swept crest and acorn over the centre of the picture.
 for(const d of sides){
   b.beam(x-.081*s,y+h+.184,z+d*w*.54,x-.081*s,y+h+.32,z,.04,c.trim,5)
 }
 b.cyl(x-.081*s,y+h+.143,z,.064,.123,.211,c.trim,5);
 b.cyl(x-.081*s,y+h+.355,z,.12,0,.127,c.edge,5)
}
// A round stained-glass window in the tower and a folio cupboard on the
// library flights. All recessed details stay inside the stair stringer.
function rose(b,s,x,y,z,c,r=.88){
 const X=x-.043*s;
 for(let i=0;i<24;i++){
   const p=(k,R)=>[X,y+sin(k*PI/12)*R,z+cos(k*PI/12)*R];
   b.quad(p(i,r),p(i+1,r),p(i+1,r+.16),p(i,r+.16),i%2?c.rib:c.edge);
   b.beam(...p(i,r+.187),...p(i+1,r+.187),.037,c.trim,4);
   // Crop the round glass to the masonry rather than leaving square corners.
   const start=b.raw.length;
   b.face(p(i,0),p(i,r),p(i+1,r),null,0xffede4,'rose',1);
   if(b.raw.length>start){
     const a=b.raw;
     a[start+3]=a[start+4]=.5;
     for(let j=0;j<2;j++){
       const angle=(i+j)*PI/12;
       a[start+13+j*10]=.5-s*.487*cos(angle);
       a[start+14+j*10]=.5-.487*sin(angle)
     }
   }
 }
}
function folios(b,s,x,y,z,c){
 const X=x-.04*s,w=1.22,h=1.09;
 b.quad([X,y+h,z+s*w],[X,y+h,z-s*w],[X,y-h,z-s*w],[X,y-h,z+s*w],0xf2dfbe,'books',0,1,1);
 for(let k=0;k<=5;k++){
   const Y=y+h-h*.4*k;
   b.box(X-.035*s,Y,z,.12,.07,2*w+.135,oak,0,'oak');
   b.box(X-.096*s,Y+.012,z,.03,.016,2*w+.131,c.trim)
 }
 for(const d of sides){
   b.box(X-.03*s,y,z+d*w,.13,2*h+.172,.127,oak,0,'oak');
   b.box(X-.11*s,y,z+d*w,.031,2*h+.18,.023,c.trim)
 }
}
// Recessed ironwork in the stone stair to the cellars. The dark backing
// closes each niche, so a glazed view of the grounds never appears below grade.
function alcove(b,s,x,y,z,c){
 const X=x-.036*s,R=.864,base=y-.937,top=y+.324;
 const span=(v,h)=>[X,h,z+v];
 b.quad(span(-R,top),span(R,top),span(R,base),span(-R,base),0x302e35,'stone');
 for(let i=0;i<12;i++){
   const p=(j,r)=>span(cos(j*PI/12)*r,top+sin(j*PI/12)*r);
   b.face(span(0,top),p(i,R),p(i+1,R),null,0x302e35);
   b.quad(p(i,R),p(i+1,R),p(i+1,R+.192),p(i,R+.192),i%2?c.rib:c.edge);
   b.beam(...p(i,R+.202),...p(i+1,R+.202),.047,c.trim,4)
 }
 for(let i=-3;i<=3;i++){
   const v=i*R*.25;
   b.cyl(X-.056*s,base,z+v,.027,.027,top-base+Math.sqrt(R*R-v*v),iron,4);
   for(const h of [base+.379,top])b.cyl(X-.097*s,h-.035,z+v,.046,.046,.07,c.trim,4)
 }
 for(const h of [base+.379,top])b.box(X-.085*s,h,z,.063,.073,R*2,iron);
 for(const d of sides){
   b.box(X-.029*s,(top+base)*.5,z+d*(R+.1),.135,top-base,.203,c.rib,0,'stone');
   b.box(X-.064*s,top,z+d*(R+.1),.193,.163,.349,c.edge,0,'stone')
 }
 b.box(X-.043*s,base,z,.253,.193,2.24,c.edge,0,'stone')
}
function torch(b,s,x,y,z,c){
 const X=x-.334*s,Y=y+.126;
 b.box(x-.064*s,y-.174,z,.095,.693,.221,iron);
 b.beam(x-.092*s,y-.41,z,X,y-.021,z,.044,c.trim,5);
 b.cyl(X,y-.116,z,.065,.192,.237,iron,6);
 b.cyl(X,Y,z,.193,.198,.058,c.trim,6);
 b.cyl(X,Y+.047,z,.138,.079,.278,0xffac3d,5,'',1);
 b.cyl(X,Y+.309,z,.078,0,.206,0xffd28a,5,'',1);
 b.cyl(X-.066*s,Y+.048,z,.085,0,.29,0xffffba,5,'',1);
 // A slotted bronze fire basket. Openings reveal the candle core.
 if(!c.below){
   for(let i=0;i<8;i++){
     const p=(a,r,h)=>[X+cos(a*PI/4)*r,Y+h,z+sin(a*PI/4)*r];
     b.quad(p(i,.197,.025),p(i+.29,.197,.025),p(i+.44,.237,.204),p(i,.229,.186),i%2?iron:c.trim);
     b.face(p(i,.229,.186),p(i+.44,.237,.204),p(i+.22,.24,.298),null,c.trim);
     b.quad(p(i,.232,.192),p(i+1,.232,.192),p(i+1,.232,.159),p(i,.232,.159),brass);
     if(i%2)b.face(p(i,.094,.206),p(i+1,.096,.205),p(i+.531,.151,.409),null,0xffec99,'',1)
   }
   b.cyl(X,y-.276,z,.021,.073,.188,brass,5)
 }
 b.glow(X-.076*s,Y+.229,z,1.096,0xff983e,.88);
 const wall=x-.015*s,r=1.71;
 b.face([wall,y+r,z-r],[wall,y+r,z+r],[wall,y-r,z+r],[wall,y-r,z-r],0xff9e43,'warm',2,1,1,.72)
}
function stairWalls(b,m,c){
 const W=m.w/2,L=m.d/2,angle=H/m.d,floor=z=>angle*(z+L);
 const stone=c.below?0x787676:c.tower?0x9b9aa4:c.timber?0x977a65:0xc3aca0;
 for(const s of sides){
   const x=s*(W-.008);
   function strip(Y,h,d,col,tx){
     const X=x-d*s;
     b.quad([X,H+Y+h,L],[X,Y+h,-L],[X,Y,-L],[X,H+Y,L],col,tx,0,m.d/3.8,h/3.8)
   }
   strip(-.112,6.635,0,stone,'stone');
   strip(.019,1.1,.011,c.below?0x504f50:0x6e4839,c.below?'stone':'oak');
   strip(1.121,.185,.011,c.below?0x776657:0x472a20,'oak');
   strip(1.159,.047,.016,c.trim);
   strip(4.97,.176,.016,c.rib,'stone');
   strip(4.938,.047,.024,c.trim);
   for(let j=-1;j<=1;j++){
     const z=j*4.38,y=floor(z)+3.138;
     if(m.id==='east0'){
       hungPicture(b,s,x,y,z,1.21,.938,j===0?'$apples':s*j>0?'$wine':'kitchen',c)
     }else if(c.dorm){
       if(j===0)hungPicture(b,s,x,y,z,.569,1.17,'$banner0',c);
       else hungPicture(b,s,x,y,z,1.29,.836,j*s>0?'pitch':s>0?'gryffindor':'lake',c)
     }else if(c.head){
       if(j===0)rose(b,s,x,y,z,c,.985);
       else folios(b,s,x,y,z,c)
     }else if(c.tower)rose(b,s,x,y,z,c);
     else if(c.hidden){
       for(const d of sides)b.beam(x-s*.035,y-1.92,z+1.73*d,x-s*.035,y+1.838,z+1.73*d,.113,0x4f301c,5)
     }else if(c.below)alcove(b,s,x,y,z,c);
     else if(c.study&&(j===0||s<0))folios(b,s,x,y,z,c);
     else{
       const art=scenes[(j+scenes.length+m.f*3+(s>0?5:0))%scenes.length];
       hungPicture(b,s,x,y,z,1.339,.827,art,c)
     }
   }
   for(const j of [-1,1]){
     const z=j*2.189;
     torch(b,s,x,floor(z)+2.12,z,c)
   }
 }
}

function stairRoof(b,m,c){
 const W=m.w/2,L=m.d/2;
 const floor=z=>H*(z+L)/m.d;
 const low=5.11,crest=6.446;
 const ceiling=(s,t,z)=>{
   const [x,h]=vaultPoint(s,W,t,low,crest);
   return [x,h+floor(z),z]
 };
 for(const s of sides){
   for(let j=0;j<5;j++){
     const v=j/5,u=(j+1)/5;
     b.face(ceiling(s,v,-L),ceiling(s,v,L),ceiling(s,u,L),ceiling(s,u,-L),c.web,c.timber?'oak':'stone',0,4,.18,.83+j*.039);
     for(let k=-1;k<=1;k++){
       const z=k*4.38,a=ceiling(s,v,z),q=ceiling(s,u,z);
       b.beam(...a,...q,.128,c.rib,5);
       b.beam(a[0],a[1]-.109,z,q[0],q[1]-.109,z,.034,c.edge,4)
     }
   }
   // Infill above the arch at both landings, including the corner of the gate.
   for(const z of [-L,L]){
     for(let j=0;j<5;j++){
       const a=ceiling(s,j/5,z),q=ceiling(s,(j+1)/5,z),Y=floor(z)+6.52;
       b.quad(a,q,[q[0],Y,z],[a[0],Y,z],c.rib,'stone',0,.118,.22)
     }
   }
 }
 // The central marble flights have diagonal ribs and gilded ridge bosses.
 // Trace their soffits with the same rising spring line as the ceiling.
 if(m.id.startsWith('rise')&&!c.below){
   for(const bay of [-1,1]){
     const mid=bay*2.19;
     blossom(b,0,floor(mid)+crest-.089,mid,c,.971);
     for(const s of sides)for(const d of sides){
       const diagonal=t=>{
         const z=mid+d*2.19*(1-.19*t-.81*t*t),q=ceiling(s,t,z);
         q[1]-=.037;return q
       };
       for(let j=0;j<6;j++){
         const a=diagonal(j/6),v=diagonal((j+1)/6);
         b.beam(...a,...v,.079,c.rib,6);
         a[1]-=.074;v[1]-=.074;
         b.beam(...a,...v,.024,c.trim,4)
       }
     }
   }
   for(let j=-1;j<=1;j++)for(const s of sides){
     const z=j*4.38,x=s*(W-.082),y=floor(z)+low;
     b.box(x,y-.069,z,.211,.129,.649,c.rib,0,'marble');
     b.box(x,y-.153,z,.204,.053,.64,brass);
     b.cyl(x,y-.401,z,.074,.187,.223,c.edge,6,'marble');
   }
 }
 b.beam(0,crest-.021,-L,0,crest-.021+H,L,.072,c.trim,5);
 for(const j of [-1,0,1]){
   const z=j*4.38,y=floor(z)+crest;
   blossom(b,0,y-.1,z,c);
   if(!j||c.tower)lantern(b,0,y-.262,z,c.tower?1.72:2.039,c,1)
 }
}
export function stairFlight(b,m,t){
 if(buried(m))return shaft(b,m);
 const c=colours(m),marble=!c.timber&&!c.tower&&(!c.below||m.id==='rise0');
 const principal=m.id==='rise1',count=40,h=H/count,going=m.d/count;
 const surface=marble?'marble':c.timber?'oak':'stone';
 const tread=marble?0xf5e5d7:c.timber?0xa1633c:c.below?0x888685:0xacaba8;
 const face=marble?0xb8a396:c.timber?0x54362b:c.below?0x5e5856:0x747076;
 const width=min(m.w*.266,1.495);
 // Forty 18 cm risers, 35 cm going at 14 m run. The smooth walking
 // surface stays within one riser of the stepped mesh throughout.
 for(let j=0;j<count;j++){
   const z=-m.d*.5+j*going,y=h*(j+1),w=m.w*.5;
   if(m.id==='tapestryTop'&&j===19){
     // The gap is visible from above and below. The continuous walking
     // surface lets the visitor step over it without a jump control.
     b.quad([-w,y-.44,z+going],[w,y-.44,z+going],[w,y-.44,z],[-w,y-.44,z],0x161112);
     b.quad([-w,y,z+going],[w,y,z+going],[w,y-.44,z+going],[-w,y-.44,z+going],0x211921);
     b.quad([-w,y-h,z],[w,y-h,z],[w,y-.44,z],[-w,y-.44,z],0x221817);
     for(const d of sides){
       b.box(w*.743*d,y-.061,z+going*.5,w*.51,.122,going,0x673e22,0,'oak');
       for(let n=0;n<7;n++){
         const len=.08+.123*(.5+.5*sin(n*3.7+d)),width=.051;
         b.box((w*.495-len*.395)*d,y-.029,z+n*.048+.023,len,.061,width,0x925b39,n*.013, 'oak')
       }
     }
     continue
   }
   b.quad([-w,y,z+going],[w,y,z+going],[w,y,z],[-w,y,z],tread,surface,0,m.w/3.2,.14);
   b.quad([-w,y,z],[w,y,z],[w,y-h-.001,z],[-w,y-h-.001,z],face,surface,0,m.w/3.2,.08);
   b.box(0,y-.023,z+.015,m.w,.048,.046,marble?0xd4c2a7:c.tower?0x9996a0:c.edge);
   if((marble||c.dorm)&&!c.below){
     const start=b.raw.length,v=j*.125;
     b.quad([-width,y+.008,z+going],[width,y+.008,z+going],[width,y+.008,z-.017],[-width,y+.008,z-.017],c.cloth,'rug',0,1,.084);
     b.quad([-width,y+.008,z-.017],[width,y+.008,z-.017],[width,y-h+.008,z-.017],[-width,y-h+.008,z-.017],c.cloth,'rug',0,1,.041);
     for(let i=start+4;i<b.raw.length;i+=10)b.raw[i]+=v+(i<start+60?0:.084);
     for(const s of sides){
       const x=s*(width+.032);
       b.box(x,y+.006,z+.5*going,.037,.017,going+.006,c.trim);
       b.box(x,y-h/2,z-.015,.037,h,.014,c.trim)
     }
     if(principal){
       // Banded marble risers. Thin tesserae stay behind the carpet edges.
       for(const s of sides){
         const X=u=>s*(width+.214+(w-width-.477)*u);
         const v=(u,h)=>[X(u),y-h,z-.008];
         if(j%4!==3)continue;
         b.quad(v(0,.058),v(1,.058),v(1,.147),v(0,.147),0xa3815d,'marble');
         for(let i=0;i<5;i++){
           const q=i/5;
           b.quad(v(q,.102),v(q+.1,.06),v(q+.2,.102),v(q+.1,.146),i%2?c.rib:bright)
         }
       }
       b.beam(-width-.119,y-h+.037,z-.041,width+.119,y-h+.037,z-.041,.022,brass,5);
       for(const s of sides){
         b.box(s*(width+.118),y-.111,z-.038,.157,.104,.076,brass);
         b.cyl(s*(width+.118),y-.156,z-.081,.038,.038,.09,bright,5)
       }
     }
   }else{
     const blocks=max(3,round(m.w/1.116)),span=m.w/blocks;
     for(let i=1;i<blocks;i++){
       const x=(i+(j%2?-.36:.18))*span-w;
       b.quad([x-.009,y+.002,z+going],[x+.009,y+.002,z+going],[x+.009,y+.002,z],[x-.009,y+.002,z],face)
     }
   }
 }
 stairWalls(b,m,c);
 for(const s of sides)banister(b,m,c,s,t);
 stairRoof(b,m,c)
}

// The book entrances are a drop through a trapdoor (I.16) and a chute
// from the bathroom (II.16). These accessible sloping representations
// use the same end thresholds as a flight, but no treads or handrails.
function buried(m){return m.underground||/^(drain|vault)/.test(m.id)}
function rootlet(b,r,x,y,z,width,reach){
 let X=x,Y=y,Z=z;
 const phase=r()*TAU,lean=(r()-.5)*.44;
 for(let j=1;j<=8;j++){
   const f=j/8,u=x+.113*(sin(phase+f*8)-sin(phase))+lean*f,v=y-reach*f,w=z+.09*cos(phase+f*7);
   b.beam(X,Y,Z,u,v,w,width*(1-.85*f),j%2?0x4a392a:0x443e2f,5);
   if(j===3||j===5)b.beam(X,Y,Z,X+(r()-.5)*.5,Y-.35*r()-.12,Z+.22,width*.23,0x4e4938,4);
   X=u;Y=v;Z=w
 }
}
function shaft(b,m){
 const wet=m.id.startsWith('drain'),r=rng(4016+m.f*127+(wet?379:0));
 const W=m.w*.5,L=m.d*.5,at=z=>H*(z+L)/m.d,N=22,M=wet?10:19;
 const arch=(i,inset=0)=>{
   if(i===0||i===N)return [(W-inset)*(i?-1:1),0];
   const a=(i-1)*PI/(N-2);
   return [cos(a)*(W-inset),1.36+sin(a)*(1.87-inset)]
 };
 const wall=wet?'metal':'rock',tone=wet?0x52625f:0x6e6158;
 let row;
 for(let k=0;k<=M;k++){
   const prev=row,z=(k/M-.5)*m.d,y=at(z);
   row=[];
   for(let i=0;i<=N;i++){
     const [x,h]=arch(i,wet||!i||i===N||!k||k===M?0:.221*r());
     const v=[x,y+h,z];row.push(v);
     if(k&&i){
       const light=wet?.66+.228*cos(k*1.2)+.12*sin(.74*i):.59+r()*.4;
       b.face(prev[i-1],prev[i],row[i],row[i-1],tone,wall,0,.219,.52,light)
     }
   }
   if(k&&wet&&k%2===1){
     const q=(j,shift,rad)=>{
       const [x,h]=arch(j,rad);return [x,y+h+shift*H/m.d,z+shift]
     };
     for(let i=0;i<N;i++){
       for(const [a,d,A,D,col] of [[-.15,0,-.09,.093,0x76584b],[-.09,.093,.09,.093,0x433e3b],[.09,.093,.15,0,0x725648]]){
         b.quad(q(i,a,d),q(i+1,a,d),q(i+1,A,D),q(i,A,D),col,'metal')
       }
       if(i%2===1){
         const p=q(i,0,.111);
         b.ball(...p,.044,.044,.048,0x988167,4)
       }
     }
   }
   if(!k||k===M){
     for(let i=1;i<N-1;i++){
       const a=row[i],p=row[i+1],h=y+6.52,Z=z+(k?-.004:.004);
       b.quad([a[0],h,Z],[p[0],h,Z],[p[0],p[1],Z],[a[0],a[1],Z],tone,wall,0,.136,1.072);
       b.beam(...a,...p,.054,wet?0x493c34:0x493f39,5)
     }
   }
 }
 b.quad([-W,H,L],[W,H,L],[W,0,-L],[-W,0,-L],wet?0x455650:0x53453e,wet?'stone':'rock',0,1.33,5.7);
 for(const s of sides){
   if(wet){
     const x=s*(W-.026);
     b.beam(x,.166,-L,x,H+.166,L,.124,0x384440,7);
     b.beam(x,.233,-L,x,H+.233,L,.065,0x64645b,6);
     // Branch pipes at differing levels on either side of the chute.
     for(let j=0;j<3;j++){
       const z=-5+j*4+(s>0?1:0),y=at(z)+1.018;
       const p=(n,R,d)=>[s*(W-d),y+R*sin(n*PI/8),z+R*cos(n*PI/8)];
       for(let n=0;n<16;n++){
         b.quad(p(n,.461,.004),p(n+1,.461,.004),p(n+1,.412,.127),p(n,.412,.127),0x74604c);
         b.quad(p(n,.413,.127),p(n+1,.413,.127),p(n+1,.326,.128),p(n,.326,.128),0x48413b);
         b.face(p(n,.33,.125),p(n+1,.33,.125),p(n,0,.123),null,0x0c1717)
       }
     }
   }else{
     for(let i=0;i<12;i++){
       const z=(r()-.5)*12.8,x=s*(.18+r()*1.2),y=at(z)+1.46+1.87*Math.sqrt(1-(x/W)**2);
       rootlet(b,r,x,y,z,.043+.056*r(),.33+r()*(abs(x)>1.1?1.23:.63));
     }
   }
 }
 for(let i=0;i<(wet?36:24);i++){
   const x=(r()-.5)*(W*2-.69),z=(r()-.5)*13.42;
   if(wet){
     const width=.012+.091*r(),len=.075+.41*r(),col=r()>.71?0x586f63:0x364d47;
     const g=j=>[x+width*cos(j),at(z+len*sin(j))+.008,z+len*sin(j)];
     for(let j=0;j<8;j++)b.face(g(j*PI/4),g((j+1)*PI/4),[x,at(z)+.008,z],null,col)
   }else if(abs(x)>W*.55){
     const k=.08+.085*r();
     b.ball(x,at(z),z,k*1.26,k*.84,k,0x786957,4)
   }
 }
}
function shaftLanding(b,m){
 const wet=m.id.startsWith('drain'),X=m.w/2,Z=m.d/2;
 const r=rng(m.f*123+619),tone=wet?0x455754:0x53483e;
 b.quad([-X,.031,Z],[X,.031,Z],[X,.031,-Z],[-X,.031,-Z],tone,wet?'stone':'rock',0,m.w/3,m.d/3);
 // Only the two mouths on the same long wall connect to other zones.
 // Close the remainder, even along the high side of an ascending shaft.
 const wall=wet?'stone':'rock';
 for(const s of sides){
   const x=s*(X-.008),z=s*(Z-.009);
   b.quad([x,5.12,-Z],[x,5.12,Z],[x,0,Z],[x,0,-Z],tone,wall,0,1.77,1.434);
   const panel=(a,d)=>{
     if(d<=a)return;
     b.quad([a,5.12,z],[d,5.12,z],[d,0,z],[a,0,z],tone,wall,0,(d-a)/3.7,1.434);
     b.box((a+d)/2,.101,z-s*.039,d-a,.19,.11,wet?0x333c39:0x4f4741,0,wall)
   };
   const doors=m.doors.filter(d=>d.axis==='z'&&s*(d.z-m.z)>0).sort((a,b)=>a.x-b.x);
   let edge=-X;
   for(const d of doors){
     const cx=d.x-m.x,radius=d.w*.5;
     panel(edge,cx-radius);
     edge=cx+radius;
     const p=(j,inset=0)=>{
       const a=j*PI/20;
       return [cx+(radius+inset)*cos(a),1.36+(1.67+inset)*sin(a),z-.033*s]
     };
     const rim=wet?0x6d5542:0x635546;
     for(let j=0;j<20;j++){
       const A=p(j),B=p(j+1);
       b.quad([A[0],5.12,z],[B[0],5.12,z],B,A,tone,wall,0,.077,.648);
       b.beam(...A,...B,.086,rim,6);
       if(wet)b.ball(...p(j,.015),.056,.056,.097,0x877967,4)
     }
     for(const side of sides){
       const X=cx+radius*side;
       b.beam(X,0,z-.033*s,X,1.366,z-.033*s,.086,rim,6)
     }
   }
   panel(edge,X);
 }
 for(const s of sides){
   for(let j=0;j<6;j++){
     const p=(u,x)=>{
       const a=PI*u/12;
       return [x,3.48+1.505*sin(a),Z*s*cos(a)]
     };
     b.quad(p(j,-X),p(j+1,-X),p(j+1,X),p(j,X),tone,wet?'metal':'rock',0,.561,m.w/3);
     for(let i=-2;i<=2;i++){
       const x=i*X*.419;
       b.beam(...p(j,x),...p(j+1,x),wet?.118:.163,wet?0x625143:0x675648,6);
     }
   }
   for(let i=-2;i<=2;i++){
     const x=i*X*.419;
     if(m.doors.some(d=>(d.z-m.z)*s>0&&abs(d.x-m.x-x)<d.w*.5+.31))continue;
     b.beam(x,0,Z*s,x,3.48,Z*s,wet?.118:.163,wet?0x625143:0x675648,6)
   }
   if(wet){
     for(const y of [.66,1.09,1.419]){
       const x=s*(X-.24);
       b.beam(x,y,-Z,x,y,Z,y===.66?.215:.114,0x635548,8);
       for(let j=-2;j<=2;j++)b.beam(x,y,j-.076,x,y,j+.076,y===.66?.26:.149,0x39352f,8)
     }
   }else{
     for(let k=0;k<6;k++){
       const x=s*(k+r())/6*(X-.26),z=(r()-.5)*4.66;
       rootlet(b,r,x,5.06-.65*(z/Z)**2,z,.055+.102*r(),1.06+r()*1.25)
     }
   }
 }
}
