// Procedural material swatches. Texture coordinates wrap on both axes.
import {rng} from './mesh.js?v=e99055d1f7e2';
const {sin,cos,PI,pow}=Math, tau=2*PI;
export function naturalMaterials(tile,base){
 function make(kind){
  const r=rng(kind==='bark'?845472:kind==='rock'?65538:78341);
  return tile(512,512,(g,w,h)=>{
    const pic=g.createImageData(w,h),d=pic.data;
    const field=n=>{
      const a=Array.from({length:n*n},()=>r()-.5);
      return (u,v)=>{
       const x=u*n+20*n,y=v*n+20*n,i=x|0,j=y|0,I=i%n,J=j%n,K=(i+1)%n,L=(j+1)%n;
       let t=x-i,s=y-j;t=t*t*(3-2*t);s=s*s*(3-2*s);
       return (a[I+J*n]*(1-t)+a[K+J*n]*t)*(1-s)+(a[I+L*n]*(1-t)+a[K+L*n]*t)*s
      }
    };
    const [A,B,C,D,E,F]=[4,8,16,32,64,128].map(field);
    for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){
      const u=x/w,v=y/h,bark=kind==='bark';
      let tint=0,L,lichen=0;
      if(bark){
        const grain=A(u,v),kink=B(u,v),fissure=D(u,v),pit=F(u,v);
        const U=u+.063*grain+.027*kink+.01*fissure+.004*pit;
        const q=U*17+.7*B(U,v)+.36*C(U,v);
        const pits=pow(.5-.5*cos(q*tau),5),edge=sin(q*tau);
        L=201+18*edge-74*pits+43*B(4*U,v)+47*C(3*U,v)+24*D(3*U,v)+30*F(2*u,v);
        tint=grain*21;
        // Broken patches of lichen cross adjacent ridges but stop in deep cracks.
        lichen=Math.min(1,Math.max(0,(grain+.62*kink+.4*fissure+.29*pit-.32)*7))*(1-pits);
      }else{
        const U=u+.13*B(u,v)+.036*D(u,v)+.008*F(u,v);
        const V=v+.11*A(u,v)+.05*D(u,v)+.018*E(u,v);
        const slope=B(U,V),fault=Math.abs(slope),bed=A(U,V),seam=C(U,V),spot=E(u,v),dust=F(u,v);
        const plane=kind==='rock'?(fault<.011?-41:fault<.022?18:0)+(slope<0?14:-8):0;
        L=199+plane+52*bed+59*slope+31*seam+36*D(u,v)+28*spot+41*dust;
        tint=11*bed-17*seam;
        if(kind==='rock'){
          lichen=Math.min(1,Math.max(0,(seam-.59*bed+.27*spot+.25*dust-.39)*8));
          // Hairline pale quartz, set against the dark edge of the fault.
          if(Math.abs(seam+.21*slope)<.011)L+=31+18*dust;
        }
      }
      L+=44*(r()+r()-1);
      d[i]=L+tint-41*lichen;d[i+1]=L+28*lichen;d[i+2]=L-tint-3-46*lichen;d[i+3]=255
    }
    g.putImageData(pic,0,0);
    if(kind==='bark'){
      g.lineCap='round';
      for(let j=0;j<820;j++){
        const u=r()*w,v=r()*h,H=6+r()**2*97,l=r()*6-3,rim=.4+r()**2*3.3;
        for(const wrap of [v,v-h]){
          if(wrap+H<0)continue;
          for(const k of [1,0]){
            const x=u+rim*k;
            g.beginPath();g.moveTo(x,wrap);g.bezierCurveTo(x+l*1.6,wrap+.29*H,x-l,wrap+.71*H,x+l,wrap+H);
            g.lineWidth=rim;g.strokeStyle=k?'#fffce641':'#341c154c';g.stroke()
          }
        }
      }
      // Displaced growth rings around occasional dead branch sockets.
      for(let i=0;i<8;i++){
        const x=28+r()*(w-56),y=52+r()*(h-104),a=.28*r()-.14,size=4.2+r()*3.1;
        for(let j=4;j>=0;j--){
          const k=1+.55*j;
          g.beginPath();g.ellipse(x,y-size*j*.42,size*.58*k,size*1.21*k,a,0,tau);
          g.strokeStyle=j%2?'#fff3ce5a':'#381f1975';g.lineWidth=1.2+r();g.stroke();
          if(!j){g.fillStyle='#291f1ba3';g.fill()}
        }
      }
    }else if(kind==='soil'){
      // The trail and the root tunnel share a single soil map. Fine gravel
      // and pine litter live on this map rather than in per-frame geometry.
      for(let i=0;i<620;i++){
        const x=9+r()*(w-18),y=9+r()*(h-18),s=.6+5.1*r()**3,a=r()*tau;
        for(let k=0;k<3;k++){
          g.beginPath();g.ellipse(x+(1-k)*.21*s,y+(1-k)*.27*s,s*(1-k*.18),s*(.61-k*.12),a,0,tau);
          g.fillStyle=['#37281dc9','#fff8e7a1',i%2?'#ac8e727a':'#7365537f'][k];g.fill()
        }
      }
      for(let j=0;j<3;j++){
        g.beginPath();
        for(let i=0;i<215;i++){
          const x=18+r()*(w-36),y=18+r()*(h-36),a=r()*tau,s=3+r()*14;
          g.moveTo(x,y);g.lineTo(x+cos(a)*s,y+sin(a)*s)
        }
        g.strokeStyle=['#4e3527a5','#76563281','#fff6cf88'][j];g.lineWidth=1.14;g.stroke();
      }
    }
  })
 }
 for(const key of ['bark','soil','rock'])base[key]=make(key)
}
