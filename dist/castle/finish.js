// Seamless material swatches for the metre-mapped surfaces. Relief is baked
// into the colour, so the same courses are visible on both rendering paths.
import {rng,clamp,TAU} from './mesh.js';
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
     const x0=cuts[k],x1=cuts[k+1],tint=(r()-.5)*(f?10:21),tone=(f?180:189)+r()*(f?35:44);
     const phase=TAU*r(),dir=r()>.5?1:-1;
     for(let y=y0;y<y1;y++)for(let xx=x0;xx<x1;xx++){
       const x=(xx+offset)%w,i=x+y*w,p=i*4;
       const a=A[i],b=B[i],c=C[i],d=D[i],grit=r()+r()-1;
       const lx=xx-x0+.5,rx=x1-xx-.5,ty=y-y0+.5,by=y1-y-.5;
       const U=min(lx,rx),V=min(ty,by),edge=min(U,V),corner=U+V;
       let l=tone,red=tint,blue=-tint;
       if(!f){
         // Each block has its own bedding direction and chipped arrises.
         const score=sin(phase+y*.337+lx*.035*dir+1.7*b+1.2*c+.57*d);
         const fracture=max(0,d+c*.42+grit*.13-.21);
         const pitting=max(0,.23-abs(c+.37*d+.5*b));
         const plane=edge-1.55*c-.86*d-.59*grit-7*fracture-1.8*max(0,1-corner*.17);
         const facet=U<V?(lx<rx?.56:-.58):(ty<by?1:-1);
         const relief=clamp(1-abs(plane-2.9)*.42);
         const wash=clamp((.25-a-b*.63)*.89);
         l+=49*a+48*b+42*c+39*d+34*grit-9*pitting+5*score;
         l+=44*facet*relief-16*clamp(1-edge*.123)-45*fracture-18*wash+7*(ty<by?1:-1)*abs(ty-by)/(y1-y0);
         if(plane<1.22)l=117+38*a+24*b+48*d+37*grit+max(0,plane)*15;
         if(grit<-.82)l-=41;
         red+=10*b+6*wash;blue+=-6-15*b-13*wash;
       }else{
         // Honed paving slabs with a dark, diamond-shaped stone inset
         // at four-way joints and light calcite threads across the grain.
         let axis=phase+.064*lx+.083*y*dir+a*2.4+b*1.45+c*.73+d*.39;
         const v=abs(sin(axis)),v2=abs(sin(axis*1.83-3+b*1.7));
         l+=33*a+34*b+21*c+14*d+17*grit;
         l+=30*clamp(1-v*9)-15*clamp(1-v*2.6)+19*clamp(1-v2*13);
         l+=7*sin(lx*.041-ty*.04+phase)-9*clamp((9-edge)*.111);
         blue-=4+11*a;
         const bevel=edge-.47*c-.44*d-.24*grit;
         const lit=U<V?(lx<rx?1:-1):(ty<by?1:-1);
         l+=32*lit*clamp(1-abs(bevel-2.2)*.7);
         if(bevel<1.1)l=99+21*b+42*d+21*grit;
         if(corner<14){
           const lip=corner+.45*d;
           l=lip<9.7?99+27*a+33*d+14*grit:lip<11?219:lip<12.6?95:220;
           red=lip<9.7?-10:9;blue=lip<9.7?17:-12
         }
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
   const cx=54+r()*(w-108),cy=20+r()*24,knot=r()>.33,tone=183+39*r();
   const drift=r()*TAU,skew=r()*.85+.55;
   for(let y=0;y<dh;y++)for(let x=0;x<w;x++){
     const i=(j*dh+y)*w+x,p=i*4,a=A[i],b=B[i],c=C[i],d=D[i];
     const u=(x-cx)*.45,v=(y-cy)+u*.081;
     const delta=knot?clamp(1-(u*u/1490+v*v/350)):0;
     const bend=y+3*a+1.33*b+.54*c+.38*d+v*delta*.185+3.7*sin(TAU*x/w+drift);
     const q=bend*skew+1.9*sin(.16*bend)+.26*sin(.45*bend+drift);
     let l=tone+18*a+44*b+19*c+14*d+8*(r()+r()-1);
     l+=14*sin(q*.513)-57*clamp((sin(q*1.67)-.72)*3.57)+20*clamp((cos(q*1.72)-.82)*5);
     if(delta){
       const ring=sqrt(u*u+v*v*1.32)+c+d*.34;
       l+=delta*(20*sin(ring*2.94)-53*clamp(1-ring*.19)-8)
     }
     if(y===0)l=115+15*b+24*d;
     else if(y===1)l+=29;
     else if(y===dh-1)l-=29;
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
         case 'cloth':l+=14*a+7*b+(x%3?3:-5)+(y%3?3:-5);break;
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

