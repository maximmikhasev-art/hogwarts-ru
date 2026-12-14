import {bedsByRoom} from './dormitory.js?v=32f04f4ded12';
import {measure,prepare} from './measured.js?v=32f04f4ded12';
import {Mesh} from './mesh.js?v=32f04f4ded12';
import {buildZone} from './structure.js?v=32f04f4ded12';
import {rows as tableRows,halves,spacing,chairZ,staffX} from './banquet.js?v=32f04f4ded12';
// Residents share silhouettes but have individual proportions, hair, colours and accessories.
// Distances in metres; the school's day is an imagined composite of years in the novels.
const PI=Math.PI, TAU=PI*2, sin=Math.sin, cos=Math.cos, clamp=(x,a=0,b=1)=>Math.max(a,Math.min(x,b));
const palette={
  red:[0x9b2332,0xf3b952],green:[0x266450,0xc1d8cd],blue:[0x29518d,0xcd8950],yellow:[0xe7ac34,0x302930]
};
// height, build, hair, hairstyle, skin, optional outer robe colour
const cream=0xf4c7a5,warm=0xde9b70,olive=0xb77855,pale=0xf9d9bd,brown=0x774b38,
      dark=0x251a22,oak=0x5f3525,walnut=0x845136,copper=0xb6471b,blond=0xe8bb76,silver=0xcac6b9;
const uniform={
  red:'harry ron hermione neville ginny fred george percy seamus dean parvati lavender colin wood lee angelina',
  green:'draco pansy crabbe goyle',blue:'luna cho padma',yellow:'cedric hannah ernie justin susan'
};
const look={
  harry:[1.62,.94,0x16131d,'wild',cream],ron:[1.79,.94,copper,'swept',pale],hermione:[1.62,1,oak,'curls',cream],
  neville:[1.63,1.11,walnut,'short',warm],ginny:[1.54,.92,0xb63516,'long',cream],
  fred:[1.75,1.09,copper,'wild',cream],george:[1.75,1.09,copper,'wild',cream],percy:[1.83,.92,copper,'part',pale],
  seamus:[1.6,.97,0xb78e5a,'short',cream],dean:[1.82,.96,0x1d171a,'crop',brown],
  parvati:[1.65,.94,dark,'long',olive],lavender:[1.64,.98,walnut,'curls',warm],colin:[1.42,.98,0xb18b62,'swept',cream],
  wood:[1.78,1.15,oak,'short',warm],lee:[1.72,.98,dark,'locks',brown],angelina:[1.78,.98,dark,'locks',brown],
  draco:[1.72,.92,0xf5e2af,'part',pale],pansy:[1.6,1.02,dark,'bob',cream],crabbe:[1.81,1.25,oak,'crop',warm],goyle:[1.82,1.19,dark,'short',cream],
  luna:[1.6,.94,0xefe0ac,'long',pale],cho:[1.68,.95,0x1a151e,'long',cream],padma:[1.65,.94,dark,'long',olive],
  cedric:[1.83,1.04,oak,'swept',warm],hannah:[1.63,1,blond,'braids',pale],ernie:[1.69,1.15,walnut,'part',cream],
  justin:[1.72,1,oak,'wild',warm],susan:[1.63,1,0x95512b,'braids',cream],
  dumbledore:[1.92,.96,0xe7e9ed,'long',cream,0x553c89],mcgonagall:[1.79,.92,0x2d2630,'bun',cream,0x155643],
  snape:[1.83,.95,0x13111a,'bob',0xe8bf90,0x1c1928],flitwick:[1.04,1.21,silver,'short',cream,0x364460],
  sprout:[1.54,1.29,0x988677,'curls',warm,0x86703c],trelawney:[1.78,.91,oak,'curls',warm,0x7a2843],
  lupin:[1.79,.96,0x977764,'swept',pale,0x665645],hooch:[1.69,1.02,silver,'wild',warm,0x3c4147],
  hagrid:[2.62,1.52,0x302021,'curls',warm,0x64402a],filch:[1.75,.98,0x968d79,'thin',0xc79065,0x594537],
  pomfrey:[1.64,1.12,0x91857a,'bun',cream,0x803a3a],pince:[1.71,.94,dark,'bun',cream,0x493345],
  dobby:[.91,1.22,0x826045,'elf',0xe4a97c,0xdac6a4],winky:[.86,1.21,0x71432c,'elf',0xd1976d,0x426198],
  nick:[1.81,1,0xa8c6ce,'curls',0xdef3fc,0x5a91aa],grey:[1.79,.91,0x759ab6,'long',0xdeeffb,0x8baabe],
  baron:[1.89,1,0x6992a4,'bob',0xd0e9f4,0x47738b],friar:[1.61,1.38,0x658a9f,'thin',0xe5f5ff,0x799cb3],
  myrtle:[1.53,1,0x597889,'braids',0xcadfec,0x597488],binns:[1.67,.95,0x94b0c6,'thin',0xc2e7f7,0x687c93],
  peeves:[1.28,1.2,0x211329,'wild',0xe68865,0x8c297a]
};
const spectres=new Set(['nick','grey','baron','myrtle','binns','friar']);
look.sinistra=[1.73,.96,0x2a2325,'bun',olive,0x2d3a73];
const roll=Object.keys(look),houses={},school={red:'gryffindor',green:'slytherin',blue:'ravenclaw',yellow:'hufflepuff'};
for(const [house,ids] of Object.entries(uniform))for(const id of ids.split(' '))houses[id]=house;
const scholar={
  charms:['flitwick','Заклинания','Показывает движение палочки','Отрабатывает левитацию пера'],
  potions:['snape','Зельеварение','Проверяет котлы и цвет отвара','Отмеряет ингредиенты для зелья'],
  transfiguration:['mcgonagall','Трансфигурация','Разбирает превращение спички в иглу','Превращает спичку в иглу'],
  defence:['lupin','Защита от Тёмных сил','Показывает защитные чары','Разучивает защитные чары'],
  greenhouse:['sprout','Травология','Объясняет, как пересаживать растения','Рассматривает побеги волшебных растений'],
  history:['binns','История магии','Читает лекцию о восстаниях гоблинов','Записывает даты восстаний гоблинов'],
  paddock:['hagrid','Уход за магическими существами','Объясняет, как подойти к гиппогрифу','Учится приветствовать гиппогрифа'],
  divination:['trelawney','Прорицания','Ищет знаки судьбы в чаинках','Изучает узор на дне чашки'],
  pitch:['hooch','Полёты на метле','Следит за тренировкой на поле','Тренируется перед матчем'],
  requirement:['harry','Отряд Дамблдора','Помогает освоить разоружающие чары','Тренируется в паре'],
  astronomy:['sinistra','Астрономия','Показывает положение планет','Сверяет наблюдения с картой неба']
};
const cohorts=[
 ['harry ron hermione neville','charms potions defence transfiguration','lake library courtyard owlery'],
 ['seamus dean parvati lavender','defence transfiguration divination charms','courtyard lake library grounds'],
 ['draco pansy crabbe goyle','potions defence charms history','dungeon courtyard library trophy'],
 ['fred george lee percy angelina wood','transfiguration history potions defence','third pitch trophy stairs'],
 ['cedric hannah ernie justin susan','greenhouse charms transfiguration paddock','trophy owlery greenhouse courtyard'],
 ['ginny colin luna','history greenhouse paddock potions','owlery entrance lake library'],
 ['cho padma','paddock divination greenhouse history','library pitch owlery stairs']
];
const sessions=[9,10.5,13.5,15];
const lesson=(id,start,end=start+1)=>({id,start,end,teacher:scholar[id][0],title:scholar[id][1]});
export const timetable=sessions.flatMap((start,i)=>[...new Set(cohorts.map(c=>c[1].split(' ')[i]))].map(r=>lesson(r,start)));
timetable.push(lesson('requirement',17),lesson('pitch',17),lesson('astronomy',22));
const classesAt=(id,h)=>timetable.find(q=>q.id===id && h>=q.start && h<q.end);
export const schedules={};

function add(id,h,room,action){
 const agenda=schedules[id]??=[];
 const prev=agenda.findIndex(e=>e[0]===h);
 if(prev!==-1)agenda.splice(prev,1);
 agenda.push([h,room,action]);
}
const meals=[[7.5,'Завтракает'],[12,'Обедает'],[18.5,'Ужинает']];
const study=(id,h,room)=>add(id,h,room,scholar[room][0]===id?scholar[room][2]:scholar[room][3]);
const dine=(id)=>meals.forEach(([h,a])=>add(id,h,'hall',a));
const rest={
  library:'Листает учебник',owlery:'Проверяет совиную почту',courtyard:'Гуляет по двору',lake:'Отдыхает у воды',grounds:'Гуляет у замка',
  third:'Изучает коридор четвёртого этажа',pitch:'Проверяет состояние поля',greenhouse:'Осматривает рассаду',entrance:'Ждёт друзей',
  dungeon:'Идёт по подземельям',stairs:'Наблюдает за лестницами',trophy:'Рассматривает кубки',staff:'Проверяет работы'
};
const practiceGroup='harry ron hermione neville ginny luna hannah ernie'.split(' ');
const team='cho wood angelina fred george cedric draco'.split(' ');
const skywatch='harry ron hermione dean seamus neville'.split(' ');
// Dormitories represent a single year. Everyone else retires beyond the
// modelled rooms, with their last public room retained for route planning.
const sleepingPlaces=new Map();
for(const [room,beds] of Object.entries(bedsByRoom)){
 for(const bed of beds)if(bed.owner)sleepingPlaces.set(bed.owner,{...bed,room});
}
// Hagrid's bed in furnish.js uses the same local axes as the dormitory beds.
sleepingPlaces.set('hagrid',{room:'hut',x:4.06,z:4.264,yaw:.082});
for(const [list,rooms,free] of cohorts){
 const classmates=list.split(' '),leisure=free.split(' '),courses=rooms.split(' ');
 classmates.forEach((id,j)=>{
  const home=school[houses[id]],bed=sleepingPlaces.get(id)?.room??home;
  const walk=(h,move)=>{const r=leisure[(j+move)%leisure.length];add(id,h,r,rest[r])};
  const astronomy=skywatch.includes(id);
  // After the late lesson, leave off the walk before breakfast.
  add(id,0,bed,'Спит');add(id,(astronomy?6.75:6.25)+j%3/12,home,'Собирает учебники');
  if(!astronomy)walk(7,0);
  dine(id);
  sessions.forEach((h,i)=>study(id,h,courses[i]));
  walk(16.5,1);
  if(practiceGroup.includes(id))study(id,17,'requirement');
  else if(team.includes(id))study(id,17,'pitch');
  else walk(17.25,2);
  if(id==='neville')add(id,16.5,'greenhouse','Ухаживает за растениями');
  if(id==='hermione')add(id,16.5,'library','Сверяет записи с «Историей Хогвартса»');
  if(id==='ron')add(id,20,'gryffindor','Планирует ход в волшебных шахматах');
  else walk(20,3);
  add(id,21,home,'Готовится к завтрашним занятиям');
  if(astronomy){study(id,22,'astronomy');add(id,23.5,bed,'Спит')}
  else add(id,22.25+j%4/12,bed,'Спит');
 });
}
function shift(id,rows){for(const row of rows)add(id,...row)}
const faculty={
  flitwick:'staff charms',snape:'snape potions',mcgonagall:'mcgonagall transfiguration',sprout:'staff greenhouse',
  lupin:'lupin defence',trelawney:'divination divination',hagrid:'hut paddock',hooch:'staff pitch',sinistra:'staff astronomy'
};
for(const [id,key] of Object.entries(faculty)){
 const [home,room]=key.split(' ');
 add(id,0,home,'Спит');add(id,6.5,home,'Готовится к дневным занятиям');
 if(id!=='trelawney')dine(id);
 for(const h of sessions){
  if(classesAt(room,h))study(id,h,room);
  else add(id,h,id==='hagrid'?'hut':home,id==='hagrid'?'Заботится о Клыке':'Готовит материалы к уроку');
 }
 add(id,16.5,room,'Принимает учеников после уроков');
 if(id==='hooch')study(id,17,room);
 if(id==='hagrid')shift(id,[[6.5,'forest','Проверяет тропы'],[16.5,'hut','Заваривает чай'],[20,'forest','Обходит опушку']]);
 else if(id==='trelawney')add(id,20,room,'Всматривается в хрустальный шар');
 else add(id,20,home,'Просматривает тетради');
 if(id==='snape')add(id,21.5,'dungeon','Патрулирует подземелья');
 if(id==='sinistra'){study(id,22,'astronomy');add(id,23.5,home,'Спит')}
 else add(id,23,home,'Спит');
}
dine('dumbledore');
shift('dumbledore',[[0,'office','Спит'],[6.5,'office','Читает утреннюю почту'],[9,'office','Принимает посетителей'],[10.5,'staff','Совещается с коллегами'],[13.5,'office','Работает с воспоминаниями'],[16.5,'lake','Размышляет у воды'],[20,'office','Беседует с портретами'],[22,'office','Присматривает за Фоуксом'],[23.5,'office','Спит']]);
shift('pince',[[0,'library','Спит'],[7,'library','Разбирает книги'],[12,'hall','Обедает'],[13,'library','Следит за читателями'],[18.5,'hall','Ужинает'],[19.5,'library','Проверяет возвращённые книги'],[21.75,'library','Спит']]);
shift('pomfrey',[[0,'infirmary','Ночное дежурство'],[1.5,'infirmary','Спит'],[8,'infirmary','Делает утренний обход'],[12,'hall','Обедает'],[13,'infirmary','Осматривает пациентов'],[17,'greenhouse','Собирает лекарственные растения'],[18.5,'hall','Ужинает'],[19.5,'infirmary','Готовит лекарства на ночь']]);
shift('filch',[[0,'stairs','Ищет нарушителей'],[2,'third','Осматривает статуи'],[2.75,'filch','Спит'],[8.5,'entrance','Встречает учеников'],[9,'trophy','Осматривает кубки'],[11,'filch','Проверяет конфискованные вещи'],[13,'entrance','Ищет грязные следы'],[15,'third','Высматривает Пивза'],[17,'courtyard','Обходит двор'],[19,'stairs','Следит за порядком'],[21,'seventh','Ищет нарушителей'],[23,'entrance','Обходит двери замка']]);
for(const id of ['dobby','winky']){
 add(id,0,'kitchen','Спит');add(id,5,'kitchen','Печёт хлеб к завтраку');
 add(id,8.5,id==='dobby'?'seventh':'pear','Наводит порядок');
 add(id,10.5,'kitchen','Нарезает овощи для супа');
 add(id,13.5,id==='dobby'?'gryffindor':'pear',id==='dobby'?'Подбирает забытые носки':'Проверяет корзины с фруктами');
 add(id,15.5,'kitchen','Готовит ужин');add(id,19.5,id==='dobby'?'requirement':'kitchen',id==='dobby'?'Помогает убрать зал после занятий':'Собирает посуду');
 add(id,21,'kitchen','Наводит блеск на котлы');
 add(id,id==='dobby'?22.75:22,'kitchen','Спит');
}
const haunts={
 nick:'gryffindor stairs hall antechamber third hall trophy',grey:'ravenclaw eagle library stairs seventh ravenclaw ghosts',
 friar:'hufflepuff pear hall entrance greenhouse hufflepuff ghosts',baron:'dungeon slytherin ghosts astronomy stairs dungeon ghosts',
 myrtle:'bathroom bathroom bathroom prefects bathroom bathroom bathroom',peeves:'stairs third entrance trophy seventh stairs courtyard',
 binns:'history staff history ghosts history staff history'
};
for(const [id,s] of Object.entries(haunts)){
 const destinations=s.split(' ');
 [0,6,8,id==='binns'?12:11.5,13,18.5,21].forEach((h,i)=>add(id,h,destinations[i],id==='peeves'?'Придумывает новую проделку':id==='binns'?'Перебирает старые конспекты':id==='myrtle'?'Вздыхает у воды':'Парит над полом'));
}
for(const q of timetable)if(q.teacher==='binns')study('binns',q.start,q.id);
for(const rows of Object.values(schedules))rows.sort((a,b)=>a[0]-b[0]);
const smooth=q=>{q=clamp(q);return q*q*(3-2*q)};
const turn=(a,b,p)=>a+Math.atan2(sin(b-a),cos(b-a))*p;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
const speakingTime=(room,h)=>{
 if(room==='hall'&&meals.some(([m])=>h>=m && h<m+1))return 0;
 if(classesAt(room,h))return 1;
 if(h<6.5||h>=21)return 3;
 return 2;
};
function currentRow(rows,h){
 let i=rows.length-1;
 while(i>0&&rows[i][0]>h)i--;
 return i;
}
// Angular sectors prevent the group from stacking at a doorway between classes.
// Each room has fixed places for colleagues who meet there at overlapping times.
function allocate(){
 const events={},places={};
 for(const id of roll){
  const rows=schedules[id];
  rows.forEach(([h,r,act],i)=>{
   if(act==='Спит')return;
   const list=(events[r]??={});
   (list[id]??=[]).push([h,rows[i+1]?.[0]??24]);
  });
 }
 for(const [room,members] of Object.entries(events)){
  const selected=places[room]={},tutor=scholar[room]?.[0],offset=tutor?1:0;
  if(tutor)selected[tutor]=0;
  for(const id of Object.keys(members)){
   if(id===tutor)continue;
   const taken=new Set();
   for(const [other,slot] of Object.entries(selected)){
    if(members[other]?.some(([a,b])=>members[id].some(([c,d])=>c<b&&a<d)))taken.add(slot);
   }
   let k=offset;while(taken.has(k))k++;
   selected[id]=k;
  }
 }
 return places;
}
const places=allocate();
const highTable=roll.filter(id=>!houses[id]&&!spectres.has(id)&&schedules[id].some(([,room])=>room==='hall'));
function roomPose(c,x,z,yaw){
 const r=c.yaw||0;
 return {x:c.x+cos(r)*x+sin(r)*z,y:c.y,z:c.z+cos(r)*z-sin(r)*x,yaw:r+yaw};
}
function anchor(room,c,id,seed,bed){
 const k=places[room]?.[id]??0,sign=k%2===0?-1:1,n=k>>1;
 let x,z,a;
 if(bed){
  // Walk as far as the clear aisle at the foot of the trunk. The sleeping
  // marker can then be placed over the mattress without walking through it.
  x=bed.x-2.65*sin(bed.yaw);z=bed.z-2.65*cos(bed.yaw);a=bed.yaw;
 }else if(room==='hall'){
  const house=houses[id];
  if(house){
   const j=uniform[house].split(' ').indexOf(id);
   const row=tableRows[{red:1,blue:0,green:2,yellow:3}[house]],side=Math.sign(row);
   // Fill places along the inner bench and keep a cross aisle between halves.
   x=row-side*1.1;
   z=halves[j<8?0:1]+((j%8)*2-6.5)*spacing;
   a=side*PI*.5;
  }else if(highTable.includes(id)){
   const j=highTable.indexOf(id);
   x=staffX(j);z=chairZ;
   a=PI+.132*cos(seed);
  }else{
   x=sign*.68;z=-5.6+n*.42;a=-sign*PI*.5;
  }
 }else if(scholar[room]){
  if(k===0){x=.94;z=1.5;a=PI+.28}
  else {
   x=-sign*(.86+.09*cos(seed));z=-.18-Math.floor((k-1)/2)*1.08+.08*sin(seed);
   a=Math.atan2(-x,1.3-z);
  }
 }else{
  x=sign*(.84+.06*sin(seed)); z=.28-(n?Math.ceil(n/2)*(n%2===0?-1:1)*1.04:0);
  if(n>3)z=1.31-n*.82;
  if(room==='gryffindor')z=1.26-n*.92;
  if(room==='stairs'){x=sign*(1.12+n*.68);z=0}
  a=-sign*PI*.68+.32*sin(seed);
 }
 const p=roomPose(c,x,z,a);
 if(room==='hall'&&highTable.includes(id))p.y+=.148;
 return p;
}
function routeFor(event,next,road,index,plan){
 if(event.room===next.room)return null;
 const p=road(event.room,next.room);
 if(!p?.length)return null;
 const aisle=(e,c)=>{
  if(e.room!=='hall')return [];
  const u=c.yaw||0,dx=e.spot.x-c.x,dz=e.spot.z-c.z;
  const x=dx*cos(u)-dz*sin(u),z=dz*cos(u)+dx*sin(u);
  if(z>19){
    // Staff turn through the gap beside their own high-backed chair.
    // The narrow rear aisle leads back to the central opening.
    const v=x-.61*Math.sign(x);
    const step=(X,Z,h=0)=>({x:c.x+cos(u)*X+sin(u)*Z,y:c.y+h,z:c.z+cos(u)*Z-sin(u)*X});
    return [step(v,z,.148),step(v,22.86,.148),step(v,23.43),step(0,23.43)]
  }
  const lane=Math.sign(x)*(Math.abs(x)>4?5.44:1.56);
  return [{x:c.x+cos(u)*lane+sin(u)*z,y:c.y,z:c.z+cos(u)*z-sin(u)*lane},
          {x:c.x+cos(u)*lane,y:c.y,z:c.z-sin(u)*lane}];
 };
 const points=[event.spot,...aisle(event,p[0]),...p,...aisle(next,p[p.length-1]).reverse(),next.spot],lengths=[0];let total=0;
 for(let i=1;i<points.length;i++){total+=dist(points[i-1],points[i]);lengths.push(total)}
 if(total<.02)return null;
 const end=next.time||24, timeLimit=end-event.time;
 const classEnd=classesAt(event.room,event.time)?.end;
 const maxTime=Math.min(timeLimit*.68,classEnd?end-classEnd:1);
 const travel=clamp(total/145+.025,.062,Math.max(.04,maxTime));
 const margin=Math.max(0,maxTime-travel);
 const spacing=.5+.49*sin(index*11.172+end);
 const finish=end-Math.min(.12,margin)*spacing;
 const depart=finish-travel*(.76+.24*spacing);
 const side=(event.room==='hall'||next.room==='hall') ? .075 : .34+.08*sin(index*2.174);
 return {points,lengths,total,depart,finish,side,plan};
}
function interpolate(leg,s){
 const {points,lengths,total,side}=leg;
 let target=clamp(s)*total;
 let j=1;
 while(j<points.length-1&&lengths[j]<target)j++;
 const from=points[j-1],to=points[j],d=lengths[j]-lengths[j-1];
 const u=d>.00001?(target-lengths[j-1])/d:0,dx=to.x-from.x,dz=to.z-from.z;
 let dir=Math.atan2(dx,dz);
 const drift=side*smooth(Math.min(target,total-target)/1.7)*smooth(Math.min(u,1-u)*d/1.4);
 let x=from.x+dx*u,z=from.z+dz*u;
 const m=from.id&&leg.plan?.zone(from.id);
 // A little elbow room in broad galleries, no lateral sway through furniture.
 if(!m||leg.plan.allowed(m,x+cos(dir)*drift,z-sin(dir)*drift)===m){
   x+=cos(dir)*drift;z-=sin(dir)*drift;
 }
 return {x,y:from.y+(to.y-from.y)*u,z,yaw:dir};
}
function targetActivity(next){
 if(next.room==='hall')return 'Идёт в Большой зал';
 if(next.act==='Спит')return 'Возвращается на ночлег';
 if(classesAt(next.room,next.time))return 'Спешит на занятие';
 if(next.room==='library')return 'Направляется в библиотеку';
 if(next.room==='kitchen')return 'Идёт на кухню';
 return 'В пути';
}
function phaseAt(actor,h){
 const events=actor.events,i=currentRow(schedules[actor.id],h);
 const here=events[i],next=events[(i+1)%events.length],leg=here.route;
 if(!leg||h<leg.depart)return {...here,pos:here.spot,walking:false};
 if(h>=leg.finish)return {...next,pos:next.spot,walking:false};
 const p=clamp((h-leg.depart)/(leg.finish-leg.depart));
 const pos=interpolate(leg,p);
 const d=.32/leg.total,pp=interpolate(leg,p-d),pn=interpolate(leg,p+d);
 const dir=Math.atan2(pn.x-pp.x,pn.z-pp.z);
 pos.yaw=turn(turn(here.spot.yaw,dir,smooth(p*leg.total/1.2)),next.spot.yaw,smooth(1-(1-p)*leg.total/1.2));
 return {pos,walking:true,act:targetActivity(next),room:p>.5?next.room:here.room,steps:p*leg.total};
}
// During a shared journey, give the other person room to pass. Resolve the
// same deterministic offsets for the map and scene, including on stair ramps.
function giveWay(plan,frame){
 const people=frame.filter(a=>!a.sleeping&&!a.seated&&!a.float);
 function step(a,dx,dz){
  if(!a.walking)return;
  const m=cellAt(plan,a);
  if(!m)return;
  const x=a.x+dx,z=a.z+dz;
  if(plan.allowed(m,x,z)!==m)return;
  a.x=a.result.x=x;a.z=a.result.z=z;
  a.y=a.ground=a.result.y=plan.yAt(m,z);
 }
 for(let i=0;i<people.length;i++){
  const a=people[i];
  for(let j=0;j<i;j++){
   const b=people[j];
   if((!a.walking&&!b.walking)||Math.abs(a.y-b.y)>.5)continue;
   const dx=a.x-b.x,dz=a.z-b.z,d2=dx*dx+dz*dz;
   if(d2>=.55*.55)continue;
   const d=Math.sqrt(d2),push=(.55-d)*(a.walking&&b.walking ? .5 : 1);
   // An approaching pair on the same centreline steps to the side.
   const yaw=a.walking?a.yaw:b.yaw;
   const side=.23*smooth(1-d/.55);
   const x=dx+side*cos(yaw),z=dz-side*sin(yaw);
   const s=Math.min(.34,push)/(Math.hypot(x,z)||1);
   step(a,x*s,z*s);step(b,-x*s,-z*s);
  }
 }
}
// A deterministic route allows pausing, jumping to another lesson, or rewinding the clock
// without pathfinding each frame, teleporting at doorways, or retaining stale positions.
const motionCache=new WeakMap(),routePlans=new WeakMap();
function motion(path){
 if(motionCache.has(path))return motionCache.get(path);
 const cache=new Map();
 function road(a,b){
  const k=a+'>'+b;
  if(!cache.has(k))cache.set(k,path(a,b));
  return cache.get(k);
 }
 const actors=roll.map((id,i)=>{
  const seed=i*2.39996;
  const events=schedules[id].map(([time,room,act])=>{
    const c=road(room,room)?.[0];
    const place=act==='Спит'&&sleepingPlaces.get(id);
    const spot=c?anchor(room,c,id,seed,place):null;
    const bed=c&&place?roomPose(c,place.x,place.z,place.yaw):null;
    return {time,room,act,spot,bed};
  });
  events.forEach((e,k)=>{
   const next=events[(k+1)%events.length];
   if(e.spot&&next.spot)e.route=routeFor(e,next,road,i);
  });
  return {id,seed,events};
 });
 // The map and camera read a single immutable snapshot, before visibility and LOD.
 // Build only routes actually in use. Keep the original class and meal
 // departure times, including across daylight and seasonal changes. Both
 // the map and the walk reuse these measured routes on subsequent frames.
 let surveyed,season;
 const trips=new Map();
 function survey(plan,t,h){
   const active=[];
   for(const [index,a] of actors.entries()){
     const i=currentRow(schedules[a.id],h),e=a.events[i],leg=e.route;
     if(!leg||leg.plan===plan&&leg.season===t.season||h<leg.depart||h>=leg.finish)continue;
     active.push({e,next:a.events[(i+1)%a.events.length],index});
   }
   if(!active.length)return;
   if(surveyed!==plan||season!==t.season){
     prepare(plan,t,buildZone,Mesh);
     trips.clear();surveyed=plan;season=t.season;
   }
   // Group destinations so the pathfinder can reuse a single cost tree.
   active.sort((a,b)=>a.next.room<b.next.room?-1:a.next.room>b.next.room?1:0);
   for(const {e,next,index} of active){
     const key=e.room+'>'+next.room;
     if(!trips.has(key)){
       const start=road(e.room,e.room)[0],end=road(next.room,next.room)[0];
       const leg=measure(plan,{...start,m:plan.zone(e.room)},next.room,{...end,m:plan.zone(next.room)});
       if(!leg){trips.set(key,null);continue}
       const points=leg.points.slice();
       points[0]={...points[0],yaw:start.yaw};
       points[points.length-1]={...points.at(-1),yaw:end.yaw};
       trips.set(key,points);
     }
     const points=trips.get(key);
     if(!points)continue;
     const {depart,finish}=e.route;
     const improved=routeFor(e,next,()=>points,index,plan);
     if(improved)e.route={...improved,depart,finish,season:t.season};
   }
 }
 let lastHour,lastSec,lastFrame,lastSeason;
 function sample(t){
  const h=((t.hour%24)+24)%24,sec=t.sec||0;
  if(lastHour===h&&lastSec===sec&&lastSeason===t.season)return lastFrame;
  const plan=routePlans.get(path);
  if(plan)survey(plan,t,h);
  const frame=[];
  for(const actor of actors){
   const {id,seed}=actor;
   const state=phaseAt(actor,h);
   if(!state.pos)continue;
   const {room,act,pos,walking}=state;
   let {x,y,z,yaw}=pos;
   const apparition=spectres.has(id),float=apparition||id==='peeves';
   const wave=sec+seed, phase=wave+sin(seed)*1.4;
   if(float)y+=(id==='peeves'?.63:.19)+.085*sin(wave*1.84);
   if(!walking&&act!=='Спит'){
    const amplitude=float?.22:.048;
    x+=amplitude*cos(wave*.71);z+=amplitude*sin(wave*.79);
    yaw+=.11*sin(wave*.84);
   }
   const q=walking?null:classesAt(room,h),lecturer=q?.teacher===id;
   const atTable=room==='hall'&&!walking&&!float;
   if(q&&lecturer&&id==='flitwick')y+=.365;
   const activity=q&&lecturer?scholar[q.id][2]:act;
   const result={id,x,y,z,room,activity};
   if(q&&lecturer)result.lesson=q.id;
   frame.push({result,id,x,y,z,yaw,seated:room==='hall'&&!walking&&!float,
    seed,wave,phase,walking,steps:state.steps,apparition,float,room,atTable,lecturer,q,
    ground:pos.y,sleeping:act==='Спит',bed:state.bed});
  }
  if(plan&&frame.some(a=>a.walking&&!a.float))giveWay(plan,frame);
  lastHour=h;lastSec=sec;lastSeason=t.season;lastFrame=frame;
  return frame;
 }
 motionCache.set(path,sample);
 return sample;
}

// If the caller has no atlas directory (e.g. standalone), use the book names.
const labels={
 "harry": "Гарри Поттер",
 "ron": "Рон Уизли",
 "hermione": "Гермиона Грэйнджер",
 "neville": "Невилл Долгопупс",
 "ginny": "Джинни Уизли",
 "fred": "Фред Уизли",
 "george": "Джордж Уизли",
 "percy": "Перси Уизли",
 "seamus": "Симус Финниган",
 "dean": "Дин Томас",
 "lavender": "Лаванда Браун",
 "parvati": "Парвати Патил",
 "colin": "Колин Криви",
 "wood": "Оливер Вуд",
 "lee": "Ли Джордан",
 "angelina": "Анджелина Джонсон",
 "luna": "Полумна Лавгуд",
 "cho": "Чжоу Чанг",
 "draco": "Драко Малфой",
 "pansy": "Пэнси Паркинсон",
 "cedric": "Седрик Диггори",
 "hannah": "Ханна Аббот",
 "ernie": "Эрни Макмиллан",
 "dumbledore": "Альбус Дамблдор",
 "mcgonagall": "Минерва МакГонагалл",
 "snape": "Северус Снегг",
 "flitwick": "Филиус Флитвик",
 "sprout": "Помона Стебль",
 "hagrid": "Рубеус Хагрид",
 "lupin": "Римус Люпин",
 "trelawney": "Сивилла Трелони",
 "hooch": "Мадам Трюк",
 "binns": "Профессор Бинс",
 "pomfrey": "Мадам Помфри",
 "pince": "Мадам Пинс",
 "filch": "Аргус Филч",
 "nick": "Почти Безголовый Ник",
 "peeves": "Пивз",
 "myrtle": "Плакса Миртл",
 "baron": "Кровавый Барон",
 "grey": "Серая Дама",
 "friar": "Толстый Проповедник",
 "dobby": "Добби",
 "winky": "Винки",
 "crabbe": "Винсент Крэбб",
 "goyle": "Грегори Гойл",
 "padma": "Падма Патил",
 "justin": "Джастин Финч-Флетчли",
 "susan": "Сьюзен Боунс",
 "sinistra": "Профессор Синистра"
};

// The scheduled room changes halfway through a journey. A moving dot belongs
// to its actual floor, corridor or ramp, even while crossing between levels.
function cellAt(plan,a){
 if(!a.walking)return plan.zone(a.room);
 let best=null,gap=Infinity;
 for(const m of plan.all){
  if(a.x<m.left-1e-6||a.x>m.right+1e-6||a.z<m.lo-1e-6||a.z>m.hi+1e-6)continue;
  const dy=Math.abs(plan.yAt(m,a.z)-a.ground);
  if(dy<gap){best=m;gap=dy;if(dy<1e-6)break}
 }
 return best;
}
export function createTracker(plan,directory={}){
 routePlans.set(plan.path,plan);
 const sample=motion(plan.path);
 return t=>sample(t).map(a=>{
  const m=cellAt(plan,a),p=a.bed||a;
  return {
   id:a.id,name:directory[a.id]?.name||labels[a.id],x:p.x,y:p.y,z:p.z,yaw:a.yaw,
   m,activity:a.result.activity,walking:a.walking,sleeping:a.sleeping,seated:a.seated,
   offstage:a.sleeping&&!a.bed
  };
 });
}

// The canopy and its gathered curtains are part of the room mesh. Fill
// only the occupied canopy openings with pleated fabric during the night.
function closeCurtains(b,bed){
 const {x,y,z,yaw}=bed;
 b.frame(x,y,z,yaw);
 for(const side of [-1,1])for(const end of [false,true]){
  const n=end?14:20;
  const point=(i,h)=>{
   const fold=i%2===0?0:.037,hem=.019*cos(i*PI/4);
   return end?[(2*i/n-1)*.817,h+hem,side*(1.153+fold)]:
              [side*(.817+fold),h+hem,(2*i/n-1)*1.153];
  };
  for(let i=0;i<n;i++){
   const panel=(top,bottom,tone)=>b.quad(point(i,top),point(i+1,top),point(i+1,bottom),point(i,bottom),tone,'cloth');
   const c=i%2===0?0x8f1d30:0x671128;
   panel(2.87,.342,c);
   panel(.342,.309,i%2===0?0xffc463:0xb37845);
   panel(.309,.223,c);
  }
 }
 b.frame(0,0,0);
}
export function createResidents(path){
 const sample=motion(path);
 return function draw(b,t,camera){
  const visible=[],ca=cos(camera.yaw||0),sa=sin(camera.yaw||0);
  for(const a of sample(t)){
   if(Math.abs(a.ground-camera.y)>5.8)continue;
   if(a.sleeping){
    if(a.bed&&bedsByRoom[a.room]&&(!camera.rooms||camera.rooms.has(a.room))&&
       Math.hypot(a.bed.x-camera.x,a.bed.z-camera.z)<26)closeCurtains(b,a.bed);
    continue;
   }
   const {id,x,y,z,seated,room,walking}=a,H=look[id][0];
   let yaw=a.yaw;
   const dx=x-camera.x,dz=z-camera.z,horizontal=Math.hypot(dx,dz),range=Math.hypot(horizontal,y+.6*H-camera.y);
   if(range>(room==='hall'&&camera.zone?.type==='hall'?52:26)||horizontal<.73)continue;
   const behind=dx*sa+dz*ca;
   if(behind<-.5&&horizontal>2.9)continue;
   if(camera.rooms && !walking && !camera.rooms.has(room) && room!=='stairs')continue;
   if(camera.aspect && horizontal>3){
    const across=Math.abs(dx*ca-dz*sa),tan=Math.tan(camera.fov*.5);
    if(across>Math.max(0,behind+Math.abs(camera.pitch)*1.93)*tan*camera.aspect+1.3)continue
   }
   if(!walking)yaw=turn(yaw,Math.atan2(-dx,-dz),smooth((3.55-horizontal)/1.55)*(seated?.11:1));
   visible.push({...a,yaw,range});
  }
  visible.sort((a,b)=>a.range-b.range);
  // Assign detail by projected scale. Keep the crowd budget bounded, but
  // spend it on visible folds, hair and hands when there are few figures.
  let budget=11900;
  const focal=clamp(Math.tan((camera.fov||1.12)*.5)/.627,.49,1.09);
  const mid=visible.length<=6?14.2:9.4;
  for(let i=0;i<visible.length;i++){
   const a=visible[i],d=a.range*focal;
   const free=budget-(visible.length-i-1)*126;
   const level=d<5.45&&free>2410?3:d<mid&&free>1080?2:d<19&&free>279?1:0;
   budget-=drawFigure(b,a,level);
  }
  return visible.map(a=>({...a.result}));
 };
}

const daily={
 "harry": [
  "Люблю пирог с патокой. В детстве я и не знал, что можно попросить добавки.",
  "Я сперва пробую сам. Если не выходит, смотрю, как это делает Гермиона.",
  "Иногда так хочется взлететь повыше, чтобы от замка остались одни башенки.",
  "Я по шагам уже отличаю Филча от Снегга. Вот кошку ни за что не услышишь."
 ],
 "ron": [
  "Я только отвернулся за картошкой… Кто слопал последнюю сосиску?",
  "У меня полпергамента исписано. И это я ещё к ответу не приступил.",
  "Обожаю, когда у противника остаётся один король. Столько от него советов!",
  "Клянусь, если это опять паук, я сплю в ботинках."
 ],
 "hermione": [
  "Я отложила книгу, видишь? Просто пытаюсь вспомнить одну сноску.",
  "Погоди, я хочу понять, почему со второй попытки получилось иначе.",
  "Люблю старые книги с пометками. Можно спорить с кем-то, кто жил сто лет назад.",
  "Я дочитаю ещё страницу. Ладно, две. На следующей как раз самое интересное."
 ],
 "neville": [
  "Я набрал полную ложку горошка и вдруг вспомнил, что давно не видел Тревора.",
  "Когда у меня дрожат руки, я представляю, что пересаживаю крохотный росток.",
  "Гляди, опять земля под ногтями. Бабушка по рукам сразу узнаёт, чем я занят.",
  "Я, кажется, забыл пароль. Помню только, что он был совсем простой."
 ],
 "fred": [
  "Угощайся, я сам испёк. Тут и начинка с сюрпризом. Зря я про сюрприз, да?",
  "Я бы с радостью ответил, но тогда пропадёт вся прелесть неожиданности.",
  "Мы с Джорджем считаем опыт успешным. С бровями, конечно, вышло неловко.",
  "Слышишь, как тихо? А ведь я даже палочки ещё не достал."
 ],
 "george": [
  "Если Фред скажет, что сам это испёк, посмотри, ест ли он своё угощение.",
  "Я всё записал. Осталось выяснить, в чью тетрадь.",
  "У меня отличная идея. Жаль, что Перси слышит сквозь две двери.",
  "Мы проверили все скрипучие половицы. Фред обнаружил последнюю с разбегу."
 ],
 "ginny": [
  "Я сижу подальше от близнецов. Так у меня хоть есть надежда допить сок.",
  "Я попробую ещё раз. Только не подсказывай, а то я опять собьюсь.",
  "Знаешь, что мне нравится в полёте? Никто из братьев не успевает за мной ворчать.",
  "У меня всегда так. Как только все затихнут, вспоминаю самую смешную шутку."
 ],
 "percy": [
  "Мой значок только что угодил в соус. Надеюсь, близнецы не заметили.",
  "Я всегда ставлю дату вверху страницы. Потом так легко найти нужную запись!",
  "Я составляю расписание дежурств. Удивительно, как редко Фред бывает свободен.",
  "Я пока обойдусь без записи о нарушении. Полагаю, мы понимаем друг друга?"
 ],
 "seamus": [
  "Мне бы ещё тост. Я люблю, когда масло тает и капает с другого края.",
  "По-моему, уже лучше. Ты ведь тоже ничего горелого не чуешь?",
  "Стоит мне вспомнить про сборную Ирландии, и я снова слышу рёв трибун.",
  "Я сперва решил, что это гром. А потом оно чихнуло."
 ],
 "dean": [
  "Я бы нарисовал эту сову, если бы она хоть на миг оторвалась от тоста.",
  "Я на полях набросал, как это выглядит. Мне так проще запомнить.",
  "По-моему, у льва на плакате вышла отличная грива. Целая банка краски ушла.",
  "Мне нравится рисовать окна снаружи. Один мазок жёлтым, и там уже кто-то живёт."
 ],
 "parvati": [
  "Мне всегда жаль размешивать сливки. Посмотри, какие завитки на поверхности!",
  "Я заметила, что мы с Падмой по-разному держим перо. А почерк почти одинаковый.",
  "Мне снилась серебряная птица. Как думаешь, это к письму или к путешествию?",
  "Я в темноте едва не наступила на свою мантию. Чуть не закричала!"
 ],
 "lavender": [
  "Я уже допила чай. Ну посмотри, разве это не сердечко на самом дне?",
  "Я подчеркнула главное фиолетовым. Теперь бы вспомнить, зачем тут три звёздочки.",
  "Мне Парвати только что кое-что рассказала. Ох, как же трудно хранить секреты!",
  "Попробую записать свой сон сразу, как проснусь. А то помню только чьи-то туфли."
 ],
 "lee": [
  "Вилка Уизли приближается к последней картофелине… Я требую повтора!",
  "Я всего лишь шёпотом пояснил, что происходит. Откуда мне знать, что тут эхо?",
  "Я придумал, как хвалить нашу команду, чтобы МакГонагалл не отняла рупор.",
  "Пытаюсь говорить тише. У меня даже шёпот звучит, как объявление счёта."
 ],
 "colin": [
  "Я сфотографировал свечи, а на снимке чьё-то перо всё лезет в кадр.",
  "У меня дома в такие вещи никто не поверит. Даже если я покажу снимки!",
  "Смотри, вот тут Гарри мне машет! Подожди, он сейчас опять повернётся.",
  "Вспышкой я больше не пользуюсь. В прошлый раз разбудил целую раму рыцарей."
 ],
 "angelina": [
  "Я придержала место для Алисии. Подвинься чуть-чуть, и мы все поместимся.",
  "Давай по очереди. Я начну, а ты посмотри, где я ошибаюсь.",
  "Когда я слышу свист, ладони сами сжимаются, будто в них древко метлы.",
  "Я закрываю глаза и всё ещё вижу, как квоффл идёт точно в среднее кольцо."
 ],
 "wood": [
  "Я расставил кружки по схеме защиты. Чур, сахарница у меня за вратаря.",
  "Мне бы такую тишину на разборе игры. Там каждый знает, как надо было лететь.",
  "Я наконец понял, как нам закрыть левое кольцо при боковом ветре!",
  "Мне приснилось, что колец стало четыре. С тех пор я всё просчитываю заново."
 ],
 "draco": [
  "У нас дома за столом принято пользоваться салфеткой. Попробуй, тебе понравится.",
  "Я бы на твоём месте не так торопился показывать результат.",
  "Я узнаю Поттера за милю. Достаточно увидеть, куда уставился Криви.",
  "И что ты тут делаешь? Впрочем, меня совершенно не интересуют твои оправдания."
 ],
 "pansy": [
  "Я бы на твоём месте заглянула в ложку. На твоём носу что-то блестит.",
  "Я вижу, как ты косишься на мои записи. Перевернуть, чтобы удобнее было?",
  "Мне нравится, как Грэйнджер произносит «вообще-то». Сразу ясно, что все неправы.",
  "Я чуть не наступила на чью-то жабу. Как тут вообще можно ходить без света?"
 ],
 "crabbe": [
  "Я эти пирожки первым увидел. Можешь взять тот, маленький.",
  "Я всё понял. Только с чего начинать?",
  "Гойл говорит, что сильнее меня. Я ему дал подержать мои книги.",
  "Если там кто-то есть, я первый не пойду."
 ],
 "goyle": [
  "Я думал, в нём изюм. А он шевелится.",
  "Я за Крэббом повторял. Он, оказывается, тоже за мной.",
  "Мне нравятся каменные ступеньки. Деревянные подо мной скрипят.",
  "Я слышу, как кто-то хрустит. У меня печенье давно кончилось."
 ],
 "luna": [
  "Мне кажется, у каждой чашки свой голос. Эта звенит чуть грустнее остальных.",
  "Я слушаю с закрытыми глазами. Тогда чужие мысли меньше мешают моим.",
  "У меня одна серьга звенит на ветру. Вторая, по-моему, просто слушает.",
  "Я вижу фестралов и в темноте. Они темнее всего остального."
 ],
 "cho": [
  "Я грею ладони о чашку. После полётов пальцы ещё долго мёрзнут.",
  "Я спешу, когда на меня смотрят. Дай мне секунду, ладно?",
  "Я однажды целый круг гналась за блеском чужой пряжки. Совсем как снитч!",
  "Мне всегда легче дышится, когда сквозь облака видна хоть одна звезда."
 ],
 "cedric": [
  "Я могу подвинуться. Тут на всех хватит, давай свою тарелку.",
  "Я тоже не сразу разобрался. Попробуем вместе, если хочешь.",
  "Мне нравится летать после дождя. Воздух пахнет травой даже над самой крышей.",
  "Я обычно жду, пока глаза привыкнут к темноте. Видишь, уже можно различить ступени?"
 ],
 "hannah": [
  "Мне от запаха свежего хлеба сразу становится спокойнее.",
  "Я опять всё забыла… Нет, погоди, кажется, вспоминаю!",
  "Я никогда не знаю, шутит Эрни или говорит всерьёз. А ты?",
  "Я уже раз пять проверила, на месте ли палочка. Теперь можно и поспать."
 ],
 "ernie": [
  "Я твёрдо убеждён, что на пустой желудок повторять совершенно бесполезно.",
  "Я сверился с двумя учебниками. Должен признать, твоя догадка весьма разумна.",
  "Время на отдых я тоже учитываю. Иначе как узнать, хорошо ли я отдохнул?",
  "Я решил лечь пораньше. Пришлось только немного пересмотреть распорядок."
 ],
 "justin": [
  "Я всё ещё поглядываю под блюдо, когда на нём появляется еда. Привычка.",
  "Подумать только, я мог бы сейчас учиться в Итоне и ничего этого не знать!",
  "Я так и не придумал, как объяснить дома, зачем мне запасные перья.",
  "Я всё жду, что кто-то выключит свет. А свечи-то плавают под самым потолком!"
 ],
 "susan": [
  "Я всегда узнаю письмо тёти по печати. Смотри, какой чёткий оттиск!",
  "Я сперва проговариваю всё про себя. Так слышно, где пропущено слово.",
  "Мне нравится слушать, как спорят портреты. У каждого своя версия одной истории.",
  "Я знаю, что это просто сквозняк. И всё же мне приятнее идти вдвоём."
 ],
 "padma": [
  "Я считала свечи, пока одна не уплыла за другую. Теперь начинай сначала.",
  "Я разделила лист пополам. Слева мои догадки, справа то, что удалось проверить.",
  "Мы с Парвати спорим, можно ли увидеть один и тот же сон. Как ты думаешь?",
  "Люблю загадки, пока не хочется спать. Тогда я готова спорить даже с дверью."
 ],
 "dumbledore": [
  "Я всё ещё надеюсь найти на этом блюде лимонную дольку. Увы, опять картофель.",
  "Позволите спросить, какой вопрос вы хотели задать, но передумали?",
  "Иногда я снимаю очки. В такие минуты у замка особенно мягкие очертания.",
  "Надеюсь, вы не собираетесь бодрствовать всю ночь. Она и без нас справится."
 ],
 "snape": [
  "Благодарю. Я вполне в состоянии испортить себе аппетит без вашей помощи.",
  "Я жду. Полагаю, вы как раз дошли до той строчки, с которой следовало начать.",
  "Я бы высоко оценил ваше любопытство, прояви вы его хотя бы изредка на уроках.",
  "Любопытно. Я был уверен, что ученикам полагается спать в собственных постелях."
 ],
 "flitwick": [
  "Я восхищён! Из всех чашек на столе моя единственная умеет петь.",
  "Вот так! Я вижу, вы уже заметили, какая разница в одном крошечном движении.",
  "Я часто напеваю трудные заклинания. В музыке неверное ударение сразу заметно.",
  "Тише, тише. Я знаю это эхо. Ему только дай повод, и оно разбудит всех."
 ],
 "sprout": [
  "По запаху сразу скажу, что за травка в соусе. Вот с солью я вечно ошибаюсь.",
  "Я всегда смотрю на нижнюю сторону листа. Там растение прячет свои секреты.",
  "У меня в кармане столько семян, что весной эта мантия непременно зацветёт.",
  "Чувствуете сладкий запах? Я целый год ждала, пока распустятся эти цветы."
 ],
 "mcgonagall": [
  "Прошу передать молоко. Без помощи волшебной палочки, если вас не затруднит.",
  "Я замечу вашу ошибку и с последнего ряда. Попробуйте обнаружить её раньше меня.",
  "Я не имею обыкновения подслушивать. Даже если кто-то принимает меня за кошку.",
  "Я полагаю, дорогу к своей спальне вы прекрасно помните?"
 ],
 "lupin": [
  "Я предпочитаю чай покрепче. А шоколад, если честно, люблю в любом виде.",
  "Я тоже порой ошибаюсь. Попробуйте ещё раз, теперь вы знаете, чего ждать.",
  "Люблю подержанные книги. Всегда интересно, на какой странице они раскроются.",
  "Мне знакомо это чувство. В темноте самый обыкновенный звук кажется зловещим."
 ],
 "trelawney": [
  "В вашей чашке я вижу дальнюю дорогу… Ах, это трещинка на фарфоре.",
  "Дайте мне вашу руку, дитя моё. Какая необычная линия судьбы…",
  "Не говорите ни слова. Я уже чувствую, о чём вы собираетесь меня спросить.",
  "Я редко смыкаю глаза в такую пору. Слишком уж многое открывается Внутреннему Оку."
 ],
 "hagrid": [
  "Я сам такие лепёшки пеку. Мои-то покрепче будут, в кармане хоть неделю носи!",
  "Я по ушам вижу, когда зверь волнуется. Ну, ежели у него уши есть, конечно.",
  "У меня опять в бороде сено. Клык-то небось думает, я себе гнездо вью.",
  "Слышишь, как ухает? Я эту совушку ещё птенцом на ладони носил."
 ],
 "hooch": [
  "Мне ещё чаю, пожалуйста. От ветра и свистка у меня пересыхает в горле.",
  "Я вижу ваши побелевшие костяшки отсюда. Ослабьте хватку и расправьте плечи.",
  "Я и с закрытыми глазами узнаю боковой ветер. Он свистит только в одном ухе.",
  "Я бы сейчас и лучшего ловца на метлу не пустила. Слишком скверная видимость."
 ],
 "filch": [
  "Я только что отскрёб от пола прошлый пирог, а они уже за новый взялись!",
  "У меня на каждую из этих клякс уйдёт по часу. Кто за это ответит?",
  "Я-то знаю, кто тут скребётся. Миссис Норрис, милая, обойди с другой стороны.",
  "Я слышу каждый шорох. Можете больше не красться на цыпочках."
 ],
 "pomfrey": [
  "Я вижу, аппетит у вас отменный. Очень хорошо. А теперь жуйте помедленнее.",
  "Я задам вам один вопрос. Сколько пальцев я показываю?",
  "У меня всегда с собой бинт. После стольких лет в школе иначе и быть не может.",
  "Я вам пропишу самое простое средство. Восемь часов сна без перерыва."
 ],
 "pince": [
  "Я узнала эту книгу по переплёту. Уберите её подальше от йоркширского пудинга.",
  "Я слышу, как вы загибаете уголок страницы. Потрудитесь взять закладку.",
  "Я по запаху отличу свежую кляксу от старой. Старые хотя бы не расползаются.",
  "Я уже пересчитала книги. Одного тома недостаёт. Вы случайно не в курсе?"
 ],
 "dobby": [
  "Добби так рад, когда блюдо возвращается пустое! Особенно если оно большое.",
  "Добби всё вычистил. Можно смотреться в ложки, как в маленькие зеркала!",
  "Добби сам выбрал эти носки. Один полосатый, а другой ещё красивее!",
  "Добби умеет ходить совсем тихо. А вот уши иногда задевают за доспехи."
 ],
 "winky": [
  "Винки всегда знала, сколько сахара положить хозяину. Даже спрашивать не надо.",
  "Винки ни за что не оставит пятнышка на белой скатерти. Ни за что!",
  "Винки привыкла, что её зовут. А теперь почудится голос, и Винки бежит…",
  "Винки не спится. Слышно, как в чистом котле капельки падают."
 ],
 "nick": [
  "Я прекрасно помню вкус жаркого. С запахом, боюсь, дело обстоит куда хуже.",
  "Я бы охотно поклонился вам пониже, но у меня есть одно затруднение с шеей.",
  "Я репетирую торжественную речь. Как вам кажется, пяти вступлений хватит?",
  "Я невольно прохожу сквозь двери. А ведь прежде всегда стучал!"
 ],
 "friar": [
  "Я люблю пиры за смех. Вот уж чего вполне хватает и живым, и покойникам!",
  "По мне, каждому полагается ещё одна попытка. Особенно тому, кто уже отчаялся.",
  "Я было решил обнять старого знакомого. Бедняга потом полчаса отогревался!",
  "Не пугайтесь, я всего лишь прохожу мимо. Сквозь стену мне ближе."
 ],
 "grey": [
  "Я помню, как горяча бывает серебряная ложка, оставленная в чашке.",
  "Я слишком поздно поняла, что мудрость нельзя приобрести вместе с вещью.",
  "Я ищу тишины. Увы, здесь даже у стен найдётся что сказать.",
  "В лунном свете я почти не вижу собственных рук."
 ],
 "baron": [
  "Я не ем. Продолжайте.",
  "Я предпочитаю, чтобы меня слышали с первого раза.",
  "Эти цепи я ношу по своей воле.",
  "Если вы слышите звон моих цепей, Пивз уже далеко."
 ],
 "myrtle": [
  "При мне все так громко чавкают. Будто я нарочно перестала есть!",
  "Я тоже когда-то боялась, что меня вызовут. Теперь про меня вообще забыли.",
  "Вот ты на меня смотришь. У меня что, опять очки криво сидят?",
  "Я плакала совсем тихонько. Это трубы всё разносят."
 ],
 "peeves": [
  "Я пирог не ел, не ел! Он сам в кого-то полетел!",
  "Кляксу ставлю на пятёрку! Кто подставит мне тетрадку?",
  "Я на люстре покачаюсь, а свалюсь, так извиняюсь!",
  "Тише мыши я крадусь… Бу! Ой, сейчас со смеху лопну!"
 ],
 "binns": [
  "Кажется, я пропустил обед. Впрочем, это несущественно.",
  "Я перехожу к третьей причине восстания. Первые две, надеюсь, вы записали.",
  "Я нашёл в рукописи любопытную приписку. Всего-то три страницы мелким почерком.",
  "Уже стемнело? А я ещё не закончил с семнадцатым веком."
 ],
 "sinistra": [
  "Советую взять ещё чаю. На башне куда холоднее, чем внизу.",
  "Сперва дайте глазам привыкнуть к темноте. Теперь взгляните на карту неба.",
  "Мне кажется, из всех писем самые красивые привозят совы перед рассветом.",
  "Звёзды не исчезли, их просто закрыла туча. Воспользуемся паузой."
 ]
};
// These are original conversational lines. An explicit room from the live entity may
// be supplied while the resident is on the move, before the next class starts.
export function residentLine(id,t,room){
 const h=typeof t==='number'?t:t.hour,rows=schedules[id];
 if(!rows)return '';
 const r=room||rows[currentRow(rows,h)][1];
 let category=speakingTime(r,h);
 if(category===2&&!houses[id]&&h>8.5&&h<17&&r!=='lake'&&r!=='courtyard'&&!spectres.has(id))category=1;
 return daily[id]?.[category]||'';
}
const female=new Set('hermione ginny parvati lavender angelina pansy luna cho padma hannah susan mcgonagall sprout trelawney hooch pomfrey pince winky grey myrtle sinistra'.split(' '));
const ink=0x211d26,parchment=0xffe9c1,gold=0xf6c465;
const spectacles=new Set('harry percy mcgonagall dumbledore trelawney myrtle'.split(' '));
const wands=new Set('charms defence transfiguration requirement'.split(' '));
const robes=[0x252735,0x2f3141,0x282b39,0x333042];
const sleeves=[-1,1];
function lighten(c,n){
 return (Math.min(255,(c>>16)*n)<<16)|(Math.min(255,(c>>8&255)*n)<<8)|Math.min(255,(c&255)*n);
}
function scaleOfHead(id,elf,house){
 return elf?1.62:id==='flitwick'?1.1:id==='peeves'?1.14:id==='hagrid'?.99:house?.938:.887;
}
function drawFigure(b,o,L){
 const {id,x,y,z,yaw,seated,walking,steps,apparition,float,phase,wave,seed,lecturer,q,atTable,room}=o;
 const [H,width,hair,style,skin,coat]=look[id],house=houses[id],elf=style==='elf';
 const color=coat||robes[Math.floor(seed)%4],mute=lighten(color,.73),[accent,trim]=house?palette[house]:[lighten(color,1.38),apparition?0xe4f7ff:gold];
 const rawStart=b.raw?.length||0;
 let C=cos(yaw),S=sin(yaw);const sx=width*H/1.72,sy=H/1.72,sr=sy*(.55+.45*width);
 const angular=walking&&!float?sin((steps||0)*4.83):0,phase2=phase*3.7;
 const rise=walking?.042*Math.abs(angular):.008*sin(phase*2.88);
 const drop=seated?.85*sy-.586:0;
 const cast=q&&wands.has(room),read=!walking&&!atTable&&(room==='library'||room==='history'||room==='astronomy'||room==='staff');
 const emit=apparition?1:0,sides=L>=2?7:5;
 let cost=0;
 function p(px,py,pz){return [x+C*sx*px+S*sr*pz,y+sy*py-drop*clamp(py/.76),z+C*sr*pz-S*sx*px]}
 function block(px,py,pz,w,h,d,c,angle=0,e=emit){b.box(...p(px,py,pz),w*sx,h*sy,d*sr,c,yaw+angle,'',e);cost+=12}
 function orb(px,py,pz,r,h,d,c,n=5,e=emit){b.ball(...p(px,py,pz),r*sr,h*sy,d*sr,c,n,e);cost+=n*n}
 function shaft(v1,v2,r,c,n=4,e=emit){b.beam(...p(...v1),...p(...v2),r*sr,c,n,e);cost+=n*4}
 function frustum(px,py,pz,r,R,h,c,n=sides,e=emit){b.cyl(...p(px,py,pz),r*sr,R*sr,h*sy,c,n,'',e);cost+=4*n}
 function face(a,c,d,f,col,e=emit){b.quad(p(...a),p(...c),p(...d),p(...f),col,'',e);cost+=2}
 // Rotate an elliptical silhouette with the person, including gently flaring hems.
 function drape(y0,w0,d0,y1,w1,d1,c,n=sides,dz0=0,dz1=0,fold=false){
  let last=[0,y0,d0+dz0],prev=[0,y1,d1+dz1];
  for(let j=1;j<=n;j++){
   const th=TAU*j/n,l=sin(th),r=cos(th),a=[w0*l,y0,d0*r+dz0],v=[w1*l,y1,d1*r+dz1];
   face(prev,v,a,last,fold&&j%2?lighten(c,.86):c);
   last=a;prev=v;
  }
 }
 if(id==='flitwick'&&lecturer){
   for(let i=0;i<4;i++){
    const t=y-.365+.091*i,tilt=.081*sin(i*3.9);
    b.box(x,t+.046,z,.512,.091,.405,[0x6f3926,0x2a423f,0x934b2c,0x5e2438][i],tilt);
    if(L>1)b.box(x,t+.044,z,.513,.059,.383,0xeabc75,tilt);
    cost+=L>1?24:12;
   }
   const u=phase*1.45,fy=.72+sin(u)*.14;
   const fl=.112*cos(u*1.15);
   b.beam(...p(-.02,1.82+fy,.91),...p(.24,1.79+fy+fl,.91),.011,0xf6e6c9,4);
   for(let sign of [-1,1]){
    face([-.01,1.82+fy,.91],[.08,1.814+fy+fl*.4,.91],[.231,1.79+fy+fl,.91],[.118,1.819+fy+fl*.56+sign*.073,.91+sign*.023],sign>0?0xf5e6c7:0xc9d9ea,1);
   }
   b.glow(...p(.123,1.82+fy,.91),.235,0xbceff6,.24);
   cost+=16;
 }
 if(L>1){
  sculpt(b,o,L,{p,shaft,block,orb,frustum,face,emit,elf,color,mute,accent,trim,house,angular,rise,phase2,cast,read});
  return b.raw?(b.raw.length-rawStart)/30:L===3?1920:840;
 }
 // Distant people share the posture and palette of the close meshes. Open
 // rings give us room in the crowd budget for arms, legs and a shaped head.
 const medium=L===1,segments=medium?7:5;
 const Hface=scaleOfHead(id,elf,house);
 const dobby=id==='dobby',wick=id==='winky',wizard=id==='mcgonagall'||id==='dumbledore';
 const hemY=(elf?.505:float?.08:id==='hagrid'?.39:.17)+rise;
 const hip=.85+rise,shoulder=1.33+rise,flutter=seated?.296:walking?-.071:float?.047*sin(phase):-.011;
 const legY=seated?.32:0,cloth=dobby?0x2a495c:color;
 if(!float)for(const s of sleeves){
  const step=seated?.316:angular*s*.242+.025*s,lift=Math.max(0,s*cos((steps||0)*4.83))*(walking?.089:0);
  const g=dobby?(s<0?0x211e28:0xf47398):wick?skin:0x292333;
  const top=elf?.56:id==='hagrid'?.44:.243;
  const leg=.106*s;
  if(dobby)shaft([leg,hip,0],[leg,top,.31*step],.09,cloth,4);
  shaft([leg,top,legY||step*.42],[leg,.059+lift,step],id==='hagrid'?.082:.051,g,4);
  if(medium||!seated){
   const toe=elf?g:ink;
   shaft([leg,.054+lift,step-.025],[leg,.054+lift,step+.141],.061,toe,4);
   face([leg-.061,.054+lift,step+.141],[leg,.115+lift,step+.141],[leg+.061,.054+lift,step+.141],[leg,lift-.007,step+.141],toe);
  }
 }
 if(id==='peeves')for(const s of sleeves){
   face([0,shoulder,.18],[s*.108,shoulder+.06,.179],[s*.108,shoulder-.04,.179],[0,shoulder-.01,.185],0xfe821b)
 }
 if(!dobby){
  drape(hemY,.238,.186,hip,.17,.131,color,segments,flutter,seated?.262:0,true);
  if(seated)drape(hip,.17,.131,.912+rise,.166,.135,color,segments,.262,0);
  if(medium)drape(hemY,.244,.198,hemY+.036,.242,.192,house?accent:lighten(color,1.3),segments,flutter,flutter);
 }else drape(.721+rise,.193,.154,.944+rise,.164,.135,cloth,segments);
 const body=dobby?skin:color;
 drape(seated?.912+rise:hip,.169,.131,shoulder,.223,.129,body,segments);
 drape(shoulder,.223,.129,shoulder+.092,.069,.066,body,segments);
 for(const s of sleeves){
  const col=house?0xf4e6d2:elf?body:accent;
  face([s*.046,1.41+rise,.077],[s*.188,shoulder,.104],[s*.019,1.113+rise,.159],[0,1.31+rise,.154],col);
  if(house&&medium)face([s*.091,1.39+rise,.116],[s*.164,1.345+rise,.105],[s*.039,1.129+rise,.156],[s*.029,1.255+rise,.17],accent);
 }
 if(house||dobby){
  const shade=dobby?0xa33539:accent;
  face([-.031,shoulder,.173],[.031,shoulder,.173],[.026,1.047+rise,.161],[-.026,1.047+rise,.161],shade);
  if(medium)for(let j=0;j<3;j++){
   const u=shoulder-.063-.074*j;
   face([-.026,u,.175],[.024,u+.026,.175],[.024,u+.012,.175],[-.026,u-.014,.175],trim)
  }
 }
 const sip=(.5+.5*sin(phase*1.9))**2;
 for(const s of sleeves){
  const right=s===-1,raise=cast&&right,gesture=raise?sin(.69*phase2):0;
  let hand=[s*.257,.79+rise,.086-angular*s*.255];
  if(raise)hand=[-.242+.096*gesture,1.254+.126*cos(.69*phase2),.423-.046*gesture];
  else if(lecturer&&right)hand=[-.28,1.127+.107*sin(phase*2),.311];
  else if(atTable&&right)hand=[-.215+.172*sip,1.134+.304*sip,.234-.047*sip];
  else if(read||atTable)hand=[s*.168,atTable?1.124:1.098,.29];
  else if(float)hand=[s*(.372+.05*sin(wave)),.921+.107*sin(phase+s),.19];
  const joint=[s*.183,1.328+rise,0],elbow=[s*.274,1.058+rise,(hand[2]-.13)*.44];
  if(medium){
   shaft(joint,elbow,dobby?.045:.091,body,5);
   shaft(elbow,hand,dobby?.042:.076,body,5);
   shaft([hand[0],hand[1]-.065,hand[2]+.046],hand,.044,skin,4)
  }else shaft(joint,hand,dobby?.046:.086,body,4);
  if(raise){
   const tip=[hand[0]+.108*gesture,hand[1]+.16+.139*cos(.69*phase2),hand[2]+.335-.083*cos(.69*phase2)];
   shaft(hand,tip,.013,0x8e572f);
   const spark=clamp(3.2*(gesture-.66));
   if(spark>0)b.glow(...p(...tip),.23*sr*spark,0xffd786,.8)
  }
 }
 if(apparition)b.glow(x,y+H*.58,z,.88*sy,0x88cfff,.18);
 const faceYaw=yaw+.094*sin(phase*.91)+.043*cos(phase*1.62);
 C=cos(faceYaw);S=sin(faceYaw);
 const h=1.565+rise-(elf?.041:0),r=.108*Hface,front=.113*Hface;

 const hairDepth=style==='curls'?.175:style==='locks'||style==='long'?.294:style==='bob'?.171:.035;
 drape(h-.122*Hface,r*.57,r*.59,h-.027*Hface,r,r,skin,segments,.026,.014);
 drape(h-.027*Hface,r,r,h+.105*Hface,r*.92,r*.87,skin,segments,.014,.001);
 if(!elf&&style!=='thin'){
  const w=style==='curls'?.159:.124;
  drape(h+.052*Hface,w*Hface,r*1.20,h+.137*Hface,r,r*.94,hair,segments,-.007,-.007,true);
  drape(h+.137*Hface,r,r*.94,h+.165*Hface,.002,.002,hair,segments,-.007,-.007);
  if(hairDepth>.05)drape(h-hairDepth,w*1.12,.074,h+.104,w,.067,hair,segments,-.104,-.061,true);
 }else if(!elf)drape(h+.105*Hface,r*1.06,r*1.02,h+.149*Hface,.001,.001,skin,segments,.007,0);
 if(wizard||elf||id==='sprout'||id==='peeves'||id==='pomfrey'){
  const hat=id==='mcgonagall'?0x192b24:id==='sprout'?0x745035:id==='pomfrey'?0xfff6df:dobby?0xb4523b:coat;
  const brim=id==='sprout'?.291:elf?.214:.211;
  drape(h+.08*Hface,brim,brim,h+.101*Hface,brim*.689,brim*.689,hat,segments);
  drape(h+.101*Hface,brim*.689,brim*.689,h+(wizard?.36:elf?.321:.216),.008,.008,hat,segments,0,wizard?-.045:0);
 }
 if(id==='dumbledore'||id==='hagrid'){
  const sh=id==='hagrid'?.324:.586;
  drape(h-sh,id==='hagrid'?.092:.025,.044,h-.063,.141,.072,hair,segments,.178,.094,true)
 }
 for(const s of sleeves){
  if(elf)face([s*.13,h+.075,0],[s*.387,h+.148,.012],[s*.269,h-.093,.031],[s*.135,h-.08,.014],skin);
  if(medium){
   const ex=s*.042*Hface,e=elf?.032:.014;
   face([ex-e,h+e*.62,front],[ex+e,h+e*.62,front],[ex+e,h-e*.65,front],[ex-e,h-e*.65,front],elf?0x2c6046:ink);
   face([0,h+.022,front],[s*.016,h-.04,front],[0,h-.05,front+.027],[0,h-.044,front+.031],lighten(skin,s===1?.81:1.09))
  }
 }
 return b.raw?(b.raw.length-rawStart)/30:cost;
}

// Close models. Each role has a cloth silhouette, articulated hands,
// eyes and a sculpted hairstyle. All geometry is emitted into the moving batch.
function sculpt(b,o,L,tools){
 const {id,x,y,z,yaw,seated,walking,steps,apparition,float,phase,wave,seed,lecturer,q,atTable,room}=o;
 const {p,shaft,block,orb,frustum,face,emit,elf,color,mute,accent,trim,house,angular,rise,phase2,cast,read}=tools;
 const [H,width,hair,style,skin]=look[id],woman=female.has(id),near=L===3;
 const eye=id==='baron'?0xacc9d4:id==='harry'||id==='dobby'?0x298655:id==='ron'||id==='luna'||id==='dumbledore'?0x4388a7:id==='hooch'?0xd89c29:0x70412c;
 const steel=apparition?0xc1edff:trim,shadow=lighten(color,.66),bright=lighten(color,1.48);
 const clothes=id==='hagrid'?0x4f321f:id==='mcgonagall'?0x193b32:id==='snape'?0x252633:accent;
 const dobby=id==='dobby',winky=id==='winky';
 const drape=float?.08:id==='hagrid'?.39:.17;
 const narrow=woman?.91:1,breath=.006*sin(phase*2.2),fidget=walking?angular:sin(phase*.91);
 const posture=read?.044:id==='filch'?.044:walking?.028:0;
 const chin=1.451+rise,shoulder=1.361+rise,waist=.99+rise;
 const offX=.018*fidget,neckZ=posture+.013;
 const ring=(samples,f)=>Array.from({length:samples},(_,i)=>f(TAU*i/samples,i));
 // Keep the existing moving mesh, UVs and emission. Shared corner colours
 // interpolate smoothly on both renderers without extra material passes.
 function tint(vertices,at,c){
  vertices[at]=(c>>16&255)/255;
  vertices[at+1]=(c>>8&255)/255;
  vertices[at+2]=(c&255)/255;
 }
 function surface(a,c,d,e,A,B,C,D){
  const vertices=b.raw,at=vertices?.length;
  face(a,c,d,e,A);
  // Mesh.quad emits ABC and ACD. Non-rendering geometry probes use flat quads.
  if(vertices&&vertices.length===at+60){
   tint(vertices,at+15,B);tint(vertices,at+25,C);
   tint(vertices,at+45,C);tint(vertices,at+55,D);
  }
 }
 function band(u,v,tone,light=.15,ripple=0,falloff=.92){
  const n=u.length;
  const shade=i=>{
   const a=i*TAU/n;
   return lighten(tone,1+light*(.79*cos(a)+.84*sin(a)-.53)+ripple*(i%2===0?-.95:.83));
  };
  const start=shade(0);
  let left=start,bottom=lighten(start,falloff);
  for(let i=0;i<n;i++){
   const j=(i+1)%n,right=j?shade(j):start,below=lighten(right,falloff);
   surface(u[i],u[j],v[j],v[i],left,right,below,bottom);
   left=right;bottom=below;
  }
 }
 function oval(cx,cy,cz,rx,rz,n){
  return ring(n,t=>[cx+sin(t)*rx,cy,cz+cos(t)*rz]);
 }
 function profile(rows,col,n=near?10:7){
  let last=null;
  for(const [cy,rx,rz,cx=0,cz=0,c=col] of rows){
   const now=oval(cx,cy,cz,rx,rz,n);
   if(last)band(now,last,c);
   last=now;
  }
 }
 function strip(a,d,w,c,e=emit){
   const dx=d[0]-a[0],dy=d[1]-a[1],m=w*.5/(Math.hypot(dx,dy)||1);
   const side=(q,s)=>[q[0]+s*m*dy,q[1]-s*m*dx,q[2]];
   face(side(a,1),side(d,1),side(d,-1),side(a,-1),c,e);
 }
 const crest=1.29+rise,cFront=.164+posture,neckY=shoulder+.051;
 // Kitchen clothes specified in «Кубок огня», chapter 21. Neither of
 // the two free elves wears the working elves' crest towel here.
 function houseElf(){
  const pants=0x304961;
  for(const s of sleeves){
   const leg=s*.105,stride=angular*s*.225;
   const lift=walking?.091*Math.max(0,s*cos((steps||0)*4.83)):0;
   const foot=[leg,lift+.068,stride+.023*s],knee=[leg,.471+rise,stride*.43+.031];
   const sock=dobby?s<0?0x221d2a:0xf28caa:skin;
   if(dobby){
    tube([leg*.76,.839+rise,0],knee,[[0,.085],[.71,.111],[.79,.111],[.84,.111],[.87,.06]],[pants,0xcca850,pants,0x16202f],7);
    tube(knee,foot,[[-.36,.057],[.21,.062]],[skin],6);
    tube(knee,foot,s>0?[[.132,.065],[.173,.067],[.28,.062],[.37,.061],[.56,.054],[.65,.053],[.838,.048],[.93,.049],[1.02,.05]]:[[.13,.063],[.2,.063],[1,.046]],[lighten(sock,.78),sock,0xf78125,sock,0xf78125,sock,0xf78125,sock],6);
   }else tube(knee,foot,[[-.72,.067],[.27,.062],[1,.047]],[skin,skin],6);
   profile([[lift+.001,.049,.089,leg,foot[2]+.046],[lift+.026,.06,.111,leg,foot[2]+.046],[lift+.074,.061,.089,leg,foot[2]+.032],[lift+.105,.044,.041,leg,foot[2]]],sock,6);
   if(winky&&near)for(let i=-1;i<=1;i++)orb(leg+.03*i,lift+.038,foot[2]+.144-.01*i*i,.02,.029,.033,skin);
  }
  if(dobby){
   profile([[.715+rise,.16,.126],[.833+rise,.19,.159],[.914+rise,.175,.141],[.942+rise,.167,.14,0,0,0xf4dba1]],pants);
   profile([[.911+rise,.16,.133],[.991+rise,.16,.139],[1.152+rise,.139,.117],[shoulder-.024,.177,.105,offX,neckZ],[shoulder+.082,.069,.074,offX,neckZ]],skin);
   // The tie follows the torso and sits under the chin.
   const tie=0xa53239;
   for(const s of sleeves){
    strip([offX+s*.102,shoulder+.022,.075],[offX,shoulder-.07,.143],.031,tie)
   }
   const top=shoulder-.068;
   face([offX-.032,top,.145],[offX+.032,top,.145],[.062,top-.31,.177],[-.062,top-.31,.177],tie);
   face([-.062,top-.31,.177],[.062,top-.31,.177],[0,top-.379,.186],[-.01,top-.366,.184],tie);
   orb(offX,top-.015,.146,.041,.039,.022,0xc64748);
   if(near)for(let j=0;j<3;j++){
    const u=top-.091-.091*j,v=.16+.01*j;
    let a=[offX*.36-.022,u+.015,v];
    for(let k=1;k<=6;k++){
     const ang=k*PI/4-PI/4;
     const z=[offX*.36-.023*cos(ang),u-.023*sin(ang),v];
     strip(a,z,.009,gold);a=z
    }
   }
  }else{
   const skirt=0x284579;
   profile([[.48+rise,.258,.197],[.513+rise,.253,.195,0,0,0x5c86b2],[.869+rise,.165,.143],[waist,.143,.124]],skirt);
   profile([[waist-.018,.149,.13],[waist+.074,.151,.127],[1.23+rise,.193,.14,offX,neckZ],[shoulder,.19,.112,offX,neckZ],[shoulder+.042,.075,.079,offX,neckZ]],color);
   for(let s of sleeves)face([offX+s*.078,shoulder+.047,.099],[offX+s*.127,shoulder,.121],[offX+s*.059,shoulder-.077,.148],[offX,shoulder-.05,.152],0xb2c4d9);
   if(near){
    for(let j=0;j<4;j++)orb(0,waist+.061+.061*j,.162,.012,.012,.008,0xffe3b3);
    for(let j=0;j<4;j++)orb(.062+.02*cos(j*3.4),1.107+rise+.029*j,.132,.018,.021,.009,0x9a632f);
    orb(-.114,.621+rise,.154,.044,.034,.01,0x613f32);
    orb(-.114,.621+rise,.157,.033,.026,.011,0x23191d);
   }
  }
 }
 if(elf){
  houseElf();
  shaft([offX,shoulder,neckZ],[offX,shoulder+.131,neckZ],.054,skin,6);
 }else{
 // Boots and stockings move in opposite phases to the hands.
 if(!float)for(const s of sleeves){
  const at=s*.098,lift=Math.max(0,s*cos((steps||0)*4.83))*(walking?.09:0);
  const step=seated?.311:angular*s*.248+.025*s,leather=0x2b2021;
  shaft([at,.533+rise,seated?.31:step*.22],[at,.072+lift,step],.058,0x2d2733,6);
  if(id==='hagrid'){
   profile([[lift+.004,.078,.145,at,step+.05],[lift+.04,.082,.148,at,step+.05,0x1e1717],[lift+.089,.079,.139,at,step+.04],[lift+.15,.074,.088,at,step],[lift+.317,.086,.087,at,step*.63],[lift+.357,.092,.093,at,step*.58,0x62412a]],0x432c1e,8);
  }else if(near){
   const yy=lift+.012;
   profile([[yy,.066,.136,at,step+.051],[yy+.029,.069,.14,at,step+.051,0x151320],[yy+.076,.066,.127,at,step+.047],[yy+.13,.057,.073,at,step-.008]],leather,8);
  }else profile([[lift+.006,.064,.136,at,step+.051],[lift+.054,.068,.139,at,step+.051],[lift+.13,.058,.074,at,step-.008]],leather,6);
 }
 // Lower robe: a pleated, wind-swept hem, a fitted belt, and a softer shoulder line.
 const fn=near?20:10;
 const pleat=(yy,w,d,fold,sway=0,lean=0)=>ring(fn,(a,i)=>{
   const depth=fold*(.88+.18*sin(3*a+seed)+.095*cos(4*a+yy*3));
   const angle=a+fold*(1.19*sin(3*a+seed+yy)+.56*sin(phase+yy*3));
   const f=(i%2?.51:-.44)*depth,side=sin(angle),front=cos(angle);
   return [lean+side*(w+f),yy+fold*.14*cos(5*a+phase),front*(d+f)+sway+.19*fold*sin(a+phase*2)];
 });
 const h0=drape+rise,trail=walking?-.079:float?.047*sin(phase):-.011;
 const waistline=pleat(waist,narrow*.143,.112,.008);
 const hips=pleat(.809+rise,.177,.138,.024);
 if(seated){
  const knees=pleat(.78,.202,.146,.016,.292);
  band(knees,pleat(.179,.215,.134,.025,.318),color,.19,.1);
  band(hips,knees,mute);
  band(waistline,knees,color);
 }else{
  const bottom=pleat(h0,.249,.215,.045,trail);
  const above=pleat(h0+.038,.246,.212,.041,trail);
  band(above,bottom,house?clothes:id==='dumbledore'?gold:bright,.17,.13);
  if(near){
   const lower=pleat(.493+rise,.204,.163,.034,trail*.24,-.009*fidget);
   band(hips,lower,color,.23,.185,.95);
   band(lower,above,lighten(color,.95),.23,.205,.83);
  }else band(hips,above,color,.23,.17);
  if(near){
   const slit=house?0x424156:shadow;
   surface([-.034,.818+rise,.153],[.034,.818+rise,.153],[.128,h0+.006,.204+trail],[-.118,h0+.006,.204+trail],lighten(slit,.52),lighten(slit,.76),lighten(slit,.93),lighten(slit,.6));
   for(const s of sleeves){
    face([s*.026,.825+rise,.157],[s*.042,.81+rise,.155],[s*.127,h0+.01,.212+trail],[s*.105,h0+.01,.223+trail],clothes);
    strip([s*.037,.811+rise,.159],[s*.119,h0+.025,.221+trail],.0045,house?lighten(trim,.78):bright);
   }
  }
 }
 band(waistline,hips,color,.21,.11);
 const chest=pleat(1.212+rise,.194*narrow,.133+breath,.01,posture*.61,offX*.68);
 const top=pleat(shoulder,.207*narrow,.104,.008,posture,offX);
 const neck=pleat(shoulder+.039,.068,.061,.003,neckZ,offX);
 band(chest,waistline,color,.2,.129,.72);
 band(top,chest,color,.17,.066);
 band(neck,top,lighten(color,1.19),.18,.056,.79);
 const collar=oval(offX,neckY+.006,neckZ,.057,.055,near?10:7);
 const throat=oval(offX,neckY+.073,neckZ,.047,.048,near?10:7);
 band(throat,collar,lighten(skin,.66),.22,0,1.24);
 if(near)band(collar,oval(offX,neckY-.036,neckZ,.078,.087,10),house?0xd9c7af:clothes,.24);
 // A collar, shirt front and lapels follow the slope into the sleeves.
 if(house){
  surface([offX-.059,neckY-.001,.091+posture],[offX+.059,neckY-.001,.091+posture],[.018,1.13+rise,cFront],[-.018,1.13+rise,cFront],0xc5b69c,0xe6dbc7,0xf0e4ca,0xbfb4a2);
  for(const s of sleeves){
   surface([offX+s*.064,neckY-.004,.098+posture],[offX+s*.016,neckY-.041,.15+posture],[offX+s*.057,neckY-.093,.172+posture],[offX+s*.096,neckY-.026,.127+posture],0xc6bba7,0xf5efdf,0xe9dfcc,0xada896);
  }
  const knot=[offX,neckY-.046,cFront+.004],end=[.004,1.084+rise,.172+posture];
  const silk=lighten(accent,1.19);
  for(const s of sleeves){
   const edge=lighten(accent,s<0?.59:.87);
   surface(knot,[offX+s*.019,knot[1],knot[2]-.008],[end[0]+s*.023,end[1],end[2]-.008],end,lighten(accent,.71),edge,edge,silk);
  }
  surface([offX-.026,knot[1]+.011,knot[2]+.004],[offX+.026,knot[1]+.011,knot[2]+.004],[offX+.013,knot[1]-.026,knot[2]+.005],[offX-.013,knot[1]-.026,knot[2]+.005],lighten(accent,.88),silk,lighten(accent,.92),lighten(accent,.48));
  for(let i=0;i<4;i++){
   const by=1.294+rise-i*.056,bx=offX*(.76-i*.183);
   strip([bx-.019,by,.182+posture],[bx+.018,by+.019,.182+posture],.01,trim);
  }
 }
 for(const s of sleeves){
  const A=[offX+s*.086,neckY,.099+posture],B=[offX+s*.153,shoulder-.017,.102+posture],T=[s*.017,waist+.014,.135];
  const M=[offX+s*.046,1.229+rise,cFront];
  const lining=house?lighten(accent,.84):clothes;
  surface(A,B,T,M,lighten(lining,.55),lighten(lining,.86),lighten(lining,.49),lighten(lining,1.28));
  surface(B,[offX+s*.185,shoulder-.068,.087+posture],[s*.023,waist,.132],T,bright,mute,shadow,bright);
  if(near){strip(A,M,.006,steel);strip(M,T,.006,steel)}
  face([offX+s*.188,shoulder,-.072+posture],[offX,neckY,-.096+posture],[0,1.12+rise,-.152],[s*.039,1.16+rise,-.156],clothes);
  if(near)strip([offX+s*.171,shoulder,-.094+posture],[0,1.13+rise,-.158],.009,house?lighten(accent,1.51):steel);
 }
 if(house){
  const xx=offX+.133,yy=crest-.043,zz=.152+posture;
  for(let n=0;n<2;n++){
   let w=n?.025:.032,u=zz+n*.002;
   face([xx-w,yy+w,u],[xx+w,yy+w,u-.022],[xx+w*.61,yy-w*.52,u-.009],[xx,yy-w*1.38,u],n?accent:trim);
   face([xx-w,yy+w,u],[xx,yy-w*1.38,u],[xx-w*.65,yy-w*.53,u],[xx-w,yy,u],n?accent:trim);
  }
  if(near)strip([xx-.01,yy+.01,zz+.006],[xx+.008,yy-.012,zz],.008,trim);
 }else{
  band(pleat(waist+.02,narrow*.147,.117,.008),pleat(waist-.031,narrow*.158,.127,.008),shadow);
  block(0,waist,.13,.067,.053,.012,steel);
  if(near&&id!=='hagrid')for(let j=0;j<4;j++)orb(offX*.56,crest-.065*j,.17+posture-j*.005,.007,.007,.006,steel,4);
 }
 if(id==='lupin')face([-.168,.652,.153],[-.068,.618,.19],[-.085,.483,.209],[-.193,.51,.154],0x976949);
 }
 // Swept sleeves are built from articulated cross-sections from shoulder to hand.
 function tube(a,d,stops,cols,n=near?8:5){
  let dx=d[0]-a[0],dy=d[1]-a[1],dz=d[2]-a[2],len=Math.hypot(dx,dy,dz)||1;
  dx/=len;dy/=len;dz/=len;
  const l=Math.hypot(dy,dz)||1,uy=-dz/l,uz=dy/l;
  let prev;
  for(let j=0;j<stops.length;j++){
   const [k,r]=stops[j];
   const r0=ring(n,t=>{let u=r*sin(t),v=r*cos(t);return [a[0]+k*dx*len+v*l,a[1]+k*dy*len+u*uy-v*dx*uz,a[2]+k*dz*len+u*uz+v*dx*uy]});
   if(prev)band(r0,prev,cols[j-1],.21);
   prev=r0;
  }
 }
 const sip=(.5+.5*sin(phase*1.9))**2,castT=phase2*.69;
 for(const s of sleeves){
  const right=s===-1,raise=cast&&right,gesture=raise?sin(castT):0;
  const wristMove=.028*sin(phase*1.44+s),z0=posture;
  const joint=[offX+s*.178*narrow,shoulder-.031,z0];
  let hand=[s*.249+.022*fidget,.787+rise+wristMove,.087-angular*s*.255+.033*cos(phase)];
  let elbow=[s*.259+offX,1.047+rise,-.039-angular*s*.13];
  if(raise){
   hand=[-.242+.096*gesture,1.254+.126*cos(castT),.423-.046*gesture];
   elbow=[-.316,1.112+.077*cos(castT),.162];
  }else if(lecturer&&right){
   hand=[-.274+.085*cos(phase),1.128+.104*sin(phase*2),.312];
   elbow=[-.293,1.083,.081];
  }else if(atTable||read){
   hand=read?[s*.164,1.098+.011*sin(phase),.289]:right?[-.215+.172*sip,1.134+.304*sip,.234-.047*sip]:[.18,1.124,.302];
   elbow=[s*.277,1.064+right*sip*.053,.051];
  }else if(float){
   hand=[s*(.372+.05*sin(wave)),.921+.107*sin(phase+s),.19];
  }else if(id==='snape'&&!walking){
   elbow=[s*.241,1.047,.058];hand=[-s*.071,1.103+s*.054,.234];
  }
  if(dobby){
   tube(joint,elbow,[[-.09,.041],[.24,.057],[1.071,.041]],[skin,skin],6);
   tube(elbow,hand,[[-.075,.043],[.367,.044],[1,.028]],[skin,skin],6)
  }else{
   tube(joint,elbow,near?[[-.193,.029],[-.105,.072],[.098,.096],[.752,.078],[1.09,.074]]:[[-.115,.084],[1.08,.073]],[lighten(color,1.13),color,color,mute]);
   tube(elbow,hand,near?[[-.1,.069],[.49,.079],[.745,.095],[.817,.098],[.882,.099],[.895,.034]]:[[-.1,.067],[.821,.096],[.87,.04]],[color,color,accent,house?trim:bright,shadow]);
  }
  if(id==='trelawney')tube(elbow,hand,[[.84,.103],[.864,.104],[.888,.103],[.91,.081]],[0xf4da83,0x44b7ad,gold],8);
  if(near){
   const tip=[hand[0],hand[1]+(read||atTable||raise?.036:-.049),hand[2]+(read||atTable||raise?.051:.022)];
   if(!dobby)tube(elbow,hand,[[.804,.055],[.906,.049],[.934,.037]],[0xf3e1c4,0xf3e1c4],6);
   orb(...hand,.046,.058,.045,skin,6);
   orb(hand[0]-s*.034,hand[1]+.01,hand[2]+.021,.019,.032,.019,lighten(skin,.94),4);
   for(let k=0;k<4;k++){
    const f=.016*(k-1.5);
    shaft([hand[0]+f,hand[1],hand[2]+.024],[tip[0]+f,tip[1]+.005*(k-1)**2,tip[2]+.016],.009,skin,4);
   }
  }else orb(...hand,.046,.057,.041,skin,4);
  if(raise){
   const tip=[hand[0]+.108*gesture,hand[1]+.16+.139*cos(castT),hand[2]+.335-.083*cos(castT)];
   tube(hand,tip,[[-.22,.016],[.15,.016],[.206,.019],[.243,.011],[1,.005]],[0x482318,0xca9765,0x683420,0x8f522c],5);
   const spark=clamp(3.2*(gesture-.66));
   if(spark){
    b.glow(...p(...tip),.313*spark,0xffdc89,.86);
    orb(...tip,.017,.017,.017,0xfffac3,4,1);
    for(let k=0;k<3;k++)b.glow(...p(tip[0]+.125*sin(k*2+phase2),tip[1]+.091*cos(k*2+phase2),tip[2]+.13),.064*spark,0xadebff,.66);
   }
  }else if(atTable&&right){
   const [a,c,d]=hand;
   profile([[c-.062,.044,.044,a,d],[c-.041,.016,.016,a,d],[c+.035,.015,.015,a,d],[c+.068,.057,.057,a,d],[c+.122,.063,.063,a,d]],gold,6);
  }
 }
 if(read){
  for(const s of sleeves){
   const edge=[s*.18,1.045,.265],tip=[s*.18,1.213,.434],spine=[0,1.008,.343],upper=[0,1.187,.487];
   face(spine,edge,tip,upper,0xffedc5);
   const k=(v,d)=>[v[0]*1.045,v[1]+d,v[2]+.009];
   face(k(spine,-.007),k(edge,-.007),k(tip,.006),k(upper,.006),id==='hermione'?0x75312d:0x336061);
   strip(k(spine,0),k(upper,0),.013,0xd5a55c);
  }
 }
 if(apparition)b.glow(x,y+H*.59,z,.68*H,0x82cfff,.14);
 // The head has its own local frame, animated gaze and tilted neck.
 const adult=!house&&!elf,thin=['snape','mcgonagall','filch','pince','draco','lupin'].includes(id);
 const faceScale=scaleOfHead(id,elf,house);
 const cheek=thin?.915:id==='peeves'?1.14:id==='neville'||id==='sprout'?1.074:1;
 const faceH=(id==='baron'?1.105:thin?1.035:1)*faceScale,faceW=faceScale*cheek*(id==='baron'?.873:1)/(1+.58*(width-1));
 const headY=chin+.114+.005*sin(phase*2.375)-(elf?.041:0);
 const lookSide=(id==='nick'?.15:.094)*sin(phase*.91)+.043*cos(phase*1.62);
 const tilt=id==='nick'?.49+.27*sin(phase):id==='luna'?.157:.038*sin(phase*.806);
 const pitch=read?.23+.073*sin(phase*1.37):elf?-.19:atTable?-.144*sip:.045*cos(phase*1.23);
 const cs=cos(lookSide),ss=sin(lookSide),ct=cos(tilt),st=sin(tilt),cp=cos(pitch),sp=sin(pitch);
 function ht(u,v,w){
  const py=v*faceH*cp-w*faceScale*sp,pz=v*faceH*sp+w*faceScale*cp;
  const px=u*faceW*ct-py*st;
  return [offX+px*cs+pz*ss-(id==='nick'?.066:0),headY+py*ct+u*faceW*st,neckZ+pz*cs-px*ss];
 }
 function facet(a,u,v,w,col){face(ht(...a),ht(...u),ht(...v),ht(...w),col)}
 function line(a,d,w,col){strip(ht(...a),ht(...d),w*faceScale,col)}
 function bead(u,v,w,r,h,d,c,n=4){orb(...ht(u,v,w),r*faceScale,h*faceScale,d*faceScale,c,n)}
 // Each head section carries its own contour and value. The eye sockets,
 // cheekbones, chin and hairline share colours across adjoining triangles.
 const rings=near?16:10;
 const faceRows=near?[
  [-.131,.022,.023,.049,.51],[-.121,.048,.052,.038,.79],[-.103,.064,.067,.031,.96],
  [-.083,.077,.079,.021,.92],[-.058,.089,.092,.012,.93],[-.031,.1,.103,.005,1],
  [-.012,.101,.103,.002,.96],[.004,.098,.103,-.001,.875],[.021,.101,.108,-.001,1],
  [.044,.106,.111,-.003,.96],[.076,.106,.108,-.004,.76],[.115,.087,.097,-.01,.86],
  [.141,.048,.052,-.008,.96],[.148,0,0,0,.965]
 ]:[[-.123,.038,.036,.028,.66],[-.081,.074,.084,.015,.94],[-.018,.099,.107,0,1],[.047,.107,.111,-.003,.94],[.121,.082,.087,-.002,.83],[.146,0,0,0,.9]];
 let last=null,tones=null;
 for(const [v,w,d,c,value] of faceRows){
   // The hair cap is closed over this area. Retain the full scalp on bald heads.
   if(v>.122&&!elf&&style!=='thin')break;
   const shades=[];
   const row=ring(rings,t=>{
    const a=sin(t),u=cos(t);
    const front=clamp(u*1.3),side=Math.abs(a);
    const blush=apparition?0:clamp(1-Math.abs(v+.031)*29)*clamp(1-Math.abs(side-.56)*2)*front;
    const flesh=skin-Math.round(blush*(skin===brown?9:21))*256-Math.round(blush*(skin===brown?5:16));
    const lift=v<-.091?value:value+(.92-value)*(1-front);
    const k=lift*(.83+.15*u+.129*a)-.115*front*clamp(1-Math.abs(v-.004)*64)*clamp(1-Math.abs(side-.34)*4);
    shades.push(lighten(flesh,k));
    return ht(a*w,v,c+d*(u>0?u+.25*u*a*a:u));
   });
   if(last)for(let i=0;i<rings;i++){
    const j=(i+1)%rings;
    surface(row[i],row[j],last[j],last[i],shades[i],shades[j],tones[j],tones[i]);
   }
   last=row;tones=shades;
 }
 const blink=clamp((.997-cos(phase*1.84))/.023,.043,1);
 const glance=.0021*sin(phase*1.34),eyebrow=lighten(hair,id==='draco'||id==='luna'?.59:.8);
 const stern=['draco','mcgonagall','snape','baron','filch','pince','crabbe'].includes(id);
 const mouthY=-.081,lip=apparition?0x678eaa:skin===brown?0x492524:woman?0xac554e:0x985746;
 for(const s of sleeves){
  const ex=s*(elf?.049:.037),ey=elf?-.004:.003,ez=elf?.108:.102;
  if(elf){
    const a=[s*.068,.071,0],d=[s*.247,.107,.007],e=[s*.184,-.062,.021],f=[s*.093,-.063,.009];
    facet(a,d,e,f,lighten(skin,.93));
    facet([s*.097,.042,.011],[s*.218,.082,.018],[s*.151,-.066,.024],[s*.099,-.039,.025],0xad725b);
    facet([s*.071,.069,-.02],d,[s*.165,.056,.035],[s*.1,.023,.029],lighten(skin,1.12));
  }else if(near){
    const ear=(t,r)=>ht(s*(.103+r*(.012*sin(t)+.003*cos(t))),-.018+.029*r*cos(t),.011-.009*sin(t)*r);
    const front=ht(s*.102,-.018,.014),back=ht(s*.103,-.018,-.014),shade=lighten(skin,.66);
    for(let j=0;j<8;j++){
     const t=j*PI/4,u=t+PI/4,k=lighten(skin,.94+.105*cos(t)),m=lighten(skin,.94+.105*cos(u));
     const a=ear(t,1),d=ear(u,1),c=ear(u,.62),f=ear(t,.62);
     surface(a,d,c,f,k,m,shade,shade);
     surface(a,d,back,back,k,m,shade,shade);
     surface(f,c,front,front,shade,shade,lighten(skin,.81),shade);
    }
  }
  if(elf){
    bead(ex,ey,ez-.012,.037,.038,.028,0xf6ede2,6);
    bead(ex,ey,ez+.012,.022,.027*blink,.013,eye,6);
    bead(ex,ey,ez+.027,.011,.014*blink,.003,0x12141a);
    bead(ex-.008,ey+.009,ez+.031,.005,.005,.004,0xfff7e6);
  }else{
   // Follow the curvature of the socket from tear duct to outer corner.
   const w=id==='baron'?.022:id==='trelawney'?.027:id==='luna'?.022:woman?.0197:.0187;
   const op=(id==='trelawney'?.014:id==='luna'?.011:woman?.0088:.0077)*blink;
   const base=(a,r,z=0)=>[ex+s*w*a,ey+r*op+.00135*a,ez-.0058*a-.0032*a*a+z];
   const inner=base(-1,-.1),outer=base(1,.07);
   const high=base(0,1,.001),lower=base(0,-.83,.001);
   const irisX=ex+glance,irisR=id==='trelawney'?.011:woman?.0076:.0072;
   if(near){
    const upperIn=base(-.54,.8,.001),upperOut=base(.53,.76,.001);
    const lowerIn=base(-.55,-.63,.001),lowerOut=base(.52,-.6,.001);
    facet(inner,upperIn,high,lowerIn,0xd7c9b8);
    facet(lowerIn,high,lower,lowerIn,0xefdccc);
    facet(high,upperOut,lowerOut,lower,0xf2e2cf);
    facet(upperOut,outer,lowerOut,upperOut,0xcbbdaf);
    const iris=(r,k,col)=>{
     for(let j=0;j<8;j+=2){
      const v=i=>{
       const x=cos(i*PI/4)*r,y=sin(i*PI/4)*r;
       return [irisX+x,ey+y*blink,ez-s*x*.29+k];
      };
      facet([irisX,ey,ez+k],v(j),v(j+1),v(j+2),j<4?lighten(col,.69):col);
     }
    };
    iris(irisR,.0035,eye);iris(irisR*.58,.0045,0x15151a);
    if(blink>.7)line([irisX-.0035,ey+.0026,.111],[irisX-.0011,ey+.0026,.111],.0025,0xfffaf6);
    const lid=skin===brown?0x39201c:0x59312a;
    line(inner,upperIn,.0016,lid);line(upperIn,high,.0024,lid);
    line(high,upperOut,.0026,lid);line(upperOut,base(1.08,.1,.001),woman?.003:.002,lid);
    line(lowerIn,lower,.0014,lighten(skin,.73));line(lower,lowerOut,.0014,lighten(skin,.73));
    line(base(-.58,1.26,.003),base(.28,1.43,.003),.0013,lighten(skin,.69));
   }else{
    facet(inner,high,outer,lower,0xd9cbbb);
    facet(base(0,.94,.003),base(.43,.03,.003),base(0,-.78,.003),base(-.4,.03,.003),0x2e2123);
    line(inner,high,.0025,eyebrow);line(high,outer,.0025,eyebrow);
   }
  }
  const by=elf?.045:.024+sin(phase*1.44)*.0015+(!stern&&s===1?.0018:0);
  const v1=[s*.015,by-(stern?.007:0),.109],v2=[s*.044,by+.004,.104],v3=[s*.067,by+.001,.092];
  const brow=adult&&!woman?.008:.0056;
  facet(v1,v2,[v2[0],v2[1]+brow*.86,v2[2]],[v1[0],v1[1]+brow,v1[2]],eyebrow);
  facet(v2,v3,[v3[0],v3[1]+.0011,v3[2]],[v2[0],v2[1]+brow*.86,v2[2]],lighten(eyebrow,1.08));
  if(near&&hair===copper)for(let i=0;i<7;i++){
   const xx=s*(.024+i*.0072),yy=-.025+.005*sin(i*2.5+seed);
   const z=.109-.05*xx-.021*(xx/.07)**2;
   line([xx,yy,z],[xx+.0018,yy,z],.0017+(i%3)*.0003,0xb47a52);
  }
  if(spectacles.has(id)){
    const round=id==='trelawney'?.038:id==='mcgonagall'?.029:id==='dumbledore'?.027:.031;
    const n=near?18:10,wire=id==='dumbledore'?0xcc902e:id==='percy'?0x957149:0x342635;
    const oy=id==='dumbledore'?-.02:0;
    const lens=(j,r)=>{
      const t=j*TAU/n,xx=sin(t)*r,yy=cos(t)*r;
      return [ex+xx,ey+oy+yy*(id==='mcgonagall'||id==='dumbledore'?.74:1),.12-s*xx*.26];
    };
    for(let j=0;j<n;j++){
      if(id==='dumbledore'&&cos((j+.5)*TAU/n)>.25)continue;
      facet(lens(j,round),lens(j+1,round),lens(j+1,round-.0032),lens(j,round-.0032),j<n*.18?lighten(wire,1.6):wire);
    }
    if(id==='dumbledore')line([ex-round,ey+oy+.005,.127],[ex+round,ey+oy+.005,.113],.0035,wire);
    if(s===-1)line([-.015,ey+.006+oy,.128],[.015,ey+.006+oy,.128],.0035,wire);
    if(near)shaft(ht(s*(round+.037),ey+.004+oy,.12-round*.26),ht(s*.106,.023,.003),.0022,wire,4);
   }
 }
 // Bridge, tip and nostrils share one profile so the nose stays visible in side views.
 const length=elf?.188:id==='snape'||id==='dumbledore'?.153:woman?.127:.137;
 const tipY=elf?-.084:thin?-.049:-.043;
 for(const s of sleeves){
  const brow=ht(0,.019,.108),ridge=ht(0,tipY+.011,length-.003);
  const side=ht(s*.012,tipY+.008,.109),point=ht(0,tipY,length);
  const wing=ht(s*.017,tipY-.002,.112),base=ht(0,tipY-.01,.115);
  const lit=lighten(skin,s<0?.818:.99);
  surface(brow,ht(s*.009,.01,.1),side,ridge,skin,lighten(skin,.79),lit,lighten(skin,1.06));
  surface(ridge,side,wing,point,lighten(skin,1.06),lit,lighten(skin,.88),skin);
  surface(point,wing,ht(s*.011,tipY-.009,.106),base,skin,lighten(skin,.86),lighten(skin,.49),lighten(skin,.72));
  if(!elf){
   if(near)line([s*.005,tipY-.007,.122],[s*.011,tipY-.006,.116],.0019,lighten(skin,.5));
   const smile=id==='peeves'?.012:stern?-.002:id==='ron'||id==='ginny'||id==='luna'?.005:.0028;
   const mid=ht(0,mouthY,.105),corner=ht(s*.026,mouthY+smile,.099);
   const curve=ht(s*.011,mouthY+.0005,.105);
   surface(mid,ht(s*.007,mouthY+.0048,.104),corner,curve,lip,lighten(lip,1.17),lighten(lip,.86),lip);
   surface(mid,corner,ht(s*.012,mouthY-.004,.103),ht(0,mouthY-.005,.104),lighten(lip,.96),lip,lighten(lip,1.22),lighten(lip,1.32));
   strip(mid,curve,.0016,lighten(lip,.64));strip(curve,corner,.0013,lighten(lip,.69));
  }
 }
 if(elf)line([-.022,-.098,.095],[.022,-.098,.095],.0041,lip);
 // A cap follows the hairline. Separate swept locks move with the head.
 const long=['curls','locks','long','bob','braids'].includes(style);
 const texture=style==='curls'?.027:style==='wild'?.014:style==='crop'?.008:.01;
 const n=near?18:12,extent=style==='long'?id==='luna'||id==='dumbledore'?.536:.369:style==='locks'?.314:style==='bob'?.169:style==='curls'?.221:.091;
 const hairBase=lighten(hair,id==='dumbledore'?.9:1);
 const strand=(rows,w,c)=>{
   // Tapered ribbons share a lit keel, with a softer root and darker end.
   const shade=lighten(c,.69);
   let previous;
   for(let i=0;i<rows.length;i++){
    const [u,v,z,r=1]=rows[i],t=i/(rows.length-1);
    const a=ht(u-w*r,v,z),d=ht(u,v,z+w*r*.47),e=ht(u+w*r,v,z);
    const highlight=lighten(c,.91+.48*sin(t*PI));
    if(previous){
     surface(previous[0],previous[1],d,a,shade,previous[3],highlight,shade);
     surface(previous[1],previous[2],e,d,previous[3],c,c,highlight);
    }
    previous=[a,d,e,highlight];
   }
 };
 if(!elf){
  const point=(t,i,k)=>{
   const rough=texture*(.85+.45*cos(13*t+seed));
   const a=sin(t),f=cos(t),edge=clamp((f-.26)*2.2),base=(style==='thin'?.116:.066)+rough*(.24+sin(i*2.414));
   const loose=long&&style!=='braids';
   const nape=loose?-extent*(.93+.09*sin(i*3.9+seed)):-.012+.063*f+.008*sin(i*4+seed);
   const length=nape*(1-edge)+base*edge;
   if(k===0)return ht(0,.153+texture,-.013);
   const scale=k===1?.796:k===2?1.055:1.066;
   const tail=k===4?1:k===3?.26:0;
   const lower=loose?tail*(1-edge):0;
   const rr=rough+(1.0+lower*.42)*.112;
   const taper=loose?1:1-tail*.22*(1-edge);
   const yy=k===1?.123+rough:k===2?.074+rough:k===3?.056+tail*(length-.056):length;
   return ht(a*scale*rr*taper+lower*.012*sin(phase*1.7+i),yy,scale*f*(.123+rough)*taper-.014-lower*.033);
  };
  let last=ring(n,(t,i)=>point(t,i,0));
  for(let k of near?[1,2,3,4]:[1,2,4]){
   let now=ring(n,(t,i)=>point(t,i,k));
   if(style==='thin'){
    for(let i=0;i<n;i++)if(cos((i+.5)*TAU/n)<.07&&k>1)face(last[i],last[(i+1)%n],now[(i+1)%n],now[i],hairBase);
   }else band(last,now,lighten(hairBase,k===1?1.17:k===4?.88:1),.21,.135);
   last=now;
  }
  if(style==='bun')bead(0,.042,-.121,.075,.079,.078,hair,7);
  if(style==='curls'){
   // Helical, overlapping locks, each offset from its neighbours. The
   // underlying cap carries the rear volume even in the lower detail tier.
   for(const s of sleeves)for(let j=0;j<(near?5:3);j++){
    const rows=[],count=near?11:7,offset=seed+s*j*1.39;
    const len=.303+.051*sin(offset)+.017*j;
    for(let k=0;k<=count;k++){
     const u=k/count,angle=u*14+offset;
     const out=Math.sin(PI*u)*.023+.052*u+.014*sin(angle);
     const x=s*(.058+.013*j+out);
     const y=.13-len*u;
     const z=.08+.018*cos(angle)+.021*sin(PI*u)-.009*j;
     rows.push([x,y,z,k===count?.025:k?1.12-.22*u:.44]);
    }
    strand(rows,.019+.005*(j%2),lighten(hair,.87+.23*sin(offset)));
   }
  }
  if(['wild','part','swept','short','crop','curls'].includes(style)){
   const number=style==='crop'?3:style==='wild'?10:7;
   const dir=id==='george'||id==='draco'?-1:1;
   for(let i=0;i<number;i++){
    const u=(i/(number-1)-.5)*.195,v=.1+texture*(.49+.57*sin(i*4+seed));
    const lean=style==='wild'?.026*cos(i*4+seed):.025*dir;
    const depth=.127-.41*Math.abs(u);
    const end=style==='wild'?.03+.04*sin(i*3.72+seed)**2:style==='swept'?.033+.051*(.5+.5*cos(i*.75)):.067+.012*sin(i*2.1);
    strand([[u*.56-lean,.141+texture*.27,depth*.56,.6],[u-.49*lean,v,depth*.95],[u,end+.019,depth,.86],[u+lean*.55,end+.005,depth*.976,.48],[u+lean,end,depth*.9,.04]],.021,lighten(hair,.93+.14*cos(i*1.7+seed)));
   }
  }
  if(long&&style!=='curls')for(const s of sleeves){
   const locks=style==='locks'||style==='braids'?4:3;
   for(let j=0;j<(near?locks:1);j++){
    const len=style==='braids'?.329:extent*(1-j*.117);
    const dx=(style==='locks'?.013:.016)*j,wind=.009*sin(wave*1.71+s+j);
    strand([[s*(.04+dx),.126,.069,.6],[s*(.073+dx),.084,.086],[s*(.086+dx),.044,.081],[s*(.094+dx)+wind,-.038,.062],[s*(.116+dx)+wind,-len*.68,.084,.81],[s*(.121+dx)+wind,-len*.88,.103,.62],[s*(.109+dx)+wind,-len,.116,.05]],style==='locks'?.014:.019,lighten(hair,.88+.16*sin(j*3.51+s)));
   }
  }
 }
 if(elf){
  const fabric=dobby?0xb44639:0x426098;
  const cap=(yy,r)=>ring(near?16:10,(t,i)=>ht(sin(t)*r*(i%2?.974:1),yy,cos(t)*r));
  band(cap(.075,.161),cap(.058,.164),dobby?0xe4b135:0x93b5de);
  band(cap(.146,.119),cap(.075,.161),fabric,.23,.15);
  band(cap(.188,.068),cap(.146,.119),fabric,.24,.17);
  band(cap(.196,.001),cap(.188,.068),fabric);
  if(dobby){
   bead(0,.203,0,.021,.03,.021,0xe4b135);
   for(let i=0;i<4;i++){
    const u=i*.057-.081,v=.092+.032*(i%2),w=.148-.45*Math.abs(u)-.015*(i%2);
    bead(u,v,w,.023,.024,.013,[0xf0b515,0x73bfbd,0xf9d991,0x9967a5][i],5);
    if(near)bead(u-.004,v+.01,w+.011,.005,.005,.005,0xfff3c4)
   }
  }
 }
 if(id==='harry'){
   const a=[-.008,.089,.108],c=[.012,.063,.11],d=[-.002,.064,.111],e=[.012,.041,.11];
   line(a,c,.0039,0x9d4e39);line(c,d,.0039,0x9d4e39);line(d,e,.0039,0x9d4e39);
 }
 if(id==='luna'){
   for(const s of sleeves){
    line([s*.119,-.024,.076],[s*.127,-.092,.119],.0051,gold);
    bead(s*.127,-.1,.121,.012,.021,.012,0xcd354e);
    bead(s*.127,-.077,.119,.012,.009,.013,0x549754);
   }
   shaft(ht(.112,-.024,.061),ht(.193,.27,-.09),.008,0x9b5e37,5);
 }
 if(id==='hagrid'||id==='dumbledore'||id==='flitwick'||id==='nick'){
  const length=id==='dumbledore'?.616:id==='hagrid'?.322:.181;
  const radius=id==='hagrid'?.15:id==='dumbledore'?.125:.084;
  for(let j=0;j<(near?11:6);j++){
   const u=(j/(near?10:5)-.5)*2,r=radius*u,edge=Math.abs(u),len=length*(1-.29*edge+.056*sin(3*j));
   const col=lighten(hair,.88+.15*cos(j*1.72));
   strand([[r*.84,-.075+.052*edge,.097-.07*edge,.7],[r,-.127,.131-.053*edge],[r*.87,-len*.75-.062,.172,.87],[r*.62+.022*sin(phase+j),-len,.188,.03]],radius*.23,col);
  }
  for(const s of sleeves)strand([[s*.011,-.064,.117,.84],[s*.04,-.076,.122],[s*.063,-.096,.129,.52],[s*.074,-.113,.125,.02]],.032,hair);
 }
 if(id==='dumbledore'||id==='mcgonagall'||id==='sprout'||id==='peeves'||id==='pomfrey'){
   const wizard=id==='dumbledore'||id==='mcgonagall',r=id==='sprout'?.286:id==='pomfrey'?.133:.218;
   const cloth=id==='mcgonagall'?0x122a23:id==='pomfrey'?0xffefe4:id==='sprout'?0x997045:coatColor(id);
   const hatR=(v,r,dx=0,dz=0,cr=.0)=>ring(near?16:9,t=>ht(dx+r*sin(t),v+cr*.013*sin(3*t+seed),dz+r*cos(t)));
   let brim=hatR(.084,r,0,0,1);
   band(brim,hatR(.073,r*.992,0,0,1),lighten(cloth,.69));
   band(hatR(.106,.145),brim,lighten(cloth,1.13));
   band(hatR(.137,.141),hatR(.103,.146),wizard?0x9f703e:clothes);
   band(hatR(.143,.139),hatR(.137,.141),wizard?gold:trim);
   let last=hatR(.143,.139);
   for(const [yy,w,dx,dz] of id==='peeves'?[[.163,.11,.003,0],[.254,.094,.007,0],[.289,.057,.015,.01],[.297,0,.02,0]]:wizard?[[.228,.103,.008,-.018],[.316,.067,-.006,-.046],[.367,.037,.028,-.071],[.377,.001,.114,-.079]]:[[.187,.106,.014,-.009],[.207,.031,.009,.001],[.209,0,0,0]]){
    const now=hatR(yy,w,dx,dz);band(now,last,cloth,.27,.046);last=now;
   }
   if(id==='peeves'){
    bead(.02,.309,0,.023,.023,.023,gold,5);
    for(let i=0;i<7;i++){
     const t=TAU*i/7;
     bead(.211*sin(t),.053,.211*cos(t),.014,.022,.014,0xffb73f)
    }
   }
   if(wizard)bead(.036,.121,.141,.016,.024,.013,id==='mcgonagall'?0x30b289:0x8be4ee);
 }
 // Features specific to an individual sit on the body, separate from the
 // rotating head. Keep the larger silhouettes in the second detail tier.
 if(id==='hagrid'){
  // Deep, bulging coat pockets and a battered pink umbrella (I.4).
  for(const s of sleeves)for(let k=0;k<2;k++){
   const u=s*(k?.115:.099),v=(k?1.19:.737)+rise,w=k?.141:.155;
   const edge=w-.056;
   face([u-s*.068,v+.059,w],[u+s*.064,v+.059,edge],[u+s*.055,v-.075,edge+.028],[u-s*.065,v-.076,w+.046],0x71452d);
   face([u-s*.068,v+.059,w],[u+s*.064,v+.059,edge],[u+s*.056,v+.023,edge+.023],[u-s*.065,v+.011,w+.045],0x865335);
   if(near){
    strip([u-s*.061,v+.01,w+.047],[u-s*.061,v-.072,w+.049],.005,0x9f7246);
    orb(u,v+.016,w+.01,.009,.009,.009,0xc59454,4)
   }
  }
  if(!atTable){
   const a=[.111,.825+rise,.131],e=[.142,1.036+rise,.16];
   tube(a,e,[[0,.028],[.76,.046],[.82,.048],[.935,.033],[1,.016]],[0xc55c79,0x814854,0xed92a0,0xcc6482],8);
   const mid=[.156,1.133+rise,.156];
   shaft(e,mid,.011,0x764125);
   let prev=mid;
   for(let i=1;i<=6;i++){
    const h=i*PI/6,next=[mid[0]+.033*(1-cos(h)),mid[1]+.032*sin(h),mid[2]];
    shaft(prev,next,.011,0x83422d);prev=next
   }
  }
 }
 if(id==='peeves'){
  // An orange bow tie and a bell-shaped hat (IV.12).
  for(const s of sleeves){
   face([offX,crest+.069,.151],[offX+s*.121,crest+.103,.164],[offX+s*.121,crest+.002,.176],[offX,crest+.033,.17],0xff8219);
   face([offX,crest+.041,.174],[offX+s*.087,crest+.067,.172],[offX+s*.108,crest+.022,.177],[offX,crest+.029,.174],0xd64b0e)
  }
  orb(offX,crest+.042,.183,.034,.036,.029,0xff9723,5)
 }
 if(id==='trelawney'){
  // Silver flecks catch the light along the shawl and bangles (III.6).
  const shawl=(v,r,d,curve)=>ring(near?24:14,(a,i)=>[offX+sin(a)*r,v+cos(a)*curve+.008*sin(5*a),neckZ+d*cos(a)]);
  const mid=shawl(shoulder-.008,.271,.141,.002);
  const fringe=shawl(shoulder-.143,.346,.193,.072);
  band(shawl(shoulder+.024,.097,.102,0),mid,0x62316e,.22,.27);
  band(mid,fringe,0x834784,.26,.24);
  band(fringe,shawl(shoulder-.167,.349,.196,.072),0xb8a4b8,.19,.29);
  if(near){
   for(let i=0;i<fringe.length;i++){
    const [u,v,w]=fringe[i],a=mid[i],c=(i%2?.36:.72);
    const x=u*c+a[0]*(1-c),y=v*c+a[1]*(1-c),z=w*c+a[2]*(1-c);
    face([x-.008,y,z],[x,y+.016,z+.007],[x+.008,y,z],[x,y-.017,z-.007],0xffecdb,1);
    strip([u,v-.022,w],[u+.008*cos(phase),v-.076-.022*sin(i*7),w],.006,0xc6aaad)
   }
   for(let j=0;j<2;j++){
    let prev;
    for(let i=0;i<=14;i++){
     const t=PI*i/14,a=[.177*cos(t),crest+.026-(.157+j*.064)*sin(t),.203-.044*cos(t)**2];
     if(prev)strip(prev,a,.006,j?gold:0xa4e4eb);prev=a
    }
   }
  }
 }
 if(id==='luna'){
  // A necklace of butterbeer corks (V.10).
  let prev;
  for(let i=0;i<=9;i++){
   const t=PI*i/9,a=[.123*cos(t)+offX,crest+.076-.184*sin(t),.135+.063*sin(t)];
   if(prev)strip(prev,a,.006,0x46392d);
   if(i&&i<9)frustum(a[0],a[1]-.021,a[2],.012,.015,.037,i%2?0xc38c52:0xe5ae6f,5);
   prev=a
  }
 }
 if(id==='baron'){
  // Long angular face, silver-stained robes (I.7) and penitential chains (VII.31).
  for(let j=0;j<15;j++){
   const u=PI*j/14,c=.166*cos(u),d=crest-.319*sin(u),z=.164+.035*sin(u);
   let prev;
   for(let i=0;i<7;i++){
    const a=TAU*i/6;
    const point=[c+(j%2?.015:.028)*cos(a),d+.041*sin(a),z+(j%2?.019:.002)*cos(a)];
    if(prev)strip(prev,point,.009,j%2?0x86adbe:0xcce9f0);
    prev=point
   }
  }
  if(near)for(let i=0;i<21;i++){
   const u=-.065+.042*sin(2.54*i),v=.779+rise-.411*(i/20)**1.74;
   const z=.177-.015*sin(i*.61)+.03*(i/20);
   face([u-.009,v,z],[u,v+.009,z],[u+.01,v,z],[u,v-.023-.052*cos(i)**4,z],i%3?0xc0dce7:0xe6fcff)
  }
 }
 if(id==='sprout'||id==='pomfrey'){
  const herb=id==='sprout',cloth=herb?0x6f5834:0xf9f3e7;
  face([-.121,waist,.146],[.121,waist,.146],[.162,.452,.193],[-.162,.452,.193],cloth);
  face([-.121,waist,.146],[.121,waist,.146],[.106,crest+.019,.174],[-.106,crest+.019,.174],cloth);
  for(const s of sleeves)strip([s*.09,crest,.175],[offX+s*.097,neckY,.1],.021,cloth);
  if(herb){
   for(let i=0;i<6;i++){
    const u=.067*cos(i*3),v=.816+.043*sin(i*5);
    orb(u,v,.172,.023,.032,.012,0x493526,4);
   }
  }
  face([-.107,.854,.187],[.107,.854,.187],[.105,.741,.201],[-.104,.741,.201],lighten(cloth,.88));
  strip([-.11,.858,.189],[.11,.858,.189],.014,herb?0xc9a475:0xb87466)
 }
 if(id==='sinistra'||id==='dumbledore'){
  for(let i=0;i<9;i++){
   const a=(i*2.39996)%(2*PI);
   const u=.148*cos(a),v=waist-.106-.063*i,z=.152+i*.011-.045*Math.abs(cos(a));
   const m=i%2?.017:.024;
   face([u-m*.2,v,z],[u,v+m,z],[u+m*.2,v,z],[u,v-m,z],gold,1);
   face([u-m,v,z],[u,v+m*.21,z],[u+m,v,z],[u,v-m*.21,z],gold,1)
  }
 }
 if(id==='lupin'&&near){
  for(let i=0;i<6;i++){
   const t=i/5,u=-.178+.096*t,v=.513-.023*t,z=.159+.052*t;
   strip([u-.004,v+.008,z],[u+.002,v-.009,z+.002],.004,0xc69864)
  }
 }
 if(id==='filch'&&near){
  // Keys hang from the belt and swing with the stride.
  const bounce=angular*.037+.01*sin(phase);
  let last;
  for(let i=0;i<=14;i++){
   const t=TAU*i/14,u=[.131+.053*sin(t),waist-.047+.067*cos(t),.126+.027*cos(t)];
   if(last)strip(last,u,.009,0x95744c);
   last=u
  }
  for(let i=-1;i<=1;i++){
   const u=.137+i*.021,v=waist-.106,w=.146;
   const a=[u,v,w],e=[u+.026*i+bounce,v-.105+.023*i,w+.021];
   shaft(a,e,.007,0xbf9852);
   block(e[0]+.01,e[1]+.011,e[2],.029,.026,.012,0xe0c076)
  }
 }
 if(id==='nick'){
  const ruff=(v,r)=>ring(near?36:18,(t,i)=>[offX+r*sin(t),v+.025*(i%2),neckZ+r*cos(t)]);
  band(ruff(1.382+rise,.107),ruff(1.36+rise,.209),0xcbf5fb,.12,.32);
  band(ruff(1.36+rise,.209),ruff(1.312+rise,.183),0x94bcd2,.12,.31);
  band(ruff(1.312+rise,.183),ruff(1.288+rise,.105),0x7faabb,.16,.24)
 }
 if(near){
  if(id==='trelawney'||id==='dumbledore')for(let i=0;i<13;i++){
   const zz=.169+.015*sin(PI*i/12),d=.163*cos(PI*i/12);
   const h=crest-.139*sin(PI*i/12);
   const r=i===6?.024:.011;
   orb(d,h,zz,r,r*1.41,r,id==='trelawney'&&i%2?0x45baa9:steel,4);
  }

  if(id==='colin'){
   for(const s of sleeves)strip([s*.093,neckY,.097],[s*.076,1.122,.19],.013,0x473020);
   block(0,1.104,.187,.209,.125,.088,0x302a26);
   shaft([0,1.104,.228],[0,1.104,.257],.048,0xc7b89b,9);
   orb(0,1.104,.256,.037,.037,.021,0x2b405d,6);
  }
 }
}
function coatColor(id){return look[id][5]||0x372557}
