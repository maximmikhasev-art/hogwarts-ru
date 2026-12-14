import {detailAt} from './details.js';
import {gestures} from './gestures.js';
import {follow} from './follow.js';
import {Mesh} from './mesh.js';
import {buildZone} from './structure.js?v=10';
import {measure,prepare} from './measured.js';
import {createTracker} from './residents.js?v=10';
import {createMap} from './marauders.js?v=10';
import {veiled,bookVisible} from './parchment.js?v=10';
import {PI,TAU,clamp} from './mesh.js';
import {createScene,angle} from './scene.js?v=10';
import {layout,labelFloor,tunnels,offsite,throughArch,reverseArrival} from './plan.js?v=10';
import {mouth,floorDepth} from './willow.js?v=10';
import {artifacts} from './magic.js?v=10';
import {timetable,schedules,residentLine} from './residents.js?v=10';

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
export function startWalk(host,initial,bridge){
 const {icon,R,P,special,departments}=bridge;
 const btn=(act,label,glyph='',cls='')=>`<button type="button" class="wc-btn ${cls}" data-w="${act}">${glyph?icon(glyph,19):''}<span>${label}</span></button>`;
 const plan=layout(R), aborter=new AbortController();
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
 host.innerHTML=`<canvas class="wc-scene" tabindex="0" aria-label="Трёхмерная прогулка по Хогвартсу"></canvas>
 <div class="wc-vignette"></div>
 <div class="wc-head"><button class="wc-title" data-w="place"><small></small><strong></strong><em></em></button>
 <div class="wc-tools">
 <button class="wc-clock" data-w="time" title="Время, погода и сезон" aria-label="Время, погода и сезон"><b></b><span></span></button>
 ${btn('map','Карта Мародёров','map')}${btn('schedule','Расписание','lessons')}${btn('more','Меню','journal')}</div></div>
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
 for(const [i,el] of [...host.querySelectorAll('.wc-tools .wc-btn')].entries()){
   el.setAttribute('aria-label',el.textContent);
   el.dataset.short=['Карта','Уроки','Меню'][i]
 }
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
   survey();reset();sheet.hidden=true;open='map';parchment.hidden=false;
   atlasMap.start({id:routeId,who:whoId},full||fullRoute);
   bridge.tone(620,.02,.65);bridge.tone(930,.02,.65,.12)
 }
 function stopGuide(){setAuto(false);routeId=null;whoId='';goal=null;fullRoute=false;nav.hidden=true;lastHud='';lastPath=null}
 function guide(id,who='',full=true){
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
 function close(focus=true){if(open==='map'){parchment.hidden=true;parchment.replaceChildren()}open='';sheet.hidden=true;paper.innerHTML='';reset();if(focus)canvas.focus({preventScroll:true})}
 function atlas(id){close(false);bridge.show(id)}
 function enterZone(id){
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
  else document.title=p.m.name+' · Хогвартс в 3D';
  lastMain=lastHud='';person=object=null;people=[];
  if(p.m.id==='level8'&&plan.revealed&&!routeId&&!whoId)unlock(false)
 }
 function jump(id){
  if(!plan.zone(id))return;
  descent=null;stopGuide();close();const m=plan.zone(id);unlock(veiled.has(m.id));
  p={...plan.spawn(id),m,pitch:m.type==='hall'?.18:m.type==='foyer'?.20:m.type==='ramp'?.29:id==='grounds'?.39:id==='willow'?.31:id==='pitch'?.45:id==='kitchen'?.13:.025,fov:zoom};
  p.pitch=plan.spawn(id).pitch??p.pitch;
  if(id==='duel')p.pitch=-.09;
  if(id==='goblet')p.pitch=-.08;
  scene.zone(m,t);
  Object.assign(p,reverseArrival(plan,id,displayId));
  status.hidden=true;enterZone(id)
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
   reset();open=kind;sheet.hidden=false;sheet.setAttribute('aria-label',name);get('.wc-booktop h2').textContent=name;paper.innerHTML=html;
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
 function main(){
  dialog('more','Прогулка по замку',`<div class="wc-grid">${[
   ['map','Карта Мародёров','map'],['list','Все 95 мест','door'],['controls','Управление','eye'],['time','Время и погода','star'],['schedule','Расписание','lessons'],['gallery','Галерея 3D-моделей','map'],['show:spells','Заклинания','spells'],['show:potions','Зелья','potions'],['show:people','Персонажи','people'],['show:journal','Дневник','journal'],
   ['show:lessons','Все упражнения','lessons'],['show:map','Атлас по книгам','map'],['show:about','О реконструкции','info'],
   ['light',lit?'Нокс':'Люмос','wand'],['audio',bridge.sound()?'Выключить звук':'Включить звук',bridge.sound()?'sound':'mute'],
   ...(document.fullscreenEnabled?[['wide',document.fullscreenElement?'Свернуть':'Во весь экран','expand']]:[])
  ].map(i=>btn(...i)).join('')}</div>
  <p class="wc-note">${touch()?'Ведите за центр круга, чтобы идти. Для обзора проведите пальцем по замку.':'W A S D · идти　 Мышь · обзор　 E · действие　 M · карта'}</p>`)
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


 function use(item){
  if(!item)return;
  if(item.id==='pear'&&p.m.id==='pear'&&p.m.gates?.[0].closed){openGate();return}
  const art=artifacts[item.id];if(!art)return;
  used[item.id]=t.sec;notify(art.result);
  p.yaw=atan2(item.x-p.x,item.z-p.z);p.pitch=atan2(-.32,Math.max(1,hypot(p.x-item.x,p.z-item.z)));
  for(const [j,f] of [587,880,1175].entries())bridge.tone(f,.04,1.3,j*.125)
 }
 function doAction(a){
  if(!a)return;
  const [op,v]=a.split(':');
  switch(op){
   case 'close':close();break;
   case 'show':atlas(a.slice(5));break;
   case 'time':timeMenu();break;
   case 'set':t.hour=Number(v);timeMenu();break;
   case 'more':main();break;
   case 'gallery':if(plan.zone(displayId)!==p.m){map();break}location.href='models.html#'+(displayId==='willow'&&t.season!=='winter'?t.season:displayId);break;
   case 'map':map();break;
   case 'reveal':openGate();break;
   case 'list':guidebook();break;
   case 'jump':jump(v);break;
   case 'meal':t.hour=Number(v);jump('hall');break;
   case 'schedule':schedule();break;
   case 'route':guide(v);break;
   case 'routeoff':stopGuide();break;
   case 'follow':if(routeId||whoId)setAuto(!automatic);break;
   case 'controls':controls();break;
   case 'lens':input.resetLens();break;
   case 'near':dialog('near','Что рядом',`<div class="wc-choices">${quickItems.map(item=>btn(...item)).join('')}</div>`);break;
   case 'place':if(plan.zone(displayId)===p.m)atlas('inspect');else map();break;
   case 'attend':{const q=timetable[Number(v)];t.hour=q.start+5/60;jump(q.id);notify(P[q.teacher].name+' · '+q.title,3);break}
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
   case 'audio':bridge.toggleAudio();main();break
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
  if(e.code==='KeyE'&&!a)notify('Подойдите к волшебному предмету или к собеседнику.');
  if(a){e.preventDefault();doAction(a)}
 });
 on(window,'keyup',e=>kb.delete(e.code));
 on(window,'blur',reset);on(document,'visibilitychange',reset);
 function aim(e){
   const box=canvas.getBoundingClientRect();
   const x=e.clientX-box.left-box.width*.5,y=box.top+box.height*.5-e.clientY;
   let nearest=null,best=1;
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
   for(const q of [...p.m.stations,...people]){
    const station=!!artifacts[q.id]&&p.m.stations.includes(q);
    let dx=q.x-p.x,dz=q.z-p.z,dy=q.y-p.y+(station?-.36:-.65),dist=hypot(dx,dz);
    if(dist>11||!inZone(q))continue;
    const a=dx*cos(p.yaw)-dz*sin(p.yaw),f=dx*sin(p.yaw)+dz*cos(p.yaw),z=f*cos(p.pitch)+dy*sin(p.pitch);
    if(z<.05)continue;
    const k=canvas.clientHeight/(2*Math.tan(p.fov/2)*z),u=(x-a*k)/(.52*k+11),v=(y-(dy*cos(p.pitch)-f*sin(p.pitch))*k)/(.87*k+11);
    if(hypot(u,v)<best){nearest=(station?'object:':'talk:')+q.id;best=hypot(u,v)}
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
  person=nearby(people,4.25,person);object=nearby(p.m.stations,5.35,object);
  if(id==='pear'&&!p.m.gates[0].closed)object=null;
  const beside=id==='willow'&&hypot(p.x-mouth.x,p.z-mouth.z)<6;
  let key=[id,routeId,displayId,lit,p.z>mouth.z+2,!!descent,beside,t.willowStill!=null,lesson?.start,person?.id,object?.id].join('|');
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
     const leaf=p.m.gates?.[0];
     if(leaf?.closed&&!(object?.id==='pear'))links.push(['reveal',gateNames[leaf.finish],'secret']);
     if(special[id]&&(!leaf||leaf.closed))links.push(['show:discover:'+id,'Исследовать вход','secret'])
   }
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
   if(id==='shack')links.push(['route:willow','Обратно под иву','secret']);
   if(id==='requirement')links.push(['route:portrait','К проходу за портретом','secret']);
   // Return along a real stair, threshold or shaft, preserving any closed doors.
   const back={borgin:'cabinet',pipe:'bathroom',chamber:'pipe',kitchen:'pear',hidden:'requirement'}[id];
   if(back)links.push(['route:'+back,R[back].name,'path']);
   let buttons=[];
   if(object)buttons.push(['object:'+object.id,artifacts[object.id].verb,'wand']);
   if(person&&P[person.id])buttons.push(['talk:'+person.id,P[person.id].name,'people']);
   action=buttons[0]?.[0]||links[0]?.[0]||'';
   quickItems=[...buttons,...links];
   // Prioritise the actual door, even with a nearby resident or a letter.
   const mainItem=quickItems.find(([a])=>['reveal','object:pear','still','crawl'].includes(a))||quickItems[0];
   quickActions.innerHTML=mainItem?btn(...mainItem,buttons.includes(mainItem)?'wc-gold':'')+
     (quickItems.length>1?btn('near','Ещё','', 'wc-options'):''):'';
   target.innerHTML=buttons.map(([a,l,g],i)=>btn(a,(!i?'<kbd>E</kbd> ':'')+l,g,!i?'wc-gold':'')).join('');
   const stableKey=JSON.stringify(links);
   if(local.dataset.items!==stableKey){
    local.dataset.items=stableKey;local.innerHTML=links.map(i=>btn(...i)).join('')
   }
  }
  let stamp=[clock(t.hour),t.weather,t.season,speed].join();
  if(stamp!==lastMain){
   lastMain=stamp;clockBtn.firstChild.textContent=(speed?'':'Ⅱ ')+clock(t.hour);
   clockBtn.lastChild.textContent=seasons[t.season]+' · '+climates[t.weather]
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
  if(document.hidden||bridge.busy()){if(kb.size||input.active||automatic)reset();return}
  if(open&&open!=='time'&&open!=='map')return;
  t.sec+=elapsed;
  if(!open||open==='map'){
    t.hour+=elapsed*speed/120;
    if(t.hour>=24){
      t.hour-=24;t.day++;
      if(annual)t.season=Object.keys(seasons)[(Object.keys(seasons).indexOf(t.season)+1)%4];
      condition()
    }
    if(!open)advance(Math.min(.255,elapsed))
  }
  if(climate==='auto')t.weather=forecast[t.season].split(' ')[Math.floor(t.hour/4)%6];
  if(open==='map'){survey();atlasMap.update();return}
  const route=way();
  people=scene.draw(p,t,used,route?.points,lit);
  hud(route)
 }
 jump(initial);
 Object.assign(p,detailAt(view,p.m,plan));
 if(initial==='willow'&&view==='knot')Object.assign(p,{x:mouth.x,z:mouth.z+4.45,yaw:PI,pitch:.008});
 if(initial==='gates'&&view==='bank')Object.assign(p,{x:-64,z:-88,yaw:PI,pitch:.174});
 condition();frame(performance.now());
 return {jump,map,openGate,escape(){if(!open)return false;if(open==='map')atlasMap.escape();else close();return true},dispose(){disposed=true;atlasMap.dispose();cancelAnimationFrame(frameId);aborter.abort();host.classList.remove('wc-touch','wc-right');scene.dispose()}}
}

