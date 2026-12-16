import {rng,PI,TAU} from './mesh.js?v=e99055d1f7e2';
// Cosmatesque inlay in the central aisle. The compass, stone joints
// and individual tesserae share one mipmapped texture over all bays.
export function hallMosaic(g,w,h){
 const r=rng(5656),ink='#38292c',ivory='#e6cda1',lapis='#243144',bronze='#bc8851',wine='#75393a',leaf='#36605e';
 g.save();g.scale(w/512,h/512);
 const point=(a,q)=>[Math.sin(a)*q,-Math.cos(a)*q];
 function shape(pts,c,line=ink,width=1.5){
   g.beginPath();g.moveTo(...pts[0]);for(const p of pts.slice(1))g.lineTo(...p);g.closePath();
   g.fillStyle=c;g.fill();if(line){g.strokeStyle=line;g.lineWidth=width;g.stroke()}
 }
 function disk(q,c,line=ink,s=2){
   g.beginPath();g.arc(0,0,q,0,TAU);g.fillStyle=c;g.fill();g.strokeStyle=line;g.lineWidth=s;g.stroke()
 }
 function rose(x,y,radius,n){
   g.save();g.translate(x,y);g.scale(radius,radius);
   disk(1,bronze,ink,.018);disk(.952,lapis,ivory,.016);disk(.82,wine,bronze,.013);
   for(let i=0;i<4*n;i++){
     const a=i*TAU/(4*n),d=PI/(4*n);
     shape([point(a-d,.93),point(a,.839),point(a+d,.93)],i%2?ivory:bronze,null)
   }
   for(let i=0;i<2*n;i++){
     let a=i*PI/n;
     const tip=point(a,i%2?.537:.826);
     for(let s of [-1,1])shape([[0,0],tip,point(a+s*PI/(2*n),.322)],s<0?i%2?'#86a99c':ivory:i%2?leaf:'#bd925c',ink,.009);
   }
   disk(.186,ink,bronze,.023);disk(.12,ivory,bronze,.025);g.restore()
 }
 g.fillStyle=ink;g.fillRect(0,0,512,512);
 for(let i=0;i<8;i++)for(let j=0;j<8;j++){
   g.fillStyle=(i+j)%2?'#b8a185':'#a18a74';g.fillRect(i*64+.6,j*64+.6,62.8,62.8);
 }
 g.translate(256,256);
 for(let i=0;i<4;i++){
   g.rotate(PI/2);
   shape([[-256,-256],[256,-256],[223,-223],[-223,-223]],lapis);
   for(let x=-224;x<=224;x+=32){
     shape([[x-14,-239],[x,-251],[x+14,-239],[x,-227]],ivory);
     shape([[x-7,-239],[x,-246],[x+7,-239],[x,-232]],x%64?wine:leaf);
   }
   shape([[-224,-224],[224,-224],[218,-218],[-218,-218]],bronze);
   shape([[0,-218],[218,0],[141,-6],[10,-138]],wine);
   shape([[0,-218],[218,0],[211,6],[-6,-211]],ivory);
   rose(147,-147,56,4)
 }
 rose(0,0,141,8);
 g.restore();
 // Fine stone veining and worn surfaces. No random changes across frames.
 for(let i=0;i<132;i++){
   const x=w*r(),y=h*r();
   g.beginPath();g.moveTo(x-90,y-50);
   for(let j=-9;j<=10;j++)g.lineTo(x+j*10,y+5*j+r()*11);
   g.strokeStyle=i%3?'#f1e4d916':'#201a171a';g.lineWidth=.45+1.7*r();g.stroke()
 }
 const image=g.getImageData(0,0,w,h),pixels=image.data;
 for(let i=0;i<pixels.length;i+=4){
   const wear=(r()+r()-1)*18;
   for(let k=0;k<3;k++)pixels[i+k]+=wear
 }
 g.putImageData(image,0,0)
}
