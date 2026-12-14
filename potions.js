(() => {
  'use strict';
  // Each state reconstructs a particular moment in the novels. No success/failure state.
  const p = (name, refs, effect, color, stages) => ({name, refs, effect, color, stages});
  const s = (note, moves = [], color, fx = '') => ({note, moves, color, fx});
  const shelf = [
    p('Оборотное зелье', '2.10 2.12 7.4', 'На время меняет внешность человека. По рецепту из «Сильнодействующих зелий» Гермиона готовит основу почти месяц.', '#8f7153', [
      s('Рецепт требует растёртого рога двурога и тёртой шкуры бумсланга. В рождественское утро Гермиона заканчивает работу над основой.', [['Добавить златоглазок', 1]]),
      s('В густой тёмной массе лениво лопаются пузыри. Отлейте немного в отдельный стакан и выберите, чей волос в него опустить.', [['Гойл',2],['Крэбб',3],['Гарри',4],['Образец Гермионы',5]], '#67544c','drop'),
      s('В стакане поднимается пена болотного цвета. Именно этот образец достался Гарри на втором курсе.', [], '#8aba42','foam'),
      s('Сквозь пузырьки проступает тёмно-коричневый цвет. Рон берёт эту порцию, чтобы стать похожим на Крэбба.', [], '#a1623c','foam'),
      s('Это уже другой эпизод. Перед отъездом с Тисовой улицы волосы Гарри превращают мутную основу в сияющее золото.', [], '#ffcc48','foam'),
      s('Слышится шипение. Пена становится ярко-жёлтой. Гермиона думает, что волос принадлежит Милисенте Булстроуд, но на мантии оказалась кошачья шерсть.', [], '#f3ef32','foam')
    ]),
    p('Напиток живой смерти', '1.8 6.9', 'На первом уроке Снегг рассказывает о силе этого снотворного. Пять лет спустя Гарри находит в учебнике Принца пометки о дремоносном бобе.', '#76327f', [
      s('Сравните способы работы с бобом. В учебнике советуют мелко нарезать его. На полях Принц предлагает другой способ.', [['Размять боб плашмя',1],['Посмотреть котёл Гермионы',2]]),
      s('Из сморщенного боба вытекло неожиданно много сока. В котле Гарри появился светло-сиреневый оттенок.', [['Семь оборотов против часовой',3]], '#c090ff','drop'),
      s('У Гермионы остаётся густо-лиловый цвет. Она продолжает строго следовать учебнику. Гарри тем временем решает довериться пометкам.', [['Вернуться к бобу',0]], '#733791'),
      s('Теперь в учебнике и на полях разные указания. Принц советует один раз переменить направление.', [['Один оборот по часовой',4]], '#c090ff','reverse'),
      s('Смесь становится бледно-розовой. Гарри повторяет приём, пока Слизнорт не просит всех отойти от котлов.', [['Повторить приём Принца',5]], '#ffafdc','stir'),
      s('У Гарри самое светлое зелье в классе. Профессор вручает ему маленький флакон «Феликс Фелицис».', [], '#ffdeed','reverse')
    ]),
    p('Умиротворяющий бальзам', '5.12', 'Пятикурсники учатся варить бальзам, снимающий тревогу. Снегг предлагает оценить результат по тому, что поднимается над котлом.', '#698ec4', [
      s('На доске проступают слова Снегга. Рассмотрите часть третьего пункта, затем сравните три ученических котла.', [['Добавить толчёный лунный камень',1]]),
      s('Порошок лунного камня коснулся поверхности. В третьем пункте указано и направление, и число оборотов.', [['Три оборота против часовой',2]], '#93b8e2','drop'),
      s('После помешивания по инструкции нужно убавить огонь.', [['Убавить огонь',3]], '#9fb3cf','reverse'),
      s('Загляните в класс за десять минут до конца урока. У каждого котла своя примета.', [['Гермиона',4],['Гарри',5],['Рон',6]], '#9fb3cf','low'),
      s('Мерцающий серебристый туман. Именно такого пара и ждал Снегг. Он проходит мимо Гермионы без единого замечания.', [], '#dcecff','silver'),
      s('Над котлом густой тёмно-серый дым. Гарри пропустил последнюю строчку третьего пункта.', [], '#737984','smoke'),
      s('Рон с тревогой смотрит на зелёные искры. Причину Снегг в этом эпизоде не объясняет.', [], '#7df4a6','sparks')
    ]),
    p('Уменьшающее зелье', '3.1 3.7', 'Летом Снегг задаёт классу работу об Уменьшающих зельях. Осенью на уроке Невиллу приходится спасать своё варево с помощью Гермионы.', '#ed8d32', [
      s('Снегг поднимает черпак из котла Невилла. Видно, что раствор оранжевый. В рецепте указан совсем другой цвет.', [['Опустить черпак',1]]),
      s('Гермиона подсказывает Невиллу, что делать. Самих слов подсказки в книге нет.', [['Помешать вместе с Невиллом',2]], '#ed8d32','stir'),
      s('К концу урока цвет меняется на ярко-зелёный. Под действием зелья жаба Невилла на мгновение становится головастиком.', [], '#84d841','reverse')
    ]),
    p('Эйфорийный эликсир', '6.22', 'Этот эликсир поднимает настроение. Для свободного задания Слизнорта Гарри выбирает вариант с поправками Принца.', '#e69542', [
      s('Гарри листает испещрённый поправками учебник. Как изменится аромат, если последовать совету на полях?', [['Добавить побег перечной мяты',1]]),
      s('Проходит полтора часа. В котле играет солнечный свет. Слизнорт наклоняется к пару и узнаёт новый запах.', [['Послушать объяснение Слизнорта',2]], '#ffdb70','drop'),
      s('По мнению профессора, мята смягчит побочные эффекты. Иначе может захотеться громко запеть или дёргать прохожих за нос.', [], '#ffe182','sparks')
    ]),
    p('Амортенция', '6.9', 'Сильнейшее приворотное зелье вызывает навязчивое увлечение. Слизнорт предупреждает, что настоящую любовь так создать невозможно.', '#f0bad6', [
      s('Поверхность отливает перламутром. Приглядитесь к тому, как поднимается пар.', [['Рассмотреть завитки пара',1]]),
      s('Над котлом вьются спирали пара. А вот запах каждый ощущает по-своему. Сравните впечатления.', [['Гермиона',2],['Гарри',3]], '#f1cee6','spiral'),
      s('Гермиона различает свежескошенную траву и новый пергамент. Называть третий запах при всём классе она не решается.', [], '#f1cee6','spiral'),
      s('Гарри вспоминает пирог с патокой, дерево рукоятки метлы и цветочный запах, знакомый ему по «Норе».', [], '#f1cee6','spiral')
    ]),
    p('Феликс Фелицис', '6.9 6.14 6.22', 'Жидкая удача. Слизнорт предупреждает, что ею запрещено пользоваться на экзаменах, выборах и спортивных состязаниях.', '#f4bc37', [
      s('Эрни Макмиллан замечает на учительском столе маленький чёрный котёл. Наклонитесь поближе к его краю.', [['Рассмотреть поверхность',1]]),
      s('Кажется, будто расплавленное золото вот-вот выплеснется за край. Крупные капли взлетают и тут же падают обратно.', [['Вспомнить матч Рона',2],['Вспомнить вечер у Хагрида',3]], '#ffd550','gold'),
      s('Перед матчем Рон поверил, что Гарри подмешал ему каплю удачи. Но флакон остался запечатанным. Рон справился сам.', [], '#ffd550','gold'),
      s('На этот раз Гарри действительно доверился зелью. Вместо прямого пути к Слизнорту он направился к Хагриду и по дороге встретил профессора.', [], '#ffd550','gold')
    ]),
    p('Укрепляющий раствор','5.17','Смеси созревают за выходные. Гермиона напоминает Гарри о крови саламандры. В разгар инспекции Амбридж он отвлекается, и бирюзовое зелье делается оранжевым.', '#47c8d1', [
      s('Снегг предлагает продолжить работу прошлого урока. Гарри поглощён разговором взрослых. Он берёт склянку, название которой рассказчик здесь не приводит.', [['Проследить за каплями',1]]),
      s('Несколько капель, зловещее шипение и резкая перемена цвета. Вскоре смесь начинает свёртываться. Таким мы видим котёл Гарри, а как выглядит удачный образец, в этой сцене не сказано.', [], '#f78937','drop')
    ]),
    p('Волчье противоядие','3.8 3.18 6.7','Снегг готовит его для Люпина. В полнолуние тот по-прежнему становится волком, но сохраняет человеческий разум. Слизнорт упоминает изобретателя в разговоре с Белби.','#90a9cf'),
    p('Сыворотка правды','4.27 4.35 5.37 6.9','Бесцветная жидкость без запаха. Под её действием сын Крауча рассказывает о подмене Грюма. Когда сыворотка требуется Амбридж, Снегг даёт ей подделку.','#daeefa'),
    p('Костерост','2.10 7.24','После неумелой помощи Локонса кости в руке Гарри исчезают. В больничном крыле мадам Помфри достаёт эту бутыль, чтобы кости выросли заново.','#becbd7'),
    p('Зелье из мандрагоры','2.9 2.17 2.18','Чтобы вернуть к жизни оцепеневших обитателей замка, приходится дождаться, пока мандрагоры в теплицах профессора Стебль созреют.','#84ae62'),
    p('Бодроперцовое зелье','2.8','Мадам Помфри спасает им простудившихся учеников. Побочное действие особенно заметно у Джинни. Из-под её рыжих волос несколько часов струится дым.','#f78854'),
    p('Экстракт бадьяна','7.14 7.27','Гермиона просит Гарри найти бутылочку в бисерной сумочке, когда Рон получает травму при перемещении. Над раной поднимается зеленоватый дымок.','#81bd82'),
    p('Эликсир жизни','1.15 1.17 6.23','Эликсир, который даёт Философский Камень, продлевает жизнь, пока волшебник продолжает его получать. Николас Фламель решает расстаться с Камнем.','#f5c078'),
    p('Приворотные зелья близнецов Уизли','6.15 6.18','Фред и Джордж придумывают, как замаскировать посылки для школы. Рон случайно съедает конфеты Ромильды Вейн. Какое именно приворотное зелье в них было, в книге не уточняется.','#ec91aa'),
    p('Зелье для исцеления от фурункулов','1.8','Первое парное задание гриффиндорцев в подземелье. Котёл Симуса плавится. Снегг подозревает, что Невилл слишком рано добавил иглы дикобраза.','#95bf7c'),
    p('Зелье, отнимающее память','1.16','На экзамене первого курса Гарри приходится вспоминать, как готовят это зелье. Рецепта в сцене экзамена нет.','#a5bdda'),
    p('Раздувающий раствор','2.11','После хлопушки Гарри содержимое котла Гойла попадает на учеников. У Малфоя нос вырастает до размеров дыни.','#c589ac'),
    p('Настой против опухлости','2.11','После происшествия с Раздувающим раствором Снегг ставит учеников в очередь к столу. Вскоре щёки, руки и носы приобретают прежние размеры.','#81bed9'),
    p('Дыбоволосое зелье','2.13','Именно о его составе Рон собирается спросить Гермиону. Его интересует, сколько нужно крысиных хвостов. Вопрос остаётся без ответа.','#c698ef'),
    p('Крысиная микстура','3.4','В «Волшебном зверинце» Рон получает для Коросты маленький красный пузырёк. Позже Гарри находит его под столом в «Дырявом котле».','#da7162'),
    p('Старящее зелье','4.12 4.16','Фред и Джордж надеются перехитрить возрастную черту у Кубка огня. Магическая защита отбрасывает близнецов и награждает их белыми бородами.','#c4c8db'),
    p('Простоблеск','4.24','Снадобье для укладки волос, которым Гермиона воспользовалась перед Святочным балом. Для повседневной причёски, по её словам, с ним слишком много хлопот.','#ffe3b0'),
    p('Зелье прибавления ума','4.27','На уроке четвёртого курса Гарри достаёт ингредиенты, а друзья обсуждают публикацию Риты Скитер. Об успешности этого зелья в сцене не сообщается.','#8cacdc'),
    p('Сонное зелье','4.36','После третьего задания Турнира мадам Помфри приносит Гарри пурпурное зелье. Оно погружает в сон без сновидений.','#ae73bd'),
    p('Настойка растопырника','5.15 5.25','Гермиона приносит миску настойки Гарри после наказания у Амбридж. Впоследствии он советует это же средство Ли Джордану.','#9bceae'),
    p('Крововосполняющее зелье','5.22','Артур Уизли рассказывает в больнице святого Мунго о лечении после нападения змеи. Зелье восполняет потери, пока целители ищут противоядие.','#b45463'),
    p('Животворящий эликсир','5.29','На уроке перед беседой о будущей профессии Гарри доволен своей работой. Однако склянка с его образцом разбивается на глазах у Снегга.','#9aceb8'),
    p('Эликсир Баруффио для интеллектуального роста','5.31','Эдди Кармайкл предлагает перед СОВ купить целую пинту. За обещаниями улучшить оценки стоит лишь рассказ самого продавца.','#ccae5c'),
    p('Летейский эликсир доктора Летто','5.38','Мадам Помфри использует его, чтобы следы от щупалец мозгов на руках Рона после событий в Отделе тайн стали менее заметными.','#9f94cc'),
    p('Икотная микстура','6.22','На занятии, где ученики сами выбирают задание, Малфой готовит эту микстуру. Слизнорт оценивает её сдержанно. Действие микстуры не показано.','#a8d2ce'),
    p('Зелёное зелье в пещере','6.26 7.10','Безымянная преграда на пути к медальону. Из рассказа Кикимера становится понятно, что Волан-де-Морт прежде испытывал защиту чаши на нём.','#65ba71')
  ];
  const norm = a => a.toLocaleLowerCase('ru').replace(/ё/g,'е').replace(/[«».,]/g,' ').replace(/\s+/g,' ').trim();
  shelf.forEach(v => {
    v.search = norm([v.name,v.refs,v.effect,...(v.stages || []).flatMap(t => [t.note,...t.moves.map(m => m[0])])].join(' '));
  });
  const refs = r => r.split(' ').map(ref => {
    const [book,ch] = ref.split('.');
    return '<span>Книга '+book+', гл. '+ch+'</span>';
  }).join(' · ');
  const bottle = '<svg viewBox="0 0 24 30" width="22" height="28" aria-hidden="true"><path d="M9 3h6v8a9 9 0 1 1-6 0Z" stroke="#c1d6ed" stroke-width="1.1" fill="#adc3d118"/><path fill="currentColor" d="M5 17q2-1 7 0t7 0a7.3 7.3 0 1 1-14 0Z"/><path d="M8 7h8M9 2h6" stroke="#cda45c" stroke-width="2.5"/><path stroke="#fff" d="M7 17q-1 2 0 4" stroke-width="1.7" stroke-linecap="round"/><circle fill="#fff" opacity=".84" cx="15" cy="22" r="1.2"/></svg>';
  const many = (n, fn) => Array.from({length:n},(_,i) => fn(i)).join('');
  let uid = 0;
  function cauldron() {
    const id = 'bwl' + (++uid);
    const metal = '<linearGradient id="xxmetal"><stop stop-color="#452c1d"/><stop offset=".12" stop-color="#885132"/><stop offset=".21" stop-color="#332b33"/><stop offset=".4" stop-color="#10131d"/><stop offset=".67" stop-color="#111b29"/><stop offset=".86" stop-color="#3d506a"/><stop offset=".94" stop-color="#18263b"/><stop offset="1" stop-color="#8f714d"/></linearGradient>';
    return (`<svg xmlns="http://www.w3.org/2000/svg" class="po-stage" viewBox="0 0 400 171" width="400" height="171" aria-hidden="true">
    <defs>${metal}
      <linearGradient id="xxbrass" x2="0" y2="1"><stop stop-color="#ffc478"/><stop offset=".35" stop-color="#9b6239"/><stop offset=".6" stop-color="#563622"/><stop offset="1" stop-color="#d79c53"/></linearGradient>
      <radialGradient id="xxglow"><stop stop-color="currentColor" stop-opacity=".54"/><stop offset=".5" stop-color="currentColor" stop-opacity=".22"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></radialGradient>
      <radialGradient id="xxflame"><stop stop-color="#fff6b0"/><stop offset=".35" stop-color="#ffbc42" stop-opacity=".86"/><stop offset="1" stop-color="#ed6621" stop-opacity="0"/></radialGradient>
      <radialGradient id="xxbrew"><stop stop-color="white" stop-opacity=".65"/><stop offset=".55" stop-color="white" stop-opacity=".05"/><stop offset=".95" stop-color="#0e1326" stop-opacity=".4"/></radialGradient>
      <g id="xxcandle">
        <ellipse cx="0" cy="-10" rx="28" ry="34" fill="url(#xxflame)" fill-opacity=".66"/>
        <path d="M-5 1v28h10V1Z" fill="#b37844"/><path d="M-4 2v27h5V2Z" fill="#efcc88"/>
        <ellipse rx="5.5" ry="2.4" fill="#ffedb7"/>
        <path class="po-glint" fill="#fff1a0" d="M0 0q-7-4 1-19Q6 -6 0 0"/>
        <path d="M-8 28h16l-5 4H-4Z" fill="url(#xxbrass)"/>
      </g>
    </defs>
    <g fill="none" stroke="#aa8960" stroke-width=".85" opacity=".37">
      <path d="M15 105h37L85 77H315l33 28h37 M97 113V90a103 94 0 0 1 206 0v23"/>
      <circle cx="200" cy="100" r="96"/><circle cx="200" cy="100" r="90" stroke-dasharray="1 5"/>
      <path d="M86 62H20m294 0h66M33 58l-4 4 4 4 4-4Zm334 0-4 4 4 4 4-4Z"/>
    </g>
    <g fill="#efcb87">${many(22,i=>`<circle cx="${22+(i*83)%367}" cy="${14+(i*51)%86}" r="${i%3===0?1:.6}"/>`)}</g>
    <path d="M4 137h392m-375 8h358" stroke="#a4734b" opacity=".3"/>
    <use href="#xxcandle" x="59" y="103"/><use href="#xxcandle" x="75" y="114"/><use href="#xxcandle" x="333" y="108"/>
    <ellipse cx="200" cy="145" rx="113" ry="18" fill="#06080f" opacity=".74"/>
    <ellipse cx="200" cy="64" rx="134" ry="78" fill="url(#xxglow)"/>
    <g class="po-vessel">
    <g class="po-fire">
      <ellipse cx="200" cy="142" rx="69" ry="25" fill="url(#xxflame)"/>
      ${many(6,i=>`<path class="po-glint" style="animation-delay:-${i*.3}s" fill="#ffb735" d="M${153+i*16} 146q-7-6 3-25q-2 12 10 17l-2 7Z"/>`)}
    </g>
    <path fill="url(#xxmetal)" stroke="#a67b4c" d="m151 126-7 25h8l12-18m85-7 7 25h-8l-12-18"/>
    <g fill="none" stroke="url(#xxbrass)" stroke-width="4">
      <path d="M136 80C107 60 97 97 130 107 M264 80C293 60 303 97 270 107"/>
    </g>
    <path d="M135 72C108 115 135 141 200 141S292 115 265 72Z" fill="url(#xxmetal)" stroke="url(#xxbrass)" stroke-width="1.8"/>
    <path d="M130 88Q200 110 270 88M129 92Q200 112 271 92M135 121Q200 146 265 121" stroke="#a57542" fill="none"/>
    <ellipse cx="200" cy="71" rx="74" ry="19" stroke="url(#xxbrass)" stroke-width="5" fill="#101422"/>
    <g class="po-fluid"><ellipse cx="200" cy="74" rx="68" ry="13.7" fill="currentColor"/>
      <ellipse cx="200" cy="74" rx="68" ry="13.7" fill="url(#xxbrew)"/>
      <path d="M146 73q12-8 57-8M231 83q20-1 27-7" stroke="#fff" stroke-opacity=".67" fill="none"/>
    </g>
    <g fill="none" stroke="url(#xxbrass)" stroke-width="1.4">
      <circle cx="200" cy="111" r="14"/><path d="M200 101l3 7 7 3-7 3-3 7-3-7-7-3 7-3ZM182 111Q165 110 152 100M218 111Q235 110 248 100"/>
    </g>
    </g>
    <g class="po-glass">
      <path d="M128 66 L151 148 Q200 164 249 148 L272 66 Z" fill="#b6cfe4" fill-opacity=".14" stroke="#e0f1ff" stroke-opacity=".66" stroke-width="1.4"/>
      <path d="M133 77 L154 145 Q200 158 246 145 L267 77Z" fill="currentColor" opacity=".62"/>
      <ellipse cx="200" cy="77" rx="67" ry="12" fill="currentColor"/>
      <ellipse cx="200" cy="77" rx="67" ry="12" fill="url(#xxbrew)"/>
      <ellipse cx="200" cy="66" rx="72" ry="12" fill="none" stroke="#e3efff" stroke-width="1.3" opacity=".7"/>
      <path d="M140 78L157 136 M261 77L245 135 M159 147q36 8 77 1" stroke="#fff" stroke-opacity=".47" fill="none" stroke-width="2.3" stroke-linecap="round"/>
      <path d="M142 77l18 62h8l-14-58Z" fill="#fff" opacity=".24"/>
    </g>
    <g class="po-steam" fill="none" stroke="currentColor" opacity=".58" stroke-linecap="round">
      ${many(3,i=>`<path class="po-wisp" style="animation-delay:-${i*1.16}s" stroke-width="2.6" d="M${168+i*32} 67c22-13-21-23-2-33s8-16 0-22"/>`)}
    </g>
    <g class="po-bubbles" fill="currentColor" stroke="white" stroke-opacity=".48" stroke-width=".72">
      ${many(16,i=>`<circle cx="${149+(i*37)%107}" cy="${68+(i*2)%13}" r="${1.3+(i*3)%7/2}" style="animation-delay:-${i*.39}s;--lift:${-14-(i*17)%44}px"/>`)}
    </g>
    <g class="po-spoon"><path d="M196 70l22-50" stroke="#b3743d" stroke-width="7" stroke-linecap="round"/><path d="M195 68l22-50" stroke="#efcf95" stroke-width="2"/><path d="M212 27l7 3" stroke="#ebba63" stroke-width="3"/></g>
    <path class="po-drop" fill="currentColor" stroke="#fff7bd" d="M200 7Q186 29 200 29T200 7"/>
    </svg>`).replaceAll('xx',id);
  }
  window.startPotions = function (hostEl, onRecord = () => {}, onExit = () => {}) {
    const root = document.createElement('section');
    root.className = 'potions';
    root.setAttribute('aria-label','Кабинет зельеварения');
    root.innerHTML = `
      <div class="po-tools">
        <button type="button" data-po="exit">К занятиям</button>
        <button type="button" data-po="shelf" aria-expanded="false">Шкаф зелий · ${shelf.length}</button>
      </div>
      <div class="po-body">
        <div class="po-shelf">
          <input type="search" enterkeyhint="search" autocapitalize="off" spellcheck="false" autocomplete="off" placeholder="Найти зелье…" aria-label="Найти зелье, компонент или имя">
          <div class="po-filters"><button type="button" data-po="all" aria-pressed="true">Все · ${shelf.length}</button><button type="button" data-po="lab" aria-pressed="false">У котла · ${shelf.filter(t => t.stages).length}</button></div>
          <div class="po-index" aria-label="Перечень зелий"></div>
        </div>
        <div class="po-study">
          <h3 tabindex="-1"></h3>
          <p class="po-fact"></p>
          <div class="po-experiment">
            <div class="po-picture">${cauldron()}</div>
            <p class="po-observation" aria-live="polite" aria-atomic="true"></p>
            <div class="po-choices"></div>
            <div class="po-navigation"></div>
          </div>
          <div class="po-basement"><div class="po-refs"></div>
            <p class="po-credits">Показаны отдельные эпизоды из книг. Время сжато. Если в тексте нет указаний на оттенки и детали, они выбраны художником.</p>
          </div>
        </div>
      </div>`;
    hostEl.replaceChildren(root);
    const pick = sel => root.querySelector(sel);
    const input = pick('input'), index = pick('.po-index'), study=pick('.po-study'), stage=pick('.po-picture');
    let chosen=0, lab=false, trail=[0];
    const tools = key => pick('[data-po="'+key+'"]');
    const shelfTitle=tools('shelf').textContent;
    function toggleShelf(open) {
      root.classList.toggle('po-open', open);
      tools('shelf').setAttribute('aria-expanded', String(open));
      tools('shelf').textContent=open?'К котлу':shelfTitle;
      if(!open)input.blur();
    }
    function list() {
      const query = norm(input.value).split(' ').filter(Boolean);
      const top = index.scrollTop;
      index.innerHTML = shelf.map((el,id) => {
        if ((lab && !el.stages) || !query.every(q => el.search.includes(q))) return '';
        return `<button type="button" data-po="read" data-id="${id}" aria-pressed="${chosen===id}" style="--po-color:${el.color}">${bottle}<span>${el.name}</span></button>`;
      }).join('') || '<p>Совпадений нет. Попробуйте часть названия или выберите «Все».</p>';
      index.scrollTop=top;
      tools('all').setAttribute('aria-pressed',String(!lab));
      tools('lab').setAttribute('aria-pressed',String(lab));
    }
    function scene() {
      const item=shelf[chosen], steps=item.stages;
      const current=steps[trail.at(-1)];
      stage.style.setProperty('--po-liquid', current.color || item.color);
      stage.dataset.fx = current.fx;
      stage.classList.toggle('po-decanted',current.fx==='foam');
      stage.classList.remove('po-shift');
      void stage.offsetWidth;
      stage.classList.add('po-shift');
      pick('.po-observation').textContent = current.note;
      pick('.po-choices').innerHTML = current.moves.map(([text,next]) =>
        `<button type="button" data-po="try" data-next="${next}">${text}</button>`).join('');
      pick('.po-navigation').innerHTML = (trail.length>2 ? '<button type="button" data-po="back">Предыдущий момент</button>':'') +
        (trail.length>1 ? '<button type="button" data-po="again">Сначала</button>':'') +
        (!current.moves.length ? '<button type="button" data-po="nextlab">Другое зелье</button>':'');
    }
    function reader() {
      const item=shelf[chosen];
      trail = [0];
      study.classList.toggle('po-reading', !item.stages);
      pick('h3').textContent=item.name;
      pick('.po-fact').textContent=item.effect;
      pick('.po-refs').innerHTML=refs(item.refs);
      if (item.stages) scene();
      else {
        pick('.po-observation').textContent = 'Здесь можно изучить действие зелья. Для опыта выберите другой образец на полке «У котла».';
        pick('.po-navigation').innerHTML='';
        pick('.po-choices').innerHTML='<button type="button" data-po="nextlab">Открыть опыт у котла</button>';
        const pic=pick('.po-picture');
        pic.dataset.fx='quiet';
        pic.classList.remove('po-decanted');
        pic.style.setProperty('--po-liquid',item.color);
      }
    }
    function showEntry(id) {
      chosen=id;
      toggleShelf(false);
      reader();
      list();
      pick('h3').focus({preventScroll:true});
      pick('h3').scrollIntoView({block:'nearest'});
    }
    function focusMove() {
      const btn=pick('.po-choices button') || pick('.po-navigation button');
      if(btn)btn.focus({preventScroll:true});
      // On small screens the preceding button may have been below the
      // picture. Keep the change in the cauldron and the new text together.
      const experiment=pick('.po-experiment');
      if(experiment.offsetHeight>0)experiment.scrollIntoView({block:'nearest',inline:'nearest'});
    }
    function click(e) {
      const b=e.target.closest('button[data-po]');
      if(!b || !root.contains(b)) return;
      switch(b.dataset.po) {
        case 'exit': onExit();break;
        case 'shelf':
          toggleShelf(!root.classList.contains('po-open'));
          // A tap on the shelf should display the bottles, not a keyboard.
          if(root.classList.contains('po-open')){
            if(e.detail===0)input.focus({preventScroll:true});
            const selected=index.querySelector('[aria-pressed="true"]');
            if(selected)index.scrollTop=Math.max(0,selected.offsetTop-6);
          }
          break;
        case 'read': {
          const id=Number(b.dataset.id);
          if(id!==chosen)showEntry(id);
          else {
            toggleShelf(false);
            pick('h3').focus({preventScroll:true});
            pick('h3').scrollIntoView({block:'nearest'});
          }
          break;
        }
        case 'lab':
        case 'all': lab = b.dataset.po==='lab'; index.scrollTop=0; list();break;
        case 'back': if(trail.length>1)trail.pop(); scene();focusMove();break;
        case 'again': trail=[0];scene();focusMove();break;
        case 'try': {
          const n=Number(b.dataset.next);
          if(n===0) trail=[0];else trail.push(n);
          scene();
          focusMove();
          if(!shelf[chosen].stages[n].moves.length) onRecord(shelf[chosen].name);
          break;
        }
        case 'nextlab': {
          const next=shelf.findIndex((t,i)=>i>chosen && t.stages);
          lab=true;input.value='';
          showEntry(next<0?0:next);
          const selected=index.querySelector('[aria-pressed="true"]');
          if(selected) index.scrollTop=selected.offsetTop;
          break;
        }
      }
    }
    root.addEventListener('click',click);
    const search=()=>{index.scrollTop=0;list()};
    input.addEventListener('input',search);
    input.onkeydown=e=>{
      if(e.key!=='Enter'||e.isComposing)return;
      e.preventDefault();
      input.blur();
      const matches=index.querySelectorAll('[data-po="read"]');
      if(matches.length===1)matches[0].click();
    };
    reader();list();toggleShelf(true);
    return ()=>{root.removeEventListener('click',click);input.removeEventListener('input',search);root.remove()};
  };
})();
