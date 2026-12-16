// Repeating, seeded surface patterns. Dimensions correspond to the mesh's metre-based UVs.
import {PI,TAU,rng,clamp} from './mesh.js?v=e99055d1f7e2';
const {sin,cos,abs,pow,sqrt,min}=Math;
function circle(g,x,y,r,c,stroke=0){
 g.beginPath();g.arc(x,y,r,0,TAU);if(stroke){g.lineWidth=stroke;g.strokeStyle=c;g.stroke()}else{g.fillStyle=c;g.fill()}
}
function star(g,x,y,r,n,c,ratio=.42){
 g.beginPath();
 for(let j=0;j<2*n;j++){
   const a=PI*j/n,b=(j%2?ratio:1)*r;g.lineTo(x+b*sin(a),y+b*cos(a))
 }
 g.closePath();g.fillStyle=c;g.fill()
}
function line(g,c,x,y,X,Y,w=1){
 g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.strokeStyle=c;g.lineWidth=w;g.stroke()
}
function brocade(g,w,h,r,carpet=false){
 const im=g.getImageData(0,0,w,h),d=im.data;
 const folds=new Float32Array(w);
 for(let x=0;x<w;x++){
   const u=TAU*x/w;
   folds[x]=carpet?clamp(1-abs(x-w*.5)/(w*.29)):14*sin(4*u)+8*sin(9*u+.2)+6*cos(13*u)
 }
 for(let y=0,p=0;y<h;y++)for(let x=0;x<w;x++,p+=4){
   const nap=(r()+r()-1)*27+((x+y)%4?3:-8)+(y%2?-4:4);
   const fade=carpet?folds[x]*(.22+.06*sin(TAU*(3*x/w+5*y/h))):0;
   const wear=nap+(carpet?0:folds[x]);
   d[p]+=wear+(187-d[p])*fade;
   d[p+1]+=wear+(175-d[p+1])*fade;
   d[p+2]+=wear+(153-d[p+2])*fade;
 }
 g.putImageData(im,0,0)
}
function leaf(g,x,y,L,T,c){
 g.save();g.translate(x,y);g.rotate(T);g.beginPath();g.moveTo(0,0);
 g.quadraticCurveTo(-L*.42,-.65*L,0,-L);
 g.quadraticCurveTo(L*.38,-.53*L,0,0);
 g.fillStyle=c;g.fill();g.restore()
}
export function runner(g,w,h,r){
 g.fillStyle='#d4c2a7';g.fillRect(0,0,w,h);
 function rosette(x,y,R){
   star(g,x,y,R,8,'#574443',.62);
   star(g,x,y,R*.92,8,'#fff1c3',.62);
   star(g,x,y,R*.842,8,'#95827e',.63);
   for(let i=0;i<8;i++){
    let a=i*PI/4;
    circle(g,x+R*.54*sin(a),y+R*.54*cos(a),R*.072,'#f5e8cb')
   }
   star(g,x,y,R*.45,8,'#eee8d6');circle(g,x,y,R*.142,'#6e5e59')
 }
 for(let s of [1,-1]){
   g.save();if(s<0){g.translate(w,0);g.scale(-1,1)}
   for(const [x,b,col] of [[0,8,'#30222b'],[8,3,'#fff9dd'],[13,31,'#6c5c58'],[45,1,'#181522'],[50,2,'#ffefbc']]){
    g.fillStyle=col;g.fillRect(x,0,b,h)
   }
   for(let y=0;y<=h;y+=32){
     star(g,28,y,13,4,'#efdfb8');circle(g,28,y,3,'#322a35');
     for(let s of [-1,1]){
       line(g,'#d3b487',28+s*12,y,28,y+16,1.1);
       line(g,'#d3b487',28,y+16,28+s*12,y+32,1.1);
       circle(g,28+s*9,y+16,2,'#ffefcb')
     }
   }
   for(let y=0;y<h;y+=4)line(g,'#f7cf9c',3,y+2,7,y,.8);
   for(let y=0;y<=h;y+=128)rosette(68,y,17);
   g.restore()
 }
 for(let j=0;j<=h;j+=256){
   for(let sx of [-1,1])for(let sy of [-1,1]){
     g.save();g.translate(w/2,j);g.scale(sx,sy);
     g.beginPath();g.moveTo(0,72);g.quadraticCurveTo(48,59,68,16);
     g.bezierCurveTo(84,88,19,45,24,104);g.quadraticCurveTo(61,109,68,80);
     g.bezierCurveTo(72,100,58,128,32,126);
     g.strokeStyle='#5a4449';g.lineWidth=3;g.stroke();
     g.strokeStyle='#fff5dc';g.lineWidth=1;g.stroke();
     for(let i=0;i<4;i++){
       leaf(g,14*i+12,67-i*i*3,16,-.91,'#76504c');
       leaf(g,14*i+11,68-i*i*3,12,-.7,'#fff1c3')
     }
     star(g,50,84,17,7,'#745151',.56);star(g,50,84,11,7,'#ffefcb',.56);
     circle(g,50,84,3,'#4c3441');leaf(g,46,101,18,-.76,'#674649');
     g.restore()
   }
   rosette(w/2,j,62);rosette(w/2,j+128,34);
 }
 brocade(g,w,h,r,true)
}
export function heraldry(g,i){
 // Original embroidered animal studies scaled to 256 × 512.
 const thread=['#ffcc71','#302329','#ffcb86','#e3eee1'][i],cloth=['#92182b','#e0a43c','#174977','#12584c'][i];
 const shade=['#48162a','#ab7233','#172a4e','#162d37'][i];
 g.fillStyle=cloth;g.fillRect(0,0,256,512);
 for(let y=0;y<=512;y+=32)for(let x=0;x<256;x+=32){
    star(g,x+(y%64?16:0),y,7,4,'#ffffff26',.2)
 }
 for(let s of [-1,1]){
   g.save();g.translate(128,0);g.scale(s,1);
   for(const y of [49,394]){
     g.beginPath();g.moveTo(31,y+25);g.bezierCurveTo(75,y+18,81,y-12,89,y+12);
     g.bezierCurveTo(99,y+39,52,y+28,40,y+62);
     g.lineWidth=1.5;g.strokeStyle=thread;g.stroke();
     for(let k=0;k<3;k++){
       leaf(g,38+k*11,y+22-k*5,14,-.42,thread);
       leaf(g,42+k*11,y+24-k*5,12,2.04,thread)
     }
     star(g,80,y+14,8,5,thread);circle(g,80,y+14,2.4,shade);
     leaf(g,70,y+37,19,2.57,thread);leaf(g,55,y+45,16,2.57,thread)
   }
   for(let y=137;y<362;y+=36){
     star(g,96,y,7,4,thread,.32);circle(g,96,y+18,1.9,thread)
   }
   g.restore()
 }
 for(let y of [26,483])for(let x=16;x<250;x+=12)star(g,x,y,5,4,thread,.56);
 for(let x of [6,12,23,233,244,250])line(g,thread,x,0,x,512,x===12||x===244?4:1.2);
 for(let y of [18,35,476,490])line(g,thread,6,y,250,y,y%2?4:1.4);
 for(let y=55;y<475;y+=28)for(let x of [17,239])star(g,x,y,4.6,4,thread);
 for(let j of [-1,1]){
   g.save();g.translate(128,244+j*124);g.scale(1,j);
   for(let k=-3;k<=3;k++)star(g,k*22,abs(k)*-10,abs(k)%2?6:3.5,4,thread);
   g.beginPath();g.moveTo(-73,-24);g.lineTo(0,18);g.lineTo(73,-24);g.strokeStyle=thread;g.stroke();
   star(g,0,32,9,4,thread);g.restore()
 }
 function animal(fill,d){
   g.beginPath();for(let row of d){if(row.length===2)g.lineTo(...row);else if(row.length===4)g.quadraticCurveTo(...row);else g.bezierCurveTo(...row)}
   g.closePath();g.fillStyle=fill;g.fill()
 }
 for(let w of [174,163,155]){
  let a=w/2;g.beginPath();g.moveTo(128,113+(174-w)*.75);g.lineTo(128+a,158);
  g.bezierCurveTo(128+a,240,128+a+15,294,128,340-(174-w)*.82);
  g.bezierCurveTo(128-a-15,294,128-a,240,128-a,158);g.closePath();g.fillStyle=w===163?shade:thread;g.fill()
 }
 if(i===0){
  // Lion with a scalloped mane.
  g.fillStyle=shade;
  for(let j=0;j<12;j++){const a=TAU*j/12;circle(g,128+32*cos(a),214+38*sin(a),23,shade)}
  for(let s of [-1,1]){
   g.save();g.translate(128,0);g.scale(s,1);
   animal(thread,[[0,170],[23,189],[40,183],[27,216],[29,233],[12,251],[0,252]]);
   animal(shade,[[4,204],[23,198],[13,210],[4,211]]);
   animal(thread,[[10,257],[41,235],[37,252],[23,253],[14,282],[0,300]]);
   g.restore()
  }
  animal(shade,[[118,223],[138,223],[128,235]]);circle(g,128,260,7,thread)
 }else if(i===1){
  animal(shade,[[61,233],[52,168,130,143,175,193],[198,221],[194,240],[166,255],[161,246],[116,246],[112,264],[85,276],[91,251],[66,265]]);
  animal(thread,[[122,179],[152,168,179,222,190,232],[173,228],[148,202,122,179]]);
  circle(g,155,209,5,thread);circle(g,158,209,3,shade);circle(g,140,182,10,shade)
 }else if(i===2){
  for(let k of [-1,1]){
   g.save();g.translate(128,0);g.scale(k,1);
   animal(shade,[[0,206],[23,173],[70,157],[44,191],[68,182],[43,215],[62,205],[30,244],[39,223],[12,232],[4,254],[27,281],[0,269]]);
   for(let j=0;j<3;j++)line(g,thread,18,201+12*j,46,182+13*j,2);
   g.restore()
  }
  animal(shade,[[119,217],[112,169],[126,163],[150,173],[129,179],[139,210]])
 }else{
  g.lineWidth=19;g.strokeStyle=shade;g.beginPath();g.moveTo(103,186);g.bezierCurveTo(190,137,181,209,133,219);
  g.bezierCurveTo(49,243,107,275,147,256);g.bezierCurveTo(174,247,156,279,114,291);g.stroke();
  animal(shade,[[77,201],[97,170],[125,176],[103,204]]);circle(g,101,186,4,thread)
 }
 g.font='bold 47px Georgia, serif';g.textAlign='center';g.fillStyle=thread;g.fillText('ГПКС'[i],128,445);
 for(let j=-2;j<=2;j++)star(g,128+25*j,78,abs(j)===0?21:6,8,thread,.22);
 for(let x=0;x<256;x++){
   const a=.12+.135*sin(.121*x)+.04*cos(x*.24)+.046*sin(x*.062);
   line(g,a>0?'rgba(19,8,17,'+a+')':'rgba(255,241,182,'+(-a)+')',x,0,x,512)
 }
 brocade(g,256,512,rng(292+i))
}
export function lightingMaps(base,tile){
 for(const name of ['shade','foot','warm','windowlight']){
  base[name]=tile(128,128,(g,w,h)=>{
   const pix=g.createImageData(w,h);
   for(let j=0,n=0;j<h;j++)for(let i=0;i<w;i++,n+=4){
    let u=(i+.5)/64-1,v=(j+.5)/64-1,a;
    if(name==='shade')a=1-Math.min(1,Math.pow(Math.pow(abs(u),4)+Math.pow(abs(v),4),.62));
    if(name==='foot')a=pow(clamp(1-u*u-v*v),2.4);
    if(name==='warm')a=pow(clamp(1-u*u-v*v),2.8)*(.89-.34*v);
    if(name==='windowlight'){
     // Three tall lancets. Their cast image has softer leadwork than
     // the glass itself and coloured roundels in the upper panes.
     const col=min(2,Math.floor((u+1)*1.5)),x=u*3+2-2*col;
     const arch=clamp((1.02-v-abs(x)**1.65*.29)*5.7);
     const edge=clamp((1-abs(x))*7.6)*arch*clamp((v+.99)*6);
     const lattice=abs(cos(PI*2*x)+cos(PI*(v+.9)*6));
     const seam=clamp(abs(sin((v+.94)*5.35))*3.45);
     const q=sqrt(x*x+((v-.44)*3.1)**2);
     a=edge*(.49+.51*clamp(lattice*2.3))*(.25+.75*seam);
     a*=.99-.26*abs(v);
     const pane=q<.53?[0xb3433c,0xeea431,0x537ffd][col]:
       abs(x)>.74?[0x6590da,0xc45f38,0x78b9eb][col]:0xfff4e0;
     if(q<.63&&q>.47)a*=.22;
     pix.data[n]=pane>>16;pix.data[n+1]=pane>>8&255;pix.data[n+2]=pane&255;
     pix.data[n+3]=255*clamp(a);
     continue
    }
    pix.data[n]=pix.data[n+1]=pix.data[n+2]=255;pix.data[n+3]=255*clamp(a)
   }
   g.putImageData(pix,0,0)
  })
 }
}
// Leaded glass, a ring of jewel panes and a pierced stone quatrefoil.
export function roundel(g,w,h){
 g.save();g.translate(w/2,h/2);g.scale(w/256,h/256);
 const rim='#ecc27e',pale='#fff1bb',lead='#171927';
 g.fillStyle=lead;g.fillRect(-128,-128,256,256);
 circle(g,0,0,125,rim);circle(g,0,0,121,lead);circle(g,0,0,111,rim,2);
 for(let n=0;n<72;n++){
   const a=n*TAU/72;
   circle(g,116*cos(a),116*sin(a),3.71,n%3?'#80bcdd':'#ff9142')
 }
 for(let n=0;n<12;n++){
   g.save();g.rotate(TAU*n/12);
   const grad=g.createLinearGradient(0,-105,0,-28);
   grad.addColorStop(0,['#185bc0','#942341','#125069','#cf6732'][n%4]);
   grad.addColorStop(.44,['#78dbfc','#e66151','#5ac6ba','#ffc64c'][n%4]);
   grad.addColorStop(1,'#35264c');
   g.beginPath();g.moveTo(0,-108);g.bezierCurveTo(-40,-86,-11,-54,0,-25);
   g.bezierCurveTo(11,-54,40,-86,0,-108);g.fillStyle=grad;g.fill();g.strokeStyle=rim;g.lineWidth=1.6;g.stroke();
   for(let k of [-1,1])line(g,lead,0,-104,17*k,-78,1.7);
   for(let y of [-91,-45,-40])circle(g,0,y,2,pale);
   circle(g,0,-72,14.5,lead);circle(g,0,-72,12,n%2?'#125e80':'#ac3439');
   star(g,0,-72,14,6,pale,.59);circle(g,0,-72,5,n%2?'#c74336':'#3769a1');
   star(g,0,-52,6,4,rim);g.rotate(PI/12);
   star(g,0,-92,14,4,rim,.51);star(g,0,-92,10,4,n%2?'#a0383b':'#1594a8');
   circle(g,0,-92,3,pale);g.restore()
 }
 circle(g,0,0,32,lead);circle(g,0,0,29,rim);circle(g,0,0,27,'#7b283d');
 star(g,0,0,26,12,pale,.7);star(g,0,0,19,12,'#ba4625',.68);
 circle(g,0,0,10,'#ffc872');circle(g,-2,-2,5,pale);g.restore()

}


// A single leaded window drawn onto clear glass. The landscape behind it
// changes with the clock, and the same inset jewels are visible at night.
export function leadwork(g,w,h){
 const r=rng(1977),lead='#191e30',rim='#ecc078',pale='#fff3c9';
 const jewel=['#c45355','#2588c3','#189a84'],shadow=['#63284d','#183266','#17425b'];
 function piece(x,y,c,b=.95){
   g.beginPath();g.moveTo(x-21,y);g.lineTo(x,y-29);g.lineTo(x+21,y);g.lineTo(x,y+29);g.closePath();
   g.fillStyle=c;g.fill();g.strokeStyle='#152532ad';g.lineWidth=b;g.stroke();
   line(g,'#fff5c955',x-20,y+.5,x,y-28,1)
 }
 for(let row=0;row<=19;row++)for(let i=-1;i<=6;i++){
   const x=i*42+2+(row%2?21:0),y=row*29;
   const color=['#36549343','#60acd642','#b3e5ea36','#fff4c039','#22437f33'];
   piece(x,y,color[r()*5|0],1.52)
 }
 for(let j=0;j<3;j++){
   const x=44+j*84;
   g.save();g.translate(x,0);
   for(let s of [-1,1]){
     for(let y=6;y<512;y+=25){
       g.fillStyle=((y-6)/25)%2?shadow[j]:jewel[j];
       g.fillRect(33*s-4,y-11,8,24);
       star(g,33*s,y,4,4,pale,.32);
     }
     line(g,lead,29*s,0,29*s,512,2);
     line(g,rim,28*s,0,28*s,512,1);
     for(let [width,col] of [[10,lead],[1.5,rim]]){
       g.beginPath();g.moveTo(41*s,h);g.lineTo(41*s,65);
       g.quadraticCurveTo(41*s,26,0,3);g.lineWidth=width;g.strokeStyle=col;g.stroke()
     }
   }
   for(let y of [64,247,427]){
     g.save();g.translate(0,y);g.scale(1,1.22);
     circle(g,0,0,25,lead);circle(g,0,0,21,shadow[j]);circle(g,0,0,23,rim,1.33);
     for(let k=0;k<8;k++){
       g.rotate(TAU/8);
       g.beginPath();g.moveTo(0,-20);g.quadraticCurveTo(-12,-12,0,-5);g.quadraticCurveTo(12,-12,0,-20);
       g.fillStyle=k%2?jewel[j]:'#98d7df';g.fill();g.strokeStyle=lead;g.lineWidth=1.35;g.stroke();
       circle(g,0,-14,1.5,pale)
     }
     star(g,0,0,14,8,'#ffce64',.41);circle(g,0,0,3.7,pale);
     g.restore();
     for(let s of [-1,1]){
       star(g,0,y+38*s,12,4,lead,.49);star(g,0,y+38*s,9,4,rim,.47);circle(g,0,y+38*s,2,pale)
     }
   }
   g.restore()
 }
 for(let y of [112,199,295,379,475]){
   line(g,lead,0,y,w,y,5);line(g,'#f3cd8559',0,y-1.5,w,y-1.5);
   for(let x of [44,128,212])circle(g,x,y,2,rim)
 }
}


// A temporary swatch is needed only while WebView decodes the packaged
// albedo. Match each material's tone and UV scale without generating a second
// full map, which would be thrown away immediately on the next upload.
export function loadingSurface(g,w,h,name){
 const ground={stone:'#c9c5bb',floor:'#bdbcb5',oak:'#cbbfae',marble:'#e0dedb',bark:'#b4b7b4',soil:'#c3c2bf',rock:'#bcbdba'};
 g.fillStyle=ground[name];g.fillRect(0,0,w,h);
 const r=rng(176+name.length);
 if(name==='stone'||name==='floor'){
  const rows=name==='stone'?[0,7,14,20,29,37,43,51,56,64]:[0,13,26,38,51,64];
  g.fillStyle='#221b203f';
  for(let i=0;i<rows.length-1;i++){
   const y=rows[i],dy=rows[i+1]-y;
   g.fillRect(0,y,w,1);
   for(let j=0;j<5;j++)g.fillRect(Math.round((j+(name==='stone'&&i%2?.5:0))*w/5),y,1,dy);
  }
 }else if(name==='oak'){
  g.fillStyle='#311a1052';
  for(let y=0;y<h;y+=8)g.fillRect(0,y,w,1);
 }
 for(let i=0;i<360;i++){
  g.fillStyle=i%2?'#fff9db2e':'#21170e23';
  const side=name==='bark';
  g.fillRect(r()*w|0,r()*h|0,side?1:name==='oak'?9:2,side?6:1);
 }
}
