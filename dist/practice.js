/* Russian spell practice. Paths are teaching exercises for the game. */
(() => {
  'use strict';
  const lessons = {
    leviosa: ['Поднимите перо в воздух', 'Перо парит в воздухе.', '145632', 'feather'],
    lumos: ['Зажгите свет на кончике палочки', 'Палочка освещает класс.', '751369', 'wand'],
    nox: ['Погасите свет на кончике палочки', 'Свет погас.', '951347', 'wand'],
    alohomora: ['Откройте зачарованный замок', 'Дужка замка откинулась.', '745236', 'lock'],
    colloportus: ['Заприте дверь чарами', 'Замок закрылся.', '369854', 'lock'],
    accio: ['Призовите потерянный ключ', 'Ключ прилетел к вам.', '3214785', 'key'],
    reparo: ['Почините треснувшее зеркало', 'Трещины исчезли без следа.', '15269', 'mirror'],
    patronus: ['Вызовите серебряного Патронуса', 'Из сияющей дымки выступил олень.', '7415369', 'stag'],
    riddikulus: ['Превратите страх в шутку', 'Из тумана выскочил шутовской колпак.', '425863', 'jester'],
    protego: ['Возведите невидимую преграду', 'Искры отскакивают от щита.', '12684', 'shield'],
    expelliarmus: ['Обезоружьте учебный манекен', 'Палочка вылетела из руки манекена.', '126578', 'disarm'],
    silencio: ['Заставьте лягушку замолчать', 'Лягушка больше не квакает.', '14863', 'bell'],
    engorgio: ['Увеличьте размер цветка', 'Цветок вырос в несколько раз.', '741593', 'flower'],
    reducio: ['Уменьшите огромный цветок', 'Цветок снова стал крошечным.', '369517', 'flower'],
    aguamenti: ['Наполните кубок водой', 'Кубок полон до краёв.', '15863', 'water'],
    impervius: ['Защитите стекло от дождя', 'Капли скользят мимо стекла.', '71239', 'rain'],
    finite: ['Остановите действие чар', 'Волшебная спираль рассеялась.', '325478', 'spiral'],
    avis: ['Вызовите стайку птиц', 'Птицы взмыли в воздух.', '42586', 'birds'],
    dissendium: ['Откройте потайной проход', 'За каменной стеной открылся ход.', '21587', 'door'],
    portus: ['Превратите ключ в портал', 'Ключ засиял голубым светом.', '9632145', 'key'],
    sonorus: ['Усильте свой голос', 'Голос разносится по всему залу.', '753689', 'sound'],
    quietus: ['Верните голосу обычную громкость', 'Голос снова звучит как прежде.', '357412', 'sound'],
    orchideous:['Наколдуйте букет орхидей','Орхидеи распустились.', '85214', 'flower'],
    aparecium:['Проявите невидимые чернила','На странице проступили буквы.', '21489', 'book'],
    pointme:['Найдите север','Палочка указывает на север.', '78236', 'compass'],
    locomotor:['Перенесите чемодан по воздуху','Чемодан плывёт за вами.', '12358', 'case'],
    mobiliarbus:['Поднимите ёлку в воздух','Ёлка оторвалась от земли.', '74126', 'tree'],
    descendo:['Спустите чемодан на пол','Чемодан опустился на пол.', '12589', 'case'],
    erecto:['Разверните палатку','Пора располагаться на ночлег.', '72369', 'tent'],
    geminio:['Создайте копию ключа','Теперь у вас два ключа.', '14523', 'key'],
    scourgify:['Очистите зеркало от грязи','Зеркало сияет чистотой.', '123547', 'mirror'],
    tergeo:['Втяните пятна в палочку','Последнее пятно исчезло.', '74125', 'mirror'],
    meteolojinxrecanto:['Снимите чары дождя','Вновь сияют звёзды.', '45632', 'rain'],
    evanesco:['Заставьте книгу исчезнуть','Книга исчезла.', '63214', 'book'],
    duro:['Превратите ткань в камень','Ткань окаменела.', '14789', 'stone'],
    glisseo:['Сгладьте ступени лестницы','Ступени превратились в горку.', '12569', 'steps'],
    flagrate:['Начертите огненную метку','Огонь вспыхнул на двери.', '74523', 'door'],
    relashio:['Раскройте оковы','Оковы раскрылись.', '96325', 'lock'],
    liberacorpus:['Снимите чары Левикорпуса','Манекен вновь на ногах.', '963578', 'man'],
    muffliato:['Заглушите разговор жужжанием','Голоса больше не различить.', '74523', 'sound'],
    specialis:['Проверьте книгу на скрытые чары','На обложке проявился знак.', '14523', 'book'],
    homenum:['Узнайте, есть ли кто-то поблизости','Чары обнаружили чей-то силуэт.', '74126', 'man'],
    prior:['Проявите след последних чар','Из палочки вырвался призрачный образ.', '963214', 'spiral'],
    deletrius:['Рассеяйте след последних чар','След растаял в воздухе.', '147896', 'spiral'],
    salvio:['Усильте чары вокруг стоянки','Над стоянкой вспыхнул защитный купол.', '12684', 'tent'],
    totalum:['Наложите защитные чары на стоянку','Вокруг палатки появился щит.', '123698', 'tent'],
    repello:['Скройте палатку от глаз маглов','Стоянка скрыта от маглов.', '321478', 'tent'],
    cave:['Укрепите защиту лагеря','Охранные чары наложены.', '741236', 'tent'],
    horribilis:['Защитите замок','Щит укрыл стены замка.', '123684', 'shield'],
    piertotum:['Оживите каменного стража','Страж встал на защиту замка.', '1475369', 'man']
  };
  const advice={
    leviosa:'Гермиона советует тянуть «а» в слоге «гар». Флитвик напоминает о лёгком и резком движении кисти.',
    patronus:'По совету Люпина сосредоточьтесь на одном по-настоящему счастливом воспоминании.',
    accio:'Назовите предмет сразу после заклинания. На этом уроке произнесите «Акцио ключ!».',
    dissendium:'Гарри шепчет заклинание и касается палочкой статуи одноглазой ведьмы.',
    riddikulus:'Представьте, как боггарт принимает нелепый облик. Что могло бы вас рассмешить?',
    pointme:'Дайте палочке свободно повернуться на раскрытой ладони, как в лабиринте Турнира.',
    silencio:'Гермиона направляет палочку на лягушку. Та по-прежнему выдыхает воздух, но уже беззвучно.'
  };
  const distractors=['Люмос','Нокс','Алохомора','Акцио','Репаро','Агуаменти','Авис','Протего','Силенцио','Вингардиум Левиоса'];
  const PI=Math.PI, tau=PI*2, {sin,cos,min,max,hypot,abs}=Math;
  const clamp=x=>max(0,min(1,x));
  const tween=x=>{x=clamp(x);return x*x*(3-2*x)};
  const mix=(a,b,x)=>a+(b-a)*x;
  const dist=(a,b)=>hypot(a.x-b.x,a.y-b.y);
  const lerpPoint=(a,b,x)=>({x:mix(a.x,b.x,x),y:mix(a.y,b.y,x)});
  function roundedPath(nodes){
    const p=[nodes[0]];
    for(let i=1;i<nodes.length-1;i++){
      const a=lerpPoint(nodes[i],nodes[i-1],.16),b=lerpPoint(nodes[i],nodes[i+1],.16);
      for(let j=0;j<=9;j++){
        const f=j/9;p.push(lerpPoint(lerpPoint(a,nodes[i],f),lerpPoint(nodes[i],b,f),f))
      }
    }
    p.push(nodes.at(-1));
    const path=[p[0]];
    for(let i=1;i<p.length;i++){
      const k=Math.ceil(dist(p[i],p[i-1])/2);
      for(let j=1;j<=k;j++)path.push(lerpPoint(p[i-1],p[i],j/k));
    }
    return path;
  }
  function label(t,c='',tag='div'){
    const a=document.createElement(tag);
    a.className=c; a.textContent=t; return a;
  }
  function pickIndex(id) {
    return Array.from(id||'spell').reduce((a,b)=>((a*31+b.charCodeAt(0))>>>0),0);
  }
  // Check both the catalogue flag and the stable ids used by old saved links.
  const forbidden = spell => spell?.forbidden===true || ['imperio','crucio','avada'].includes(spell?.id);
  window.spellLaw=Object.freeze({
    group:'Непростительные заклятия',
    forbidden,
    canPractise:spell=>spell?.safe===true && !forbidden(spell)
  });
  function warning(hostEl,spell,onExit){
    const root=label('','pr-interdict'), dialog=hostEl.closest('dialog');
    const words=label('','pr-decree');
    words.setAttribute('role','alert');
    words.setAttribute('aria-atomic','true');
    words.append(label('Применение запрещено','pr-title','h3'),
      label('«'+spell.name+'» входит в число трёх Непростительных заклятий. За применение любого из них против человека грозит пожизненное заключение в Азкабане.','pr-law','p'),
      label('«Кубок огня» · глава 14','pr-citation','p'));
    const close=label('Вернуться','action primary','button');
    close.type='button';
    const dismiss=e=>{
      if(e?.type==='cancel'){e.preventDefault();e.stopImmediatePropagation()}
      if(onExit)onExit();else dispose();
    };
    function dispose(){
      dialog?.removeEventListener('cancel',dismiss,true);
      close.onclick=null;
      root.remove();
    }
    close.onclick=dismiss;
    dialog?.addEventListener('cancel',dismiss,true);
    root.append(words,close);
    hostEl.replaceChildren(root);
    close.focus({preventScroll:true});
    return dispose;
  }
  window.startLesson=function(hostEl,spell,onWin,onExit){
    // A blocked request must never fall through to the generic practice sigil.
    if(forbidden(spell))return warning(hostEl,spell,onExit);
    if(!window.spellLaw.canPractise(spell))return ()=>{};
    const {id,name}=spell;
    const index=pickIndex(id);
    const [goal,success,digits,art]=lessons[id]||[
      name, 'Чары подействовали.', ['71269','321589','14563','741259','3214785','34587','78523'][index%7],'sigil'
    ];
    const formula=String(spell.formula||name).trim().replace(/[!.,…?]+$/,'');
    const root=label('','practice'), heading=label(goal,'pr-goal','p'),sky=label('','pr-sky'),
      cv=label('','pr-art','canvas'), bar=label('','pr-actions'), note=label('','pr-msg','p');
    note.setAttribute('role','status'); note.setAttribute('aria-live','polite');
    cv.setAttribute('aria-label',goal); cv.setAttribute('role','img');
    sky.append(cv);bar.append(note);root.append(heading,sky,bar);hostEl.replaceChildren(root);
    const g=cv.getContext('2d'),motion=window.matchMedia('(prefers-reduced-motion: reduce)');
    const listeners=new AbortController();
    const listen=(node,event,fn)=>node.addEventListener(event,fn,{signal:listeners.signal});
    let phase='',won=false,keyboard=false,active=null,lastPoint=null,prog=0,keyStep=0,frame=0,dead=false,
      w=660,h=300,scale=1,touchScale=1,path=[],nodes=[],trail=[],keypad=null,errTime=-1,epoch=0;
    const pointerXY=e=>{
      const b=cv.getBoundingClientRect();
      return {x:(e.clientX-b.left)/b.width*w-w*.5,y:(e.clientY-b.top)/b.height*h-h*.5}
    };
    function setPath(){
      const sx=keyboard ? min(w,347*h/(cv.clientHeight||300))/3 : min(115,w*.31);
      const sy=keyboard ? 100 : 88;
      nodes=Array.from({length:9},(_,i)=>({x:(i%3-1)*sx,y:(Math.floor(i/3)-1)*sy}));
      const f=prog/(path.length-1||1);
      path=roundedPath(Array.from(digits,d=>nodes[d-1]));
      prog=Math.round(f*(path.length-1));
    }
    function resize(){
      const {clientWidth:cw,clientHeight:ch}=cv;
      if(!cw||!ch)return;
      const dpr=min(window.devicePixelRatio||1,2);
      const pw=Math.round(cw*dpr),ph=Math.round(ch*dpr);
      if(active!==null&&(cv.width!==pw||cv.height!==ph))cancel('Размер поля изменился. Начните со звезды.');
      cv.width=pw;cv.height=ph;
      w=h*cv.width/cv.height;scale=cv.height/h;setPath();draw(performance.now());
    }
    function change(next,msg){
      if(active!==null&&cv.hasPointerCapture(active))cv.releasePointerCapture(active);
      phase=next;root.dataset.phase=next;epoch=performance.now();prog=0;trail=[];active=null;keyStep=0;errTime=-1;
      keypad?.remove();keypad=null;bar.replaceChildren(note);message(msg);
      cv.dataset.cast=String(next==='draw'&&!keyboard);
      heading.textContent=next==='won'?success:goal;
      setPath();
    }
    function message(txt,err=false){
      note.textContent=txt; note.dataset.error=String(err);
      if(err)errTime=performance.now();
    }
    const traceHint='Проведите пальцем от звезды до ромба по светящейся линии.';
    const add=(text,cls,fn)=>{
      const b=label(text,'pr-btn '+cls,'button'); b.type='button';b.onclick=fn;bar.append(b);return b
    };
    function pick(){
      const restoreFocus=keyboard;keyboard=false;
      change('pick','Выберите «'+formula+'», чтобы увидеть движение палочки.');
      if(advice[id]&&spell.ref){
        const [book,chapter]=spell.ref.split('.');
        const tip=label(advice[id]+'  ·  Кн. '+book+', гл. '+chapter, 'pr-tip', 'span');
        bar.append(tip)
      }
      const opts=[formula];
      let j=(index+Math.floor(Math.random()*distractors.length))%distractors.length;
      while(opts.length<3){
        const d=distractors[(j++)%distractors.length];
        if(!opts.some(s=>s.toLowerCase()===d.toLowerCase())&&!formula.toLowerCase().startsWith(d.toLowerCase()+' '))opts.push(d)
      }
      for(let i=2;i>0;i--){const k=Math.floor(Math.random()*(i+1));[opts[k],opts[i]]=[opts[i],opts[k]]}
      opts.forEach(opt=>{
        const b=add(opt,'pr-option',ev=>{
          if(opt===formula){gesture(ev.detail===0);return}
          b.dataset.wrong='true';message('Для этого упражнения выберите «'+formula+'».',true);
        })
      });
      if(restoreFocus)bar.querySelector('button').focus({preventScroll:true});
    }
    function keyPrompt(){
      return keyStep?'Осталось нажать '+digits.slice(keyStep).split('').join(' · ')+'.':'Нажимайте по порядку — '+digits.split('').join(' · ')+'.';
    }
    function gesture(keys){
      keyboard=keys;
      const touch=window.matchMedia('(any-pointer: coarse)').matches;
      keyStep=0;
      change('draw',keys?keyPrompt():
        (touch?traceHint:'Проведите по светящемуся следу от звезды до ромба.'));
      const help=label('Схема жеста придумана для занятия.','pr-help','span');
      bar.append(help);
      const toggle=add(keys?(touch?'Рисовать пальцем':'Рисовать палочкой'):(touch?'По цифрам':'Клавиши'), 'pr-alt',()=>gesture(!keys));
      if(keys){
        keypad=label('','pr-keypad');
        keypad.setAttribute('role','group');keypad.setAttribute('aria-label','Нажимайте цифры по порядку');
        const sr=label('Порядок цифр для учебного жеста — '+digits.split('').join(', ')+'.','pr-sr');
        keypad.append(sr);
        for(let n=1;n<=9;n++){
          const b=label(String(n),'pr-key','button');b.type='button';b.onclick=()=>press(n);keypad.append(b)
        }
        sky.append(keypad);keypad.querySelector('button').focus({preventScroll:true})
      }else{
        toggle.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" width="20" height="16" viewBox="0 0 20 16" fill="none" stroke="currentColor" stroke-width="1.25"><rect x="1" y="2" width="18" height="12" rx="2"/><path stroke-dasharray="1.8 1.6" d="M4 5.5h13M4 8h13"/><path d="M6 11h8"/></svg>');
      }
      // Keep the full gesture visible when a long formula took the learner
      // down the list, including after a switch from the numeric pad.
      sky.scrollIntoView({block:'nearest',inline:'nearest'});
    }
    function finish(){
      if(phase!=='draw')return;
      change('won',(id==='accio'?'Акцио ключ':formula)+'! Упражнение выполнено.');
      add('Ещё раз','',pick);
      const b=add('Завершить','pr-main',()=>onExit?.());
      if(keyboard)b.focus({preventScroll:true});
      if(!won){won=true;onWin?.()}
    }
    function press(n){
      if(!keyboard||phase!=='draw')return;
      if(digits[keyStep]!==String(n)){
        keyStep=0;prog=0;message('Начните со звезды — '+digits.split('').join(' · ')+'.',true);return
      }
      keyStep++;
      if(keyStep===digits.length){finish();return}
      const goal=nodes[n-1];let best=Infinity;
      for(let i=prog;i<path.length;i++){
        const d=dist(goal,path[i]);if(d<best){best=d;prog=i}
      }
      message(keyPrompt())
    }
    listen(root,'keydown',e=>{
      if(!keyboard||phase!=='draw'||e.repeat||e.altKey||e.ctrlKey||e.metaKey||!(/^[1-9]$/.test(e.key)))return;
      e.stopPropagation();e.preventDefault();press(Number(e.key))
    });
    function cancel(reason){
      if(active!==null&&cv.hasPointerCapture(active))cv.releasePointerCapture(active);
      active=null;prog=0;trail=[];message(reason,true);
    }
    listen(cv,'pointerdown',e=>{
      if(phase!=='draw'||keyboard||active!==null||e.button!==0)return;
      const p=pointerXY(e);
      // Logical units use a 300-unit canvas height. Preserve a minimum
      // physical touch tolerance in the shorter landscape presentation.
      touchScale=e.pointerType==='touch'?max(1,min(1.5,245/(cv.clientHeight||245))):1;
      if(dist(p,path[0])>39*touchScale){message('Начните движение с золотой звезды.',true);return}
      e.preventDefault();active=e.pointerId;cv.setPointerCapture(active);
      // A change of line count here could move the finger target inside
      // the auto-centred dialog. Keep the prompt in place during tracing.
      if(e.pointerType==='touch')message(traceHint);
      else message('Не отрывайте палочку до конца следа.');
      lastPoint=p;prog=0;trail=[p];
    });
    function advance(e){
      if(active!==e.pointerId)return;
      const p=pointerXY(e),steps=max(1,Math.ceil(dist(lastPoint,p)/4));
      for(let k=1;k<=steps;k++){
        const q=lerpPoint(lastPoint,p,k/steps);let best=Infinity,bi=prog;
        for(let j=max(0,prog-15);j<min(path.length,prog+18);j++){
          const d=dist(q,path[j]);if(d<best){best=d;bi=j}
        }
        if(best>40*touchScale){cancel('Вы отклонились от следа. Начните со звезды.');return}
        if(best<33*touchScale)prog=max(prog,bi);
      }
      lastPoint=p;trail.push(p);
      if(prog>=(path.length-1)*.9&&dist(p,path.at(-1))<28*touchScale){
        cv.releasePointerCapture(active); finish();
      }
    }
    listen(cv,'pointermove',e=>{
      if(active!==e.pointerId)return;
      // A quick swipe can cross several turns in one rendered frame.
      for(const sample of e.getCoalescedEvents?.()||[])advance(sample);
      advance(e)
    });
    listen(cv,'pointerup',e=>{
      advance(e);
      if(active===e.pointerId)cancel('Жест оборвался. Доведите линию до ромба за одно движение.');
    });
    for(const evt of ['pointercancel','lostpointercapture'])listen(cv,evt,e=>{
      if(active===e.pointerId)cancel('Попробуйте провести линию ещё раз.')
    });
    // Canvas coordinates are relative to the frame's optical centre.
    const gold='#e4bd7a',white='#fff1cb',blue='#8de4ff',ice='#d5f6ff',ink='#0d213e',skyblue='#447bb1';
    function shape(p,fill,stroke,width=1.5){
      if(typeof p==='string')p=new Path2D(p);
      if(fill){g.fillStyle=fill;g.fill(p)}
      if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke(p)}
    }
    function line(x,y,X,Y,c,k=1){g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.strokeStyle=c;g.lineWidth=k;g.stroke()}
    function oval(x,y,a,b,c,s,k){
      const p=new Path2D();p.ellipse(x,y,a,b,0,0,tau);shape(p,c,s,k)
    }
    function dot(x,y,r,c,s,k){oval(x,y,r,r,c,s,k)}
    function star(x,y,r,c){
      g.save();g.translate(x,y);g.scale(r,r);
      shape('M0 -1 Q.1 -.13 .85 0 Q.1 .13 0 1 Q-.1 .13 -.85 0 Q-.1 -.13 0 -1',c);
      g.restore()
    }
    function glow(x,y,r,c){
      const f=g.createRadialGradient(x,y,0,x,y,r);
      f.addColorStop(0,c);f.addColorStop(1,c.substring(0,7)+'00');
      g.fillStyle=f;g.fillRect(x-r,y-r,r*2,r*2)
    }
    function local(x,y,rad,size,fn,alpha=1){
      g.save();g.translate(x,y);g.rotate(rad);g.scale(size,size);g.globalAlpha*=clamp(alpha);fn();g.restore()
    }
    function shine(a,b,c){
      const f=g.createLinearGradient(-50,-43,50,19);
      f.addColorStop(0,a);f.addColorStop(.48,b);f.addColorStop(1,c);return f
    }
    function letters(txt,x,y,size=20,c=white){
      g.textAlign='center';g.textBaseline='middle';g.font='500 '+size+'px Georgia,serif';g.fillStyle=c;g.fillText(txt,x,y)
    }
    const skyDust=Array.from({length:113},(_,i)=>[Math.random()-.5,Math.random()-.5,.5+Math.random(),i%7]);
    function backdrop(t){
      g.fillStyle='#071021'; g.fillRect(-w/2,-150,w,300);
      glow(0,2,w*.55,'#243f64bc');
      glow(0,10,140,'#26558070');
      for(const [x,y,r,b] of skyDust){
        g.globalAlpha=.4+sin(t*r+b)*.28;
        const X=x*w+4*sin(t*.42+b),Y=y*h+4*cos(t*.35+b);
        if(b===4)star(X,Y,r*3,white);else dot(X,Y,r,ice)
      }
      g.globalAlpha=1;
      local(0,0,t*.018,1,()=>{
        dot(0,0,128,null,'#c6dfff29',.8);
        dot(0,0,135,null,'#ccb58e47',.9);
        for(let i=0;i<72;i++){
          const a=i*tau/72,r=i%6?132:125;
          line(r*cos(a),r*sin(a),136*cos(a),136*sin(a),i%6?'#d6c08850':'#d6c088ab',1);
          if(i%18===0)star(136*cos(a),136*sin(a),5,gold)
        }
      });
      for(const n of [-1,1])for(const m of [-1,1]){
        g.save();g.scale(n,m);g.translate(w/2-12,138);
        shape('M-55 0 L-14 0 L0 -14 L0 -44 M-3 -3 L-15 -3 L-3 -15 Z',null,'#f9cf8b8c',1);
        dot(-18,-18,1.6,gold);g.restore()
      }
    }
    function item(t,p){
      const brass=shine('#997252','#ffe5a0','#ae7036');
      const silver=shine('#5883a5','#defbff','#507699');
      const glass=shine('#4e719b','#24538c','#141e39');
      const wand=()=>{
        shape('M-82 77L-68 60L48 -50L46 -42L-61 68L-77 84Z',shine('#482b26','#985a42','#623e30'),gold);
        for(let i=0;i<5;i++)line(-77+4*i,73-4*i,-70+i*4,80-i*4,white,2);
        line(-70,59,-59,70,gold,4);
      };
      const waves=n=>{
        for(let i=0;i<3;i++)for(const k of [-1,1]){
          local(0,0,0,1,()=>{
            g.scale(k,1);
            g.translate(8+13*i+3*sin(t*3),0);shape('M46 -24 Q65 0 46 24',null,blue,3)
          },n*(1-i*.24))
        }
      };
      const shield=()=>{
        glow(0,0,128,'#65caffaa');
        shape('M0 -95 Q35 -72 84 -74 Q86 48 0 97 Q-86 48 -84 -74 Q-35 -72 0 -95 Z','#3e9fc659',ice,3);
        shape('M0 -85 Q39 -63 74 -65 Q75 44 0 86 Q-75 44 -74 -65 Q-39 -63 0 -85 Z',null,blue);
        star(0,-6,41,ice)
      };
      switch(art){
        case 'feather':
          local(0,52-p*(62+10*sin(t*1.7)),1.15-.53*p+sin(t*.8)*.12,1,()=>{
            shape('M-8 55 Q-31 31 -29 14 L-22 18 L-30 8 Q-32 -31 17 -94 Q18 -74 24 -52 L16 -40 L25 -46 Q35 -1 5 30 L13 18 Q4 42 -8 55',shine('#92b8d0','#e5f7ff','#91abda'),ice);
            for(let i=0;i<26;i++){
              const y=42-i*4.6,x=-11+((42-y)/124)**2*26,z=sin(i*PI/26);
              line(x,y,x-23*z,y-15*z,'#527f9b99',.85);
              line(x,y,x+22*z,y-21*z,'#f9f6f2ab',1.1)
            }
            shape('M-14 94 Q-13 -17 17 -93',null,white,2.8);
          });break;
        case 'wand':{
          const v=id==='nox'?1-p:p;
          wand();dot(48,-49,3,white);
          glow(48,-49,114*v+1,'#a5edffdc');
          if(v>.01)local(48,-49,0,v,()=>{
            glow(0,0,45,'#ffffff');star(0,0,40+3*sin(t*3),ice);
            local(0,0,PI/4,1,()=>star(0,0,20,white))
          });break
        }
        case 'lock':{
          const a=id==='colloportus'?1-p:p;
          local(34,-9,-a*.63,1,()=>{
            g.translate(-34,-13*a);
            const arc='M-34 14 V-28 A34 34 0 0 1 34 -28 V14';
            shape(arc,null,brass,14);shape(arc,null,white,2)
          });
          shape('M-55 -12 H55 V62 Q0 85 -55 62 Z',brass,white,2);
          shape('M-49 -6 H49 V57 Q0 77 -49 57Z',ink,'#7d572f',2);
          dot(0,27,27,'#172d4c',gold,1);
          dot(0,21,9,brass);
          shape('M-4 25L-8 43H8L4 25Z',brass);
          for(const k of [-39,39])for(const y of [5,48])dot(k,y,2,gold);
          break
        }
        case 'key':{
          const key=()=>{
            line(0,-27,0,74,brass,9);line(1,-22,1,74,white,1);
            dot(0,-52,25,null,brass,8);dot(0,-52,15,null,gold,2);
            for(const y of [63,49])line(0,y,21,y,brass,10);
            line(-8,-18,8,-18,white,5)
          };
          if(id==='geminio')for(const k of [-1,1])local(k*p*44,0,k*p*.31,.93,key);
          else if(id==='portus')local(0,0,.45+t*p*.38,1,()=>{glow(0,0,106*p+.1,'#52ccff');key()});
          else local(mix(-52,0,p),mix(-38,4,p),.4+tau*p,mix(.52,1.12,p),key);break
        }
        case 'mirror':
        case 'rain':{
          if(id!=='meteolojinxrecanto'){
            oval(0,0,65,87,brass,white,2);oval(0,0,59,81,glass,'#684920',2);
            oval(0,0,54,76,null,'#97d8ff94',1.4);
            shape('M-40 -22L-9 -58 M-37 0L0 -40',null,'#d4efff66',4);
          }
          if(id==='reparo')local(0,0,0,1,()=>{
            shape('M-35 64L-4 18L-15 -5L8 -26L-24 -74 M-6 20L14 10L25 23L54 31 M8 -26L35 -33L43 -55',null,ice,2)
          },1-p);
          else if(art==='mirror')local(0,0,0,1-.75*p,()=>{
            for(let i=0;i<22;i++)dot(sin(i*41)*36,cos(i*25)*53,4+i%8,'#604d40d4')
          },1-p);
          else local(0,0,0,1,()=>{
            for(let i=0;i<48;i++){
              const y=(i*53+t*125)%340-170;
              let x=sin(i*42)*140;
              if(id==='impervius')x+=Math.sign(x||1)*p*78*max(0,1-(y/110)**2);
              line(x,y,x-1,y+10,blue,1.4)
            }
          },id==='impervius'?1:1-p);
          break
        }
        case 'shield':
          if(id==='horribilis')shape('M-60 59V-28L-44 -69L-29 -28V-13H-19V-40L0 -89L18 -40V-13H29V-28L44 -69L60 -28V59Z',glass,gold);
          else for(let i=0;i<21;i++){
            const k=(i*9+t*42)%114,x=k-116-max(k-50,0)*2*p;
            star(x,sin(i)*46-k*.14,5,white)
          }
          local(0,0,0,.5+.5*p,shield,p);break;
        case 'disarm':local(36-76*p,-9-32*p,tau*p+.15,1-.3*p,wand);break;
        case 'bell':
          waves(1-p);
          oval(0,10,56,42,'#397e72','#8ad59c',2);
          oval(0,29,41,21,'#adb472',white);
          for(const k of [-1,1]){
            dot(k*30,-21,20,'#59955c','#e0dd8d');
            dot(k*30,-22,14,'#faeabe');dot(k*30,-23,9,ink);dot(k*33,-27,3,ice);
            oval(k*47,45,19,7,'#76ac69','#adc789')
          }
          oval(0,13,19,2+(1-p)*(7+6*sin(t*7)),ink);break;
        case 'sound':
          waves(id==='quietus'?1-p:p);
          for(let i=-8;i<9;i++){
            const r=(10+sin(t*5+i*.7)*8)*(id==='quietus'?3-2*p:1+2*p);
            line(i*6,r,i*6,-r,abs(i)<4?white:blue,3.5)
          }break;
        case 'flower':{
          const flower=()=>{
            shape('M0 72Q-17 31 0 -13 M-6 34 Q-59 22 -52 0 Q-18 2 -6 34 M-6 52Q17 5 43 20 Q26 46 -6 52','#57a48c','#a5dbb8',2);
            for(let i=0;i<5;i++)local(0,-23,i*tau/5,1,()=>{
              shape('M0 4C-52 -32 -20 -59 0 -54C20 -59 52 -32 0 4',shine('#714688','#bd89bd','#5b5096'),'#f6d9ff');
              shape('M0 4Q-8 -17 0 -40Q8 -17 0 4','#ffdbfb8c')
            });
            dot(0,-23,9,gold);star(0,-23,9,white)
          };
          if(id==='orchideous'){
            wand();for(let i=-1;i<=1;i++)local(39*i*p,-15,-.7+i*.34+.7*p,.65*p,flower,p)
          }else local(0,0,sin(t)*.06,.48+.89*(id==='reducio'?1-p:p),flower);
          break
        }
        case 'water':
          shape('M-52 -26H52Q48 24 0 26 Q-48 24 -52 -26 M0 26V72M-32 77Q0 66 32 77',glass,brass,6);
          oval(0,-26,52,10,ink,gold,3);
          if(p>0){
            oval(0,-26,48*p,7,blue,ice);
            for(let i=0;i<3;i++)local(i*3,0,0,1,()=>shape('M67 -97 Q0 -112 0 -26',null,i===1?ice:blue,3),p);
            for(let i=0;i<18;i++){
              const f=(t*2+i*.39)%1;
              dot(sin(i)*43*f,-26-68*f*(1-f),2.5*p,ice)
            }
          }break;
        case 'birds':
          wand();
          for(let i=0;i<7;i++)local(48+p*(-50+sin(i+1+t*.57)*97),-48+p*(43+cos(i+t*.48)*66),sin(i)*.3,.64*p,()=>{
            const a=sin(t*6+i)*18+6;
            shape('M0 0 Q-9 '+(-a)+' -31 '+(-a)+'Q-12 '+(10-a)+' 0 6 Q12 '+(10-a)+' 31 '+(-a)+' Q9 '+(-a)+' 0 0',white,gold);
          },p);break;
        case 'door':{
          shape('M-70 90 V-15 Q-70 -61 0 -99 Q70 -61 70 -15 V90 Z',ink,brass,5);
          const a=id==='dissendium'?p:0;
          glow(0,8,a*85+.01,'#ffeab1');
          g.save();g.scale(1-.86*a,1);g.translate(-a*340,0);
          shape('M-60 85V-15Q-60 -55 0 -88Q60 -55 60 -15V85 Z',glass,gold);
          for(let y=-32;y<=74;y+=26)line(-58,y,58,y,gold,1);
          dot(43,12,5,brass);g.restore();
          if(id==='flagrate')local(0,0,0,1,()=>{
            glow(0,0,67,'#ff6b28');star(0,0,38,white)
          },p);break
        }
        case 'stag':
        case 'jester':{
          for(let i=0;i<16;i++)glow(sin(t+i)*46,cos(i*5+t*.4)*54,55,'#bfe4ff33');
          local(0,4*sin(t),0,.72+p*.28,()=>{
            if(art==='jester'){
              shape('M-54 31Q-84 -72 -95 -23Q-99 -96 -29 -50Q0 -105 25 -49 Q102 -94 96 -22Q65 -71 58 34 Z','#9b3661',gold,2);
              shape('M-31 31Q-29 -88 0 -89 Q36 -95 30 35 Z','#654386',gold,2);
              oval(0,36,60,12,brass);
              for(const i of [-1,0,1])dot(i*95,i===0?-89:-22,10,gold,white);
            }else{
              glow(0,-20,124,'#62bfff9c');
              g.shadowBlur=9;g.shadowColor=blue;
              shape('M0 94L-13 86L-20 55L-33 28L-29 -12L-18 -26L18 -26L29 -12L33 28L20 55L13 86Z','#87c7dd88',ice,2);
              for(const k of [-1,1]){
                g.save();g.scale(k,1);
                shape('M21 -14Q54 -39 70 -20Q57 -4 28 -2 M9 70L20 33L30 25L17 24L9 70',null,ice,2);
                shape('M15 -21 C10 -54 69 -37 51 -109 M49 -62Q87 -77 78 -95 M54 -83L63 -106M22 -39Q21 -65 36 -75M22 -46L10 -72',null,ice,3.3);
                dot(24,24,3,white);g.restore()
              }
              oval(0,76,10,5,blue,ice);
            }
          },p);break
        }
        case 'book':
          local(0,0,-.13,1,id==='evanesco' ? vanish : page,id==='evanesco'?1-p:1);
          function vanish(){local(0,0,tau*p,1-.87*p,page)}
          function page(){
            shape('M-61 -81H58V80H-61Z',id==='aparecium'?white:'#704339',gold,3);
            shape('M-49 -81V79M-40 -66H46V64H-40Z',null,'#bc915b',2);
            if(id==='aparecium'){
              local(0,0,0,1,()=>{for(let j=-5;j<6;j++)
                for(let i=-2;i<3;i++)line(i*14-5,j*10,i*14+4+(j*i)%3,j*10,ink,1.9)},p)
            }else local(2,0,0,1,()=>{
              glow(0,0,45,'#ffbe62');star(0,0,37,white)
            },id==='specialis'?p:1);
          }break;
        case 'case':
          local(id==='descendo'?0:mix(-48,48,p),(id==='descendo'?1:-1)*mix(-47,47,p),.08*sin(t*1.2)*p,1,()=>{
            shape('M-21 -31V-52H21V-31',null,brass,6);
            shape('M-70 -35H70V46H-70Z','#683933',brass,3);
            line(-70,-10,70,-10,gold,2);
            for(const k of [-1,1]){
              line(k*46,-34,k*46,43,'#301d21',9);
              line(k*46,-15,k*46,-2,brass,12);
              dot(k*46,-9,3,ink)
            }
          });break;
        case 'tree':
          local(-37+65*p,36-74*p,.09*sin(t)*p,1,()=>{
            line(0,60,0,75,brass,13);
            for(let i=2;i>=0;i--)local(0,40*i-40,0,.83+i*.16,()=>{
              shape('M0 -50 L-50 22 Q-25 44 0 26 Q25 44 50 22Z','#175647','#8dd6be');
              for(let j=-1;j<2;j++)dot(j*24,11+(j+i)%2*6,3,gold)
            });
            star(0,-80,13,white)
          });break;
        case 'tent':{
          const e=id==='erecto'?p:1;
          local(0,70,0,1,()=>{
            g.scale(1,.06+.94*e);
            shape('M-99 0L-21 -133L50 -119L97 -16L27 0Z','#6d603e',brass,2);
            shape('M-99 0L-21 -133L27 0Z','#af8a58',brass,2);
            shape('M-69 0L-21 -99L-2 0Z',ink,gold,2);
            glow(-28,-17,20,'#ffc262')
          },id==='repello'?1-.85*p:1);
          if(id!=='erecto')local(0,12,0,1,()=>{
            shape('M-128 61 Q0 -256 128 61 Q0 85 -128 61 Z','#5adbff30',ice,2);
            for(let j=0;j<11;j++)star(sin(t+j*21)*93,cos(t+j*.9)*63,5,ice)
          },p);break
        }
        case 'stone':
          local(0,0,0,1,()=>{
            shape('M-69 -78H69Q43 -39 59 -9Q83 37 65 78Q20 66 -6 79Q-45 91 -65 78Q-81 53 -59 -3Z','#713b59',gold,2);
            for(let i=-2;i<=2;i++)local(i*23,0,0,1,()=>shape('M0 -76Q-11 -20 0 17Q13 51 0 74',null,gold));
          },1-p);
          local(0,0,0,1,()=>{
            shape('M-69 -78H69L67 77L34 70L-15 78L-69 72Z',silver,ice);
            shape('M-69 -78L-53 -49L-61 52L-69 72M-53 -49L22 -60L69 -78M22 -60L31 -23L12 22L34 70',null,'#7188a8')
          },p);break;
        case 'steps':{
          let z='M-99 69';
          for(let i=0;i<6;i++)z+='l'+(31*p)+' -22h'+(31*(1-p));
          shape(z,null,blue,7);shape(z,null,white,2);
          break
        }
        case 'man':{
          const lift=id==='liberacorpus'?PI*(1-p):0;
          local(0,0,lift,1,()=>{
            dot(0,-63,19,silver,white,2);
            shape('M-26 -34 Q0 -42 26 -34 L16 20H-16Z',glass,ice,2);
            for(const k of [-1,1]) {
              const swing=id==='piertotum'?p*sin(t*4):0;
              line(k*11,22, k*(17+12*swing),78,silver,10);
              line(k*29,-31,k*(40-10*swing),13+k*swing*33,silver,9)
            }
          },id==='homenum'?p:1);
          if(id==='homenum')dot(0,0,93,null,blue,2);break
        }
        case 'compass':
          letters('С',0,-103,21,gold);letters('Ю',0,102,21,gold);
          letters('З',-107,0,21,gold);letters('В',107,0,21,gold);
          dot(0,0,83,null,gold);
          local(0,0,1.05-1.05*p+tau*p,1,()=>{
            line(0,-64,0,65,brass,6);
            line(0,39,0,68,'#8e5343',11);
            star(0,-64,9,white);dot(0,0,5,white)
          });break;
        case 'spiral':
        default:{
          const v=(id==='finite'||id==='deletrius')?1-p:p;
          wand();
          local(0,0,0,1,()=>{
            for(let i=0;i<103;i++){
              const a=i*.14+t;
              dot(cos(a)*i*.84,sin(a)*i*.84,1.2+i*.013,ice)
            }
            glow(0,0,80,'#62c4fa')
          },v);
        }
      }
    }
    function route(arr,end,c,k){
      if(!end)return;
      g.beginPath();g.moveTo(arr[0].x,arr[0].y);
      for(let i=1;i<=end;i++)g.lineTo(arr[i].x,arr[i].y);
      g.lineWidth=k;g.strokeStyle=c;g.stroke()
    }
    function guide(t){
      const a=path[0],b=path.at(-1);
      route(path,path.length-1,'#081224c4',8);
      g.setLineDash([4,8]);route(path,path.length-1,'#ecd09e',3);g.setLineDash([]);
      if(prog>0){
        g.shadowColor='#6adeff';g.shadowBlur=12;
        route(path,prog,blue,4);route(path,prog,ice,1.5);
        if(trail.length)route(trail,trail.length-1,'#f7fffe99',3);
        g.shadowBlur=0;
      }
      const tip=path[prog];
      if(!motion.matches){
        const k=(path.length-1)*(t*.37%1);
        for(let i=0;i<10;i++){
          const f=path[max(0,Math.floor(k)-i*2)];
          dot(f.x,f.y,4.4-.39*i,white)
        }
        if(active!==null||prog>0){
          for(let i=0;i<10;i++){
            const u=(t*.9+i*.11)%1;
            const q=path[max(0,prog-i*3)];
            star(q.x+sin(i*t*.2)*u*22,q.y-u*19,3*(1-u),ice)
          }
        }
      }else if(!keyboard){
        for(const f of [.23,.5,.77]){
          const i=Math.floor(f*path.length),a=path[i],b=path[i+1];
          local(a.x,a.y,Math.atan2(b.y-a.y,b.x-a.x),1,()=>shape('M-4 -7L5 0L-4 7',null,white,2))
        }
      }
      if(keyboard){
        const size=min(1.45,max(1,267/(cv.clientHeight||267)));
        nodes.forEach(({x,y},i)=>{
          const idx=digits.indexOf(String(i+1));
          const passed=idx>=0&&idx<keyStep;
          const next=idx===keyStep;
          if(next)glow(x,y,43,'#eebf60b3');
          dot(x,y,22*size,passed?'#1f5574':next?'#49352d':'#0f223c',next?white:passed?blue:idx>=0?gold:'#506588',next?3:1.4);
          letters(String(i+1),x,y+1,23*size,next?white:passed?ice:idx>=0?white:'#9dafc4');
        });
        star(a.x-22,a.y-19,15,white);
        local(b.x+22,b.y-19,PI/4,1,()=>shape('M-6 -6H6V6H-6Z',ink,white,2));
      }else{
        glow(a.x,a.y,48,'#ffbf52ad');
        dot(a.x,a.y,20,ink,gold,1.4);star(a.x,a.y,17+1.3*sin(t*3),white);
        local(b.x,b.y,PI/4,1,()=>shape('M-12 -12H12V12H-12Z M-5 -5H5V5H-5Z',ink,white,2));
        if(active!==null){
          glow(tip.x,tip.y,30,'#96dbff');star(lastPoint.x,lastPoint.y,11,white)
        }
      }
    }
    function draw(now){
      if(dead||!path.length)return;
      const elapsed=max(0,(now-epoch)*.001);
      const t=motion.matches?0:elapsed;
      const p=phase==='won'?(motion.matches?1:tween(t/.94)):0;
      g.setTransform(scale,0,0,scale,cv.width*.5,cv.height*.5);
      g.lineJoin='round';g.lineCap='round';backdrop(t);
      if(phase==='won')glow(0,0,143,'#3b9ae95e');
      local(0,0,0,min(w/365,1),()=>item(t,p),phase==='draw'?0.14:1);
      if(phase==='draw')guide(t);
      if(phase==='won'){
        for(let i=0;i<45;i++){
          const k=(i*.182+t*.58)%1,a=i*124.1;
          const r=48+k*82;
          star(cos(a)*r,sin(a)*r,5*(1-k),i%3?white:ice)
        }
      }
      if(errTime>0&&now-errTime<500&&!motion.matches){
        local(0,0,0,1,()=>glow(0,148,122,'#eda0747a'),1-(now-errTime)/500)
      }
    }
    let prev=-100;
    function animate(now){
      if(dead)return;
      if(!document.hidden&&now-prev>=(motion.matches?100:1000/36)){
        draw(now);prev=now
      }
      frame=requestAnimationFrame(animate)
    }
    const ro=new ResizeObserver(resize);
    pick();resize();ro.observe(cv);
    frame=requestAnimationFrame(animate);
    return ()=>{
      dead=true;listeners.abort();ro.disconnect();cancelAnimationFrame(frame);
      if(active!==null&&cv.hasPointerCapture(active))cv.releasePointerCapture(active);
      root.remove()
    }
  }
})();
