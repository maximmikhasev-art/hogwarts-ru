// Two engraved spreads, damask and gilded motifs. Keep the sheets small
// and sample only a strip at a time where the fabric or page bends.
import {rng} from './mesh.js?v=e99055d1f7e2';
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
// The upper quarter is a strip of sixteen individual leather bindings.
// The other three rows are full-width strips for recessed shelves. A single
// texture can then cover both the relief and the long runs in the distance.
function bindery(g,w,h){
 const rand=rng(887109),{ray,ring,star,leaf,arc}=brush(g);
 g.fillStyle='#201316';g.fillRect(0,0,w,h);
 const colors=['#963f32','#41645d','#886448','#5e3642','#395065','#855126','#a75131','#4c354d',
               '#643126','#336164','#9b6043','#242f4a','#764528','#683945','#635f3f','#8c3538'];
 const metallic=['#fbda99','#e9ba6f','#d9b47e','#e8c190'];
 const spine=(x,y,b,d,k)=>{
   const c=colors[k],foil=metallic[k%4],dark='#1c0e16',shade='#230f18a3';
   g.save();g.translate(x,y);g.scale(b/64,d/256);
   g.fillStyle=c;g.fillRect(0,0,64,256);
   const gleam=g.createLinearGradient(0,0,64,0);
   for(const [u,v] of [[0,'#190c15b8'],[.07,'#ffe8a73c'],[.12,'#240e1166'],[.31,'#ffebb02b'],[.58,'#fffff000'],[.91,'#230f1590'],[1,'#09090ae3']])gleam.addColorStop(u,v);
   g.fillStyle=gleam;g.fillRect(0,0,64,256);
   for(let i=0;i<105;i++){
      g.fillStyle=i%2?'#290e1333':'#f4d09923';
      g.fillRect(rand()*61,rand()*256,1+rand()*2,1+rand()*4);
   }
   const edge=k%3===1?9:11;
   for(const u of [edge,64-edge])ray(u,11,u,244,foil,1);
   for(const v of k%3===2?[13,54,117,202,240]:[14,39,111,214,241]){
     ray(3,v+4,61,v+4,shade,5);
     ray(3,v,61,v,foil,2.5);
     ray(7,v-4,57,v-4,'#ffe0a288',1);
   }
   const label=k%3===2?65:52;
   g.fillStyle=['#361726','#203036','#63371c'][k%3];g.fillRect(10,label,44,44);
   g.strokeStyle=foil;g.lineWidth=1.3;g.strokeRect(11,label+1,42,42);
   const roman=['I','II','III','IV','V','VI','VII','VIII'];
   g.font='bold 14px Georgia,serif';g.textAlign='center';g.textBaseline='middle';
   g.fillStyle=foil;g.fillText(roman[k%8],32,label+23,34);
   for(const v of [label+9,label+35])ray(21,v,43,v,foil,1);
   const Y=k%3===2?157:162;
   ring(32,Y,16,shade);ring(32,Y,16,foil,1.5);
   if(k%4===1){
     arc(32,Y,10,.28,5.41,foil,2.4);star(36,Y,7,foil,5);
   }else if(k%4===2){
     leaf(28,Y+8,-1.1,20,foil);ray(27,Y+10,37,Y-10,shade,1.2);
   }else{
     star(32,Y,13,foil,k%4?8:5);ring(32,Y,2.6,dark);
   }
   for(const s of [-1,1]){
     star(32,Y+s*26,5,foil);
     arc(32,Y+s*28,9,s>0?.16:Math.PI+.16,s>0?Math.PI-.16:2*Math.PI-.16,foil,1.2);
   }
   // Wear at the cap and tail and a recessed join along each edge.
   for(let n=0;n<12;n++)ray(5+rand()*51,251,7+rand()*49,252+rand()*3,'#fff3b446',1);
   g.fillStyle='#130c1466';g.fillRect(0,0,64,5);g.fillRect(0,249,64,7);
   g.restore();
 };
 for(let i=0;i<16;i++)spine(i*64,0,64,256,i);
 // Resample the sixteen originals into rows in one pixel pass. This avoids
 // redrawing thousands of tiny paths when the library first becomes visible.
 const originals=new Uint32Array(g.getImageData(0,0,w,256).data.buffer);
 const strip=g.createImageData(w,256),pixels=new Uint32Array(strip.data.buffer);
 const index=new Uint16Array(64);
 for(let j=1;j<4;j++){
   let x=1,prev=-1;
   const row=j*256;
   pixels.fill(originals[0]);
   while(x<w-19){
     const b=Math.min(w-1-x,21+Math.floor(rand()*34)),d=Math.floor(142+rand()*101);
     const k=(prev+1+Math.floor(rand()*15))%16;
     for(let i=0;i<b;i++)index[i]=k*64+Math.floor((i+.5)*64/b);
     for(let y=0;y<d;y++){
       const offset=(252-d+y)*w+x,src=Math.floor((y+.5)*256/d)*w;
       for(let i=0;i<b;i++)pixels[offset+i]=originals[src+index[i]];
     }
     prev=k;x+=b+1+Math.floor(rand()*3);
   }
   g.putImageData(strip,0,row);
   const shadow=g.createLinearGradient(0,row,0,row+256);
   shadow.addColorStop(0,'#100911ca');shadow.addColorStop(.48,'#15101a18');shadow.addColorStop(.93,'#150d1860');shadow.addColorStop(1,'#120a0ee6');
   g.fillStyle=shadow;g.fillRect(0,row,w,256);
 }
}
// One panel, wrapped around the lantern. The opaque came and glass share a
// single batch. Architectural bronze rims are drawn separately at either end.
function lancetGlass(g,w,h){
 const {ray,star,path,ring}=brush(g);
 const l=g.createRadialGradient(61,146,7,61,132,151);
 for(const [v,c] of [[0,'#fffdee'],[.39,'#fff6d4'],[.74,'#f2c17d'],[1,'#9f5f46']])l.addColorStop(v,c);
 g.fillStyle=l;g.fillRect(0,0,w,h);
 const lead='#311b1a',bead='#a17340';
 for(const side of [-1,1]){
   const x=side>0?118:10;
   for(const v of [0,1]){
     g.save();if(v){g.translate(0,h);g.scale(1,-1)}
     path([[64,2],[x,2],[x,94],[x-side*12,65],[64,23]],'#91402a');
     const b=[[64,22],[64+side*32,49],[x,84]];
     path(b,lead,7);path(b,bead,2);
     ring(64+side*29,23,8,bead);ring(64+side*29,23,4,'#f7dd8e');
     g.restore();
   }
   ray(x,0,x,h,lead,13);ray(x-1,0,x-1,h,bead,3);
   ray(x+side*6,0,x+side*6,h,lead,6);
 }
 path([[64,57],[99,123],[64,199],[29,123],[64,57]],'#814625b5',3);
 ring(64,124,25,'#ffc96890');ring(64,124,25,'#86462d',3);
 star(64,124,21,'#fff9e9',8);star(64,124,11,'#e7a444',8);
 for(const y of [7,249]){ray(0,y,w,y,lead,13);ray(0,y,w,y,bead,3)}
}
export function scholarlyMaterials(base,tile){
 // Defer the book and glass sheets to first use. Replace each accessor
 // with its own canvas so context restoration and palette disposal still work.
 for(const [name,w,h,paint] of [['bindery',1024,1024,bindery],['lancetGlass',128,256,lancetGlass]]){
   Object.defineProperty(base,name,{configurable:true,get(){
     const value=tile(w,h,paint);
     Object.defineProperty(base,name,{value,enumerable:true});
     return value
   }});
 }
 base.folioArt=tile(1024,352,illuminated);
 base.woodcut=tile(512,64,carvings);
 base.quilt=tile(256,256,textile);
 base.livery=tile(1024,352,emblems);
}

