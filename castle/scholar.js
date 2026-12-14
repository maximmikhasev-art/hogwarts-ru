// Two engraved spreads, damask and gilded motifs. Keep the sheets small
// and sample only a strip at a time where the fabric or page bends.
import {rng} from './mesh.js?v=32f04f4ded12';
const {PI,cos,sin}=Math, tau=PI*2;
function brush(g){
 const path=(nodes,c,w=0)=>{
   g.beginPath();for(const [x,y] of nodes)g.lineTo(x,y);
   if(w){g.lineWidth=w;g.strokeStyle=c;g.stroke()}
   else{g.closePath();g.fillStyle=c;g.fill()}
 };
 const ring=(x,y,r,c,w=0)=>{
   g.beginPath();g.arc(x,y,r,0,tau);
   if(w){g.lineWidth=w;g.strokeStyle=c;g.stroke()}
   else{g.fillStyle=c;g.fill()}
 };
 const star=(x,y,r,c,n=4)=>{
   path(Array.from({length:n*2},(_,i)=>[x+r*(i%2?.28:1)*cos(PI*i/n),y+r*(i%2?.28:1)*sin(PI*i/n)]),c)
 };
 const ray=(x,y,X,Y,c,w)=>path([[x,y],[X,Y]],c,w);
 const leaf=(x,y,angle,l,c)=>{
   const p=(u,v)=>[x+l*(u*cos(angle)-v*sin(angle)),y+l*(u*sin(angle)+v*cos(angle))];
   path([p(0,0),p(.28,.15),p(.69,.117),p(1,0),p(.72,-.13),p(.32,-.179)],c);
   ray(x,y,...p(.68,0),'#34181f78',l*.028);
 };
 const arc=(x,y,r,start,end,c,w)=>{
   g.beginPath();g.arc(x,y,r,start,end);g.lineWidth=w;g.strokeStyle=c;g.stroke();
 };
 return {ray,ring,leaf,star,path,arc}
}
const gold='#dfb562',pale='#f6da91',ink='#46252a',vermilion='#9d3830';
function illuminated(g,w,h){
 const {ray,ring,star,leaf,arc}=brush(g),r=rng(97492);
 for(let i=0;i<4;i++){
   g.save();g.translate(i*256,0);
   const paper=g.createLinearGradient(0,0,256,0);
   for(const [x,c] of [[0,'#987346'],[.1,'#f9dfa1'],[.6,'#ffebbb'],[.9,'#f7dc9d'],[1,'#99754f']])paper.addColorStop(x,c);
   g.fillStyle=paper;g.fillRect(0,0,256,h);
   for(let j=0;j<1400;j++)ring(r()*256,r()*h,r()*1.8,'#7837180e');
   for(const [a,c,t] of [[11,ink,2],[15,vermilion,3],[20,ink,1]]){
     g.strokeStyle=c;g.lineWidth=t;g.strokeRect(a,a,256-2*a,h-2*a);
   }
   for(const x of [18,238])for(const y of [18,h-18]){
     ring(x,y,7,vermilion);star(x,y,8,pale);
   }
   for(let j=0;j<17;j++){
     let y=47+j*17.4;
     if(i%2&&j<=9)continue;
     const x0=!i||i===2?j<3?94:36:34;
     if(j===0){
       g.fillStyle=i?'#2b5551':vermilion;g.fillRect(34,31,50,52);
       ring(59,57,17,gold,2);star(59,57,20,pale,7);ring(59,57,4,vermilion);
     }
     let x=x0;
     const c=j===0||j===11?vermilion:ink;
     while(x<201){
       const l=Math.min(15+r()*49,221-x);
       for(let k=x;k<x+l-2;k+=3.5){
         const lift=6+r()*6;
         ray(k,y-2,k+3,y-lift,c,2.25);
         ray(k+3,y-lift,k+4,y-3-r()*5,c,1.45);
       }
       ray(x,y,x+l,y-2,'#341f1a77',1.3);x+=l+7;
     }
   }
   if(i===1){
     const x=128,y=117;
     ring(x,y,83,'#244258');ring(x,y,77,gold,4);
     for(let j=0;j<32;j++){
       const a=j*PI/16;
       ray(x+cos(a)*75,y+sin(a)*75,x+cos(a)*68,y+sin(a)*68,gold,1.5);
     }
     for(let j=0;j<4;j++){
       const a=j*1.98,r=22+j*13;
       ring(x,y,r,pale,1.7);ring(x+r*cos(a),y+r*sin(a),5+j%2*2,j%2?'#da5838':pale);
     }
     star(x,y,19,pale,8);ring(x,y,6,gold)
   }
   if(i===3){
     ray(118,195,134,80,'#345041',4);
     for(let j=0;j<4;j++){
       leaf(126,180-j*22,3.95-.13*j,73-j*7,'#315e4d');
       leaf(125,178-j*22,-.76+.134*j,87-j*9,'#607441');
     }
     for(let j=0;j<8;j++)leaf(134,75,j*PI/4,43,vermilion);
     ring(134,75,11,gold);
   }
   arc(128,h-20,8,0,PI,ink,1);g.restore();
 }
}
function carvings(g,w,h){
 const {ray,leaf,ring,star,arc}=brush(g);
 g.fillStyle='#502414';g.fillRect(0,0,w,h);
 for(const y of [4,8,h-5,h-9])ray(0,y,w,y,gold,2);
 for(let i=0;i<8;i++){
   const x=i*64;
   arc(x+32,32,20,PI*i,PI*(i+1),'#190f12',7);
   arc(x+32,32,20,PI*i,PI*(i+1),'#de9f53',3);
   arc(x+32,32,18,PI*(i+1),PI*(i+2),'#d49953',1);
   ring(x+32,32,7,ink);star(x+32,32,14,pale,6);ring(x+32,32,3,vermilion);
   for(const sign of [-1,1]){
    leaf(x,32,sign*1.09,21,gold);
    leaf(x,32,-sign*2.21,21,'#b76e33')
   }
 }
}
function textile(g,w,h){
 const {ray,ring}=brush(g);
 g.fillStyle='#dbdcda';g.fillRect(0,0,w,h);
 for(let i=-1;i<=9;i++)for(let j=-1;j<=9;j++){
   if((i+j)%2)continue;
   const x=i*32,y=j*32;
   for(const s of [-1,1]){
     ray(x,y,x+s*32,y+32,'#472c3573',4);
     ray(x,y+2,x+s*32,y+34,'#ffffffb3',1.2)
   }
   const l=g.createRadialGradient(x,y,0,x,y,22);
   l.addColorStop(0,'#251219ce');l.addColorStop(1,'#51283a00');
   g.fillStyle=l;g.fillRect(x-22,y-22,44,44);
   ring(x,y,3.3,'#503827');ring(x-1,y-1,2.5,'#ffdf9f');
 }
}
function emblems(g,w,h){
 const {ray,ring,star,leaf,path,arc}=brush(g);
 for(let k=0;k<4;k++){
  g.save();g.translate(256*k,0);
  const bg=['#762035','#174b48','#153359','#955029'][k];
  g.fillStyle=bg;g.fillRect(0,0,256,h);
  for(let j=0;j<20;j++)for(let i=0;i<10;i++)star(i*27+(j%2)*13,18*j,5,'#fff2bf28');
  for(const [t,c,d] of [[7,pale,2],[15,gold,7],[25,pale,1.5]]){
    g.strokeStyle=c;g.lineWidth=d;g.strokeRect(t,t,256-2*t,h-2*t)
  }
  for(const x of [30,226])for(const y of [31,h-31]){ring(x,y,13,bg);star(x,y,17,pale,6)}
  for(const y of [49,h-49]){
    for(let i=-3;i<=3;i++)star(128+i*22,y+Math.sign(140-y)*Math.abs(i)*5,i===0?18:7,gold)
  }
  g.translate(128,h*.5);ring(0,0,94,gold,1.7);ring(0,0,85,pale,3);ring(0,0,80,ink);
  for(let j=0;j<24;j++)star(89*cos(j*PI/12),89*sin(j*PI/12),3.5,pale);
  if(!k){
    g.rotate(-1.02);
    for(let i=0;i<14;i++)for(const s of [-1,1]){
      const x=i*6-31,a=Math.sin((i+1)*PI/16);
      leaf(x,0,s*.81,39*a,s>0?gold:pale)
    }
    ray(-66,0,60,0,pale,3);
  }else if(k===1){
    for(const i of [-1,1]){
      for(let j=0;j<4;j++)leaf(0,0,i*(.62+.57*j),37+Math.abs(j-1.5)*25,j%2?pale:gold)
    }
    ray(-61,0,60,0,pale,4);star(0,0,19,'#a34f2c',8);
  }else if(k===2){
    path([[-45,-47],[45,-47],[40,27],[0,61],[-40,27],[-45,-47]],pale,5);
    path([[0,-44],[41,-44],[38,22],[0,56]],gold);star(0,-5,32,'#b36f48',8);star(0,-5,18,pale,4)
  }else {
    for(let i=0;i<8;i++)leaf(0,0,i*PI/4,i%2?39:64,pale);
    ring(0,0,42,gold,2);ring(0,0,10,vermilion);
    arc(0,0,62,0,tau,pale,1.5)
  }
  g.restore();
 }
}
export function scholarlyMaterials(base,tile){
 base.folioArt=tile(1024,352,illuminated);
 base.woodcut=tile(512,64,carvings);
 base.quilt=tile(256,256,textile);
 base.livery=tile(1024,352,emblems);
}

