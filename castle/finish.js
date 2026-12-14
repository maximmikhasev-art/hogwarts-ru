// Seamless material swatches for the metre-mapped surfaces. Relief is baked
// into the colour, so the same courses are visible on both rendering paths.
import {rng,clamp,TAU} from './mesh.js?v=32f04f4ded12';
const {sin,cos,min,max,abs,floor,sqrt}=Math;

// Periodic, eased value noise. Reuse each field across several finishes,
// then let the arrays go once the canvas textures have been populated.
function field(n,w,h,rows=n){
 const r=rng(n*89394+rows*1377),knots=new Float32Array(n*rows);
 for(let j=0;j<knots.length;j++)knots[j]=r()-.5;
 const v=new Float32Array(w*h);
 for(let y=0,p=0;y<h;y++){
   const f=y*rows/h,j=f|0,b=j*n,c=(j+1)%rows*n;
   let fy=f-j;fy=fy*fy*(3-2*fy);
   for(let x=0;x<w;x++){
     const k=x*n/w,i=k|0,a=(i+1)%n;
     let fx=k-i;fx=fx*fx*(3-2*fx);
     v[p++]=(knots[b+i]+fx*(knots[b+a]-knots[b+i]))*(1-fy)+(knots[c+i]+fx*(knots[c+a]-knots[c+i]))*fy;
   }
 }
 return v
}

function masonry(g,w,h,f,A,B,C,D){
 const im=g.createImageData(w,h),data=im.data,r=rng(f?39185:873862);
 const rows=f?[0,102,205,307,410,512]:[0,58,114,159,231,295,346,406,450,512];
 const joints=f?[0,102,205,307,410,512]:null;
 for(let j=0;j<rows.length-1;j++){
   const y0=rows[j],y1=rows[j+1];
   const n=f?5:4+floor(3*r()),offset=f?0:floor(w*r()),cuts=joints||[0];
   if(!f)for(let k=1;k<=n;k++)cuts.push(k===n?w:Math.round((k+.34*r()-.17)*w/n));
   for(let k=0;k<n;k++){
     const x0=cuts[k],x1=cuts[k+1],tint=(r()-.5)*(f?10:19),tone=(f?180:187)+r()*(f?35:46);
     const phase=TAU*r(),dir=r()>.5?1:-1;
     // A fissure may start at either edge of a block. Its direction and
     // reach belong to this block; the small meanders follow the stone.
     const fissure=phase<1.47,root=(.32+.31*phase)*(x1-x0);
     for(let y=y0;y<y1;y++)for(let xx=x0;xx<x1;xx++){
       const x=(xx+offset)%w,i=x+y*w,p=i*4;
       const a=A[i],b=B[i],c=C[i],d=D[i],grit=r()+r()-1;
       const lx=xx-x0+.5,rx=x1-xx-.5,ty=y-y0+.5,by=y1-y-.5;
       const U=min(lx,rx),V=min(ty,by),edge=min(U,V),corner=U+V;
       const chip=max(0,.46*b+.8*c+.69*d+grit*.18-.205);
       let l=tone,red=tint,blue=-tint;
       if(!f){
         // Each block has its own bedding direction and chipped arrises.
         const score=sin(phase+y*.337+lx*.035*dir+1.7*b+1.2*c+.57*d);
         const fracture=max(0,d+c*.42+grit*.13-.21);
         const pitting=max(0,.23-abs(c+.37*d+.5*b));
         const plane=edge-1.49*c-.93*d-.45*grit-6*fracture-6.2*chip-3.5*max(0,1-corner*.12);
         const facet=U<V?(lx<rx?.56:-.58):(ty<by?1:-1);
         const relief=clamp(1-abs(plane-3.4)*.32);
         const wash=clamp((.25-a-b*.63)*.89);
         l+=43*a+44*b+42*c+35*d+26*grit-11*pitting+7*score;
         l+=59*facet*relief-25*clamp(1-edge*.087)-45*fracture-16*wash+10*(by-ty)/(y1-y0);
         if(plane<1.27)l=104+31*a+31*b+53*d+31*grit+max(0,plane)*17;
         if(grit<-.79)l-=45;
         if(grit>.85)l+=31;
         red+=10*b+6*wash;blue+=-6-15*b-13*wash;
       }else{
         // Honed paving slabs with a dark, diamond-shaped stone inset
         // at four-way joints and light calcite threads across the grain.
         let axis=phase+.064*lx+.083*y*dir+a*2.4+b*1.45+c*.73+d*.39;
         const v=abs(sin(axis)),v2=abs(sin(axis*1.83-3+b*1.7));
         l+=38*a+37*b+25*c+17*d+18*grit;
         l+=39*clamp(1-v*10)-21*clamp(1-v*2.6)+21*clamp(1-v2*13);
         l+=9*sin(lx*.041-ty*.04+phase)-21*clamp((13-edge)/13);
         blue-=4+11*a;
         const bevel=edge-.52*c-.48*d-.26*grit-4.7*chip;
         const lit=U<V?(lx<rx?1:-1):(ty<by?1:-1);
         l+=49*lit*clamp(1-abs(bevel-2.7)*.48);
         if(bevel<1.14)l=85+25*b+46*d+22*grit;
         if(corner<14){
           const lip=corner+.45*d;
           l=lip<9.7?99+27*a+33*d+14*grit:lip<11?219:lip<12.6?95:220;
           red=lip<9.7?-10:9;blue=lip<9.7?17:-12
         }
       }
       if(fissure&&corner>14){
         const depth=dir>0?ty:by;
         const taper=clamp(1.33-depth*1.65/(y1-y0));
         const trace=lx-root+dir*.38*depth+11*b+4*c+2*d;
         l+=taper*(34*clamp(1-abs(trace-1.27))-82*clamp(1-abs(trace)*.83));
       }
       data[p]=l+red;data[p+1]=l;data[p+2]=l+blue;data[p+3]=255
     }
   }
 }
 g.putImageData(im,0,0)
}

function marble(g,w,h,A,B,C,D){
 const r=rng(8162),pic=g.createImageData(w,h),data=pic.data;
 for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){
   const a=A[i],b=B[i],c=C[i],d=D[i];
   const phase=TAU*(x/w+2*y/h)+a*2.96+b*1.17+c*.62+d*.29;
   const vein=abs(sin(phase)),thread=abs(sin(phase+TAU*(2*x/w-y/h)+b*1.021));
   const L=230+19*a+19*b+17*c+10*d+7*(r()+r()-1)
      -23*clamp(1-vein*2.48)-36*clamp(1-vein*15)+24*clamp(1-abs(vein-.137)*15)
      -24*clamp(1-thread*20);
   const p=i*4;data[p]=L+3+11*a;data[p+1]=L;data[p+2]=L-1-8*a+18*clamp(1-vein*2.8);data[p+3]=255;
 }
 g.putImageData(pic,0,0)
}

function timber(g,w,h,A,C,D){
 const r=rng(72046),pic=g.createImageData(w,h),data=pic.data,B=field(7,w,h,87);
 const dh=64;
 for(let j=0;j<8;j++){
   const cx=54+r()*(w-108),cy=20+r()*24,knot=r()>.33,tone=174+48*r();
   const drift=r()*TAU,skew=r()*.85+.55;
   for(let y=0;y<dh;y++)for(let x=0;x<w;x++){
     const i=(j*dh+y)*w+x,p=i*4,a=A[i],b=B[i],c=C[i],d=D[i];
     const u=(x-cx)*.45,v=(y-cy)+u*.081;
     const delta=knot?clamp(1-(u*u/1490+v*v/350)):0;
     const bend=y+3*a+1.33*b+.54*c+.38*d+v*delta*.185+3.7*sin(TAU*x/w+drift);
     const q=bend*skew+1.9*sin(.16*bend)+.26*sin(.45*bend+drift);
     let l=tone+23*a+46*b+22*c+13*d+11*(r()+r()-1);
     l+=18*sin(q*.513)-63*clamp((sin(q*1.67)-.72)*3.57)+24*clamp((cos(q*1.72)-.82)*5);
     // Splits follow the growth rings, including their bend around knots.
     const check=abs(bend-12-4*drift);
     l-=75*clamp(1.2-check)*clamp(.55+c*.38-a*1.7);
     l+=23*clamp(1-abs(check-1.34))*clamp(.4-a);
     if(delta){
       const ring=sqrt(u*u+v*v*1.32)+c+d*.34;
       l+=delta*(20*sin(ring*2.94)-53*clamp(1-ring*.19)-8)
     }
     if(y===0)l=90+18*b+24*d;
     else if(y===1)l+=36;
     else if(y>dh-5)l-=11*(y-dh+5);
     data[p]=l+10+7*b;data[p+1]=l;data[p+2]=l-15-14*b;data[p+3]=255
   }
 }
 g.putImageData(pic,0,0)
}

export function hardSurfaces(tex){
 const fields=[4,11,43,137].map(n=>field(n,512,512));
 for(const f of [false,true])tex(f?'floor':'stone',512,512,(g,w,h)=>masonry(g,w,h,f,...fields));
 tex('marble',512,512,(g,w,h)=>marble(g,w,h,...fields));
 tex('oak',512,512,(g,w,h)=>timber(g,w,h,fields[0],fields[2],fields[3]))
}

// A stone voussoir with bevels on its two cut edges. One strip spans
// each facet of a vault rib and retains the shading in distant mip levels.
export function vaultRib(g,w,h){
 const r=rng(7491),a=field(5,w,h,11),b=field(26,w,h,62);
 const pic=g.createImageData(w,h),d=pic.data;
 const profile=new Float32Array(w);
 for(let x=0;x<w;x++){
   const v=(x+.5)/w,u=min(v,1-v),side=v<.5?1:-1;
   profile[x]=219-52*clamp(1-u*12)
     +34*side*clamp(1-abs(u-.081)*22)
     -61*clamp(1-abs(u-.155)*20)
     +31*side*clamp(1-abs(u-.228)*15)
     +25*(.5-v)
 }
 for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){
   const edge=min(y,h-1-y)+1.7*b[i]+.5*(r()-.5);
   const joint=(y<h/2?31:-36)*clamp(1-abs(edge-5)/4)-96*clamp(1-edge/4);
   const l=profile[x]+joint+41*a[i]+40*b[i]+26*(r()+r()-1);
   const j=i*4;d[j]=l+6;d[j+1]=l;d[j+2]=l-5;d[j+3]=255
 }
 g.putImageData(pic,0,0)
}

// An opaque cutout for a single fir bough. The broad core of each spray
// survives mipmapping, while the individual needles resolve at close range.
export function firBough(g,w,h,snow=false){
 const r=rng(32097),frost=rng(55982);
 const colours=snow?['#172c26','#234437','#2d5743','#426852','#647c62']:
                     ['#606159','#858680','#adada4','#c9cac3','#e7e8e0'];
 g.save();g.scale(w/256,h/256);g.lineCap='round';
 function stem(x,y,X,Y,t,c){
   g.strokeStyle=c;g.lineWidth=t;
   g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()
 }
 function spray(x,y,X,Y,tone){
   const a=Math.atan2(Y-y,X-x),n=Math.ceil(Math.hypot(X-x,Y-y)/1.7);
   stem(x,y,X,Y,7,colours[0]);
   stem(x,y-1,X,Y-1,3,colours[tone]);
   for(let j=0;j<n;j++){
     const u=j/n,p=x+(X-x)*u,q=y+(Y-y)*u;
     const tilt=a+(j%2?1:-1)*(.44+.65*r());
     const l=11+9*r(),k=min(4,tone+floor(3*r()));
     stem(p,q,p+l*cos(tilt),q+l*sin(tilt),1.1+r()*1.54,colours[k])
   }
   if(!snow||frost()<.36)return;
   const end=.46+frost()*.38;
   for(let j=0;j<3;j++){
     const c=['#8095a3','#becfd8','#e1ecf2'][j];
     for(let u=.04;u<end;u+=.11){
       const s=(1-.44*u)*(8+5*frost()-j*1.5);
       g.beginPath();g.ellipse(x+(X-x)*u,y+(Y-y)*u-j*3,s*1.31,s,a,0,TAU);
       g.fillStyle=c;g.fill()
     }
   }
 }
 stem(128,3,128,239,7,snow?'#514531':'#76726a');
 for(let j=0;j<12;j++)for(const side of [-1,1]){
   const t=j/12,y=14+j*17+8*r();
   const dx=side*(1-t*.86)*(77+26*r()),dy=(1-t*.72)*(49+34*r());
   spray(128,y,128+dx,y+dy,j%3?1:0);
 }
 spray(128,177,128,235,2);
 g.restore()
}

// A clump on one cross-plane. Keep the roots dark, then split the blade
// into a lit and a shaded half along its curved midrib.
export function meadowGrass(g,w,h){
 const r=rng(85213),grey=v=>'rgb('+v+','+v+','+v+')';
 g.save();g.scale(w/128,h/128);
 for(let j=0;j<25;j++){
   const lean=(j%2?1:-1)*(r()*.97),x=64+lean*17+(r()-.5)*16;
   const X=64+lean*59,Y=j===23?4:4+32*abs(lean)+r()*48;
   const mid=x+.21*(X-x),top=Y+(128-Y)*(.23+.24*r());
   const width=1.85+2.6*r(),light=153+64*r();
   for(const side of [-1,1]){
     const shade=light+side*19,grad=g.createLinearGradient(0,128,0,Y);
     grad.addColorStop(0,grey((shade*.44)|0));
     grad.addColorStop(.55,grey(shade|0));
     grad.addColorStop(1,grey(min(255,shade+34)|0));
     g.fillStyle=grad;g.beginPath();g.moveTo(x,128);
     g.quadraticCurveTo(mid,top,X,Y);
     g.quadraticCurveTo(mid+width*side,top,x+width*side,128);
     g.fill()
   }
 }
 g.restore()
}

// Outer twigs of an oak canopy. Both halves of a leaf share a central
// vein but catch different amounts of the light from the sky.
export function leafSpray(g,w,h){
 const r=rng(3448),grey=v=>'rgb('+v+','+v+','+v+')';
 g.save();g.scale(w/256,h/256);g.lineCap='round';
 function leaf(x,y,angle,size){
   const light=125+89*r();
   g.save();g.translate(x,y);g.rotate(angle);g.scale(size/50,size/50);
   for(const side of [-1,1]){
     g.save();g.scale(side,1);g.fillStyle=grey((light+side*21)|0);
     g.beginPath();g.moveTo(0,0);
     g.quadraticCurveTo(11,6,6,11);g.bezierCurveTo(14,10,15,18,8,21);
     g.bezierCurveTo(18,19,16,31,9,31);g.bezierCurveTo(14,36,12,42,5,40);
     g.quadraticCurveTo(7,48,0,50);g.closePath();g.fill();
     g.beginPath();
     for(let j=8;j<38;j+=10){g.moveTo(0,j);g.lineTo(9,j+7)}
     g.strokeStyle='#f4f7e348';g.lineWidth=1;g.stroke();
     g.restore()
   }
   g.beginPath();g.moveTo(0,0);g.lineTo(0,45);g.strokeStyle='#eeeace88';g.lineWidth=1.5;g.stroke();
   g.restore()
 }
 function stem(x,y,X,Y,width){
   g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.lineWidth=width;g.strokeStyle='#524e42';g.stroke()
 }
 stem(128,3,132,201,6);
 for(let j=0;j<3;j++)for(const side of [-1,1]){
   const y=12+j*54+r()*14,x=128+y*.02,dx=side*(72+r()*9-j*10),dy=42+r()*22;
   const angle=-Math.atan2(dx,dy);
   stem(x,y,x+dx,y+dy,3.5);
   for(let k=0;k<4;k++){
     const t=.26+.19*k;
     leaf(x+t*dx,y+t*dy,angle+(k%2?1:-1)*(.72+r()*.58),34+r()*15)
   }
   leaf(x+dx,y+dy,angle,41+r()*7)
 }
 leaf(132,182,.81,50);leaf(132,194,-.69,44);leaf(132,198,.12,54);
 g.restore()
}


// Smaller maps share a single height field. Individual mottling, metal
// highlights and leaf shadows are applied once at startup.
export function accents(base,tile){
 const A=field(5,256,256),B=field(32,256,256),C=field(94,256,256);
 const shades=['slate','cloth','gold','metal','fire','leaves','grass','water','paper','snow','mist'];
 for(let k=0;k<shades.length;k++){
   const kind=shades[k],r=rng(1472+k*132);
   base[kind]=tile(256,256,(g,w,h)=>{
     const im=g.createImageData(w,h),d=im.data;
     for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){
       const a=A[i],b=B[i],c=C[i],grain=22*(r()+r()-1);
       let l=220+grain+18*a+13*b+13*c,red=0,blue=-3,alpha=255;
       switch(kind){
         case 'mist':{
           const u=clamp(.61+a*1.65+b*.45+c*.23);
           l=208+47*u;red=-16*(1-u);blue=8*(1-u);alpha=u*198;
           break
         }
         case 'gold':
         case 'metal':{
           const u=x*TAU/w+y*TAU/h;
           l=(kind==='gold'?209:184)+28*sin(2*u+.74*a)+8*cos(5*u)+23*b+18*c+grain*.71;
           red=5;blue=-5;break
         }
         case 'cloth':{
           // Soft, wandering folds and a fine twill. Whole periods keep
           // the fabric continuous around repeated drapery panels.
           const u=x*TAU/w,v=y*TAU/h;
           const fold=4*u+.42*sin(2*v+u)+.27*a;
           l+=16*a+8*b+17*sin(fold)+9*cos(2*fold)+7*sin(7*u+.33*a)
              +((x+y)%4?3:-8)+(y%2?3:-4)-5;
           break
         }
         case 'leaves':
         case 'grass':l+=68*a+52*b+59*c-9;red=-9;blue=-16;break;
         case 'water':{
           const v=TAU*y/h;
           l=210+20*sin(27*v+a*8+b*.8)+13*cos(7*v-3*b)+23*a+8*c;
           red=-31;blue=29;break
         }
         case 'paper': l+=15*a+15*b;red=10;blue=-9;break;
         case 'snow': l+=11+14*a+14*b;red=-9;blue=9;break;
         case 'slate':{
           const row=y>>5,Y=y%32,X=(x+row*32)%64;
           const u=Y<2?-77:Y<9?-(9-Y)*5:Y>30?18:0;
           l+=39*a+22*b+24*c+u+(X<2?-53:X===3?15:0);
           red=-5;blue=6;break
         }
       }
       const p=i*4;
       d[p]=l+red;d[p+1]=l;d[p+2]=l+blue;d[p+3]=alpha
     }
     g.putImageData(im,0,0);
     if(kind==='leaves'||kind==='grass'){
       g.beginPath();
       for(let j=0;j<900;j++){
         const x=r()*w,y=r()*h;
         g.moveTo(x,y);g.lineTo(x+11*r()-6,y-r()*11);g.lineTo(x+2,y);g.closePath();
       }
       g.fillStyle='#27332d36';g.fill()
     }
   })
 }
}

