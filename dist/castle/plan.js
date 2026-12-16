import {clamp,PI} from './mesh.js?v=e99055d1f7e2';
import {mouth,floorDepth} from './willow.js?v=e99055d1f7e2';
export const H=7.2;
// These two passages end in a transition. The first endpoint is on
// the castle side (also the default when entering from a gallery).
// The Willow burrow has a continuous walkable floor at BOTH ends.
export const tunnels={passage:['third','honeydukes'],portrait:['requirement','hogshead']};
export const offsite={shack:'Окраина Хогсмида',borgin:'Лондон · Лютный переулок'};
export function tunnelTarget(id,origin){
 const ends=tunnels[id];if(!ends)return;
 return ends[origin===ends[1]?0:1]
}
// Visitors arriving from the village appear just inside the arch, facing
// the walkable castle exit. Turning around brings them back to the village.
export function reverseArrival(plan,id,origin){
 const ends=tunnels[id];
 if(!ends||origin!==ends[1])return;
 const m=plan.zone(id);
 return {...plan.pos(m,0,5.18),yaw:m.yaw+PI,pitch:.01}
}
export function throughArch(p){
 const dx=p.x-p.m.x,dz=p.z-p.m.z,a=p.m.yaw;
 return !!tunnels[p.m.id] && dx*Math.sin(a)+dz*Math.cos(a)>6.12 && Math.abs(dx*Math.cos(a)-dz*Math.sin(a))<1.31
}
export const labelFloor=n=>n===-1?'Нижние подземелья':n===0?'Подземелья':n===9?'Башни':n+' этаж';
export const wild=[
 ['maze','pitch','courtyard','grounds','willow','paddock','forest','centaurs'],
 ['green1','greenhouse','dock','lake','tomb','clearing','lair','anglia'],
 ['cave','gates','station','merpeople','hill','woods','deep','unicorn'],
 [null,null,'road','village','lane','lane2','lane3']
];
// Each boundary shared by two zones carries one traversable doorway in world coordinates.
export function layout(R,getAspect=()=>1){
 const cells={},all=[],doors=[];
 function add(id,x,z,w,d,f,type='room',yaw=0,name,isolated=false){
  let m={id,x,z,w,d,f,y:(f-1)*H,type,yaw,name:name||R[id]?.name||id,blocks:[],doors:[],
   left:x-w/2,right:x+w/2,lo:z-d/2,hi:z+d/2};
  cells[id]=m;if(!isolated)all.push(m);return m
 }
 function join(i,j,w=3,along){
  const a=cells[i],b=cells[j],axis=Math.abs(a.lo-b.hi)<.01||Math.abs(a.hi-b.lo)<.01?'z':'x';
  const p=axis==='z'?{x:along??(Math.max(a.left,b.left)+Math.min(a.right,b.right))/2,z:a.z<b.z?a.hi:a.lo}:{z:along??(Math.max(a.lo,b.lo)+Math.min(a.hi,b.hi))/2,x:a.x<b.x?a.right:a.left};
  if(axis==='x'&&Math.min(Math.abs(a.left-b.right),Math.abs(a.right-b.left))>.001)throw Error('Separated rooms '+i+' / '+j);
  for(const room of [a,b]){
    const space=axis==='x'?Math.min(p.z-room.lo,room.hi-p.z):Math.min(p.x-room.left,room.right-p.x);
    if(space<w/2-.001)throw Error('Door wider than wall '+i+' / '+j);
  }
  const e={a,b,w,axis,...p,other:m=>m===a?b:a};doors.push(e);a.doors.push(e);b.doors.push(e)
 }
 // Coordinates are in metres. The walk, the map, the route survey and
 // scheduled residents use the same thresholds. Rooms are attached by
 // their entry wall, so resizing never leaves a gap at a doorway.
 const N=0,S=PI,E=PI/2,W=-PI/2;
 function branch(id,parent,yaw,along,width=14,depth=14,door=3.2,kind='room',name){
   const m=cells[parent],across=yaw===E||yaw===W;
   const x=across?(yaw===E?m.right+depth/2:m.left-depth/2):along;
   const z=across?along:(yaw===N?m.hi+depth/2:m.lo-depth/2);
   const r=add(id,x,z,across?depth:width,across?width:depth,m.f,kind,yaw,name);
   join(parent,id,door,along);
   return r
 }
 const gallery=(id,f,z,l,r,name)=>add(id,(l+r)/2,z,r-l,6,f,'gallery',0,name);
 function flight(id,lower,upper,x,width=4.2,name){
   const a=cells[lower],b=cells[upper],go=b.z>a.z;
   const z=go?a.hi:a.lo;
   if(b.f!==a.f+1||Math.abs((go?b.lo:b.hi)-z)!==14)throw Error('Bad landing '+id);
   const m=add(id,x,z+(go?7:-7),width,14,a.f,'ramp',go?N:S,(name||'Лестница')+' · '+labelFloor(a.f)+' / '+labelFloor(b.f));
   m.up=go;m.stairName=name;
   join(lower,id,width-.38,x);join(id,upper,width-.38,x);return m
 }
 const south=f=>(f%2?'level':'court')+f,north=f=>(f%2?'court':'level')+f;
 const names=['','Мраморная галерея','Парадная площадка','Галерея доспехов','Книжная галерея','Галерея Бориса','Западная галерея','Галерея башен','Галерея портретов'];
 for(let f=1;f<=8;f++){
   const end=f<=4?72:f===5?65:64;
   const main='level'+f;
   gallery(main,f,f%2?27:47,-end,end,names[f]);
   if(f>5)continue;
   gallery('court'+f,f,f%2?47:27,-end,end,(f%2?'Северное':'Южное')+' крыло · '+labelFloor(f));
   // Two independent returns around the central light well on each floor.
   for(const [side,x] of [['Запад',3-end],['Восток',end-3]]){
     const id=(x<0?'westLink':'eastLink')+f;
     branch(id,south(f),N,x,6,14,4.42,'passage',side+' · переход над двором');
     join(id,north(f),4.42,x)
   }
 }
 // The first landing is visible from the doors. The stairs above do
 // not run directly through one another on consecutive storeys.
 for(const [i,x] of [0,-8,12,-14,6,-7,4].entries()){
   const f=i+1;
   flight('rise'+f,'level'+f,'level'+(f+1),x,f===1?6.55:f<=4?4.6:4.1,f===1?'Мраморная лестница':'Парадная лестница')
 }
 for(let f=1;f<=7;f++){
   flight('west'+f,'level'+f,'level'+(f+1),f%2?-56:-49,3.55,'Западная лестница');
   if(f<=4)flight('east'+f,'level'+f,'level'+(f+1),f%2?54:47,3.9,'Восточная лестница')
 }

 // I.7, V.27. The Hall opens on the right. The smaller waiting room
 // branches from the corridor opposite, near classroom eleven.
 add('entrance',0,12,24,24,1,'foyer').ageLine=3;join('entrance','level1',8,0);
 branch('hall','entrance',E,12,24,48,5,'hall');
 branch('champions','hall',E,12,14,14,3.2);
 gallery('westVest',1,12,-26,-12,'Коридор напротив Большого зала');
 join('entrance','westVest',3.65,12);
 branch('antechamber','westVest',S,-19,10,9,2.65);
 branch('firenze','westVest',W,12,18,20);
 branch('staff','level1',S,-58,17,17);
 branch('filch','court1',N,-47,12,12,2.7);

 // IV.17, IV.21 and V.38. Descend either side of the main staircase.
 // The two landings lead into physically distinct wings.
 gallery('level0',0,47,-72,-1,'Каменная галерея подземелий');
 gallery('eastCellar',0,47,1,47,'Площадка у кухонь');
 flight('rise0','level0','level1',-8.55,3.82,'Спуск в подземелья');
 flight('east0','eastCellar','level1',8.55,3.82,'Кухонная лестница');
 branch('pantryWalk','eastCellar',S,3.2,6,20,4,'passage','Коридор с натюрмортами');
 add('pear',5,12,14,24,0,'room',S);join('pantryWalk','pear',3.5,3.2);
 branch('kitchen','pear',E,12,24,48,3.2);
 branch('hufflepuff','pear',W,12,16,16,3.1);
 branch('dungeon','level0',N,-42,14,18);
 branch('slydoor','dungeon',N,-42);
 branch('slytherin','slydoor',N,-42,14,24);
 branch('potions','level0',N,-20,18,24);
 branch('snape','level0',S,-20,14,14,2.94);
 branch('ghosts','level0',N,-61,18,24);

 // The main second-floor landing has teaching rooms on its outer side.
 branch('infirmary','level2',N,-55,16,30,3.86);
 branch('history','level2',N,-35,16,18);
 branch('mcgonagall','level2',N,13,12,12,2.7);
 branch('defence','level2',N,-16,18,20);
 branch('lockhart','level2',N,28,14,14);
 branch('lupin','court2',S,-37,14,14);
 branch('slughorn','court2',S,-57,18,19);
 // III.5, IV.28, V.13. Headmaster's staircase occupies its own shaft.
 branch('gargoyle','court3',N,-63);
 add('office',-63,86,16,16,4,'room',N);
 flight('headStair','gargoyle','office',-63,3.58,'Лестница директора');
 branch('trophy','court3',N,-46,18,18,3.62);
 branch('armour','trophy',N,-46,14,22);
 branch('passageway','armour',E,79);
 branch('charms','passageway',E,79,18,20);
 branch('charmsWalk','court3',N,-15,6,20,3.82,'passage','Коридор к классу заклинаний');
 join('charmsWalk','charms',3.35,-15);
 branch('trapdoor','court3',N,0);
 branch('bathroom','court3',N,60);
 // I.12. Reach the Restricted Section only through the library.
 branch('library','level4',N,-28,16,24,3.77);
 branch('restricted','library',N,-28,16,16,3.08);
 branch('third','level4',N,-4);
 branch('passage','third',N,-4,14,14,2.91);
 branch('transfiguration','level4',N,16,16,20);
 branch('umbridge','court4',S,32);
 branch('erised','court4',S,-30);
 // IV.25. Concealed stair bypasses the public third-floor galleries.
 branch('shortcut','level4',N,41);
 gallery('secretLanding',3,81,34,52,'За гобеленом · поворот лестницы');
 branch('shortFoot','level2',N,43.5,6,14,3.3,'passage','Нижний гобелен');
 flight('tapestryTop','secretLanding','shortcut',38,3.45,'Тайная лестница');
 flight('tapestryFoot','shortFoot','secretLanding',43.5,3.45,'Тайная лестница');

 branch('prefects','level5',S,32,18,20);
 branch('mirror','level5',S,-14);
 branch('owlery','level7',S,-57,14,14);
 branch('eagle','level6',N,-42);
 add('ravenclaw',-42,88,20,20,7);flight('westSpire','eagle','ravenclaw',-42,3.6,'Лестница Когтеврана');
 // Two distinct stairways lead out of the common room.
 branch('fatlady','level8',N,-44);
 branch('gryffindor','fatlady',N,-44,20,20,3.2);
 add('dorm',-52,105,14,14,9);
 add('girls',-36,105,14,14,9);
 flight('westDorm','gryffindor','dorm',-49,3.55,'Лестница к спальне');
 flight('westGirls','gryffindor','girls',-39,3.55,'Лестница к спальням девочек');
 branch('seventh','level8',N,12);
 gallery('inner',8,67,-19,46,'За потайной дверью');
 join('seventh','inner',3.2,12);
 branch('portrait','inner',N,-10);
 branch('requirement','inner',N,9,20,20);
 branch('hidden','inner',N,31,18,20);
 branch('cabinet','hidden',N,31);
 // Each remote interior uses the local frame of its entrance, so the
 // threshold has no teleport distance and movement remains continuous.
 // Remote interiors have their own map sheets, not a castle address.
 branch('borgin','cabinet',N,31,14,14,2.2).remote=offsite.borgin;
 // Independent towers. Do not walk sideways across the empty roof.
 gallery('level9',9,27,42,62,'Площадка Астрономической башни');
 gallery('northTower',9,27,-33,-13,'Верхняя площадка Северной башни');
 flight('east8','level8','level9',52,3.92,'Астрономическая лестница');
 flight('north8','level8','northTower',-23,3.52,'Лестница Северной башни');
 branch('astronomy','level9',S,52);
 branch('divination','northTower',S,-23);

 // The two deep routes have no connecting corridor or universal cellar
 // entrance. Alternate flights in each shaft leave a full floor overhead.
 function descent(prefix,x,top,end,title){
   const a=prefix+'Turn2',b=prefix+'Turn1',c=prefix+'Turn0';
   gallery(a,2,81,x-4,x+10,title+' · первый поворот');
   gallery(b,1,61,x+2,x+16,title+' · второй поворот');
   gallery(c,0,81,x+8,x+22,title+' · третий поворот');
   add(end,x+18,57,14,14,-1,'room',prefix==='drain'?S:W);
   for(let [j,lo,hi] of [[0,a,top],[1,b,a],[2,c,b],[3,end,c]]){
     const r=flight(prefix+j,lo,hi,x+j*6,3.5,title);
     r.underground=true
   }
 }
 descent('vault',0,'trapdoor','snares','Спуск под люком');
 descent('drain',60,'bathroom','pipe','В глубину под озером');
 for(const [prev,id,w,d] of [['snares','keys',16,16],['keys','chess',20,20],['chess','troll',14,14],['troll','riddle',14,14],['riddle','stone',16,18]]){
   branch(id,prev,W,57,w,d)
 }
 branch('chamber','pipe',S,78,18,30,3.75);

 wild.forEach((row,j)=>row.forEach((id,i)=>{
    if(!id)return;
    const captions={hill:'Восточный склон',woods:'Тропа у леса',deep:'Сосновая роща',road:'Дорога в Хогсмид'};
    add(id,(i-3)*32,-16-32*j,32,32,1,'out',0,id.startsWith('lane')?'Улица Хогсмида':captions[id]);
    if(i&&row[i-1]&&id!=='merpeople'&&row[i-1]!=='merpeople')join(row[i-1],id,32);
    if(j&&wild[j-1][i]!=='merpeople')join(wild[j-1][i],id,id==='merpeople'?3.8:32);
 }));
 // A portkey is outside the school's footprint, route graph and map.
 // Keep a named zone for collision queries, saved poses and render captures.
 const crypt=add('graveyard',-512,-512,32,32,1,'out',0,'Кладбище в Литтл-Хэнглтоне',true);
 crypt.remote='Вдали от Хогвартса';
 join('grounds','entrance',5,0);
 for(const [j,id] of ['honeydukes','broomsticks','hogshead','joke','tea','post'].entries()){
   const x=-8+j*16;
   add(id,x,-135,14,14,1,'house',PI);join(wild[3][3+(j>>1)],id,3.2,x)
 }
 add('hut',96,7,14,14,1,'house',0);join('forest','hut',3.2,96);
 // III.21. Ten feet from the back threshold to the forest edge.
 const wood=add('woodedge',96,30,32,32,1,'out',0,'Опушка за хижиной');
 wood.treeLine=wood.lo+10*.3048;
 join('hut','woodedge',3.2,96);
 // This is a hole inside the meadow. The space under the roots
 // descends below the surface, independently of the land above it.
 const tree=cells.willow, passage=add('tunnel',mouth.x,mouth.z-7,2.04,14,1,'burrow',PI);
 const hatch={a:tree,b:passage,x:mouth.x,z:mouth.z,w:mouth.width,axis:'z',subsurface:true,other:m=>m===tree?passage:tree};
 tree.doors.push(hatch);passage.doors.push(hatch);doors.push(hatch);
 const shack=branch('shack','tunnel',S,mouth.x,14,14,1.65);
 shack.remote=offsite.shack;
 shack.y=floorDepth(passage.d);
 for(const m of [shack,cells.borgin])m.doors[0].portal=true;

 for(const m of all)if(/^(drain|vault)Turn/.test(m.id))m.underground=true;
 // Dynamic leaves hang on the same physical doorway as the map symbols.
 for(const [id,to,finish] of [
    ['fatlady','gryffindor','portrait'],['pear','kitchen','fruit'],['slydoor','slytherin','stone'],
    ['third','passage','witch'],['eagle','westSpire','knocker'],['gargoyle','headStair','griffin'],
    ['trapdoor','vault0','oak'],['bathroom','drain0','pipe'],['pipe','chamber','serpent'],
    ['armour','passageway','arras'],['shortcut','tapestryTop','arras'],['shortFoot','tapestryFoot','arras']
 ]){
   const m=cells[id],d=m.doors.find(d=>d.other(m).id===to);
   d.finish=finish;d.owner=m;
   m.gates=[d]
 }
 const alias={goblet:'entrance',duel:'hall',stairs:'rise1'};
 const zone=id=>cells[alias[id]||id];
 const yAt=(m,z)=>m.type==='burrow'?floorDepth(m.hi-z):m.y+(m.type==='ramp'?H*clamp((m.up?z-m.lo:m.hi-z)/m.d):0);
 const pos=(m,x=0,z=0)=>{const u=m.x+x*Math.cos(m.yaw)+z*Math.sin(m.yaw),v=m.z+z*Math.cos(m.yaw)-x*Math.sin(m.yaw);return {x:u,y:yAt(m,v),z:v,yaw:m.yaw}};
 const arrival={
 "riddle":[0,-3.3,0,-.02],
 "pear":[0,-8.45,-.576,.07],
 "courtyard": [1.5,4.3,1.09,0.127],
 "dock": [4.15,-0.48,1.24,0.021],
 "tomb": [8.2,1.55,-0.83,-0.07],
 // Stand on the public side, looking between the two central fence posts.
 "paddock": [7.28,1.87,.244,-.04],
 "clearing": [0.69,0.82,0.69,-0.11],
 "lair": [-4.3,1.8,-.538,.032],
 "green1": [-5.7,-5.25,-0.28,0.106],
 "greenhouse": [2.53,-5.41,0.292,0.165],
 "merpeople": [-1.1,-2.53,-0.42,0.186],
 "pitch": [-1.95,-9.5,0.49,0.416],
 "village": [0,-1.73,2.8,0.189],
 "station": [-6.72,-.33,1.56,.103],
 "cave": [-0.35,-0.78,-0.44,-0.073],
 "third": [0,-5.2,-0.59,0.003],
 "seventh": [0,-5.2,0.38,0.055],
 "girls": [0,-5.2,.018,.02],
 "eagle": [0,-4.24,0,.05],
 "cabinet": [0,-5.2,0,.035],
 "trapdoor": [-.84,-3.613,.135,-.135],
 "troll": [5.47,-4.56,-.37,-.238],
 "keys": [0,-5.2,0,0.244]
};
 function spawn(id,aspect=getAspect()){
  const m=zone(id);
  // Frame both creatures, or the full car, at the default vertical field of view.
  // Step back on the clear part of the path in portrait, without altering zoom.
  if(id==='centaurs'||id==='unicorn'){
   const z=Math.max(-12,Math.min(-3.5,4.3-6.2/aspect));
   return {...pos(m,0,z),pitch:-.03}
  }
  if(id==='anglia'){
   const yaw=.48,r=Math.min(11,Math.max(5.7,3.78/aspect));
   return {...pos(m,3.69-r*Math.sin(yaw),4.8-r*Math.cos(yaw)),yaw:m.yaw+yaw,pitch:-.83/r}
  }
  if(id==='grounds')return {...pos(m,0,-8.85),pitch:.452};
  if(id==='maze')return {...pos(m,15.20,0),yaw:-PI/2,pitch:-.039};
  if(id==='graveyard')return aspect<.75?{...pos(m,-1,-7.24),pitch:-.029,yaw:.117}:{...pos(m,0,-6.6),pitch:-.029};
  if(id==='willow')return {...pos(m,5.4,13.5),yaw:PI,pitch:.282};
  if(id==='tunnel')return {...pos(m,0,-1.4),pitch:-.068};
  if(arrival[id]){
    const [x,z,a,pitch]=arrival[id];return {...pos(m,x,z),yaw:m.yaw+a,pitch}
  }
  const depth=Math.abs(Math.sin(m.yaw))>.5?m.w:m.d;
  if(id==='stairs')return {...pos(m,0,-5.85),pitch:.39};
  if(id==='kitchen')return {...pos(m,0,-20.9),pitch:.116};
  if(id==='hall')return {...pos(m,0,-18.9),pitch:.192};
  if(id==='entrance')return {...pos(m,0,-9.85),pitch:.224};
  if(id==='library'||id==='chamber'||id==='infirmary')return {...pos(m,0,2.3-depth/2),pitch:.103};
  // The stool is inside the gold ring. Look past the scheduled foyer
  // positions from outside the ring, with a clear approach to the cup.
  if(id==='goblet')return {...pos(m,1.25,-3.16),yaw:m.yaw-.377,pitch:-.08};
  if(id==='duel')return {...pos(m,0,-16.1),yaw:m.yaw+PI+.319};
  return pos(m,0,m.type==='room'||m.type==='house'?1.8-depth/2:m.type==='out'?-6:0);
 }
 // Keep people and path sampling clear of the central stool.
 const anchor=m=>m.type==='foyer'?pos(m,-1.45,-1.42):pos(m);
 const memo=new Map();
 function itinerary(start,end){
  const a=zone(start),b=zone(end);if(!a||!b)return null;
  const key=a.id+':'+b.id;if(memo.has(key))return memo.get(key);
  let q=[[a,[]]],seen=new Set([a]);
  for(const [m,list] of q){
    if(m===b){memo.set(key,list);return list}
    for(const d of m.doors){const n=d.other(m);if(!seen.has(n)){seen.add(n);q.push([n,[...list,d]])}}
  }
  return null;
 }
 function path(i,j){
   let cell=zone(i),q=[anchor(cell)];
   for(const door of itinerary(i,j)){
     const next=door.other(cell),{x,z}=door;
     if(cell.type==='gallery'){
       let prev=q.at(-1);q.push({x:prev.x,z:cell.z,y:cell.y},{x,z:cell.z,y:cell.y})
     }
     q.push({x,y:yAt(cell,z),z});cell=next;
     if(cell.type!=='gallery')q.push(anchor(cell));
   }
   if(q.length>1&&cell.type==='gallery')q.push(pos(cell));
   return q.filter((p,n)=>!n||Math.abs(p.x-q[n-1].x)+Math.abs(p.z-q[n-1].z)>.001);
 }
 const obstructed=(m,x,z,rad)=>m.blocks.some(([a,b,w,d])=>Math.abs(x-a)<w+rad&&Math.abs(z-b)<d+rad);
 function allowed(m,x,z,rad=.24){
   if(m===tree&&z<hatch.z-1e-7&&z>hatch.z-.205&&Math.abs(x-hatch.x)<hatch.w*.5-rad)return passage;
   if(obstructed(m,x,z,rad))return false;
   let axis=x<m.left+rad||x>m.right-rad?'x':z<m.lo+rad||z>m.hi-rad?'z':'';
   if(!axis)return m;
   for(const door of m.doors)if(door.axis===axis&&Math.abs((axis==='z'?z-door.z:x-door.x))<=rad+.28&&Math.abs(axis==='z'?x-door.x:z-door.z)<door.w/2-rad){
      // The maze hedge and lake shore extend all the way to tile edges.
      // Check the destination before changing cells. Keep lateral movement
      // on the near side possible even when a hedge blocks the crossing.
      if(x>m.right||x<m.left||z>m.hi||z<m.lo){
        const n=door.other(m);
        return obstructed(n,x,z,rad)?false:n
      }
      return m
   }
   return false
 }
 function move(p,dx,dz){
   let n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.1));
   for(let j=0;j<n;j++){
    let a=allowed(p.m,p.x+dx/n,p.z);
    if(a){p.m=a;p.x+=dx/n}
    let b=allowed(p.m,p.x,p.z+dz/n);
    if(b){p.m=b;p.z+=dz/n}
   }p.y=yAt(p.m,p.z)
 }
 return {cells,all,doors,zone,pos,anchor,spawn,path,itinerary,allowed,yAt,move}
}

