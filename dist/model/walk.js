// Книга 1, гл. 7 • Книга 4, гл. 21 • Книга 5, гл. 28 • Книга 6, гл. 8.
// Модель связей между помещениями. Масштаб, орнаменты и высоты условны.
import * as T from './three.module.min.js';
const pi=Math.PI,half=pi/2, turn=pi*2;
const clamp=(x,a,b)=>Math.min(b,Math.max(x,a));
function textures(r) {
 const dict={};
 function tex(n,w,h,draw){
   let c=document.createElement('canvas'); c.width=w; c.height=h;
   let g=c.getContext('2d'); draw(g,w,h);
   let t=new T.CanvasTexture(c); t.wrapS=t.wrapT=T.RepeatWrapping; t.anisotropy=4; dict[n]=t;
 }
 function noise(g,w,h,intensity){
    let pic=g.getImageData(0,0,w,h),px=pic.data;
    for(let i=0;i<px.length;i+=4){
      let d=(r()+r()-1)*intensity;
      for(let k=0;k<3;k++)px[i+k]+=d;
    }
    g.putImageData(pic,0,0);
 }
 function line(g,x,y,a,b,color='#dfb670',size=1){
    g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.strokeStyle=color;g.lineWidth=size;g.stroke();
 }
 function circle(g,x,y,rad,fill,stroke,b=1){
    g.beginPath();g.arc(x,y,rad,0,turn);g.fillStyle=fill;g.fill();
    if(stroke){g.strokeStyle=stroke;g.lineWidth=b;g.stroke()}
 }
 function glow(g,x,y,R,c){
   let gr=g.createRadialGradient(x,y,0,x,y,R);gr.addColorStop(0,c);gr.addColorStop(1,'transparent');
   g.fillStyle=gr;g.fillRect(x-R,y-R,R*2,R*2)
 }
 tex('base',4,4,(g,w,h)=>{g.fillStyle='white';g.fillRect(0,0,w,h)});
 for (let [n,rows,cols] of [['stone',12,7],['floor',9,7],['marble',1,1],['oak',16,1]]){
 tex(n,512,512,(g,W,H)=>{
   let w=W/cols,h=H/rows;
   g.fillStyle='#313036';g.fillRect(0,0,W,H);
   for(let j=0;j<rows;j++)for(let i=-1;i<cols;i++){
     let x=(i+(j%2)*.5)*w,y=j*h, v=(n=='marble'?239:158)+r()*40;
     let grad=g.createLinearGradient(x,y,x+w*.3,y+h);
     grad.addColorStop(0,'rgb('+[v,v,v-4].join(',')+')');v*=n=='marble'?.9:.8;
     grad.addColorStop(1,'rgb('+[v,v,v-4].join(',')+')');
     g.fillStyle=grad;g.beginPath();g.roundRect(x+1,y+1,w-2,h-2,n=='stone'?3:1);g.fill();
     line(g,x+3,y+1,x+w-3,y+1,'#ffffff55',1.3);
     line(g,x+w-1,y+3,x+w-1,y+h-2,'#00000055',1.5);
   }
   for(let i=0;i<750;i++){
     let x=r()*W,y=r()*H;glow(g,x,y,r()*45+3,i%2?'#ffffff13':'#00000015')
   }
   if(n=='oak'||n=='marble')for(let i=0;i<(n=='oak'?440:35);i++){
      let y=r()*H;
      g.beginPath();g.moveTo(-3,y);
      for(let j=0;j<=32;j++)g.lineTo(j*16,y+(n=='oak'?2:28)*Math.sin(j*.15+i*7)+(r()-.5)*(n=='oak'?1:9));
      g.strokeStyle=i%2?'#38150b39':'#ffedbf54';g.lineWidth=r()*2;g.stroke()
   }
   noise(g,W,H,n=='marble'?11:31)
 })}
 tex('sky',1024,512,(g,w,h)=>{
   g.fillStyle='#040716';g.fillRect(0,0,w,h);
   for(let i=0;i<155;i++){
      let x=r()*w,y=h*.5+Math.cos(x*.006)*100+(r()-.5)*175;
      glow(g,x,y,r()*125+30,i%2?'#294b8b21':'#45386536');
   }
   for(let i=0;i<4600;i++){
     let x=w*r(),y=h*r(),s=r()**6*1.2+.25;
     circle(g,x,y,s,['#abddff','#6b83b3','#fffde9','#ddd0ee'][i%4]);
     if(i%44==0){glow(g,x,y,6,'#88ceff99');line(g,x,y-4,x,y+4,'#cdeeff88',.75)}
   }
 });
 tex('glass',256,768,(g,w,h)=>{
   let bg=g.createLinearGradient(0,0,0,h);
   bg.addColorStop(0,'#102139');bg.addColorStop(.5,'#365882');bg.addColorStop(1,'#698fa7');
   g.fillStyle=bg;g.fillRect(0,0,w,h);
   for(let i=0;i<180;i++)glow(g,r()*w,r()*h,r()*16+9,i%2?'#91cbed66':'#16204d58');
   for(let j=-32;j<33;j++)for(let k=-9;k<8;k++){
     let x=32*k+(j%2)*16,y=41*j;
     g.fillStyle=['#27336555','#c0eafa34','#76c2e523','#e7953f47'][Math.floor(r()*4)];
     g.strokeStyle='#101e32db';g.lineWidth=1.8;
     g.beginPath();g.moveTo(x-16,y);g.lineTo(x,y+41);g.lineTo(x+16,y);g.lineTo(x,y-41);g.closePath();g.fill();g.stroke();
   }
   for(let x of [12,244,84,172]){line(g,x,0,x,h,'#162031',9);line(g,x-3,0,x-3,h,'#dda653',1.5)}
   for(let i=0;i<3;i++){
     let y=155+i*223;circle(g,128,y,46,'#293856','#d3a357',3);
     for(let k=0;k<8;k++)circle(g,128+27*Math.cos(k*pi/4),y+27*Math.sin(k*pi/4),10,'#699ece','#d5a75a',2);
     circle(g,128,y,15,'#c48b52','#f8c772',4);
   }
   noise(g,w,h,19);
 });
 tex('runner',256,512,(g,w,h)=>{
   g.fillStyle='#873338';g.fillRect(0,0,w,h);
   for(let x of [4,12,27,33,w-4,w-12,w-27,w-33])line(g,x,0,x,h,'#d5aa65',x%2?2:4);
   for(let j=0;j<32;j++)for(let x of [18,w-18])circle(g,x,j*16,3,'#edb964');
   for(let j=0;j<4;j++){
      g.save();g.translate(128,j*128+64);g.rotate(pi/4);
      for(let a of [30,35,42]){g.strokeStyle='#d7955488';g.lineWidth=2;g.strokeRect(-a,-a,a*2,a*2)}
      g.rotate(pi/4);g.strokeRect(-34,-34,68,68);g.restore()
   }
   noise(g,w,h,21)
 });
 let houses=[['Г','#8c2933'],['П','#cf9434'],['К','#204e77'],['С','#1d5549']];
 houses.forEach(([name,base],i)=>tex('banner'+i,256,512,(g,w,h)=>{
    g.fillStyle=base;g.fillRect(0,0,w,h);
    let gold=['#ebbd5a','#2e2119','#db9554','#c2c9c4'][i];
    for(let a of [7,15,25]){g.strokeStyle=gold;g.lineWidth=a===7?4:2;g.strokeRect(a,a,w-2*a,h-2*a)}
    g.save();g.translate(128,235);g.rotate(pi/4);g.strokeRect(-64,-64,128,128);g.strokeRect(-69,-69,138,138);g.restore();
    g.fillStyle=gold;g.font='bold 86px Georgia,serif';g.textAlign='center';g.fillText(name,128,262);
    for(let y of [86,392])for(let k=0;k<8;k++)line(g,128,y,128+Math.sin(k*pi/4)*(k%2?14:28),y+Math.cos(k*pi/4)*(k%2?14:28),gold,3);
    for(let k=0;k<w;k++)line(g,k,0,k,h,'rgba(0,0,0,'+(.17+.17*Math.sin(k*.095))+')',1.5);
    noise(g,w,h,24);
 }));
 for(let variant=0;variant<3;variant++)tex(['pear','apples','wine'][variant],512,400,(g,w,h)=>{
   g.fillStyle='#23191c';g.fillRect(0,0,w,h);glow(g,240,200,294,'#8d532c');
   for(let i=0;i<150;i++)glow(g,r()*w,r()*h,r()*32+1,'#6b3e1d66');
   g.fillStyle='#824e2c';g.beginPath();g.ellipse(256,232,189,131,0,0,pi);g.fill();
   for(let y=232;y<353;y+=11){let x=189*Math.sqrt(1-((y-232)/131)**2);line(g,256-x,y,256+x,y,'#d7a15c',4)}
   function fruit(x,y,R,pal){let c=g.createRadialGradient(x-R*.4,y-R*.5,0,x,y,R);pal.forEach((s,i)=>c.addColorStop(i*.5,s));circle(g,x,y,R,c)}
   for(let j=0;j<3;j++)for(let i=0;i<7;i++)fruit(117+i*45+r()*10,146+j*39+r()*9,31+r()*8,(i+j)%2?['#ffdc8d','#be4731','#64182a']:['#ffea99','#ec973e','#8f421c']);
   for(let i=0;i<32;i++)fruit(307+r()*115,202+r()*71,14,['#bc9bbb','#653a67','#302335']);
   if(variant==1){
     for(let j=0;j<3;j++)fruit(163+j*75,181-j*24,59,['#ffd583','#ba3629','#571611']);
     noise(g,w,h,27);return;
   }
   if(variant==2){
     g.fillStyle='#341527';g.fillRect(171,117,82,161);g.fillRect(192,38,38,96);line(g,194,41,194,268,'#f23324',5);
     g.fillStyle='#b98141';g.fillRect(171,152,82,81);
     for(let j=0;j<33;j++)fruit(233+r()*103,194+r()*93,19,['#fdd690','#8caa23','#344e0e']);
     noise(g,w,h,27);return;
   }
   let c=g.createRadialGradient(202,137,0,232,176,86);c.addColorStop(0,'#fdffa2');c.addColorStop(.58,'#8ab32b');c.addColorStop(1,'#36531a');
   g.fillStyle=c;g.beginPath();g.moveTo(216,74);g.bezierCurveTo(191,133,129,179,186,224);g.bezierCurveTo(272,267,327,195,261,118);g.bezierCurveTo(242,93,258,53,216,74);g.fill();line(g,232,71,249,35,'#402517',9);
   noise(g,w,h,26);
 });
 return dict;
}
function architecture(scene) {
 let seed=751221;
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
 const maps=textures(rnd), clock={value:0}, catalog={}, meshes=new Map(),shaders=new Map(), geometries={};
 const vertexShader=`
 varying vec3 N; varying vec3 P; varying vec2 U; varying vec3 C;
 uniform float t; uniform float kind;
 void main(){
   vec4 p=instanceMatrix*vec4(position,1.);
   N=normalize(mat3(instanceMatrix)*normal);
   P=p.xyz;U=uv;C=instanceColor;
   vec4 v=viewMatrix*p;
   if(kind>5.5){
     P=instanceMatrix[3].xyz;
     v=viewMatrix*vec4(P,1.);
     v.xy+=position.xy*vec2(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz));
   }
   gl_Position=projectionMatrix*v;
 }`;
 const fragmentShader=`
 varying vec3 N; varying vec3 P; varying vec2 U; varying vec3 C;
 uniform sampler2D tex;uniform float t; uniform float kind;
 float sq(float a){return a*a;}
 float grid(float a,float d){ return mod(a+d*.5,d)-d*.5; }
 void main(){
   float flick=.95+.04*sin(8.3*t+P.z*31.)+.04*cos(t*12.+P.x*10.);
   if(kind>5.5){
     float l=length((U-.5)*2.);
     if(l>1.)discard;
     if(kind>6.5)gl_FragColor=vec4(0.,0.,0.,(1.-smoothstep(.43,1.,l))*.7);
     else gl_FragColor=vec4(C,pow(1.-l,3.)*flick);
     return;
   }
   vec3 n=normalize(N);
   vec2 st=U; vec3 absn=abs(n);
   if(kind==1. || kind==2.){
     st=(absn.y>.65 ? P.xz : (absn.x>.65?P.zy:P.xy))/ (kind==2.? 5.4:5.);
   }
   vec3 d=texture2D(tex,st).rgb*C;
   if(kind>3.5){
     gl_FragColor=vec4(d*(kind==5.?flick*1.18:1.),1.);
     return;
   }
   bool hall=P.x>9.;
   vec3 eye=normalize(cameraPosition-P);
   float within=hall?12.65-abs(P.z):min(8.9-abs(P.x),12.9-abs(P.z));
   float fx=hall?grid(P.x-10.,6.):abs(P.x)-8.17;
   float fz=hall?abs(P.z)-12.23:grid(P.z-6.,9.);
   if(!hall&&P.x< -9.){fx=grid(P.x+14.,6.);fz=abs(P.z)-3.35;within=3.9-abs(P.z);}
   if(!hall&&P.z< -13.){fx=abs(P.x-6.3)-2.;fz=grid(P.z+15.,5.);within=2.-abs(P.x-6.3);}
   float r2=fx*fx+fz*fz+sq(P.y-(hall?3.1:(P.z< -13.?-.45:2.78)));
   vec3 ray=normalize(vec3(-fx, (hall?3.1:2.78)-P.y, -fz)+.001);
   float fire=clamp(5./(1.45+r2),0.,1.65)*(.35+.65*max(dot(n,ray),0.))*flick;
   float sky=clamp(.51+.35*n.y+.1*n.z-.14*n.x,.23,1.);
   float bounce=hall?.44:.25;
   float pool=hall?(.5+.5*cos(P.z*1.22+.15))*.45:0.;
   float edge=clamp(within,0.,1.1);
   float ao=mix(.59,1.,smoothstep(0.,1.,abs(P.y)+edge));
   if(n.y<.4)ao*=.69+.31*clamp(abs(P.y)*.8,0.,1.);
   if(hall&&n.y>.7&&P.y<.22&&P.x>14.&&P.x<50.){
     float under=min(abs(abs(P.z)-7.75),abs(abs(P.z)-2.75));
     ao*=.31+.69*smoothstep(.65,2.12,under);
   }
   vec3 sun=mix(vec3(.095,.145,.295),vec3(.45,.58,.87),sky);
   vec3 lum=sun*(hall?.87:.8)+vec3(1.,.62,.32)*(fire*1.75+(bounce+pool)*(.57+.28*n.y));
   if(hall)lum+=vec3(.22,.17,.12)*clamp(1.-abs(P.z)/15.,0.,1.);
   if(P.z< -13.&&P.x<9.)lum+=vec3(.33,.21,.1);
   vec3 rgb=d*lum*ao;
   float glint=pow(max(dot(normalize(eye+vec3(-.37,.72,-.57)),n),0.),30.);
   rgb+=vec3(1.,.78,.51)*pow(max(dot(normalize(eye+ray),n),0.),26.)*min(fire,.9)*.3;
   if(kind==3.)rgb+=vec3(.95,.64,.27)*(.095+.31*pow(max(1.-abs(dot(eye,n)),0.),3.)+glint);
   if(kind==2.)rgb+=.09*glint+.05*vec3(.42,.61,.78)*(1.-abs(dot(eye,n)));
   float dist=distance(cameraPosition,P);float fog=1.-exp(-.00017*dist*dist);
   gl_FragColor=vec4(mix(rgb,vec3(.13,.18,.285),min(fog,.62)),1.);
 }`;
 function shader(map,kind){
   let k=map+kind;
   if(!shaders.has(k))shaders.set(k,new T.ShaderMaterial({vertexShader,fragmentShader,uniforms:{t:clock,kind:{value:kind},tex:{value:maps[map]}},side:T.DoubleSide,transparent:kind>5,blending:kind==6?T.AdditiveBlending:T.NormalBlending,depthWrite:kind<=5}));
   return shaders.get(k)
 }
 const geo={box:new T.BoxGeometry(),plane:new T.PlaneGeometry(),rod:new T.CylinderGeometry(.5,.5,1,10),cone:new T.CylinderGeometry(.07,.5,1,9),ball:new T.SphereGeometry(.5,8,6),ring:new T.TorusGeometry(.5,.059,6,18),cup:new T.LatheGeometry([[0,0],[.061,0],[.066,.01],[.014,.024],[.012,.09],[.057,.117],[.074,.228],[.067,.236],[.06,.228],[.046,.135],[0,.12]].map(([x,y])=>new T.Vector2(x,y)),10)};
 let keys={},origin=[0,0,0,0];
 function loc(x,y,z,angle,fn){
   let old=origin,[X,Y,Z,A]=old;
   origin=[X+x*Math.cos(A)+z*Math.sin(A),Y+y,Z+z*Math.cos(A)-x*Math.sin(A),A+angle];fn();origin=old;
 }
 const eul=new T.Euler(),quat=new T.Quaternion(),pos=new T.Vector3(),sc=new T.Vector3();
 function elem(type,x,y,z,w,h,d,color,map='base',kind=0,angle=0,tilt=0,roll=0){
   let k=type+'_'+map+'_'+kind;
   if(!meshes.has(k))meshes.set(k,{type,map,kind,arr:[]});
   let [X,Y,Z,A]=origin; pos.set(X+x*Math.cos(A)+z*Math.sin(A),Y+y,Z+z*Math.cos(A)-x*Math.sin(A));
   quat.setFromEuler(eul.set(tilt,A+angle,roll,'YXZ'));sc.set(w,h,d);
   meshes.get(k).arr.push([new T.Matrix4().compose(pos,quat,sc),color]);
 }
 const stone=0xa69c8f, pale=0xbfafa0, gray=0x71695e, dark=0x302b2c, wood=0x803f25, brass=0xd89a43, ink=0x11151c;
 const block=(x,y,z,w,h,d,c=stone,m='stone',k=1)=>elem('box',x,y,z,w,h,d,c,m,k);
 const bar=(x,y,z,w,h,d,c=gray)=>block(x,y,z,w,h,d,c,'base',0);
 const metal=(x,y,z,w,h,d,c=brass)=>block(x,y,z,w,h,d,c,'base',3);
 const oak=(x,y,z,w,h,d,c=wood)=>block(x,y,z,w,h,d,c,'oak',0);
 const rod=(x,y,z,w,h,c=gray,k=0)=>elem('rod',x,y,z,w,h,w,c,'base',k);
 const ball=(x,y,z,w,h,d,c=brass,k=3)=>elem('ball',x,y,z,w,h,d,c,'base',k);
 const plate=(x,y,z,w,h,c,m='base',k=0)=>elem('plane',x,y,z,w,h,1,c,m,k);
 const floor=(x,y,z,w,d,c=0x9b968f,m='floor',k=2)=>elem('plane',x,y,z,w,d,1,c,m,k,0,-half);
 const glow=(x,y,z,w,h,c)=>plate(x,y,z,w,h,c,'base',6);
 function arch(w,H,rise,th,z,col,fill=false,map='base',kind=0){
   let k=['arc',w,H,rise,th,fill].join('_');
   if(!geo[k]){
     let q=new T.Shape(),x=w*.5,y=H-rise;
     if(fill==true){q.moveTo(-x,0);q.lineTo(x,0);q.lineTo(x,y);}
     else q.moveTo(x,y);
     q.quadraticCurveTo(x,y+rise*.56,0,H);q.quadraticCurveTo(-x,y+rise*.56,-x,y);
     if(fill==='top'){q.lineTo(-x,H+th);q.lineTo(x,H+th)}
     else if(!fill){q.lineTo(-x-th,y);q.quadraticCurveTo(-x-th,y+(rise+th)*.56,0,H+th);q.quadraticCurveTo(x+th,y+(rise+th)*.56,x+th,y)}
     else q.lineTo(-x,0);
     q.closePath();
     let g=new T.ShapeGeometry(q,11),uv=g.attributes.uv;
     for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/w+.5,uv.getY(i)/H);
     geo[k]=g;
   }
   elem(k,0,0,z,1,1,1,col,map,kind);
   if(!fill)for(let s of [-1,1])bar(s*(w+th)/2,(H-rise)/2,z-.04,th,H-rise,.095,col)
 }
 function frame(w,h,rise,z=0){
   for(let [o,b,c] of [[.26,.14,gray],[.19,.08,pale],[.1,.1,gray],[.05,.055,stone],[0,.05,dark]])arch(w+2*o,h+o,rise+o,b,z+.08-o*.12,c);
 }
 function window(w,h){
   let rise=w*.62;
   arch(w,h,rise,0,.05,0xffffff,true,'glass',4);frame(w,h,rise,.06);
   bar(0,-.115,.18,w+.9,.22,.58,pale);
   for(let x of [-w*.18,w*.18])bar(x,(h-rise)*.5,.17,.075,h-rise,.14,gray)
   for(let s of [-1,1])loc(s*w*.25,0,.1,0,()=>arch(w*.47,h-rise*.58,rise*.52,.065,.087,gray));
   elem('ring',0,h-rise*.55,.22,w*.29,w*.29,w*.29,gray);
   glow(0,h*.5,.32,w*2,h*1.4,0x11233a)
 }
 function pillar(x,z,h,r=.5){
   rod(x,h*.5,z,r*1.47,h,stone);
   for(let i=0;i<8;i++)rod(x+Math.cos(i*pi/4)*r*.73,h*.5,z+Math.sin(i*pi/4)*r*.73,r*.42,h,i%2?pale:gray);
   for(let y of [0,h-.52])for(let [a,b,w,c] of [[.09,.18,2.4,gray],[.23,.11,2.2,pale],[.38,.18,2.05,stone],[.485,.065,2.2,dark]])rod(x,y+a,z,w*r,b,c);
   for(let y of [1.15,h-1.12]){rod(x,y,z,1.97*r,.11,gray);rod(x,y+.065,z,1.98*r,.032,brass,3)}
 }
 function torch(x,y,z){
   bar(x,y-.42,z,.16,.91,.11,ink);bar(x,y-.61,z+.24,.08,.11,.5,ink);
   rod(x,y-.39,z+.46,.13,.65,brass,3);
   elem('cone',x,y-.12,z+.46,.4,.32,.4,ink,'base',0,0,pi);
   rod(x,y+.045,z+.46,.41,.06,brass,3);
   ball(x,y+.24,z+.46,.2,.49,.2,0xffad35,5);ball(x,y+.16,z+.48,.16,.33,.16,0xfff8a3,5);
   glow(x,y+.25,z+.46,2.9,3.3,0xa23b0a);glow(x,y+.25,z+.46,.93,1.46,0xff9d23);
 }
 function doors(w,h,open=false){
   for(let side of [-1,1])loc(side*w*.5,0,0,open?-side*half:0,()=>{
     let x=-side*w*.25;oak(x,h*.5,0,w*.5-.04,h,.23,0x6c341b);
     for(let k of [0,1,2]){
       let y=h*(k+.5)/3;oak(x,y,.115,w*.5-.36,h/3-.35,.07,0x4d281b);
       for(let s of [-1,1])oak(x+s*(w*.25-.22),y,.165,.08,h/3-.37,.06,wood);
       for(let s of [-1,1])oak(x,y+s*(h/6-.22),.165,w/2-.4,.08,.06,wood);
       metal(x,y,.18,w/2-.1,.118,.055,ink);
       for(let j=-2;j<=2;j++)ball(x+j*w*.083,y,.24,.069,.071,.07);
     }
     elem('ring',-side*(w/2-.32),1.48,.27,.37,.43,.31,brass,'base',3);
     ball(-side*(w/2-.32),1.68,.23,.17,.15,.15);
   });
 }
 function portal(w,h,total,open=true){
   arch(w,h,w*.53,total-h,.03,stone,'top','stone',1);
   frame(w,h,w*.53,.05);
   for(let s of [-1,1])pillar(s*(w*.5+.52),.1,h-w*.53,.38);
   if(!open){arch(w,h,w*.53,0,.04,0x55301e,true,'oak');doors(w,h-w*.53);}
 }
 function wall(w,h,gap=0){
   let len=(w-gap)/2;
   for(let s of [-1,1]){
     let x=s*(w+gap)/4;
     block(x,h/2,-.098,len,h,.196);
     for(let [y,sy,d,c] of [[.21,.42,.3,gray],[.46,.07,.33,pale],[h-.7,.31,.42,dark],[h-.43,.2,.59,gray]])bar(x,y,.02,len,sy,d,c)
   }
 }
 // Вестибюль и входные двери.
 floor(0,0,.25,18,25.5);
 for(let j=0;j<3;j++)floor(0,.009,9.5-5.3*j,2.7,5.31,0xffffff,'runner',0);
 bar(0,16.1,0,18.6,.4,26.4,0x191b23);
 loc(0,0,13,pi,()=>{
   wall(18,16,5.2);portal(5.2,8.2,16,false);
   for(let s of [-1,1]){
     loc(s*5.7,2,0,0,()=>window(2.25,9.4));torch(s*3.97,2.6,.12)
   }
   loc(0,9.35,0,0,()=>window(2.95,5.4))
 });
 // Cтороны вестибюля. Правая дверь в Большой зал.
 for(let s of [-1,1])loc(9*s,0,0,-s*half,()=>{
   let w=s==1?5.8:3.4,h=s==1?8.7:5.2;
   wall(26,16,w);portal(w,h,16,true);
   if(s==1)doors(w,h-w*.53,true);
   for(let b of [-1,1]) {
     pillar(6*b,.19,13,.52);torch(6*b,2.57,.78);
     pillar(11.8*b,.2,13,.54);
     loc(b*8.91,4.4,0,0,()=>window(2.7,8));
   }
   loc(0,10.25,0,0,()=>window(2,4.5));
   if(s<0){
     // Часы факультетов в нишах у стены.
     for(let j=0;j<4;j++)loc(-10.68+j*1.23,.15,.1,0,()=>{
       arch(1.13,3.45,.68,.06,.12,0x131517,true);arch(1.13,3.45,.68,.055,.13,pale);
       let c=[0xca3133,0xffb533,0x3983df,0x13966b][j];
       for(let u of [0,1]){
         elem('rod',0,.43+u*2.19,.4,.89,.14,.89,brass,'base',3);
         elem('rod',0,.29+u*2.45,.4,.99,.11,.99,dark);
         elem('rod',0,.54+u*1.95,.4,.82,.06,.82,brass,'base',3);
         for(let v of [-1,1])elem('rod',v*.177,1.02+u*1.01,.4,.026,1.06,.026,0xdacdac,'base',3,0,0,v*(u?-.33:.33));
       }
       
       for(let v of [-1,1])elem('rod',v*.42,1.56,.43,.052,2.04,.052,brass,'base',3);
       for(let t=0;t<80;t++){
         let phi=rnd()*turn,rad=.31*rnd()**.5, y=.59+rnd()*(.52-.12*j)-rad*.3;
         ball(rad*Math.cos(phi),y,.41+rad*Math.sin(phi),.079,.086,.079,c,4)
       }
       glow(0,.75,.59,1.25,1.25,c)
     })
   }
 });
 for(let z of [-12,-6,6,12]){
   for(let k=0;k<3;k++)loc(0,0,z+k*.16,0,()=>arch(16.8,15.7,3.15,.22,0,k==0?pale:gray));
   bar(0,15.9,z,18,.22,.4,dark)
 }
 // Широкая лестница из мрамора.
 for(let j=1;j<=24;j++){
   let y=j*.18,z=-4-(j-.5)*.34;
   block(0,y*.5,z,7.2,y,.342,0xf8f2d6,'marble',2);bar(0,y-.035,z+.185,7.24,.055,.084,0xdfd3be);
   for(let s of [-1,1]){
     bar(s*3.46,y+.035,z,.34,.15,.345,0xc9c0b2);
     rod(s*3.46,y+.535,z,.126,.92,pale);
     ball(s*3.46,y+.3,z,.217,.31,.22,pale,0);
   }
 }
 for(let s of [-1,1]){
   elem('box',s*3.46,3.27,-8.1,.32,.15,9.42,pale,'marble',2,0,.487);
   block(s*3.46,.69,-4.03,.69,1.36,.68,pale,'marble',2);
   bar(s*3.46,1.4,-4.02,.81,.14,.82,pale);ball(s*3.46,1.81,-4.03,.59,.62,.6);
   pillar(s*4.25,-12.12,12,.63);loc(s*4.25,0,-11.36,0,()=>torch(0,2.7,0))
 }
 block(0,2.16,-12.8,7.2,4.32,1.28,pale,'marble',2);
 loc(0,4.32,-13,0,()=>{
   portal(6.46,8.19,11.7,false);for(let s of [-1,1])torch(s*3.11,2.8,.4)
 });
 block(0,2.17,-13.16,6.46,4.34,.32);block(-6.115,8,-13.18,5.77,16,.36);
 block(4.115,8,-13.18,1.77,16,.36);block(8.47,8,-13.18,1.06,16,.36);
 loc(-6.65,2.85,-13,0,()=>window(2.3,8.5));
 loc(6.47,0,-13,0,()=>{portal(2.94,4.9,16);loc(0,6.4,0,0,()=>window(2.2,5.5))});
 // Подземная лестница к кухне и натюрморт с грушей.
 for(let i=0;i<16;i++)block(6.47,-3.03+(3-.18*i)/2,-12.67-.34*i,2.99,3-.18*i,.35,stone,'marble',2);
 floor(6.46,-2.88,-21.67,3.1,7.5);
 for(let s of [-1,1])loc(6.47+1.5*s,-2.88,-19.16,-s*half,()=>{
   wall(12.45,7.25);torch(s*-2.98,3.16,0);torch(s*3.22,5.5,0);
   for(let j=0;j<2;j++){
     let x=s*(-4.99+j*4.32),y=1.93+j*.65;
     metal(x,y,.1,1.75,1.36,.18);plate(x,y,.199,1.63,1.24,0xffebbe,j?'apples':'wine')
   }
 });
 bar(6.47,4.5,-19.2,3,.47,12.6,dark);
 loc(6.47,-2.88,-25.3,0,()=>{
   wall(3,7.3);metal(0,1.75,.12,2.53,2.07,.24);bar(0,1.75,.244,2.36,1.92,.08,ink);plate(0,1.75,.31,2.25,1.8,0xffffff,'pear',4);
   glow(0,2.19,.37,2.1,2.8,0x2f1707)
 });
 // Малый зал. По книге перед распределением он был пуст.
 floor(-13.75,0,0,9.65,8);
 bar(-13.75,6.45,0,9.5,.33,8,0x22212e);
 loc(-9.4,0,0,-half,()=>{wall(8,6.4,3.4);portal(3.4,5.2,6.4)});
 loc(-18.5,0,0,half,()=>{
   wall(8,6.4);
   for(let x of [-1.9,0,1.9])loc(x,1.1,0,0,()=>window(1.23,4.45));
   for(let x of [-3.38,3.38])torch(x,2.6,.1)
 });
 for(let s of [-1,1])loc(-13.95,0,4*s,s===1?pi:0,()=>{
   wall(9.16,6.4);
   for(let x of [-3.4,0,3.4]){pillar(x,.05,5.75,.33);torch(x,2.68,.31)}
 });
 // Большой зал. Примерные пропорции по количеству мест и столов.
 floor(35.5,0,0,53.15,26,0x928779);
 floor(35.75,16.22,0,53.3,26.41,0xffffff,'sky',4);
 // Другая сторона зачарованного потолка видна благодаря двустороннему материалу.
 loc(9.4,0,0,half,()=>{
   wall(26,16.35,5.8);portal(5.8,8.7,16.35);
   for(let x of [-9,-5.5,5.5,9])loc(x,2.2,0,0,()=>window(2.03,9.46));
   loc(0,10,0,0,()=>window(3.3,4.81))
 });
 for(let s of [-1,1])loc(35.7,0,13*s,s>0?pi:0,()=>{
   wall(52.62,16.32);
   for(let j=0;j<=8;j++){
     let x=(-25.7+6*j)*(-s);
     pillar(x,.11,13.8,.53);torch(x,2.88,.69);
     if(j<8)loc(x-s*3,0,0,0,()=>{
       arch(5.34,14.54,3.54,.22,.27,pale);arch(5.08,14.26,3.26,.14,.28,gray);
       loc(0,1.71,0,0,()=>window(3.6,10.9));
     })
   }
   for(let y of [13.77,14.2,15.85])bar(0,y,.21,52.7,.21,.41,y==14.2?brass:gray)
 });
 loc(62,0,0,-half,()=>{
   wall(26,16.32);
   for(let j=-3;j<=3;j++){
     let h=12.96-Math.abs(j)*1.47;
     loc(j*3.28,1.71,0,0,()=>window(2.52,h));
     if(j!==-3)pillar(j*3.28-1.64,.14,13.72,.32)
   }
   for(let i=0;i<4;i++){
     let x=(i-1.5)*5.82;
     metal(x,12.45,1.43,2.92,.08,.09);plate(x,9.45,1.43,2.35,5.93,0xffffff,'banner'+i,0);
     for(let s of [-1,1])ball(x+s*1.5,12.45,1.43,.17,.17,.17)
   }
 });
 // Ритм лавок, золотые приборы, кафедра.
 function table(L,A,teachers=false){
   let w=teachers?1.52:1.28;
   oak(0,.84,0,w,.15,L,0x864c2b);
   for(let s of [-1,1]){
     metal(s*(w/2-.025),.861,0,.035,.039,L);
     if(!teachers)oak(s*1.05,.47,0,.41,.12,L-.27);
   }
   for(let j=0;j<L/3;j++){
      let z=j*3-L/2+1.3;
      oak(0,.4,z,.82,.79,.25,0x613622);
      oak(0,.12,z,1.29,.18,.29,0x533119);
      if(!teachers)for(let x of [-1.05,1.05])oak(x,.22,z,.28,.45,.2)
   }
   for(let j=0;j<A;j++){
     let z=(j+.5)*L/A-L/2;
     for(let x of teachers?[1]:[-1,1]){
       elem('cup',x*.26,.924,z+.265,1,1,1,0xc08437,'base',3);
       elem('rod',x*.39,.928,z,.334,.02,.334,brass,'base',3);
       elem('ring',x*.39,.94,z,.326,.331,.33,0xffc460,'base',3,0,half);
       if(teachers){
         oak(1.11,.51,z,.61,.115,.68);oak(1.42,1,z,.123,1.83,.66);
         for(let s of [-1,1]){
           oak(1.38,1.15,z+.35*s,.11,2.25,.105);ball(1.39,2.31,z+.35*s,.145,.2,.15);
           oak(.87,.24,z+.31*s,.095,.49,.095)
         }
       }
     }
     if(j%3===0){
       rod(0,1.1,z,.037,.35,brass,3);rod(0,.956,z,.178,.056,brass,3);
       rod(0,1.438,z,.067,.36,0xe8d0a8);ball(0,1.7,z,.068,.167,.067,0xffdd84,5);glow(0,1.7,z,.82,.92,0xff872b)
     }
   }
 }
 for(let z of [-7.75,-2.75,2.75,7.75])loc(32,0,z,half,()=>table(36,47));
 for(let i=0;i<3;i++)block(57.5+i*.27,.09+i*.18,0,8.95-i*.55,.18,23.35-i*.53,pale,'marble',2);
 loc(57.18,.54,0,0,()=>table(20,16,true));
 // Табурет и шляпа перед преподавательским столом.
 loc(54.84,.54,0,0,()=>{
   for(let s of [-.18,.18])for(let b of [-.18,.18])oak(s,.35,b,.067,.69,.067);
   rod(0,.73,0,.67,.114,wood);rod(0,.816,0,.78,.052,0x412418);
   for(let j=0;j<8;j++){let size=.52-.058*j;elem('cone',j<5?0:(j-4)*.053,.867+.075*j,0,size,.145,size,0x492919,'oak',0,0,0,j>=5?-.4:0)}
 });
 // Лучины светятся независимо, приборы объединены в группы экземпляров.
 for(let j=0;j<1130;j++){
   let x=11.7+rnd()*48,z=(rnd()-.5)*22.77,y=4.4+rnd()**1.58*10.84, h=.18+rnd()*.39;
   elem('rod',x,y,z,.068,h,.068,0xffdc9e,'base',5);
   ball(x,y+h*.5+.08,z,.075,.167,.075,0xffdd82,5);
   let size=.61+rnd()*.54;
   glow(x,y+h/2+.056,z,size,size*1.23,0xe97523);
 }
 for(let {type,map,kind,arr} of meshes.values()){
   let batch=new T.InstancedMesh(geo[type],shader(map,kind),arr.length),c=new T.Color();
   for(let j=0;j<arr.length;j++){batch.setMatrixAt(j,arr[j][0]);batch.setColorAt(j,c.setHex(arr[j][1],T.LinearSRGBColorSpace))}
   batch.computeBoundingSphere();scene.add(batch)
 }
 return {clock, dispose(){
   for(let x of Object.values(maps))x.dispose();
   for(let m of shaders.values())m.dispose();
   for(let g of Object.values(geo))g.dispose();
   for(let b of scene.children)b.dispose?.();scene.clear()
 }};
}
const vistas={
 entrance:['Вестибюль',0,10,-.155,.196,'Книга 1, гл. 7 · Книга 5, гл. 28'],
 hall:['Большой зал',10.9,0,-half,.218,'Книга 1, гл. 7'],
 antechamber:['Малый зал',-10.7,0,half,.13,'Книга 1, гл. 7'],
 pear:['Ход к кухне',6.47,-20.1,0,.01,'Книга 4, гл. 21']
};
function elevation(x,z){
 if(x>13)return clamp((x-53.02)/.85,0,1)*.54;
 if(x>4.7&&x<8.4&&z< -12.5)return -clamp((-12.5-z)*.18/.34,0,2.88);
 if(Math.abs(x)<3.25&&z< -4)return clamp((-4-z)*.18/.34,0,4.32);
 return 0
}
function clear(x,z) {
 let a=Math.abs(z),b=Math.abs(x);
 if(z< -12.3&&x>5.38&&x<7.54&&z> -24.49)return true;
 if(x< -10.18)return x> -17.86&&a<3.14;
 if(x< -7.74)return a<1.32;
 if(x>10.22){
    if(a>11.84||x>60.97)return false;
    if(x>13.65&&x<50.35&&(Math.abs(a-2.75)<1.56||Math.abs(a-7.75)<1.56))return false;
    if(x>56&&x<59.12&&a<10.38)return false;
    if(Math.hypot(x-54.84,z)<.67)return false;
    return true
 }
 if(x>7.7)return a<2.19;
 if(a>12.38)return false;
 if(z< -3.36&&b>2.88&&b<4.15)return false;
 if(z< -10.91&&b>2.88&&b<5.28)return false;
 return true
}
const css=`
:host{position:absolute;inset:0;display:block;background:#08101b;overflow:hidden;isolation:isolate;color:#fff;--warm:var(--gold,#eac989);font:16px/1.35 system-ui,sans-serif;touch-action:none;user-select:none}
*{box-sizing:border-box}
[hidden]{display:none!important}
#view, #photo,#pano{position:absolute;inset:0;width:100%;height:100%;display:block;object-fit:cover;touch-action:none;outline:none}
#view,#pano{cursor:grab}
#view:active,#pano:active{cursor:grabbing}
#mask{position:absolute;inset:0;pointer-events:none;background:linear-gradient(180deg,#040918da,transparent 22%,transparent 69%,#030816ed 100%),radial-gradient(ellipse at center,transparent 56%,#040b1577)}
header{position:absolute;top:max(20px,env(safe-area-inset-top));left:max(24px,env(safe-area-inset-left));right:80px;text-shadow:0 1px 6px #080e15;pointer-events:none}
h2{margin:.18em 0 .1em;font:normal clamp(24px,3vw,40px)/1.12 var(--serif,Georgia),serif}
small{font-size:12px;letter-spacing:.13em;text-transform:uppercase;color:var(--warm)}
#cite{font-size:13px;color:#f7ecd7}
button{font:inherit;cursor:pointer;color:#ffefd6;background:#101c30de;box-shadow:0 1px 10px #05080fa6;border:1px solid #daba7990;padding:10px 15px;border-radius:9px;min-height:42px;touch-action:manipulation}
button:hover, button:focus-visible{color:#ffde9d;border-color:#e6cd93;background:#2c3142}
button:focus-visible{outline:2px solid var(--warm);outline-offset:3px}
#act{position:absolute;bottom:155px;left:50%;transform:translateX(-50%);color:var(--warm);font-weight:600;background:#142334f7}
#nav{position:absolute;bottom:max(20px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);width:max-content;max-width:95%;text-align:center}
#nav p{margin:0 auto 12px;font-size:14px;text-shadow:0 1px 3px #000,0 0 7px #000}
#nav nav{display:flex;justify-content:center;background:#081528e6;border:1px solid #daba7990;border-radius:11px;overflow:hidden;margin:auto;width:fit-content}
nav button{background:transparent;color:white;border:none;box-shadow:none;border-radius:0;font:normal 17px var(--serif,Georgia),serif;min-height:46px;border-right:1px solid #cfb16a48}
nav button:focus-visible{outline-offset:-4px}
nav button:last-child{border-right:0}
nav button[aria-pressed=true]{color:#ffda8e;background:#b386412e;box-shadow:inset 0 -2px 0 var(--warm)}
#stick{position:absolute;width:122px;height:122px;border-radius:50%;left:24px;bottom:max(28px,env(safe-area-inset-bottom));background:#11233988;border:1px solid #efd4a68f;box-shadow:inset 0 0 19px #071315bd;touch-action:none;cursor:move;display:flex;align-items:center;justify-content:center}
#stick i{width:47px;height:47px;border:1px solid #e8c27c;border-radius:50%;background:radial-gradient(circle at 35% 20%,#e1c693b0,#965b1966);box-shadow:0 0 18px #05102580}
#stick:after{content:'';position:absolute;width:92px;height:92px;border:2px dashed #d2b88754;border-radius:50%;pointer-events:none}
#mobile{display:none}
@media (max-width:920px),(pointer:coarse){
 #stick{width:106px;height:106px;bottom:86px;left:20px}
 #pc{display:none}#mobile{display:inline}
 #act{bottom:145px;max-width:43%;left:62%;font-size:14px;min-width:135px;padding:9px 10px}
 #nav{bottom:max(12px,env(safe-area-inset-bottom));width:calc(100% - 16px)}
 #nav p{font-size:12px;margin-bottom:7px}
 #nav button{font-size:14px;padding:7px;line-height:1.12}
 header{left:16px}small{letter-spacing:.08em;font-size:11px}
}
@media(max-height:500px){header{top:9px;left:12px}h2{font-size:23px}#nav{bottom:6px}#nav p{margin-bottom:5px}#nav button{min-height:38px}#stick{left:15px;bottom:45px;transform:scale(.85)}#act{bottom:86px;left:50%}#cite{font-size:12px}}
`;
// Perspective projection from six matched 90° renders of the same geometry.
// Faces in the atlas, left to right: −Z / +X / +Z, then −X / +Y / −Y.
function projectCube(src,N,W,H,yaw,pitch,dest,full=true){
 const cs=Math.cos(yaw),sn=Math.sin(yaw),ct=Math.cos(pitch),st=Math.sin(pitch);
 const angle=Math.min(1.3,Math.tan((W/H<.85?85:71)*pi/360));
 const step=2*angle/H, stride=3*N, texmax=N-1.001;
 let off=0;
 for(let row=0;row<H;row++){
   const sy=(H*.5-row-.5)*step,y=ct*sy+st,pz=st*sy-ct,absY=Math.abs(y);
   let x=(.5-W*.5)*step*cs+sn*pz,z=(W*.5-.5)*step*sn+cs*pz;
   for(let i=0;i<W;i++,x+=step*cs,z-=step*sn){
     let u,v,b;const ax=Math.abs(x),az=Math.abs(z);
     if(ax>absY&&ax>az){
       if(x>0){b=N;u=z/ax}else{b=N*stride;u=-z/ax}
       v=-y/ax
     }else if(az>absY){
       if(z>0){b=2*N;u=-x/az}else{b=0;u=x/az}
       v=-y/az
     }else{
       b=N*stride+(y>0?N:2*N);u=x/absY;v=(y>0?-z:z)/absY
     }
     u=Math.max(0,Math.min(texmax,(u+1)*N*.5-.5));v=Math.max(0,Math.min(texmax,(v+1)*N*.5-.5));
     if(!full){
       dest[off++]=src[b+((u+.5)|0)+((v+.5)|0)*stride];continue;
     }
     let a=u|0,c=v|0,f=u-a,g=v-c,j=b+c*stride+a;
     let p=src[j],q=src[j+1],r=src[j+stride],s=src[j+stride+1];
     let k=(1-f)*(1-g),l=f*(1-g),m=(1-f)*g,n=f*g;
     dest[off++]=0xff000000|(((p&255)*k+(q&255)*l+(r&255)*m+(s&255)*n+.5)|0)
      |(((p>>>8&255)*k+(q>>>8&255)*l+(r>>>8&255)*m+(s>>>8&255)*n+.5)<<8)
      |(((p>>>16&255)*k+(q>>>16&255)*l+(r>>>16&255)*m+(s>>>16&255)*n+.5)<<16);
   }
 }
}
function panorama(root,shell,on,signal){
 const get=id=>root.getElementById(id),stage=document.createElement('canvas'),im=get('photo');
 let context=stage.getContext('2d',{alpha:false});
 if(!context)return null;
 stage.id='pano';stage.hidden=true;stage.tabIndex=0;stage.setAttribute('aria-label','Круговая панорама. Стрелки поворачивают обзор. Пробел возвращает исходный вид.');
 im.after(stage);
 let pixels=null,N=0,room='',stamp=0,yaw=0,pitch=0,drag=null,paintId=0,finishTimer=0,source=null,buf=null,words=null;
 let targetYaw=0,targetPitch=0,previousTime=0;
 const stop=()=>{cancelAnimationFrame(paintId);paintId=0;clearTimeout(finishTimer);if(source)source.onload=source.onerror=null;source=null;pixels=null;drag=null;previousTime=0};
 signal.addEventListener('abort',stop,{once:true});
 function draw(hi){
   if(!pixels||signal.aborted)return;
   const w=Math.max(2,shell.clientWidth),h=Math.max(2,shell.clientHeight);
   let factor=Math.min(hi?Math.min(devicePixelRatio||1,1.75):1,Math.sqrt((hi?1920000:340000)/(w*h)));
   let W=Math.max(1,Math.round(w*factor)),H=Math.max(1,Math.round(h*factor));
   if(!buf||stage.width!==W||stage.height!==H){
     stage.width=W;stage.height=H;buf=context.createImageData(W,H);words=new Uint32Array(buf.data.buffer)
   }
   projectCube(pixels,N,W,H,yaw,pitch,words,hi);context.putImageData(buf,0,0);
 }
 function tick(now){
    paintId=0;
    if(!pixels||signal.aborted)return;
    let k=drag?1:1-Math.exp(-Math.min(75,previousTime?now-previousTime:17)*.022);previousTime=now;
    yaw+=(targetYaw-yaw)*k;pitch+=(targetPitch-pitch)*k;
    let done=Math.abs(yaw-targetYaw)+Math.abs(pitch-targetPitch)<.002;
    if(done){yaw=targetYaw;pitch=targetPitch}
    draw(false);
    if(!done)paintId=requestAnimationFrame(tick);
    else{previousTime=0;finishTimer=setTimeout(()=>draw(true),115)}
 }
 function move(turn,tilt){
   targetYaw+=turn;targetPitch=clamp(targetPitch+tilt,-half,half);clearTimeout(finishTimer);
   if(!paintId)paintId=requestAnimationFrame(tick)
 }
 function center(){targetYaw=yaw+Math.atan2(Math.sin(vistas[room][3]-yaw),Math.cos(vistas[room][3]-yaw));targetPitch=vistas[room][4];move(0,0)}
 function load(id){
   stop();room=id;let ticket=++stamp;
   stage.hidden=true;im.hidden=false;
   get('tag').textContent='Панорама 360° · Масштаб условный';
   get('hint').textContent='Загружается круговая панорама…';
   const complete=()=>ticket===stamp&&!signal.aborted;
   const fallback=()=>{
     if(!complete())return;
     get('tag').textContent='Виды модели · Масштаб условный';get('hint').textContent='Выберите помещение для просмотра.';
     stage.hidden=true;im.hidden=false
   };
   const img=new Image();source=img;
   img.onerror=fallback;
   img.onload=()=>{
    if(!complete())return;
    try{
     let temp=document.createElement('canvas'),w=img.naturalWidth,h=img.naturalHeight;N=w/3;
     if(!w||N!==h/2)return fallback();
     temp.width=w;temp.height=h;
     let ctx=temp.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0);
     pixels=new Uint32Array(ctx.getImageData(0,0,w,h).data.buffer);temp.width=temp.height=1;
     yaw=targetYaw=vistas[id][3];pitch=targetPitch=vistas[id][4];
     draw(true);stage.hidden=false;im.hidden=true;
     source=null;get('hint').textContent='Тяните панораму или нажимайте стрелки для обзора.';
    }catch(error){fallback()}
   };
   img.src=new URL('./'+id+'-360.webp',import.meta.url).href;
 }
 on(stage,'pointerdown',e=>{
    if(e.button!==0||drag)return;
    stage.focus({preventScroll:true});stage.setPointerCapture(e.pointerId);targetYaw=yaw;targetPitch=pitch;
    drag={id:e.pointerId,ox:e.clientX,oy:e.clientY,x:e.clientX,y:e.clientY,moved:false};
 });
 on(stage,'pointermove',e=>{
    if(e.pointerId!==drag?.id)return;
    if(!drag.moved&&Math.hypot(e.clientX-drag.ox,e.clientY-drag.oy)<4)return;
    let rate=1.9/Math.min(970,Math.max(340,shell.clientHeight));
    move((e.clientX-drag.x)*rate,(e.clientY-drag.y)*rate);
    drag.x=e.clientX;drag.y=e.clientY;drag.moved=true;
 });
 for(let evt of ['pointerup','pointercancel','lostpointercapture'])on(stage,evt,e=>{
    if(e.pointerId!==drag?.id)return;
    if(evt==='pointerup'&&!drag.moved){
      let rect=stage.getBoundingClientRect(),sx=(e.clientX-rect.left-rect.width*.5)/rect.height,sy=(e.clientY-rect.top)/rect.height-.5;
      if(Math.abs(sx)+Math.abs(sy)<.06)center();else move(-Math.atan(1.45*sx),-Math.atan(1.45*sy));
    }
    drag=null
 });
 on(window,'keydown',e=>{
   if(stage.hidden||e.altKey||e.ctrlKey||e.metaKey)return;
   let cmd={ArrowLeft:[.175,0],ArrowRight:[-.175,0],ArrowUp:[0,.125],ArrowDown:[0,-.125],KeyA:[.175,0],KeyD:[-.175,0],KeyW:[0,.125],KeyS:[0,-.125]}[e.code];
   let reset=e.code==='Home'||e.code==='Space'&&root.activeElement?.tagName!=='BUTTON';
   if(!cmd&&!reset)return;
   e.preventDefault();e.stopPropagation();
   if(cmd)move(...cmd);else center();
 },{capture:true});
 on(window,'resize',()=>move(0,0));
 if(typeof ResizeObserver!=='undefined'){
   const watcher=new ResizeObserver(()=>move(0,0));watcher.observe(shell);
   signal.addEventListener('abort',()=>watcher.disconnect(),{once:true})
 }
 return load
}

export function startWalk(host,startRoomId,onNavigate){
 const shell=document.createElement('section');host.prepend(shell);
 const root=shell.attachShadow({mode:'open'}), lifecycle=new AbortController(),signal=lifecycle.signal;
 const on=(el,event,f,opts={})=>el.addEventListener(event,f,{...opts,signal});
 const get=s=>root.getElementById(s);
 root.innerHTML='<style>'+css+'</style><canvas id="view" tabindex="0" aria-label="Модель замка. Идите вперёд стрелкой вверх, поворачивайте стрелками влево и вправо."></canvas><img id="photo" hidden alt="Вид на помещение"><div id="mask"></div><header><small id="tag">3D-модель · Масштаб условный</small><h2 id="room" aria-live="polite"></h2><div id="cite"></div></header><button id="act" hidden></button><div id="stick" role="group" aria-label="Перетащите рукоятку, чтобы идти"><i></i></div><div id="nav"><p id="hint"><span id="pc">Ходьба — WASD или стрелки. Для обзора тяните мышью.</span><span id="mobile">Идите джойстиком, осматривайтесь пальцем.</span></p><nav aria-label="Выбрать помещение"></nav></div>';
 const view=get('view'), stick=get('stick'), knob=stick.firstChild;
 let loadPano=null,scene=new T.Scene(),camera=new T.PerspectiveCamera(71,1,.052,132),renderer,model,id='',x,z,yaw,pitch,frame=0,disposed=false,isStatic=false,action=null,drag=null,pad=null,fx=0,fz=0;
 const keys=new Set(), buttons={},start=vistas[startRoomId]?startRoomId:'entrance';
 function reset(){keys.clear();fx=fz=0;drag=pad=null;knob.style.transform=''}
 function sync(room,force=false){
    if(id===room&&!force)return;
    id=room;get('room').textContent=vistas[room][0];get('cite').textContent=vistas[room][5];
    for(let k in buttons)buttons[k].setAttribute('aria-pressed',k===room?'true':'false');
    if(isStatic){
      let pic=get('photo');pic.src=new URL('./'+room+'.webp',import.meta.url).href;pic.alt=vistas[room][0];loadPano?.(room);
    }
 }
 function jump(room){
    reset();[,x,z,yaw,pitch]=vistas[room];
    sync(room,true);
    if(!isStatic)view.focus({preventScroll:true}); showAction()
 }
 for(let [key,[title]] of Object.entries(vistas)){
   let b=document.createElement('button');b.type='button';b.textContent=title;buttons[key]=b;
   on(b,'click',()=>jump(key));root.querySelector('nav').appendChild(b)
 }
 function showAction(){
    const target=isStatic?id:Math.abs(x)<2.8&&z>10.85?'grounds':Math.abs(x)<2.82&&z< -10.1?'stairs':z< -19?'pear':null;
    if(target===action)return;action=target;get('act').hidden=!target;
    if(target)get('act').textContent=({grounds:'Выйти из замка',stairs:'На верхние этажи',pear:'Осмотреть грушу'})[target]||'Открыть описание'
 }
 function go(){if(action)onNavigate(action)}
 on(get('act'),'click',go);
 function showStills(){
    if(isStatic||disposed)return;
    isStatic=true;cancelAnimationFrame(frame);reset();
    view.hidden=stick.hidden=true;get('photo').hidden=false;
    get('tag').textContent='Виды модели · Масштаб условный';
    get('hint').textContent='WebGL недоступен. Выберите вид замка.';
    try{loadPano=panorama(root,shell,on,signal)}catch{}
    jump(id||start)
 }
 function cleanup(){
    if(disposed)return;disposed=true;cancelAnimationFrame(frame);lifecycle.abort();resizeObserver?.disconnect();
    model?.dispose();renderer?.dispose();renderer?.forceContextLoss?.();shell.remove()
 }
 let resizeObserver;
 try{
   let ctx=view.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});
   if(!ctx){showStills();return cleanup}
   renderer=new T.WebGLRenderer({canvas:view,context:ctx});renderer.setClearColor(0x091221);
   if(renderer.debug)renderer.debug.onShaderError=()=>queueMicrotask(showStills);
   model=architecture(scene);
 }catch(error){console.warn('Не удалось открыть трёхмерную модель.',error);showStills();return cleanup}
 function resize(){
   let w=Math.max(shell.clientWidth,1),h=Math.max(shell.clientHeight,1);
   camera.aspect=w/h;camera.fov=camera.aspect<.85?85:71;camera.updateProjectionMatrix();
   renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.6,Math.sqrt(1900000/(w*h))));
   renderer.setSize(w,h,false)
 }
 resize();if(typeof ResizeObserver!='undefined'){resizeObserver=new ResizeObserver(resize);resizeObserver.observe(shell)}
 on(window,'resize',resize);on(window,'blur',reset);on(view,'webglcontextlost',showStills);
 on(view,'pointerdown',e=>{
   if(drag||e.button!==0)return;
   view.focus({preventScroll:true});view.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY}
 });
 on(view,'pointermove',e=>{
   if(drag?.id!==e.pointerId)return;
   let scale=1.87/Math.min(Math.max(shell.clientHeight,380),760);
   yaw-=(e.clientX-drag.x)*scale;pitch=clamp(pitch-(e.clientY-drag.y)*scale,-1.1,1.48);
   drag.x=e.clientX;drag.y=e.clientY
 });
 function joy(e){
   if(pad!==e.pointerId)return;
   let r=stick.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2;
   let mag=Math.max(Math.hypot(dx,dy),r.width*.31);fx=dx/mag;fz=-dy/mag;
   knob.style.transform='translate('+(fx*32)+'px,'+(-fz*32)+'px)'
 }
 on(stick,'pointerdown',e=>{if(pad!==null)return;stick.setPointerCapture(e.pointerId);pad=e.pointerId;joy(e)});
 on(stick,'pointermove',joy);
 for(let event of ['pointerup','lostpointercapture','pointercancel']){
   on(view,event,e=>{if(e.pointerId===drag?.id)drag=null});
   on(stick,event,e=>{if(e.pointerId===pad){pad=null;fx=fz=0;knob.style.transform=''}})
 }
 const codes=['KeyW','KeyA','KeyS','KeyD','KeyQ','KeyE','ArrowUp','ArrowDown','ArrowRight','ArrowLeft','PageUp','PageDown','ShiftLeft','ShiftRight','Space'];
 function input(e){
   if(disposed||isStatic||e.altKey||e.ctrlKey||e.metaKey||!codes.includes(e.code))return;
   if(e.code==='Space'&&root.activeElement?.tagName==='BUTTON')return;
   e.preventDefault();e.stopPropagation();
   if(e.type==='keyup')keys.delete(e.code);
   else if(e.code==='Space'&&action&&!e.repeat)go();
   else keys.add(e.code)
 }
 on(window,'keydown',input,{capture:true});on(window,'keyup',input,{capture:true});
 let last=0,prev=-100,elapsed=0,level=0;
 const down=(...codes)=>codes.some(k=>keys.has(k))?1:0;
 function animate(now){
   if(disposed||isStatic)return;
   frame=requestAnimationFrame(animate);
   if(document.hidden)return;
   let moving=keys.size||fx||fz||drag;
   if(now-prev<(moving?13:44))return;
   let dt=Math.min((now-last)/1000,.065);last=prev=now;elapsed+=dt;
   yaw+=(down('ArrowLeft','KeyQ')-down('ArrowRight','KeyE'))*1.76*dt;
   pitch=clamp(pitch+(down('PageUp')-down('PageDown'))*1.21*dt,-1.1,1.48);
   let u=fx+down('KeyD')-down('KeyA'),v=fz+down('KeyW','ArrowUp')-down('KeyS','ArrowDown');
   let pace=(down('ShiftLeft','ShiftRight')?6.35:3.99)*dt/Math.max(1,Math.hypot(u,v));
   let dx=(u*Math.cos(yaw)-v*Math.sin(yaw))*pace,dz=(-u*Math.sin(yaw)-v*Math.cos(yaw))*pace;
   if(clear(x+dx,z))x+=dx;if(clear(x,z+dz))z+=dz;
   sync(x>9.16?'hall':x< -9.15?'antechamber':z< -12.57?'pear':'entrance');showAction();
   camera.position.set(x,1.76+elevation(x,z),z);camera.rotation.set(pitch,yaw,0,'YXZ');
   model.clock.value=elapsed;
   try{renderer.render(scene,camera)}catch(error){console.warn('Ошибка отображения модели.',error);showStills()}
 }
 jump(start);frame=requestAnimationFrame(animate);
 return cleanup
}
