import {details} from '../castle/details.js';
import {layout,labelFloor,H} from '../castle/plan.js?v=10';
import {Mesh} from '../castle/mesh.js';
const $=id=>document.getElementById(id);
const [rooms,moved]=await Promise.all(['data/rooms.json?v=10','views/cameras.json'].map(p=>fetch(p).then(r=>r.json())));
const byID=new Map(rooms.map(r=>[r.id,r]));
const plan=layout(Object.fromEntries(byID));
const named=new Map(rooms.map(r=>[plan.zone(r.id),r.id]));
for(const m of plan.all)if(byID.has(m.id))named.set(m,m.id);
const captions={
 girls:'По зачарованной лестнице из гостиной можно подняться в спальню Гермионы, Лаванды и Парвати. В книгах число кроватей не уточняется. Здесь их пять, как в соседней спальне Гарри.',
 dorm:'У каждой из пяти кроватей в спальне Гарри есть балдахин, сундук и прикроватный столик. На письменном столе оставлена раскрытая книга.',
 placeSetting:'Рядом с приборами видны чеканные края тарелок, фигурные ножки бокалов и складки салфеток. Вдоль середины стола расставлены кувшины.',
 folio:'На дубовом столе раскрыт фолиант с орнаментом на полях. Кожаные спинки стульев простёганы ромбами.',
 retort:'На столе стоит медный перегонный аппарат. За котлами видны полки с подписанными флаконами.',
 fireside:'Возле витражных окон стоят кресла с резными спинками и стёганой обивкой в цветах факультета.',
 banquet:'За четырьмя столами факультетов в этом зале 320 мест. В свете парящих свечей мерцают украшения на двенадцати рождественских ёлках.',
 entrance:'Справа от дубовых дверей открывается Большой зал. Напротив него коридор ведёт к залу для первокурсников и кабинету № 11.',
 pear:'Коридор с натюрмортом соединяет кухонное крыло и гостиную Пуффендуя. За рамой с фруктами скрыт вход на кухню.',
 office:'Кабинет находится этажом выше каменной гаргульи. К нему ведёт отдельная лестница.',
 gryffindor:'За портретом Полной Дамы начинается гостиная. Две отдельные лестницы ведут из неё к спальням мальчиков и девочек.',
 trophy:'За витринами с кубками и наградами начинается галерея доспехов. Оттуда за гобеленом можно пройти к классу заклинаний.',
 shortcut:'За гобеленом лестница с поворотом соединяет четвёртый и второй этажи. В общую галерею третьего этажа она не выходит.',
 stairs:'Мраморная лестница ведёт с первого этажа на второй. У её подножия один спуск уходит к кухне, а другой — к учебным подземельям.',
 hall:'По обе стороны прохода под парящими свечами тянутся четыре факультетских стола. Дверь за преподавательским столом ведёт в комнату чемпионов.',
 kitchen:'Четыре кухонных стола стоят точно под столами факультетов этажом выше. Сравните их расположение на обоих планах.',
 library:'Между рядами книг проходит центральная дорожка. В глубине библиотеки начинается Особая секция.',
 restricted:'В Особую секцию можно попасть из библиотеки. На полках за оградой хранятся книги, для чтения которых нужно разрешение преподавателя.',
 willow:'У ивы тяжёлые нижние ветви и длинные тонкие прутья. Подойдите к корням, нажмите на сучок справа от лаза и спуститесь под землю.',
 knot:'Справа у корней виден сучок. В прогулке на него можно нажать мышью или коснуться пальцем. Замрут даже тонкие ветки.',
 bank:'Вид от школьных ворот. За заснеженным лугом видны замок и крона ивы. Вход в тайный ход спрятан у её корней.',
 spring:'На тонких побегах ивы раскрываются молодые листья.',
 summer:'Длинные гибкие побеги спускаются к земле. Тяжёлые нижние ветви раскачиваются под кроной.',
 autumn:'На ветвях остаются редкие жёлтые и медные листья.',
 tunnel:'Под корнями начинается земляной спуск. В низком ходе можно зажечь свет заклинанием «Люмос». Через низкий проём в конце туннеля можно попасть прямо в Визжащую хижину.',
 hut:'Стены из брёвен, очаг, медный котелок. За задней дверью начинается тропа к опушке.',
 merpeople:'Каменный тритон возвышается над площадью. За ним в толще воды виден обратный путь к озеру.',
 astronomy:'Над зубчатой стеной открывается небо. Загляните на башню после десяти вечера.',
 erised:'Зеркало в высокой позолоченной раме стоит на лапах с когтями. В стекле возникает волшебное сияние.',
 cabinet:'Сквозь открытый шкаф в Выручай-комнате можно пройти прямо в лондонскую лавку. Выйти из неё можно через парный шкаф.',
 borgin:'Лавка находится в Лютном переулке в Лондоне. С Хогвартсом её связывают два Исчезательных шкафа.',
 shack:'Доски на окнах, повреждённая мебель и следы когтей напоминают о прошлом хижины.',
 chamber:'За колоннами со змеями высечена каменная фигура Салазара Слизерина.'
};
let current,gen=0,shown=rooms;
const willowViews={willow:'Зима',spring:'Весна',summer:'Лето',autumn:'Осень',knot:'Сучок',bank:'У ворот',tunnel:'Под землёй'};
const hallViews={hall:'Утро · 09:12',banquet:'Ужин · 18:42'};
const options={hall:hallViews};
for(const [key,{room,title}] of Object.entries(details)){
 (options[room]??={[room]:'Общий вид'})[key]=title
}
const variants=Object.assign({},willowViews,...Object.values(options));
const params=new URLSearchParams(location.search);
let preferredLevel=params.get('compare')==='1'?50:0;
let early=params.has('archive');
$('timeline').onchange=()=>{
 early=$('timeline').checked;
 if(!preferredLevel)preferredLevel=50;
 render()
};
const compare=level=>{
 preferredLevel=level;
 $('bar').setAttribute('aria-valuetext','Прежний вид '+level+' %, нынешний '+(100-level)+' %');
 $('bar').value=level;$('comparison').style.setProperty('--p',level+'%');
 $('line').hidden=level===100||level===0;$('before').hidden=level<24;$('after').hidden=level>76;
 for(const b of $('split').children)b.setAttribute('aria-pressed',Number(b.dataset.level)===100?level===100:Number(b.dataset.level)===0?level===0:level>0&&level<100);
};
// One directory is shared by the persistent sidebar and the touch sheet.
const directorySheet=$('catalog'),browserButton=$('browse');
const narrow=matchMedia('(max-width:960px), (max-height:520px) and (max-width:1100px)');
const viewport=window.visualViewport;
function fitSheet(){
 if(!directorySheet.open)return;
 const height=viewport?.height||innerHeight;
 directorySheet.style.setProperty('--cvh',height+'px');
 directorySheet.style.setProperty('--offset',(viewport?.offsetTop||0)+'px');
 directorySheet.classList.toggle('compact',height<300)
}
function hideSheet(){
 if(!directorySheet.open)return;
 directorySheet.close();
 document.documentElement.classList.remove('show-catalog');
 browserButton.setAttribute('aria-expanded','false');
 $('viewer').after($('directory'))
}
browserButton.onclick=()=>{
 directorySheet.append($('directory'));
 document.documentElement.classList.add('show-catalog');
 browserButton.setAttribute('aria-expanded','true');
 directorySheet.showModal();
 fitSheet();highlight(true)
};
viewport?.addEventListener('resize',fitSheet);
viewport?.addEventListener('scroll',fitSheet);
window.addEventListener('resize',()=>{
 if(!narrow.matches)hideSheet();else fitSheet()
});
directorySheet.addEventListener('cancel',e=>{e.preventDefault();hideSheet()});
directorySheet.onclick=e=>{
 if(e.target!==directorySheet)return;
 const {top,bottom,left,right}=directorySheet.getBoundingClientRect();
 if(e.clientY<top||e.clientY>bottom||e.clientX<left||e.clientX>right)hideSheet()
};
$('dismiss').onclick=hideSheet;
$('resetfilters').onclick=()=>{
 $('find').value='';$('section').value='';directory();highlight(true)
};
function go(id){
 hideSheet();
 if(location.hash==='#'+id)render();
 else location.hash=id;
}
function offset(d){
 let n=shown.findIndex(r=>r.id===current.id);
 if(!shown.length)return;
 if(n<0)n=d>0?-1:0;
 go(shown[(n+d+shown.length)%shown.length].id)
}
$('planjump').onclick=()=>{
 $('survey').focus({preventScroll:true});
 $('survey').scrollIntoView({block:'start'})
};
$('prev').onclick=()=>offset(-1);
$('next').onclick=()=>offset(1);
$('bar').oninput=e=>compare(+e.target.value);
// A horizontal drag moves the split. A vertical drag still scrolls the page.
// Keep the real range input for keyboard and assistive technology.
const picture=$('comparison');
let drag;
function slide(e){
 const box=picture.getBoundingClientRect();
 compare(Math.max(0,Math.min(100,Math.round(100*(e.clientX-box.left)/box.width))))
}
picture.onpointerdown=e=>{
 if(e.target===$('bar'))return;
 if(!e.isPrimary||e.button!==0){drag=null;return}
 picture.setPointerCapture(e.pointerId);
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,active:false}
};
picture.onpointermove=e=>{
 if(drag?.id!==e.pointerId)return;
 if(!drag.active){
   const x=Math.abs(e.clientX-drag.x),y=Math.abs(e.clientY-drag.y);
   if(Math.max(x,y)<5)return;
   if(y>x){drag=null;return}
   drag.active=true
 }
 slide(e)
};
picture.onpointerup=e=>{
 if(drag?.id===e.pointerId)slide(e);
 drag=null
};
picture.onlostpointercapture=picture.onpointercancel=()=>{drag=null};
for(const button of $('split').children)button.onclick=()=>compare(+button.dataset.level);
const normal=s=>s.toLowerCase().trim().replaceAll('ё','е');
function highlight(scroll=false){
 const i=shown.indexOf(current);
 $('page').textContent=(i<0?'—':i+1)+' / '+shown.length;
 for(const b of $('places').children)if(b.dataset.id){
    const selected=b.dataset.id===current?.id;
    b.setAttribute('aria-current',selected);
    if(scroll&&selected&&(!narrow.matches||directorySheet.open)){
      const list=$('places'),y=b.getBoundingClientRect().top-list.getBoundingClientRect().top;
      if(y<0||y+b.clientHeight>list.clientHeight)list.scrollTop+=y-list.clientHeight*.37
    }
 }
}
// The 95 thumbnails use the full-resolution comparison images. Keep just
// the visible rows and a short lead-in decoded while scrolling the directory.
const thumbnails=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{
 for(const entry of entries){
   const image=entry.target;
   if(!image.isConnected)continue;
   if(entry.isIntersecting)image.src=image.dataset.source;
   else image.removeAttribute('src')
 }
},{root:$('places'),rootMargin:'190px 0px'}):null;
function directory(){
 thumbnails?.disconnect();
 const filter=$('section').value,q=normal($('find').value);
 $('resetfilters').hidden=!filter&&!q;
 shown=rooms.filter(r=>(!filter||r.area===filter)&&normal(r.name+' '+r.area+' '+r.detail).includes(q));
 $('places').replaceChildren();$('places').scrollTop=0;$('count').textContent=shown.length+' из '+rooms.length;
 for(const r of shown){
  const b=document.createElement('button');b.type='button';b.dataset.id=r.id;b.className='item';
  const img=new Image();img.alt='';img.decoding='async';img.dataset.source='views/present-'+r.id+'.webp?v=10';
  if(!thumbnails){img.loading='lazy';img.src=img.dataset.source}
  const title=document.createElement('span'),label=document.createElement('small');label.textContent=r.area;
  title.append(label,r.name);b.append(img,title);b.onclick=()=>go(r.id);$('places').append(b);thumbnails?.observe(img)
 }
 if(!shown.length)$('places').textContent='Совпадений нет. Измените запрос или выберите все разделы.';
 $('next').disabled=$('prev').disabled=!shown.length;highlight(false)
}
for(const area of new Set(rooms.map(r=>r.area)))$('section').add(new Option(area,area));
$('find').oninput=directory;$('section').onchange=directory;
$('find').onkeydown=e=>{if(e.key==='Enter'&&shown.length)go(shown[0].id)};
for(const [id,name] of Object.entries(variants)){
 const b=document.createElement('button');b.textContent=name;b.dataset.id=id;
 b.onclick=()=>go(id);$('extras').append(b)
}
async function render(){
 const code=location.hash.slice(1),key=byID.has(code)||Object.hasOwn(variants,code)?code:'hall';
 const closeup=Object.hasOwn(details,key)?details[key]:null;
 current=byID.get(key)||byID.get(closeup?.room||(key==='banquet'?'hall':key==='bank'?'gates':'willow'));
 const historic=early&&!closeup;
 $('chooseEra').hidden=!!closeup;$('timeline').checked=early;
 const id=current.id,token=++gen;
 const title=key==='bank'?'За школьными воротами':key==='knot'?'Сучок у корней':current.name;
 document.title=title+' · Галерея Хогвартса';
 const view=key!==id?'?view='+key:'';
 $('place').textContent=title;$('walk').href='./'+view+'#3d-'+id;
 const m=plan.zone(id);
 const place=m.type==='out'||m.type==='house'||m.type==='burrow' ? ({spring:'Весна',summer:'Лето',autumn:'Осень'}[key]||'Зима') : floorName(m);
 const group=options[id]||willowViews;
 $('area').textContent=current.area+'  ·  '+place+'  ·  '+(key==='banquet'?'18:42':'09:12');
 $('extras').hidden=!Object.hasOwn(variants,key)&&id!=='gates';
 $('extras').setAttribute('aria-label','Ракурс и время');
 for(const b of $('extras').children){
   b.hidden=!Object.hasOwn(group,b.dataset.id);
   b.setAttribute('aria-pressed',key===b.dataset.id)
 }
 $('description').textContent=captions[key]||current.desc;
 const archive=historic&&Object.hasOwn(willowViews,key);
 const viewChanged=historic&&(moved.includes(key)||moved.includes(id)||(archive&&key!=='bank'));
 $('note').textContent=(archive?'Сравнение с ранней версией. ':'')+(viewChanged?'Точки обзора различаются. ':'Ракурс сохранён. ')+(narrow.matches||matchMedia('(any-pointer:coarse)').matches?'Проведите пальцем по снимку, чтобы сравнить виды.':'Нажмите «Сравнить» и передвиньте разделитель.');
 survey(m,id,historic);
 $('msg').textContent='Загружаем виды…';const stage=$('comparison').parentElement;
 stage.setAttribute('aria-busy','true');
 highlight(true);
 if(narrow.matches||$('place').getBoundingClientRect().top<0)window.scrollTo(0,0);
 const pair=await Promise.all([historic?'prior':'v7','present'].map(async v=>{
   const image=new Image();image.src='views/'+v+'-'+key+'.webp?v=10';
   try{await image.decode();return image}catch{return null}
 }));
 if(token!==gen)return;
 if(pair.includes(null)){$('msg').textContent='Не удалось открыть вид. Обновите страницу.';return}
 $('past').src=pair[0].src;$('latest').src=pair[1].src;
 $('past').alt=title+' · предыдущая версия';$('latest').alt=title+' · текущая версия';
 compare(preferredLevel);stage.setAttribute('aria-busy','false')
}

// Floor plans and doorways use the same world axes as the Marauder’s Map.
// The comparison outline uses the footprint of the previous reconstruction,
// centred on the new room for size comparison, irrespective of relocation.
const decimal=new Intl.NumberFormat('ru',{maximumFractionDigits:2});
const fmt=n=>decimal.format(n);
const metres=n=>fmt(n)+' м';
const size=(w,d)=>fmt(w)+' × '+metres(d);
const floorName=m=>m.remote?m.remote:m.type==='ramp'?labelFloor(m.f)+' / '+labelFloor(m.f+1):labelFloor(m.f);
const oldFootprint=m=>({hall:[32,18],kitchen:[32,18],entrance:[20,18]})[m.id]||
 (m.type==='ramp'?[5.65,14]:[14,14]);
// The rooms whose floor also changed between the two published layouts.
const formerFloor={staff:2,mcgonagall:1,slughorn:0,bathroom:2,office:3,umbridge:5,owlery:6,eagle:7,dorm:8,girls:8};
const ceiling=m=>m.id==='astronomy'?'Открытое небо':metres(m.id==='filch'?4.17:m.type==='hall'||m.type==='foyer'?13.94:6.52);
const tag=(kind,cls,txt)=>{
 const el=document.createElement(kind);
 if(cls)el.className=cls;
 if(txt!=null)el.textContent=txt;
 return el
};
function link(id,cls,txt){
 const a=tag('a',cls,txt||byID.get(id).name);
 a.href='#'+id;
 return a
}
function metrics(rows){
 const dl=tag('dl');
 for(const [label,value] of rows){
   const field=tag('div');
   field.append(tag('dt','',label),tag('dd','',value));dl.append(field);
 }
 $('measurements').replaceChildren(dl)
}
// A corridor has no gallery photo. Its disclosure leads to real public views
// through that junction, never via an intervening named room or a portal.
function viaJunction(source,start,door){
 const seen=new Set([source,start]),queue=[{m:start,at:door}],dest=[];
 for(const {m,at} of queue){
   const away=d=>Math.hypot(d.x-at.x,d.z-at.z);
   for(const d of [...m.doors].sort((a,b)=>away(a)-away(b))){
     const n=d.other(m);
     if(seen.has(n))continue;
     if(named.has(n)){seen.add(n);dest.push(n)}
     else if(n.type!=='ramp'&&n.f===start.f){seen.add(n);queue.push({m:n,at:d})}
   }
 }
 // Some thresholds lead into an isolated stair shaft (towers, the trapdoor
 // or the underground pipe). Follow the flights to the first occupied landing.
 if(!dest.length){
   for(const {m} of queue){
     for(const d of m.doors){
       const n=d.other(m);
       if(seen.has(n))continue;
       seen.add(n);
       if(named.has(n))dest.push(n);
       else if(!dest.length)queue.push({m:n})
     }
   }
 }
 return dest
}
const thresholds={
 portrait:'За портретом Полной Дамы',fruit:'За картиной с фруктами',stone:'За каменной стеной',
 witch:'За статуей ведьмы',knocker:'Дверь с бронзовым орлом',griffin:'За гаргульей',
 oak:'Под люком',pipe:'За раковиной',serpent:'Дверь со змеями',arras:'За гобеленом'
};
function destinations(m,interior){
 const list=$('destinations');
 list.replaceChildren();
 $('neighbours').textContent=interior?'Куда ведут проходы':'Отсюда пешком';
 m.doors.forEach((d,i)=>{
   const n=d.other(m),id=named.get(n);
   const more=id?[]:viaJunction(m,n,d);
   const text=id==='grounds'?'Площадка перед замком':id?byID.get(id).name:n.name;
   const row=id?link(id,'exit',text):tag(more.length?'summary':'div','exit',text);
   const gate=d.owner===m?thresholds[d.finish]:m.id==='seventh'&&n.id==='inner'?'Напротив гобелена Варнавы':'';
   if(gate){
     const label=tag('span','exitName',text);
     label.append(tag('small','',gate));row.replaceChildren(label)
   }
   if(interior){
     row.prepend(tag('span','number',i+1));
     const mark=on=>$('outline').querySelector('[data-door="'+i+'"]')?.classList.toggle('marked',on);
     row.onmouseenter=row.onfocus=()=>mark(true);
     row.onmouseleave=row.onblur=()=>mark(false)
   }
   const note=d.subsurface?'Под корнями':interior?metres(d.w):'';
   if(note)row.append(tag('span','spanwidth',note));
   if(more.length){
     const panel=tag('details','junction'),links=tag('div','via');
     for(const neighbour of more){
       const id=named.get(neighbour);
       const floor=neighbour.f!==m.f&&interior?' · '+floorName(neighbour):'';
       links.append(link(id,'',byID.get(id).name+floor))
     }
     panel.append(row,links);list.append(panel)
   }else list.append(row)
 });
 const related=$('related');
 related.replaceChildren();
 const other=rooms.filter(r=>plan.zone(r.id)===m&&r.id!==current.id);
 const pair=m.id==='hall'?'kitchen':m.id==='kitchen'?'hall':null;
 const add=(label,id)=>{
   const p=tag('div');
   p.append(tag('span','',label),link(id));related.append(p)
 };
 if(pair)add(m.id==='hall'?'Этажом ниже':'Этажом выше',pair);
 for(const r of other)add('Другой вид',r.id)
}
function doorway(index){
 const target=$('destinations').children[index];
 if(target.tagName==='A')target.click();
 else if(target.tagName==='DETAILS'){
   target.open=!target.open;
   target.firstElementChild.focus({preventScroll:true});
   target.scrollIntoView({block:'nearest'})
 }
}
$('outline').onclick=e=>{
 const button=e.target.closest('[data-door]');
 if(button)doorway(Number(button.dataset.door))
};
// Reuse the collision footprints without constructing or uploading a 3D mesh.
class GroundPlan extends Mesh{
 box(){} cyl(){} ball(){} beam(){} glow(){} quad(){} face(){}
}
let structure;
async function placeFurniture(m,token,scale){
 if(m.type==='ramp')return;
 structure??=import('../castle/structure.js?v=10');
 const {buildZone}=await structure;
 if(token!==gen)return;
 if(!m.stations){
   const empty=()=>0;
   buildZone(m,plan,{hour:9.2,season:'winter',weather:'clear',sec:0,day:0,daylight:1},empty,new GroundPlan(empty,m));
 }
 const rectangles=m.blocks.map(([x,z,w,d])=>`<rect x="${(x-m.x-w)*scale}" y="${(m.z-z-d)*scale}" width="${w*2*scale}" height="${d*2*scale}" rx=".85"/>`).join('');
 $('furniture').innerHTML=rectangles;
 if(rectangles)$('legend').append(tag('span','fixture','Предметы'))
}
function drawPlan(m,id,w0,d0,changed){
 const s=Math.min(272/Math.max(m.w,w0),148/Math.max(m.d,d0));
 const w=s*m.w,d=s*m.d;
 const rect=(w,d,cls)=>`<rect class="${cls}" x="${-w/2}" y="${-d/2}" width="${w}" height="${d}"/>`;
 const ruler=[10,5,2,1,.5].find(m=>m*s<=76)||.5;
 const step=s*5;
 const p=plan.spawn(id);
 const pos=(x,z)=>`translate(${s*(x-m.x)} ${s*(m.z-z)})`;
 const openings=m.doors.map((door,i)=>{
   const x=door.axis==='x'?Math.sign(door.x-m.x):0;
   const y=door.axis==='z'?-Math.sign(door.z-m.z):0;
   const radius=door.w*s*.5;
   const disabled=$('destinations').children[i].tagName==='DIV';
   return `<g transform="${pos(door.x,door.z)}" data-door="${i}" class="${disabled?'fixed':''}">
    <path d="M${-y*radius} ${-x*radius}L${y*radius} ${x*radius}" stroke="#0e202b" stroke-width="5"/>
    <g transform="translate(${x*15} ${y*15})">
     <circle r="24" fill="transparent"/><circle r="11" class="pin"/><text y="5">${i+1}</text>
    </g>
   </g>`
 }).join('');
 const treads=m.type==='ramp'?Array.from({length:18},(_,i)=>`<path d="M${-w*.5} ${-d*.5+d*(i+1)/19}h${w}" stroke="#e6c49066"/>`).join(''):'';
 $('outline').innerHTML=`<svg viewBox="0 0 340 230" aria-label="План помещения и расположение проходов" role="img">
  <defs>
    <pattern id="grid" width="${step}" height="${step}" patternUnits="userSpaceOnUse">
     <rect width="${step}" height="${step}" fill="#162e3d"/><path d="M0 ${step}V0H${step}" fill="none" stroke="#4c6474" stroke-width=".8"/>
    </pattern>
    <clipPath id="boundary">${rect(w,d,'')}</clipPath>
  </defs>
  <g transform="translate(170 108)">
    ${rect(w,d,'walls')}
    <g id="furniture" clip-path="url(#boundary)"></g>
    ${treads}
    ${changed?rect(w0*s,d0*s,'original'):''}
    <g transform="${pos(p.x,p.z)} rotate(${p.yaw*180/Math.PI})">
     <path d="M0 0l-7-13q7-4 14 0z" fill="#7fe8df80"/><circle r="3.9" fill="#87ebe2" stroke="#112330" stroke-width="1.3"/>
    </g>
    ${openings}
  </g>
  <g transform="translate(13 215)">
    <path d="M0 -5v7m0 -2h${ruler*s}m0 -5v7" stroke="#c9dce7" stroke-width="1.5"/>
    <text x="${ruler*s+8}" y="4" fill="#c9dce7" font-size="14">${metres(ruler)}</text>
  </g>
 </svg>`;
 $('legend').replaceChildren(tag('span','origin','Начало прогулки'));
 if(changed)$('legend').append(tag('span','oldline','Прежний контур'));
 const token=gen;
 placeFurniture(m,token,s).catch(()=>{
   if(gen===token)$('legend').append(tag('span','','Обстановка не загрузилась.'))
 });
}
function zoomPlan(expanded){
 const box=$('outline'),button=$('zoomplan');
 box.classList.toggle('zoomed',expanded);
 button.textContent=expanded?'Весь план':'Увеличить план';
 button.setAttribute('aria-pressed',expanded);
 box.scrollLeft=expanded?(box.scrollWidth-box.clientWidth)*.5:0
}
$('zoomplan').onclick=()=>{
 const enlarge=!$('outline').classList.contains('zoomed');
 zoomPlan(enlarge);
 if(enlarge)$('drawing').scrollIntoView({block:'center'})
};
function survey(m,id,historic){
 zoomPlan(false);
 const interior=m.type!=='out'&&m.type!=='burrow';
 $('survey').hidden=false;
 $('planjump').querySelector('span').textContent=interior?'План и размеры':'Маршруты';
 $('drawing').hidden=$('measurements').hidden=!interior;
 $('survey').classList.toggle('landscape',!interior);
 destinations(m,interior);
 const [w,d]=historic?oldFootprint(m):[m.w,m.d];
 const changed=m.w!==w||m.d!==d;
 $('before').querySelector('b').textContent=interior?size(w,d):'';
 $('after').querySelector('b').textContent=interior?size(m.w,m.d):'';
 if(!interior){
   $('basis').textContent=m.type==='burrow'?'На плане длина прохода под корнями составляет '+metres(m.d)+'. В модели путь до хижины сокращён. Низкий проём в конце туннеля ведёт прямо в комнату.':'Здесь показаны соседние участки прогулки. Расстояния на местности условны.';
   return
 }
 const stair=m.type==='ramp',relocated=historic&&formerFloor[m.id]!=null&&formerFloor[m.id]!==m.f;
 metrics([
   ...(historic?[
     [relocated?'Было · '+labelFloor(formerFloor[m.id]):'Было',size(w,d)],
     [relocated?'Сейчас · '+labelFloor(m.f):'Сейчас',size(m.w,m.d)]
   ]:[['Размеры',size(w,d)],['Проходы',String(m.doors.length)]]),
   stair?['Подъём',metres(H)]:['Площадь',fmt(m.w*m.d)+' м²'],
   stair?['По склону',metres(Math.hypot(m.d,H))]:[m.id==='astronomy'?'Площадка':'До потолка',ceiling(m)]
 ]);
 drawPlan(m,id,w,d,changed);
 $('basis').textContent='План и размеры относятся к реконструкции. '+(changed?'Для сравнения контуры совмещены по центру. ':'')+'Числа в метрах рядом с названиями обозначают ширину проходов.'
}
addEventListener('hashchange',render);
directory();
render();
