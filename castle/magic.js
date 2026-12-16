// Воспоминания о семи книгах. Движения предметов и их размеры условны.
const list={
 entrance:['glass','Песочные часы','Перевернуть часы','Самоцветы пересыпаются из одной половины в другую.'],
 antechamber:['letter','Письмо домой','Развернуть письмо','На конверте — восковая печать Хогвартса.'],
 hall:['candles','Парящие свечи','Поднять свечи','Огоньки взлетают к заколдованному потолку.'],
 goblet:['fire','Кубок огня','Понаблюдать за выбором','Пламя меняет цвет. Из него вылетает клочок пергамента.'],
 champions:['cup','Кубок Трех Волшебников','Рассмотреть кубок','Блики скользят по ручкам и ободу кубка.'],
 duel:['shield','Защитные чары','Протего','Светлая преграда отводит искры в сторону.'],
 stairs:['map','Карта Мародёров','Раскрыть карту','Чьи-то следы движутся вдоль коридора.'],
 trophy:['cup','Кубок школы','Повернуть кубок','На полированном металле вспыхивают отблески света.'],
 armour:['shield','Щит рыцаря','Разбудить щит','Под гербом дрожат искры зачарованного металла.'],
 passageway:['lamp','Старинный фонарь','Разжечь фонарь','За узорной решёткой разгорается тёплый свет.'],
 third:['light','Палочка у статуи','Люмос','На самом кончике палочки вспыхивает огонёк.'],
 mirror:['mirror','Старинное зеркало','Поднести свет','В глубине зеркала проплывает тусклый отблеск.'],
 prefects:['egg','Золотое яйцо','Приоткрыть яйцо','Створки расходятся. Смысл подсказки открывается только под водой.'],
 shortcut:['map','План лестниц','Расправить пергамент','Мелкие следы бегут к краю карты.'],
 seventh:['candles','Свечи у гобелена','Поднять свечи','Свет выхватывает из полумрака яркие нити.'],
 infirmary:['vial','Костерост','Взболтать зелье','Над горлышком поднимается пар.'],
 fatlady:['letter','Записка для старост','Читать записку','Печать отходит от пергамента.'],
 gryffindor:['chess','Шахматы Рона','Передвинуть коня','Конь переступает через соседние фигуры.'],
 dorm:['snitch','Золотой снитч','Выпустить снитч','Золотой шарик описывает круг и возвращается.'],
 girls:['lamp','Светильник в спальне','Зажечь светильник','Тёплый свет ложится на пологи кроватей.'],
 slydoor:['lamp','Зелёный фонарь','Разжечь фонарь','На камни ложится изумрудный отсвет.'],
 slytherin:['orb','Свет под водой','Вглядеться в глубину','В зелёной толще вспыхивают серебристые точки.'],
 eagle:['glass','Бронзовые часы','Перевернуть часы','Снова и снова повторяется круг времени.'],
 ravenclaw:['crown','Диадема на статуе','Рассмотреть узор','На диадеме читается «Ума палата дороже злата».'],
 hufflepuff:['plant','Цветок в горшке','Погреть на свету','Листья медленно разворачиваются.'],
 pear:['pear','Зелёная груша','Пощекотать грушу','Груша вздрагивает и превращается в дверную ручку.'],
 kitchen:['tea','Чай на кухне','Налить чай','Над чашкой вьётся ароматный пар.'],
 dungeon:['lamp','Фонарь в подземельях','Зажечь фонарь','Огонь освещает железные прутья фонаря.'],
 ghosts:['candles','Чёрные свечи','Пробудить огоньки','Над чёрным воском загораются голубые огни.'],
 library:['book','Старинный фолиант','Перелистнуть страницы','Тонкие листы переворачиваются один за другим.'],
 restricted:['book','Чёрная книга с серебром','Приоткрыть книгу','Тяжёлые створки переплёта оживают. В эту книгу заглянул Гарри на первом курсе.'],
 erised:['mirror','Зеркало Еиналеж','Всмотреться','Сияние затуманивает стекло. Зеркало показывает самое сокровенное желание.'],
 charms:['feather','Перо Флитвика','Вингардиум Левиоса','Перо отрывается от стола и парит в воздухе.'],
 transfiguration:['needle','Спичка и игла','Превратить спичку','Дерево становится серебристым, на конце появляется ушко.'],
 defence:['pixie','Клетка с пикси','Приподнять дверцу','Синяя искорка вырывается наружу и кружит вокруг клетки.'],
 potions:['cauldron','Амортенция','Помешать зелье','Над перламутровой поверхностью поднимаются спирали пара.'],
 history:['quill','Конспект урока','Дать перу писать','Перо выводит на пергаменте аккуратные строчки.'],
 divination:['orb','Хрустальный шар','Заглянуть в туман','В хрустале клубится туман. Очертания меняются с каждым мгновением.'],
 firenze:['stars','Карта созвездий','Проследить движение звёзд','Светила описывают дуги над горизонтом.'],
 astronomy:['stars','Модель небесной сферы','Повернуть сферу','Планеты движутся вдоль медных колец.'],
 owlery:['letter','Совиная почта','Читать письмо','Письмо разворачивается перед отправкой.'],
 staff:['tea','Учительский чай','Налить чай','Чашка наполняется чаем.'],
 filch:['map','Конфискованный пергамент','Открыть карту','На чистом листе проступают дорожки и следы.'],
 gargoyle:['lamp','Светильник на лестнице','Зажечь светильник','Язычок пламени за стеклом тянется вверх.'],
 office:['hat','Распределяющая шляпа','Прислушаться к шляпе','Над полями шляпы раскрывается широкая складка, словно рот.'],
 snape:['memory','Омут памяти','Коснуться поверхности','Подвижные серебристые нити закручиваются в воронку.'],
 mcgonagall:['quill','Перо профессора','Развернуть свиток','На свитке появляется несколько ровных строк.'],
 lupin:['light','Урок Люпина','Вызвать серебристую дымку','Светлые нити собираются вокруг палочки. Вспомните счастливый день.'],
 lockhart:['book','Книга Локонса','Раскрыть том','В переплёте поблёскивает золотая отделка.'],
 umbridge:['tea','Фарфоровая чашка','Налить чай','В чашке с розовой каймой поднимается уровень чая.'],
 slughorn:['vial','Феликс Фелицис','Поднести флакон к свету','На поверхности жидкого золота прыгают капли.'],
 bathroom:['light','Свет у раковин','Люмос','Попробуйте разглядеть крошечную змейку на кране.'],
 pipe:['lamp','Полузабытый светильник','Зажечь огонь','На мгновение тоннель наполняется светом.'],
 chamber:['book','Дневник Реддла','Приоткрыть дневник','На пустых страницах на миг проступают чернила.'],
 requirement:['mirror','Проявитель врагов','Заглянуть в стекло','В треснувшем стекле прорисовываются смутные тени.'],
 hidden:['crown','Потускневшая тиара','Осветить камни','Сквозь пыль снова виден блеск самоцветов.'],
 cabinet:['vial','Пустой флакон','Осмотреть флакон','Свет скользит по тонкому стеклу.'],
 borgin:['crown','Старинное украшение','Осмотреть издали','На оправе медленно гаснет голубой блик.'],
 trapdoor:['harp','Волшебная арфа','Тронуть струны','Золотые струны дрожат. Под эту музыку засыпает Пушок.'],
 snares:['vines','Дьявольские силки','Зажечь синее пламя','Живые стебли отступают от тепла и света.'],
 keys:['keys','Летающие ключи','Проследить за ключом','У большого серебряного ключа помято голубое крыло.'],
 chess:['chess','Чёрный конь','Сделать ход конём','Фигура шагает на две клетки вперёд и одну в сторону.'],
 troll:['light','Свет в коридоре','Люмос','Огонёк помогает найти дорогу в следующую комнату.'],
 riddle:['bottles','Семь бутылей','Рассмотреть маленькую бутыль','В крохотной бутылочке зелья хватит только на одного.'],
 stone:['gem','Философский камень','Поднести к свету','В глубине багрового камня вспыхивают золотые искры.'],
 pitch:['snitch','Золотой снитч','Выпустить снитч','За быстрыми крыльями почти невозможно уследить.'],
 greenhouse:['plant','Молодая мандрагора','Осмотреть листья','Листья дрожат. Корень остаётся в горшке.'],
 green1:['plant','Росток','Погреть на свету','Верхние листья тянутся вверх.'],
 post:['letter','Письмо с печатью','Читать письмо','Клапан с печатью откидывается.'],
 hut:['tea','Крепкий чай Хагрида','Наполнить чашку','Над чашкой клубится пар.'],
 tea:['tea','Чашка с золотой каймой','Налить чай','Фарфор словно светится изнутри.'],
 portrait:['lamp','Медная лампа','Разжечь огонь','Дрожащий огонёк согревает холодный металл.'],
 passage:['light','Свет под землёй','Люмос','Кончик палочки загорается.'],
 tunnel:['light','Палочка в тоннеле','Люмос','Свет раздвигает тьму под корнями.']
};
export const artifacts=Object.fromEntries(Object.entries(list).map(([id,[type,name,verb,result]])=>[id,{name,verb,result,duration:6}]));
const {sin,cos,sqrt,abs,PI,min,max,pow}=Math,tw=PI*2;
const AU=0xe3a437,GL=0xffd87e,BR=0xa9682e,AG=0xa7cfee,IC=0xe6fdff,INK=0x17233b,
      BLUE=0x6bcbff,SEA=0x32e9c7,WOOD=0x663622,RED=0x922d38,VELLUM=0xffe5ae,IV=0xfff7dc;
const clamp=x=>max(0,min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x)};
const mix=(a,b,f)=>a+(b-a)*f;
const tone=(a,b,f)=>((mix(a>>16,b>>16,f)|0)<<16)+((mix(a>>8&255,b>>8&255,f)|0)<<8)+(mix(a&255,b&255,f)|0);
const signs=[-1,1];

// Project two depths of virtual light onto the glass. All vertices stay on
// the panel, including when viewed from the side. No extra render target.
function lookingGlass(b,id,s,f){
  const wide=id==='mirror',last=id==='stone';
  // The last mirror is beyond the gem. furnish.at scales its offset by room depth.
  const z=(last?5.972*18/14-3.6:0)-.218;
  const width=wide?1.913:1.014,top=wide?3.96:4.84;
  const cam=b.cam,dx=cam?cam.x-b.ox:0,dz=cam?cam.z-b.oz:0;
  const eyeX=dx*b.c-dz*b.s,eyeY=cam?.y!=null?cam.y-b.oy:1.65;
  const depth=cam?z-(dx*b.s+dz*b.c):8;
  if(depth<=.06)return;
  const strength=ease((depth-.06)/.42);
  // A halo quad tapers to transparent before reaching the gilt edge.
  function light(x,y,rx,ry,c,k,tilt=0){
    const edge=min(width-abs(x),y-.29,top-y);
    if(edge<=0)return;
    const r=min(rx,width-abs(x)),h=min(ry,y-.29,top-y);
    const lean=tilt*min(r,width-abs(x)-r);
    b.face([x-r+lean,y+h,z],[x+r+lean,y+h,z],[x+r-lean,y-h,z],[x-r-lean,y-h,z],
      c,'halo',2,1,1,k*strength*ease(edge/.16))
  }
  // A distant pair of tall window lights, then the nearer lamps.
  const far=depth/(depth+4.8),near=depth/(depth+1.65);
  for(const side of signs){
    const x=mix(eyeX,side*width*.69,far),y=mix(eyeY,wide?2.48:3.23,far);
    const w=far*width;
    light(x,y,.61*w,1.82*far,BLUE,.61,side*.32);
    for(const i of signs)light(x+i*.121*w,y,.097*w,1.54*far,IC,.78,side*.38);
    light(x,y+.82*far,.28*w,.29*far,IC,.65);
    const u=mix(eyeX,side*width*.78,near),v=mix(eyeY,1.45,near);
    const pulse=.91+.09*sin(s*3.7+side);
    light(u,v,.39*near,.63*near,last?BLUE:GL,.82*pulse);
    light(u,v,.072*near,.176*near,IV,.94*pulse)
  }
  if(last){
    const gem=depth/(depth+z);
    light(eyeX*(1-gem),mix(eyeY,1.64+.09*f,gem),.82*gem,.94*gem,0xff462b,.72+.24*f)
  }else{
    // Keep the original travelling glimmer, clipped inside the frame.
    for(let j=0;j<10;j++){
      const x=width*(.71*sin(s*.437+j*.041)+.058*cos(j*.93));
      light(x,1.135+.227*j,.352+f*.418,.352+f*.418,j%2?IC:BLUE,.047+f*.153)
    }
  }
}

// The bottle station is at (1.44, 3.6) in the room. Keep the 4 m aisle
// clear. Each folded tongue has a brighter ridge in front of the fixed bank.
function fireBanks(b,s,f){
  for(const end of signs){
    const dark=end>0,base=end*5.184-3.6+.17;
    const glow=dark?0x8b68fc:0xfa6dff,rim=dark?0x5d37b6:0xec65ff;
    for(const side of signs){
      const mid=side*3.29-1.44;
      b.face([mid-1.28,.057,base-.96],[mid+1.28,.057,base-.96],
        [mid+1.28,.057,base+.96],[mid-1.28,.057,base+.96],glow,'halo',2,1,1,.42+.06*sin(s*3+mid));
      for(let i=0;i<4;i++){
        const phase=1.73*i+2.17*side+end,a=phase+(3.1+i*.24)*s,v=phase*1.59+(2.5-i*.14)*s;
        const x=side*(2.42+i*.578+.067*sin(phase))-1.44,z=base-end*(.32+.115*sin(phase));
        const height=1.24+.47*sin(v)+.26*cos(a)+.16*f;
        const root=[x,.057,z-end*.12],ridge=[x+.123*sin(a),.34*height,z-end*.164];
        const curl=[x+.166*sin(a-1.45),height*.71,z-end*.075];
        const tip=[x+.22*sin(a-2.53),height,z+.125*cos(v)];
        for(const k of signs){
          const L=[x+.23*k,.057,z],M=[ridge[0]+.16*k,.31*height,z],H=[curl[0]+.063*k,.66*height,z];
          b.quad(L,root,ridge,M,k>0?rim:dark?0x362466:0x9c39f7,'',1);
          b.quad(M,ridge,curl,H,k>0?dark?0x44288d:0xc242f8:dark?0x281443:0x8428da,'',1);
          b.face(H,curl,tip,null,k>0?dark?0x382071:0xb849ee:dark?0x25133d:0x7821ad,'',1)
        }
        b.glow(ridge[0],ridge[1],ridge[2]-end*.027,.81,glow,.46+.09*cos(a));
        const u=(.32*s+.721*i+.43*side+.18*end+1)%1;
        b.glow(x+.17*sin(a),.24+1.9*u,z-end*.14,.073+.025*cos(v),glow,.91*sin(PI*u))
      }
    }
  }
}

export function magic(b,id,t,elapsed=-1){
  if(!list[id])return;
  const kind=list[id][0],s=t.sec,a=clamp(elapsed/6),f=ease(a*4)*ease((1-a)*4),u=ease(a);
  const box=(x,y,z,w,h,d,c,r=0,m='',e=0)=>b.box(x,y,z,w,h,d,c,r,m,e);
  const cyl=(x,y,z,r,R,h,c,n=12,m='',e=0)=>b.cyl(x,y,z,r,R,h,c,n,m,e);
  const ball=(x,y,z,r,h,d,c,n=7,e=0)=>b.ball(x,y,z,r,h,d,c,n,e);
  const rod=(p,q,r,c,n=5,e=0)=>b.beam(...p,...q,r,c,n,e);
  const quad=(a,b1,c,d,color,m='',e=0)=>b.quad(a,b1,c,d,color,m,e);
  function chain(pts,r,c,n=5,e=0){for(let j=1;j<pts.length;j++)rod(pts[j-1],pts[j],r,c,n,e)}
  function arc(pos,r,c,n=12,e=0){
    let p=pos(0);
    for(let i=1;i<=n;i++){const v=pos(i/n*tw);rod(p,v,r,c,4,e);p=v}
  }
  function glitter(x,y,z,r,c=GL,n=10){
    for(let i=0;i<n;i++){
      const l=tw*(i*.678+s*.1),h=(i*.256+s*.29)%1;
      b.glow(x+r*cos(l)*(.68+h*.41),y+r*h*1.7,z+r*sin(l),(.022+.059*f)*max(.01,sin(h*PI)),c,.57+.3*f)
    }
  }
  // Точёные поверхности: общий контур без внутренних крышек и пояски бликов.
  function turned(profile,n=16,tx='',emit=.1,x=0,z=0){
    const pts=Array.from({length:n},(_,j)=>[sin(j*tw/n),-cos(j*tw/n)]);
    for(let i=1;i<profile.length;i++){
      const [y,r]=profile[i-1],[h,R,col,g=0]=profile[i];
      const P=(j,y,r)=>[x+pts[j][0]*r,y,z+pts[j][1]*r];
      for(let j=0;j<n;j++){
        const [dx,dz]=pts[j],k=(j+1)%n;
        const v=(.4*dx+.91*dz),lobe=pow(max(0,-v),18)+.48*pow(max(0,dx),15);
        const shade=tone(0x110e1b,col,clamp(.74-.26*dx-.06*dz));
        quad(P(j,h,R),P(k,h,R),P(k,y,r),P(j,y,r),tone(shade,IV,clamp(lobe*g)),tx,emit)
      }
    }
  }
  // Маркетри, резьба и оправа из двухцветных граней.
  function facet(p,rx,ry,z,col,sh=0xfff7c6){
    const [x,y,d]=p;
    const m=[x,y,d-z],l=[x-rx,y,d],r=[x+rx,y,d],u=[x,y+ry,d],v=[x,y-ry,d];
    quad(l,u,m,m,tone(col,sh,.58),'',.38);
    quad(m,u,r,r,col,'',.2);
    quad(l,m,v,v,col,'',.27);
    quad(m,r,v,v,tone(col,INK,.46),'',.22)
  }
  function hem(y,r,c,n=12){
    for(let j=0;j<n;j++){
      const a=j*tw/n,k=a+tw/n,A=[sin(a),-cos(a)],B=[sin(k),-cos(k)];
      const p=(t,h)=>[r*mix(A[0],B[0],t),h,r*mix(A[1],B[1],t)];
      quad(p(.085,y),p(.5,y+.032),p(.915,y),p(.5,y-.032),c,'',.23);
      quad(p(.31,y),p(.5,y+.014),p(.69,y),p(.5,y-.014),INK,'',.11)
    }
  }
  function plinth(){
    // Табурет в вестибюле, подсвечники, письменные столики и подставки из камня.
    if(id==='erised'||id==='mirror')return; // Full-size mirror and frame are static.
    if(kind==='fire'||kind==='hat'){
      for(const k of signs)for(const j of signs){
        rod([.362*k,.025,.362*j],[.266*k,.9,.266*j],.061,WOOD,7);
        if(k===1)rod([-.329,.34,.329*j],[.329,.34,.329*j],.027,BR,6)
      }
      turned([[.854,.427],[.866,.45,BR,.24],[.888,.448,AU,.28],[.902,.454,WOOD,.16],[.951,.48,BR,.15],[.984,.489,WOOD,.17],[.997,.472,BR,.25]],12);
      for(const k of signs)for(const j of signs){
        for(const h of [.14,.72]){
          const a=.362-(h-.025)*.11;
          cyl(a*k,h,a*j,.076,.071,.035,0xd99350,7,'gold')
        }
      }
      cyl(0,.864,0,.439,.472,.087,WOOD,12,'oak');
      cyl(0,.951,0,.477,.477,.049,0x986442,12,'oak');return
    }
    if(['book','quill','letter','map','tea','vial','feather','needle'].includes(kind)){
      for(const k of signs)for(const i of signs){
        cyl(.464*k,0,.281*i,.056,.032,.64,WOOD,6,'oak');
        cyl(.464*k,.595,.281*i,.047,.066,.177,BR,6,'oak');
        cyl(.464*k,.043,.281*i,.064,.063,.042,AU,6,'gold')
      }
      box(0,.842,0,1.067,.177,.719,WOOD,0,'oak');
      box(0,.842,-.379,.74,.132,.056,0xa36239,0,'oak');
      for(const k of signs)ball(.261*k,.842,-.416,.033,.034,.026,GL,5);
      box(0,.962,0,kind==='tea'?1.56:1.24,.076,.9,WOOD,0,'oak');
      box(0,.939,-.453,1.213,.017,.009,AU);
      for(const k of signs){
        box(0,.84+.048*k,-.409,.701,.008,.005,AU);
        box(k*.35,.84,-.409,.008,.098,.006,AU);
        facet([.416*k,.843,-.381],.041,.065,.016,BR);
        box(k*.462,.58,-.276,.104,.044,.112,BR);
        box(k*.538,.992,0,.011,.018,.762,AU);
        box(0,.992,.379*k,1.09,.018,.011,BR);
      }
      facet([0,.843,-.411],.037,.046,.011,AU);
      box(0,.84,-.426,.009,.028,.003,INK);
      if(kind==='quill'||kind==='feather'){
        cyl(.417,1,.239,.112,.089,.109,INK,9);
        cyl(.417,1.109,.239,.089,.06,.043,AG,9);
        cyl(.417,1.152,.239,.06,.068,.027,AU,9);
        cyl(.417,1.179,.239,.052,.052,.003,INK,9);
        turned([[1,.113],[1.024,.109,BR,.34],[1.032,.111,GL,.41],[1.083,.099,0x344569,.63],[1.103,.101,AU,.5]],9,'',.2,.417,.239);
        facet([.417,1.061,.137],.025,.034,.006,BLUE)
      }
      return
    }
    if(kind==='lamp'||kind==='candles'||kind==='light'){
      cyl(0,0,0,.376,.168,.126,INK,9,'metal');
      cyl(0,.126,0,.119,.074,.686,BR,9,'metal');
      cyl(0,.812,0,.08,.307,.14,AU,9,'gold');
      cyl(0,.952,0,.352,.352,.048,INK,9,'metal');
      turned([[.07,.27],[.112,.224,AU,.54],[.142,.14,BR,.32],[.171,.129,GL,.31],[.224,.139,BR,.3],[.238,.119,INK,.2],[.729,.083,0x594545,.57],[.767,.132,BR,.22],[.789,.128,GL,.51],[.825,.103,AU,.31]],9);
      for(let j=0;j<3;j++){
        const l=tw*j/3;
        chain([[0,.261,0],[.198*sin(l),.519,.198*cos(l)],[0,.791,0]],.027,AU,4)
      }
      return
    }
    const cool=['snape','ravenclaw','stone','chamber','prefects','requirement','erised'].includes(id);
    const color=cool?0x7788a4:0x733e2a,tex=cool?'marble':'oak';
    cyl(0,0,0,.48,.46,.09,color,8,tex);
    cyl(0,.09,0,.46,.3,.1,BR,8,'gold');
    cyl(0,.19,0,.29,.21,.57,color,8,tex);
    cyl(0,.25,0,.29,.29,.038,AU,8,'gold');
    cyl(0,.69,0,.26,.26,.04,AU,8,'gold');
    cyl(0,.76,0,.23,.52,.15,color,8,tex);
    cyl(0,.91,0,.53,.53,.035,AU,8,'gold');
    cyl(0,.945,0,.55,.54,.055,cool?INK:0x5b2023,8,'cloth');
    turned([[.176,.326],[.194,.306,GL,.3],[.207,.291,BR,.3],[.239,.302,INK,.3],[.254,.298,AU,.3],[.29,.286,BR,.4]],8);
    turned([[.742,.239],[.776,.283,BR,.4],[.79,.341,GL,.6],[.871,.486,INK,.16],[.896,.518,AU,.34],[.911,.537,BR,.25]],8);
    hem(.836,.428,cool?AG:GL,8);
    for (let j=0;j<8;j++){
      const v=j*PI/4;
      rod([.278*sin(v),.288,-.278*cos(v)],[.221*sin(v),.692,-.221*cos(v)],.013,BR,4);
      const pt=(v,r)=>[r*sin(v),1.001,r*cos(v)];
      quad(pt(v,.488),pt(v+PI/4,.488),pt(v+PI/4,.477),pt(v,.477),AU,'',.22);
    }
    for(const k of [-1,0,1]){
      const l=k*PI/4+PI/8;
      ball(sin(l)*.241,.486,-cos(l)*.241,.035,.111,.035,AU,4,.12)
    }
  }
  if(kind!=='keys'&&kind!=='chess'&&kind!=='bottles'&&kind!=='pear'&&kind!=='harp')plinth();
  // Створки крыльев поворачиваются вокруг шарнира, перья движутся вслед за основанием.
  function wing(x,y,z,k,l,angle,broken,color){
    const cs=cos(angle),sn=sin(angle);
    function p(v,d){if(broken&&v>.57)d-=.26*(v-.57);
      return [x+k*l*(v*cs-d*sn),y+l*(v*sn+d*cs),z+l*(.32*v+.14*d)]}
    for(let i=0;i<4;i++){
      const e=i/4,h=(i+1)/4;
      quad(p(e,.18*sin(e*PI)),p(h,.18*sin(h*PI)),p(h,-.12*sin(h*PI)),p(e,-.12*sin(e*PI)),color,'',.35);
      rod(p(e,.18*sin(e*PI)),p(h,.18*sin(h*PI)),.012*l,IC,3,.53);
      if(i&&l>.28)rod(p(e*.66,.06),p(h,-.1*sin(h*PI)),.009*l,AG,3,.35)
    }
  }
  function flame(x,y,z,h,c=0xffac33,phase=0){
    const k=h*(.95+.087*cos(s*7+phase)), v=4.2*s+phase*2.41;
    const P=(u,r,j)=>[x+h*(.126*u*sin(v-u*6.1)+r*sin(j*PI/3)),y+u*k,z+h*(.083*u*cos(u*5.4-v)-r*cos(j*PI/3))];
    const a=[.0,.134,.31,.54,.78,1],R=[.089,.174,.144,.08,.05,.001];
    for(let i=0;i<5;i++)for(let j=0;j<6;j++){
      const u=a[i],w=a[i+1];
      quad(P(w,R[i+1],j),P(w,R[i+1],j+1),P(u,R[i],j+1),P(u,R[i],j),tone(c,IC, (.84-u)*.59*(.81+.17*cos(j+v))),'',1)
    }
    for(const u of [-.93,1.1]){
      const J=(w,x)=>[x*h*cos(u),k*w,-x*h*sin(u)];
      const p=(w,n)=>{const [a,b,d]=P(w,.15*(1-w),0),e=J(0,n);return [a+e[0],b,d+e[2]]};
      quad(p(.04,0),p(.126,-.093),p(.565,.01),p(.232,.08),IV,'',2)
    }
    b.glow(x,y+k*.25,z,h*1.61,c,.48)
  }
  function steam(x,y,z,k,c,n=2){
    for(let j=0;j<n;j++)for(let i=0;i<11;i++){
      const h=(i*.092+s*.24+j*.55)%1;
      const l=h*tw*1.9+j*PI-s*1.21;
      b.glow(x+k*cos(l)*h*.22,y+k*h,z+k*sin(l)*h*.22,k*(.057+.099*h),c,.47*(1-h))
    }
  }
  switch(kind){
  case 'keys':
  case 'snitch':{
    const key=kind==='keys';
    for(let i=0;i<(key?6:1);i++){
      const lead=!i,l=s*.7+i*2.399+(lead?tw*2*u:0);
      // Five existing escorts fly over the aisle at different depths. The
      // damaged blue key stays within reach of the original interaction point.
      const r=key? .32+.16*f:.08+.269*f;
      const v=l+i*.034*s;
      const x=lead?r*sin(l):(i%2?-1:1)*(1.38+1.12*sin(v))-1.44;
      const z=lead?r*cos(l)-(key? .57:.18)*f:-8.29+1.54*i+1.36*cos(v);
      const y=lead?1.51+.11*sin(s*1.7)+f*(.36+sin(l*2)*.22):3.37+.41*sin(2*v)+.48*cos(1.3*v);
      const sc=lead?1:.70,bank=lead?0:.27*cos(v)*(i%2?-1:1);
      for(const k of signs)wing(x+.074*k*sc,y,z,k,(key? .39:.395)*sc,.3+sin(s*(key?11:20)+i)*.55+k*bank,key&&lead&&k<0,key?(lead?BLUE:AG):IV);
      if(key){
        const c=i%2?AU:AG;
        arc(v=>[x+.106*sc*sin(v),y+.106*sc*cos(v),z],.018*sc,c,lead?12:6,.25);
        rod([x,y-.097*sc,z],[x,y-.42*sc,z],sc*.022,c,6,.25);
        for(const d of [.3,.39])rod([x,y-d*sc,z],[x+.098*sc,y-d*sc,z],.023*sc,c,4,.25)
      }else{
        ball(x,y,z,.125,.125,.125,AU,12,.29);
        for(const k of signs)arc(v=>[x+.119*sin(v),y+.109*cos(v),z+k*.061*sin(v)],.009,GL,14,.52);
        ball(x,y,z-.119,.041,.041,.013,GL,5,.7)
      }
      b.glow(x,y,z,lead? .21:.11,lead&&key?IC:GL,.48)
    }
    glitter(0,1,0,.68,key?IC:GL,16);
    break
  }
  case 'feather':
  case 'quill':{
    const quill=kind==='quill',h=quill?0:1.23*f,roll=quill? .28+f*.19*sin(s*9):1.28-f*(1.01+.18*sin(s*2));
    const x=quill?-.29+.46*((s*.42)%1)*f:-.41+.32*f+.085*f*cos(s*2);
    const z=quill?-.22+.31*f*(.5+.45*sin(s*1.64)):-.05+.15*f*sin(s*1.77);
    if(quill){
      box(0,1.011,0,.73,.012,.55,VELLUM,0,'paper');
      for(const k of signs)rod([-.38,1.041,k*.268],[.38,1.041,k*.268],.043,VELLUM,7);
      for(let j=0;j<7*f;j++)box(0,1.021,.18-j*.058,.43+.08*sin(j*7),.004,.009,INK)
    }
    function p(v,d=0,rise=0){
      const twist=.37+.48*sin(v*5.4+s*.73)*f,e=d*cos(twist)+v*v*.137;
      return [x+v*sin(roll)+e*cos(roll),1.066+h+v*cos(roll)-e*sin(roll),z+.124*v*v-.74*d*sin(twist)-rise]
    }
    const shaft=t=>p(.14+t*.756,0,.007);
    const ink=quill?0x426994:0x98bdcd;
    for(let j=0;j<18;j++)rod(shaft(j/18),shaft((j+1)/18),.012-.00053*j,j<6?GL:IV,4,.34);
    for(const k of signs){
      // От стержня отходят два ряда бородок с неровным краем.
      const edge=(t,j,r=1)=>{
        const W=.12*(.86+.2*k)*pow(max(0,sin(t*PI)),.73);
        const e=t+.143*pow(max(0,sin(t*PI)),.8);
        return p(.14+.756*e,k*W*r*(.94+.06*cos(j*17)),.014*sin(t*PI))
      };
      for(let j=0;j<48;j++){
        const t=j/48,v=(j+1)/48;
        const len=[7,14,21,37,39].includes(j*k)? .67:.999;
        const col=tone(ink,k>0?IV:IC,.43+.39*sin(t*PI)+.127*cos(j*3));
        quad(shaft(t),edge(t,j,len),edge(v,j+1,len),shaft(v),col,'',.27);
        if(j>1&&j<46)quad(shaft(t),edge(t,j,len),edge(t+.003,j,len),shaft(t+.005),j%3?IV:ink,'',.19)
      }
    }
    rod(p(0),shaft(0),.012,0xffdfa1,6,.34);
    rod(p(.016),p(.058),.014,AU,5,.34);
    rod(p(.097),p(.121),.015,BR,5,.28);
    if(!quill){
      box(-.064,1.006,-.03,.83,.011,.448,0x792737,.069,'cloth');
      for(const k of signs)box(-.064+.014*k,1.013,-.03+.189*k,.79,.004,.008,GL,.069);
    }
    glitter(x+.18,h+1.09,z,.35,IC,14);
    break
  }
  case 'book':
  case 'letter':
  case 'map':{
    const letter=kind==='letter',map=kind==='map',dark=id==='restricted'||id==='chamber';
    const y=1.327+.12*f+.045*sin(s*2);
    const paper=(k,v,d,angle)=>[k*v*cos(angle),y+v*sin(angle)+d*.77,d];
    if(letter){
      const al=.05+2.81*f;
      quad([-.39,y+.45,0],[.39,y+.45,0],[.39,y,0],[-.39,y,0],IV,'paper');
      quad([-.39,y+.45,-.008],[.39,y+.45,-.008],[.39,y,-.008],[-.39,y,-.008],VELLUM,'paper');
      const z=-.017-.316*sin(al),Y=y+.45-.32*cos(al);
      quad([-.39,y+.45,-.012],[.39,y+.45,-.012],[.016,Y,z],[-.016,Y,z],0xe1bd81,'paper');
      ball(0,Y+.034,z-.024,.079,.077,.026,RED,13,.18);
      // Five-point seal. The same motif appears on the open letter.
      const crest=j=>{const a=j*PI/5,r=j%2?.023:.057;return [r*sin(a),Y+.034+r*cos(a),z-.053]};
      for(let j=0;j<10;j++)b.face([0,Y+.034,z-.061],crest(j),crest(j+1),null,j%2?GL:AU,'',1);
      b.glow(0,Y+.034,z-.069,.124+.033*sin(s*2.1),GL,.38);
      for(const k of signs)rod([k*.385,y,-.02],[k*.108,y+.19,-.02],.006,BR,4)
    }else{
      for(const k of signs){
        const al=map? .98-.86*f:dark?1.047-f*(.77+.17*sin(s*7)):.23+f*.11*sin(s*4);
        const col=dark?0x191428:id==='lockhart'?0x693e83:0x782d32;
        const P=(v,d,a=al)=>paper(k,v,d,a),trim=dark?AG:AU;
        quad(P(0,.34),P(.5,.34),P(.5,-.34),P(0,-.34),map?VELLUM:col,map?'paper':'cloth');
        if(!map){
          const L=(v,d,g=0,h=0)=>{
            const bend=.045*sin(v*6.7)+.006*cos(d*8+v*13),r=.037+bend+g;
            return [k*(v*cos(al)-r*sin(al)),y+v*sin(al)+d*.77+r*cos(al),d-h]
          };
          for(let j=0;j<9;j++){
            const l=.013+.05*j,r=l+.05;
            quad(L(l,.306),L(r,.306),L(r,-.306),L(l,-.306),tone(0xac7644,IV,.72+.23*sin(l*6)),'paper',.16);
            for(const d of [-.306,.306]){
              quad(P(l,d),P(r,d),L(r,d),L(l,d),j%2?0xc59967:VELLUM,'paper');
              for(const h of [.31,.58,.76]){const p=(v,t)=>P(v,d).map((c,i)=>mix(c,L(v,d)[i],t));
                quad(p(l,h),p(r,h),p(r,h+.071),p(l,h+.071),BR)
              }
            }
          }
          quad(P(.463,.306),L(.463,.306),L(.463,-.306),P(.463,-.306),GL,'paper');
          for(const d of [-.325,.325]){
            rod(P(0,d),P(.5,d),.016,trim,5,.29);
            rod(P(.438,d),P(.505,d),.029,trim,5,.22)
          }
          rod(P(.5,.34),P(.5,-.34),.021,col,5,.29);
          const mark=(v,d,x,h,c)=>quad(L(v,d,.008,.003),L(v+x,d,.008,.003),L(v+x,d+h,.008,.003),L(v,d+h,.008,.003),c);
          for(const v of [.038,.431])mark(v,-.278,.006,.556,BR);
          for(const v of [-.276,.27])for(let j=0;j<9;j++)mark(.039+j*.044,v,.044,.005,BR);
          for(let j=0;j<13;j++){
            const d=.237-j*.039;
            if((id==='chamber'&&j>=13*f)||(k<0&&j<7))continue;
            for(let m=0;m<5;m++){
              const x=.066+m*.069,w=.042+.018*cos(j*7.37+m*31);
              if(j%6===5&&m===4)continue;
              mark(x,d,w,.006+(m+j)%3*.002,j%7===0?RED:WOOD)
            }
          }
          if(k<0){
            const p=(r,l)=>L(.238+cos(l)*r,.121+sin(l)*r,.009,.004);
            for(let j=0;j<28;j++){
              const a=j*tw/28,c=a+tw/28;
              quad(p(.118,a),p(.118,c),p(.111,c),p(.111,a),BR);
              quad(p(.083,a),p(.083,c),p(.077,c),p(.077,a),0x58778d)
            }
            for(let j=0;j<8;j++){
              const a=PI*j/4;
              quad(p(.026,a-.41),p(j%2? .063:.104,a),p(.026,a+.41),p(0,0),j%2?BR:RED)
            }
          }
        }else{
          for(let j=0;j<4;j++){
            const e=.04+j*.12;
            rod(P(e,-.264,al+.03),P(e,.24,al+.03),.006,BR,3);
            rod(P(.01,e-.24,al+.04),P(.42,e-.24,al+.04),.006,BR,3)
          }
          if(f>0)for(let j=0;j<6;j++){
            const d=.4*((s*.47+j*.094)%1)-.18;
            ball(...P(.19+.02*(j%2),d,al+.085),.011,.012,.022,INK,4)
          }
        }
      }
      if(!map){
        rod(paper(1,0,-.349,0),paper(1,0,.349,0),.031,dark?INK:RED,7);
        for(const d of [-.299,0,.299])rod(paper(1,0,d-.012,0),paper(1,0,d+.012,0),.034,dark?AG:AU,6);
        const mark=(v,d)=>[v,y+d*.77+.097,d-.023];
        quad(mark(-.02,.31),mark(.02,.31),mark(.02,-.406),mark(-.02,-.461),dark?0x39204d:0x91222a,'cloth');
        if(f>.17){
          const cycle=(s*.79)%1,al=.49+(PI-.98)*ease(cycle);
          const T=(v,d)=>paper(1,v,d,al+sin(v*PI*2.2)*.14+.04*sin(d*9));
          for(let j=0;j<8;j++)quad(T(j*.056,.31),T((j+1)*.056,.31),T((j+1)*.056,-.31),T(j*.056,-.31),VELLUM,'paper',.19)
        }
      }
    }
    glitter(0,y,0,.37,dark?BLUE:GL);break
  }
  case 'fire':
  case 'cup':
  case 'memory':
  case 'tea':
  case 'cauldron':{
    const pyre=kind==='fire',cup=kind==='cup',pot=kind==='cauldron',tea=kind==='tea',mem=kind==='memory';
    const c=pyre?0x874a28:cup?AU:pot?0x323140:mem?0xb9c1cb:IV;
    const tx=pyre?'oak':cup?'gold':pot?'metal':mem?'marble':'';
    const r=tea? .29:mem? .46:pot? .39:.31,y=tea?1.34:mem?1.4:pot?1.54:1.89;
    if(cup||pyre){
      const oak=0xbd7948,g=cup?AU:oak,brown=cup?BR:0x6c3924,edge=cup?GL:0xdaa565;
      turned([[1,.258],[1.041,.283,g,.15],[1.061,.254,edge,.26],[1.077,.183,brown,.21],[1.124,.118,g,.18],[1.21,.083,g,.21],[1.255,.093,brown,.18],[1.263,.124,edge,.24],[1.297,.132,g,.18],[1.335,.119,g,.13],[1.346,.082,brown,.24],[1.39,.093,g,.12],[1.443,.183,brown,.14],[1.5,.25,g,.21],[1.523,.262,edge,.18],[1.543,.261,brown,.14],[1.739,.296,g,.15],[1.753,.305,edge,.14],[1.779,.306,brown,.2],[1.827,.315,g,.19],[1.858,.333,brown,.18],[1.89,.33,edge,.16],[1.89,.294,g,.1]],14,tx,.09);
      for(let i=0;i<14;i++){
        const l=tw*i/14,q=tw*(i+1)/14;
        const p=(v,h)=>{const r=.263+(h-1.543)*.18;return [r*mix(sin(l),sin(q),v),h,-r*mix(cos(l),cos(q),v)]};
        quad(p(.17,1.566),p(.50,1.715),p(.83,1.566),p(.5,1.61),brown);
        quad(p(.14,1.58),p(.5,1.722),p(.55,1.706),p(.19,1.579),edge,'',.12);
        quad(p(.457,1.629),p(.50,1.68),p(.543,1.629),p(.5,1.613),cup?GL:tone(0x62d6fe,0xfd6435,f),'',.6)
      }
      if(cup)for(const k of signs)arc(v=>[k*(.346+.152*sin(v))*cos(tw*u),1.655+.184*cos(v),k*(.346+.152*sin(v))*sin(tw*u)],.027,AU)
    }else if(pot||mem){
      const a=mem?0x849cb7:0x313042,d=mem?AG:0xc58b5e;
      turned([[1,.278],[1.044,.278,a,.22],[1.058,.243,d,.27],[1.074,.215,INK,.31],[1.103,.253,a,.35],[1+(y-1)*.421,r*.917,a,.3],[1+(y-1)*.602,r*1.039,a,.2],[1+(y-1)*.783,r*1.083,a,.24],[y-.039,r*.978,a,.24],[y-.025,r*1.049,d,.37],[y,r*1.035,d,.55],[y,r*.89,INK,.4]],18,mem?'marble':'',.05);
      for(const k of signs)if(pot){
        arc(v=>[k*(r+.067+.121*cos(v)),y-.168+.118*sin(v),0],.022,BR,12);
        ball(k*.403,y-.169,0,.049,.081,.057,AU,6)
      }
      for(let i=0;i<18;i++){
        const l=tw*(i+.5)/18,k=.18;
        const p=(v,h)=>[1.086*r*sin(l+v),y-.13*(mem? .74:1)+h,-1.086*r*cos(l+v)];
        quad(p(-.085,0),p(0,.052),p(.085,0),p(0,-.052),d,'',.32);
        quad(p(-.022,-.012),p(0,.032),p(.03,.012),p(0,-.032),BLUE,'',.5)
      }
      if(pot){
        for(let j=0;j<6;j++){
          const u=(s*.68+j*.351)%1,l=s*.83+j*2.38,v=.019+.021*sin(PI*u);
          ball(.272*cos(l),y+.152*sin(PI*u),.272*sin(l),v,v,v,j%2?IC:0xedbadf,5,.33)
        }
      }
    }else{
      cyl(0,1,0,.427,.421,.05,c,14,tx);
      cyl(0,1.05,0,r*.52,r*1.08,(y-1.05)*.62,c,14,tx);
      cyl(0,1.05+(y-1.05)*.62,0,r*1.08,r,(y-1.05)*.38,c,14,tx);
      arc(v=>[r+.067+.121*cos(v),y-.168+.118*sin(v),0],.022,IV,10);
      cyl(0,y-.03,0,r+.019,r+.019,.03,id==='umbridge'?0xe890ad:GL,16,tx,.12);
    }
    const col=pyre?tone(0x46b6ff,0xff4825,f):pot?0xffb5d5:tea?0x81401c:mem?IC:GL;
    cyl(0,y,0,r-.017,r-.017,.007,tea?tone(IV,col,f):col,16,mem?'water':'',tea? .09:.63);
    if(pyre){
      for(let i=0;i<6;i++)flame(.169*cos(i*tw/6),y,.169*sin(i*tw/6),.285+.122*sin(s*3+i)+f*.14,col,i);
      flame(0,y,0,.55+.35*f,col);
      for(let j=0;j<18;j++){
        const t=(s*.59+.337*j)%1,v=j*2.533+s;
        b.glow(cos(v)*(.14+.23*t),y+.8*t,sin(v)*(.16+.21*t),.036*sin(PI*t)+.009,col,.91)
      }
      if(a>.193&&a<.84){
        const v=(a-.193)/.647,Y=1.929+sin(PI*v)*1.18,x=.43*sin(v*PI);
        box(x,Y,-.31*v,.34,.132,.014,VELLUM,s*4,'paper',.41)
      }
    }else if(pot||tea)steam(0,y,0,(tea? .24:.58)+.5*f,tea?IV:0xffd8f4,tea?1:3);
    else if(mem){
      for(let j=0;j<3;j++){
        const l=s+j*tw/3;for(let i=0;i<10;i++){
          const v=i/10,r=.36-v*.21;
          b.glow(r*sin(l+v*5),y+.017+v*f*.62,r*cos(l+v*5),.115,IC,.8)
        }
      }
    }
    if(tea){
      const h=1.178+.738*f,x=-.536+.129*f;
      ball(x,h,0,.188,.157,.178,id==='umbridge'?0xefbed3:IV,9,.13);
      cyl(x,h+.1,0,.167,.045,.073,GL,9,'gold');
      ball(x,h+.186,0,.045,.046,.045,BR,6);
      arc(l=>[x-.18-.074*cos(l),h+.019+.092*sin(l),0],.016,GL,9,.18);
      chain([[x+.101,h-.042,0],[x+.21,h+.032,0],[x+.285,h+.046-.094*f,0]],.042,IV);
      if(a>.154&&a<.612)chain([[x+.286,h+.046-.094*f,0],[x+.331,h-.129,0],[x+.393,1.34,0]],.015,0xa7662a,5,.43)
    }
    if(pot||mem){
      for(let j=0;j<5;j++){
        const p=(v,w)=>{const d=(.055+.068*j+.037*v)*w,l=v*PI*1.34+s*1.9+j*.83;return[d*cos(l),y+.011,d*sin(l)]};
        for(let k=0;k<14;k++)quad(p(k/14,1),p((k+1)/14,1),p((k+1)/14,.953),p(k/14,.953),j%2?IV:AG,'',.93)
      }
      if(pot){
        const L=tw*3*u+sin(s*1.32)*.15-1.32;
        const P=(r,h)=>[r*sin(L),y+h,r*cos(L)];
        rod(P(.12,0),P(.35,.39),.021,WOOD,7);
        rod(P(.335,.36),P(.35,.39),.029,AU,7,.25);
        ball(...P(.35,.399),.045,.047,.045,BR,6);
        for(let j=0;j<2;j++){
          const p=(u,v)=>{const r=.135*u+.052,l=tw*1.55*u+j*PI-s*2.46;return [cos(l)*r,y+.87*u+v,sin(l)*r]};
          for(let k=0;k<29;k++)quad(p(k/29,0),p((k+1)/29,0),p((k+1)/29,.022),p(k/29,.022),tone(0x998694,0x17121c,k/29),'',2)
        }
      }
    }
    if(!tea)glitter(0,y,0,r,col);break
  }
  case 'candles':{
    for(let i=0;i<5;i++){
      const x=(i-2)*.23,z=.27*cos(i*2),y=1.08+abs(.16*(2-i))+.078*sin(s+i)+f*(.78+.53*cos(i*5));
      const h=.31+.04*(i%3);
      cyl(x,y,z,.058,.058,h,id==='ghosts'?INK:VELLUM,8,'',.26);
      cyl(x,y+h,z,.008,.007,.043,INK,4);
      flame(x,y+h+.029,z,.143,id==='ghosts'?BLUE:0xffb543,i)
    }break
  }
  case 'needle':
  case 'light':{
    const n=kind==='needle',ang=.43+.18*f*sin(s*2),L=n? .75:1.06;
    const p=(v,d=0)=>[L*(v-.5)*cos(ang)-d*sin(ang),1.55+.18*f+L*(v-.5)*sin(ang)+d*cos(ang),0];
    rod(p(0),p(1),n? .028-.015*f:.022,n?tone(VELLUM,AG,f):WOOD,8,.18);
    if(n){
      if(f<.96)ball(...p(1),.071*(1-f),.045*(1-f),.042*(1-f),RED,7);
      if(f>.03)arc(v=>p(-f*.061+.073*f*cos(v),.035*f*sin(v)),.008,AG,10,.38)
    }else{
      rod(p(0),p(.27),.044,0x453025,8);
      for(let j=0;j<5;j++)rod(p(j*.067),p(j*.067+.016),.047,AU,7,.26)
    }
    const q=p(1);
    b.glow(...q,.14+f*.72,IC,.52+f*.4);
    if(f>.01){ball(...q,.048*f,.048*f,.048*f,IC,7,1);glitter(...q,.26*f,IC,17)}
    break
  }
  case 'stars':
  case 'orb':
  case 'gem':{
    const sphere=kind==='orb',gem=kind==='gem',green=id==='slytherin';
    cyl(0,1,0,.37,.26,.1,BR,12,'gold');
    cyl(0,1.1,0,.26,.29,.045,GL,12,'gold');
    const y=1.64+.09*f;
    turned([[1.015,.361],[1.038,.362,GL,.44],[1.044,.318,INK,.55],[1.071,.331,AU,.64],[1.098,.279,BR,.53],[1.118,.298,AU,.46],[1.141,.309,GL,.36]],14);
    if(!sphere&&!gem){
      cyl(0,1.142,0,.25,.19,.038,INK,14);
      cyl(0,1.18,0,.077,.047,.355,BR,8);
      for(let i=0;i<4;i++){
        const l=i*PI/2;
        chain([[.22*cos(l),1.17,.22*sin(l)],[.19*cos(l),1.253,.19*sin(l)],[.065*cos(l),1.34,.065*sin(l)]],.014,AU,4)
      }
    }
    if(gem){
      if(id==='stone')lookingGlass(b,id,s,f);
      const v=tw*u+.34*sin(s);
      const p=(i,y1,r)=>[r*cos(v+i*PI/3),y+y1,r*sin(v+i*PI/3)];
      for(let j=0;j<6;j++){
        quad(p(j-1,.21,.133),p(j,.21,.133),p(j+1,.012,.291),p(j,.012,.291),j%2?0xff482a:0xcb1122,'',.5);
        quad(p(j,.012,.291),p(j+1,.012,.291),p(j+1,-.31,.012),p(j,-.31,.012),j%2?0x890a17:0xfa3222,'',.36)
      }
      for(let i=0;i<6;i++){
        const q=p(i,.011,.296),a=p(i-1,.011,.296),u=p(i-1,.211,.136),base=p(i,-.316,.013);
        const m=q.map((x,j)=>mix(x,a[j],.53));
        quad(u,m,a,a,i%3?0xf17439:0xffaf5f,'',.72);
        quad(q,m,base,base,i%2?0xa32132:0xe23121,'',.48);
        rod(q,u,.004,0xff8551,4,.51);
        b.glow(...q,.136,0xff4214,.61)
      }
      cyl(0,y+.19,0,.137,.12,.021,0xff8f64,6,'',.7);b.glow(0,y,0,.82,0xff3722,.52)
    }else if(sphere){
      const c=green?SEA:0xab96ff;
      ball(0,y,0,.39,.39,.39,green?0x175452:0x4f506e,14,.32);
      ball(-.13,y+.2,-.291,.075,.054,.016,IC,7,.93);
      for(let i=0;i<18;i++){
        const l=i*2.347+s*.41+tw*u,q=.35*sin(l*.6+i);
        const r=sqrt(.158-q*q);
        b.glow(r*sin(l),y+q,r*cos(l),.22+.12*f,i%3?c:IC,.45+.36*f)
      }
      b.glow(0,y,-.36,.6,c,.49+.24*f)
    }else{
      ball(0,y,0,.123,.123,.123,GL,10,.69);
      for(let j=0;j<20;j++){
        const l=j*tw/20,c=l+PI/20,v=j%2? .181:.147;
        quad([.11*cos(l),y+.11*sin(l),0],[v*cos(c),y+v*sin(c),0],[.11*cos(l+PI/10),y+.11*sin(l+PI/10),0],[0,y,0],AU,'',.84)
      }
      for(let j=0;j<48;j++){
        const l=j*tw/48,q=l+.019,p=(l,r)=>[cos(l)*r,y+sin(l)*r,.018];
        quad(p(l,.55),p(q,.55),p(q,j%4? .535:.502),p(l,j%4? .535:.502),GL,'',.44);
        quad(p(l,.55),p(l+tw/48,.55),p(l+tw/48,.561),p(l,.561),BR,'',.22);
      }
      b.glow(0,y,0,.53,GL,.82);
      for(let i=0;i<3;i++){
        const a=.44+i*.91+u*tw,r=.31+.107*i;
        const orbit=v=>[r*cos(v),y+r*sin(v)*sin(a),r*sin(v)*cos(a)];
        arc(orbit,.012,i===1?AG:AU,16,.26);
        const [x,h,z]=orbit(s*.47+i*2+u*tw);
        ball(x,h,z,.067,.067,.067,[SEA,0xff8456,BLUE][i],7,.24);
        if(i===1)arc(v=>[x+.112*sin(v),h+.029*sin(v),z+.11*cos(v)],.007,GL,10,.42);
        b.glow(x-.029,h+.021,z-.057,.047,IC,.84)
      }
    }
    if(id==='astronomy'&&t.mailStars&&elapsed>=0&&elapsed<16){
      // A small, self-contained constellation above the existing orrery.
      // No resources are allocated unless the five-seal reward is active.
      const wave=ease(elapsed/1.3)*ease((16-elapsed)/2),flap=sin(elapsed*2.5)*.18;
      const hover=2.18+.87*wave+.072*sin(elapsed*2),spread=.54+.46*wave;
      const P=(x,h,z=0)=>[x*spread,hover+h*wave,z*wave];
      const star=(pt,r,c)=>{
        const g=r*wave*(.92+.08*sin(s*3+pt[0]*6));
        b.glow(...pt,g*4.6,c,.83*wave);
        b.glow(...pt,g*1.7,IV,wave);
        const [x,y,z]=pt;
        quad([x-g,y,z],[x,y+g*1.35,z],[x+g,y,z],[x,y-g*1.35,z],c,'',1)
      };
      const forehead=P(0,.32,-.12),beak=P(0,.023,-.27),tail=P(0,-.64,.2);
      star(forehead,.067,GL);star(beak,.03,IC);star(tail,.036,IC);
      for(const k of signs){
        const brow=P(k*.367,.397,-.119),cheek=P(k*.294,.014,-.115);
        const eye=P(k*.14,.164,-.24),foot=P(k*.177,-.418,.105);
        const elbow=P(k*.77,.32+flap,-.048),tip=P(k*1.43,.52+flap*2,.14),wing=P(k*.716,-.185+flap,.215);
        chain([forehead,brow,cheek,beak],.008*wave,IC,3,1);
        chain([cheek,elbow,tip,wing,foot,tail],.009*wave,AG,3,1);
        chain([cheek,foot],.007*wave,IC,3,1);
        star(brow,.033,IC);star(cheek,.027,IC);star(eye,.045,GL);
        star(elbow,.034,IC);star(tip,.059,GL);star(wing,.037,IC);star(foot,.026,IC)
      }
    }
    glitter(0,1.15,0,.46,gem?GL:IC);break
  }
  case 'glass':{
    const m=PI*ease(a*4),C=cos(m),S=sin(m),y=1.532+.206*ease(a*5)*ease(5-5*a);
    const P=(x,h,z)=>[x*C-h*S,y+h*C+x*S,z];
    const xf=(v,l,r)=>P(r*cos(l),v,r*sin(l));
    const glass=[[.002,.018],[.057,.027],[.16,.154],[.25,.223],[.34,.239],[.4,.21],[.439,.151]];
    for(const k of signs){
      const trace=(arr,n,tx='',em=.18)=>{
        for(let i=1;i<arr.length;i++){
          const [h,r]=arr[i-1],[H,R,col]=arr[i];
          for(let j=0;j<n;j++){
            const l=j*tw/n,q=l+tw/n;
            const shine=pow(abs(cos(l+.62)),26),tint=col?
              tone(tone(0x442516,col,.8+.19*sin(l+PI)),IV,shine*.53):
              tone(0x081420,0x6d8899,shine*.7);
            quad(xf(k*H,l,R),xf(k*H,q,R),xf(k*h,q,r),xf(k*h,l,r),tint,tx,em)
          }
        }
      };
      trace(glass,12,'',2);
      trace([[.419,.16],[.438,.267,BR],[.451,.291,GL],[.483,.273,0x924727],[.492,.27,AU],[.513,.289,BR],[.526,.262,AU],[.526,.001,BR]],12,'gold');
      for(const l of [-2.1,-.69]){
        for(let j=2;j<glass.length;j++){
          const [h,r]=glass[j-1],[H,R]=glass[j],v=j===5? .035:.012;
          quad(xf(k*H,l-v,R),xf(k*H,l+v,R),xf(k*h,l+v,r),xf(k*h,l-v,r),0x7cabbb,'',2)
        }
      }
      for(let j=0;j<4;j++){
        const ang=tw*j/4+PI/4,p=v=>xf(v*k,ang,.281);
        rod(p(.0),p(.428),.014,AU,5,.22);
        rod(p(.372),p(.451),.029,BR,4,.15);
        rod(p(.366),p(.381),.033,GL,4,.21);
        rod(p(.052),p(.068),.022,GL,4,.27);
        if(k===1)facet(p(0),.029,.048,.031,GL)
      }
      const flow=ease((a-.25)*1.43),fill=k>0?mix(.356,.156,flow):mix(.156,.356,flow);

      const col=id==='eagle'?0xeb9332:0xbe1937;
      const radius=v=>{
        const i=glass.findIndex(([h])=>h>=v);
        if(i<=0)return .165;
        const [h,r]=glass[i-1],[H,R]=glass[i];
        return mix(r,R,(v-h)/(H-h))-.022
      };
      trace([[fill-.022,.001],[fill,radius(fill),col],...[.17,.24,.31,.39,.43].filter(x=>x>fill).map(h=>[h,radius(h),col])],10,'',.37);
      for(let j=0;j<13;j++){
        const v=mix(fill,.419,(j*.39)%1),l=j*2.3995;
        const p=xf(k*v,l,radius(v)+.003);
        if(j%2)facet(p,.021,.022,.011,col);
        else b.glow(...p,.029,GL,.68)
      }
    }
    if(a>.24&&a<.954)for(let j=0;j<9;j++){
      const yy=y+.23-((s*1.2+j*.1)%1)*.51;
      b.glow(.013*cos(s*3+j),yy,-.016,.042,GL,.8)
    }
    break
  }
  case 'mirror':{
    if(id==='erised'||id==='mirror'){
      lookingGlass(b,id,s,f);
      if(f>0)glitter(0,1.986,-.821,.478,GL,18);
      break;
    }
    const x=.415,h=.678,y=1.74,z=0,metal=id==='requirement'?AG:AU;
    for(let j=0;j<20;j++){
      const l=j*tw/20,q=l+tw/20;
      quad([x*cos(l),y+h*sin(l),z],[x*cos(q),y+h*sin(q),z],[.01*cos(q),y+.01*sin(q),z],[.01*cos(l),y+.01*sin(l),z],tone(0x355265,0xa7c6dc,.4+.26*sin(l*2+s*.15)+.22*f),'glass',.31)
    }
    arc(l=>[x*cos(l),y+h*sin(l),z],.048,metal,20,.18);
    arc(l=>[(x+.07)*cos(l),y+(h+.07)*sin(l),z],.02,BR,20);
    for(const k of signs)rod([k*.258,1,0],[k*.301,1.31,0],.054,metal,6);
    for(let i=-2;i<=2;i++)ball(i*.099,2.47-i*i*.021,0,.048,.099/(abs(i)+1),.034,GL,6,.28);
    for(let j=0;j<24;j++){
      const l=j*tw/24,a=.048;
      const p=(q,r)=>[(x+r)*cos(q),y+(h+r)*sin(q),-.048];
      quad(p(l-a,0),p(l,.072),p(l+a,0),p(l,-.024),j%2?metal:GL,'',.19);
      if(j%3===0)facet(p(l,.021),.019,.033,.009,BLUE)
    }
    if(id==='requirement')chain([[-.194,2.31,-.035],[.014,1.82,-.04],[-.076,1.64,-.04],[.205,1.18,-.04]],.009,INK,4);
    for(let j=0;j<6;j++){const l=s*.74+j*2.71;
      b.glow(.21*cos(l),y+.39*sin(l+j),-.026,.13+.39*f,j%2?IC:GL,.13+.46*f)
    }break
  }
  case 'shield':{
    const h=1.64+.16*f,x=.417;
    const p=(X,Y,d=0)=>[X,h+Y,-.02-d];
    const c=id==='armour'?0x7b2628:0x1a536d;
    const V=[p(0,.43),p(x,.29),p(x,-.08),p(x*.63,-.33),p(0,-.54),p(-x*.63,-.33),p(-x,-.08),p(-x,.29),p(0,.43)];
    for(let j=0;j<8;j++){
      quad(V[j],V[j+1],p(.006,0,.156),p(-.006,0,.156),j%2?c:tone(c,IC,.15),'metal',.23);
      ball(...V[j],.033,.033,.033,GL,5,.26)
    }
    chain(V,.024,AU);
    for(let j=0;j<8;j++){
      const l=j*PI/4,r=j%2? .147:.22;
      quad(p(.055*cos(l-PI/4),.055*sin(l-PI/4),.163),p(r*cos(l),r*sin(l),.173),p(.055*cos(l+PI/4),.055*sin(l+PI/4),.163),p(0,0,.18),GL,'',.36)
    }
    if(f>.001)for(let i=0;i<16;i++){
      const a=(s*1.03+i*.23)%1,l=i*4.7;
      const x=cos(l)*(.076+max(0,a-.5)*1.39),y=sin(l)*(.076+max(0,a-.5)*1.39);
      b.glow(x,h+y,-.27-abs(a-.5)*1.8,.12,IC,f)
    }
    b.glow(0,h,-.18,.9,BLUE,.12+.51*f);break
  }
  case 'lamp':
  case 'pixie':{
    const cage=kind==='pixie',z=cage? .42:.23,h=cage? .74:.65;
    cyl(0,1,0,z+.02,z,.086,BR,12,'metal');
    cyl(0,1.09+h,0,z+.03,z*.35,.181,cage?AG:AU,12,'metal');
    cyl(0,1.24+h,0,.13,.085,.09,BR,8,'metal');
    arc(l=>[.117*sin(l),1.43+h+.117*cos(l),0],.019,AU);
    for(let j=0;j<12;j++){
      const l=tw*j/12,x=sin(l)*z,q=cos(l)*z;
      rod([x,1.086+(cage&&j===6?f*.68:0),q],[x,1.09+h,q],cage? .011:.015,j%3?BR:AU,6)
    }
    if(cage){
      const x=(.16+.43*f)*cos(s*3.1),y=1.43+.18*sin(s*4)+.81*f,z=.22*cos(s*3)-.25*f;
      ball(x,y,z,.048,.11,.051,BLUE,7,.63);ball(x,y+.112,z,.067,.067,.069,0x2d8ffc,7,.44);
      for(const k of signs){
        wing(x+k*.03,y+.045,z,k,.168,.45*sin(s*27),false,AG);
        rod([x+k*.021,y-.084,z],[x+k*.062,y-.206,z+.006],.012,BLUE,5,.44);
        rod([x+k*.03,y+.06,z],[x+k*.117,y+.042*sin(s*17),z-.025],.012,BLUE,5,.44)
      }
      b.glow(x,y,z,.34,BLUE,.78)
    }else{
      const c=id==='slydoor'?SEA:0xffa72a;
      cyl(0,1.09,0,.073,.074,.17,IV,9);
      flame(0,1.26,0,.128+.31*f,c);
      b.glow(0,1.4,0,.45+.84*f,c,.3+.42*f)
    }break
  }
  case 'egg':{
    cyl(0,1,0,.28,.22,.104,BR,12,'gold');
    cyl(0,1.091,0,.224,.236,.037,GL,12,'gold');
    const Y=[0,.18,.38,.61,.81,.94,.985],R=[.093,.295,.36,.324,.224,.091,.016];
    for(let i=0;i<4;i++){
      const A=i*PI/2+PI/4;
      const p=(j,l)=>{
        const u=R[j]*cos(l)-.098,v=R[j]*sin(l),q=u*cos(.91*f)+Y[j]*sin(.91*f)+.098;
        return [q*cos(A)-v*sin(A),1.11+Y[j]*cos(.91*f)-u*sin(.91*f),q*sin(A)+v*cos(A)]
      };
      for(let k=0;k<6;k++)for(let j=0;j<4;j++){
        const l=-PI/4+j*PI/8;
        quad(p(k+1,l),p(k+1,l+PI/8),p(k,l+PI/8),p(k,l),j%2?GL:AU,'gold',.22);
        if(!j)rod(p(k,l),p(k+1,l),.009,BR,4);
        if(k===3)rod(p(k,l),p(k,l+PI/8),.014,GL,4,.4)
      }
    }
    b.glow(0,1.67,0,.8,BLUE,.82*f);glitter(0,1.53,0,.29,IC);break
  }
  case 'plant':
  case 'vines':{
    const vines=kind==='vines';
    if(!vines){
      cyl(0,1,0,.196,.298,.33,0xb55a37,12);
      cyl(0,1.31,0,.324,.317,.088,0xda744e,12);
      cyl(0,1.397,0,.285,.285,.003,0x493928,12,'bark')
    }else if(f>.028)flame(0,1.04,0,.72*f,BLUE);
    for(let j=0;j<9;j++){
      const l=j*tw/9+.15*sin(s*2.5+j)*f,cs=cos(l),sn=sin(l),height=.59+.14*sin(j*1.7)+f*.13;
      const p=(u,d=0)=>{
        const r=.084+u*(.27+.15*sin(j*3)+f*(vines? .45:.12));
        const y=vines?1.03+.83*(.95-.77*f)*u+.14*sin(u*7+s+j)*u:1.39+height*u*(1.45-u*.63);
        return [cs*r-sn*d,y-abs(d)*.4,sn*r+cs*d]
      };
      if(vines){
        for(let k=0;k<5;k++)rod(p(k/5),p((k+1)/5),.04-k*.005,k%2?0x335737:0x476e33,5)
      }else{
        for(const k of signs)for(let i=0;i<6;i++){
          const v=i/6,e=(i+1)/6;
          quad(p(v),p(v,sin(v*PI)*.1*k),p(e,sin(e*PI)*.1*k),p(e),k===1?0x6bb949:0x368940,'leaves',.2)
        }
        for(let k=0;k<4;k++)rod(p(k/4),p((k+1)/4),.007,0xaccb5b,3,.18)
      }
    }break
  }
  case 'crown':{
    const c=id==='hidden'?BR:AG;
    const p=(l,v)=>[.412*sin(l+tw*u),1.16+.19*f+v,-.412*cos(l+tw*u)];
    for(const h of [0,.072])arc(l=>p(l,h),.017,c,14,.27);
    for(let j=0;j<12;j++){
      const l=j*PI/6,h=j===0? .41:.143+.063*(j%2),v=p(l,h);
      chain([p(l-PI/12,.056),v,p(l+PI/12,.056)],.015,c,4,.29);
      const r=j===0? .079:.036;
      ball(...p(l,h-.023),r,r*1.47,r,j%2?IC:0x4f98ff,5,.47);
      b.glow(...v,.082+.11*f,IC,.56)
    }
    glitter(0,1.26,0,.43,IC);break
  }
  case 'pear':{
    const v=ease((f-.51)*2.1),x=sin(13*s)*.036*f;
    if(v<.994){
      const r=1-v;
      ball(x,1.37,0,.25*r,.291*r,.237*r,0x9ac53b,10,.19);
      ball(x,1.548,0,.166*r,.256*r,.155*r,0xb9d54a,8,.19);
      rod([x,1.65,0],[x+.08*r,1.917-.25*v,0],.022*r,WOOD);
      ball(x-.09*r,1.8,0,.128*r,.049*r,.058*r,0x569933)
    }
    if(v>.005){
      ball(0,1.45,0,.207*v,.274*v,.049*v,BR,8,.23);
      ball(0,1.5,-.085,.094*v,.089*v,.115*v,GL,7,.25);
      arc(l=>[.147*sin(l)*v,1.35+.16*cos(l)*v,-.139],.025*v,AU,12,.32)
    }
    glitter(0,1.21,0,.29);break
  }
  case 'hat':{
    const h=1.074+.16*f,c=0x643b2b;
    cyl(0,h-.073,0,.59,.56,.077,WOOD,16,'oak');
    const R=[.37,.327,.311,.268,.19,.136,.073,.016],Y=[0,.142,.25,.441,.59,.78,.81,.653],X=[0,0,-.032,-.015,-.06,.016,-.161,-.357];
    const p=(v,j)=>{
      const l=j*tw/14;
      return [X[v]+R[v]*sin(l)+Y[v]*.091*f*sin(s*2.28),h+Y[v]+.013*sin(l*5+v),-R[v]*cos(l)]
    };
    for(let i=0;i<7;i++)for(let j=0;j<14;j++)quad(p(i+1,j),p(i+1,j+1),p(i,j+1),p(i,j),j%2?c:WOOD,'cloth',.1);
    for(let i=0;i<18;i++){
      const p=(j,r)=>[sin(j*tw/18)*r,h-.012+.043*sin(j*tw/6)*r,-cos(j*tw/18)*r];
      quad(p(i,.42),p(i,.64),p(i+1,.64),p(i+1,.42),i%2?WOOD:0x5c3120,'cloth');
      rod(p(i,.641),p(i+1,.641),.009,BR,3)
    }
    turned([[h,.367],[h+.058,.391,0x382526,.15],[h+.077,.363,BR,.23],[h+.088,.352,0x442538,.11]],14,'cloth');
    for(const k of signs){
      rod([k*.042,h+.33,-.295],[k*.198,h+.386,-.238],.037,0x311413);
      rod([k*.036,h+.38,-.295],[k*.214,h+.432,-.225],.038,0xa4643f);
      rod([k*.046,h+.3,-.314],[k*.18,h+.331,-.248],.016,0xf5be7e,4,.32*f)
    }
    ball(0,h+.158,-.316,.204,.014+.042*f*(1+sin(s*11)),.034,0x241513,9);
    chain([[-.23,h+.187,-.269],[0,h+.133-f*.05,-.332],[.23,h+.167,-.264]],.023,BR);
    break
  }
  case 'vial':
  case 'bottles':{
    const many=kind==='bottles';
    if(many){
      if(id==='riddle')fireBanks(b,s,f);
      for(const k of signs){
        box(k*.61,.467,0,.154,.934,.714,WOOD,0,'oak');
        box(k*.61,.065,0,.247,.13,.81,BR,0,'oak')
      }
      box(0,.947,0,1.84,.106,.86,WOOD,0,'oak');
      box(0,.945,-.431,1.77,.034,.011,AU,0,'gold')
    }
    for(let j=0;j<(many?7:1);j++){
      const h=many?[.47,.56,.258,.67,.4,.51,.54][j]:.79;
      const x=many?(j-3)*.249:.06*f*sin(s*3),y=1+(!many||j===2? .39*f:0);
      const c=many?[0xb64e78,0xb468ed,SEA,0xd57254,0xa6cf64,0xa83661,BLUE][j]:id==='slughorn'?0xfcb238:id==='cabinet'?AG:0xd6dfee;
      const r=many?(j===6? .116:.099):.219;
      const n=many?7:12;
      if(many&&j===6)ball(x,y+r,0,r,r,r,c,n,.41);
      else{
        cyl(x,y,0,r*.78,r,.11*h,c,n,'',.25);
        cyl(x,y+.11*h,0,r,r,.45*h,c,n,'glass',.45)
      }
      cyl(x,y+h*(j===6? .36:.55),0,r,r*.37,h*(j===6? .34:.15),c,n,'',.43);
      cyl(x,y+.7*h,0,r*.37,r*.37,h*.2,c,n,'',.45);
      cyl(x,y+.85*h,0,r*.49,r*.49,h*.056,GL,n,'gold',.32);
      if(id!=='infirmary')cyl(x,y+.9*h,0,r*.308,r*.355,h*.1,BR,n,'oak');
      if(!many){
        cyl(x,y+.194*h,0,r*1.01,r*1.01,.205*h,VELLUM,n,'paper');
        ball(x,y+.297*h,-r*1.016,.043,.061,.02,RED,6);
        const col=id==='slughorn'?0xed9138:0x5795b4;
        turned([[y+.004*h,r*.81],[y+.094*h,r*1.02,col,.62],[y+.164*h,r*1.013,col,.57],[y+.189*h,r*1.026,AU,.75],[y+.197*h,r*1.026,GL,.66]],14,'',.21,x);
        turned([[y+.397*h,r*1.03,BR],[y+.411*h,r*1.027,AU,.68],[y+.536*h,r*1.02,col,.84],[y+.687*h,r*.431,col,.76],[y+.716*h,r*.394,col,.61],[y+.829*h,r*.39,col,.78],[y+.851*h,r*.47,BR,.64],[y+.868*h,r*.504,AU,.61]],14,'',.24,x);
        for(const k of signs){
          for(let j=0;j<4;j++){
            const W=j===3? .046:.066,X=x+.055*k,Y=y+.217+j*.018,Z=-.224;
            quad([X,Y,Z],[X+W*k,Y,Z+.033],[X+W*k,Y+.006,Z+.033],[X,Y+.006,Z],0x47372e)
          }
          facet([x+.145*k,y+.235,-.17],.022,.044,.007,BR)
        }
        facet([x,y+.235,-.246],.019,.032,.012,GL);
        if(id!=='cabinet')steam(x,y+h,0,.17+.52*f,c)
      }
      if(id==='slughorn'){
        for(let n=0;n<5;n++){
          const v=(s*1.42+n*.418)%1;
          ball(x+.063*sin(n*5),y+h-.17+.19*f*sin(v*PI),-.067*cos(n*5),.018,.025,.018,GL,4,.78)
        }
      }
      b.glow(x,y+.47*h,0,r*2,c,.38)
    }break
  }
  case 'chess':{
    const c=0x222435,light=0xe2cea7;
    for(const j of signs)for(const k of signs)box(j*.584,.42,k*.584,.115,.84,.115,WOOD,0,'oak');
    box(0,.873,0,1.55,.11,1.55,WOOD,0,'oak');
    box(0,.954,0,1.56,.065,1.56,AU,0,'gold');
    for(let i=0;i<8;i++)for(let j=0;j<8;j++){
      const x=(i-4)*.18,z=(j-4)*.18;
      quad([x,1,z+.18],[x+.18,1,z+.18],[x+.18,1,z],[x,1,z],(i+j)%2?light:c,'marble',.15)
    }
    for(const [i,j] of [[-3,-3],[-1,-3],[2,-2],[1,-3],[-2,2],[0,2],[3,1],[1,2]]){
      const x=i*.18+.09,z=j*.18+.09,col=j<0?c:light;
      cyl(x,1,z,.066,.035,.103,col,6,'marble',.1);
      ball(x,1.133,z,.049,.048,.049,col,5,.12)
    }
    const l=ease((a-.105)*2.34)*ease((.984-a)*3.06),x=-.27+.18*ease(l*3-2),z=-.27+.36*ease(l*1.5),y=1+.24*sin(l*PI);
    cyl(x,y,z,.101,.084,.048,c,10,'marble',.27);
    cyl(x,y+.047,z,.091,.075,.023,AU,10,'gold',.29);
    cyl(x,y+.07,z,.075,.06,.139,c,9,'marble',.27);
    ball(x,y+.238,z,.063,.113,.069,c,7,.31);
    ball(x,y+.307,z-.047,.059,.067,.114,c,7,.28);
    for(const k of signs){
      ball(x+k*.035,y+.373,z+.004,.019,.05,.018,c,5,.29);
      ball(x+k*.054,y+.33,z-.062,.013,.013,.013,GL,4,.8)
    }
    b.glow(x,y+.18,z,.26,BLUE,.16+.32*f);break
  }
  case 'harp':{
    const L=[-.452,1.084,0],R=[.459,1.084,0],A=[-.361,2.245,0];
    cyl(0,1,0,.526,.478,.091,WOOD,12,'oak');
    rod(L,A,.054,BR,8);rod(R,A,.054,AU,8,.12);rod(L,R,.076,BR,7);
    for(let j=0;j<13;j++){
      const v=(j+.5)/13,x=-.35+v*.754,h=2.233-1.084*v;
      const q=.034*f*sin(s*(25+j)+j);
      chain([[x,1.11,0],[x+q,.55+.5*h,.037*f],[x,h,0]],.005,IV,3,.41);
      b.glow(x+q,.55+.5*h,.04,.073,GL,f*(.63+.32*sin(s*11+j)))
    }
    for(let j=0;j<5;j++)cyl(-.45+.022*j,1.19+j*.239,0,.073,.072,.035,GL,8,'gold');
    ball(...A,.094,.094,.094,GL,7,.32);
    arc(v=>[-.36+.125*cos(v),2.307+.132*sin(v),0],.018,AU,12,.31);
    glitter(0,1.26,0,.32);break
  }
  }
}
