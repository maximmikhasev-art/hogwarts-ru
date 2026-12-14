// Небо и погода. Движение привязано к мировым координатам, без случайных
// скачков при смене направления взгляда. Масштаб светил условный.
const TAU=2*Math.PI, {sin,cos,abs,sqrt,max,min}=Math;
const sat=x=>max(0,min(1,x));
const rgb=n=>[(n>>16)/255,((n>>8)&255)/255,(n&255)/255];
const packed=v=>(Math.round(sat(v[0])*255)<<16)|(Math.round(sat(v[1])*255)<<8)|Math.round(sat(v[2])*255);
const mix=(a,b,k)=>[a[0]+k*(b[0]-a[0]),a[1]+k*(b[1]-a[1]),a[2]+k*(b[2]-a[2])];
const tint=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
const modulo=(a,m)=>a-m*Math.floor(a/m);
const bell=(x,w)=>Math.exp(-x*x/(w*w));
const scale=(n,k)=>packed(tint(rgb(n),k));
const colors=(a,b,k)=>mix(rgb(a),rgb(b),k);
function storm(time){
  // One broad pulse, then a long rest, with no rapid flicker.
  const cycle=Math.floor(time/24);
  const clock=modulo(time,24)-(4.3+sin(cycle*7.23)*2.1);
  return [clock>=0?Math.exp(-clock*2.6):0,cycle]
}
function conditions(t) {
  let hour=modulo(t.hour,24), day=sat(t.daylight), weather=t.weather;
  let dawn=bell(hour-6.55,1.38),dusk=bell(hour-18.05,1.47);
  let overcast=({rain:.76,fog:.84,storm:1,snow:.59})[weather]||0;
  let flash=weather==='storm'?storm(t.sec)[0]:0;
  return {day,dawn,dusk,overcast,flash}
}
export function skyFor(t,outdoors){
  const {day,dawn,dusk,overcast,flash}=conditions(t);
  const winter=t.season==='winter',summer=t.season==='summer',weather=t.weather;
  let glow=max(dawn,dusk),stormy=weather==='storm';
  let top=colors(0x060d27,winter?0x4574ac:summer?0x266abb:0x346eb4,day);
  let bottom=colors(0x333b65,winter?0xe4ebf8:0xc9e4fa,day);
  top=mix(top,rgb(0x644d85),glow*.56);
  bottom=mix(bottom,rgb(dawn>dusk?0xffcca2:0xff9e6e),glow*.97);
  top=mix(top,colors(0x0a1020,stormy?0x23324c:0x61758e,day),overcast);
  bottom=mix(bottom,colors(0x263149,stormy?0x65778d:0xb9c4cf,day),overcast);
  if(weather==='fog'){
    const haze=colors(0x46526b,0xd0d8d9,day);
    top=mix(top,haze,.81);bottom=mix(bottom,haze,.97)
  }
  if(flash){
    top=mix(top,rgb(0x9bbdfd),.46*flash);
    bottom=mix(bottom,rgb(0xd9e7ff),.48*flash);
  }
  let light=outdoors?mix([.36,.425,.60],[1,.988,.964],day):mix([.69,.633,.638],[.99,.98,1],day);
  if(outdoors){
    light=mix(light,[.99,.723,.562],glow*.76);
    if(winter)light=mix(light,[.884,.96,1],day*.36);
    light=mix(light,colors(0x58627d,stormy?0xafb9d2:0xdbe2ed,day),overcast*.94);
    if(flash)light=mix(light,[.96,.98,1],.55*flash)
  }else{
    // Наружные сумерки не подавляют тёплый свет факелов.
    light=mix(light,[1,.84,.715],glow*.23);
    if(flash)light=mix(light,[.94,.95,1],.13*flash)
  }
  const fog=outdoors?mix(bottom,top,weather==='fog'?.01:.085):colors(0x232439,0x726769,day);
  return {top,bottom,light,fog}
}
let seed=0x9e3779b9;
const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const points=Array.from({length:1080},()=>[random(),random(),random(),random(),random(),random()]);
function projected(camera){
  const cy=cos(camera.yaw),sy=sin(camera.yaw),cp=cos(camera.pitch),sp=sin(camera.pitch);
  return (x,y,z)=>x*sy*cp+y*sp+z*cy*cp
}
function disk(b,point,radius,color,n=24){
  let prev=point(radius,0);
  const center=point(0,0);
  for(let i=1;i<=n;i+=2){
    const angle=i*TAU/n,next=(i+1)*TAU/n;
    const edge=point(cos(angle)*radius,sin(angle)*radius),last=point(cos(next)*radius,sin(next)*radius);
    b.quad(prev,edge,last,center,color,'',3);
    prev=last
  }
}
// A tangent plane to the sky sphere, referenced to north, not to the camera.
function tangent(cam,dist,az,el){
  let a=sin(az),c=cos(az),f=sin(el),h=cos(el);
  return (u,v,off=0)=>[cam.x+(dist+off)*a*h+c*u-a*f*v,cam.y+(dist+off)*f+h*v,cam.z+(dist+off)*c*h-a*u-c*f*v]
}
function skyBody(b,t,cam,front,d,env){
  let {day,overcast,dawn,dusk}=env;
  if(overcast>.72)return;
  // The daily arc crosses the southern sky. A winter sun stays lower.
  const theta=(t.hour-6)*TAU/24,season=t.season,moon=sin(theta)<-.04;
  const a=theta+(moon?Math.PI:0);
  const altitude=(season==='winter'?.70:season==='summer'?1.18:.95);
  let x=cos(a),y=sin(a)*sin(altitude),z=sin(a)*cos(altitude);
  const az=Math.atan2(x,z),el=Math.asin(y);
  if(front(x,y,z)<-.2||el<-.085)return;
  const p=tangent(cam,d*.89,az,el),R=d*(moon?.033:.029);
  const warm=max(dawn,dusk);
  if(moon){
    disk(b,p,R,packed(colors(0xdfe7fc,0xefe2c9,warm)),28);
    for(let j=0;j<9;j++){
      const [a,bh,s]=points[100+j],dx=cos(a*TAU)*R*bh*.68,dy=sin(a*TAU)*R*bh*.68,sz=R*(.05+.097*s);
      disk(b,(u,v)=>p(dx+u,dy+v,-.024*d*.03),sz,j%2?0xcad6f0:0xc4d3eb,8)
    }
    b.glow(...p(0,0,-R*1.7),R*4,0x94bdff,.19*(1-overcast))
  }else{
    const sun=packed(colors(0xfff5ca,0xffdb98,warm));
    disk(b,p,R,sun,32);
    b.glow(...p(0,0,-R*1.94),R*5.25,0xffcc82,.66*(1-overcast));
    b.glow(...p(0,0,-R*1.98),R*1.88,0xffedb8,.96*(1-overcast));
  }
}
function stars(b,t,cam,front,d,env){
  const power=sat(1-env.day*2.1)*(1-env.overcast)**2;
  if(power<.04)return;
  const spin=TAU*(t.hour+(t.day||0)*.066)/24;
  for(let i=0;i<780;i++){
    let [a,h,k,size,s]=points[i];
    const el=Math.asin(h*.978+.022),angle=a*TAU+spin;
    let z=cos(angle)*cos(el),x=sin(angle)*cos(el);
    if(front(x,sin(el),z)<.18)continue;
    const point=tangent(cam,d*.94,angle,el),factor=size**4;
    let r=d*(.00052+.00097*factor),bright=power*(.33+.59*k)*(.82+.18*sin(t.sec*(.56+s)+a*32))*sat(el*4.7);
    if(bright<.12)continue;
    const col=scale(i%4===0?0xffdaa4:i%3===0?0xabd9ff:0xd8e8ff,bright);
    b.quad(point(-r,0),point(0,r),point(r,0),point(0,-r),col,'',2);
    if(factor>.77&&s>.55)b.glow(...point(0,0),r*6.4,0xb9e6ff,bright*.6)
  }
}
function clouds(b,t,cam,front,d,env){
  const fog=t.weather==='fog';
  if(fog||env.day<.027&&env.overcast===0)return;
  const {day,dawn,dusk,overcast,flash}=env,glow=Math.max(dawn,dusk);
  const shade=t.weather==='storm'?0x475268:0x899ebe;
  const tintHigh=colors(0x2e3957,0xf4f7ff,day),tintLow=colors(0x1d243c,0xb5cded,day);
  const lit=mix(mix(tintHigh,rgb(0xffdcab),glow),colors(0x233054,shade,day),overcast);
  const dim=mix(mix(tintLow,rgb(0xcb8593),glow),colors(0x171e35,shade-0x0d0d0d,day),overcast);
  const count=11+Math.floor(16*overcast);
  for(let i=0;i<count;i++){
    let [a,h,k,v,q]=points[310+i];
    let az=(i*.618033989)*TAU+t.sec*(.0012+k*.0007)*(1+2.24*overcast);
    let el=.115+h*h*(.37+.32*overcast);
    if(front(sin(az)*cos(el),sin(el),cos(az)*cos(el))<-.27)continue;
    const size=.49+.77*v,r=d*(.047+.052*k)*size;
    const p=tangent(cam,d*(.796+.079*v),az,el);
    const high=packed(mix(mix(lit,dim,.24*a),rgb(0xdce9ff),.55*flash));
    const low=packed(mix(mix(dim,lit,.21*q),rgb(0xbfd7fa),.45*flash));
    // Long tapered wisps in calm air, heavier banks on a storm front.
    for(let j=0;j<3;j++){
      let [s,t1,m,n]=points[352+i*3+j];
      let x=(j-1)*r*.84,y=(.03+m*.22)*r,w=r*(.65+s*.72),H=r*(.143+t1*(.25+.41*overcast));
      let q=(u,v)=>p(x+u*w,y+v*H,-j*.045);
      b.quad(q(-1,0),q(-.59,.45),q(.47,.43),q(1,.07),low,'',3);
      b.quad(q(-.59,.45),q(-.24,n*.23+.64),q(.17,.72),q(.47,.43),high,'',3)
    }
  }
}
function lightning(b,t,cam,d){
  let [k,cycle]=storm(t.sec);if(k<.26)return;
  let point=tangent(cam,d*.68,.62+cycle*2.34,.18),x=0,y=d*.163;
  const bolt=scale(0xbddcff,k);
  for(let i=0;i<9;i++){
    let j=points[(Math.abs(cycle)*11+i)%points.length];
    let u=x+(j[1]-.53)*d*.043,v=y-d*(.02+j[2]*.015);
    let w=d*(.00045+k*.00062);
    b.quad(point(x-w,y),point(x+w,y),point(u+w*.6,v),point(u-w*.6,v),bolt,'',2);
    x=u;y=v
  }
}
function particles(b,t,cam,front,kind){
  const secs=t.sec, rain=kind==='rain'||kind==='storm',stormy=kind==='storm',snow=kind==='snow',dust=kind==='dust',leaves=kind==='leaves';
  const count=dust?43:snow?720:stormy?1050:rain?735:leaves?123:43;
  const L=dust?7.5:rain?18:21,H=dust?4:rain?10:12;
  const speed=stormy?16:rain?11:snow?1.14:leaves?.84:dust?.023:.13;
  const gust=stormy?5:rain?1.62:leaves?.77:snow?.51:.066;
  let rightX=cos(cam.yaw),rightZ=-sin(cam.yaw);
  for(let i=0;i<count;i++){
    let [a,h,k,n,m,q]=points[i];
    const wave=secs*(.69+q)+n*51;
    let x=modulo(a*L+secs*gust*(.7+n*.3)+(rain?0:sin(wave)*.31)-cam.x+L*.5,L)-L*.5;
    let y=modulo(h*H-secs*speed*(.8+.31*m)+(rain?0:.12*cos(wave)) -cam.y+H*.5,H)-H*.5;
    let z=modulo(k*L+secs*gust*.24+(rain?0:.26*cos(wave*.77))-cam.z+L*.5,L)-L*.5;
    let f=front(x,y,z);if(f<.44)continue;
    const fade=sat((L*.51-Math.hypot(x,z))*2)*sat((H*.5-abs(y))*2)*sat((f-.43)*2);
    if(!fade)continue;
    x+=cam.x;y+=cam.y;z+=cam.z;
    if(rain){
      let len=.185+.19*n,wind=len*(stormy?.33:.145),w=.004+.006*m;
      let wx=w*rightX,wz=w*rightZ,power=(.27+.47*q)*fade*(.72+.28*t.daylight);
      b.quad([x-wx,y,z-wz],[x+wx,y,z+wz],[x+wx+wind,y-len,z+wz],[x-wx+wind,y-len,z-wz],scale(0x7b9fd3,power),'',2);
    }else if(leaves){
      const roll=secs*(2+n*2)+a*127,r=(.027+.036*n)*fade;
      const X=r*cos(roll),Y=r*sin(roll),U=-Y*(.29+.25*sin(wave*2)),V=X*(.29+.25*sin(wave*2));
      const col=[0xe6ad44,0xb35829,0xd2832c,0x8e491f,0x99532c][i%5];
      b.quad([x+X,y+Y,z],[x+U,y+V,z+r*.41],[x-X,y-Y,z],[x-U,y-V,z-r*.44],col)
    }else{
      const r=(snow?.013+.022*q:dust?.0038+.006*q:.011+.011*q)*fade;
      const smooth=(.75+.25*sin(wave*1.3))*fade;
      let col=snow?0xe8f4ff:dust?0xffcd76:0xffe5a5;
      b.quad([x-r*rightX,y,z-r*rightZ],[x,y+r,z],[x+r*rightX,y,z+r*rightZ],[x,y-r,z],scale(col,smooth*(snow?.82:.68)),'',2);
      if(!snow&&m>.48)b.glow(x,y,z,r*7,col,.21*smooth)
    }
  }
}
export function skyMotion(b,t,camera,outdoors){
  const front=projected(camera);
  if(!outdoors){particles(b,t,camera,front,'dust');return}
  const d=camera.far||65,env=conditions(t);
  stars(b,t,camera,front,d,env);
  skyBody(b,t,camera,front,d,env);
  clouds(b,t,camera,front,d,env);
  highlands(b,t,camera,d,front);
  if(t.weather==='storm')lightning(b,t,camera,d);
  if(['rain','storm','snow'].includes(t.weather))particles(b,t,camera,front,t.weather);
  if(t.season==='autumn'&&t.weather!=='snow')particles(b,t,camera,front,'leaves');
  if(t.weather==='clear'&&(t.season==='summer'||t.season==='spring'))particles(b,t,camera,front,'pollen')
}

// Distant Highlands. The angular skyline is fixed while the eye travels.
function highlands(b,t,camera,d,front){
 const env=conditions(t),day=env.day;
 if(t.weather==='fog')return;
 const n=348,angle=i=>i*TAU/n;
 const ridge=(a,k)=>.134+.042*sin(a*7+k)+.031*sin(a*13+1.4*k)+.012*cos(a*27+k)+.017*sin(a*46+k)+.008*sin(61*a)+.0037*cos(113*a+k)+.002*sin(156*a);
 const mist=skyFor(t,true).fog;
 for(let k=0;k<3;k++){
  const r=d*[.97,.918,.863][k];
  const hue=colors(0x151a30,[0x56708a,0x435967,0x324c4e][k],day),fog=.63-k*.131;
  const pt=(a,y)=>[camera.x+sin(a)*r,camera.y+r*y,camera.z+cos(a)*r];
  const height=a=>ridge(a,k)*[1,.72,.41][k];
  const snow=packed(mix(colors(0x4a5674,0xe8f4ff,day),mist,.51));
  for(let j=0;j<n;j++){
    const a=angle(j),q=angle(j+1);
    if(front(sin(a),0,cos(a))<-.32)continue;
    const y=height(a),v=height(q);
    const shade=fog+.034*cos(37*a)+.062*sin(13*a)+.028*sin(78*a);
    const tone=packed(mix(hue,mist,shade)),base=packed(mix(hue,mist,shade+.16));
    const line=z=>height(z)*.43+.009*cos(16*z+k);
    const A=pt(a,y),B=pt(q,v),C=pt(q-.024,line(q)),D=pt(a-.024,line(a));
    b.quad(A,B,C,D,tone,'',3);
    b.quad(D,C,pt(q-.024,-.103),pt(a-.024,-.103),base,'',3);
    if(!k&&t.season==='winter'&&max(y,v)>.128){
      const cap=(u,h)=>pt(u,h-max(0,h-.126)*(.25+.21*sin(123*u)+.064*sin(317*u)));
      b.quad(A,B,cap(q,v),cap(a,y),snow,'',3)
    }
    if(k===2)for(let l=0;l<4;l++){
      const u=a+l*(q-a)*.25,h=y+(v-y)*l*.25;
      b.face(pt(u-.0033,h-.008),pt(u+.0033,h-.008),pt(u,h+.006+.004*cos(j*3+l*8)),null,tone,'',3)
    }
  }
 }
}
