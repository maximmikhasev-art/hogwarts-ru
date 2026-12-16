// Immutable, losslessly indexed geometry generated from the same procedural world.
// Ready or not, a scene is always able to use its normal procedural builder.
const seasons=new Set(['winter','spring','summer','autumn']);
export function readBank(buf,season){
 const header=new Uint32Array(buf,0,2);
 if(header[0]!==0x170ab1e||header[1]>2**21)throw Error('invalid mesh package');
 const data=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,8,header[1])));
 if(data.season!==season || data.bytes+8+((header[1]+3)&~3)!==buf.byteLength)throw Error('incorrect season or length');
 const base=8+((header[1]+3)&~3);
 return {bytes:buf.byteLength,keys:Object.keys(data.zones),get(key,tex,indexed=false){
  const z=data.zones[key];if(!z)return null;
  const [offset,count,stride,n,w,h]=z.info;
  if(!z.info.every(v=>Number.isSafeInteger(v)&&v>=0)||![2,4].includes(stride)||!count||!n||offset%4||!z.names.every(v=>typeof v==='string'))throw Error('invalid model');
  if(Object.keys(z.fields).some(k=>!['blocks','windows','stations','lights','firelight'].includes(k)||!Array.isArray(z.fields[k])))throw Error('bad metadata');
  if(count>500000||n>1500000||n%3||w*h>262144)throw Error('invalid geometry');
  if(key!=='shell'&&!key.startsWith('far-')){
    const list=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(Number.isFinite);
    const {blocks,stations,lights,windows,firelight=[]}=z.fields;
    if(!blocks.every(p=>list(p,4))||!lights.every(p=>list(p,3))||!firelight.every(p=>list(p,3))||
       !stations.every(p=>typeof p.id==='string'&&list([p.x,p.y,p.z,p.yaw],4))||
       !windows.every(p=>list(p.frame,4)&&list([p.x,p.z,p.w,p.base],4)))throw Error('invalid room state')
  }
  let at=base+offset;
  const points=new Float32Array(buf,at,count*10);at+=count*40;
  const ids=stride===2?new Uint16Array(buf,at,n):new Uint32Array(buf,at,n);at+=n*stride;
  const map=[0,...z.names.map(tex)];
  let mesh;
  if(indexed){
   // The immutable bank survives changes to the palette. A resident room
   // owns a compact copy, so a cached VAO cannot pin the previous season.
   mesh=points.slice();
   for(let i=0;i<mesh.length;i+=10){
     const material=mesh[i+8];
     if(!Number.isInteger(material)||material<0||material>=map.length||
        !Number.isFinite(mesh[i]+mesh[i+1]+mesh[i+2]+mesh[i+3]+mesh[i+4]+mesh[i+5]+mesh[i+6]+mesh[i+7]+mesh[i+9]))throw Error('invalid vertex');
     mesh[i+8]=map[material]
   }
   for(let i=0;i<ids.length;i++)if(ids[i]>=count)throw Error('invalid vertex index');
   mesh.elements=ids.slice()
  }else{
   mesh=new Float32Array(n*10);
   for(let j=0,i=0;j<n;j++,i+=10){
     const v=ids[j]*10;
     if(ids[j]>=count||!Number.isInteger(points[v+8])||points[v+8]<0||points[v+8]>=map.length||
       !Number.isFinite(points[v]+points[v+1]+points[v+2]+points[v+3]+points[v+4]+points[v+5]+points[v+6]+points[v+7]+points[v+9]))throw Error('invalid vertex');
     mesh[i]=points[v];mesh[i+1]=points[v+1];mesh[i+2]=points[v+2];
     mesh[i+3]=points[v+3];mesh[i+4]=points[v+4];mesh[i+5]=points[v+5];
     mesh[i+6]=points[v+6];mesh[i+7]=points[v+7];mesh[i+8]=map[points[v+8]];mesh[i+9]=points[v+9]
   }
  }
  let image;
  if(w){
    image=document.createElement('canvas');image.width=w;image.height=h;
    const g=image.getContext('2d'),p=g.createImageData(w,h);
    p.data.set(new Uint8Array(buf,at,w*h*4));g.putImageData(p,0,0)
  }
  return {mesh,image,fields:z.fields}
 }}
}
let current;
export function prepareSeason(season){
 if(current?.season===season)return current.ready;
 if(!seasons.has(season)||globalThis.document?.documentElement?.dataset?.tvPacked!=='1'||typeof XMLHttpRequest==='undefined')return null;
 const prior=current;
 const state=current={season,bank:null,request:null};
 prior?.request?.abort();
 state.ready=new Promise(resolve=>{
   let done=false;
   const finish=bank=>{if(done)return;done=true;state.request=null;if(current===state)state.bank=bank;resolve(!!bank)};
   try{
    const x=state.request=new XMLHttpRequest();
    x.open('GET','https://appassets.androidplatform.net/geometry/'+season+'.bin',true);
    x.responseType='arraybuffer';x.timeout=6000;
    x.onerror=x.onabort=x.ontimeout=()=>finish(null);
    x.onload=()=>{try{finish(x.status===200?readBank(x.response,season):null)}catch{finish(null)}};
    x.send()
   }catch{finish(null)}
 });
 return state.ready
}
export function baked(season,key,tex,indexed=false){
 if(current?.season!==season)prepareSeason(season);
 if(current?.season!==season||!current?.bank)return null;
 try{return current.bank.get(key,tex,indexed)}catch{return null}
}

// Rebuild only the narrow gate reveal, never the entire indexed exterior.
// Crossing the threshold uses the very same predicate as the expanded mesh.
export function frontReveal(surface){
 const front=[],ids=surface.elements,n=ids?ids.length:surface.length/10;
 for(let i=0;i<n;i+=3){
  const a=10*(ids?ids[i]:i),b=10*(ids?ids[i+1]:i+1),c=10*(ids?ids[i+2]:i+2);
  if(Math.max(surface[a+2],surface[b+2],surface[c+2])<=.001&&Math.abs(surface[a])<10){
   for(const k of [a,b,c])for(let j=k;j<k+10;j++)front.push(surface[j])
  }
 }
 return new Float32Array(front)
}
