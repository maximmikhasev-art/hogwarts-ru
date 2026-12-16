import {PI,TAU,clamp,rng} from './mesh.js?v=e99055d1f7e2';
const {sin,cos,pow,abs,hypot,max,min,sqrt}=Math,sides=[-1,1];
const stone=0xbfa589,edge=0xe9d6ae,shadow=0x665044,metal=0x48342c,gold=0xc8974c;
function face(b,x,y,z,w,h,c,tex='',e=0){
 b.quad([x-w/2,y+h/2,z],[x+w/2,y+h/2,z],[x+w/2,y-h/2,z],[x-w/2,y-h/2,z],c,tex,e)
}
function strap(b,x,y,X,Y,z,width,c){
 const k=width*.5/(hypot(x-X,y-Y)||1),u=(Y-y)*k,v=(x-X)*k;
 b.quad([x+u,y+v,z],[X+u,Y+v,z],[X-u,Y-v,z],[x-u,y-v,z],c)
}
function loop(b,x,y,z,w,h,n,c,d=.045){
 for(let i=0;i<n;i++){
  const a=i*TAU/n,f=(i+1)*TAU/n;
  strap(b,x+w*cos(a),y+h*sin(a),x+w*cos(f),y+h*sin(f),z,d,c)
 }
}
// A quatrefoil with a carved surround in front of leaded glass.
export function lancet(b,x,z,base,w,h){
 const X=w*.5,crown=base+h,mid=crown-X*1.49;
 face(b,x,(base+mid)/2,z,w,mid-base,0xfff9eb,'vista',1);
 const p=(s,u,inc=0)=>[x+s*(X+inc)*(1-u*u*.58-u*.42),mid+u*(crown-mid+inc)];
 for(const s of sides){
  const c=x+s*X;
  b.box(c,(mid+base)/2,z-.075,.27,mid-base+.09,.24,shadow);
  b.box(c,(mid+base)/2,z-.19,.127,mid-base+.04,.157,edge);
  for(let i=0;i<7;i++){
   let [l,v]=p(s,i/7),[r,q]=p(s,(i+1)/7);
   b.quad([x,q,z],[r,q,z],[l,v,z],[x,v,z],0x355174,'glass',1);
   b.beam(l,v,z-.09,r,q,z-.09,.152,stone,5);
   strap(b,l,v,r,q,z-.247,.053,edge);
  }
  b.box(c,mid,z-.184,.345,.156,.26,stone);
  const inner=x+s*X*.34;
  b.box(inner,(base+mid)*.5,z-.121,.091,mid-base,.18,0xa79273);
  b.box(inner,mid-.034,z-.12,.17,.087,.244,edge);
  for(const d of sides){
    strap(b,inner,mid,inner+d*X*.24,mid+X*.21,z-.15,.084,edge);
    strap(b,inner+d*X*.24,mid+X*.21,inner+d*X*.33,mid+X*.48,z-.15,.074,edge);
  }
 }
 const r=X*.353,y=mid+X*.525;
 face(b,x,y,z-.164,2.05*r,2.05*r,0xffedd3,'rose',1);
 loop(b,x,y,z-.197,r,r,18,edge,.079);
 for(let i=0;i<4;i++){
  const a=i*PI/2;loop(b,x+r*1.45*sin(a),y+r*1.45*cos(a),z-.192,.42*r,.42*r,8,stone,.038)
 }
 b.box(x,base-.04,z-.137,w+.53,.135,.365,edge);
 b.box(x,base-.174,z-.103,w+.39,.14,.276,0x8e765d);
 b.box(x,base-.264,z-.084,w+.54,.063,.231,stone);
 // Recessed splays along the two jambs.
 for(let s of sides){
   b.quad([x+s*(X+.23),mid,z-.01],[x+s*(X+.08),mid,z-.143],[x+s*(X+.08),base,z-.143],[x+s*(X+.23),base,z-.01],0x80654c,'stone',0,.1,2)
 }
 if(b.zone.windows)b.zone.windows.push({x,z,w,base,frame:[b.ox,b.oy,b.oz,b.a]})
}
export function portal(b,x,w,h,title,fancy){
 const hw=w*.5,spring=h-(w>5?h*.306:h*.368);
 const p=(side,i,inset=0)=>{
  const t=i/9;
  return [x+side*(hw+inset)*(1-.61*t*t-.39*pow(t,4)),spring+(h-spring+inset)*t]
 };
 for(let s of sides){
  const u=x+s*(hw+.116);
  b.box(u,spring*.5,-.117,.353,spring,.242,0x6d5948,0,'stone');
  for(let n=0;n<2;n++)b.cyl(u+s*(n-.5)*.195,.33,-.178,.115,.093,spring-.33,n?stone:edge,6);
  for(let [y,d,sz,c] of [[.27,.54,.48,shadow],[.578,.086,.53,gold],[.67,.115,.425,stone],[spring-.23,.08,.403,gold],[spring-.09,.192,.51,stone],[spring+.029,.064,.637,edge]]){
   b.box(u,y,-.18,sz,d,sz*.81,c)
  }
  for(let i=0;i<9;i++){
   const a=p(s,i),c=p(s,i+1);
   b.quad([a[0],h+.01,0],[c[0],h+.01,0],[...c,0],[...a,0],0x957e6d,'stone');
   const g=p(s,i,.33),j=p(s,i+1,.33);
   b.quad([...a,-.14],[...c,-.14],[...j,-.14],[...g,-.14],i%2?0x998064:0xc4a888);
   b.beam(a[0],a[1],-.185,c[0],c[1],-.185,.094,edge,5);
   strap(b,...g,...j,-.179,.068,gold);
   strap(b,...c,...j,-.173,.019,0x514130);
   if(fancy&&i%2===0)strap(b,...p(s,i,.17),...p(s,i+1,.17),-.178,.064,0xfada9a)
  }
 }
 b.quad([x-.25,h+.26,-.275],[x+.25,h+.26,-.275],[x+.135,h-.141,-.275],[x-.135,h-.141,-.275],edge);
 if(title){
  let width=Math.min(w+.68,4.2);
  b.box(x,h+.52,-.21,width+.18,.936,.16,0x574331,0,'oak');
  face(b,x,h+.52,-.304,width,.85,0xffefd2,'sign:'+title,1);
  for(let s of sides)b.box(x+s*(width*.5+.05),h+.52,-.205,.06,.98,.19,gold)
 }
}
export function tavernLamp(b,x,y,z,bright=1){
 const dark=0x49301d;
 b.box(x,y-.405,z+.135,.207,.73,.138,dark,0,'metal');
 b.beam(x,y-.69,z+.155,x,y-.271,z-.154,.057,gold,5);
 b.cyl(x,y-.29,z-.12,.108,.234,.21,dark,6);
 b.cyl(x,y-.105,z-.12,.246,.246,.063,gold,6);
 b.cyl(x,y-.04,z-.12,.176,.16,.412,0xffbb58,6,'',1);
 for(let i of [-1,1])b.beam(x+i*.147,y-.047,z-.217,x+i*.139,y+.392,z-.211,.018,dark,4);
 b.cyl(x,y+.34,z-.12,.212,.216,.05,metal,6);b.cyl(x,y+.39,z-.12,.232,.053,.194,0xa67135,6);
 b.glow(x,y+.126,z-.28,1.46,0xffac50,.82*bright);
 if(b.zone.lights)b.zone.lights.push(b.global(x,y,z-.15));
 if(b.zone.type&&b.zone.type!=='out')b.face([x-1.64,y+2.37,-.026],[x+1.64,y+2.37,-.026],[x+1.64,y-1.91,-.026],[x-1.64,y-1.91,-.026],0xff8a30,'warm',2,1,1,.51*bright)
}
export function tapestry(b,x,cy,z,w,h,i){
 b.box(x,cy+h*.5+.072,z,w+.32,.092,.124,metal);
 for(let s of sides){
  b.ball(x+s*(w*.5+.15),cy+h*.5+.072,z,.095,.095,.095,gold,5);
  b.beam(x+s*w*.5,cy-h*.313,z-.088,x+s*w*.51,cy-h*.47,z-.09,.024,gold,5);
  b.cyl(x+s*w*.51,cy-h*.51,z-.09,.086,.04,.21,gold,5)
 }
 const pt=u=>[x+w*(u-.5),cy+h*.5,z-.079-.063*sin(5*PI*u),cy-h*.5+.48*abs(u-.5)*w];
 for(let n=0;n<20;n++){
  let u=n/20,v=(n+1)/20,[x1,y1,z1,d1]=pt(u),[x2,y2,z2,d2]=pt(v);
  const idx=b.raw.length;
  b.face([x1,y1,z1],[x2,y2,z2],[x2,d2,z2],[x1,d1,z1],0xfff6e4,'banner'+i,0,.05,1,1+.14*cos(5*PI*u));
  for(let q=idx+3;q<b.raw.length;q+=10)b.raw[q]+=u;
  strap(b,x1,d1,x2,d2,min(z1,z2)-.018,.046,0xd29e57)
 }
}
export function flute(b,x,z,h,r){
 for(let i=0;i<6;i++){
  let a=TAU*i/6,X=x+r*.955*cos(a),Z=z+r*.955*sin(a);
  b.cyl(X,.82,Z,.124,.092,h-1.65,i%3?0xd5bc92:0xf1dbb9,5,'marble');
  for(let k of [.75,h-.81])b.cyl(X,k,Z,.143,.161,.104,gold,5)
 }
 for(let y of [1.13,h-1.42])b.cyl(x,y,z,r*1.18,r*1.18,.076,shadow,9)
}
export function casement(b,x,z,w,h,s=1){
 for(let i of sides){
  b.box(x+i*(w/2+.22),3.43,z-.246,.131,h+.417,.171,0x533727,0,'oak');
  for(let j of sides){
   let X=x+i*(w/2+.045),Y=3.43+j*(h/2+.03);
   b.box(X,Y,z-.176,.265,.265,.14,gold,PI*.25);
   b.ball(X,Y,z-.263,.086,.091,.068,0x694430,5)
  }
  b.box(x,3.43+i*(h/2+.248),z-.21,w+.636,.15,.28,0x593624,0,'oak');
  b.box(x,3.43+i*(h/2+.159),z-.25,w+.402,.054,.157,0xeaaf52)
 }
}


// Pairs of arched ribs below the roof timbers. All geometry is above head height.
function rib(b,ax,az,bx,bz,base,head,r,c,gild){
 let x=ax,y=base,z=az;
 for(let i=1;i<=6;i++){
   let u=i/6,v=u*u*.57+.43*u,X=ax+(bx-ax)*v,Z=az+(bz-az)*v,Y=base+(head-base)*(1-(1-u)**1.44);
   b.beam(x,y,z,X,Y,Z,r,c,6);
   if(gild)b.beam(x,y-r*.915,z,X,Y-r*.915,Z,r*.218,gold,4);
   x=X;y=Y;z=Z
 }
}
export function pendant(b,x,z,ceiling,y,scale,opulent=false){
 const r=scale,n=opulent?16:8,cord=0x604129;
 b.cyl(x,y+.31,z,.024*r,.023*r,ceiling-y-.28,metal,5);
 b.cyl(x,y+.223,z,.192*r,.062*r,.38,0xae743d,6);
 b.cyl(x,y-.25,z,.054*r,.145*r,.57,0x82552c,6);
 b.ball(x,y-.267,z,r*.099,r*.174,r*.099,gold,6);
 let s=opulent?1:.56;
 for(let i=0;i<n;i++){
  const a=i*TAU/n,A=(i+1)*TAU/n;
  const X=x+r*sin(a),Z=z+r*cos(a),u=x+r*sin(A),v=z+r*cos(A);
  for(let k of [0,.242*s]){
    b.beam(X,y+k,Z,u,y+k,v,.048*s,k?gold:cord,5)
  }
  if(!(i%2)){
    b.beam(X,y,Z,x,y+.46*s,z,.041*s,gold,4);
    b.beam(X,y,Z,X,y+.24*s,Z,.042*s,metal,4);
    b.beam(X,y+.24*s,Z,x,y+.24*s+Math.min(ceiling-y-.46,r*.86),z,.016*s,gold,4)
  }
  if(opulent){
    b.cyl(X,y-.31,Z,.008,.049,.31,gold,5);
    b.ball(X,y-.318,Z,.049,.082,.049,0xffcb67,5,1)
  }
  b.cyl(X,y+.222*s,Z,.053*s,.15*s,.117*s,cord,6);
  b.cyl(X,y+.32*s,Z,.082*s,.075*s,.34*s,0xffe6b8,6);
  b.cyl(X,y+.66*s,Z,.06*s,0,.21*s,0xffcd62,5,'',1);
  b.glow(X,y+.729*s,Z,.85*s,0xffac4f,1)
 }
}
export function roof(b,m){
 if(m.type==='foyer'){
  for(let z of [-5.6,5.6])for(let d of sides){
    const x=6.5*d;
    rib(b,x,z,0,z,9.1,13.71,.21,stone,true);
    rib(b,x,z,0,0,9.6,13.69,.158,edge,true);
    rib(b,x,z,x,0,9.1,13.71,.215,stone,true);
    rib(b,x,z,0,8.82*Math.sign(z),9.1,13.62,.152,edge,false);
  }
  for(let z of [-5.6,0,5.6])b.cyl(0,13.42,z,.39,.55,.45,gold,8);
  pendant(b,0,0,13.69,7.24,2.59,true);return
 }
 if(m.type==='hall'){
   // Gold-edged hammer beams and paired braces, leaving an open expanse
   // of enchanted sky above the tables. Each column marks a six-metre bay.
   for(const s of sides){
     for(const x of [7.34,10.91]){
       b.box(s*x,13.54,0,.396,.517,47.98,0x613726,0,'oak');
       b.box(s*x,13.288,0,.458,.079,47.98,gold)
     }
     for(let k=-3;k<=3;k++){
       const z=k*6;
       rib(b,s*11.41,z,s*7.34,z,8.479,12.925,.221,edge,true);
       b.box(s*9.164,12.929,z,5.303,.333,.407,0x6b3b25,0,'oak');
       b.box(s*9.164,12.762,z,5.299,.063,.473,gold);
       for(const t of sides){
         rib(b,s*11.39,z,s*10.942,z+t*3,8.479,13.273,.144,stone,true);
         b.beam(s*9.31,12.737,z+t*.21,s*7.35,11.902,z+t*.21,.078,gold,5);
       }
       b.cyl(s*7.34,11.687,z,.085,.242,.486,gold,6);
       b.box(s*7.34,12.7,z,.297,1.361,.326,0x452b20,0,'oak');
       b.cyl(s*7.34,12.314,z,.257,.262,.089,gold,6);
       b.ball(s*7.34,11.64,z,.135,.189,.135,0xeab258,5)
     }
   }
   return
 }
 if(m.type==='gallery')return;
 const underground=m.f<=0||['passage','tunnel'].includes(m.id);
 const study=['charms','defence','library','transfiguration','history','staff','restricted','office','gryffindor','infirmary','ravenclaw'].includes(m.id);
 const wood=0x744830,rock=0x998472;
 if(m.id==='astronomy'){
   for(let i=0;i<12;i++){
    let a=i*TAU/12,q=(i+1)*TAU/12;
    b.beam(5.8*cos(a),6.024,5.8*sin(a),5.8*cos(q),6.024,5.8*sin(q),.09,gold,6);
    b.ball(5.8*cos(a),6.024,5.8*sin(a),.135,.14,.135,0xffdc91,5,1)
   }
   return
 }
 if(underground){
   // Leave the entire upper rail clear when the kitchen painting slides aside.
   const spring=m.id==='pear'?4.83:3.74;
   for(let z of (m.id==='pear'?[-5.9,-1.97,1.97,5.9]:[-5.9,0,5.9]))for(let s of sides){
    rib(b,s*6.9,z,0,z,spring,6.43,.255,rock,false);
    if(z)rib(b,s*6.9,z,0,z*.495,spring+.212,6.46,.134,rock,false);
    b.box(s*6.73,spring+.01,z,.55,.36,.82,0x756454,0,'stone')
   }
   if(m.id==='potions'||m.id==='slytherin'||m.id==='hufflepuff'){
     for(let s of sides)pendant(b,s*3.78,1.32,6.4,4.42,.68)
   }
   return
 }
 for(let d of sides){
   b.box(d*5.98,6.18,0,.3,.46,14,wood,0,'oak');
   b.box(d*5.98,5.915,0,.335,.097,14,gold);
 }
 for(let z of [-5.86,0,5.86]){
   b.box(0,6.265,z,14,.4,.28,wood,0,'oak');
   b.box(0,6.038,z,14,.074,.34,metal);
   for(let s of sides){
    rib(b,s*6.85,z,s*3.68,z,3.825,6.083,.153,wood,study);
    b.box(s*6.74,3.936,z,.47,.245,.505,wood,0,'oak');
    b.box(s*6.74,3.832,z,.494,.092,.558,gold)
   }
 }
 for(let x=-4;x<=4;x+=2)b.box(x,6.36,0,.106,.32,14,0x54382a,0,'oak');
 if(study)pendant(b,0,1.54,6.39,4.82,.99)
}
export function corridorArch(b,x){
 for(let s of sides){
  rib(b,x,s*2.956,x,0,4.14,6.24,.164,stone,false);
  b.box(x,4.112,2.82*s,.58,.27,.346,0xb89977,0,'stone')
 }
 b.cyl(x,5.949,0,.312,.268,.242,0x6e5346,6);
 b.cyl(x,4.89,0,.037,.033,1.08,gold,4);
 b.cyl(x,4.24,0,.128,.308,.207,shadow,6);
 b.cyl(x,4.448,0,.254,.296,.531,0xffcd74,6,'',1);
 b.cyl(x,4.971,0,.364,.11,.245,metal,6);
 b.glow(x,4.72,0,1.732,0xffae49,.77);
 b.zone.lights?.push(b.global(x,4.58,0))
}

