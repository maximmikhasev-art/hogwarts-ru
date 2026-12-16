import {layers,fullLayers,level,storey,floorHas,veiled,beyond,bookVisible,projection,drawFloor,drawRoute,inkDots,safe} from './parchment.js?v=e99055d1f7e2';
const normal=s=>s.toLowerCase().replaceAll('ё','е').replace(/[^\p{L}\d]+/gu,' ').trim();
const fresh=()=>({dx:0,dy:0,k:1});
const metres=d=>Math.round(d)+' м';
const alias={grounds:'У главного входа',third:'Одноглазая ведьма',passage:'Ход к кондитерской'};
const tabNames={places:'Места',people:'Люди',secret:'Тайники'};
const extras={
 forest:'Тропа на восток выводит к кентаврам.',
 centaurs:'Ронан и Бэйн стоят среди деревьев.',
 anglia:'Отсюда тропа к югу ведёт к единорогам.',
 unicorn:'Белая шерсть у взрослого единорога, серебристая у молодого.',
 hall:'Четыре стола факультетов стоят точно над кухонными. В 18:30 начинается ужин.',goblet:'Золотая черта на полу проходит в трёх метрах от Кубка.',library:'В глубине библиотеки находится вход в Особую секцию.',entrance:'Большой зал справа. У мраморной лестницы два спуска. Правый ведёт к кухне, левый — в подземелья.',hut:'Задняя дверь выходит на опушку. До первых деревьев десять футов.',seventh:'Задержитесь у гобелена и исследуйте вход. В книге дверь появляется после трёх проходов.',mirror:'В третьей книге проход за зеркалом уже обвалился.',third:'Нужное слово у горба ведьмы — «Диссендиум».',kitchen:'Посмотрите, как поднимаются блюда, в 18:26 школьного времени.',maze:'Вход со стороны стадиона. На плане видны все проходы между изгородями. В центре отмечен Кубок.',passage:'У дальней арки начинается переход без замера длины в подвал кондитерской.',tunnel:'Низкий ход под корнями ведёт прямо в Визжащую хижину.',shack:'Единственный выход ведёт под корнями Гремучей ивы.',cabinet:'Пройдите между створками шкафа, чтобы попасть в лондонскую лавку.',borgin:'Парный шкаф ведёт в тайник Выручай-комнаты.',willow:'Подойдите к корням. Нажмите на сучок справа от лаза, чтобы остановить ветви.'};
const shortFloor=f=>f===-1?'Глубины':f===0?'Подземелья':f===9?'Башни':f===10?'Земли':f===11?'Хижина':f===12?'Лондон':f;
const rose=`<svg class="mm-rose" viewBox="-48 -48 96 96" aria-hidden="true" fill="none" stroke="currentColor"><circle r="37"/><circle r="34"/><circle r="29" stroke-dasharray="1 4.07" stroke-width="5"/>${Array.from({length:8},(_,i)=>`<g transform="rotate(${45*i}) scale(${i%2?.66:1})"><path d="M0-45L-6-6L0 0L6-6Z" fill="#e6d1a0"/><path d="M0-45L6-6L0 0Z" fill="currentColor"/></g>`).join('')}<circle r="4.5" fill="#e8d2a2"/></svg>`;
// Quick help stays in the map so the current route remains selected.
function mapHelp(){
 return `<article><h2>Как читать карту</h2>
 <p>Красная стрелка отмечает ваше положение и направление взгляда. Чёрные точки показывают, где сейчас находятся обитатели замка.</p>
 <h3>Как добраться</h3>
 <p>Выберите место на пергаменте или в поиске. Нажмите «Показать путь», затем «Идти». Хотите сразу оказаться у цели? Нажмите «Перенестись».</p>
 <p>У запертого прохода прогулка остановится. Осмотрите вход и найдите способ его открыть.</p>
 <h3>Где искать</h3>
 <p>В режиме «По книге» пергамент скрывает Выручай-комнату и Хогсмид. Чтобы увидеть их, выберите «Полный план».</p>
 <p>В Запретном лесу ищите следы копыт и колёса среди корней. В поиске можно набрать «единорог», «Ронан» или «Форд».</p>
 </article>`
}
const landmarks={
 anglia:'машина автомобиль летающий фордик форд англия ford anglia уизли запретный лес',
 centaurs:'ронан бэйн бейн кентавр кентавры запретный лес',
 unicorn:'единорог единороги жеребёнок жеребята запретный лес'
};
export function createMap(root,bridge){
 const {plan,R,P,special,icon,clock,track,player,time,guide,travel,measure,close,pause,running,pace}=bridge;
 const el=s=>root.querySelector('.mm-'+s);
 const btn=(op,label,cls='')=>`<button class="${cls}" data-m="${op}">${label}</button>`;
 const mk=(cmd,ic,label)=>`<button data-m="${cmd}" aria-label="${label}" title="${label}">${icon(ic,18)}</button>`;
 const textOf=id=>alias[id]||R[id]?.name||plan.zone(id)?.name||'';
 const secret=id=>special[id]||['mirror','shortcut','chamber','passage','tunnel','shack','kitchen','hidden','portrait','trapdoor','requirement'].includes(id);
 const state={full:false,tab:'places',f:1,selected:'',who:'',camera:fresh(),visible:true};
 let sheetOpen=false,frame=0;
 let proj,inhabitants=[],path,viewKey='',footKey='',lastList='',lastTime=-10,followFloor=false;
 const here=()=>player().m;
 const present=()=>inhabitants.find(a=>a.id===state.who);
 const permitted=m=>m&&(state.full||bookVisible(m));
 const target=()=>state.who?present()?.m:plan.zone(state.selected);
 const playerFloor=()=>storey(here());
 const departure=()=>permitted(here());
 const rows=Object.values(R).sort((a,b)=>a.name.localeCompare(b.name,'ru'));
 // Work from the usable sheet bounds. The walk container shrinks above
 // a software keyboard and the margins account for island and home indicator.
 function layout(){
   const css=getComputedStyle(root);
   const width=root.clientWidth-parseFloat(css.paddingLeft)-parseFloat(css.paddingRight);
   const height=root.clientHeight-parseFloat(css.paddingTop)-parseFloat(css.paddingBottom);
   const compact=width<714||height<524;
   const searching=el('side')?.contains(document.activeElement);
   root.classList.toggle('mm-compact',compact);
   root.classList.toggle('mm-wide',compact&&width>=500&&height<524);
   const picker=el('picker'),container=compact&&!root.classList.contains('mm-wide')?el('board'):el('head');
   if(picker&&picker.parentElement!==container)container.prepend(picker);
   root.classList.toggle('mm-tight',height<320);
   root.classList.toggle('mm-small',width<355);
   if(compact&&searching)sheetOpen=true;
   if(!compact)sheetOpen=false;
   root.classList.toggle('mm-directory',sheetOpen);
   el('find')?.setAttribute('aria-expanded',String(sheetOpen))
 }
 function browse(show){
   if(!root.classList.contains('mm-compact'))return;
   sheetOpen=show;
   root.classList.toggle('mm-directory',show);
   el('find').setAttribute('aria-expanded',String(show));
   (show?el('return-map'):el('find')).focus({preventScroll:true})
 }
 function start(origin,forceFull=false){
   sheetOpen=false;
   proj=null;
   if(frame)cancelAnimationFrame(frame);
   frame=0;
   resize.disconnect();
   state.full=forceFull||state.full;path=null;
   state.selected=origin?.id||'';state.who=origin?.who||'';
   state.tab=state.who?'people':'places';state.f=departure()?playerFloor():10;state.camera=fresh();
   followFloor=!!state.who;viewKey=lastList=footKey='';lastTime=-10;
   root.innerHTML=`<div class="mm-page">
    <header class="mm-head">
     <div class="mm-brand"><div>Лунатик · Бродяга · Сохатый · Хвост</div><h2>Карта Мародёров</h2></div>
     <div class="mm-mode">${btn('book','По книге')}${btn('all','Полный план')}</div>
     <button class="mm-find" data-m="browse" aria-expanded="false" aria-controls="mm-directory-panel">${icon('search',18)}<span>Найти</span></button>
     <label class="mm-picker"><span></span><select aria-label="Этаж карты"></select></label>
     <div class="mm-time"><button class="mm-clock" data-m="pause"></button>${mk('close','close','Закрыть карту')}</div>
    </header>
    <div class="mm-body">
     <section class="mm-main">
      <nav class="mm-floors" aria-label="Этажи замка"></nav>
      <div class="mm-board">
       <div class="mm-cartouche">${rose}<span class="mm-area"></span></div>
       <img class="mm-print" alt="" src="castle/inkview.svg">
       <div class="mm-world"></div>
       <div class="mm-tools">${mk('locate','path','Где я?')}${btn('less','−','mm-less')}${mk('fit','expand','Показать весь этаж')}${btn('more','+','mm-more')}</div>
      </div>
      <div class="mm-key"><span><i></i>Вы</span><span><i></i>Обитатели</span><span><i></i>Путь</span>${btn('help',icon('inspect',17)+'Подсказки')}</div>
     </section>
     <aside class="mm-side" id="mm-directory-panel" aria-label="Поиск по карте">
      <button data-m="back" class="mm-return-map">${icon('map',18)}К карте</button>
      <div class="mm-tabs">${Object.entries(tabNames).map(([id,label])=>btn('tab:'+id,label)).join('')}</div>
      <div class="mm-input">${icon('search',19)}<input type="search" aria-label="Найти место или человека" placeholder="Место или имя" enterkeyhint="search" autocomplete="off"></div>
      <div class="mm-filterline"><button data-m="scope"></button><span></span></div>
      <div class="mm-list"></div>
     </aside>
    </div>
    <footer class="mm-foot"></footer>
    <section class="mm-notes" hidden><div>${btn('return','К карте','mm-primary')}<div class="mm-reading"></div></div></section>
    <section class="mm-blank" hidden><div>${icon('wand',46)}<h2>Чистый пергамент</h2>${btn('oath','Торжественно клянусь, что замышляю шалость, и только шалость.','mm-primary')}${btn('close','Убрать пергамент')}</div></section>
   </div>`;
   el('less').setAttribute('aria-label','Уменьшить');el('more').setAttribute('aria-label','Увеличить');
   state.only=false;
   layout();
   el('picker select').onchange=e=>floor(Number(e.target.value));
   resize.observe(root);
   resize.observe(el('world'));
   el('input input').oninput=()=>{lastList='';directory(true)};
   el('input input').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();el('list button')?.click()}};
   const w=el('world');
   bindMotion(w);
   if(!state.visible){erase();return}
   update(true);
   if(permitted(target()))floor(storey(target()),false);
   root.querySelector('[data-m="close"]').focus({preventScroll:true});
 }
 function floor(f,manual=true){
   state.f=f;state.camera=fresh();if(manual)followFloor=false;
   viewKey=lastList=footKey='';update(true);el('list').scrollTop=0
 }
 function choose(id,actor=false){
   state.selected=actor?'':id;state.who=actor?id:'';
   if(!target())return;
   followFloor=actor;
   if(!el('notes').hidden)notes(false);
   if(sheetOpen)browse(false);
   el('input input').blur();
   floor(storey(target()),false);
   const room=target();
   if(room?.id==='maze'&&proj){
     // A real plan rather than a thumbnail when the maze is selected.
     const fit=projection(plan,state.f,state.full,proj.W,proj.H,fresh());
     const side=Math.min(proj.W,proj.H);
     const k=Math.max(1,Math.min(8,side*.75/(fit.base*room.w)));
     state.camera={k,dx:(fit.W/2-fit.X(room.x))*k,dy:(fit.H/2-4-fit.Y(room.z))*k};
     redraw()
   }else if(room&&proj&&Math.min(proj.W,proj.H)<600&&proj.s*room.w<96){
     // Keep the approach visible when the selected clearing is at the edge.
     const k=Math.min(3.3,108/(proj.s*room.w));
     const margin=Math.min(54,proj.W*.15);
     const limit=Math.max(0,((proj.right-proj.left)*proj.s*k-proj.W)/2+margin);
     const dx=Math.max(-limit,Math.min(limit,(proj.W/2-proj.X(room.x))*k));
     state.camera={k,dx,dy:(proj.H/2-4-proj.Y(room.z))*k};
     redraw()
   }
   if(!root.classList.contains('mm-compact')&&!el('input input').value)el('list .on')?.scrollIntoView({block:'nearest'})
 }
 function redraw(){
   if(!root.childNodes.length)return;
   const board=el('world'),{clientWidth:w,clientHeight:h}=board;
   if(!w||!h)return;
   const {f,full,camera}=state;
   // Preserve the centre in model coordinates when rotating or resizing.
   if(proj&&proj.f===f&&proj.full===full&&camera.k>1&&(proj.W!==w||proj.H!==h)){
     // A taller destination footer can resize the board on the same frame
     // as a zoom. The pan already includes that zoom, so adjust only for size.
     const scale=projection(plan,f,full,w,h,camera).base/proj.base;
     camera.dx*=scale;camera.dy*=scale;
   }
   proj=projection(plan,f,full,w,h,camera);
   board.innerHTML=drawFloor(plan,proj,state.selected,R);
   el('print').hidden=f>=10||camera.k>1.06||Math.abs(camera.dy)>12||h-(proj.top-proj.bottom)*proj.s<155;
   el('area').textContent=level(f);
   el('cartouche').hidden=proj.Y(proj.top)<108||camera.k>1.1;
   el('print').hidden ||= (h-proj.Y(proj.bottom))<h*.26+33;
   if(!root.classList.contains('mm-compact')){
     const strip=el('floors'),current=strip.querySelector('[aria-current="true"]');
     if(current&&strip.scrollWidth>strip.clientWidth){
       const a=current.getBoundingClientRect(),b=strip.getBoundingClientRect();
       if(a.left<b.left||a.right>b.right)strip.scrollLeft+=(a.left+a.right-b.left-b.right)/2
     }
   }
   dots()
 }
 function dots(){
   if(!proj||!el('dots'))return;
   el('trail').innerHTML=drawRoute(plan,proj,path);
   el('dots').innerHTML=inkDots(proj,inhabitants,player(),state.who)
 }
 function directory(reset=false){
   const {full,tab,f,only}=state;
   const q=normal(el('input input').value);
   const qTest=s=>!q||q.split(' ').every(k=>normal(s).includes(k));
   const match=m=>permitted(m)&&(!only||floorHas(m,f));
   let records=[];
   if(q||tab!=='people')for(const r of rows){
     const m=plan.zone(r.id);
     if(!match(m)||!q&&tab==='secret'&&!secret(r.id)||!qTest(r.name+' '+(alias[r.id]||'')+' '+(landmarks[r.id]||'')))continue;
     records.push({key:'room:'+r.id,id:r.id,m,name:textOf(r.id),tag:secret(r.id)?'secret':'door',active:state.selected===r.id})
   }
   if(q||tab==='people')for(const a of inhabitants){
     if(!match(a.m)||!qTest(a.name+' '+(P[a.id]?.aliases||[]).join(' ')))continue;
     records.push({key:'actor:'+a.id,id:a.id,m:a.m,name:a.name,tag:'people',active:state.who===a.id,actor:true})
   }
   records.sort((a,b)=>Number(floorHas(b.m,f))-Number(floorHas(a.m,f))||a.name.localeCompare(b.name,'ru'));
   const key=[q,tab,only,full,f,state.selected,state.who,...records.map(r=>r.key+r.m.id)].join('|');
   if(key===lastList)return;
   lastList=key;
   const list=el('list'),scroll=list.scrollTop;
   let rest=false;
   list.innerHTML=records.map(({key:k,id,m,name,tag,active,actor})=>{
     const split=!rest&&!floorHas(m,f);
     if(split)rest=true;
     const where=actor?m.name+' · '+level(storey(m)):id==='stairs'?m.name:level(storey(m));
     return (split?'<div class="mm-other">Другие этажи и земли</div>':'')+btn(k,icon(tag,17)+`<span><strong>${safe(name)}</strong><small>${safe(where)}${!actor&&m===here()?' · вы здесь':''}</small></span>`,active?'on':'')
   }).join('')||`<p>${full?'Совпадений нет.':'На этом пергаменте ничего не видно.'} ${only?'Снимите ограничение по этажу.':!full?'Проверьте полный план.':'Попробуйте другое имя.'}</p>`;
   list.scrollTop=reset?0:scroll;
   for(let b of el('tabs').children)b.setAttribute('aria-pressed',String(!q&&b.dataset.m==='tab:'+tab));
   el('filterline button').textContent=only?'Только этот этаж':'Все этажи';
   el('filterline button').setAttribute('aria-pressed',String(only));
   el('filterline span').textContent=(q?'Найдено':tab==='people'?'На карте':'Мест')+' · '+records.length;
 }


 function footer(){
   const actor=present(),id=state.selected,m=target(),full=state.full;
   let heading=departure()?here().name:'За границей карты';
   let copy=departure()?'Выберите место или имя, чтобы увидеть путь.':'На полном плане можно увидеть ваше положение.';
   let actions='',note='',above=departure()?'Вы здесь · '+level(playerFloor()):'На пергаменте пусто';
   if(m){
     heading=actor?.name||textOf(id);
     above=level(storey(m))+(actor?' · '+m.name:'')+(actor?.walking?' · в пути':'');
     note=actor?.activity||extras[id]||'';
     if(path){
       const seconds=Math.max(1,Math.round(path.distance/pace()));
       copy=metres(path.distance)+' · '+(seconds>59?Math.floor(seconds/60)+' мин ':'')+(seconds%60)+(pace()>2?' с бегом':' с пешком');
       if(path.distance<1)copy='Вы на месте';
       else actions+=btn('go',icon('path',17)+(actor?'Следовать':'Показать путь'),'mm-primary')
     }else copy=departure()?'Путь с этого места не виден.':'Включите полный план для расчёта пути.';
     if(!actor)actions+=btn('jump','Перенестись');
     if(actor&&storey(m)!==state.f)actions+=btn('watch','К отметке');
     actions+=mk('reset','close','Снять выбор')
   }else if(state.who){
     heading='След потерян';above='Карта Мародёров';copy='Имя исчезло с пергамента.';actions=btn('reset','Снять выбор');
   }else{
     actions=btn('ink','Славная вышла шалость!','mm-phrase');
     if(!departure())actions=btn('all','Открыть полный план','mm-primary')+actions;
   }
   const key=[id,state.who,heading,above,actions,!!path].join('/');
   if(footKey!==key){
     footKey=key;
     el('foot').innerHTML=`<div class="mm-foot-title"><small>${safe(above)}</small><strong>${safe(heading)}</strong></div><div class="mm-summary"><span></span><small></small></div><div class="mm-actions">${actions}</div>`
   }
   el('summary span').textContent=copy;el('summary small').textContent=note
 }
 function update(force=false){
   if(!root.childNodes.length||root.hidden||!state.visible)return;
   const t=time();
   if(!force&&t.sec-lastTime<.22)return;
   lastTime=t.sec;
   const {full,who,selected,f}=state;
   inhabitants=track(t).filter(a=>!a.offstage&&permitted(a.m));
   const a=present(),m=target();
   if(who&&a&&followFloor&&storey(m)!==f){state.f=storey(m);state.camera=fresh();viewKey=''}
   if(m&&permitted(m)&&departure()){
     if(force||who||!path)path=measure(player(),m===a?.m?m.id:selected,a);
     if(!full&&path?.points.some(v=>!permitted(plan.zone(v.id))))path=null
   }else path=null;
   const seen=new Set(path?.points.flatMap(q=>{const z=plan.zone(q.id);return z.type==='ramp'?[z.f,z.f+1]:[storey(z)]})||[]);
   const key=[full,state.f,selected,...seen].join('|');
   if(viewKey!==key){
     viewKey=key;
     const sheets=full?fullLayers:layers;
     el('floors').innerHTML=sheets.map(i=>`<button data-m="floor:${i}" aria-current="${i===state.f}" aria-label="${level(i)}" title="${level(i)}" class="${seen.has(i)?'via':''} ${i===playerFloor()&&departure()?'home':''}">${shortFloor(i)}</button>`).join('');
     const picker=el('picker select');
     picker.innerHTML=sheets.map(i=>{
       const label=[level(i),i===playerFloor()&&departure()?'вы здесь':'',seen.has(i)?'путь':''].filter(Boolean).join(' · ');
       return `<option value="${i}">${safe(label)}</option>`
     }).join('');
     picker.value=String(state.f);
     el('picker span').textContent=state.f>=1&&state.f<=8?level(state.f):shortFloor(state.f);
     for(const b of el('mode').children)b.setAttribute('aria-pressed',String(b.dataset.m===(full?'all':'book')));
     redraw()
   }else dots();
   let stamp=clock(t.hour);
   if(stamp!==el('clock').textContent||el('clock').dataset.run!==String(!!running())){
     el('clock').dataset.run=String(!!running());
     el('clock').textContent=stamp;
     el('clock').title=running()?'Остановить время':'Продолжить ход времени';
     el('clock').setAttribute('aria-label',el('clock').title+' · '+clock(t.hour))
   }
   if(force||sheetOpen||!root.classList.contains('mm-compact'))directory();
   footer();
 }
 function erase(){
   state.visible=false;
   for(const el of root.querySelector('.mm-page').children)el.hidden=!el.classList.contains('mm-blank');
   el('blank button').focus({preventScroll:true})
 }
 function refresh(){
   if(!frame)frame=requestAnimationFrame(()=>{frame=0;if(!root.hidden&&state.visible)redraw()})
 }
 function zoom(k,x,y,dx=0,dy=0){
   const c=state.camera;
   const next=Math.max(1,Math.min(8,k)),ratio=next/c.k;
   const clamp=(offset,size,m)=>Math.max(-m,Math.min(m,offset+(size-offset)*(1-ratio)));
   const scale=proj.base*next;
   const span=(proj.right-proj.left)*scale,depth=(proj.top-proj.bottom)*scale;
   c.dx=clamp(c.dx+dx,(x??0)+dx,span*.49);
   c.dy=clamp(c.dy+dy,(y??0)+dy,depth*.49);
   c.k=next;
   if(k<1||next===1&&ratio<1)state.camera=fresh();
   refresh()
 }
 function bindMotion(w){
   const pointers=new Map();
   let moved=false,command='';
   // Reserve only the plan for map gestures. Notes stay natively zoomable.
   for(const type of ['gesturestart','gesturechange','contextmenu']){
     w.addEventListener(type,e=>e.preventDefault(),{passive:false})
   }
   w.onwheel=e=>{e.preventDefault();const r=w.getBoundingClientRect();zoom(state.camera.k*(e.deltaY>0?.82:1.22),e.clientX-r.x-r.width/2,e.clientY-r.y-r.height/2+4)};
   w.onpointerdown=e=>{
     if(e.button||!proj||pointers.size>=2)return;
     if(!pointers.size)command=e.target.closest('[data-m]')?.dataset.m||'';
     moved=pointers.size>0;
     pointers.set(e.pointerId,[e.clientX,e.clientY]);
     // Capture on the stable viewport as moving actor marks are replaced.
     try{w.setPointerCapture(e.pointerId)}catch{pointers.delete(e.pointerId)}
   };
   w.onpointermove=e=>{
     const last=pointers.get(e.pointerId);if(!last)return;
     const dx=e.clientX-last[0],dy=e.clientY-last[1];
     if(!moved&&Math.hypot(dx,dy)<6)return;
     moved=true;
     pointers.set(e.pointerId,[e.clientX,e.clientY]);
     const c=state.camera;
     if(pointers.size===2){
       const [a,b]=[...pointers.entries()].find(([id])=>id!==e.pointerId)[1];
       const d=Math.hypot(a-last[0],b-last[1]);
       const r=w.getBoundingClientRect();
       // Keep the map point under the old midpoint under the new one.
       if(d>10)zoom(c.k*Math.hypot(a-e.clientX,b-e.clientY)/d,
          (a+last[0]-r.width)/2-r.left,(b+last[1]-r.height)/2-r.top+4,dx/2,dy/2);
     }else zoom(c.k,0,0,dx,dy)
   };
   w.onpointercancel=w.onlostpointercapture=e=>{if(pointers.delete(e.pointerId))moved=true};
   w.onpointerup=e=>{
     const last=pointers.get(e.pointerId);
     if(!last)return;
     pointers.delete(e.pointerId);
     if(!moved&&command&&Math.hypot(e.clientX-last[0],e.clientY-last[1])<6)handle(...command.split(':'));
     command=''
   };
   // Screen readers may generate a click without a pointer sequence.
   w.onclick=e=>{if(e.detail)e.stopPropagation()}
 }
 function notes(show){
   if(show)el('reading').innerHTML=mapHelp();
   el('notes').hidden=!show;
   for(const s of ['head','body','foot'])el(s).inert=show;
   if(show){
     el('notes > div').scrollTop=0;
     el('notes button').focus({preventScroll:true});
   }else el('key button').focus({preventScroll:true})
 }
 function handle(op,v){
   switch(op){
    case 'close':close();return;
    case 'browse':browse(true);directory();return;
    case 'back':browse(false);return;
    case 'book':case 'all':
      state.full=op==='all';
      if(!permitted(target())){state.who=state.selected=''}
      floor(!state.full&&!layers.includes(state.f)?10:state.f,false);return;
    case 'pause':pause();break;
    case 'floor':floor(Number(v));return;
    case 'tab':state.tab=v;el('input input').value='';state.only=false;directory(true);return;
    case 'scope':state.only=!state.only;directory(true);return;
    case 'room':choose(v);return;
    case 'actor':choose(v,true);return;
    case 'watch':choose(state.who,true);return;
    case 'reset':state.selected=state.who='';path=null;bridge.stopGuide();floor(state.f);return;
    case 'fit':state.camera=fresh();redraw();return;
    case 'more':zoom(state.camera.k*1.5);return;
    case 'less':zoom(state.camera.k/1.5);return;
    case 'locate':if(!departure())state.full=true;floor(playerFloor());return;
    case 'ink':erase();return;
    case 'oath':state.visible=true;start(null);return;
    case 'jump':if(state.selected)travel(state.selected);return;
    case 'go':if(path&&target())guide(state.selected,state.who,state.full);return;
    case 'help':notes(true);return;
    case 'return':notes(false);return;
    default:return;
   }
   update(true)
 }
 root.onclick=e=>{const a=e.target.closest('[data-m]');if(a)handle(...a.dataset.m.split(':'))};
 root.onkeydown=e=>{
   if(e.key==='Tab'){
    const list=[...root.querySelectorAll('input,button,select,a[href]')].filter(b=>b.getClientRects().length&&!b.closest('[inert]'));
    if(e.shiftKey&&e.target===list[0]){e.preventDefault();list.at(-1).focus()}
    else if(!e.shiftKey&&e.target===list.at(-1)){e.preventDefault();list[0]?.focus()}
   }
   if(e.code==='KeyM'&&e.target.tagName!=='INPUT'&&!e.repeat){e.preventDefault();close()}
 };
 const resize=new ResizeObserver(()=>{
   if(root.hidden||!el('page')||!state.visible)return;
   const compact=root.classList.contains('mm-compact');
   layout();
   if(compact&&!root.classList.contains('mm-compact'))directory();
   refresh()
 });
 return {start,update,escape(){if(!el('notes').hidden){handle('return');return}if(sheetOpen){browse(false);return}close()},dispose(){cancelAnimationFrame(frame);resize.disconnect()}}
}

