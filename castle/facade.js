import {escutcheon} from './joinery.js?v=32f04f4ded12';
// South face of the castle. The open door at x=0, z=0 has the
// same five-metre span as the vestibule. Dimensions are interpretive.
const {sin,cos,PI,hypot,abs}=Math, TAU=2*PI, sides=[-1,1];
const pier=0xd7c4b5, trim=0xbba999, shadow=0x605668, lead=0x242536,
      slate=0x36415d, copper=0xb47b3f, gilt=0xffcf77, chalk=0xe8d4b1;
export function facade(b,t){
 const winter=t.season==='winter',frost=winter?0xe2edf7:trim, cap=winter?0xafbed2:slate;
 const rect=(x,y,z,w,h,c,tx='',e=0)=>b.quad([x-w/2,y+h,z],[x+w/2,y+h,z],[x+w/2,y,z],[x-w/2,y,z],c,tx,e);
 const line=(x,y,X,Y,z,w,c,light=0)=>{
   const d=w*.5/(hypot(x-X,y-Y)||1),u=(Y-y)*d,v=(x-X)*d;
   b.quad([x+u,y+v,z],[X+u,Y+v,z],[X-u,Y-v,z],[x-u,y-v,z],c,'',light);
 };
 // Small cones and mouldings share an open profile to avoid buried caps.
 function band(x,y,z,r,R,h,c,n=6,tx=''){
   function at(i,k,H){const a=TAU*i/n;return [x+k*sin(a),H,z-k*cos(a)]}
   for(let i=0;i<n;i++){
    const k=.86+.17*cos(TAU*(i+.5)/n+.68);
    b.face(at(i,r,y),at(i+1,r,y),at(i+1,R,y+h),R?at(i,R,y+h):null,c,tx,0,1,1,k);
   }
 }
 function spire(x,y,z,r,h,col=cap){
   band(x,y,z,r,r*.69,h*.115,col,6,'slate');
   band(x,y+h*.115,z,r*.69,0,h*.885,slate,6,'slate');
   if(r>.8)band(x,y+h*.935,z,r*.073,0,h*.239,gilt,4);
 }
 // Slender pointed lights cut into the walls. A dark reveal and offset
 // sill keep the mullions distinct even when seen obliquely.
 function slit(x,y,z,w,h,bright,close=false){
   const a=w*.5,k=h-w*.72;
   if(close)rect(x,y,z,w+.24,k,lead);
   rect(x,y+.07,z-.016,w,k-.04,bright?0xffedb8:0x546579,'litPane',bright?1:0);
   b.face([x-a,y+k,z-.016],[x,y+h,z-.016],[x+a,y+k,z-.016],null,bright?0xffe2a0:0x5c6d8a,'litPane',bright?1:0);
   if(close)for(let s of sides)line(x+s*(a+.06),y+k-.04,x,y+h+.07,z-.04,.12,shadow);
   if(close){
    rect(x,y,z-.052,.074,k+.18,lead);
    for(let s of sides)rect(x+s*(a+.16),y,z-.08,.07,k,trim);
    rect(x,y-.106,z-.13,w+.48,.132,frost);
    b.quad([x-a-.24,y-.10,z-.13],[x+a+.24,y-.10,z-.13],[x+a+.24,y-.10,z+.02],[x-a-.24,y-.10,z+.02],shadow)
   }else rect(x,y-.07,z-.028,w+.44,.085,frost)
 }
 // Wall segment with stone courses of a constant physical size,
 // independent of the height or number of sides of the tower.
 function tower(x,z,r,h,start=0,ornate=false){
   const n=r>7?14:ornate?10:8,da=TAU/n,side=sin(da*.5)*2,edge=cos(da*.5);
   function course(Y,H,R,S,C,T='stone'){
    for(let i=0;i<n;i++){
     const a=i*da,u=a-da*.5,v=a+da*.5;
     const pt=(rad,y,theta)=>[x+rad*sin(theta),y,z-rad*cos(theta)];
     b.face(pt(S,Y+H,u),pt(S,Y+H,v),pt(R,Y,v),pt(R,Y,u),C,T,0,Math.max(.6,side*R/4),Math.max(.23,H/4),.82+.18*cos(a+.91));
    }
   }
   if(!start){
    course(-.1,1.45,r*1.05,r*1.05,0x948583);
    course(1.35,.48,r*1.05,r,pier);
    course(1.83,h-3.26,r,r,0xd8c7bb);
   }else course(start,h-1.43-start,r,r,0xd1bfb2);
   course(h-1.43,.61,r,r*1.102,shadow);
   course(h-.82,.9,r*1.102,r*1.102,pier);
   course(h+.08,.22,r*1.102,r*1.16,frost,'marble');
   // Sunlit and shaded roof slopes alternate with accumulated snow.
   course(h+.30,.39,r*1.16,r*1.17,lead,'slate');
   course(h+.69,1.08,r*1.17,r*.82,cap,'slate');
   const rise=r>7?14.42:r*3.19;
   course(h+1.77,rise*.423,r*.82,r*.46,winter?0x667894:0x344060,'slate');
   course(h+1.77+rise*.423,.21,r*.475,r*.45,cap,'slate');
   const peak=h+1.98+rise;
   course(h+1.98+rise*.423,rise*.577,r*.45,.041,slate,'slate');
   band(x,peak-.55,z,.105,.026,2.21,copper,5);
   if(h>28&&(!start||(r>7&&z<60))){
     for(let i=1;i<4;i++){
       const y=h-7.2*i;if(y<start+1)break;
       course(y-.164,.124,r,r+.184,shadow);
       course(y-.04,.152,r+.172,r+.172,trim,'marble');
       course(y+.112,.12,r+.184,r,frost,'marble');
     }
   }
   if(r>7&&z<60){
     // Pointed bartizans mark the projecting circular classroom.
     for(let j=0;j<7;j++){
       const a=TAU*(j+.5)/7,X=x+sin(a)*r*.986,Z=z-cos(a)*r*.986;
       band(X,h-9.64,Z,.135,.862,1.24,shadow,6,'stone');
       band(X,h-8.4,Z,.862,1.035,9.57,trim,6,'stone');
       band(X,h+1.17,Z,1.035,1.29,.335,frost,6);
       spire(X,h+1.505,Z,1.372,6.63)
     }
   }
   if(ornate){
     b.ball(x,peak+.23,z,.24,.29,.24,gilt,4);
     // Flat bronze weather vanes sit on metal stems, clear of the slate.
     const pennant=(t,k)=>[x+t*2.54,peak+1.61-.28*sin(t*5)-k*(.84-.65*t),z+.22*sin(t*6)];
     for(let i=0;i<4;i++){
       const u=i/4,v=(i+1)/4;
       b.quad(pennant(u,0),pennant(v,0),pennant(v,1),pennant(u,1),i%2?0xca8240:gilt,'metal')
     }
     for(let i=0;i<n;i++){
       const a=i*da-da/2;
       const e=(r,y,k)=>[x+r*sin(a+k),y,z-r*cos(a+k)];
       for(const s of sides){
         b.face(e(r*.824,h+1.77,s*.021),e(.058,peak,0),e(r*.853,h+1.77,0),null,s===1?0x8c9599:lead)
       }
     }
   }
   if(ornate){
    for(let j=0;j<4;j++){
     const a=PI*j/2+.78,X=x+sin(a)*r*.89,Z=z-cos(a)*r*.89;
     band(X,h-r*1.6,Z,.3,r*.26,1.5,r<4?trim:pier,6,'stone');
     band(X,h-r*1.6+1.5,Z,r*.26,r*.26,r*2.03,0xd6c3af,6,'stone');
     spire(X,h+r*.43+1.5,Z,r*.36,r*1.38);
    }
   }
   for(let i=0;i<n;i++){
    const a=i*da,d=r*edge;
    if(cos(a)<-.4&&x<60)continue;
    if(x>=60&&sin(a)<-.4)continue;
    b.frame(x+d*sin(a),0,z-d*cos(a),-a);
    if(ornate&&!start){
      const q=r*side;
      for(let s of sides){
       rect(q*.251*s,h-1.78,-.312,.357,.66,0x8d7866);
       rect(q*.251*s,h-1.58,-.338,.437,.472,pier)
      }
    }
    const w=r>7?1.396:Math.min(1.12,r*.248);
    for(let y=h-5.17,j=0;y>start+1.2;y-=7.2,j++){
     if(j&&((start&&r<7)||(i%2===j%2&&j!==1&&abs(x)>11)))continue;
     if(abs(x)<11&&y<14&&i!==0)continue;
     slit(0,y,-.037,w,j===0?3:2.32,(j+i)%4!==3,j===0&&((start===0&&abs(x)<48)||r>7&&z<60))
    }
    if(!start&&r>3){
      if(abs(x)<11&&i===0){
       for(let s of sides){
         const u=s*.865;
         b.box(u,7.75,-.122,.19,11.4,.24,trim,0,'stone');
         b.box(u,2.129,-.187,.348,.62,.385,frost);
         b.box(u,13.31,-.17,.311,.298,.354,0xc8a876);
         b.box(u,6.95,-.139,.279,.18,.324,shadow)
       }
      }
      rect(0,1.32,-r*.054,side*r,.12,shadow);
      rect(0,1.678,-r*.04,side*r,.086,trim);
    }
   }
   b.frame(0,0,0);
 }
 function roof(x,y,z,w,d,h,col=slate){
   const a=x-w*.5,k=x+w*.5;
   for(let s of sides){
    const edge=z+s*d/2;
    b.quad([a,y+h,z],[k,y+h,z],[k,y,edge],[a,y,edge],s>0?col:winter?0x798ba6:col,'slate',0,w/3.8,h/3.3);
    b.face([x+s*w/2,y+h,z],[x+s*w/2,y,z+d/2],[x+s*w/2,y,z-d/2],null,pier,'stone',0,d/4,h/4)
   }
   b.box(x,y+h,z,w+.14,.2,.27,frost)
 }
 // A roof vent or a pair of chimney pots, with their shafts embedded in
 // the ridge instead of attached to the front wall.
 function stacks(x,y,z,pair){
   b.box(x,y-1.4,z,pair?1.68:1.03,6.8,1.21,0x927265,0,'stone');
   b.box(x,y+1.8,z,pair?1.93:1.31,.43,1.5,shadow);
   b.box(x,y+2.04,z,pair?2.03:1.42,.2,1.61,frost);
   for(let j=0;j<=(pair?1:0);j++){
     const u=pair?x+.41*(j*2-1):x;
     band(u,y+2.13,z,.27,.226,.73,0x92553e,6);
     band(u,y+2.86,z,.28,.28,.15,0x6c453a,6)
   }
 }
 function dormer(x,y,z,w=2.64){
   const h=w*.83,r=w*.61,X=w*.5;
   b.box(x,y+h*.485,z+1.99,w,h*1.067,4.06,0xbda996,0,'stone');
   b.face([x-X,y+h,z-.055],[x,y+h+r,z-.055],[x+X,y+h,z-.055],null,pier,'stone');
   for(let s of sides){
     b.quad([x,y+h+r,z-.38],[x,y+h+r,z+4.26],[x+s*(X+.21),y+h-.176,z+4.26],[x+s*(X+.21),y+h-.176,z-.38],s>0?slate:cap,'slate',0,1.3,1);
     line(x,y+h+r,x+s*(X+.23),y+h-.182,z-.404,.175,frost)
   }
   b.box(x,y+.06,z-.085,w+.21,.22,.46,trim);
   slit(x,y+.27,z-.092,w*.43,h+r*.39-.18,true);
   rect(x,y+.26,z-.147,.112,h+.111,trim);
   if(w>3)spire(x,y+h+r-.11,z-.22,.19,1.03)
 }
 // The courtyard windows sit on the same vertical module as the stair
 // landings. Weathered stone string courses cast a dark line below the lip.
 function range(x,z,w,h,foot,count,depth,rise,profile=0){
   b.box(x,(h+foot)*.5,z+depth*.5,w,h-foot,depth,profile===2?0xb39b85:0xc6b3a5,0,'stone');
   b.box(x,h-.83,z,w+.25,.31,.45,shadow);
   b.box(x,h-.46,z,w+.38,.48,.61,trim);
   b.box(x,h-.13,z,w+.58,.19,.82,frost);
   if(!foot){
    b.box(x,.74,z,w+.11,1.48,.85,0x887d80,0,'stone');
    b.box(x,1.45,z,w+.28,.21,1.05,trim)
   }
   const stride=w/count;
   // Only silhouette ornament is exposed on the rear gallery ranges.
   const high=foot>0;
   roof(x,h,z+depth*.5,w+.83,depth+1.15,rise,profile===2?0x494a5e:slate);
   for(let y=h-7.2;y>foot+1.4&&!high;y-=7.2){
     b.box(x,y-.113,z,w+.1,.225,.35,shadow);
     b.box(x,y+.072,z,w+.24,.147,.48,pier)
   }
   for(let i=0;i<count;i++){
    const X=x-w*.5+stride*(i+.5);
    if(high) {
      if(h>31&&i%3===1)dormer(X,h,z+.52,2.82);
      if(h>31)for(let s of sides)slit(X+s*.69,h-5.38,z-.055,.88,3.4,i%2===1);
      continue
    }
    if(i%4===1&&profile!==3)stacks(X,h+rise,z+depth*.5-.66,i%3!==1);
    else if((i+profile)%2===0)dormer(X,h,z+.51,profile===1?2.39:2.68);
    if(i){
     const u=X-stride*.5;
     b.box(u,(h+foot-1)*.5,z,.73,h-foot-1,1.08,pier,0,'stone');
     b.box(u,h-1.58,z,.91,.34,1.15,trim);
     if(!foot)for(let y=1.3;y<h-4;y+=7.2){
       b.box(u,y+.19,z-.206,.985,.36,1.06,0x9e8982,0,'stone');
       b.box(u,y+.44,z-.217,1.06,.155,1.16,frost);
     }
    }
    for(let j=0;j<8;j++){
     const y=h-5.44-j*7.2;
     if(y<foot+.87)break;
     if(!j&&profile===1&&!(i%2)){
       slit(X,y,z-.069,1.33,4.02,i%4===2,true);
       rect(X,y+1.45,z-.134,1.36,.125,pier);
     }else{
       const bright=(i+2*j+profile)%5!==1;
       for(let s of sides)slit(X+s*.73,y,z-.067,.988,j===0?3.73:3.21,bright,j===0&&z<5&&abs(X)<40);
       rect(X,y,z-.129,.14,j===0?3.27:2.54,pier);
       if(!foot)b.box(X,y-.117,z-.16,3.15,.183,.66,frost)
     }
    }
   }
 }
 // Three glazed facets of a projecting bay rest on a bracketed corbel.
 function oriel(x,z,y){
  const p=(i,v,Y)=>{
    const a=(i-1.5)*PI/3;
    return [x+1.875*v*sin(a),y+Y,z-1.875*v*cos(a)]
  };
  for(let i=0;i<3;i++){
   const front=(a,b0,v,h,c,t='',e=0)=>b.quad(p(i,b0,h),p(i+1,b0,h),p(i+1,a,v),p(i,a,v),c,t,e);
   front(.19,.75,-2.49,-1.04,0x776664,'stone');front(.75,.93,-1.04,-.31,trim,'stone');
   front(.93,1.12,-.31,-.196,shadow);front(1.12,1.12,-.196,.18,frost);
   front(1,1,.183,5.25,0xffda9a,'litPane',1);
   for(let j=0;j<=2;j++){
     const a=p(i,1,.14),v=p(i+1,1,.14),u=a.map((q,k)=>q+(v[k]-q)*j/3);
     b.beam(...u,u[0],y+5.29,u[2],j===0?.135:.066,pier,5);
   }
   for(const Y of [1.15,3.83])front(1.076,1.076,Y,Y+.17,trim);
   front(1.04,1.13,5.23,5.46,shadow);front(1.13,1.13,5.46,5.72,frost);
   b.face(p(i,1.17,5.72),p(i+1,1.17,5.72),[x,y+9.05,z],null,cap,'slate');
  }
 }
 // Gothic arch with its reveal modelled between concentric profiles.
 function arch(x,y,z,w,h,rise,width,c,depth=.2,n=7){
   const k=y+h-rise;
   for(let s of sides){
    function p(i,r,front){
      const f=i/n;
      return [x+s*(w*.5+r)*(1-f*f)*(1+.22*f*f),k+(rise+r)*f,z-front];
    }
    b.box(x+s*(w+width)*.5,(y+k)*.5,z-depth*.5,width,k-y,depth,c);
    for(let i=0;i<n;i++){
     b.quad(p(i,0,depth),p(i+1,0,depth),p(i+1,width,depth),p(i,width,depth),i%3===0?c:trim);
     b.quad(p(i,0,0),p(i+1,0,0),p(i+1,0,depth),p(i,0,depth),shadow);
     b.quad(p(i,width,0),p(i+1,width,0),p(i+1,width,depth),p(i,width,depth),c)
    }
   }
 }
 function circle(x,y,z,r,thick,c,count=24,inner=0){
   for(let i=0;i<count;i++){
    const p=(j,t)=>[x+sin((j+i)*TAU/count)*t,y+cos((j+i)*TAU/count)*t,z];
    b.quad(p(0,r),p(1,r),p(1,r-thick),p(0,r-thick),c);
    if(inner)b.face([x,y,z+.011],p(0,r-thick),p(1,r-thick),null,inner,'',1,1,1,.8)
   }
 }
 function rosette(x,y,z,r){
   // Radial stained-glass petals with gold tracery and a stone surround.
   const N=12,step=TAU/N;
   circle(x,y,z,r,.18*r,trim,36,0x372d47);
   circle(x,y,z-.018,r*.965,.055*r,lead,36);
   circle(x,y,z-.038,r*.934,.035*r,chalk,36);
   circle(x,y,z-.054,r*.844,.027*r,gilt,36);
   const at=(a,d,D=0)=>[x+r*d*sin(a),y+r*d*cos(a),z-D];
   for(let i=0;i<N;i++){
    const a=i*step;
    const C=[0x3da8d9,0xe79633,0x9d6bb5,0xa3233d][i%4];
    for(let s of sides){
     b.quad(at(a,.22,.079),at(a+s*.155,.556,.079),at(a+s*.124,.67,.079),at(a,.78,.079),C,'',1);
     const u=at(a,.21),v=at(a+s*.16,.558),w=at(a+s*.12,.68),e=at(a,.78);
     line(...u.slice(0,2),...v.slice(0,2),z-.088,r*.023,gilt);
     line(...v.slice(0,2),...w.slice(0,2),z-.089,r*.025,chalk);
     line(...w.slice(0,2),...e.slice(0,2),z-.09,r*.025,chalk);
    }
    const [u,v]=at(a+step*.5,.727);
    circle(u,v,z-.101,r*.066,r*.019,copper,6,0xc47653);
    const [x1,y1]=at(a,.43),[x2,y2]=at(a,.63);
    for(let s of sides){
      const [xx,yy]=at(a+s*.107,.544);
      b.face([x1,y1,z-.1],[xx,yy,z-.1],[x2,y2,z-.1],null,[0x9ce3f2,0xffdb83,0xd6aaf0,0xed846e][i%4],'',1)
    }
    const [u1,v1]=at(a-.159,.552),[u2,v2]=at(a+.159,.552);
    line(u1,v1,u2,v2,z-.102,r*.013,lead)
   }
   circle(x,y,z-.122,r*.271,r*.042,gilt,18,0x82395d);
   for(let k=0;k<8;k++){
    const a=k*TAU/8;b.face(at(a-.32,.076,.144),at(a,.226,.144),at(a+.32,.076,.144),null,gilt,'',1)
   }
   circle(x,y,z-.16,r*.086,r*.019,gilt,12,0xffec93)
 }
 // Eight equal six-metre bays. The glass starts and ends at the
 // elevations of the Hall's interior lancets. The bars are modelled
 // separately from the coloured quarries so they stand out at night.
 function chapel(x){
   const y=3.22,z=-.11,w=3.55,h=9.94,top=y+h;
   b.quad([x-w*.5,top-2,z],[x+w*.5,top-2,z],[x+w*.5,y,z],[x-w*.5,y,z],0xffeabb,'litPane',1);
   b.face([x-w*.5,top-2,z],[x,top,z],[x+w*.5,top-2,z],null,0xf2cc8c,'litPane',1);
   arch(x,y,z,w,h,2.33,.228,pier,.32,6);
   for(let i=-1;i<=1;i++){
    const u=x+i*w/3,H=top-2.56-abs(i)*.43;
    for(let s of sides){
     const v=u+s*w/6;
     if(i!==-1&&s===-1)b.box(v,(y+H)*.5,z-.103,.119,H-y,.229,pier);
     const elbow=v-s*.117;
     line(v,H-.01,elbow,H+.479,z-.215,.123,pier);
     line(elbow,H+.479,u,H+.912,z-.215,.123,pier)
    }
   }
   for(let j=1;j<=3;j++)rect(x,y+j*1.82,z-.058,w,.063,lead);
   circle(x,top-1.246,z-.251,.433,.098,pier,12,0xffde92);
   for(let s of sides){
    circle(x+s*.684,top-1.697,z-.233,.297,.086,trim,10,0xcba7ff);
    line(x+s*.21,top-.51,x+s*1.299,top-1.83,z-.23,.11,pier);
    line(x+s*1.299,top-1.83,x+s*1.677,top-2.61,z-.23,.11,pier);
    b.box(x+s*1.984,y+3.84,z-.291,.129,7.68,.203,0xd6c6a9)
   }
   b.box(x,y-.116,z-.122,w+.88,.29,.59,0x7f6f6b,0,'stone');
   b.box(x,y-.024,z-.17,w+.938,.186,.742,frost)
 }
 function buttress(x){
   // Sloping offsets shed snow above the masonry plinth.
   const courses=[[-.08,3.09,1.57,1.02],[3.51,8.01,1.29,.85],[8.43,12.72,1.06,.743],[13.14,15.39,.835,.66]];
   courses.forEach(([lo,hi,w,d],j)=>{
     b.box(x,(hi+lo)*.5,-d*.43,w,hi-lo,d*1.15,pier,0,'stone');
     if(j===3)return;
     b.box(x,hi-.08,-d*.52,w+.18,.16,d+.13,0x8c786c,0,'stone');
     const P=(s,r,k)=>[x+s*(w*(.56-.16*r)),hi+.422*r,-d*(k?1.145-.51*r:0)];
     b.quad(P(-1,0,1),P(1,0,1),P(1,1,1),P(-1,1,1),frost);
     for(let s of sides)b.quad(P(s,0,1),P(s,1,1),P(s,1,0),P(s,0,0),trim)
   });
   b.box(x,15.37,-.353,1.05,.25,1.131,frost);
   band(x,15.49,-.353,.463,.396,1.61,pier,6,'stone');
   band(x,17.1,-.353,.495,.572,.27,trim,6);
   spire(x,17.37,-.353,.641,3.11)
 }
 function greatHall(){
   b.box(36,7.593,11.972,48,15.24,24,0xd8c3aa,0,'stone');
   b.box(36,1.23,-.108,48,2.46,.39,0x917e72,0,'stone');
   b.box(36,2.49,-.201,48.25,.21,.56,trim);
   b.box(36,14.26,-.112,48,.24,.56,shadow);
   b.box(36,14.67,-.17,48.5,.59,.74,pier,0,'stone');
   b.box(36,15.1,-.21,48.7,.25,1.11,frost);
   roof(36,15.22,12,48.8,25.31,12.2);
   for(let i=0;i<8;i++){
     const x=15+i*6;
     chapel(x);
     // Carved blind arcade on the lower section of the Great Hall.
     for(let j=-1;j<=1;j++){
       const u=x+1.06*j;
       rect(u,.42,-.311,.862,1.11,0x66534a,'stone');
       b.face([u-.43,1.53,-.311],[u,2.092,-.311],[u+.43,1.53,-.311],null,0x67544b,'stone');
       for(const d of sides){
         const X=u+d*.463;
         rect(X,.28,-.34,.099,1.196,trim);
         line(X,1.457,u,2.146,-.372,.129,pier)
       }
       line(u,.742,u,1.63,-.329,.116,trim);
       b.quad([u,1.55,-.347],[u+.228,1.171,-.347],[u,.81,-.347],[u-.228,1.171,-.347],trim,'marble')
     }
     b.box(x,.337,-.304,3.96,.156,.269,0x917e72,0,'stone');
     if(i>0)buttress(x-3);
     if(i%2===1)dormer(x-3,16.11,.83,3.36);
     for(let j=-2;j<=2;j++)b.box(x+j*.871,14.09,-.334,.369,.44,.578,0xa39283,0,'stone');
   }
   // A tall ventilated flèche rises on the ridge above the tables.
   band(32.92,24.68,12,2.35,2.35,3.06,trim,8,'stone');
   band(32.92,27.74,12,2.36,2.69,.349,frost,8);
   band(32.92,28.09,12,2.78,1.36,1.51,slate,8,'slate');
   band(32.92,29.6,12,1.34,1.34,2.67,lead,8);
   for(let j=0;j<8;j++){
     const a=j*PI/4;
     band(32.92+1.37*sin(a),29.49,12+1.37*cos(a),.126,.096,2.84,copper,5)
   }
   band(32.92,32.27,12,1.48,1.74,.272,frost,8);
   spire(32.92,32.54,12,1.93,6.04)
 }
 // The open terrace stands over the east end of the Hall. Its crenels
 // line up with the repeating merlons seen from inside the observatory.
 function observatory(x,z){
   const top=8*7.2;
   b.box(x,(top+14)*.5,z,14,top-14,14,0xb5a796,0,'stone');
   for(const [dx,dz,a] of [[0,-7,0],[7,0,-PI/2],[-7,0,PI/2]]){
     b.frame(x+dx,0,z+dz,a);
     for(let j=0;j<4;j++){
       const h=top-7.2*(j+1);
       b.box(0,h-.062,-.17,14.38,.38,.533,shadow);
       b.box(0,h+.209,-.19,14.56,.201,.685,trim);
       for(let u=-1;u<=1;u++){
         const xx=u*4.19;
         if(j===0){
           for(let s of sides)slit(xx+s*.74,h+1.04,-.051,1.03,3.95,!!u,false);
           b.box(xx,h+1.018,-.256,3.237,.214,.663,frost);
         }else if((j+u)%2===0)slit(xx,h+1.72,-.056,1.33,3.83,u!==1);
       }
     }
     for(let s of sides)b.box(s*2.13,39.65,-.171,.436,32.52,.441,trim,0,'stone');
     b.box(0,top-.263,-.163,14.4,.53,.93,trim,0,'stone');
     b.box(0,top-.641,-.123,14.15,.24,.723,shadow);
     b.box(0,top+.41,.128,14.04,.847,.35,0xaaa095,0,'stone');
     b.box(0,top+.829,.121,14.07,.14,.459,frost);
     for(let j=-4;j<=4;j++){
       const u=j*1.616;
       b.box(u,top-1.117,-.27,.53,.829,.74,0xb49e83,0,'stone');
       b.box(u,top+1.274,.125,.942,.801,.355,0xb4a692,0,'stone');
       b.box(u,top+1.673,.125,1.003,.113,.446,frost);
     }
   }
   b.frame(0,0,0);
   for(let s of sides)for(let k of sides){
     const X=x+s*6.715,Z=z+k*6.715;
     band(X,19,Z,1.322,1.011,29.71,0xc2b49f,8,'stone');
     band(X,48.71,Z,1.011,1.372,.981,trim,8);
     band(X,49.691,Z,1.37,1.37,6.62,pier,8,'stone');
     for(let h of [30.4,41.3,50.15,55.33])band(X,h,Z,1.391,1.459,.237,0x8d7e6f,8);
     band(X,56.31,Z,1.37,1.59,1.29,trim,8,'stone');
     band(X,top,Z,1.59,1.59,.18,frost,8)
   }
 }
 function torch(x,z){
   const fire=0xffc373;
   b.box(x,2.04,z+.19,.42,1.1,.18,lead);
   b.beam(x,1.69,z+.12,x,2.38,z-.46,.1,copper,6);
   band(x,2.01,z-.46,.081,.13,.51,lead,6);
   band(x,2.47,z-.46,.132,.358,.24,copper,7);
   band(x,2.69,z-.46,.344,.344,.13,gilt,7);
   b.cyl(x,2.805,z-.46,.249,.08,.83,fire,7,'',1);
   b.cyl(x,2.81,z-.46,.204,0,.56,0xfff9af,5,'',1);
   b.glow(x,3.05,z-.73,1.65,0xff9943,.86);
 }
 // Vertical enclosing ribs, moulded podium and crockets. Above each banner
 // the blind arcade projects from the ashlar instead of sitting on the glass.
 function niche(x,z){
   const W=1.63,top=11.99,base=3.97;
   for(const s of sides){
     const u=x+s*1.01;
     band(u,base,z,.126,.107,5.66,0xb09a84,6,'stone');
     band(u,base-.38,z,.046,.191,.38,shadow);
     band(u,base,z,.216,.168,.16,pier);
     band(u,9.37,z,.106,.237,.24,trim);
     band(u,9.61,z,.231,.196,.12,pier);
     band(u,9.73,z,.115,.09,1.72,pier,5,'stone');
     band(u,11.45,z,.161,.195,.17,trim);
     spire(u,11.62,z,.225,1.06);
   }
   arch(x,9.43,z+.12,W,2.56,2.32,.177,pier,.27);
   for (let s of sides){
     const pt=(j,c=0)=>[x+s*(1.116*(1-j/8)+c),9.61+2.71*j/8,z-.153];
     b.beam(...pt(0),...pt(8),.08,trim,5);
     for(let i=1;i<9;i+=2){
       const [u,v,d]=pt(i);
       b.quad([u,v,d],[u+.19*s,v+.09,d+.065],[u+.21*s,v+.28,d],[u-.048*s,v+.138,d-.12],pier,'marble')
     }
     const a=x+s*.613;
     rect(a,9.813,z+.025,.052,.44,trim);
     b.box(a,10.17,z-.037,.118,.084,.18,gilt)
   }
   circle(x,10.491,z-.02,.45,.087,pier,14,0x483643);
   for(let k=0;k<4;k++){
     const a=k*PI/2;
     circle(x+.166*sin(a),10.491+.166*cos(a),z-.061,.16,.045,trim,8,0x966138)
   }
   band(x,top+.12,z-.14,.147,.042,.794,copper);
   b.box(x,base+.034,z,W+.48,.247,.53,trim,0,'stone');
   b.box(x,base+.196,z,W+.58,.091,.578,frost);
 }
 function gate(){
   // The west and east sides are separate solids so the door is open.
   for(let s of sides){
     b.box(s*7.25,2.65,-.082,9.5,5.3,.254,0xd9c6b2,0,'stone');
     b.box(s*7.25,.48,-.2,9.5,.96,.47,0x837478,0,'stone');
     b.box(s*7.25,.97,-.27,9.5,.102,.51,trim);
   }
   b.box(0,10.42,-.081,24,10.24,.26,0xd5bca6,0,'stone');
   b.box(0,15.35,-.15,24,.33,.62,trim);
   // Continue the gatehouse ridge as far as the first common gallery.
   b.box(0,14.714,12.01,24,1.53,24,0xb4a18f,0,'stone');
   roof(0,15.52,12.13,24.23,24.4,6.03);
   for(let j=-3;j<=3;j++){
    const x=j*1.27;
    b.box(x,15.02,-.38,.438,.394,.444,0xc3ae96,0,'stone');
    b.box(x,15.19,-.421,.566,.162,.552,trim)
   }
   for(let s of sides){
    const x=s*5;
    // Flanking pilasters step back above the portal and carry
    // two narrow watch turrets. The walkway stays clear.
    const u=s*6.77;
    b.box(u,1.15,-.31,1.08,2.3,.64,0x9e8981,0,'stone');
    b.box(u,2.29,-.32,1.2,.21,.81,frost);
    b.box(u,6.62,-.25,.81,8.67,.61,pier,0,'stone');
    for(let y of [4.4,9.17,10.91])b.box(u,y,-.27,1.03,.19,.76,trim);
    for(let j of sides)band(u+.27*j,2.34,-.546,.094,.094,8.57,trim,6);
    band(u,10.96,-.21,.46,.888,.97,shadow,8,'stone');
    band(u,11.93,-.21,.88,.88,.23,pier,8,'stone');
    band(u,12.16,-.21,.81,.81,3.69,pier,8,'stone');
    slit(u,12.6,-1.042,.477,2.71,true);
    band(u,15.85,-.21,.81,.94,.22,trim,8);
    spire(u,16.07,-.21,1.08,4.39);

    for(let i=0;i<3;i++){
     const u=s*(2.704+i*.357),z=-.272-i*.104;
     band(u,.6,z,.167,.167,2.85,i===1?pier:shadow,7,'marble');
     band(u,.08,z,.197,.197,.58,trim,7,'stone');
     band(u,.65,z,.197,.161,.16,chalk,7);
     band(u,3.28,z,.165,.192,.23,trim,7);
     band(u,3.49,z,.199,.199,.104,gilt,7);
    }
    // Deep jamb with stepped voussoirs in three receding bands.
    for(let j=0;j<10;j++){
     let edge=(n,r)=>[s*(2.5+r)*(1-(n/10)**2)*(1+.22*(n/10)**2),3.57+(1.73+r)*n/10,-.229];
     const a=edge(j,0),d=edge(j+1,0);
     b.quad(a,d,[d[0],5.31,-.224],[a[0],5.31,-.224],0xb5a198,'stone');
     for(let i=0;i<3;i++){
       const z=-.36-i*.126;
       const pt=(n,r)=>{let [u,v]=edge(n,i*.359+r);return [u,v,z]};
       b.quad(pt(j,0),pt(j+1,0),pt(j+1,.359),pt(j,.359),j%3?pier:0xc7af8c,'marble');
       b.quad(pt(j,0),pt(j+1,0),[...pt(j+1,0).slice(0,2),z+.16],[...pt(j,0).slice(0,2),z+.16],shadow);
       line(...pt(j,.274).slice(0,2),...pt(j+1,.274).slice(0,2),z-.062,.10,i===1?copper:trim)
     }
    }
    b.box(x,6.24,-.261,1.12,12.48,.69,trim,0,'stone');
    b.box(x,1.08,-.43,1.61,2.16,1.01,0x9c8875,0,'stone');
    b.box(x,2.13,-.44,1.74,.22,1.18,frost);
    b.box(x,12.29,-.25,1.53,.44,1.04,pier);
    band(x,12.51,-.24,.73,.66,2.72,pier,8,'stone');
    spire(x,15.22,-.24,.94,4.11);
    torch(x,-.74);
    const X=s*5.17;
    niche(X,-.68);
    // Fluted cloth hangs below six loops. Keep the weave continuous around each fold.
    const pleat=(j,t)=>[X+(j/12-.5)*1.82,9.36-5.09*t-.052*t*sin(j*2.2),-.719-.066*sin(j*1.57)-t*(.086+.038*cos(2.3*j))];
    for(let j=0;j<12;j++){
      const start=b.raw.length;
      b.face(pleat(j,0),pleat(j+1,0),pleat(j+1,1),pleat(j,1),0xffffff,'banner'+(s>0?2:0),0,1/12,1,.932+.141*sin(1.57*j+.55));
      for(let k=start;k<b.raw.length;k+=10)b.raw[k+3]+=j/12;
      if(j%2===0)b.box(X+(j/12-.458)*1.82,9.344,-.726,.071,.207,.182,copper);
    }
    b.box(X,9.41,-.65,2.15,.094,.12,copper);
    for(let dir of sides)band(X+dir*1.08,9.31,-.65,.082,.082,.19,gilt,5)
   }
   // Project the reveal of the rose out from the flat masonry.
   for(let i=0;i<36;i++){
    const node=(j,r,z)=>[r*sin(j*TAU/36),10.85+r*cos(j*TAU/36),z];
    b.quad(node(i,4.06,-.21),node(i+1,4.06,-.21),node(i+1,4.06,-.51),node(i,4.06,-.51),shadow);
    b.quad(node(i,4.06,-.51),node(i+1,4.06,-.51),node(i+1,3.85,-.76),node(i,3.85,-.76),i%3?pier:trim);
   }
   rosette(0,10.85,-.75,3.89);
   // Projecting ring of carved stones and alternating raised bosses.
   const rose=(a,r,z)=>[r*sin(a),10.85+r*cos(a),z];
   for(let k=0;k<48;k++){
     const a=k*PI/24,d=a+.126;
     const P=(r,z)=>rose(a,r,z),Q=(r,z)=>rose(d,r,z);
     b.quad(P(4.32,-.214),Q(4.32,-.214),Q(4.189,-.672),P(4.189,-.672),shadow);
     b.quad(P(4.189,-.672),Q(4.189,-.672),Q(3.97,-.716),P(3.97,-.716),k%2?0xe2cfac:trim,'marble');
     b.quad(P(3.97,-.716),Q(3.97,-.716),Q(3.93,-.594),P(3.93,-.594),shadow);
     if(k%2){
       const L=rose(a+.063,4.08,-.824);
       b.face(P(4.108,-.693),L,Q(4.108,-.693),null,gilt);
       b.face(P(4.108,-.693),L,rose(a+.063,3.971,-.696),null,copper);
       b.face(Q(4.108,-.693),L,rose(a+.063,3.971,-.696),null,trim)
     }
   }
   // A rhythm of short lights around the nave above the principal window.
   for(let i=-3;i<=3;i++){
     const X=i*1.269;
     rect(X,15.524,-.458,1.18,.331,shadow);
     for(let j=-1;j<=1;j++){
       const u=X+.31*j;
       b.quad([u-.118,15.693,-.476],[u,15.824,-.526],[u+.118,15.693,-.476],[u,15.561,-.526],j===0?gilt:pier)
     }
   }
   b.box(0,15.9,-.47,8.55,.123,.32,frost);
   // Sloping finial and overhanging stone capping of the gatehouse.
   b.face([-8.26,15.39,-.39],[0,22.99,-.39],[8.26,15.39,-.39],null,0xdbc7ae,'stone',0,4,2);
   for(let s of sides){
    b.quad([0,23,-.77],[0,23,13.41],[8.65*s,15.19,13.41],[8.65*s,15.19,-.77],cap,'slate',0,2.6,3.6);
    b.beam(s*8.74,15.11,-.79,0,23,-.79,.26,frost,5);
    b.beam(s*8.26,14.98,-.57,0,22.46,-.57,.13,copper,4);
    for(let i=0;i<3;i++){
      const u=s*(.588+i*1.257),h=4.56-i*.987;
      slit(u,16.07,-.45,.66,h,i===1);
      line(u-.436,16.07+h-.465,u,16.21+h,-.544,.1,trim);
      line(u+.436,16.07+h-.465,u,16.21+h,-.544,.1,trim);
      rect(u+.425,16.07,-.553,.131,h-.436,trim);
      rect(u-.425,16.07,-.553,.131,h-.436,trim)
    }
    for(let j=1;j<=6;j++){
      const u=s*j*1.147,h=23-abs(u)*.901;
      b.ball(u,h+.143,-.78,.156,.247,.161,copper,4)
    }
   }
   spire(0,22.78,-.42,.55,3.52);
   escutcheon(b,0,6.316,-.84,.694);
   // Seasonal spruce swags are anchored to the three sets of stone jambs.
   if(winter)for(const s of sides){
     const path=u=>[s*(.62+3.57*u),6.348-1.33*u-.42*sin(u*PI),-.779-.119*sin(u*PI)];
     for(let j=0;j<32;j++){
       const u=j/32,A=path(u),B=path(u+.03125);
       b.beam(...A,...B,.139,0x244739,5);
       for(let k=0;k<9;k++){
         const [x,y,z]=A,t=j*2.47+k*.68;
         const L=[x+s*(.191+.122*sin(t*3)),y+.252*sin(t)-.083,z+.201*cos(t)];
         b.face(A,[x+s*.149,y+.118*sin(t)+.114,z+.12*cos(t)-.037],L,null,k%2?0x256249:0x577949,'leaves');
         b.face(A,[x+s*.158,y+.121*sin(t)-.11,z+.151*cos(t)+.041],L,null,k%2?0x375b3b:0x24573c,'leaves')
       }
       if(j%5===3){
         const [x,y,z]=A;
         b.ball(x,y-.135,z-.204,.103,.136,.108,j%2?0xb82b39:0xe0a457,5);
         b.ball(x-.028,y-.096,z-.278,.029,.035,.028,0xffdda2,4,1)
       }else if(j%2){
         b.ball(A[0],A[1]-.038,A[2]-.218,.034,.05,.038,0xffdd86,4,1);
         b.glow(A[0],A[1]-.051,A[2]-.251,.32,0xffad3b,.72)
       }
     }
   }
   for(const s of sides){
     const curve=t=>[s*(.66+1.23*t),6.26-t*t*.74,-.752];
     for(let j=0;j<6;j++){
       const a=curve(j/6),u=curve((j+1)/6);
       b.beam(...a,...u,.031,copper,5);
       for(let q of sides){
         const d=.149*q;
         b.face(a,[a[0]+s*.14,a[1]+d*.61,-.778],[u[0]+s*.072,u[1]+d,-.791],u,gilt)
       }
     }
   }
 }
 // West tower. The open, unglazed top storey is the owlery (IV.15).
 function westTower(x,z){
   const y=6*7.2;
   for(const [height,H,r,R,c] of [[19.18,y-20.05,8.91,8.91,0xbaac9c],[y-.87,.87,8.91,9.65,shadow],[y,.16,9.65,9.65,frost],[y+.16,.82,9.46,9.46,pier],[y+5.75,.84,9.46,9.61,trim],[y+6.59,.21,9.69,9.69,frost]]){
     for(let i=0;i<12;i++){
       const p=(j,k,v)=>[x+k*sin(PI*(i-.5+j)/6),height+v,z-k*cos(PI*(i-.5+j)/6)];
       b.face(p(0,R,H),p(1,R,H),p(1,r,0),p(0,r,0),c,'stone',0,1.16,H/4,.84+.15*cos(i*PI/6+1.2))
     }
   }
   for(let i=0;i<12;i++){
     const a=i*PI/6;
     if(cos(a)<-.5)continue;
     b.frame(x+sin(a)*9.46*cos(PI/12),0,z-cos(a)*9.46*cos(PI/12),-a);
     for(let s of sides){
       b.box(s*2.19,y+3.4,.077,.52,4.75,.731,pier,0,'stone');
       b.box(s*2.21,y+5.23,.047,.73,.423,.976,0x877668);
       b.box(s*1.71,y+5.59,-.07,1.04,.36,.83,pier);
     }
     b.box(0,y+1.013,-.261,4.99,.182,.88,frost);
     b.box(0,y+2.113,-.087,4.94,.102,.087,lead);
     if(cos(a)>-.55)for(let j=1;j<=3;j++)slit(0,y+1.41-7.2*j,.469,1.23,3.37,j===1&&i%2===1);
   }
   b.frame(0,0,0);
   b.cyl(x,y+1.04,z,8.99,8.99,.074,lead,12);
   band(x,y+6.81,z,9.95,5.76,2.69,cap,12,'slate');
   band(x,y+9.5,z,5.76,.035,4.43,slate,12,'slate');
   band(x,y+13.82,z,.16,0,1.62,copper,6)
 }
 // III.21. Count the thirteen windows from the west tower. The room at
 // the last one is a different location from the Charms classroom.
 function studies(){
   const z=41.38,y=7*7.2;
   b.box(-28,y-1.17,z+8.42,45.5,15.73,16.84,0xc0ac95,0,'stone');
   for(let v of [y,y+6.33]){
     b.box(-28,v-.126,z-.075,45.57,.252,.591,shadow);
     b.box(-28,v+.119,z-.092,45.79,.209,.802,frost)
   }
   for(let i=0;i<13;i++){
     const x=-48.4+3.5*i;
     slit(x,y+1.25,z-.11,1.43,3.97,i===12,i===12);
     if(i===12){
       b.box(x,y+1.053,z-.163,2.06,.174,.682,trim);
       rect(x,y+1.28,z-.177,.105,3.13,gilt)
     }
     if(i%3===0)b.box(x-1.741,y-1.04,z-.086,.41,14.04,.611,pier,0,'stone')
   }
   roof(-28,y+6.7,z+8.42,46.14,17.9,2.06)
 }
 // The south wings step back from the gate, leaving a rim of stone
 // between the cut edge of the lawns and the outer walls.
 b.box(-45,-.34,5.6,66,.609,11.33,0x877768,0,'stone');
 b.box(68.89,-.339,6.06,18.06,.61,12.33,0x877768,0,'stone');
 b.box(77.2,-.344,41.82,5.73,.624,70.03,0x877768,0,'stone');
 range(-18.51,-.047,10.98,14.4,0,2,24,5.11,2);
 range(-34.5,3.02,21,21.6,0,5,21.11,8.35);
 range(-54.5,5.03,20,28.8,0,4,22,7.87,1);
 range(-71.25,2.79,13.5,21.6,0,3,24,9.35,2);
 oriel(-34.5,2.915,8.1);
 range(67,5,14,14.4,0,3,14.09,5.75,2);
 // East elevation overlooking the track from the grounds to the hut.
 b.frame(78,0,0,-PI/2);
 range(16.91,3.82,20.18,14.29,0,4,14.23,4.76,3);
 range(36.045,0,17.91,28.8,0,4,18.45,8.11,1);
 range(59.5,2.8,29,35.9,0,5,19.87,8.5,2);
 range(84,1.8,20,21.6,0,3,11.36,6.22);
 oriel(38.25,-.1,8.03);
 b.frame(0,0,0);
 // Upper galleries join the tall masonry cores behind the foreground
 // wings. Their eaves break at the floor landings rather than a single ridge.
 range(-34.41,24.71,47.18,36,14.4,8,31.9,9.28,1);
 range(3.2,23.99,28.27,28.8,14.4,5,29.33,7.73,2);
 range(38.33,26.14,42.0,36,14.4,7,24.5,7.71,1);
 range(25.87,49.33,62.3,43.2,30.2,8,25.32,8.21);
 studies();
 westTower(-57,17);
 greatHall();
 observatory(52,17);
 for(const args of [
  [-73,5.77,4.27,28.8],[-45,7.17,5.55,36,0,true],[-23.1,6.11,3.64,28.8],
  [-10.63,2.595,3.44,28.8,0,true],[10.63,2.595,3.44,28.8,0,true],
  [60.16,4.26,3.81,28.8],[73.33,6.51,4.78,32.4,0,true],
  [73.87,27.27,4.16,36],[72.91,45.17,5.02,39.61,0,true],[72.44,73.38,4.41,36],
  [-37.06,24.11,4.88,39.76,16],[-23,17,7.21,64.17,20],
  [7.34,26.5,5.31,38.97,14,true],[22.36,24.84,3.56,40.11,14],
  [39.41,31.24,4.81,40.19,18],
  [-44,74,8.36,57.07,26]
 ]) tower(...args);
 gate();
 b.frame(0,0,0);
}
