import {hedgeSheet} from './labyrinth.js?v=e99055d1f7e2';
import {giantTexture} from './grawp.js?v=e99055d1f7e2';
import {scholarlyMaterials} from './scholar.js?v=e99055d1f7e2';
import {hallMosaic} from './mosaic.js?v=e99055d1f7e2';
import {naturalMaterials} from './organic.js?v=e99055d1f7e2';
import {rng} from './mesh.js?v=e99055d1f7e2';
import {hardSurfaces,accents,vaultRib,firBough,meadowGrass,leafSpray} from './finish.js?v=e99055d1f7e2';
import {leadwork,runner,heraldry,lightingMaps,roundel,loadingSurface} from './materials.js?v=e99055d1f7e2';
const pi=Math.PI,turn=pi*2;
// Non-enumerable until first use. Disposal must not paint unvisited rooms.
function deferSheet(target,name,draw){
 Object.defineProperty(target,name,{configurable:true,get(){
   const value=draw();
   Object.defineProperty(target,name,{value,enumerable:true,configurable:true});
   return value;
 }});
}
function textures(r,compact) {
 const dict={};
 function tex(n,w,h,draw){
   if(compact&&(n==='hallMosaic'||n==='rose'||n.startsWith('banner')))deferSheet(dict,n,()=>tile(w,h,draw));
   else dict[n]=tile(w,h,draw);
 }
 function noise(g,w,h,intensity){
    let pic=g.getImageData(0,0,w,h),px=pic.data;
    for(let i=0;i<px.length;i+=4){
      let d=(r()+r()-1)*intensity;
      for(let k=0;k<3;k++)px[i+k]+=d;
    }
    g.putImageData(pic,0,0);
 }
 function line(g,x,y,a,b,color='#dfb670',size=1){
    g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.strokeStyle=color;g.lineWidth=size;g.stroke();
 }
 function circle(g,x,y,rad,fill,stroke,b=1){
    g.beginPath();g.arc(x,y,rad,0,turn);g.fillStyle=fill;g.fill();
    if(stroke){g.strokeStyle=stroke;g.lineWidth=b;g.stroke()}
 }
 function glow(g,x,y,R,c){
   let gr=g.createRadialGradient(x,y,0,x,y,R);gr.addColorStop(0,c);gr.addColorStop(1,'transparent');
   g.fillStyle=gr;g.fillRect(x-R,y-R,R*2,R*2)
 }
 tex('base',4,4,(g,w,h)=>{g.fillStyle='white';g.fillRect(0,0,w,h)});
 if(compact){
   for(const key of ['stone','floor','oak','marble','bark','soil','rock'])
     tex(key,64,64,(g,w,h)=>loadingSurface(g,w,h,key));
 }else hardSurfaces(tex);
 tex('ribStone',128,256,vaultRib);
 tex('rose',256,256,roundel);
 tex('hallMosaic',512,512,hallMosaic);
 tex('sky',1024,512,(g,w,h)=>{
   g.fillStyle='#040716';g.fillRect(0,0,w,h);
   for(let i=0;i<155;i++){
      let x=r()*w,y=h*.5+Math.cos(x*.006)*100+(r()-.5)*175;
      glow(g,x,y,r()*125+30,i%2?'#294b8b21':'#45386536');
   }
   for(let i=0;i<4600;i++){
     let x=w*r(),y=h*r(),s=r()**6*1.2+.25;
     circle(g,x,y,s,['#abddff','#6b83b3','#fffde9','#ddd0ee'][i%4]);
     if(i%44==0){glow(g,x,y,6,'#88ceff99');line(g,x,y-4,x,y+4,'#cdeeff88',.75)}
   }
 });
 tex('lead',256,512,leadwork);
 tex('glass',256,512,(g,w,h)=>{
   let bg=g.createLinearGradient(0,0,0,h);
   bg.addColorStop(0,'#102139');bg.addColorStop(.5,'#365882');bg.addColorStop(1,'#698fa7');
   g.fillStyle=bg;g.fillRect(0,0,w,h);
   for(let i=0;i<180;i++)glow(g,r()*w,r()*h,r()*16+9,i%2?'#91cbed66':'#16204d58');
   g.drawImage(dict.lead,0,0);noise(g,w,h,19)
 });
 tex('rug',256,512,(g,w,h)=>runner(g,w,h,r));
 dict.runner=dict.rug;
 for(let i=0;i<4;i++)tex('banner'+i,256,512,g=>heraldry(g,i));
 for(let variant=0;variant<3;variant++)tex(['pear','apples','wine'][variant],512,400,(g,w,h)=>{
   g.fillStyle='#23191c';g.fillRect(0,0,w,h);glow(g,240,200,294,'#8d532c');
   for(let i=0;i<150;i++)glow(g,r()*w,r()*h,r()*32+1,'#6b3e1d66');
   g.fillStyle='#824e2c';g.beginPath();g.ellipse(256,232,189,131,0,0,pi);g.fill();
   for(let y=232;y<353;y+=11){let x=189*Math.sqrt(1-((y-232)/131)**2);line(g,256-x,y,256+x,y,'#d7a15c',4)}
   function fruit(x,y,R,pal){let c=g.createRadialGradient(x-R*.4,y-R*.5,0,x,y,R);pal.forEach((s,i)=>c.addColorStop(i*.5,s));circle(g,x,y,R,c)}
   for(let j=0;j<3;j++)for(let i=0;i<7;i++)fruit(117+i*45+r()*10,146+j*39+r()*9,31+r()*8,(i+j)%2?['#ffdc8d','#be4731','#64182a']:['#ffea99','#ec973e','#8f421c']);
   for(let i=0;i<32;i++)fruit(307+r()*115,202+r()*71,14,['#bc9bbb','#653a67','#302335']);
   if(variant==1){
     for(let j=0;j<3;j++)fruit(163+j*75,181-j*24,59,['#ffd583','#ba3629','#571611']);
     noise(g,w,h,27);return;
   }
   if(variant==2){
     g.fillStyle='#341527';g.fillRect(171,117,82,161);g.fillRect(192,38,38,96);line(g,194,41,194,268,'#f23324',5);
     g.fillStyle='#b98141';g.fillRect(171,152,82,81);
     for(let j=0;j<33;j++)fruit(233+r()*103,194+r()*93,19,['#fdd690','#8caa23','#344e0e']);
     noise(g,w,h,27);return;
   }
   let c=g.createRadialGradient(202,137,0,232,176,86);c.addColorStop(0,'#fdffa2');c.addColorStop(.58,'#8ab32b');c.addColorStop(1,'#36531a');
   g.fillStyle=c;g.beginPath();g.moveTo(216,74);g.bezierCurveTo(191,133,129,179,186,224);g.bezierCurveTo(272,267,327,195,261,118);g.bezierCurveTo(242,93,258,53,216,74);g.fill();line(g,232,71,249,35,'#402517',9);
   noise(g,w,h,26);
 });
 return dict;
}

function tile(w,h,fn){
 const c=document.createElement('canvas');c.width=w;c.height=h;
 const g=c.getContext('2d',{willReadFrequently:true});fn(g,w,h);return c
}
function sign(title){
 return tile(512,128,(g,w,h)=>{
   g.fillStyle='#101927';g.fillRect(0,0,w,h);
   for(let j of [3,11]){g.lineWidth=j===3?4:1.8;g.strokeStyle='#e0ba77';g.strokeRect(j,j,w-2*j,h-2*j)}
   g.textAlign='center';g.textBaseline='middle';g.fillStyle='#ffedae';
   let n=title.length<16?53:40;g.font='bold '+n+'px Georgia,serif';g.fillText(title,256,65,464);
   for(let x of [23,489]){g.save();g.translate(x,64);g.rotate(pi/4);g.fillRect(-5,-5,10,10);g.restore()}
 })
}
export function palette(engine,R){
 const screen=globalThis.document?.documentElement?.dataset||{};
 const packed=screen.tvPacked==='1'&&engine.backend==='webgl2';
 const compact=packed&&screen.tvProfile!=='detail'&&typeof Image!=='undefined';
 const rich=packed&&screen.tvProfile!=='smooth'&&!!engine.detailPair;
 const random=rng(11478),base=textures(random,compact),dict=new Map();
 // Keep the exact same close-up artwork and masks. No book or bedroom
 // sheets are allocated until a visible mesh requests them.
 function patterns(install){
   if(!compact){install(base,tile);return}
   const lazy={};
   install(lazy,(w,h,draw)=>()=>tile(w,h,draw));
   for(const name of Object.getOwnPropertyNames(lazy))deferSheet(base,name,()=>lazy[name]());
 }
 patterns(lightingMaps);patterns(scholarlyMaterials);
 base.halo=tile(128,128,g=>{
   const l=g.createRadialGradient(64,64,0,64,64,64);
   // A small luminous core, a broader shoulder and a tail reaching zero
   // smoothly. Keep this neutral so blue glows use the same texture.
   const stops=rich?[[0,1],[.035,.96],[.082,.79],[.15,.55],[.24,.36],[.39,.187],
      [.56,.089],[.73,.033],[.88,.006],[1,0]]:[[0,1],[.07,.73],[.21,.37],[.52,.095],[1,0]];
   for(const [f,a] of stops)l.addColorStop(f,'rgba(255,255,255,'+a+')');
   g.fillStyle=l;g.fillRect(0,0,128,128)
 });
 const makeBooks=()=>tile(512,512,(g,w,h)=>{
  g.fillStyle='#311f1b';g.fillRect(0,0,w,h);
  for(let y=90;y<h;y+=102){
   for(let x=0;x<w;){
    let a=6+random()*15,b=50+random()*37;
    g.fillStyle=['#85482a','#a98c58','#854031','#486357','#34405d','#593334','#793e42'][random()*7|0];g.fillRect(x,y-b,a-1,b);
    g.fillStyle='#ffdd8988';for(let f of [6,9,b-7,b*.6])g.fillRect(x,y-f,a-2,2);
    if(a>10){
     g.fillStyle='#241c24a6';g.fillRect(x+2,y-b+14,a-4,14);
     g.strokeStyle='#efc8869e';g.lineWidth=.8;g.strokeRect(x+2.5,y-b+14.5,a-5,13);
     g.fillStyle='#ddbe90bc';for(let j=0;j<3;j++)g.fillRect(x+4,y-b+18+j*3,a-8,1)
    }
    if(a>12&&b>59){
      g.beginPath();g.arc(x+a*.45,y-17,a*.184,0,turn);g.strokeStyle='#ffda84c9';g.stroke();
      g.fillStyle='#f8e9acca';g.fillRect(x+a*.44-1,y-18,2,2)
    }
    const binder=g.createLinearGradient(x,0,x+a,0);
    for(const [u,c] of [[0,'#140a16bd'],[.1,'#36101100'],[.22,'#ffdf9f45'],[.42,'#d8a8640c'],[.8,'#290a1050'],[1,'#100515be']])binder.addColorStop(u,c);
    g.fillStyle=binder;g.fillRect(x,y-b,a,b);x+=a
   }
   const shelf=g.createLinearGradient(0,y-5,0,y+21);
   for(const [u,c] of [[0,'#240f1000'],[.15,'#210c10cc'],[.21,'#fbd89b'],[.31,'#984721'],[.38,'#c97839'],[.47,'#2b0e16'],[1,'#0f101800']])shelf.addColorStop(u,c);
   g.fillStyle=shelf;g.fillRect(0,y-5,w,26)
  }
 });
 if(compact)deferSheet(base,'books',makeBooks);else base.books=makeBooks();
 base.rug=base.runner;base.tile=base.floor;base.brick=base.stone;
 if(!compact)naturalMaterials(tile,base);
 patterns(accents);
 let stopped=false;
 // Only known solid maps can skip the cutout pass. In particular do
 // not include the needles, leaf sprays, glyphs or grass billboards.
 const enhanced=new Set(['oak','stone','floor','marble']);
 const terrain=new Set(['bark','soil','rock']);
 // Load only colour on constrained GPUs. The regular material generators
 // are still available for decode failure, context restore and canvas mode.
 const fallback={};
 function colorMap(id,name){
   const image=new Image(),ground=terrain.has(name);
   image.crossOrigin='anonymous';image.decoding='async';
   const size=ground?512:screen.tvProfile==='smooth'?512:768;
   function recover(){
     if(stopped)return;
     if(!fallback[name]){
       if(ground)naturalMaterials(tile,fallback);
       else hardSurfaces((key,w,h,draw)=>{fallback[key]=tile(w,h,draw)});
     }
     engine.texture(id,fallback[name]);
   }
   image.onerror=recover;
   image.onload=()=>{
     if(stopped)return;
     if(image.width!==(ground?512:1024)||image.height!==image.width){recover();return}
     if(ground){engine.texture(id,image);return}
     try{
       const sheet=tile(size,size,(g,w,h)=>{
         g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(image,0,0,w,h);
       });
       engine.texture(id,sheet);
     }catch{recover()}
   };
   image.src='material/'+name+'.webp';
 }
 function detail(id,name){
   const image=s=>new Promise((resolve,reject)=>{
     const img=new Image();img.crossOrigin='anonymous';img.decoding='async';
     img.onload=()=>resolve(img);img.onerror=reject;
     img.src='material/'+name+s+'.webp';
   });
   Promise.all([image(''),image('-nr')]).then(([color,nr])=>{
     if(!stopped&&color.width===1024&&nr.width===512)engine.detailPair(id,color,nr)
   }).catch(()=>{}); // Keep the already uploaded procedural material on decode failure.
 }
 const opaqueNames=new Set(['hedgerow','giantSkin','giantHide','giantHair','giantTwine','snow','bark','leaves','grass','oak','marble','gold','ribStone','stone','slate','metal','hallMosaic','floor','glass','cloth']);
 if(compact)for(const n of ['soil','rock','rose','rug','books','bindery','woodcut','lancetGlass','quilt','livery','folioArt','fire','paper','water','vault','vista','litPane','pear','wine','apples','banner0','banner1','banner2','banner3'])opaqueNames.add(n);
 const finishes=['oak','marble','gold','ribStone'],polished=[-1,-1,-1,-1];
 function tex(name){
   if(!name)return 0;
   if(compact){
     if(name==='brick')name='stone';
     if(name==='tile')name='floor';
     if(name==='runner')name='rug';
   }
   if(dict.has(name))return dict.get(name);
   const i=dict.size+1;dict.set(name,i);
   if(opaqueNames.has(name)||compact&&name.startsWith('sign:'))engine.opaque?.add(i);
   // The owner uploads the real projected light or shadow right after
   // reserving a slot. Avoid a redundant all-white upload and mip chain.
   if(compact&&(name==='vista'||name==='litPane'||name==='vault'||name.startsWith('cast:')))return i;
   const finish=finishes.indexOf(name);
   if(finish>=0)polished[finish]=i;
   if(name.startsWith('sign:'))engine.texture(i,sign(name.slice(5)));
   else if(name.startsWith('giant'))engine.texture(i,tile(256,256,(g,w,h)=>giantTexture(g,w,h,name)));
   else if(name==='hedgerow')engine.texture(i,tile(384,384,hedgeSheet));
   else if(name==='meadowGrass')engine.texture(i,tile(128,128,meadowGrass));
   else if(name==='leafSpray')engine.texture(i,tile(256,256,leafSpray));
   else if(name==='needles'||name==='snowyNeedles'){
     engine.texture(i,tile(256,256,(g,w,h)=>firBough(g,w,h,name==='snowyNeedles')))
   }
   else if(name.startsWith('art:')){
    engine.texture(i,base.oak);
    const source=new Image();
    source.onload=()=>{if(!stopped)engine.texture(i,tile(512,256,(g,w,h)=>g.drawImage(source,0,0,w,h)))};
    source.src='art/'+(R[name.slice(4)]?.art||name.slice(4))+'.webp'
   }else {
     engine.texture(i,base[name]||base.base);
     if(compact&&(enhanced.has(name)||terrain.has(name)))colorMap(i,name);
     else if(rich&&screen.tvProfile==='detail'&&enhanced.has(name))detail(i,name);
   }
   return i
 }
 // The moving sky, windows and ceiling change as the clock advances.
 // Repaint the same three backing stores on phones and TV instead of repeatedly
 // creating canvases during a long walk or a time-lapse.
 const live=new Map();
 function repaint(name,w,h,fn){
   if(!engine.touch && screen.tvPacked!=='1')return tile(w,h,fn);
   let c=live.get(name);
   if(!c){
     c=document.createElement('canvas');c.width=w;c.height=h;live.set(name,c)
   }
   const g=c.getContext('2d',{willReadFrequently:true});
   g.clearRect(0,0,w,h);g.save();fn(g,w,h);g.restore();return c
 }
 let key;
 function update(t,sky){
  // The identifiers belong to this palette and remain stable when the
  // context is restored. Sky values, by contrast, are new every frame.
  if(engine.backend==='webgl2')sky.polished=polished;
  const k=[t.season,t.weather,Math.floor(t.hour*6)].join();
  if(key===k)return;key=k;
  const shine=t.daylight,r=rng(77821);
  const css=v=>'rgb('+v.map(k=>Math.round(k*255)).join(',')+')';
  const twilight=rich?sky.twilight||0:0;
  const band=()=>css(sky.top.map((x,i)=>Math.min(1,x*.21+.79*sky.bottom[i]+[.059,.008,.03][i]*twilight)));
  const windowArt=repaint('vista',256,512,(g,w,h)=>{
    const l=g.createLinearGradient(0,0,0,h);
    l.addColorStop(0,css(sky.top));
    if(twilight>.01)l.addColorStop(.63,band());
    l.addColorStop(.8,css(sky.bottom));g.fillStyle=l;g.fillRect(0,0,w,h);
    g.globalAlpha=(.86-.78*shine)*(1-.58*twilight);g.drawImage(base.sky,0,0,w,h);g.globalAlpha=1;
    for(let i=0;i<3;i++){
      g.beginPath();g.moveTo(0,h);for(let j=0;j<=w;j+=4)g.lineTo(j,300+i*45+Math.cos(j*.02+i)*36+r()*12);g.lineTo(w,h);g.fillStyle=['#334b7066','#28385dab','#192840'][i];g.fill()
    }
    if(t.weather==='rain'||t.weather==='storm'||t.weather==='snow'){
     g.fillStyle='#f2fbff8f';for(let j=0;j<340;j++)g.fillRect(r()*w,r()*h,t.weather==='snow'?2:1,t.weather==='snow'?2:9);
    }
    g.drawImage(base.lead,0,0)
  });
  const litPane=repaint('litPane',128,256,(g,w,h)=>{
    const grad=g.createLinearGradient(0,0,0,h);
    grad.addColorStop(0,'#865132');grad.addColorStop(.68,'#ffd478');grad.addColorStop(1,'#cf7339');
    g.fillStyle=grad;g.fillRect(0,0,w,h);
    g.globalAlpha=.35+.64*shine;g.drawImage(windowArt,0,0,w,h);g.globalAlpha=1;
    g.strokeStyle='#38231e';g.lineWidth=6;g.strokeRect(0,0,w,h);
    g.fillStyle='#49342c';g.fillRect(62,0,4,h);g.fillRect(0,110,w,5);
  });
  engine.texture(tex('litPane'),litPane);
  const vault=repaint('vault',512,512,(g,w,h)=>{
    let l=g.createLinearGradient(0,0,0,h);l.addColorStop(0,css(sky.top));l.addColorStop(.5,css(sky.bottom));l.addColorStop(1,css(sky.top));
    if(twilight>.01){const rose=band();l.addColorStop(.395,rose);l.addColorStop(.605,rose)}
    g.fillStyle=l;g.fillRect(0,0,w,h);
    g.globalAlpha=(t.weather==='clear'?.57:.88)*(1-.23*twilight);
    g.drawImage(base.mist,0,0,w,h);
    g.globalAlpha=(1-.93*shine)*(1-.50*twilight);g.drawImage(base.sky,0,0,w,h)
  });
  engine.texture(tex('vista'),windowArt);engine.texture(tex('vault'),vault)
 }
 return {tex,update,dispose(){
   stopped=true;
   if(engine.touch || screen.tvPacked==='1'){
     for(const c of new Set([...Object.values(base),...Object.values(fallback),...live.values()]))c.width=c.height=1;
     live.clear()
   }
 }}
}

