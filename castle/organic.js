// Procedural material swatches. Texture coordinates wrap on both axes.
import {rng} from './mesh.js?v=32f04f4ded12';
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
      let tint=0,L;
      if(bark){
        const U=u+.063*A(u,v)+.027*B(u,v)+.01*D(u,v)+.004*F(u,v);
        const q=U*17+.7*B(U,v)+.36*C(U,v);
        const pits=pow(.5-.5*cos(q*tau),5),edge=sin(q*tau);
        L=201+18*edge-74*pits+43*B(4*U,v)+47*C(3*U,v)+24*D(3*U,v)+30*F(2*u,v);
        tint=A(u,v)*21;
      }else{
        const U=u+.13*B(u,v)+.036*D(u,v)+.008*F(u,v);
        const V=v+.11*A(u,v)+.05*D(u,v)+.018*E(u,v);
        const fault=Math.abs(B(U,V));
        const plane=kind==='rock'?(fault<.011?-41:fault<.022?18:0)+(B(U,V)<0?14:-8):0;
        L=199+plane+52*A(U,V)+59*B(U,V)+31*C(U,V)+36*D(u,v)+28*E(u,v)+41*F(u,v);
        tint=11*A(u,v)-17*C(u,v)
      }
      L+=44*(r()+r()-1);
      d[i]=L+tint;d[i+1]=L;d[i+2]=L-tint-3;d[i+3]=255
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
    }
  })
 }
 for(const key of ['bark','soil','rock'])base[key]=make(key)
}
