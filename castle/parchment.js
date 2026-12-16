// Map coordinates share the walk model's metre grid. Increasing z is up on the sheet.
import {labelFloor,offsite} from './plan.js?v=e99055d1f7e2';
import {mazeWalls} from './labyrinth.js?v=e99055d1f7e2';
const mazeInk='<g data-maze="hedges" fill="#385334" stroke="none">'+mazeWalls.map(([x,z,w,d])=>
  '<rect x="'+(x-w/2).toFixed(3)+'" y="'+(-z-d/2).toFixed(3)+'" width="'+w.toFixed(3)+'" height="'+d.toFixed(3)+'"/>'
 ).join('')+'</g>'+
 '<path fill="#c17f28" stroke="#4b341c" stroke-width=".21" d="M-1.43-1.42h2.86Q1.32.08.27.6V1.38H1v.48h-2v-.48h.73V.6Q-1.32.08-1.43-1.42Z"/>'+
 '<path d="M-1.25-1.06H-2Q-2 .24-.7.02M1.25-1.06H2Q2 .24.7.02" stroke="#674522" stroke-width=".28" fill="none"/>';
export const veiled=new Set(['inner','portrait','requirement','hidden','cabinet','borgin']);
export const beyond=new Set(['cave','village','honeydukes','broomsticks','hogshead','joke','tea','post','shack','borgin','road','lane','lane2','lane3']);
export const bookVisible=m=>m&&!veiled.has(m.id)&&!beyond.has(m.id);
const remoteSheets={shack:11,borgin:12};
const sheetNames={10:'Окрестности',11:offsite.shack,12:offsite.borgin};
export const storey=m=>remoteSheets[m.id]??(m.type==='out'||m.type==='house'||m.type==='burrow'?10:m.f);
export const level=n=>sheetNames[n]||labelFloor(n);
export const layers=[10,-1,0,1,2,3,4,5,6,7,8,9];
export const fullLayers=[...layers,...Object.values(remoteSheets)];
export const floorHas=(m,f)=>storey(m)===f||m.type==='ramp'&&m.f+1===f;
const nick={woodedge:'Опушка',entrance:'Вестибюль',antechamber:'Малый|зал',filch:'Кабинет|Филча',firenze:'Кабинет|№ 11',mcgonagall:'Кабинет|МакГонагалл',champions:'Комната|чемпионов',hall:'Большой зал',dorm:'Спальня|Гарри',fatlady:'Полная|Дама',seventh:'Гобелен|Варнавы',hidden:'Тайник',cabinet:'Шкаф',portrait:'Портрет|Арианы',girls:'Спальня|девочек',gryffindor:'Гостиная|Гриффиндора',requirement:'Выручай-|комната',kitchen:'Кухня',hufflepuff:'Гостиная|Пуффендуя',slytherin:'Гостиная|Слизерина',ravenclaw:'Гостиная|Когтеврана',pear:'Натюрморт',ghosts:'Зал|юбилея',slydoor:'Тайная|стена',potions:'Зельеварение',slughorn:'Слизнорт',snape:'Снегг',owlery:'Совятник',eagle:'Бронзовый|орёл',pipe:'Тоннель',chamber:'Тайная|комната',snares:'Силки',keys:'Летающие|ключи',riddle:'Загадка|Снегга',prefects:'Ванная|старост',mirror:'Зеркало',umbridge:'Кабинет|Амбридж',transfiguration:'Трансфигу-|рация',third:'Одноглазая|ведьма',passage:'Ход|ведьмы',erised:'Зеркало|Еиналеж',restricted:'Особая|секция',charms:'Заклинания',gargoyle:'Гаргулья',armour:'Доспехи',office:'Дамблдор',passageway:'Гобелен',trophy:'Зал почёта',infirmary:'Больничное|крыло',history:'История|магии',defence:'Защита от|Тёмных сил',lockhart:'Локонс',lupin:'Люпин',bathroom:'Туалет|Миртл',trapdoor:'Запретный|коридор',grounds:'Главный вход',tomb:'Белая|гробница',hut:'Хагрид',greenhouse:'Теплица № 3',maze:'Лабиринт',pitch:'Стадион',forest:'Запретный|лес',anglia:'«Форд»',centaurs:'Кентавры',unicorn:'Единороги',courtyard:'Школьный двор',dock:'Пристань',lake:'Озеро',clearing:'Поляна|Грохха',lair:'Логово|Арагога',paddock:'Загон',station:'Станция',gates:'Ворота',merpeople:'Подводная|площадь',tunnel:'Ход',honeydukes:'Сладости',broomsticks:'Три метлы',joke:'Зонко',tea:'Кафе',hogshead:'Кабанья|голова',shack:'Хижина',borgin:'Лавка',post:'Почта',lane:'',lane2:'',lane3:'',woods:'',hill:'',deep:'',road:'',cave:'Грот'};
export function safe(s){return String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')}
const loop=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const rect=(x,y,w,h,more='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" ${more}/>`;
const line=(x,y,X,Y,more='')=>`<path d="M${x} ${y}L${X} ${Y}" ${more}/>`;
const button=(cmd,name,inner)=>`<g data-m="${cmd}" class="mm-hit" role="button" aria-label="${safe(name)}"><title>${safe(name)}</title>${inner}</g>`;
function landscape(m,x,y,w,h){
 const k=m.id,S=w/32;
 const tree=(u,v,r)=>`<path transform="translate(${u} ${v}) scale(${r})" d="M0 0v-8m0 1-2 3h1l-2 2h6L1-4h1L0-7m-1.5 4h3M-1-5h2" stroke-width=".38" fill="#ecdaaa"/>`;
 let feature='';
 if(['anglia','centaurs','unicorn'].includes(k)){
   // Ink marks in the margins keep the centre clear for names and routes.
   const glyph={
     anglia:'M-8 1L-7-1L-5-1L-3-4H2L5-1H7L8 1V2H6M3 2H-3M-6 2H-8Z M-5-1H5M0-4V-1 M-5 1a1.5 1.5 0 1 0 .01 0 M5 1a1.5 1.5 0 1 0 .01 0',
     centaurs:'M-5 2L-2-3L0-1L4-3L6 1M-3 2Q-2-3 0-1Q2-3 3 2M-7-3H-6M6-3H7M-1 3H1',
     unicorn:'M-4 3Q-5-1-2-2L-1-4L0-2L6-5L2-1L4 1L3 2L0 1L-1 3M-2-2L-6 0M-3-1L-6 2M1-.5h.3'
   }[k];
   feature=loop(10,i=>tree(i<5?-13:13,(i%5)*5-8,.72+(i%3)/12));
   if(w>=48)feature+=`<path transform="translate(0 -9)" d="${glyph}" stroke-width=".69" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
 }else if(['woodedge','forest','lair','clearing','deep','woods','hill','willow','paddock'].includes(k)){
   feature=loop(19,i=>tree((i*37%27)-13,(i*19%26)-10,.59+(i%5)/8));
   if(k==='willow')feature=`<path d="M-2 9Q1 3 -2-2M2 9Q0-3 6-3M0 1L-7-4M-10 1Q-10-12 0-11T11 1M-7-3Q-9 2-8 5M8-3Q12 1 8 5M3-5Q7-10 10-6M-6-8L-2-6M1-1Q-2-7 4-9M-2 9L-5 11M2 9L6 10" stroke-width=".8" fill="none"/>`;
 }else if(['lake','dock','tomb','merpeople'].includes(k)){
   feature=rect(-16,-16,32,32,'fill="#87a69b80" stroke="none"')+loop(19,i=>`<path transform="translate(${(i*67%23)-15},${(i*41%30)-15})" d="M0 0q2 -1.5 4 0t4 0" fill="none"/>`);
 }else if(k==='pitch'){
   feature=`<ellipse rx="15" ry="10" fill="#a5b07d80"/><ellipse rx="13" ry="8" fill="none"/><circle r="3.3" fill="none"/><path d="M0-8V8M-9-6V6M9-6V6"/>`;
 }else if(k==='maze'){
   feature=mazeInk;
 }else if(k==='greenhouse'||k==='green1'||k==='station'){
   feature=loop(2,i=>rect(-12,i?4:-11,24,7,'fill="url(#mm-hatch)"')+line(-12,i?7.5:-7.5,12,i?7.5:-7.5));
 }else if(k==='grounds'){
   feature='<path d="M-14-15H14M-4-15V16M4-15V16M-11-5H11M-11 6H11M-14-13H14" fill="none"/>';
 }
 return `<g transform="translate(${x} ${y}) scale(${S})" stroke="#5b5434" stroke-width=".4" opacity=".82">${feature}</g>`
}
export function projection(plan,f,full,W,H,camera){
 const cells=plan.all.filter(m=>floorHas(m,f)&&(full||bookVisible(m)));
 const left=Math.min(...cells.map(m=>m.left)),right=Math.max(...cells.map(m=>m.right)),top=Math.max(...cells.map(m=>m.hi)),bottom=Math.min(...cells.map(m=>m.lo));
 // Leave room for the margin and scale without clipping the outer forest on short screens.
 const base=Math.max(.01,Math.min((W-Math.min(38,W*.17))/(right-left),(H-Math.min(77,H*.28))/(top-bottom),15));
 const s=base*camera.k;
 const X=x=>W*.5+(x-(left+right)*.5)*s+camera.dx,Y=z=>H*.5+((top+bottom)*.5-z)*s+camera.dy-4;
 return {cells,X,Y,W,H,s,base,f,full,left,right,top,bottom}
}
export function drawFloor(plan,proj,selected,R){
 const {cells,X,Y,s,W,H,f}=proj;
 const mapSet=new Set(cells);
 let walls='',labels='',steps='',features='',sky='',markers='';
 const paper='#f4e2b6',ink='#59321d';
 for(const m of cells){
   const x=X(m.x),y=Y(m.z),w=s*m.w,h=s*m.d,l=x-w/2,t=y-h/2;
   const active=plan.zone(selected)===m, stair=m.type==='ramp',outside=m.type==='out',corr=m.type==='gallery'||m.type==='passage';
   let name=nick[m.id]??m.name,cmd='room:'+m.id;
   const border=outside?'#72512e45':ink;
   const fill=active?'#d5b068':outside?'#dfc68535':corr||stair?'#dfc392':paper;
   if(m.type==='burrow'){
     const u=X(m.x),v=Y(m.hi);
     markers+=button('room:tunnel',m.name,`<path d="M${u} ${v}v${h}" stroke="${active?'#922d20':'#6d4c31'}" stroke-dasharray="3 2" stroke-width="2.4"/><circle cx="${u}" cy="${v}" r="4.2" fill="#513621" stroke="#f3ddab"/>`);
     continue
   }
   if(stair)cmd='floor:'+(m.f===f?m.f+1:m.f);
   if(corr||!R[m.id]&&!stair)cmd='';
   let base=rect(l,t,w,h,`class="mm-outline" fill="${fill}" stroke="${border}" stroke-width="${outside?.8:1.7}" ${outside?'stroke-dasharray="2 5"':''}`);
   if(outside)base+=landscape(m,x,y,w,h);
   else if(stair){
     base+=`<g stroke="${ink}" stroke-width=".9">${loop(13,i=>line(l+1,t+(i+1)*h/14,l+w-1,t+(i+1)*h/14))}</g>`;
     const target=m.f===f?m.f+1:m.f;
     // Place the destination tag at the upper/lower end of this flight,
     // even on detached tower landings and within underground shafts.
     const far=m.doors.find(d=>d.other(m).f===target);
     const sy=Y(far.z)+(far.z>m.z?1:-1)*Math.min(12,h*.33)+4;
     if(s>2.3)steps+=button(cmd,level(target),`<g><circle cx="${x}" cy="${sy-4}" r="10.5" fill="#4d3221"/><text x="${x}" y="${sy}" text-anchor="middle" font-size="12" font-weight="600" fill="#fff1cb">${target===0?'П':target===9?'Б':target===-1?'Г':target}</text></g>`)
   }else{
     base+=rect(l+2.7,t+2.7,Math.max(0,w-5.4),Math.max(0,h-5.4),'stroke="#806344" stroke-width=".85" fill="none"');
     for(const [a,b,u,v] of m.blocks){
       if(u*v<.25)continue;
       base+=rect(X(a-u),Y(b+v),2*u*s,2*v*s,'stroke="#805632" stroke-width=".66" fill="url(#mm-hatch)" opacity=".59"')
     }
     if(!corr)for(let i of [l+2,l+w-4.7])for(let j of [t+2,t+h-4.7])base+=rect(i,j,3,3,'fill="#6d4931"');
     if(m.ageLine)base+='<circle cx="'+x+'" cy="'+y+'" r="'+s*m.ageLine+'" fill="none" stroke="#a15f0e" stroke-width="1.58"/>';
     if(m.type==='gallery'){
       for(let k=m.left+4;k<m.right;k+=8)for(let v of [t,t+h-4])base+=rect(X(k)-1.6,v,3.2,4,'fill="#7f5332"');
       if(w>380)for(const ix of [.25,.75])base+=`<text x="${l+w*ix}" y="${y+4}" text-anchor="middle" font-family="var(--serif)" fill="#69452c" font-size="${Math.min(14,h*.46)}" letter-spacing=".75">${m.id.startsWith('court')?'КРЫЛО':'ГАЛЕРЕЯ'}</text>`
     }
   }
   walls+=cmd?button(cmd,stair?'На этаж · '+level(m.f===f?m.f+1:m.f):m.name,base):base;
   if(!name||corr||stair)continue;
   let lines=name.split('|'),long=Math.max(...lines.map(i=>i.length)),size=Math.min(21,Math.max(11.5,(w-3)/Math.max(4,long*.56)));
   if(outside)size=Math.min(17,size);
   if(w<23)continue;
   if(w<60&&m.type==='house'&&m.id!=='hut'&&m.id!=='tunnel'){labels+=`<text x="${x}" y="${y+5}" text-anchor="middle" fill="${ink}" font-weight="600" font-size="14">${name[0]}</text>`;continue}
   const busy=m.type!=='out'&&m.type!=='gallery'&&s>=3.8;
   // The last route marker sits on the trail in the middle of a clearing.
   const dy=m.id==='maze'&&h>74?-h*.5-size*.48:lines.length===1?(active&&outside&&h>=46?Math.min(h*.27,26):busy?-Math.min(h*.265,21):0):0;
   const text=lines.map((a,i)=>`<text x="${x}" y="${y+dy+(i-(lines.length-1)*.5)*size+size*.29}" font-size="${size}" ${a.length*size*.58>w-6?`textLength="${w-6}" lengthAdjust="spacingAndGlyphs"`:''}>${safe(a)}</text>`).join('');
   labels+=`<g fill="${active?'#681e12':'#3c271b'}" stroke="${active?'#e2bf80':'#f5e4ba'}" class="mm-letters">${text}</g>`;
 }
 for(const d of plan.doors){
   if(proj.full&&d.portal&&(mapSet.has(d.a)||mapSet.has(d.b))){
     const next=mapSet.has(d.b)?d.a:d.b,via=d.b.id==='shack'?'↕':'✧';
     steps+=button('floor:'+storey(next),next.name,`<g transform="translate(${X(d.x)} ${Y(d.z)})"><circle r="9" fill="#4d3221" stroke="#edcc87"/><text y="4" text-anchor="middle" font-size="13" fill="#fff2c5">${via}</text></g>`);
     continue
   }
   if(d.subsurface||!mapSet.has(d.a)||!mapSet.has(d.b)||d.w>20)continue;
   const x=X(d.x),y=Y(d.z),r=d.w*s*.5;
   features+=`<g transform="translate(${x} ${y}) rotate(${d.axis==='z'?0:90})">${rect(-r,-4,r*2,8,'fill="#ecd5a4"')}<path d="M-${r}-4v8M${r}-4v8" stroke="${ink}" stroke-width="1.6"/><path d="M-${r},0v${r}q${r} 0 ${r} -${r}" fill="none" stroke="#875e3f" stroke-width="1"/></g>`
 }
 // A ruler that remains correct when the reader zooms or changes sheets.
 let ruler=[.5,1,2,5,10,20,25,50,100].filter(k=>k*s<=Math.min(112,W*.23)).at(-1)||.5;
 const mark=ruler*s;
 if(H>=180)sky=`<g pointer-events="none" transform="translate(17 ${H-18})" fill="#52311c"><path d="M0 -5v7M${mark} -5v7M0 0h${mark}" stroke="#52311c"/>${loop(4,i=>rect(i*mark/4,-3,mark/4,3,i%2?'fill="none"':'') )}<text x="${mark+8}" y="2" font-size="13">${String(ruler).replace('.',',')} м</text></g>`;
 return `<svg viewBox="0 0 ${W} ${H}" class="mm-geography" aria-label="План · ${level(f)}"><defs><pattern id="mm-hatch" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M-1,1l2-2M0,4l4-4M3,5l2-2" fill="none" stroke="#775028" stroke-width=".8"/></pattern></defs>${walls}${markers}<g pointer-events="none">${features}</g>${steps}<g class="mm-titlelayer" pointer-events="none">${labels}</g><g class="mm-trail" pointer-events="none"></g><g class="mm-dots"></g>${sky}</svg>`
}


export function drawRoute(plan,proj,path){
 if(!path)return '';
 const {X,Y,cells}=proj,shown=new Set(cells.map(c=>c.id));
 let d='',coords=[],prev=false;
 for(let i=0;i<path.points.length-1;i++){
   const a=path.points[i],b=path.points[i+1];
   if(!shown.has(a.id)){prev=false;continue}
   if(!prev){d+='M'+X(a.x)+','+Y(a.z);coords.push([X(a.x),Y(a.z)])}
   d+='L'+X(b.x)+','+Y(b.z);prev=true
 }
 if(!d)return '';
 const last=path.points.at(-1);
 return `<path d="${d}" fill="none" stroke="#fbe2a7" stroke-width="5.8"/><path d="${d}" fill="none" stroke="#963826" stroke-width="3.2" stroke-dasharray="3.2 6.4" stroke-linecap="round"/>${shown.has(last.id)?`<circle cx="${X(last.x)}" cy="${Y(last.z)}" r="6" stroke="#ffefbd" stroke-width="2" fill="#942c18"/>`:''}`
}
export function inkDots(proj,people,p,chosen){
 const {X,Y,W,H,cells,top,bottom,f}=proj,show=new Set(cells);
 let dots='',tags='',marks=[],clusters=new Map();
 const point=a=>[X(a.x),Y(a.z)];
 const here=show.has(p.m);
 const [u,v]=point(p);
 for(const q of people){
   if(!show.has(q.m))continue;
   const [x,y]=point(q),active=q.id===chosen;
   if(x<-5||x>W+5||y<-5||y>H+5)continue;
   const k=q.m.id;
   if(!clusters.has(k))clusters.set(k,[]);
   if(active)clusters.get(k).unshift(q);else clusters.get(k).push(q);
   dots+=button('actor:'+q.id,q.name,`<circle cx="${x}" cy="${y}" r="8" fill="transparent"/><circle cx="${x}" cy="${y}" r="${active?6:3.9}" fill="${active?'#146152':'#28180f'}" stroke="#f9e9bd" stroke-width="1.1"/>`);
 }
 if(here){
   dots+=`<g transform="translate(${u} ${v})" pointer-events="none"><circle r="11" stroke="#aa2d1c" stroke-width="1.5" fill="#f4ce9d"/><path d="M0-11L7 7L0 4L-7 7Z" fill="#9b2417" transform="rotate(${p.yaw*180/Math.PI})"/></g>`;
   marks.push([u-16,v-16,32,32])
 }
 const sorted=[...clusters.values()].sort((a,b)=>(b[0].id===chosen)-(a[0].id===chosen));
 for(let items of sorted){
   const a=items[0],active=a.id===chosen;
   let [x,y]=point(a),name=a.name+(items.length>1?'  +'+(items.length-1):'');
   const w=Math.min(W-30,Math.max(66,name.length*7.8+20)),h=23;
   let cx=Math.max(9+w/2,Math.min(W-9-w/2,x)),cy;
   const sign=y<H*.5?-1:1;
   const options=f===10?[y-31,y+31,y-60,y+60]:[sign<0?Y(top)-23:Y(bottom)+26,y+sign*57,y-sign*64,y+sign*95,y-sign*119];
   for(let offset of [0,-w-8,w+8]){
     for(const y0 of options){
       let x0=cx+offset;
       if(y0<16||y0>H-15||x0<w/2+4||x0>W-w/2-4||y0>H-40&&x0<160)continue;
       if(!marks.some(([mx,my,mw,mh])=>x0+w/2+3>mx&&x0-w/2-3<mx+mw&&y0+h/2+2>my&&y0-h/2-2<my+mh)){
         cy=y0;cx=x0;break
       }
     }
     if(cy)break
   }
   if(!cy)continue;
   marks.push([cx-w/2,cy-h/2,w,h]);
   const col=active?'#18574a':'#362213';
   tags+=button('actor:'+a.id,name,line(x,y,cx,cy,`stroke="${col}" stroke-dasharray="1.6 2.4" stroke-width="1.25"`)+
     `<g transform="translate(${cx} ${cy})"><path d="M-${w/2+4} -11H${w/2+4}l-5 11 5 11H-${w/2+4}l5-11Z" fill="${active?col:'#f5e7bf'}" stroke="${col}" stroke-width="1"/><text fill="${active?'#fff1cd':col}" font-size="14.4" font-family="var(--serif)" font-weight="700" y="4.4" text-anchor="middle">${safe(name)}</text></g>`)
 }
 return dots+tags
}

