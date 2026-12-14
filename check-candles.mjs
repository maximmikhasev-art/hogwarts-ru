import {readFileSync} from 'node:fs';
import {layout} from './dist/castle/plan.js'
import {Mesh,rng} from './dist/castle/mesh.js'
import assert from 'node:assert/strict';
const R=Object.fromEntries(JSON.parse(readFileSync(new URL('./dist/data/rooms.json',import.meta.url))).map(r=>[r.id,r]))
const plan=layout(R),m=plan.zone('hall'),r=rng(733714);
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
assert(process.argv[2],'Pass the dist directory of the reference version');
const old=await import(pathToFileURL(resolve(process.argv[2],'castle','banquet.js'))),next=await import('./dist/castle/banquet.js');
const tex=n=>({halo:1,cloth:2,foot:3})[n]||0;
const score={frames:0,baseTris:0,nowTris:0,removed:0,omittedVisible:0,maxDelta:0};
function outside(a,i,c){
 const sa=Math.sin(c.yaw),ca=Math.cos(c.yaw),sp=Math.sin(c.pitch),cp=Math.cos(c.pitch),sy=Math.tan(c.fov*.5),sx=sy*c.aspect;
 let mask=31;
 for(let k=0;k<3;k++,i+=10){
  const x=a[i]-c.x,y=a[i+1]-c.y,z=a[i+2]-c.z,forward=x*sa+z*ca;
  const vp=y*cp-forward*sp,d=y*sp+forward*cp,u=x*ca-z*sa;
  mask&=(d<.052?1:0)|(u>sx*d?2:0)|(u< -sx*d?4:0)|(vp>sy*d?8:0)|(vp< -sy*d?16:0)
 }
 return !!mask
}
function match(a,i,b,j){
 if(i>=a.length||j>=b.length)return false;
 let mx=0;
 for(let k=0;k<30;k++){
  const d=Math.abs(a[i+k]-b[j+k]);
  if(d>1e-5)return false;
  mx=Math.max(mx,d)
 }
 score.maxDelta=Math.max(score.maxDelta,mx);return true
}
for(let it=0;it<270;it++){
 const cam={...plan.pos(m,-10+20*r(),-22+44*r()),y:m.y+1.65,pitch:-1.28+2.56*r(),yaw:-3.14+r()*6.28,fov:.44+1.28*r(),aspect:[.46,1.78,1,2.16][it%4]};
 const t={hour:it%2?18.65:9.23,sec:5.8*r(),season:it%3?'winter':'summer'},state=it%2?{hall:0}:{};
 const pair=[old,next].map(src=>{const b=new Mesh(tex,{},cam);src.banquetMotion(b,m,t,state,cam);return b.finish(true)});
 const [a,b]=pair;
 score.baseTris+=a.length/30;score.nowTris+=b.length/30;score.frames++;
 let i=0,j=0;
 for(;i<a.length;i+=30){
  if(match(a,i,b,j)){j+=30;continue}
  score.removed++;
  if(!outside(a,i,cam)){score.omittedVisible++;if(score.omittedVisible<4)console.log('issue',it,i,j,a.slice(i,i+10),b.slice(j,j+10))}
 }
 assert.equal(j,b.length,'frame '+it)
}
console.log(score);
assert.equal(score.omittedVisible,0);
