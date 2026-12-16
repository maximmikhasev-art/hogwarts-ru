'use strict';
const $=id=>document.getElementById(id), world=$('world'),panel=$('panel'),content=$('content');
const esc=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const normal=s=>s.toLowerCase().replace(/ё/g,'е').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const names=['','Философский камень','Тайная комната','Узник Азкабана','Кубок огня','Орден Феникса','Принц-полукровка','Дары смерти'];
const small=(a,l,k='',cl='mini')=>`<button class="${cl}" data-a="${a}">${k?icon(k,18):''}${esc(l)}</button>`;
const main=(a,l,k='')=>small(a,l,k,'action primary');
const circle=(a,l,k)=>`<button class="round" aria-label="${l}" title="${l}" data-a="${a}">${icon(k,21)}</button>`;
const pages={map:'Атлас',people:'Герои',creatures:'Существа',spells:'Заклинания',potions:'Зелья',lessons:'Занятия',journal:'Дневник'};
const index=arr=>Object.fromEntries(arr.map(v=>[v.id,v]));
let rooms,people,spells,chapters,routes,R,P,S,at,prior=[],stack=[],dispose=null,walkController=null,sound=false,ac,gain,sfxTimer,noticeTimer,walkGeneration=0;
const special={
third:['passage','Коснуться горба палочкой','Прошептать «Диссендиум»'],
willow:['tunnel','Найти нарост между корнями','Нажать на нарост длинной веткой'],
bathroom:['pipe','Рассмотреть змейку на кране','Прошипеть «Откройся!»'],
pipe:['chamber','Подойти к каменным змеям','Прошипеть «Откройтесь!»'],
seventh:['requirement','Подумать о месте для занятий','Пройти мимо стены','Пройти мимо ещё раз','Пройти в третий раз'],
hogshead:['portrait','Найти портрет Арианы','Шагнуть в открывшийся проход'],
pear:['kitchen','Пощекотать грушу','Потянуть за ручку'],
gargoyle:['office','Произнести «Лимонный шербет»','Подняться по винтовой лестнице'],
fatlady:['gryffindor','Сказать «Капут драконис»','Пролезть через проём'],
slydoor:['slytherin','Сказать «Чистая кровь»'],
eagle:['ravenclaw','Постучать бронзовым орлом','Ответить «Круг не имеет начала»'],
trapdoor:['snares','Усыпить Пушка музыкой','Открыть люк'],
cabinet:['borgin','Войти в починенный шкаф','Открыть вторую дверцу'],
armour:['passageway','Отодвинуть край гобелена'],
honeydukes:['passage','Спуститься в подвал','Открыть люк под прилавком'],
requirement:['hidden','Выйти в коридор','Трижды пройти мимо, думая о тайнике']
};
const encounters={centaurs:'ronan bane',
entrance:'mcgonagall filch',hall:'hat harry ron hermione ginny seamus dean lavender parvati colin',gryffindor:'harry ron hermione neville fred george percy',dorm:'harry ron dean seamus neville',girls:'hermione lavender parvati',stairs:'nick peeves',pitch:'wood hooch angelina lee cho harry',hut:'hagrid',paddock:'hagrid',forest:'firenze',chamber:'tom ginny',bathroom:'myrtle',kitchen:'dobby winky kreacher',seventh:'dobby',staff:'mcgonagall flitwick sprout',charms:'flitwick hermione',transfiguration:'mcgonagall',dungeon:'snape baron',slytherin:'draco pansy baron',ravenclaw:'luna cho grey',hufflepuff:'cedric hannah ernie friar',library:'pince hermione',office:'dumbledore',infirmary:'pomfrey',potions:'snape slughorn',defence:'lupin moody lockhart quirrell umbridge',history:'binns lupin',divination:'trelawney',greenhouse:'sprout neville',requirement:'harry luna ginny dobby',hogshead:'aberforth',broomsticks:'rosmerta',cave:'sirius',fatlady:'lady',ghosts:'nick myrtle baron friar',champions:'cedric fleur krum harry',station:'molly arthur',gates:'tonks',village:'stan',goblet:'rita',duel:'lockhart snape',trophy:'filch',third:'fred george',owlery:'cho',tomb:'harry',lake:'harry hermione',dormitory:'neville'
};
const findPeople=id=>(encounters[id]||((P[id]?.line)?id:'')).split(' ').map(i=>P[i]).filter(Boolean);
const departments={
 charms:['Заклинания','flitwick','leviosa lumos nox alohomora accio reparo engorgio reducio aguamenti colloportus impervius silencio finite avis dissendium sonorus quietus orchideous aparecium pointme locomotor mobiliarbus descendo erecto scourgify tergeo meteolojinxrecanto flagrate'],
 defence:['Защита от Тёмных сил','lupin','riddikulus patronus expelliarmus protego relashio liberacorpus muffliato specialis homenum prior deletrius salvio totalum repello cave horribilis'],
 transfiguration:['Трансфигурация','mcgonagall','evanesco geminio duro glisseo piertotum portus'],
 requirement:['Отряд Дамблдора','harry','expelliarmus protego patronus leviosa accio silencio'],
 history:['Урок Патронуса','lupin','patronus'],duel:['Дуэльный клуб','lockhart','expelliarmus protego']
};
const department=id=>Object.keys(departments).find(i=>departments[i][2].split(' ').includes(id))||'charms';
const roomPic=id=>'art/'+R[id].art+'.webp';
const route=(from,to)=>routes.find(([a,b])=>a===from&&b===to||b===from&&a===to);
const storage='hogwarts.visitor.2';let log={seen:[],notes:{},brews:[],casts:[]};try{Object.assign(log,JSON.parse(localStorage.getItem(storage))||{})}catch{}
function save(){try{localStorage.setItem(storage,JSON.stringify(log));return true}catch{return false}}
function record(k,v){log[k]=[v,...log[k].filter(i=>i!==v)];save()}
function toast(msg){clearTimeout(noticeTimer);$('toast').textContent=msg;$('toast').classList.add('visible');noticeTimer=setTimeout(()=>$('toast').classList.remove('visible'),2600)}
function ref(key,more=''){const [a,b]=key.split('.');return `<div class="ref">${more} <b>Книга ${a} · ${names[a]}</b> · Глава ${b} «${esc((chapters[key]||'').replace(/^«(.*)»$/,'$1'))}»</div>`}
function dock(){
 const tab=(act,label,ic=act,aria=label)=>`<button data-a="${act}" aria-label="${aria}" aria-haspopup="dialog">${icon(ic,23)}<span>${label}</span></button>`;
 $('ribbon').innerHTML=`<div class="switcher" role="group" aria-label="Режим прогулки">${['2D','3D'].map((m,i)=>`<button data-a="mode:${m}" aria-pressed="${!i}">${m}</button>`).join('')}</div>
 <div class="volumes" role="group" aria-label="Энциклопедия">${['people','creatures','spells','potions'].map(a=>tab(a,pages[a])).join('')}</div>
 <div class="utility"><button data-a="tournament" aria-label="Турнир волшебников" title="Турнир волшебников">${icon('trophy',23)}<span>Турнир</span></button>${tab('marauders','Карта','map','Карта Мародёров')}${tab('sections','Меню')}</div>`;
}
function setMode(in3D){
 $('ribbon').querySelectorAll('.switcher button').forEach((button,n)=>button.setAttribute('aria-pressed',String(Boolean(n)===in3D)));
 $('walk').hidden=!in3D;world.inert=in3D;world.classList.remove('clean')
}
function sections(){
 const group=(label,items,style='')=>`<section class="shelf ${style}"><h3>${label}</h3><div>${items.map(i=>small(...i)).join('')}</div></section>`;
 return '<div class="shelves">'+group('Замок и окрестности',[
   ['map','Все места','door'],['marauders','Карта Мародёров','map'],
   ['inspect','Об этом месте','inspect'],['forestGuide','Тропы леса','forest']
 ],'explore')+group('Энциклопедия',[
   ['books','Семь книг · Указатель по главам','inspect'],
   ['people','Герои','people'],['creatures','Существа','creatures'],
   ['spells','Заклинания','spells'],['potions','Зелья','potions']
 ],'reference')+group('Школьная жизнь',[
   ['lessons','Занятия','lessons'],['journal','Дневник','journal'],
   ['tournament','Турнир волшебников','trophy']
 ],'secondary')+group('Настройки и помощь',[
   ['about','Как гулять','info'],['audio',sound?'Выключить звук':'Включить звук',sound?'sound':'mute'],
   /* TV pairing */
   ...(document.fullscreenEnabled?[['full',document.fullscreenElement?'Свернуть':'Во весь экран',document.fullscreenElement?'shrink':'expand']]:[])
 ],'secondary')+'</div>';
}
// This is an index into the existing citations, not a full chapter transcript.
// Derive it only when opened, so it needs no network or startup work.
let byChapter;
function bookIndex(){
 if(byChapter)return byChapter;
 const refs={};
 const add=(ref,group,to,name)=>{
  if(!Object.hasOwn(chapters,ref))return;
  const groups=refs[ref]??={};
  (groups[group]??=[]).push([to,name]);
 };
 for(const [records,group,kind] of [[rooms,'Места','place'],[people,'Герои','person'],[wildlife,'Существа','beast'],[spells,'Заклинания','spell']]){
  for(const row of records)add(row.ref,group,kind+':'+row.id,row.name);
 }
 byChapter=refs;
 return refs
}
function bookRows(volume){
 const matches=Object.keys(bookIndex()).filter(key=>key.startsWith(volume+'.')).sort((a,b)=>Number(a.split('.')[1])-Number(b.split('.')[1]));
 return '<ol class="bookIndex">'+matches.map(key=>{
  const title=chapters[key].replace(/^«(.*)»$/,'$1');
  return `<li><button data-a="chapter:${key}"><b>${key.split('.')[1]}</b><span>${esc(title)}</span></button></li>`
 }).join('')+'</ol>'
}
// WebKit rate-limits history writes. Coalesce bursts of navigation without losing the last place.
let stamps=[],pendingBookmark;
function bookmark(key){
 const now=Date.now();stamps=stamps.filter(t=>t>now-10100);
 if(pendingBookmark)clearTimeout(pendingBookmark);
 const retry=()=>{pendingBookmark=setTimeout(()=>bookmark(key),Math.max(200,(stamps[0]||now)+10120-now))};
 if(stamps.length>=85){retry();return}
 try{history.replaceState(null,'','#'+key);stamps.push(now)}
 catch(e){if(e.name!=='SecurityError')throw e;retry()}
}
function openScene(id,remember=true){
 if(!Object.hasOwn(R,id))return;
 if($('walk').hidden===false)leaveWalk(false);
 closePanel();world.classList.remove('clean');
 if(remember&&at&&at!==id)prior.push(at);
 at=id;const r=R[at],home=id==='grounds';record('seen',id);
 document.title=r.name+(home?' · Прогулка по замку':' · Хогвартс');bookmark(id);
 $('plate').innerHTML=`<button data-a="clean" aria-label="Скрыть или вернуть подписи" style="--art:url('${roomPic(id)}')"><img src="${roomPic(id)}" alt="${esc(r.desc)}" draggable="false"><span>${icon('eye',21)}</span></button>`;
 $('placeName').innerHTML=`<small>${home?'Школа чародейства и волшебства':r.area}</small><strong>${r.name}</strong>`;
 $('synopsis').textContent=r.desc;
 let choices=[];
 if(home)choices=[['go:entrance','В замок','entrance'],['forestGuide','В лес','forest'],['go:lake','К озеру','lake'],['map','Все места','door']];
 else{
   if(special[id])choices.push(['discover:'+id,'Тайник','secret']);
   else if(departments[id]||id==='potions')choices.push([id==='potions'?'potions':'class:'+id,'Занятие','lessons']);
   else if(forestTrail.includes(id))choices.push(['forestGuide','Тропы леса','forest']);
   else if(id==='entrance')choices.push(['go:hall','Большой зал','entrance']);
   else if(id==='library')choices.push(['spells','Заклинания','spells']);
   if(findPeople(id).length)choices.push(['here','Встречи','people']);
   choices.push(['inspect','Все выходы','door']);
   if(choices.length<3)choices.push(['map','Все места','map']);
   choices.push(['back','Назад','back']);
 }
 $('exits').innerHTML=choices.map(([a,l,k])=>`<button data-a="${a}">${icon(k,20)}<span>${l}</span></button>`).join('');
 tone([293.66,369.99,440,587.33][r.name.length%4],.06,2)
}
function enterTournament(){
 // Use the active location even if WebKit has deferred the latest hash update.
 const anchor=($('walk').hidden?'':'3d-')+at;
 closePanel();
 location.assign('./remote/?solo=1&v=20.2#'+encodeURIComponent(anchor));
}
function action(id){if(!id)return;const [a,b]=id.split(':');switch(a){
 case 'mode':if(b==='3D'&&$('walk').hidden)enterWalk(at);else if(b==='2D'&&!$('walk').hidden)leaveWalk();return;
 case 'tournament':enterTournament();return;
 case 'sections':if(walkController)walkController.menu();else show('sections');return;
 case 'guide':closePanel();walkController?.guide(b);return;
 case 'reveal':if(walkController){closePanel();walkController.openGate(b)}return;
 case 'go':if(walkController){closePanel();walkController.jump(b)}else openScene(b);return;
 case 'back':openScene(prior.pop()||'grounds',false);return;
 case 'prev':prev();return;
 case 'close':closePanel();return;
 case 'clean':world.classList.toggle('clean');return;
 case 'audio':toggleAudio();if(panel.open)render();return;
 case 'full':(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>toast('Полноэкранный режим недоступен'));return;
 case 'marauders':closePanel();if(walkController)walkController.map();else enterWalk(at,true);return;
 case 'walk':if(walkController)closePanel();else enterWalk(b||at);return;
 case 'leave':leaveWalk();return;
 case 'note':{const v=$('memo').value.trim();if(v)log.notes[at]=v;else delete log.notes[at];$('noteStatus').textContent=save()?(v?'Записано':'Заметка удалена'):'Запись доступна только до закрытия вкладки';return}
 case 'step':step();return;
 case 'focus':{const v=stack.at(-1);v.edge=R[v.focus||at].links.includes(b)?v.focus||at:null;v.focus=b;v.scroll=0;render();return}
 case 'more':$('more')?.click();return;
 default:show(id)
}}
function release(){if(dispose){const fn=dispose;dispose=null;fn()}}
function closePanel(){release();stack=[];if(panel.open)panel.close();content.innerHTML=''}
function prev(){
 if(stack.length<2){
   const origin=stack[0]?.walkMenu;closePanel();if(origin)walkController?.menu(origin);return
 }
 const previous=stack.pop();render();
 if(['sections','books','book','chapter'].includes(stack.at(-1).id.split(':')[0])){
   const match=[...content.querySelectorAll('button[data-a]')].find(btn=>btn.dataset.a===previous.id);
   match?.focus({preventScroll:true})
 }
}
function fromWalkMenu(id){stack.push({id,walkMenu:'show:'+id});render()}
function show(id){if(stack.length)stack.at(-1).scroll=content.scrollTop;stack.push({id});render()}
function render(){
 release();const v=stack.at(-1),[key,b]=v.id.split(':');let title=pages[key],kicker='Хогвартс',html='',wide=false,after;const r=R[at];
 if(key==='forestGuide'){
  title='Тропы Запретного леса';kicker='Окрестности';wide=true;
  html='<div class="trails">'+forestTrail.map(i=>`<article><button data-a="place:${i}"><img src="${roomPic(i)}" alt=""><strong>${R[i].name}</strong></button><div>${i===at?'<span>Вы здесь</span>':small('go:'+i,'Перейти','door')+small((walkController?'guide:':'route:')+i,walkController?'Проложить путь':'Путь','path')}</div></article>`).join('')+'</div>';
 }else if(key==='beast'){
  const item=wildlife.find(i=>i.id===b);
  title=item.name;kicker=item.group;
  html=`<img class="banner" src="${roomPic(item.room)}" alt=""><p class="para">${item.desc}</p>${ref(item.ref)}
    <div class="tags">${item.cast.map(k=>small('person:'+k,P[k].name,'people')).join('')}</div>
    <h3>Место из истории</h3><div class="actions">${main('go:'+item.room,R[item.room].name,'door')}${item.room===at?'':small((walkController?'guide:':'route:')+item.room,walkController?'Проложить путь':'Путь отсюда','path')}${forestTrail.includes(item.room)?small('forestGuide','Тропы леса','forest'):''}</div>`;
 }else if(['map','people','spells','here','creatures'].includes(key)){
  wide=true;title=key==='here'?'Встречи':key==='map'?'Все места':key==='spells'?'Книга заклинаний':pages[key];
  kicker=({here:r.name,map:'Замок и окрестности',people:'Персонажи семи книг',creatures:'Волшебный мир',spells:'Библиотека'})[key];
  after=()=>directory(key,v)
 }else if(key==='inspect'||key==='place'){
  const loc=key==='place'?R[b]:r,here=at===loc.id;
  title=loc.name;kicker=loc.area;
  html=`<img class="banner" src="${roomPic(loc.id)}" alt=""><p class="para">${loc.desc}</p>`;
  if(!here&&walkController)html+=small('guide:'+loc.id,'Проложить путь','path');
  if(!here)html+=`<div class="actions">${main('go:'+loc.id,'Перейти сюда','path')}${small('route:'+loc.id,'Путь отсюда','map')}</div>`;
  if(here&&special[at])html+=main('discover:'+at,'Исследовать вход','secret');
  if(here&&!walkController)html+=' '+small('walk','Прогулка в 3D','cube');
  html+=`<div class="detail"><h3>${loc.detail}</h3>${loc.lore}${ref(loc.ref)}</div>`;
  if(here&&findPeople(at).length)html+='<h3>Встречи</h3><div class="tags">'+findPeople(at).map(c=>small('person:'+c.id,c.name)).join('')+'</div>';
  html+='<h3>Куда ведут пути</h3><p class="dim">Некоторые переходы объединяют несколько коридоров. Раскрытые в книгах связи отмечены ссылкой на главу.</p>'+loc.links.map(i=>routeBlock(loc.id,i,here)).join('');
 }else if(key==='route'){
  const path=shortest(at,b);title='Путь от места прогулки';kicker=R[b].name;html='<p class="dim">Кратчайшая цепочка переходов по нашей схеме. Нажмите на название, чтобы оказаться в выбранном месте.</p><div class="navpath">'+path.map(i=>small('go:'+i,R[i].name)).join('<span>·</span>')+'</div><h3>Связи между местами</h3>'+path.slice(1).map((i,j)=>routeBlock(path[j],i,false)).join('');
 }else if(key==='discover'){
  title=R[b].detail;kicker=R[b].name;
  html=`<img class="banner" src="${roomPic(b)}" alt=""><p class="para">${R[b].desc}</p><div id="steps"></div><details class="source"><summary>Эпизод из книги</summary>${R[b].lore}${ref(R[b].ref)}</details>`;
  after=()=>step(true);
 }else if(key==='person'){
  const p=P[b];title=p.name;kicker=p.group;
  const related=rooms.filter(n=>findPeople(n.id).includes(p));html=`<p class="para">${p.role}</p>${p.aliases?.length?'<div class="dim">Также в указателе · '+p.aliases.map(esc).join(', ')+'</div>':''}${ref(p.ref,'Упоминание · ')}`;
  if(p.line)html+=`<div class="detail"><p class="para">«${p.line}»</p><span class="dim">Реплика для прогулки, сочинённая по мотивам книг</span></div>`;
  if(related.length)html+='<h3>Места встречи</h3><div class="tags">'+related.map(i=>small('go:'+i.id,i.name,'path')).join('')+'</div>';
  const cls=Object.keys(departments).find(i=>departments[i][1]===b);
  if(cls||['snape','slughorn'].includes(b))html+='<div class="actions">'+main(cls?'class:'+cls:'potions','К занятию','lessons')+'</div>';
  html+=connections(p.ref,b);
 }else if(key==='spell'){
  const s=S[b],law=window.spellLaw,restricted=law.forbidden(s),caller=stack.at(-2);
  if(caller?.id==='spells'||caller?.id.startsWith('spell:'))caller.restoreSpell=b;
  title=s.name;kicker=restricted?law.group:s.group;
  html=`<p class="para">${esc(s.effect)}</p>${ref(s.ref)}<div class="detail">${s.formula?'Формула · '+esc(s.formula):'В этом описании словесная формула не приведена.'}${s.latin?' · <i lang="en">'+esc(s.latin)+'</i>':''}${s.variants.length?'<br>Другие варианты · '+s.variants.map(esc).join(', '):''}</div>`;
  if(restricted)html+='<div class="actions">'+small('try:'+b,'Попробовать','wand','action pr-attempt')+'<span class="dim">Запретное заклятие</span></div>';
  else if(law.canPractise(s))html+='<div class="actions">'+main('try:'+b,'Попробовать','wand')+small('class:'+department(b),departments[department(b)][0],'lessons')+'</div>';
  html+=connections(s.ref,b);
 }else if(key==='lessons'){
  wide=true;title='Занятия';kicker='Учебные классы';
  html='<p class="dim">Можно сразу попробовать чары или понаблюдать за зельем. Подбор упражнений и движения палочки условны.</p><div class="list">'+['charms','potions','defence','transfiguration','requirement','history','duel','library'].map(i=>`<button class="study" data-a="${i==='potions'?'potions':i==='library'?'spells':'class:'+i}"><img src="${roomPic(i)}" alt=""><b>${i==='potions'?'Зельеварение':i==='library'?'Библиотека':departments[i][0]}</b></button>`).join('')+'</div>';
 }else if(key==='class'){
  const [subject,tutor,ids]=departments[b];title=subject;kicker='Занятие';wide=true;
  html=`<img class="banner" src="${roomPic(b)}" alt=""><div class="tags">${small('person:'+tutor,P[tutor].name,'people')}${small('go:'+b,'Посетить место','door')}</div><h3>Упражнения с палочкой</h3><div class="list">${ids.split(' ').map(i=>entry('try:'+i,S[i].name,S[i].group,'wand')).join('')}</div>`;
 }else if(key==='try'&&window.spellLaw.forbidden(S[b])){
  title=S[b].name;kicker=window.spellLaw.group;
  after=()=>{dispose=window.startLesson(content,S[b],null,prev)};
 }else if(key==='try'&&window.spellLaw.canPractise(S[b])){
  wide=true;title=S[b].name;kicker=departments[department(b)][0];after=()=>{dispose=window.startLesson(content,S[b],()=>record('casts',b),prev)}
 }else if(key==='potions'){
  wide=true;title='Зельеварение';kicker='Подземелья';html='<div id="brew"></div><div class="actions">'+small('go:potions','В класс зельеварения','door')+'</div>';
  after=()=>{dispose=window.startPotions($('brew'),n=>record('brews',n),()=>{if(stack.at(-2)?.id==='lessons')prev();else{stack.pop();show('lessons')}})}
 }else if(key==='sections'){
  title='Хогвартс';kicker='Меню';html=sections();
 }else if(key==='books'){
  title='Семь книг';kicker='Указатель по главам';
  html='<p class="dim">Выберите книгу, чтобы найти места, героев и заклинания по главам.</p><ol class="bookIndex volumesIndex">'+
    names.slice(1).map((name,i)=>`<li><button data-a="book:${i+1}"><b>${['I','II','III','IV','V','VI','VII'][i]}</b><span>${name}</span></button></li>`).join('')+'</ol>';
 }else if(key==='book'&&names[b]){
  title=names[b];kicker='Книга '+b;
  html='<p class="dim">Здесь собраны главы, на которые ссылается энциклопедия.</p>'+bookRows(b);
 }else if(key==='chapter'&&Object.hasOwn(bookIndex(),b)){
  const [volume,part]=b.split('.');
  title=chapters[b];kicker=names[volume]+' · Глава '+part;
  html=Object.entries(bookIndex()[b]).map(([group,links])=>'<h3>'+group+'</h3><div class="tags">'+links.map(([id,name])=>small(id,name)).join('')+'</div>').join('');
 }else if(key==='journal'){
  title='Дневник';kicker=r.name;
  html=`<p class="dim">Заметки и история прогулок остаются в этом браузере.</p><textarea class="input" id="memo" placeholder="Что запомнилось в этом месте?" aria-label="Заметка о месте">${esc(log.notes[at])}</textarea><div class="actions">${main('note','Сохранить заметку','journal')}<span id="noteStatus" role="status"></span></div>`;
  let notes=Object.keys(log.notes).filter(i=>i!==at&&R[i]);
  if(notes.length)html+='<h3>Другие записи</h3>'+notes.map(i=>'<div class="bookline">'+small('go:'+i,R[i].name)+'<p>'+esc(log.notes[i])+'</p></div>').join('');
  html+='<h3>Последние места</h3><div class="tags">'+log.seen.slice(0,15).filter(i=>R[i]).map(i=>small('go:'+i,R[i].name)).join('')+'</div>';
  const practised=log.casts.filter(i=>window.spellLaw.canPractise(S[i]));
  if(practised.length)html+='<h3>На занятиях</h3><div class="tags">'+practised.map(i=>small('try:'+i,S[i].name)).join('')+'</div>';
  if(log.brews.length)html+='<h3>Наблюдения за зельями</h3><p>'+log.brews.map(esc).join(' · ')+'</p>';
 }else if(key==='network'){wide=true;title='Схема путей';kicker=R[v.focus||at].name;html=neighbourhood(v);
 }else if(key==='plan'){title='План вестибюля';kicker='Главный вход';html=plan();
 }else if(key==='about'){
  title='Как гулять';kicker='Хогвартс';
  html=about();
 }
 panel.className=wide?'':'narrow';$('kicker').textContent=kicker;$('modalTitle').textContent=title;$('prev').innerHTML=stack.length>1||v.walkMenu?circle('prev','Вернуться','back'):'';
 content.innerHTML=html;if(!panel.open)panel.showModal();
 after?.();content.scrollTop=v.scroll||0;
 if(key==='spells'||key==='spell'){
  const target=v.restoreSpell?'spell:'+v.restoreSpell:'try:'+b;
  const button=[...content.querySelectorAll('button[data-a]')].find(el=>el.dataset.a===target);
  if(button){button.focus({preventScroll:true});if(v.restoreSpell)button.scrollIntoView?.({block:'nearest'})}
  delete v.restoreSpell;
 }
}

function routeBlock(from,i,here){
 const d=route(from,i),action=here?(special[from]?.[0]===i?'discover:'+from:'go:'+i):'place:'+i;
 return `<button class="entry route" data-a="${action}"><strong>${R[i].name}</strong><span>${d?d[3]:'Связь на схеме предложена для прогулки. Точное расположение перехода не установлено.'}</span>${d?ref(d[2]):'<div class="ref">Предположение</div>'}</button>`;
}
function shortest(from,to){
 const seen=new Set([from]),q=[[from]];
 for(const path of q){const last=path.at(-1);if(last===to)return path;for(const k of R[last].links)if(!seen.has(k)){seen.add(k);q.push([...path,k])}}return []
}
function entry(a,t,s,k,pic='',mark=false){return `<button class="entry${mark?' locate':''}" data-a="${a}">${pic?'<img loading="lazy" alt="" src="'+pic+'">':k?icon(k,24):'<span class="seal">'+esc(t.split(' ').filter(v=>v[0]?.match(/[А-ЯЁ]/)).slice(0,2).map(v=>v[0]).join('')||'✧')+'</span>'}<span><strong>${esc(t)}</strong><small>${esc(s)}</small></span></button>`}
function connections(key,id){
 const locs=rooms.filter(i=>i.ref===key&&i.id!==id),sp=spells.filter(i=>i.ref===key&&i.id!==id);
 return locs.length+sp.length?'<h3>В той же главе</h3><div class="tags">'+locs.map(i=>small('place:'+i.id,i.name,'map')).join('')+sp.map(i=>small('spell:'+i.id,i.name,'spells')).join('')+'</div>':''
}
function directory(mode,v){
 const fauna=mode==='creatures',heroes=mode==='people',map=mode==='map',magic=mode==='spells',here=mode==='here',list=fauna?wildlife:map?rooms:magic?spells:here?findPeople(at):people;
 const filters=[...new Set(list.map(i=>map?i.area:i.group))];
 if(heroes)filters.unshift('Главные герои');
 const law=magic&&window.spellLaw;
 if(magic)filters.unshift('С упражнением',law.group);if(map)filters.unshift('Входы и тайники');
 const present=map?`<div class="tags atlasTools">${small('inspect',R[at].name,'path')}${small('network','Схема путей','map')}${small('plan','План входа','inspect')}<button class="mini" id="secrets">Тайники</button></div>`:fauna?`<div class="tags atlasTools">${small('forestGuide','Тропы леса','forest')}</div>`:'';
 content.innerHTML=present+(!here?`<div class="find"><input class="input" id="query" type="search" aria-label="Поиск" placeholder="${map?'Найти место':magic?'Название или действие':fauna?'Существо или имя':'Имя или описание'}"><select class="input" aria-label="Раздел" id="filter"><option value="">${map?'Все места':magic?'Все виды магии':heroes?'Все персонажи':'Все группы'}</option>${filters.map(i=>'<option>'+esc(i)+'</option>').join('')}</select></div>`:'')+'<div id="count" class="dim"></div><div class="list" id="results"></div>';
 const q=$('query'),f=$('filter');
 const shortcuts=[];
 if(magic){
  const row=document.createElement('div');
  row.className='pr-tabs';row.setAttribute('role','group');row.setAttribute('aria-label','Разделы книги заклинаний');
  for(const [filter,name] of [['','Все'],['С упражнением','Практика'],[law.group,law.group]]){
   const button=document.createElement('button');
   button.type='button';button.className='mini';button.textContent=name;
   button.onclick=()=>{q.value='';f.value=filter;refresh(true)};
   shortcuts.push([button,filter]);row.append(button)
  }
  content.prepend(row);$('results').classList.add('pr-catalogue');
 }
 const listHtml=i=>fauna?entry('beast:'+i.id,i.name,R[i.room].name,'',roomPic(i.room)):map?entry('place:'+i.id,i.name,(i.id===at?'Вы здесь · ':'')+i.area,'',roomPic(i.id),i.id===at):magic?entry('spell:'+i.id,i.name,law.forbidden(i)?law.group:i.group+(law.canPractise(i)?' · Практика':''),law.canPractise(i)?'wand':'spells'):entry('person:'+i.id,i.name,i.group);
 function alignSearch(){
  // Lift the field above the keyboard and show the first matches below it.
  const shortcuts=content.querySelector?.('.atlasTools');
  content.scrollTop=shortcuts&&content.clientWidth<=740?shortcuts.offsetHeight+13:0;
 }
 function refresh(reset=false){
  if(reset){v.q=q?.value||'';v.f=f?.value||''}
  const needle=normal(v.q||'');
  for(const [button,filter] of shortcuts)button.setAttribute('aria-pressed',String(filter===(v.f||'')));
  const filtered=list.filter(i=>{
   if(v.f){
    if(heroes&&v.f==='Главные герои'){if(!protagonists.includes(i.id))return false}
    else if(map&&v.f==='Входы и тайники'){if(!special[i.id]&&!['Тайные ходы','Тайные комнаты','Защита философского камня'].includes(i.area)&&!['mirror','shack','shortcut','kitchen'].includes(i.id))return false}
    else if(magic&&v.f==='С упражнением'){if(!law.canPractise(i))return false}
    else if(magic&&v.f===law.group){if(!law.forbidden(i))return false}
    else if(v.f!==(map?i.area:i.group))return false
   }
   if(!needle)return true;
   const dark=magic&&law.forbidden(i)?[law.group,'запретные заклинания непростительное заклятие Азкабан',i.latin]:[];
   const source=normal([i.name,i.area,i.group,i.id==='anglia'?'Фордик Ford Anglia машина Уизли':'',...(i.cast||[]).map(k=>P[k].name),i.role,i.desc,i.detail,i.lore,i.effect,i.formula,...dark,...(i.variants||i.aliases||[])].join(' '));return needle.split(' ').every(w=>source.includes(w))
  });
  if(heroes&&v.f==='Главные герои')filtered.sort((a,b)=>protagonists.indexOf(a.id)-protagonists.indexOf(b.id));
  if(needle)filtered.sort((a,b)=>Number(normal(b.name).includes(needle))-Number(normal(a.name).includes(needle)));
  $('count').textContent=here?'Воображаемые встречи по мотивам разных лет.':`${map?'Мест':magic?'Записей о магии':'Записей'} · ${filtered.length} из ${list.length}`;
  $('results').innerHTML=filtered.length?filtered.map(listHtml).join(''):'<div class="empty">Совпадений нет. Попробуйте другое слово.</div>';
  if(reset)alignSearch()
 }
 if(!here){
  if(heroes&&v.f===undefined)v.f='Главные герои';
  q.value=v.q||'';f.value=v.f||'';q.oninput=()=>{if(heroes&&q.value&&f.value==='Главные герои')f.value='';refresh(true)};f.onchange=()=>refresh(true);
  if(map)q.onfocus=()=>{if(content.clientWidth<=740)alignSearch()};
  q.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();q.blur()}};
 }
 if(map)$('secrets').onclick=()=>{q.value='';f.value='Входы и тайники';refresh(true)};
 refresh();
}
function step(first=false){
 const v=stack.at(-1),id=v.id.split(':')[1],seq=special[id];
 v.pos=first?v.pos||1:(v.pos||1)+1;
 const pos=v.pos;const phrases={pear:'Груша вздрагивает. Из рамы выступает дверная ручка.',eagle:'«Что было раньше, феникс или огонь?»',seventh:['','', 'Пустая стена. Не выпускай из головы мысль о комнате для занятий.', 'У стены по-прежнему едва заметны только швы между камнями.', 'На гладком камне проступает контур двери.'],willow:'В темноте у корней виден узкий ход.',third:'Кончик палочки касается холодного камня.',bathroom:'Рядом с краем крана видна тонкая царапина в форме змеи.',trapdoor:'Веки Пушка тяжелеют. Из-под лапы видна ручка люка.'};
 const msg=Array.isArray(phrases[id])?phrases[id][pos]:(pos===2&&pos<seq.length?phrases[id]:'');
 if(!first)tone(330*1.1225**pos,.09,3);
 $('steps').innerHTML=(msg?'<p class="notice">'+msg+'</p>':'')+(pos<seq.length?'<div class="secretSteps">'+main('step',seq[pos],'wand')+'</div>':`<div class="detail"><h3>${R[seq[0]].name}</h3>${route(id,seq[0])?.[3]||R[seq[0]].desc}</div>${walkController&&['cabinet','armour','third','bathroom','pipe','seventh','pear','gargoyle','fatlady','slydoor','eagle','trapdoor'].includes(id)?main('reveal:'+seq[0],'Открыть проход в 3D','door'):main('go:'+seq[0],'Войти','door')}`);
}
function about(){return `<h3>Два вида одного места</h3><p>В 2D коснитесь иллюстрации, чтобы убрать подписи. Повторное касание вернёт их. Нажмите на название места, чтобы открыть его историю и все выходы.</p>
<h3>Прогулка в 3D</h3><p>Ведите за круг для движения, по пейзажу для обзора. На компьютере двигайтесь клавишами W A S D, поворачивайтесь мышью с зажатой кнопкой. Часы открывают выбор времени, погоды и сезона.</p>
<h3>Как найти дорогу</h3><p>В меню откройте «Все места». В 3D можно проложить путь и нажать «Идти». Карта Мародёров открывается в 3D и показывает, где сейчас находятся обитатели замка.</p>
<h3>По семи книгам</h3><p>Откройте «Семь книг» в меню и выберите главу. Из неё можно перейти к местам, героям и заклинаниям, а из карточки места — прямо в замок.</p><p>Здесь соседствуют события разных лет. Встречи, расстояния, размеры комнат и расстановка мебели — художественная реконструкция. Часть переходов сокращена.</p>`}
function plan(){
 const slot=(i,n)=>`<button class="floor ${at===i?'current':''}" data-a="place:${i}" style="grid-area:${n}">${icon(i==='stairs'?'stairs':i==='grounds'?'forest':i==='pear'?'secret':'door',25)}${R[i].name}</button>`;
 return `<p class="dim">Взгляд от входа в замок. Схема передаёт расположение проходов относительно вестибюля, размеры условны.</p><div class="plan">${slot('stairs','st')}${slot('pear','kit')}${slot('hall','hall')}${slot('entrance','in')}${slot('antechamber','ant')}${slot('grounds','gr')}</div>${main('walk','Войти в трёхмерную модель','cube')}<h3>Ориентиры в тексте</h3>${['stairs','hall','antechamber','pear'].map(i=>routeBlock('entrance',i,false)).join('')}`
}
let parked=null;
function setPlace(id){
 if(!R[id])return;
 if(at!==id)record('seen',id);
 at=id;document.title=R[id].name+' · Хогвартс в 3D';bookmark('3d-'+id)
}
async function enterWalk(start,openMap=false){
 if(walkController)return;
 const token=++walkGeneration;closePanel();setMode(true);
 try{
  if(parked){
   const {place,controller}=parked;parked=null;walkController=controller;
   if(place===start)setPlace(start);else controller.jump(start);
   controller.resume()
  }else{
   $('walkHost').innerHTML='<div class="loading">Открываем дубовые двери…</div>';
   const w=await import('./castle/walk.js?v=20.2');if(token!==walkGeneration)return;
   await w.prepareWalk();if(token!==walkGeneration)return;
   walkController=w.startWalk($('walkHost'),start,{R,P,special,departments,show,fromWalkMenu,enterTournament,icon,tone,busy:()=>panel.open||$('walk').hidden,
     toggleAudio,sound:()=>sound,full:()=>action('full'),setPlace});
  }
  if(openMap)walkController.map()
 }catch(e){
  console.error(e);walkController?.dispose();walkController=null;
  $('walkHost').innerHTML='<div class="loading">Не удалось открыть модель. '+small('leave','Вернуться в 2D')+'</div>'
 }
}
function leaveWalk(restore=true){
 walkGeneration++;
 if(walkController){
  walkController.pause();parked={place:at,controller:walkController};walkController=null
 }else if(!parked)$('walkHost').replaceChildren();
 setMode(false);
 if(restore)openScene(at,false)
}
function tone(f,v=.05,sec=4,delay=0){
 if(!sound||!ac)return;
 const t=ac.currentTime+delay,o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.15);g.gain.exponentialRampToValueAtTime(.0001,t+sec);o.connect(g).connect(gain);o.start(t);o.stop(t+sec+.01)
}
function toggleAudio(){
 if(!window.AudioContext){toast('Звук недоступен');return}
 if(!ac){ac=new AudioContext();gain=ac.createGain();gain.connect(ac.destination)}
 ac.resume();sound=!sound;clearInterval(sfxTimer);gain.gain.setTargetAtTime(sound?.68:0,ac.currentTime,.18);
 if(sound){let k=0;function ring(){if(document.hidden)return;let f=[146.83,110,130.81,98,164.81,110][k++%6];[1,1.5,2,3,4].forEach((x,i)=>tone(x*f,.08/(i+1),8-i*.53,i*.5+Math.random()*.38))}ring();sfxTimer=setInterval(ring,5200)}
}
function motes(){
 const c=$('embers'),ctx=c.getContext('2d'),dots=Array.from({length:64},()=>[Math.random(),Math.random(),Math.random(),Math.random()]);
 if(matchMedia('(prefers-reduced-motion: reduce)').matches||!ctx)return;
 let last=0;
 function loop(time){
  requestAnimationFrame(loop);if(time-last<35||document.hidden||panel.open||!$('walk').hidden)return;last=time;
  if(c.width!==innerWidth||c.height!==innerHeight){c.width=innerWidth;c.height=innerHeight}
  ctx.clearRect(0,0,c.width,c.height);const t=time/1000;
  for(let [x,y,p,j] of dots){
   let X=x*c.width+Math.sin(p*6+t*.31)*19,Y=(.36+(y-t*(.007+p*.012)%1+1)%1*.65)*c.height;
   ctx.globalAlpha=(.5+.5*Math.sin(t*(.7+p)+j*20))*Math.min(1,(Y/c.height-.36)*9)*.87;
   ctx.fillStyle='#ffe292';ctx.shadowBlur=4+6*p;ctx.shadowColor='#ffc044';ctx.beginPath();ctx.arc(X,Y,.48+j*1.24,0,6.29);ctx.fill()
  }
 }requestAnimationFrame(loop)
}
async function boot(){
 [rooms,people,spells,routes,chapters]=await Promise.all(['rooms','people','spells','routes','chapters'].map(f=>fetch('data/'+f+'.json?v=e99055d1f7e2').then(r=>r.json())));
 R=index(rooms);P=index(people);S=index(spells);
 $('x').innerHTML=icon('close',19);
 dock();
 let id=location.hash.slice(1),three=id.startsWith('3d-');
 if(three)id=id.slice(3);openScene(Object.hasOwn(R,id)?id:'grounds');motes();
 if(three)enterWalk(at);else if(id==='marauders')enterWalk('entrance',true);
 document.addEventListener('click',e=>{let t=e.target.closest('button[data-a]');if(t)action(t.dataset.a)});
 panel.addEventListener('click',e=>{if(e.target===panel){const b=panel.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)closePanel()}});
 panel.addEventListener('cancel',e=>{e.preventDefault();closePanel()});
 document.addEventListener('fullscreenchange',()=>{if(stack.at(-1)?.id==='sections')render()});
 addEventListener('hashchange',()=>{let k=location.hash.slice(1);if(k==='marauders'){action('marauders');return}if(k.startsWith('3d-')&&R[k.slice(3)]){if(walkController){closePanel();walkController.jump(k.slice(3))}else enterWalk(k.slice(3))}else if(Object.hasOwn(R,k)&&(at!==k||walkController))openScene(k)});
 document.addEventListener('keydown',e=>{
  if(panel.open)return;if(e.key==='Escape'){if(!$('walk').hidden){if(!walkController?.escape())leaveWalk()}else world.classList.remove('clean');return}
  if(!$('walk').hidden)return;
  if(e.code==='KeyM'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.repeat){e.preventDefault();action('marauders');return}
 });
}
boot().catch(e=>{console.error(e);$('exits').innerHTML='<button class="action" onclick="location.reload()">Повторить загрузку</button>'})


// Explore the neighbourhood of any place, retaining provenance for each edge.
function neighbourhood(v){
 const i=v.focus||at,r=R[i],ls=r.links;
 const n=Math.ceil(ls.length/2),height=Math.max(270,n*84+12),x=[15,85],cy=height/2;
 let paths='',blocks='';
 ls.forEach((k,j)=>{
  const side=j%2,d=route(i,k),count=side?Math.floor(ls.length/2):n,y=height/(count+1)*(Math.floor(j/2)+1);
  const node=R[k],end=side?70:30;
  paths+=`<path vector-effect="non-scaling-stroke" d="M50 ${cy} C${side?69:31} ${cy},${side?57:43} ${y},${end} ${y}" stroke="${d?'#eccc90':'#99adc7'}" stroke-width="1.5" ${d?'':'stroke-dasharray="4 4"'}/>`;
  blocks+=`<button class="outpost ${d?'solid':'assumed'}" style="left:${x[side]}%;top:${y}px;" data-a="focus:${k}">${node.name}<small>${d?'Кн. '+d[2].split('.')[0]+' · гл. '+d[2].split('.')[1]:'Условно'}</small></button>`
 });
 return `<p class="dim">Выберите соседнее место, чтобы увидеть его связи. Сплошная линия означает связь из книги, пунктирная — предполагаемый путь. Схема не передаёт расстояния.</p>
 <div class="network" style="height:${height}px"><svg preserveAspectRatio="none" viewBox="0 0 100 ${height}" fill="none" aria-hidden="true">${paths}</svg>${blocks}<button class="core" data-a="place:${i}"><img src="${roomPic(i)}" alt=""><strong>${r.name}</strong></button></div>
 <div class="actions">${main('go:'+i,'Перейти сюда','door')}${small('place:'+i,'О месте','inspect')}${i!==at?small('route:'+i,'Путь отсюда','map')+small('focus:'+at,'К моему месту','path'):''}</div>
 ${v.edge?'<div class="detail"><h3>'+R[v.edge].name+' · '+r.name+'</h3>'+((d)=>d?d[3]+ref(d[2]):'Эта связь нужна для прогулки. Точный путь между этими местами не установлен.')(route(v.edge,i))+'</div>':''}`;
}

