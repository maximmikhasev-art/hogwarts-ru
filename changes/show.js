const scenes=[
 ['entrance','Вестибюль','Вестибюль','Обратите внимание на каменные рёбра свода, резные колонны и знамёна над лестницей. У окон на полу видны полосы дневного света.'],
 ['grounds2','Замок','Главный вход','Над воротами появилась витражная роза. Арки углублены в каменную кладку, а за первым рядом крыш видны башни разной высоты.','grounds'],
 ['hall','Большой зал','Большой зал','Вдоль столов расставлены бокалы и тарелки с золотым ободком. Над преподавательским столом висят четыре знамени со складками и вышивкой.'],
 ['professor','Персонажи','Класс зельеварения','Вблизи видны отдельные пряди волос, веки, воротники и складки мантий. По мере удаления детали упрощаются.','potions'],
 ['potions','Подземелья','Подземелья','Под сводами класса Снегга сушатся травы. На столах стоят котлы, а у дальней стены появились вытяжка и шкаф с ингредиентами.'],
 ['goblet','Кубок','Кубок огня','Посмотрите на обод, резной корпус, точёную ножку и отдельные языки пламени. В вестибюле можно понаблюдать за выбором Кубка.','goblet'],
 ['books','Фолиант','Старинный фолиант','У раскрытой книги появились изгибы страниц, обложка, закладка и рисунки на полях. Подойдите к ней в библиотеке и перелистните страницы.','library'],
 ['library2','Библиотека','Библиотека','У стеллажей стоят приставные лестницы. На столах лежат раскрытые книги и перья, а на корешках проступает тиснение.','library'],
 ['village2','Хогсмид','Хогсмид','У лавок появились деревянные каркасы, витрины и навесы. Прилавки освещают уличные фонари.','village']
];
const get=s=>document.querySelector(s);
const figure=get('figure'),bar=get('input'),before=get('#before'),after=get('#after'),nav=get('nav');
let generation=0;
function setSplit(p){
 bar.value=p;figure.style.setProperty('--p',p+'%');
 get('.old').hidden=p<19;get('.new').hidden=p>81
}
async function render(){
 const name=location.hash.slice(1),entry=scenes.find(([id])=>id===name)||scenes[0];
 const [id,tab,title,desc,room=id]=entry;
 const token=++generation;
 figure.setAttribute('aria-busy','true');
 get('#busy').textContent='Готовим виды замка…';
 for(let item of nav.children)item.setAttribute('aria-pressed',item.dataset.id===id?'true':'false');
 get('#title').textContent=title;get('#explain').textContent=desc;
 get('#enter').href='./#3d-'+room;
 document.title=title+' · Детали Хогвартса';
 const pair=await Promise.all([0,1].map(async k=>{
   const image=new Image();image.src='changes/'+id+'-'+k+'.jpg';
   try{await image.decode();return image}catch{return null}
 }));
 if(token!==generation)return;
 if(pair.includes(null)){get('#busy').textContent='Не удалось открыть вид. Обновите страницу.';return}
 before.src=pair[0].src;after.src=pair[1].src;
 before.alt=title+' · прежняя модель';after.alt=title+' · новая модель';
 setSplit(id==='professor'?35:44);figure.setAttribute('aria-busy','false')
}
for(const [id,label] of scenes){
 const b=document.createElement('button');b.textContent=label;b.dataset.id=id;b.onclick=()=>{location.hash=id};nav.append(b)
}
bar.oninput=()=>setSplit(Number(bar.value));
for(const b of document.querySelectorAll('[data-val]'))b.onclick=()=>setSplit(Number(b.dataset.val));
window.addEventListener('hashchange',render);render()
