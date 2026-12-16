import {inReach,hitCup} from './portkey.js?v=e99055d1f7e2';
import {detailAt} from './details.js?v=e99055d1f7e2';
import {gestures} from './gestures.js?v=e99055d1f7e2';
import {follow} from './follow.js?v=e99055d1f7e2';
import {Mesh} from './mesh.js?v=e99055d1f7e2';
import {buildZone} from './structure.js?v=e99055d1f7e2';
import {measure,prepare} from './measured.js?v=e99055d1f7e2';
import {createTracker} from './residents.js?v=e99055d1f7e2';
import {createMap} from './marauders.js?v=e99055d1f7e2';
import {veiled,bookVisible} from './parchment.js?v=e99055d1f7e2';
import {PI,TAU,clamp} from './mesh.js?v=e99055d1f7e2';
import {prepareSeason} from './modelbank.js?v=e99055d1f7e2';
import {createScene,angle} from './scene.js?v=e99055d1f7e2';
import {layout,labelFloor,tunnels,offsite,throughArch,reverseArrival} from './plan.js?v=e99055d1f7e2';
import {mouth,floorDepth} from './willow.js?v=e99055d1f7e2';
import {artifacts} from './magic.js?v=e99055d1f7e2';
import {createSoundscape} from './soundscape.js?v=e99055d1f7e2';
import {secretPose} from './secrets.js?v=e99055d1f7e2';
import {createLetters,deskNotes,deskMessage,deskIndex,houseLetter} from './letters.js?v=e99055d1f7e2';
import {timetable,schedules,residentLine} from './residents.js?v=e99055d1f7e2';

const {cos,sin,hypot,atan2,abs}=Math;
const seasons={winter:'Зима',spring:'Весна',summer:'Лето',autumn:'Осень'};
const climates={auto:'По сезону',clear:'Ясно',snow:'Снег',rain:'Дождь',fog:'Туман',storm:'Гроза'};
const forecast={winter:'fog snow clear snow clear snow',spring:'rain fog clear rain clear rain',summer:'clear clear clear storm clear clear',autumn:'fog rain clear fog rain storm'};
const clock=h=>[Math.floor(h)%24,Math.floor(h*60+1e-6)%60].map(k=>('0'+k).slice(-2)).join(':');
const outside=m=>m.type==='out'||m.type==='house';
const stage=m=>m.remote?m.remote:m.id==='tunnel'?'Под корнями':outside(m)?'Окрестности':m.type==='ramp'?(m.underground?'Тайный ход':'Лестница'):labelFloor(m.f);
const hint={
  history:['Урок истории магии','Профессор Бинс рассказывает о восстаниях гоблинов. Зачаруйте перо, чтобы оно вело конспект, пока вы слушаете.'],
  astronomy:['Наблюдение за небом','Рассмотрите небесную сферу. Поверните её и проследите, как планеты перемещаются относительно звёзд. Сравните небо в полдень и в десять вечера.'],
  greenhouse:['Мандрагоры','Сначала наденьте защитные наушники. Сравните листья и проследите, как растение реагирует на прикосновение. Оставьте корень в горшке.'],
  divination:['Хрустальный шар','Посмотрите на туман внутри шара. Дождитесь, пока контуры изменятся, и попробуйте различить в них знакомые фигуры.'],
  pitch:['Тренировка ловца','Проследите за золотым снитчем после выпуска. Куда он свернёт после первого взмаха крыльев?'],
  paddock:['Знакомство с гиппогрифом','Хагрид просит остановиться на расстоянии, спокойно поклониться и дождаться ответного поклона.']
};
const chooser=(name,items,value)=>`<select data-field="${name}" aria-label="${{season:'Время года',weather:'Погода',speed:'Ход времени',pace:'Скорость ходьбы',sensitivity:'Чувствительность обзора'}[name]}">${Object.entries(items).map(([key,val])=>`<option value="${key}" ${key==value?'selected':''}>${val}</option>`).join('')}</select>`;
const paces={'1.4':'Спокойно · 1,4 м/с','1.7':'Бодро · 1,7 м/с','3.65':'Бег · 3,65 м/с'};
const escapeHtml=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
export async function prepareWalk(){
 const loading=prepareSeason('winter');
 if(!loading)return;
 // Keep the loading screen responsive. Missing assets fall back to ordinary meshes.
 let timeout;
 await Promise.race([loading,new Promise(r=>{timeout=setTimeout(r,1500)})]);
 clearTimeout(timeout)
}
export function startWalk(host,initial,bridge){
 const {icon,R,P,special,departments}=bridge;
 const btn=(act,label,glyph='',cls='')=>`<button type="button" class="wc-btn ${cls}" data-w="${act}">${glyph?icon(glyph,19):''}<span>${label}</span></button>`;
 const plan=layout(R,()=>host.clientWidth/host.clientHeight||1), aborter=new AbortController();
 const on=(el,k,cb,opt={})=>el.addEventListener(k,cb,{...opt,signal:aborter.signal});
 const get=s=>host.querySelector(s);
 const t={hour:9.2,day:0,sec:0,season:'winter',weather:'clear',daylight:1};
 const view=new URLSearchParams(location.search).get('view');
 if(initial==='hall'&&view==='banquet')t.hour=18.7;
 if(initial==='willow'&&Object.hasOwn(seasons,view))t.season=view;
 let speed=1,climate='auto',annual=true,lit=false,used={},routeId=null,zoom=1.12,open='',people=[],person=null,object=null,action='',lesson=null;
 let descent=null;
 let exitId=null,whoId='',fullRoute=false,followStamp=-1,goal=null,pace=1.7,oldSpeed=1,lastSeason='',lastPath=null;
 const track=createTracker(plan,P);
 const barrier=plan.zone('seventh').doors.find(d=>d.other(plan.zone('seventh')).id==='inner');
 function unlock(opened=true){plan.revealed=opened;barrier.closed=!opened}
 unlock(false);
 for(const d of plan.doors)if(d.finish)d.closed=true;
 const gateNames={fruit:'Пощекотать грушу',portrait:'Сказать «Капут драконис»',stone:'Сказать «Чистая кровь»',
   witch:'Произнести «Диссендиум»',knocker:'Ответить бронзовому орлу',griffin:'Сказать «Лимонный шербет»',
   oak:'Усыпить Пушка и открыть люк',pipe:'Открыть вход у раковины',serpent:'Заговорить со змеями',arras:'Отодвинуть гобелен'};
 function openGate(next){
   if(p.m.id==='seventh'&&next==='requirement'){
     unlock();guide('requirement');notify('На каменной стене проступила дверь.');return true
   }
   if(p.m.id==='cabinet'&&next==='borgin'){
     guide(next);notify('Пройдите сквозь шкаф в лондонскую лавку.');return true
   }
   const d=p.m.gates?.[0];
   if(!d||next&&special[p.m.id]?.[0]!==next)return false;
   if(d.closed){d.closed=false;d.openedAt=t.sec}
   lastHud='';lastPath=null;
   p.yaw=atan2(d.x-p.x,d.z-p.z);p.pitch=.034;
   if(next)guide(next);
   if(d.finish==='fruit')used.pear=t.sec;
   ambient.cue('gate',d);
   for(const [i,h] of [329,494,659].entries())bridge.tone(h,.034,1,.122*i);
   notify(({fruit:'Груша превращается в ручку. За картиной открывается кухня.',portrait:'Портрет отворился. Впереди гостиная Гриффиндора.',witch:'За статуей открылся проход.',knocker:'За дверью лестница в башню Когтеврана.',oak:'Люк открыт. Спуск ведёт к дьявольским силкам.',pipe:'Открылась труба. Спуск ведёт под озеро.',arras:'За гобеленом виден потайной проход.'})[d.finish]||'Проход открыт.');
   return true
 }
 const coarse=matchMedia('(any-pointer:coarse), (max-width:700px), (max-height:520px), (max-width:1024px) and (orientation:portrait)');
 const touch=()=>coarse.matches||navigator.maxTouchPoints>0;
 let handed=false,sense=1;
 try{
   handed=localStorage.getItem('castle.pad.right')==='true';
   const oldPace=localStorage.getItem('castle.walkSpeed');
   if(Object.hasOwn(paces,oldPace))pace=+oldPace;
   const n=Number(localStorage.getItem('castle.pan'));
   if([.65,1,1.36].includes(n))sense=n
 }catch{}
 let automatic=false,lookFreeUntil=0,stuck=0,quickItems=[];
 let kb=new Set(),frameId,disposed=false,last=0,lastHud='',lastMain='',displayId,wasZone,p;
 let desk=[],note=null,letterEnd=0;
 const tv=!!document.documentElement?.dataset?.castleStart;
 const prefs=document.documentElement?.dataset||{};
 const saved=(prefs.tvExtras||'').split(',');
 const known=new Set(saved.filter(id=>houseLetter(id)));
 const events={
  meal:{title:'Четыре минуты до ужина',hint:'Проследите за блюдом на кухне и найдите его в Большом зале.',rooms:['kitchen','hall'],next:'К ужину в Большой зал',end:'У четырёх столов на кухне есть двойники этажом выше. Золотая звезда показала, где оказалось то самое блюдо.'},
  echo:{title:'Стук под озером',hint:'В полночь постучите по стеклу в гостиной Слизерина. Сосчитайте ответные круги.',rooms:['slytherin','slytherin'],next:'Постучать ещё раз',end:'На второй стук из глубины пришли три круга. Следом всплыла серебряная ложка.'},
  track:{title:'Следы на развилке',hint:'На зимней тропе найдите следы у камня. Вернитесь в ту же точку весной.',rooms:['forest','forest'],next:'Вернуться весной',end:'Парные отпечатки исчезли со снегом. Цветы повторили их путь к камню.'}
 };
 const solved=new Set(saved.filter(k=>Object.hasOwn(events,k)));
 function shell(msg){if(tv&&window!==parent)parent.postMessage(msg,'*')}
 // Preserve only a named location and the physical camera. A saved pose must
 // still be walkable in this build, after the room has populated its blocks.
 const keepPose=tv&&prefs.tvPacked==='1';
 let poseReady=false,poseStamp=-Infinity,sentPose=null;
 function validCamera(q){
   return Number.isFinite(q.x)&&Number.isFinite(q.z)&&Number.isFinite(q.yaw)&&abs(q.yaw)<=TAU*2&&
     Number.isFinite(q.pitch)&&q.pitch>=-1.22&&q.pitch<=1.39
 }
 function takePose(){
   if(!keepPose||!prefs.tvPose)return null;
   const raw=prefs.tvPose;
   delete prefs.tvPose;
   try{
     if(typeof raw!=='string'||raw.length>512)return null;
     const q=JSON.parse(raw);
     if(typeof q?.id==='string'&&(Object.hasOwn(R,q.id)||q.id==='graveyard')&&plan.zone(q.id)&&validCamera(q))return q;
   }catch{}
   return null
 }
 function savePose(force=false){
   if(!keepPose||!poseReady||disposed||(!force&&t.sec-poseStamp<1)||t.secret||beforeStory||descent||
     (open==='letter'&&t.sec<letterEnd))return;
   if(!displayId||(!Object.hasOwn(R,displayId)&&displayId!=='graveyard')||plan.zone(displayId)!==p.m)return;
   const q=sentPose;
   if(q&&displayId===q.id&&p.x===q.x&&p.z===q.z&&p.yaw===q.yaw&&p.pitch===q.pitch)return;
   poseStamp=t.sec;
   if(!validCamera(p)||plan.allowed(p.m,p.x,p.z)!==p.m)return;
   sentPose={id:displayId,x:p.x,z:p.z,yaw:p.yaw,pitch:p.pitch};
   shell({kind:'castle-pose',pose:sentPose})
 }
 if(keepPose){
   on(window,'pagehide',()=>savePose(true));
   on(document,'visibilitychange',()=>{if(document.hidden)savePose(true)})
 }
 function award(set,key){if(!set.has(key)){set.add(key);shell({kind:'castle-extra',key})}}
 const ambient=createSoundscape({enabled:tv&&prefs.tvAudio!=='0'});
 let parked=false;
 function listenForSound(e){if(!parked&&!document.hidden&&!e.repeat&&e.isTrusted)ambient.unlock()}
 for(const e of ['keydown','pointerdown','pointerup','click'])on(window,e,listenForSound,{capture:true});
 on(window,'pagehide',ambient.pause);on(window,'pageshow',()=>{if(!parked&&!document.hidden)ambient.resume()});
 const mail=createLetters(on,btn,R,done=>{t.mailStars=done;lastHud=''});
 host.innerHTML=`<canvas class="wc-scene" tabindex="0" aria-label="Трёхмерная прогулка по Хогвартсу"></canvas>
 <div class="wc-vignette"></div>
 <div class="wc-head"><button class="wc-title" data-w="place"><small></small><strong></strong><em></em></button>
 <div class="wc-tools">
 <button class="wc-clock" data-w="time" title="Время, погода и сезон" aria-label="Время, погода и сезон"><b></b><span></span></button>
</div></div>
 <div class="wc-nav" hidden>
   <button data-w="map" class="wc-destination" title="Показать на карте"><i aria-hidden="true">↑</i><span></span><b></b></button>
   <button data-w="follow" class="wc-go" aria-pressed="false">Идти</button>
   <button data-w="routeoff" title="Убрать путь" aria-label="Убрать путь">${icon('close',19)}</button>
 </div>
 <button class="wc-zoom" hidden data-w="lens" aria-label="Вернуть обычный масштаб"></button>
 <div class="wc-dot"></div>
 <div class="wc-status" role="status" hidden></div>
 <div class="wc-bottom"><div class="wc-touch-actions"></div><div class="wc-target"></div><div class="wc-local"></div>
 <div class="wc-tips"><span class="wc-pc">W A S D · идти　 ← → · поворот　 Мышь с зажатой кнопкой · обзор　 E · действие</span><span class="wc-mobile">Ведите пальцем по экрану для обзора</span></div></div>
 <div class="wc-pad" role="group" aria-label="Движение. Ведите за центр круга."><i></i>
 <svg viewBox="0 0 112 112" fill="none" aria-hidden="true">
  <circle cx="56" cy="56" r="51" stroke="currentColor" stroke-width=".65"/>
  <circle cx="56" cy="56" r="43" stroke="currentColor" stroke-width="3" stroke-dasharray="1 10.26" opacity=".6"/>
  ${[0,90,180,270].map(a=>`<path transform="rotate(${a} 56 56)" d="M56 3l5 11-5-3-5 3z" fill="currentColor"/>`).join('')}
 </svg><span>Движение</span></div>
 <div class="mm-host" hidden role="dialog" aria-modal="true" aria-label="Карта Мародёров"></div>
 <section class="wc-sheet" hidden role="dialog" aria-label="Прогулка" aria-modal="true"><div class="wc-book">
 <div class="wc-booktop"><h2></h2><button data-w="close" class="round" aria-label="Закрыть">${icon('close',20)}</button></div>
 <div class="wc-paper"></div></div></section>`;
 const canvas=get('.wc-scene'),scene=createScene(canvas,plan,R),sheet=get('.wc-sheet'),paper=get('.wc-paper'),pad=get('.wc-pad'),status=get('.wc-status');
 const title=get('.wc-title'),clockBtn=get('.wc-clock'),nav=get('.wc-nav'),local=get('.wc-local'),target=get('.wc-target'),tips=get('.wc-tips');
 const parchment=get('.mm-host'),quickActions=get('.wc-touch-actions'),goBtn=nav.querySelector('.wc-go'),lensBtn=get('.wc-zoom');
 const input=gestures({canvas,pad,on,aim,enabled:()=>!open&&!bridge.busy()&&!disposed,
   updateLens(value,factor){
     zoom=value;if(p)p.fov=value;
     lensBtn.textContent=factor.toFixed(1).replace('.',',')+'×';
     lensBtn.hidden=Math.abs(factor-1)<.07;
   },
   turn(x,y,travel){
     if(!p)return;
     p.yaw=angle(p.yaw+x);p.pitch=clamp(p.pitch+y,-1.22,1.39);
     lookFreeUntil=t.sec+1.65;
     if(travel>65)helpUntil=Math.min(helpUntil,t.sec+2)
   },
   manual:()=>setAuto(false)
 });
 function appearance(){
   host.classList.toggle('wc-touch',touch());host.classList.toggle('wc-right',handed);
   input.speed(sense);
 }
 appearance();
 let viewportWidth=innerWidth,viewportHeight=innerHeight;
 on(window,'resize',()=>{
   if(viewportWidth!==innerWidth||viewportHeight!==innerHeight){
     viewportWidth=innerWidth;viewportHeight=innerHeight;
     appearance();reset();input.resize();lastHud=''
   }
 });
 on(coarse,'change',appearance);
 if(screen.orientation?.addEventListener)on(screen.orientation,'change',()=>{reset();appearance()});
 on(window,'pagehide',reset);on(window,'pageshow',()=>{reset();input.resize()});
 const atlasMap=createMap(parchment,{plan,R,P,special,icon,clock,track,player:()=>p,time:()=>t,guide,stopGuide,travel:jump,
    measure:(...args)=>measure(plan,...args),close,pause(){if(speed){oldSpeed=speed;speed=0}else speed=oldSpeed||1},
    running:()=>speed,pace:()=>pace});
 function survey(){
   if(lastSeason===t.season)return;
   prepare(plan,t,buildZone,Mesh);lastSeason=t.season;lastPath=null
 }
 function map(full=false){
   if(p.m.id==='graveyard'){graveyardPage();return}
   stopStory();scene.resetMeter?.();
   survey();reset();sheet.hidden=true;open='map';parchment.hidden=false;
   atlasMap.start({id:routeId,who:whoId},full||fullRoute);
   bridge.tone(620,.02,.65);bridge.tone(930,.02,.65,.12)
 }
 function stopGuide(){setAuto(false);routeId=null;whoId='';goal=null;fullRoute=false;nav.hidden=true;lastHud='';lastPath=null}
 function guide(id,who='',full=true){
   if(p.m.id==='graveyard'){graveyardPage();return}
   stopStory();
   survey();stopGuide();
   routeId=id||null;whoId=who||'';fullRoute=full;followStamp=-1;
   if(id&&veiled.has(id))unlock();
   close();notify(touch()?'Нажмите «Идти» или следуйте за огоньками.':'Следуйте за золотыми огоньками',3.5)
 }
 function way(){
   if(!routeId&&!whoId)return null;
   survey();
   if(whoId&&(t.sec-followStamp>.2||!goal)){
     goal=track(t).find(a=>a.id===whoId&&!a.offstage);followStamp=t.sec;
     if(!goal||!fullRoute&&!bookVisible(goal.m)){
       notify('Имя исчезло с карты');stopGuide();return null
     }
     if(veiled.has(goal.m.id))unlock();
     lastPath=null
   }
   const destination=goal?.m||plan.zone(routeId);
   const first=lastPath?.points[0];
   if(first&&first.x===p.x&&first.z===p.z&&first.id===p.m.id)return lastPath;
   const path=measure(plan,p,routeId||destination.id,goal);
   if(!path){notify('Не удаётся проложить путь. Отойдите от преграды и попробуйте снова.');stopGuide();return null}
   if(path.distance<(goal?1.95:.92)&&p.m===destination){
     notify('Вы на месте · '+(goal?.name||R[routeId]?.name||destination.name));
     stopGuide();return null
   }
   return lastPath=path
 }
 let until=-1,helpUntil=22,caption='';
 function notify(s,duration=4){until=t.sec+duration;status.textContent=s;status.hidden=false}
 function setAuto(value){
   if(automatic===value)return;
   automatic=value;stuck=0;lookFreeUntil=0;
   goBtn.textContent=value?'Пауза':'Идти';goBtn.setAttribute('aria-pressed',String(value));
   if(value){until=-1;kb.clear();input.clear()}
 }
 function reset(){kb.clear();input.clear();setAuto(false)}
 function close(focus=true){if(open)scene.resetMeter?.();if(open==='map'){parchment.hidden=true;parchment.replaceChildren()}open='';sheet.hidden=true;paper.innerHTML='';reset();if(focus)canvas.focus({preventScroll:true})}
 function atlas(id){
   const opener=open==='more'&&bridge.fromWalkMenu?bridge.fromWalkMenu:bridge.show;
   close(false);opener(id)
 }
 function enterZone(id){
  if(t.secret&&p.m.id!==events[t.secret.id].rooms[t.secret.phase])stopStory();
  if(['willow','tunnel'].includes(wasZone?.id)&&!['willow','tunnel'].includes(p.m.id))delete t.willowStill;
  // No one should be trapped on the far side of a hidden threshold,
  // including when opening that room directly from a saved link.
  for(const d of p.m.doors)if(d.finish&&d.owner!==p.m&&d.closed){d.closed=false;d.openedAt=t.sec-2}
  const fromShack=wasZone?.id==='shack';
  wasZone=p.m;
  exitId=tunnels[p.m.id]?.[1];
  const reverse=exitId&&exitId===displayId;
  if(p.m.id==='tunnel'){
    t.willowStill??=t.sec;notify(fromShack?'Тоннель ведёт к корням Гремучей ивы.':'Пригнитесь. За низким проходом Визжащая хижина.',5)
  }else if(reverse)notify('Впереди замок. Арка позади ведёт в Хогсмид.',5);
  else if(exitId)notify('Пройдите под аркой · '+R[exitId].name,5);
  // An intermediate landing has no atlas page. Keep the last named
  // destination in the URL instead of assigning the marble staircase.
  const page=R[id]?id:R[p.m.id]?p.m.id:p.m.id==='rise1'?'stairs':null;
  if(page){displayId=page;bridge.setPlace(page)}
  else{
    // This episode has a private saved pose and no direct atlas bookmark.
    if(p.m.id==='graveyard'){
      displayId='graveyard';
      notify('Волан-де-Морт вернулся. Пожиратели смерти собрались вокруг него. Чтобы вернуться, коснитесь Кубка.',7.8)
    }
    document.title=p.m.name+' · Хогвартс в 3D'
  }
  if(p.m.id==='maze')notify('Кубок спрятан в центре. План изгородей есть на Карте Мародёров.',5.1);
  lastMain=lastHud='';person=object=note=null;people=[];desk=deskNotes(p.m,plan);
  if(mail.has(p.m.id)&&!mail.found(p.m.id))notify(p.m.id==='mcgonagall'?'Свиток ждёт под пером.':'Найдите парящий конверт с золотой звездой.',4);
  if(p.m.id==='level8'&&plan.revealed&&!routeId&&!whoId)unlock(false)
  if(page||p.m.id==='graveyard')savePose(true)
 }
 function jump(id,arrival){
  if(!plan.zone(id))return;
   if(t.secret)stopStory();
   descent=null;stopGuide();close();const m=plan.zone(id);unlock(veiled.has(m.id));
  const start=arrival||plan.spawn(id);
  p={...start,m,pitch:m.type==='hall'?.18:m.type==='foyer'?.20:m.type==='ramp'?.29:id==='grounds'?.39:id==='willow'?.31:id==='pitch'?.45:id==='kitchen'?.13:.025,fov:zoom};
  p.pitch=start.pitch??p.pitch;
  if(id==='duel')p.pitch=-.09;
  if(id==='goblet')p.pitch=-.08;
  scene.zone(m,t);
  Object.assign(p,reverseArrival(plan,id,displayId));
  status.hidden=true;action='';enterZone(id)
 }
 const levelOf=id=>stage(plan.zone(id));
 const rows=Object.values(R).sort((a,b)=>a.name.localeCompare(b.name,'ru'));
 const quick=['hall','charms','potions','library','seventh','third','grounds','village','astronomy','chamber'];
 function mapList(){
   let search=get('.wc-query').value.toLowerCase().replaceAll('ё','е').trim(),filter=get('.wc-filter').value;
   let items=rows.filter(r=>(!search||r.name.toLowerCase().replaceAll('ё','е').includes(search))&&(!filter||levelOf(r.id)===filter||filter==='Тайные входы'&&special[r.id]));
   if(!filter&&!search)items=[...quick.map(k=>R[k]),...items.filter(r=>!quick.includes(r.id))];
   get('.wc-roomlist').innerHTML=items.map(r=>`<div class="wc-row"><div><b>${r.name}</b><small>${levelOf(r.id)}${r.id===displayId&&plan.zone(displayId)===p.m?' · вы здесь':''}</small></div>${plan.zone(r.id)===p.m?'':btn('route:'+r.id,'Путь','path')}${btn('jump:'+r.id,'Перейти')}</div>`).join('')||'<p>Совпадений нет. Измените запрос или этаж.</p>'
 }
 function dialog(kind,name,html){
   sheet.dataset.kind=kind;
   scene.resetMeter?.();reset();open=kind;sheet.hidden=false;sheet.setAttribute('aria-label',name);get('.wc-booktop h2').textContent=name;paper.innerHTML=html;
   paper.scrollTop=0;get('.wc-booktop button').focus({preventScroll:true})
 }
 function guidebook(){
  const options=['Окрестности','Нижние подземелья','Подземелья',...Array.from({length:8},(_,i)=>labelFloor(i+1)),'Башни','Лестница','Под корнями',...Object.values(offsite),'Тайные входы'];
  dialog('list','Путеводитель',`<p class="wc-note">«Путь» ведёт по коридорам золотыми огоньками. «Перейти» сразу перенесёт вас в выбранное место.</p>
   <div class="wc-fields"><input type="search" class="wc-query" placeholder="Поиск среди ${rows.length} мест" aria-label="Поиск места"><select class="wc-filter" aria-label="Этаж"><option value="">Все этажи</option>${options.map(k=>'<option>'+k+'</option>').join('')}</select></div>
   <div class="wc-roomlist"></div>`);
  get('.wc-query').oninput=mapList;get('.wc-filter').onchange=mapList;mapList()
 }
 function schedule(){
  let group=-1;
  dialog('schedule','Расписание',`<p class="wc-note">В школе сейчас ${clock(t.hour)}. Можно проложить путь или перенестись к началу занятия. Для самостоятельной практики кабинеты открыты весь день.</p>
  <div class="wc-pills">${btn('meal:7.75','07:45 · Завтрак')+btn('meal:12.5','12:30 · Обед')+btn('meal:18.5','18:30 · Ужин')}</div>`+
  timetable.map(({id,start,end,teacher,title},i)=>{
   const now=t.hour>=start&&t.hour<end;
   let header=group===start?'':`<h3>${clock(start)} – ${clock(end)} ${now?'· Сейчас':''}</h3>`;group=start;
   return header+`<div class="wc-row"><div><b>${title}</b><small>${P[teacher].name} · ${levelOf(id)}</small></div>${btn('route:'+id,'Путь','path')}${btn('attend:'+i,'На урок')}</div>`
  }).join('')+'<p class="wc-note">Условное расписание объединяет разные годы обучения.</p>')
 }
 function timeMenu(){
  dialog('time','Время и погода',`<div class="wc-hour">${clock(t.hour)}</div><input aria-label="Время суток" type="range" min="0" max="1439" value="${Math.floor(t.hour*60)}" step="1" data-field="hour">
  <div class="wc-pills">${[6,9,12,18,22].map((v,i)=>btn('set:'+v,['Рассвет','Утро','Полдень','Вечер','Ночь'][i])).join('')}</div>
  <label>Ход времени ${chooser('speed',{0:'Пауза',1:'День за 48 мин',4:'День за 12 мин',24:'День за 2 мин'},speed)}</label>
  <label>Скорость ходьбы ${chooser('pace',paces,pace)}</label>
  <label>Время года ${chooser('season',seasons,t.season)}</label>
  <label>Погода ${chooser('weather',climates,climate)}</label>
  <label><input data-field="annual" type="checkbox" ${annual?'checked':''}> Менять сезон в полночь</label>
  <p class="wc-note">В режиме «По сезону» погода меняется каждые четыре школьных часа. Выйдите на улицу, чтобы увидеть небо и осадки.</p>
  <div class="wc-pills">${btn('close','Продолжить прогулку','door','wc-gold')}${btn('jump:grounds','Перед замком','entrance')}</div>`)
 }
 function main(returnTo=''){
  const group=(label,items,style='')=>`<section class="shelf ${style}"><h3>${label}</h3><div>${items.map(i=>btn(...i)).join('')}</div></section>`;
  dialog('more','Хогвартс','<div class="shelves">'+group('Замок и окрестности',[
    ['list','Все места','door'],['map','Карта Мародёров','map'],
    ['place','Об этом месте','inspect'],['show:forestGuide','Тропы леса','forest']
  ],'explore')+group('Энциклопедия',[
    ['show:books','Семь книг · Указатель по главам','inspect'],
    ['show:people','Герои','people'],['show:creatures','Существа','creatures'],
    ['show:spells','Заклинания','spells'],['show:potions','Зелья','potions']
  ],'reference')+group('Школьная жизнь',[
    ['schedule','Расписание','lessons'],['show:lessons','Занятия','wand'],
    ['mail',mail.label(),'journal'],['show:journal','Дневник','journal'],
    ['stories','Тайны · '+solved.size+'/3','star'],['light',lit?'Нокс':'Люмос','wand'],
    ['tournament','Турнир волшебников','trophy']
  ],'secondary')+group('Настройки и помощь',[
    ['controls','Управление','eye'],['show:about','Как гулять','info'],
    ['time','Время и погода','star'],['audio',ambient.enabled()?'Звуки мира · Вкл':'Звуки мира · Выкл',ambient.enabled()?'sound':'mute'],
    /* TV pairing */
    ...(document.fullscreenEnabled?[['wide',document.fullscreenElement?'Свернуть':'Во весь экран','expand']]:[])
  ],'secondary')+`</div>
  <p class="wc-note">${touch()?'Ведите за центр круга, чтобы идти. Для обзора проведите пальцем по замку.':'W A S D · идти　 Мышь · обзор　 E · действие　 M · карта'}</p>`);
  if(typeof returnTo==='string'&&returnTo){
   const previous=get(`.shelves [data-w="${returnTo==='show:inspect'?'place':returnTo}"]`);
   previous?.focus({preventScroll:true});previous?.scrollIntoView?.({block:'nearest'})
  }
 }
 function controls(){
   dialog('controls','Управление',`<div class="wc-prefs">
    <label><input data-field="hand" type="checkbox" ${handed?'checked':''}> Круг движения справа</label>
    <label>Скорость обзора ${chooser('sensitivity',{'0.65':'Плавно','1':'Обычно','1.36':'Быстро'},sense)}</label>
    <label>Скорость ходьбы ${chooser('pace',{'1.4':'Спокойно','1.7':'Бодро','3.65':'Бегом'},pace)}</label>
    </div>
    <h3>Сенсорный экран</h3><p>Сдвиньте центр круга и удерживайте, чтобы идти. Ведите другим пальцем по замку, чтобы осмотреться. Сведите или разведите два пальца для изменения масштаба. Коснитесь числа с ×, чтобы вернуть обычный вид.</p>
    <h3>Пройти по маршруту</h3><p>Выберите место на карте или в путеводителе, проложите путь и нажмите «Идти». Для остановки нажмите «Пауза» или сдвиньте круг. Тайные входы нужно открыть самостоятельно.</p>
    <h3>Рядом с вами</h3><p>Коснитесь человека или предмета вблизи либо выберите действие внизу экрана. Нажмите на часы, чтобы изменить время и погоду.</p>
    <details ${touch()?'':'open'}><summary>Клавиатура и мышь</summary><p>W A S D или ↑ ↓ — идти, ← → или мышь с зажатой кнопкой — поворот. Shift — бег, колесо мыши — масштаб. E — действие, M — карта, T — время, L — свет, Esc — закрыть.</p></details>
    <div class="wc-pills">${btn('close','Продолжить прогулку','door','wc-gold')}${btn('more','В меню','journal')}</div>`)
 }
 function talk(who){
  if(!who||!P[who.id])return;
  const q=schedules[who.id]||[],next=q.find(([h])=>h>t.hour);
  dialog('talk',P[who.id].name,`<small>${who.activity}</small><blockquote>«${escapeHtml(residentLine(who.id,t,who.room))}»</blockquote>
   <div class="wc-pills">${who.lesson?btn('study','К занятию','lessons','wc-gold'):''}${btn('show:person:'+who.id,'О персонаже','people')}</div>
   ${next?`<p class="wc-note">Дальше по расписанию · ${clock(next[0])} · ${R[next[1]]?.name||next[2]}</p>`:''}
   <p class="wc-note">Реплика сочинена для прогулки.</p>`)
 }
 function study(){
  let id=p.m.id==='hall'?'duel':p.m.id;
  if(id==='potions')return atlas('potions');
  if(id==='library'||id==='restricted')return atlas('spells');
  if(hint[id]){
    const [name,text]=hint[id],subject=timetable.find(x=>x.id===id);
    dialog('study',name,`<small>${P[subject.teacher].name} · ${lesson?'Идёт урок':'Самостоятельное занятие'}</small><p>${text}</p>
     <div class="wc-pills">${id==='paddock'?btn('bow','Поклониться','star'):btn('demo',artifacts[id].verb,'wand','wc-gold')}
     ${id==='history'?btn('show:class:history','Практика Патронуса','wand'):''}${btn('show:inspect','В книге','spells')}</div>`);return
  }
  atlas(departments[id]?'class:'+id:'lessons')
 }


 function readLetter(id,first=false){
   const page=mail.read(id);if(!page)return;
   letterEnd=first?t.sec+1.55:0;
   dialog('letter',...page)
 }
 function approachMail(id,stars=false){
   if(stars?!mail.done()||id!=='astronomy':!mail.has(id))return;
   if(p.m.id!==id)jump(id);else {stopGuide();close()}
   const m=p.m,item=m.stations.find(o=>o.id===id);
   if(!item)return;
   // Leave a clear space between the camera and the stand. Check furniture
   // with the actual collision model, including the portrait-room benches.
   const dist=stars?3.85:2.38;
   let pose=null;
   outer:for(const d of [dist,3.12,2.62,1.84])for(const turn of [0,-.34,.34,-.68,.68,-1.1,1.1]){
     const yaw=m.yaw+turn,dx=sin(yaw),dz=cos(yaw);
     const x=item.x-dx*d,z=item.z-dz*d;
     if(plan.allowed(m,x,z)!==m)continue;
     let free=true;
     for(let k=.87;k<d;k+=.18)if(plan.allowed(m,item.x-k*dx,item.z-k*dz,.06)!==m){free=false;break}
     if(free){pose={x,z,y:plan.yAt(m,z),yaw};break outer}
   }
   if(pose)Object.assign(p,pose);
   p.yaw=atan2(item.x-p.x,item.z-p.z);
   p.pitch=atan2(stars?.81:-.16,Math.max(1,hypot(item.x-p.x,item.z-p.z)));
   input.resetLens();lastHud='';
   if(stars){use(item);return}
   notify((tv?'ОК · ':'')+artifacts[id].verb,3)
 }
 function use(item){
  if(!item)return;
  if(item.id==='pear'&&p.m.id==='pear'&&p.m.gates?.[0].closed){openGate();return}
  const art=artifacts[item.id];if(!art)return;
  used[item.id]=t.sec;notify(art.result);
  p.yaw=atan2(item.x-p.x,item.z-p.z);p.pitch=atan2(-.32,Math.max(1,hypot(p.x-item.x,p.z-item.z)));
  ambient.cue(mail.has(item.id)?'letter':'find',item);
  for(const [j,f] of [587,880,1175].entries())bridge.tone(f,.04,1.3,j*.125)
  if(mail.has(item.id)){
    mail.record(item.id);readLetter(item.id,true);
    until=-1;status.hidden=true
  }else if(item.id==='astronomy'&&mail.done()){
    p.pitch=atan2(.81,Math.max(1,hypot(item.x-p.x,item.z-p.z)));
    notify('Почтальон · Созвездие пяти печатей',3.6);
    bridge.tone(1568,.035,1.8,.48)
  }
 }
 function openDesk(id){
   const d=houseLetter(id);if(!d)return;
   ambient.cue('letter');letterEnd=0;
   dialog('letter',d.title,deskMessage({archiveId:id},R[id.slice(0,-1)].name,btn))
 }
 function seekDesk(id){
   const d=houseLetter(id);if(!d)return;
   jump(id.slice(0,-1));
   const n=desk.find(x=>x.archiveId===id);if(!n)return;
   for(const r of [1.7,2.05,2.39,2.84])for(let j=0;j<16;j++){
     const a=p.m.yaw+j*Math.PI/8,x=n.x-r*sin(a),z=n.z-r*cos(a);
     if(plan.allowed(p.m,x,z)!==p.m)continue;
     Object.assign(p,{x,z,y:plan.yAt(p.m,z),yaw:a,pitch:atan2(-.72,r)});
     input.resetLens();lastHud='';notify('ОК · Читать письмо на столе',3);return
   }
   notify('Письмо лежит на столе с печатью.',4)
 }
 let beforeStory;
 function stopStory(){
   if(!beforeStory)return;action='';
   delete t.secret;delete host.dataset.observation;shell({kind:'castle-observation',active:false});
   const saved=beforeStory;beforeStory=null;
   speed=saved.speed;annual=saved.annual;climate=saved.climate;
   t.hour=saved.hour;t.season=saved.season;t.weather=saved.weather;
   lastHud=lastMain='';until=-1;status.hidden=true
 }
 function stories(){
   const current=t.secret;
   const rows=Object.entries(events).map(([id,d])=>`<div class="wc-row"><div><b>${solved.has(id)?'★ ':''}${d.title}</b><small>${d.hint}</small></div>${btn('story:'+id,solved.has(id)?'Повторить':id==='echo'?'Постучать':'Начать','star','wc-gold')}</div>`).join('');
   dialog('stories','Тайны · '+solved.size+' из 3',`<p class="wc-note">Игровые наблюдения. Время и сезон изменятся на время наблюдения. ОК — продолжить. Назад — завершить и остаться здесь.</p>${current?`<div class="wc-pills">${btn('close','Продолжить')}${btn('storyEnd','Завершить наблюдение')}</div>`:''}${rows}`)
 }
 function startStory(id,phase){
   const spec=events[id];
   if(!phase)stopStory();
   if(!beforeStory)beforeStory={speed,annual,climate,hour:t.hour,weather:t.weather,season:t.season};
   delete t.secret;
   speed=0;annual=false;climate=t.weather='clear';
   t.hour=id==='meal'?(phase?18.5:18+26/60):id==='echo'?0:11.3;
   if(id==='track')t.season=phase?'spring':'winter';
   jump(spec.rooms[phase]);input.resetLens();
   Object.assign(p,secretPose(id,phase,p.m,plan));
   t.secret={id,phase,sec:t.sec,x:p.x,z:p.z};
   action='storyStep';host.dataset.observation=id;shell({kind:'castle-observation',active:true});
   ambient.cue(id==='echo'?'gate':'find');
   notify(phase?['Отыщите золотую звезду на столе.','Сосчитайте круги и загляните в глубину стекла.','Присмотритесь к цветам у камня.'][['meal','echo','track'].indexOf(id)]:spec.hint,3.6);
   lastHud=lastMain=''
 }
 function advanceStory(){
   const q=t.secret;if(!q)return;
   const wait=q.phase?3.4:q.id==='meal'?4.9:q.id==='echo'?.65:2.7;
   if(t.sec-q.sec<wait){notify('Понаблюдайте ещё немного…',1.1);return}
   if(!q.phase){startStory(q.id,1);return}
   const quiz={
    meal:['Что появилось под золотой звездой?',['Жаркое','Чайник','Тыква']],
    echo:['Сколько кругов появилось в ответ?',['Один','Три','Пять']],
    track:['Что выросло на месте следов?',['Папоротник','Грибы','Цветы']]
   }[q.id];
   dialog('answer',events[q.id].title,`<p>${quiz[0]}</p><div class="wc-pills">${quiz[1].map((label,i)=>btn('storyAnswer:'+i,label)).join('')}${btn('storyReplay','Посмотреть ещё раз')}</div>`)
 }
 function storyReply(value){
   const q=t.secret;if(!q||!q.phase||open!=='answer')return;
   if(String(['meal','echo','track'].indexOf(q.id))!==value){
     close();q.sec=t.sec;notify('Взгляните ещё раз. Подсказка рядом.',2);return
   }
   const id=q.id;
   award(solved,id);stopStory();ambient.cue('find');
   dialog('solved','★ '+events[id].title,`<p>${events[id].end}</p><p class="wc-note">Найдено тайн · ${solved.size} из 3</p><div class="wc-pills">${btn('stories','Все тайны','star')}${btn('story:'+id,'Повторить')}${btn('close','Продолжить прогулку')}</div>`)
 }

 function graveyardPage(){
   if(p.m.id!=='graveyard')return;
   const near=inReach(p);
   dialog('portkey','За пределами карты',
     '<p>Кубок оказался порталом. Перед вами кладбище в Литтл-Хэнглтоне. У могилы отца Тёмный Лорд вновь обрёл тело и призвал Пожирателей смерти.</p>'+
     '<p class="wc-note">«Гарри Поттер и Кубок огня» · главы 32–34</p>'+
     '<p>Карта Мародёров здесь не действует. Чтобы вернуться на поле у входа в лабиринт, ещё раз коснитесь Кубка.</p>'+
     '<div class="wc-pills">'+btn('close','Осмотреться','eye')+btn(near?'portkey':'findCup',near?'Коснуться Кубка':'Подойти к Кубку','wand','wc-gold')+'</div>')
 }
 function takeCup(){
   if(!inReach(p))return;
   const returning=p.m.id==='graveyard';
   input.resetLens();
   if(returning){
     // The home landing is on the pitch, three metres in front of the gate.
     const field=plan.zone('pitch');
     jump('pitch',{...plan.pos(field,-13,0),yaw:-PI/2,pitch:.16});
     notify('Кубок вернул вас к входу в лабиринт.',4.5)
   }else jump('graveyard');
   for(const [i,f] of (returning?[294,440,659]:[554,277,138]).entries())bridge.tone(f,.047,.88,i*.073);
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
     get('.wc-vignette')?.animate?.([{backgroundColor:'#84c8eb91'},{backgroundColor:'#84c8eb00'}],{duration:530,easing:'ease-out'})
   }
 }
 function doAction(a){
  if(!a)return;
  const [op,v]=a.split(':');
  switch(op){
   case 'close':close();break;
   case 'tournament':close(false);bridge.enterTournament();break;
   case 'show':atlas(a.slice(5));break;
   case 'portkey':takeCup();break;
   case 'findCup':
     if(p.m.id==='graveyard'){
       close();input.resetLens();
       Object.assign(p,plan.spawn('graveyard'));
       p.yaw=atan2(p.m.x-.92-p.x,p.m.z-4.4-p.z);
       lastHud='';action='';savePose(true);notify('Коснитесь Кубка, чтобы вернуться.',3)
     }
     break;
   case 'graveyard':graveyardPage();break;
   case 'time':if(p.m.id==='graveyard')graveyardPage();else{stopStory();timeMenu()}break;
   case 'set':stopStory();t.hour=Number(v);timeMenu();break;
   case 'more':main();break;
   case 'mail':dialog('mail','Книжная почта',mail.index()+deskIndex(known,R,btn));break;
   case 'folio':if(known.has(v))openDesk(v);break;
   case 'seek':seekDesk(v);break;
   case 'stories':stories();break;
   case 'story':if(Object.hasOwn(events,v))startStory(v,0);break;
   case 'storyReplay':if(t.secret){const q=t.secret;startStory(q.id,q.phase)}break;
   case 'storyStep':advanceStory();break;
   case 'storyEnd':stopStory();close();break;
   case 'storyAnswer':storyReply(v);break;
   case 'readMail':readLetter(v);break;
   case 'postRoute':if(mail.has(v)){guide(v);setAuto(true)}break;
   case 'postVisit':approachMail(v);break;
   case 'starOwl':approachMail('astronomy',true);break;
   case 'desk':{
     const n=desk.find(x=>x.id===v);
     if(n){award(known,n.archiveId);openDesk(n.archiveId)}
     break
   }
   case 'map':map();break;
   case 'reveal':openGate();break;
   case 'list':guidebook();break;
   case 'jump':jump(v);break;
   case 'meal':stopStory();t.hour=Number(v);jump('hall');break;
   case 'schedule':schedule();break;
   case 'route':guide(v);break;
   case 'routeoff':stopGuide();break;
   case 'follow':if(routeId||whoId)setAuto(!automatic);break;
   case 'controls':controls();break;
   case 'lens':input.resetLens();break;
   case 'near':dialog('near','Что рядом',`<div class="wc-choices">${quickItems.map(item=>btn(...item)).join('')}</div>`);break;
   case 'place':if(p.m.id==='graveyard')graveyardPage();else if(plan.zone(displayId)===p.m)atlas('inspect');else map();break;
   case 'attend':{stopStory();const q=timetable[Number(v)];t.hour=q.start+5/60;jump(q.id);notify(P[q.teacher].name+' · '+q.title,3);break}
   case 'study':study();break;
   case 'talk':talk(people.find(q=>q.id===v)||person);break;
   case 'object':use(p.m.stations.find(o=>o.id===v)||object);break;
   case 'demo':{
     const m=p.m,item=m.stations.find(o=>o.id===m.id);
     close();if(!item)break;
     survey();const path=measure(plan,p,item.id,{...item,m}),end=path?.points.at(-1);
     if(end&&plan.allowed(m,end.x,end.z)===m)Object.assign(p,{x:end.x,y:end.y,z:end.z});
     use(item);break
   }
   case 'inspectRoot':{
     stopGuide();close();Object.assign(p,plan.pos(p.m,mouth.x-p.m.x,mouth.z+4.45-p.m.z),{yaw:PI,pitch:.008});
     lastHud='';notify('Справа между корнями виден сучок.');break
   }
   case 'crawl':{
     if(p.m.id!=='willow'||t.willowStill==null)break;
     p.x=mouth.x;p.z=mouth.z+.91;p.y=0;p.yaw=PI;p.pitch=-.37;
     descent={start:t.sec};lastHud='';reset();break
   }
   case 'still':{
     t.willowStill=t.sec;lastHud='';bridge.tone(131,.09,.73);
     notify('Ива замерла. Между корнями темнеет лаз.',5);break
   }
   case 'resumeTree':delete t.willowStill;lastHud='';notify('Ветви снова пришли в движение.');break;
   case 'bow':close();Object.assign(p,plan.pos(p.m,8.8,.3),{pitch:.035});t.bow=t.sec;notify('Гиппогриф отвечает на поклон.');break;
   case 'light':lit=!lit;lastHud='';close();notify(lit?'Люмос':'Нокс');bridge.tone(lit?880:440,.042,1);break;
   case 'wide':bridge.full();close();break;
   case 'audio':ambient.setEnabled(!ambient.enabled());shell({kind:'castle-ambient',on:ambient.enabled()});main('audio');break
  }
 }
 function condition(){
  t.weather=climate==='auto'?forecast[t.season].split(' ')[Math.floor(t.hour/4)%6]:climate;
  scene.zone(p.m,t);
  if(!plan.allowed(p.m,p.x,p.z))Object.assign(p,plan.spawn(p.m.id))
 }
 on(host,'click',e=>{
   const el=e.target.closest('[data-w]');
   if(el){
     if(open&&!sheet.contains(el))return;
     const cmd=el.dataset.w;
     if(open==='near'&&cmd!=='close')close(false);
     if(!['follow','lens'].includes(cmd))setAuto(false);
     doAction(cmd)
   }
   else if(e.target===sheet)close()
 });
 on(host,'input',e=>{
   const el=e.target;
   switch(el.dataset.field){
    case 'hand':handed=el.checked;appearance();try{localStorage.setItem('castle.pad.right',String(handed))}catch{}return;
    case 'sensitivity':sense=+el.value;appearance();try{localStorage.setItem('castle.pan',String(sense))}catch{}return;
    case 'hour':t.hour=Number(el.value)/60;get('.wc-hour').textContent=clock(t.hour);break;
    case 'season':t.season=el.value;break;
    case 'weather':climate=el.value;break;
    case 'speed':speed=Number(el.value);break;
    case 'pace':
      if(Object.hasOwn(paces,el.value)){
        pace=Number(el.value);
        try{localStorage.setItem('castle.walkSpeed',el.value)}catch{}
      }
      return
    case 'annual':annual=el.checked;break;
    default:return
   }
   condition()
 });
 const moveKeys=['KeyA','KeyD','KeyW','KeyS','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft','ShiftRight','PageUp','PageDown'];
 on(window,'keydown',e=>{
  if(bridge.busy()||open||e.ctrlKey||e.altKey||e.metaKey||e.defaultPrevented||disposed)return;
  if(moveKeys.includes(e.code)){
    setAuto(false);
    if(!kb.has(e.code)&&!e.repeat&&scene.backend==='canvas'&&!e.code.startsWith('Shift')){
      kb.add(e.code);advance(.025)
    }else kb.add(e.code);
    e.preventDefault();return
  }
  if(e.repeat)return;
  let a={KeyE:action,KeyM:'map',KeyT:'time',KeyL:'light',KeyJ:'schedule',KeyH:'more'}[e.code];
  if(e.code==='KeyE'&&!a){
    if(tv)a='more';else notify('Подойдите к волшебному предмету или к собеседнику.')
  }
  if(a){e.preventDefault();doAction(a)}
 });
 on(window,'keyup',e=>kb.delete(e.code));
 on(window,'blur',reset);on(document,'visibilitychange',()=>{reset();scene.resetMeter?.();if(document.hidden||parked)ambient.pause();else ambient.resume()});
 function aim(e){
   const box=canvas.getBoundingClientRect();
   const x=e.clientX-box.left-box.width*.5,y=box.top+box.height*.5-e.clientY;
   let nearest=null,best=1;
   if(hitCup(p,x,y,canvas.clientHeight)){takeCup();return}
   if(p.m.id==='willow'&&p.z>mouth.z&&hypot(p.x-mouth.x,p.z-mouth.z)<6){
     const still=t.willowStill!=null;
     const dx=mouth.x-(still?0:1.22)-p.x,dz=mouth.z+(still?0:.625)-p.z;
     const dy=still?-.99:-.58,f=dx*sin(p.yaw)+dz*cos(p.yaw),z=f*cos(p.pitch)+dy*sin(p.pitch);
     if(z>.1){
       const k=canvas.clientHeight/(2*Math.tan(p.fov/2)*z);
       if(hypot(x-k*(dx*cos(p.yaw)-dz*sin(p.yaw)),y-k*(dy*cos(p.pitch)-f*sin(p.pitch)))<k*(still?.78:.33)+12){
         doAction(still?'crawl':'still');return
       }
     }
   }
   for(const q of [...p.m.stations,...desk,...people]){
    const station=!!artifacts[q.id]&&p.m.stations.includes(q);
    let dx=q.x-p.x,dz=q.z-p.z,dy=q.y-p.y+(q.desk?-.926:station?-.36:-.65),dist=hypot(dx,dz);
    if(dist>11||!inZone(q))continue;
    const a=dx*cos(p.yaw)-dz*sin(p.yaw),f=dx*sin(p.yaw)+dz*cos(p.yaw),z=f*cos(p.pitch)+dy*sin(p.pitch);
    if(z<.05)continue;
    const k=canvas.clientHeight/(2*Math.tan(p.fov/2)*z),u=(x-a*k)/((q.desk?.17:.52)*k+11),v=(y-(dy*cos(p.pitch)-f*sin(p.pitch))*k)/((q.desk?.12:.87)*k+11);
    if(hypot(u,v)<best){nearest=(q.desk?'desk:':station?'object:':'talk:')+q.id;best=hypot(u,v)}
   }
   if(nearest){setAuto(false);doAction(nearest)}
 }
 function followRoute(dt){
   const path=way();
   if(!path||!automatic)return;
   const door=path.doors[0];
   if(door?.openedAt!=null&&t.sec-door.openedAt<1.12)return;
   const {yaw,pitch,blocked,moved}=follow(plan,p,path,pace*dt);
   if(!input.looking&&t.sec>=lookFreeUntil&&Number.isFinite(yaw)){
     const k=1-Math.exp(-dt*5);
     p.yaw=angle(p.yaw+angle(yaw-p.yaw)*k);
     if(Number.isFinite(pitch))p.pitch+=((pitch+.035)-p.pitch)*k
   }
   if(p.m!==wasZone){scene.zone(p.m,t);enterZone(p.m.id)}
   stuck=moved<.0001?stuck+dt:0;
   if(blocked||stuck>1){
     setAuto(false);
     const gate=blocked?.finish&&gateNames[blocked.finish];
     const roots=t.willowStill==null?'Нажмите на сучок веткой, чтобы ива замерла.':'Пролезьте под корнями ивы.';
     notify(gate?'Откройте проход · '+gate:blocked?.subsurface?roots:blocked?'Исследуйте вход, чтобы пройти дальше.':'Путь прерван. Пройдите немного вручную.',4)
   }
 }
 function advance(dt){
  if(automatic&&!descent){followRoute(dt);return}
  const key=k=>Number(kb.has(k));
  const turn=key('ArrowRight')-key('ArrowLeft'),pitch=key('PageUp')-key('PageDown');
  if(turn)p.yaw=angle(p.yaw+Math.min(dt,.135)*turn*1.84);
  if(pitch)p.pitch=clamp(p.pitch+dt*pitch,-1.22,1.39);
  let x=key('KeyD')-key('KeyA')+input.x,z=key('KeyW')+key('ArrowUp')-key('KeyS')-key('ArrowDown')+input.z;
  if(descent){
    if(x||z||turn||pitch||input.looking)descent=null;
    else{
      const f=clamp((t.sec-descent.start)/2.9),s=f*f*(3-2*f);
      plan.move(p,0,mouth.z+.91-6.51*s-p.z);
      if(p.m!==wasZone){scene.zone(p.m,t);enterZone(p.m.id)}
      p.pitch=-.37+.302*clamp((s-.59)/.41);
      if(f===1)descent=null;
      return
    }
  }
  if(x||z){
   const len=dt*((key('ShiftLeft')||key('ShiftRight'))?6.8:pace)/Math.max(1,hypot(x,z));
   const dx=len*(x*cos(p.yaw)+z*sin(p.yaw)),dz=len*(z*cos(p.yaw)-x*sin(p.yaw));
   const leaf=p.m.gates?.[0];
   if(leaf&&(leaf.closed||t.sec-leaf.openedAt<.93)){
     const a=leaf.axis,b=a==='x'?'z':'x',dir=Math.sign(leaf[a]-p.m[a]);
     const r={x:p.x+dx,z:p.z+dz};
     if((r[a]-leaf[a])*dir>-.48&&(r[a]-p[a])*dir>0&&abs(r[b]-leaf[b])<leaf.w*.5+.36){
       if(leaf.closed)notify(gateNames[leaf.finish],2);
       return
     }
   }
   if(p.m.id==='seventh'&&barrier.closed&&p.z+dz>p.m.hi-.32&&abs(p.x+dx-p.m.x)<1.95){
     notify('Здесь глухая стена. Исследуйте вход у гобелена.');return
   }
   if(p.m.id==='willow'&&t.willowStill==null&&p.z>=mouth.z&&p.z+dz<mouth.z&&abs(p.x+dx-mouth.x)<1.18){
     notify('Ветви не пускают к лазу. Найдите сучок у корней.');return
   }
   const slope=p.m.type==='burrow'?hypot(dx,dz)/Math.max(1e-9,hypot(dx,dz,floorDepth(p.m.hi-p.z-dz)-p.y)):p.m.type==='ramp'?Math.hypot(dx,dz)/Math.max(1e-9,Math.hypot(dx,dz,dz*7.2/14)):1;
   plan.move(p,dx*slope,dz*slope);
   if(wasZone!==p.m){scene.zone(p.m,t);enterZone(p.m.id)}
   if(exitId&&throughArch(p)){let to=exitId;jump(to);notify('Тайный выход · '+R[to].name)}
   helpUntil=Math.min(helpUntil,t.sec+4)
  }
 }
 function inZone(q){return q.x>=p.m.left&&q.x<=p.m.right&&q.z>=p.m.lo&&q.z<=p.m.hi&&abs(q.y-p.y)<2.5}
 function nearby(list,limit,previous){
  let best=100,found=null;
  for(let q of list){
    let dx=q.x-p.x,dz=q.z-p.z,dist=hypot(dx,dz),a=abs(angle(atan2(dx,dz)-p.yaw));
    if(!inZone(q)||dist>limit||a>Math.max(.54,Math.atan(Math.tan(p.fov/2)*canvas.clientWidth/canvas.clientHeight))+.05&&dist>1.7)continue;
    const score=dist+a*2.4-(q.id===previous?.id ? .46 : 0);if(score<best){best=score;found=q}
  }
  return found
 }
 function hud(route){
  const id=p.m.id;
  lesson=timetable.find(q=>q.id===id&&t.hour>=q.start&&t.hour<q.end);
  person=nearby(people,4.25,person);object=nearby(p.m.stations,5.35,object);note=desk.length?nearby(desk,3.15,note):null;
  if(id==='pear'&&!p.m.gates[0].closed)object=null;
  const beside=id==='willow'&&hypot(p.x-mouth.x,p.z-mouth.z)<6;
  const leaf=p.m.gates?.[0];
  const closePortrait=tv&&id==='fatlady'&&leaf?.closed&&hypot(p.x-leaf.x,p.z-leaf.z)<2.5;
  const cupReady=inReach(p);
  let key=[id,routeId,displayId,lit,cupReady,p.z>mouth.z+2,!!descent,beside,t.willowStill!=null,lesson?.start,person?.id,object?.id,note?.id,closePortrait].join('|');
  if(key!==lastHud){
   lastHud=key;
   title.querySelector('small').textContent=stage(p.m);
   title.querySelector('strong').textContent=R[id]&&plan.zone(displayId)===p.m?R[displayId].name:p.m.name;
   title.querySelector('em').textContent=lesson?lesson.title+' · '+P[lesson.teacher].name+' · до '+clock(lesson.end):'';
   const links=[];
   let cls=id==='hall'?'Дуэльный клуб':id==='library'||id==='restricted'?'Книга заклинаний':id==='potions'?'Варить зелья':hint[id]||departments[id]?lesson?'К занятию':'Практика':'';
   if(cls)links.push(['study',cls,id==='potions'?'potions':'lessons']);
   if(id==='willow'){
     if(descent){/* No movement prompt until the descent finishes. */}
     else if(!beside)links.push(['inspectRoot','Подойти к корням','path']);
     else if(t.willowStill==null)links.push(['still','Нажать на сучок веткой','wand']);
     else{
       links.push(['crawl','Пролезть под корнями','secret']);
       if(p.z>mouth.z+2)links.push(['resumeTree','Оживить иву','wand'])
     }
   }else{
     if(!closePortrait&&leaf?.closed&&!(object?.id==='pear'))links.push(['reveal',gateNames[leaf.finish],'secret']);
     if(special[id]&&(!leaf||leaf.closed))links.push(['show:discover:'+id,'Исследовать вход','secret'])
   }
   if(['forest','centaurs','anglia','unicorn','lair','clearing'].includes(id))links.push(['show:forestGuide','Тропы леса','forest']);
   if(id==='entrance'&&!routeId&&!whoId)links.push(['route:hall','В Большой зал','path']);
   if(id==='gates'||id==='station'||id==='village')links.push(['map','Где я?','map']);
   if(id==='tunnel'){
     links.push(['light',lit?'Нокс':artifacts.tunnel.verb,'wand']);
     links.push(['route:shack','К Визжащей хижине','path'],['route:willow','К иве','path'])
   }
   if(exitId){
     const home=tunnels[id][0];
     links.push(['route:'+home,R[home].name,'path'],['jump:'+exitId,R[exitId].name,'secret'])
   }
   if(id==='graveyard')links.push(['graveyard','О месте','journal']);
   if(id==='shack')links.push(['route:willow','Обратно под иву','secret']);
   if(id==='requirement')links.push(['route:portrait','К проходу за портретом','secret']);
   // Return along a real stair, threshold or shaft, preserving any closed doors.
   const back={borgin:'cabinet',pipe:'bathroom',chamber:'pipe',kitchen:'pear',hidden:'requirement'}[id];
   if(back)links.push(['route:'+back,R[back].name,'path']);
   let buttons=[];
   if(cupReady)buttons.push(['portkey',id==='maze'?'Коснуться Кубка':'Кубок · Вернуться на поле','wand']);
   else if(id==='graveyard')buttons.push(['findCup','Подойти к Кубку','wand']);
   if(t.secret)buttons.push(['storyStep',t.secret.phase?'Проверить находку':events[t.secret.id].next,'star']);
   else if(['kitchen','forest','slytherin','hall'].includes(id))links.push(['stories','Тайны · '+solved.size+'/3','star']);
   if(closePortrait)buttons.push(['reveal',gateNames[leaf.finish],'secret']);
   if(note)buttons.push(['desk:'+note.id,'Читать записку на столе','journal']);
   if(object)buttons.push(['object:'+object.id,object.id==='astronomy'&&mail.done()?'Зажечь созвездие':artifacts[object.id].verb,'wand']);
   else if(mail.has(id)&&!mail.found(id))buttons.push(['postVisit:'+id,id==='mcgonagall'?'Подойти к перу':'Подойти к письму','journal']);
   if(person&&P[person.id])buttons.push(['talk:'+person.id,P[person.id].name,'people']);
   action=buttons[0]?.[0]||links[0]?.[0]||'';
   quickItems=[...buttons,...links];
   // Prioritise the actual door, even with a nearby resident or a letter.
   const mainItem=quickItems.find(([a])=>['reveal','object:pear','still','crawl'].includes(a))||quickItems[0];
   quickActions.innerHTML=mainItem?btn(...mainItem,buttons.includes(mainItem)?'wc-gold':'')+
     (quickItems.length>1?btn('near','Ещё','', 'wc-options'):''):'';
   target.innerHTML=buttons.map(([a,l,g],i)=>btn(a,(!i?(tv?'<kbd>ОК</kbd> ':'<kbd>E</kbd> '):'')+l,g,!i?'wc-gold':'')).join('');
   const stableKey=JSON.stringify(links);
   if(local.dataset.items!==stableKey){
    local.dataset.items=stableKey;local.innerHTML=links.map(i=>btn(...i)).join('')
   }
  }
  let stamp=[clock(t.hour),t.weather,t.season,speed].join();
  if(stamp!==lastMain){
   lastMain=stamp;clockBtn.firstChild.textContent=(speed?'':'Ⅱ ')+clock(t.hour);
   clockBtn.lastChild.textContent=seasons[t.season]+' · '+climates[t.weather];
   if(id==='graveyard'){
     clockBtn.firstChild.textContent='Ночь';
     clockBtn.lastChild.textContent='Кубок огня'
   }
  }
  nav.hidden=!route;
  if(route){
   let d=route.points.find(q=>hypot(q.x-p.x,q.z-p.z)>.52)||route.points.at(-1);
   nav.querySelector('i').style.transform='rotate('+angle(atan2(d.x-p.x,d.z-p.z)-p.yaw)+'rad)';
   const name=goal?.name||R[routeId]?.name||'Цель',metres=Math.max(1,Math.round(route.distance))+' м';
   if(name+metres!==caption){
     caption=name+metres;nav.querySelector('span').textContent=name;
     nav.querySelector('b').textContent=metres
   }
  }
  status.hidden=t.sec>until;tips.hidden=t.sec>helpUntil||!!route||!status.hidden
 }
 function frame(now){
  if(disposed)return;
  const elapsed=last?Math.min(.3,(now-last)/1000):0;last=now;
  frameId=requestAnimationFrame(frame);
  if(document.hidden||bridge.busy()){scene.resetMeter?.();if(kb.size||input.active||automatic)reset();return}
  if(open&&open!=='time'&&open!=='map'){
    if(open==='letter'&&t.sec<letterEnd){
      t.sec+=elapsed;scene.draw(p,t,used,null,lit)
    }
    return
  }
  t.sec+=elapsed;
  if(!open||open==='map'){
    if(p.m.id!=='graveyard')t.hour+=elapsed*speed/120;
    if(t.hour>=24){
      t.hour-=24;t.day++;
      if(annual)t.season=Object.keys(seasons)[(Object.keys(seasons).indexOf(t.season)+1)%4];
      condition()
    }
    if(t.secret){
      const q=t.secret;
      if(q.id==='meal')t.hour=q.phase?18.5:18+26/60+(.4960-26/60)*Math.min(1,(t.sec-q.sec)/5);
      if(!open)advance(Math.min(.255,elapsed));
      if(t.secret&&hypot(p.x-q.x,p.z-q.z)>3.2)stopStory()
    }else if(!open)advance(Math.min(.255,elapsed))
  }
  if(climate==='auto')t.weather=forecast[t.season].split(' ')[Math.floor(t.hour/4)%6];
  if(open==='map'){survey();atlasMap.update();return}
  const route=way();
  people=scene.draw(p,t,used,route?.points,lit);ambient.update(p,t);
  hud(route);savePose()
 }
 const restored=takePose();
 jump(restored?.id||initial);
 if(restored){
   const {x,z,yaw,pitch}=restored;
   if(plan.allowed(p.m,x,z)===p.m)Object.assign(p,{x,z,y:plan.yAt(p.m,z),yaw,pitch})
 }else{
   Object.assign(p,detailAt(view,p.m,plan));
   if(initial==='willow'&&view==='knot')Object.assign(p,{x:mouth.x,z:mouth.z+4.45,yaw:PI,pitch:.008});
   if(initial==='gates'&&view==='bank')Object.assign(p,{x:-64,z:-88,yaw:PI,pitch:.174});
 }
 condition();poseReady=true;savePose(true);frame(performance.now());
 if(tv&&prefs.tvPacked==='1'&&!document.hidden)ambient.unlock();
 return {jump,map,openGate,guide,menu:main,
   pause(){savePose(true);parked=true;ambient.pause();scene.resetMeter?.();close(false);cancelAnimationFrame(frameId);last=0},
   resume(){parked=false;if(!document.hidden)ambient.resume();scene.resetMeter?.();reset();input.resize();lastHud='';frame(performance.now())},
   escape(){if(!open&&t.secret){stopStory();notify('Наблюдение завершено');return true}if(!open)return false;if(open==='map')atlasMap.escape();else close();return true},dispose(){disposed=true;ambient.dispose();atlasMap.dispose();cancelAnimationFrame(frameId);aborter.abort();host.classList.remove('wc-touch','wc-right');scene.dispose()}}
}

