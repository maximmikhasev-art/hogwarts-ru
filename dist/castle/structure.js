import {portkey,portkeyLight} from './portkey.js?v=e99055d1f7e2';
import {cemetery,vigil} from './cemetery.js?v=e99055d1f7e2';
import {secretMotion} from './secrets.js?v=e99055d1f7e2';
import {stonework} from './tracery.js?v=e99055d1f7e2';
import {stairFlight,galleryDetails} from './cloister.js?v=e99055d1f7e2';
import {inlaidFloor,doorFurniture,roomCeiling,shutter,thresholdFrame} from './thresholds.js?v=e99055d1f7e2';
import {banquet as hall,banquetMotion} from './banquet.js?v=e99055d1f7e2';
import {oakLeaves,counters,cottageSlab,lintel,wallPanel,battlements,upperWorks} from './joinery.js?v=e99055d1f7e2';
import {kitchen,kitchenMotion} from './kitchen.js?v=e99055d1f7e2';
import {shopfront} from './village.js?v=e99055d1f7e2';
import {lancet as gothic,portal,tavernLamp as lamp,tapestry,flute,roof,corridorArch} from './craft.js?v=e99055d1f7e2';
import {ambient} from './lighting.js?v=e99055d1f7e2';
export {facade} from './facade.js?v=e99055d1f7e2';
import {Mesh,PI,TAU,rng,clamp} from './mesh.js?v=e99055d1f7e2';
import {H,labelFloor,tunnels} from './plan.js?v=e99055d1f7e2';
import {furnish} from './furnish.js?v=e99055d1f7e2';
import {artifacts,magic} from './magic.js?v=e99055d1f7e2';
import {meadow,tendrils,burrow} from './willow.js?v=e99055d1f7e2';
import {outside,outsideDynamic} from './outside.js?v=e99055d1f7e2';
const sides=[-1,1],gold=0xf3bd64,cream=0xf9dec1,ink=0x383548,rock=0x928783,walnut=0x78442a;
const {cos,sin,abs}=Math;
// Keep wayfinding on the map. No illuminated labels for concealed thresholds.
const classroom=new Set(['charms','transfiguration','history','defence','potions','staff','firenze','infirmary','library','trophy']);
const bareFloor=new Set(['entrance','hall','astronomy','owlery','ravenclaw','bathroom','prefects','trapdoor','firenze','filch','pear','potions','kitchen','dungeon','ghosts','slydoor','pipe','chamber','passageway']);
const roomTone={ravenclaw:0x335a9c,slytherin:0x25735a,hufflepuff:0xd3a03d,gryffindor:0x90263b,dorm:0x942031,girls:0x942031,office:0x724285,potions:0x347567,snape:0x347567,divination:0x8d294c,umbridge:0xe674a5,library:0x2b5c71,defence:0x2d5382,chamber:0x366954};
const floorTone=[0x423c44,0x526363,0x882737,0x204e7b,0x683753,0x376767,0x753434,0x314878,0x942737,0x613d7c,0x314775];
const carpet=m=>roomTone[m.id]||floorTone[m.f+1];
const rel=(b,m)=>b.frame(m.x,m.y,m.z,m.yaw);
function ground(b,x,z,w,d,c,s,rep=4,y=.009){
 b.quad([x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2],c,s,0,w/rep,d/rep)
}
function picture(b,x,y,z,w,h,c,tx,e=0){
 b.quad([x-w/2,y+h/2,z],[x+w/2,y+h/2,z],[x+w/2,y-h/2,z],[x-w/2,y-h/2,z],c,tx,e)
}
function trim(b,x,y,z,w,h,r,c){
 for(const i of sides){
   b.box(x+i*w/2,y,z,r,h+r,r,c);
   b.box(x,y+i*h/2,z,w,r,r,c)
 }
}
function sign(b,x,y,z,txt,w=3,h=.75){
 picture(b,x,y,z,w,h,0xffefd2,'sign:'+txt,1)
}
function carpetStrip(b,x,z,w,d,c,y=.022){
 b.quad([x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2],c,'rug',0,1,d/(w*1.7))
}
function painting(b,x,y,z,w,h,id){
 b.box(x,y,z+.048,w+.21,h+.2,.12,0x693818,0,'oak');
 trim(b,x,y,z-.041,w+.12,h+.11,.08,0xc08436);
 picture(b,x,y,z-.051,w,h,0xffe9ce,'art:'+id,1);
 trim(b,x,y,z-.056,w,h,.033,0xffcd75);
}

function column(b,x,z,h,r=.35,rich=false){
 if(rich&&r>.49)flute(b,x,z,h,r);
 let c=rich?0xe4caac:0x998f85;
 b.cyl(x,0,z,r*1.4,r*1.4,.41,ink,8,'stone');
 b.cyl(x,.41,z,r*1.4,r,.29,c,8);
 b.cyl(x,.7,z,r,r*.93,h-1.25,c,8,'marble');
 b.cyl(x,h-.55,z,r,r*1.54,.35,c,8);
 b.cyl(x,h-.2,z,r*1.55,r*1.55,.2,ink,8);
 for(let y of [.68,h-.65])b.cyl(x,y,z,r*1.16,r*1.16,.096,rich?gold:0xb48d62,8)
}
function arch(b,x,w,h,title,ornate){
 portal(b,x,w,h,title,ornate);
 if(ornate)for(let s of sides)lamp(b,x+s*(w/2+.74),2.15,-.42)
}
function chamberWalls(b,m,height){
 const isGallery=m.type==='gallery',rich=['foyer','hall'].includes(m.type),basement=m.f<=0||!!tunnels[m.id]||m.underground;
 const stone=({chamber:0x53665e,slydoor:0x63807b,potions:0x717574,slytherin:0x55766e,bathroom:0xb7c4bf,prefects:0xe4d6cb,ghosts:0x5b627a,divination:0x995450,umbridge:0xf1c5bd,infirmary:0xd6d1c4})[m.id]||(basement?0x837d7b:rich?0xbfa995:0xaea29b);

 for(let side=0;side<4;side++){
   const yaw=side*PI/2,alongX=side%2===0,dir=side<2?1:-1;
   const cx=m.x+(alongX?0:m.w*.5*dir),cz=m.z+(alongX?m.d*.5*dir:0);
   b.frame(cx,m.y,cz,yaw);
   const half=(alongX?m.w:m.d)*.5;
   let openings=m.doors.filter(d=>d.axis===(alongX?'z':'x')&&abs(alongX?d.z-cz:d.x-cx)<.01).map(d=>({w:d.w,x:alongX?(d.x-cx)*dir:-(d.z-cz)*dir,to:d.other(m)})).sort((a,b)=>a.x-b.x);
   const ownFront=Math.abs(Math.cos(yaw-m.yaw)-1)<.01;
   const ownSide=Math.abs(Math.cos(yaw-m.yaw))<.01;
   if(m.id==='astronomy'&&!openings.length)continue;
   function slab(L,R,Y=0){
    let width=R-L,h=height-Y;if(width<.03||h<.01)return;
    let x=(L+R)*.5;
    if(m.type==='house')return cottageSlab(b,m,L,R,Y,height,ownFront,ownSide);
    b.quad([L,height,-.009],[R,height,-.009],[R,Y,-.009],[L,Y,-.009],stone,'stone',0,width/4,h/4);
    if(Y)return;
    b.box(x,.28,-.095,width,.56,.19,basement?0x575668:0x775a49,0,basement?'stone':'oak');
    b.box(x,.59,-.125,width,.09,.24,0xae8653);
    b.box(x,height-.32,-.12,width,.33,.24,0x786359,0,'stone');
    b.box(x,height-.535,-.13,width,.083,.252,0xb68e54);
    if(!basement){
      b.box(x,.076,-.13,width,.152,.258,0x412c24,0,'oak');
      b.box(x,.529,-.139,width,.054,.25,0xb59163)
    }
    if(width<3.8||m.underground)return;
    if(m.id==='pantryWalk')return;
    // The two large paintings need unobstructed wall space for the open leaf.
    if((m.id==='fatlady'&&ownFront)||(m.id==='pear'&&side===1))return;
    if(m.id==='level5'&&side===2&&x+width*.5>-24)return;
    if(ownFront&&openings.length&&m.type==='room'&&!rich){
      if(width>=5&&m.id!=='gryffindor'&&m.id!=='kitchen')lamp(b,x,2.65,-.49);
      return
    }
    const sections=Math.max(1,Math.round(width/(rich?5.7:isGallery?6.6:6.75)));
    if(m.id==='entrance'&&ownFront&&x<0){counters(b,x);return}
    if(m.id==='entrance'&&ownFront&&x>0){for(let j=0;j<2;j++)gothic(b,x+1.28*(j?1:-1),-.046,3.56,1.715,7.375);return}
    if(m.id==='entrance'&&(ownSide||!ownFront))return;
    if(m.type==='hall'&&!ownSide)return;
    if(m.id==='kitchen')return;
    if(ownFront&&m.type!=='gallery'&&m.type!=='passage'&&!rich){
      if(tunnels[m.id]){
       b.box(0,2.01,-.14,3.18,4.08,.23,0x090f1a);
       arch(b,0,3.12,4.02,'',false);
       for(let s of sides){
        lamp(b,s*2,2.36,-.53);
        for(let i=0;i<8;i++)b.box(s*1.71,.25+.48*i,-.28,.35,.453,.42,0x9f876d,0,'stone')
       }
       return
      }
      wallPanel(b,m,x,width,height,true,false);
      return
    }
    for(let i=0;i<sections;i++){
     let sx=L+(i+.5)*width/sections;
     if(i&&rich){column(b,sx-width/(sections*2),-.34,height-.34,.42,true)}
     if(rich&&height>9){
       if(width/sections>3.92)gothic(b,sx,-.036,3.22,Math.min(3.55,width/sections-1.3),height-4.0);
       if(width/sections>4)lamp(b,sx,1.92,-.42);
     }else if(isGallery){
       if(!basement&&i%3===1&&width/sections>=5.1)gothic(b,sx,-.036,1.18,2.5,4.55);
       else if(i%2===0&&width/sections>=4.2&&alongX)painting(b,sx,2.67,-.18,2.69,1.7,['grounds','village','lake','hut','forest','willow','pitch'][(i+m.f+2)%7]);
       else lamp(b,sx,2.42,-.48)
     }else if(ownSide){
       wallPanel(b,m,sx,width/sections,height,false,true)
     }else if(width>4.2)lamp(b,sx,2.43,-.42)
    }
   }
   let start=-half;
   for(const {x,w,to:n} of openings){
    const a=x-w/2,c=x+w/2;
    let tall=m.type==='foyer'&&n.type==='hall'||m.type==='hall'&&n.type==='foyer';
    const remote=m.remote||n.remote;
    const ramp=n.type==='ramp',h=remote&&(m.id==='shack'||n.id==='shack')?1.9:tall?8.3:w>6?5.85:w>4?5.3:4.25;
    slab(start,a);slab(a,c,h);
    if(remote){start=c;continue} // The cabinet and low tunnel have their own surrounds.
    if(m.type==='house')lintel(b,x,w,h);
    else if(thresholdFrame(b,m,n,x,w,h)){}
    else if(ramp){
      if(!m.underground&&!n.underground){
        arch(b,x,w,h,'',false);
        sign(b,x,h+.416,-.225,(n.f===m.f?'Подъём · ':'Спуск · ')+labelFloor(n.f===m.f?n.f+1:n.f),3.1,.603)
      }
    }
    else if(n.id!=='inner'||m.id!=='seventh'){
      const gates=m.id==='entrance'&&(n.id==='grounds'||n.id==='hall');
      arch(b,x,w,h,'',!gates&&(rich||isGallery&&classroom.has(n.id)));
      if(gates)oakLeaves(b,x,w,n.id==='grounds'?3.44:5.21,true);
      if(isGallery&&classroom.has(n.id)){
       b.box(x,h+.562,-.094,2.755,.644,.146,0x7b4b27,0,'oak');
       sign(b,x,h+.562,-.174,n.name,2.618,.564)
      }
    }
    start=c;
   }
   slab(start,half)
 }
 rel(b,m)
}
function fir(b,x,z,h){
 const r=rng(278+(x+10)*517|0);
 b.cyl(x,0,z,.21,.15,.96,walnut,8);
 // Tiered boughs, drooping outer branches and gilded glass ornaments.
 for(let j=0;j<6;j++){
  const f=j/6,y=h*(.147+.132*j),rad=(.242-.204*f)*h,n=16-j;
  b.cyl(x,y,z,rad*.85,0,h*(.34-.11*f),0x1b4534,11,'leaves');
  const a0=r()*TAU;
  for(let k=0;k<n;k++){
    let a=a0+TAU*k/n,p=(v,m,t)=>[x+rad*m*sin(v),y+t*h,z+rad*m*cos(v)];
    let tip=p(a,1+.073*r(),-.029-r()*.027),hi=p(a,.17,.187),mid=p(a,.63,.067);
    for(let q of sides){
      let u=p(a+q*PI*1.27/n,.73,.013);
      b.quad(hi,u,tip,mid,q>0?0x315940:0x417654,'leaves');
      b.face(p(a,.12,.013),u,tip,null,0x153d2e,'leaves')
    }
    if(k%2===0){
      const [u,v,w]=p(a,.95,-.032),R=h*(.0125+.006*r());
      b.ball(u,v,w,R,R*1.16,R,(j+k/2)%3===1?0xd52835:0xffb946,4,1);
      b.glow(u,v+.02,w,R*5.4,0xffac31,.46);
      b.ball(u-R*.43,v+R*.49,w-R*.7,R*.236,R*.221,R*.244,cream,3,1)
    }
  }
 }
 let top=h*.987;
 for(let j=0;j<12;j++){
   let p=k=>[x+cos(PI*k/6)*h*(k%2?.024:.058),top+h*sin(PI*k/6)*(k%2?.024:.058),z];
   b.face([x,top,z-.148],p(j),p(j+1),null,j%2?0xffef8c:0xffb832,'',1)
 }
 b.glow(x,top,z,h*.18,0xffa83f,.89);
 b.block(x,z,h*.38,h*.38)
}
function festoon(b,x,z,season,scale=1){
 if(season==='winter'){fir(b,x,z,3.3*scale);return}
 if(season==='autumn'){
  for(let i=0;i<3;i++){
   let u=x+(i-1)*.52,y=.34-i*.052;
   b.ball(u,y,z,y*1.18,y,y*1.19,0xe66918,8);
   b.cyl(u,y*1.8,z,.078,.05,.19,0x614d22,5);
   for(let s of sides)b.cyl(u+s*y*.44,y*1.15,z-y,.092,0,.146,0xffcd61,3,'',1);
   b.glow(u,y,z-y*1.27,.49,0xff8318,.7)
  }
 }else{
  b.cyl(x,0,z,.28,.48,.97,0xb7855c,7,'stone');
  for(let i=0;i<7;i++){
   let xx=x+sin(i*TAU/7)*.42,zz=z+cos(i*TAU/7)*.42,y=1.4+.33*sin(i*2.32);
   b.beam(x,.94,z,xx,y,zz,.023,0x528752,4);
   b.ball(xx,y,zz,.175,.143,.175,season==='spring'?(i%2?0xffcced:0xdc83b5):(i%2?0xffbb57:0xffe5af),5)
  }
 }
}
function foyer(b,m,t){
 for(const s of sides){
  for(let z of [-7.47,7.47]){
   column(b,7.8*s,z,13.75,.57,true);b.block(s*7.8,z,1.25,1.25);
  }
  for(let j=0;j<2;j++){
    const x=s*(2.08+j*3.65);
    b.box(x,12.62,7.74,2.44,.086,.09,gold);
    tapestry(b,x,10.08,7.74,2.26,4.96,j+(s>0?2:0))
  }
  // Keep the house counters visible and reachable along the north wall.
  if(t.season!=='winter')festoon(b,5.9*s,9.48,t.season,.97);
  festoon(b,10.41*s,-10.19,t.season,1.38)
 }
}

function gallery(b,m,t){
 const f=m.f;
 galleryDetails(b,m,t);
 if(m.underground)return;
 b.quad([m.w*.5,.023,1.13],[m.w*.5,.023,-1.13],[-m.w*.5,.023,-1.13],[-m.w*.5,.023,1.13],carpet(m),'rug',0,1,m.w/3.8);
 if(m.w>55)for(let s of sides){
   const X=s*(m.w*.5-1.5);
   if(!m.doors.some(d=>abs(d.x-m.x-X)<d.w*.5+1.3))festoon(b,X,.4,t.season,.85)
 }
}

export function markers(m,plan){
 if(m.id==='entrance')return [['entrance',-4.4,3.2],['goblet',0,0]];
 if(m.id==='hall')return [['hall',1.16,19.04],['duel',-1.32,-20.1]];
 if(m.id==='hut')return [['hut',-1.64,2.25]];
 if(m.id==='level2')return [['stairs',4.86,1.12]];
 if(!artifacts[m.id])return [];
 if(m.id==='pear')return [['pear',-6.35,-.19]];
 if(m.id==='fatlady')return [['fatlady',3.54,3.6]];
 if(m.id==='prefects')return [['prefects',3.15,7.66]];
 if(m.id==='trapdoor')return [['trapdoor',0,1.15]];
 if(m.doors.length>1)return [[m.id,1.44,3.6]];
 return [[m.id,tunnels[m.id]?1.44:0,3.6]]
}
export function buildZone(m,plan,t,tex,b=new Mesh(tex,m)){
 m.blocks=[];m.stations=[];m.windows=[];m.lights=[];
 if(m.type==='burrow')return burrow(b,m,t);
 if(m.id==='willow')meadow(b,m,t);
 else if(m.id==='graveyard')cemetery(b,t);
 else if(m.type==='out'){
  const snow=t.season==='winter',grass={winter:0xe4ebfa,spring:0x82ae68,summer:0x6b9a54,autumn:0xae9d5c};
  ground(b,0,0,32.01,32.01,grass[t.season],snow?'snow':'grass',4,-.02);
  if(!['lake','merpeople','dock','woodedge','maze'].includes(m.id)){
   ground(b,0,0,32,3.32,0xbb9e77,'floor',4,.001);
   ground(b,0,0,3.32,32,0xb59977,'floor',4,.005);
  }
  outside(b,m.id==='woods'||m.id==='deep'?'forest':m.id,t);
  if(m.id==='merpeople'){
    // The lake is the only entrance to this grotto. Boundary rocks close the three dry approaches.
    const r=rng(805);
    for(let j=1;j<4;j++){
      b.frame(m.x,m.y,m.z,j*PI/2);
      for(let x=-15;x<=15;x+=3){
        let h=4+r()*3;
        b.cyl(x,-.3,15.87,2.45,1.4,h,0x526374,7,'rock');
        b.ball(x,h-.24,15.87,1.6,1.86,1.62,0x617275,5);
      }
    }
    rel(b,m)
  }
  if(m.id==='road'||m.id==='hill')for(let s of sides)for(let z of [-11,11]){
    b.cyl(s*3,0,z,.112,.1,2.26,0x454454,7,'metal');lamp(b,s*3,2.33,z)
  }
  if(m.id==='grounds')for(const s of sides)for(let z of [-12,-4,4,12]){
   b.cyl(s*2.19,0,z,.24,.17,1.82,0x454454,7,'metal');lamp(b,s*2.19,2,z)
  }
 }else if(m.type==='ramp')stairFlight(b,m,t);
 else{
  const rich=m.type==='foyer'||m.type==='hall',h=rich?13.94:6.52;
  const W=m.yaw===PI/2||m.yaw===-PI/2?m.d:m.w,D=W===m.w?m.d:m.w;
  const plank=m.remote||m.type==='house'&&!['hogshead','hut'].includes(m.id);
  ground(b,0,0,W,D,plank?0x81543d:m.f<1?0x837e89:0xbcae9b,plank?'oak':'floor',plank?2.63:4,0);
  let vault=m.id==='hall';
  if(m.id==='astronomy')battlements(b,m,t);
  else b.quad([-W/2,h,D/2],[W/2,h,D/2],[W/2,h,-D/2],[-W/2,h,-D/2],vault?0xffffff:0x775748,vault?'vault':'oak',vault?1:0,vault?1:W/3,vault?1:D/3);
  if(!m.underground)chamberWalls(b,m,h);
  if(m.type!=='passage'&&m.type!=='gallery'&&m.id!=='kitchen'&&m.id!=='astronomy')roomCeiling(b,m,W,D,upperWorks,roof);
  if(m.type==='passage'){
    carpetStrip(b,0,0,2.25,D-.18,m.id==='pantryWalk'?0x7d5d26:0x364845);
    const bays=Math.max(2,Math.floor(D/4));
    for(let i=0;i<bays;i++){
      b.frame(m.x,m.y,m.lo+D*(i+.5)/bays,PI/2); corridorArch(b,0)
    }
    rel(b,m)
  }else if(m.type==='gallery')gallery(b,m,t);
  else {
   if(!m.remote&&!tunnels[m.id]&&m.type!=='house'&&m.f>=0&&!bareFloor.has(m.id))carpetStrip(b,0,0,rich?3.63:2.29,D-.45,carpet(m));
   if(m.type==='hall')hall(b,m,t);
   else if(m.type==='foyer'){foyer(b,m,t);inlaidFloor(b,m);stonework(b,m,t)}
   else{
     if(m.id==='kitchen')kitchen(b,m,t);else furnish(b,m.id,t);
     if(m.type==='house'){rel(b,m);shopfront(b,m,t)}
   }
  }
 }
 if(m.type!=='out'&&m.type!=='house'&&m.type!=='ramp')doorFurniture(b,m,t);
 rel(b,m);
 if(m.id==='maze'||m.id==='graveyard')portkey(b,m);
 for(let [id,x,z] of markers(m,plan)){
  const p=plan.pos(m,x,z);m.stations.push({...p,id});if(id!=='pear')b.block(x,z,1.02,1.02)
 }
 ambient(b,m);
 const data=b.finish();
 return data
}
export function moving(b,m,t,plan,used,cam){

 if(m.gates)shutter(b,m,t);
 if(m.id==='kitchen')kitchenMotion(rel(b,m),m,t);
 if(m.id==='seventh'&&!plan.revealed){
   rel(b,m);
   b.box(0,2.17,6.975,3.23,4.36,.15,0xaea29b,0,'stone');
   b.box(0,.28,6.83,3.22,.56,.19,0x775a49,0,'oak');
   b.box(0,.59,6.82,3.22,.09,.24,0xae8653);
 }
 if(m.id==='willow')tendrils(b,t,cam);
 else if(m.id==='graveyard')vigil(rel(b,m),t);
 else if(m.type==='out')outsideDynamic(rel(b,m),m.id,t);
 if(m.id==='maze'||m.id==='graveyard')portkeyLight(rel(b,m),m,t);
 if(tunnels[m.id]){
   rel(b,m);
   for(let i=0;i<12;i++){
    const j=(i*.67+t.sec*.38)%1;
    b.glow(.98*sin(9*i+t.sec),.34+j*2.9,6.54-.06*cos(t.sec*2+i),.1+.17*sin(PI*j),0xffc972,.95)
   }
 }
 for(const p of m.stations){
  if(p.id==='pear')continue; // Mounted on the moving canvas.
  if((p.x-cam.x)**2+(p.z-cam.z)**2>(m.type==='hall'?48:24)**2)continue;
  let elapsed=used[p.id]===undefined?-1:t.sec-used[p.id];
  // The harp rests on the flagstones at the dog's feet.
  magic(b.frame(p.x,p.y-(p.id==='trapdoor'?1:0),p.z,p.yaw),p.id,t,elapsed);
  if(p.id==='trapdoor')b.frame(p.x,p.y-.5,p.z,p.yaw);
  b.glow(0,1.31,0,.96,0xffbe50,.35+.07*cos(t.sec*2))
 }
 if(t.secret&&cam.zone===m)secretMotion(b,m,t,cam);
 if(m.type==='hall')banquetMotion(b,m,t,used,cam);
 b.frame(0,0,0)
}

