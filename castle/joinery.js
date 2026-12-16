// Local joinery and masonry. The threshold remains at z=0, facing out.
import {PI,TAU,rng} from './mesh.js?v=e99055d1f7e2';
import {lancet,pendant,tapestry,tavernLamp} from './craft.js?v=e99055d1f7e2';
const {sin,cos,abs}=Math,sides=[-1,1],cream=0xe3c79a,brass=0xd5a55a,iron=0x302828;
const face=(b,x,y,z,w,h,c,tx='',e=0,u=1,v=1)=>b.quad([x-w/2,y+h/2,z],[x+w/2,y+h/2,z],[x+w/2,y-h/2,z],[x-w/2,y-h/2,z],c,tx,e,u,v);
const shades=[0x40251a,0x865938,0x8d5534,0x876345,0x774831];
const seat=(b,x,y,z,w,h,d,c)=>b.box(x,y,z,w,h,d,c,0,'oak');

// Open double doors, folded against the return wall clear of pedestrian paths.
// I.6–7. The exterior gate is oak. The double door to the Hall is on the right.
export function oakLeaves(b,x,w,h,strong=false){
 const leaf=w/2,oak=strong?0x90603e:0x734229,metal=strong?0x423735:0x2a2322;
 for(const side of sides){
  const at=t=>x+side*(leaf+.27+t),W=leaf-.06;
  const y=t=>h-t;
  seat(b,at(leaf/2),h/2,-.43,W,h,.126,oak);
  for(let j=0;j<8;j++){
   const t=.03+W*(j+.5)/8,u=at(t);
   seat(b,u,h*.5,-.499,W/8-.012,h-.08,.037,j%3===0?0x9f6542:oak);
  }
  for(let d of [.12,leaf-.12])seat(b,at(d),h/2,-.548,.113,h,.081,0x583521);
  for(let Y of [.189,h*.28,h*.72,y(.189)]){
   const c=at(leaf*.464),bar=leaf*.925;
   b.box(c,Y,-.589,bar,.118,.052,metal);
   for(let j=0;j<6;j++)b.ball(at(leaf*(.06+.156*j)),Y,-.627,.034,.034,.018,brass,4);
   b.cyl(at(.06),Y-.139,-.601,.062,.061,.278,iron,6);
   for(let n of sides){
    const U=t=>[at(leaf*(.43+.20*sin(t))),Y+n*leaf*.123*(1-cos(t)),-.592];
    for(let i=0;i<6;i++)b.beam(...U(i*.68),...U((i+1)*.68),.028,metal,4);
   }
  }
  const u=at(leaf-.335),v=1.46;
  face(b,u,v,-.562,.221,.512,iron);
  b.ball(u,v+.15,-.617,.107,.106,.126,brass,6);
  const pt=a=>[u+.141*sin(a),v+.157*cos(a),-.706];
  for(let i=0;i<12;i++)b.beam(...pt(i*PI/6),...pt((i+1)*PI/6),.023,brass,4)
 }
}

const pale=new Set(['tea','honeydukes','post','joke']);
function cottageLight(b,m,x,w){
 const y=2.32,H=m.id==='hut'?2.03:2.21,shack=m.id==='shack';
 const c=shack?0x3b2b25:m.id==='hogshead'?0x4b372c:0x71482b;
 face(b,x,y,-.151,w+.36,H+.32,iron,'oak');
 face(b,x,y,-.163,w,H,shack?0x5a4d42:0xffe6c8,shack?'oak':m.id==='hut'?'vault':'litPane',shack?0:1);
 for(let j=0;j<4;j++){
  const d=j===0||j===3?.137:.053;
  seat(b,x+(j/3-.5)*w,y,-.192,d,H+.29,.109,c);
  seat(b,x,y+(j/3-.5)*H,-.204,w+.29,d,.114,c);
 }
 seat(b,x,y-H/2-.118,-.214,w+.42,.14,.307,0x5b3b25);
 if(shack){
  for(let j=-1;j<=1;j++){
    const p=(s,h)=>[x+s*(w*.56),y+j*.59+h+s*(j*.27-.053),-.296];
    b.quad(p(-1,.152),p(1,.152),p(1,-.152),p(-1,-.152),j?0x826047:0x69472e,'oak');
    for(const s of sides)b.ball(...p(s,.032),.044,.044,.04,iron,4)
  }
 }else b.zone.windows.push({x,z:-.16,base:y-H/2,w,frame:[b.ox,b.oy,b.oz,b.a]})
}
export function cottageSlab(b,m,L,R,Y,H,front,flank){
 const x=(L+R)/2,w=R-L,h=H-Y,log=m.id==='hut',shack=m.id==='shack',wood=log||shack||m.id==='hogshead';
 const color=wood?0x543626:pale.has(m.id)?0xf5dabe:0x976e4a;
 face(b,x,Y+h/2,-.019,w,h,color,wood?'oak':'cloth',0,w/2.7,h/2.8);
 if(log){
   const n=Math.round(h/.38);
   for(let i=0;i<n;i++){
    const mid=Y+h*(i+.5)/n,v=h/(n*2);
    const p=(u,a)=>[u,mid+v*sin(a),-.022-.117*cos(a)];
    for(let j=-2;j<2;j++){
      const a=j*PI/4,d=a+PI/4;
      b.face(p(L,d),p(R,d),p(R,a),p(L,a),shades[1+i%4],'oak',0,w/3,.18,.82+.19*sin(a)+.15*cos(a))
    }
   }
 }else{
  for(let i=1;i<Math.round(w/2.8);i++)seat(b,L+w*i/Math.round(w/2.8),Y+h/2,-.071,.129,h,.129,0x452a20);
  for(let y of [Y+.11,H-.21,Y+h*.69])seat(b,x,y,-.068,w,.198,.127,0x432d23);
 }
 if(Y)return;
 for(const q of [L+.09,R-.09])seat(b,q,H/2,-.079,.183,H,.161,0x422d21);
 if(flank)for(const s of sides)cottageLight(b,m,s*3.5,log?1.92:2.14);
 if(!front&&!flank&&w>4)cottageLight(b,m,Math.sign(x)*4.455,log?1.92:2.21);
 if(front&&w>10){
   for(const s of sides){
    b.beam(s*6.92,3.64,-.21,s*3.62,6.33,-.21,.145,0x4c2b17,5);
    if(!shack)tavernLamp(b,s*2.51,2.42,-.39)
   }
 }
}
export function lintel(b,x,w,h){
 seat(b,x,h+.121,-.118,w+.66,.268,.22,0x3b241c);
 for(const s of sides){
  const u=x+s*(w/2+.09);
  seat(b,u,h/2,-.12,.237,h,.211,0x593320);
  b.beam(u,h-.67,-.14,u-s*.643,h+.096,-.14,.128,0x3c2718);
  for(const y of [.156,1.61,h-.22])b.box(u,y,-.219,.275,.094,.049,iron)
 }
}
export function rafters(b,m){
 for(let j=-3;j<=3;j++){
  const z=j*2.22;
  seat(b,0,6.171,z,14,.317,.234,0x503320);
  if(j%2===0)for(const s of sides){
   seat(b,s*6.858,3.194,z,.223,6.389,.242,0x40241d);
   b.beam(s*6.84,4.197,z,s*4.92,6.19,z,.136,0x684730,5)
  }
 }
 for(const s of sides)seat(b,s*3.36,6.389,0,.184,.211,14,0x40241d)
}


// V.28, V.38. Faceted counters sit in wall niches. The small interactive
// demonstration glass in the vestibule is still independently operable.
export function counters(b,x){
 const stones=[0xe12439,0xf6be58,0x3181e6,0x2cc489],r=rng(9235);
 for(let i=0;i<4;i++){
   const X=x+(i-1.5)*1.308,Y=2.32,C=stones[i];
   face(b,X,Y,-.072,1.26,3.41,0x261928,'oak');
   for(const s of sides){
    b.box(X+s*.63,Y,-.117,.092,3.46,.196,0x9b734a);
    b.box(X,Y+s*1.71,-.207,1.317,.164,.413,0xbc966e,0,'marble');
    for(const d of sides){
     const u=X+d*.489;
     b.cyl(u,Y-.014+(s<0?-1.39:0),-.338,.025,.03,1.418,brass,5);
     b.ball(u,Y+s*1.32,-.336,.049,.057,.049,cream,4)
    }
    for(let j=0;j<3;j++){
      const rad=[.49,.543,.502][j];
      b.cyl(X,Y+s*(1.451+j*.066)-.033,-.258,rad,rad,.065,j===1?iron:brass,9)
    }
    // Specular strips define the transparent bulbs without a second
    // rendering pass. The base is a shallow polished half-cylinder.
    const radii=[.054,.087,.169,.298,.371,.395,.364,.301],A=j=>Y+s*(j*.2+.025);
    for(let j=0;j<7;j++){
      const point=(k,u)=>[X+radii[k]*sin(u),A(k),-.263-.23*cos(u)*radii[k]];
      for(let g=0;g<10;g++){
        const a=g*PI/10-PI/2;
        b.face(point(j,a),point(j,a+PI/10),point(j+1,a+PI/10),point(j+1,a),g===2?0xb9e8f4:0x3d637a,'',2,1,1,g===2?.52:.18);
      }
      for(const d of sides)b.beam(...point(j,d*PI/2),...point(j+1,d*PI/2),.015,0x89a6ae,4,1)
    }
    const gems=s>0?17+i*3:29-i*3;
    for(let j=0;j<gems;j++){
      const row=Math.floor(j/7),u=(j%7-3)*(.103-row*.004);
      const y=Y+s*(1.336-row*.11)+r()*.031;
      const z=-.249-r()*.027,fx=X+u+.023*r();
      for(const d of sides)b.face([fx-.049,y,z],[fx+.049,y,z],[fx,y+d*.08,z],null,C,'',1,1,1,d>0?1.19:.77);
      if(j%4===0)b.glow(fx+.013,y+.021,z-.04,.067,0xfff6dd,.74)
    }
   }
   b.box(X,Y,-.292,.177,.087,.192,brass);
   b.glow(X,Y-1.17,-.38,.51,C,.27)
 }
}
function drapery(b,x,sealed){
 const color=sealed?0x832d3e:0x234d96,z=-.521;
 b.box(x,5.89,z,3.34,.061,.076,brass);
 for(const s of sides){
   b.ball(x+s*1.64,5.89,z,.086,.086,.071,brass,5);
   function p(i,y,trim=0){
     const f=i/18,w=sealed?1.58:y>3?.866:y>2?.43:.68;
     return [x+s*(1.519-w*f),y,z-.093*sin(f*7*PI)-trim]
   }
   for(let j=0;j<18;j++){
     let A=5.865;
     for(let B of [2.355,.582]){
       b.face(p(j,A),p(j+1,A),p(j+1,B),p(j,B),color,'cloth',0,.071,1,.89+.32*sin(j*PI*7/18));
       if(B<1)b.quad(p(j,B+.084,.011),p(j+1,B+.084,.011),p(j+1,B,.011),p(j,B,.011),brass);
       A=B
     }
     if(j===17)b.beam(...p(j+1,5.88,.019),...p(j+1,2.355,.019),.017,brass,4)
   }
   if(!sealed)b.box(x+s*1.3,2.33,-.654,.482,.089,.039,brass)
 }
}
// IV.15. No coloured or leaded glazing in the Owlery.
function owlOpening(b,x){
 face(b,x,3.486,-.048,2.915,3.721,0xfff7fd,'vault',1);
 for(const s of sides){
  const k=x+s*1.47;
  b.box(k,3.414,-.172,.236,3.56,.32,0xa79a8f,0,'stone');
  const p=(j,r)=>[x+s*r*cos(j*PI/16),3.964+r*sin(j*PI/16),-.128];
  for(let j=0;j<8;j++){
   b.quad(p(j,1.38),p(j+1,1.38),p(j+1,1.711),p(j,1.711),j%2?0xd4b999:0xb09d8f);
   b.quad(p(j,1.23),p(j+1,1.23),[p(j+1,1.23)[0],5.45,-.089],[p(j,1.23)[0],5.45,-.089],0x877a6e,'stone')
  }
 }
 b.box(x,1.615,-.193,3.52,.224,.444,0xd2ba9c,0,'stone');
 b.zone.windows.push({x,z:-.117,base:1.68,w:2.61,frame:[b.ox,b.oy,b.oz,b.a]})
}
// The upper rail stops just beneath the lowest window sill. Each field is
// bevelled from the rails down to a recessed oak panel. All the work fits
// inside the projection of the existing dado and leaves the stairs clear.
const panelled=new Set(['gryffindor','hufflepuff','ravenclaw','dorm','girls','office','staff','antechamber']);
function oakPanelling(b,x,w){
 const n=Math.max(1,Math.round(w/.825)),pitch=w/n;
 face(b,x,1.021,-.084,w,.79,0x482c22,'oak',0,w/2.1,.36);
 for(let j=0;j<n;j++){
   const X=x-w/2+pitch*(j+.5);
   const border=(s,v,inset,z)=>[X+s*(pitch/2-inset),1.019+v*(.363-inset),z];
   for(const s of sides){
     b.quad(border(s,1,.037,-.167),border(s,-1,.037,-.167),
       border(s,-1,.091,-.121),border(s,1,.091,-.121),s>0?0x56301e:0x8a5637,'oak',0,.32,.031);
     b.quad(border(-1,s,.037,-.167),border(1,s,.037,-.167),
       border(1,s,.091,-.121),border(-1,s,.091,-.121),s>0?0x331c18:0xae764a,'oak',0,.36,.029);
   }
   face(b,X,1.019,-.121,pitch-.182,.544,j%3===1?0x633723:0x673e28,'oak',0,.32,.24);
 }
 seat(b,x,1.392,-.106,w,.103,.212,0x502b1d);
 face(b,x,1.412,-.217,w,.014,0xb8874f);
}
// Chamfered stone corbels below high mullioned windows.
function corbels(b,x,y,w){
 for(const s of sides){
   const X=x+s*w*.392;
   const section=(i,d)=>[X+d*[.146,.11,.082][i],y-[.292,.395,.711][i],-([.274,.227,.112][i])];
   for(let j=0;j<2;j++){
     b.quad(section(j,-1),section(j,1),section(j+1,1),section(j+1,-1),j?0x8b7564:0xc39e7e,'stone',0,.093,.098);
     for(const d of sides){
       const a=section(j,d),c=section(j+1,d);
       b.quad(a,[a[0],a[1],-.016],[c[0],c[1],-.016],c,0x61524b,'stone',0,.087,.104);
     }
   }
 }
}
const darkRooms=new Set(['filch','requirement','cabinet','borgin','shack','inner','slydoor','seventh','ghosts','portrait','trapdoor','passage']);
export function wallPanel(b,m,x,w,height,front,flank){
 const id=m.id;
 if(panelled.has(id))oakPanelling(b,x,w);
 if(id==='hidden'){
   // High windows above the heaps of discarded furniture.
   lancet(b,x,-.045,3.47,1.91,2.41);
   return
 }
 if(darkRooms.has(id)){
   if(id==='seventh'||id==='slydoor')return;
   const wood=id==='filch'||id==='requirement'||id==='cabinet'||id==='shack'||id==='borgin';
   if(wood){
    const n=Math.max(1,Math.round(w/1.56)),W=w/n;
    for(let j=0;j<n;j++){
     const X=x-w/2+(j+.5)*W;
     seat(b,X,3.301,-.081,W-.017,5.39,.122,j%2?0x6f4229:0x573420);
     seat(b,X-W/2,3.301,-.149,.092,5.39,.124,0x3a241b);
    }
    for(let h of [1.63,4.88])seat(b,x,h,-.148,w,.112,.123,0x42271b)
   }
   if(id==='requirement'&&front)for(const i of [0,1,2,3])tapestry(b,x+(i-1.5)*2.981,3.618,-.302,2.093,3.343,i);
   if(id!=='filch'&&flank)tavernLamp(b,x,3.69,-.377);
   return
 }
 if(front){
   if(id==='passageway'){
     // I.7. Fold the lower edge away from the masonry at one corner.
     const L=28,pt=(j,foot)=>{
       const t=j/L,pull=t**7;
       return [5.891*(t-.5)-pull*foot*.394,5.087-foot*(4.937-pull*1.026),-.291-.108*sin(9*PI*t)-foot*pull*.516]
     };
     b.box(0,5.194,-.27,6.366,.138,.141,brass);
     face(b,0,1.48,-.034,4.973,2.923,0x241f27,'oak');
     for(let j=0;j<L;j++){
       const start=b.raw.length;
       b.face(pt(j,0),pt(j+1,0),pt(j+1,1),pt(j,1),0xffd5ad,'art:grounds',0,1/L,1,.85+.24*sin(9*PI*j/L));
       for(let u=start+3;u<b.raw.length;u+=10)b.raw[u]+=j/L;
       b.beam(...pt(j,1),...pt(j+1,1),.037,brass,4)
     }
     for(const d of sides)tavernLamp(b,d*3.613,2.57,-.39);
     return
   }
   if(['pear','prefects','kitchen','chamber','mirror','fatlady','eagle','third','gargoyle','bathroom'].includes(id))return;
   if(m.f<1){
     for(const s of sides)tavernLamp(b,x+s*3.2,2.84,-.462);
     return
   }
   if(['gryffindor','dorm','girls','hufflepuff','staff'].includes(id)){
     if(id==='gryffindor'){
       // The two stair doors in the common room, I.7.
       for(const s of sides){
         const X=x+s*1.057;
         for(let i=-4;i<=4;i++){
          let H=2.41+.71*Math.sqrt(1-(i/4.5)**2);
          seat(b,X+i*.191,H/2,-.17,.184,H,.126,0x6e3925)
         }
         for(let y of [.41,2.328])b.box(X,y,-.236,1.756,.079,.043,iron);
         b.ball(X-s*.591,1.236,-.308,.082,.084,.082,brass,6)
       }
     }else tapestry(b,x,3.24,-.188,2.18,3.817,id==='hufflepuff'?1:0);
     return
   }
   if(id==='office'||id==='owlery'||id==='divination'||id==='ravenclaw'){
     if(id==='owlery')owlOpening(b,x);
     else{
       if(id!=='divination')lancet(b,x,-.04,1.76,2.5,4.115);
       if(id!=='office')drapery(b,x,id==='divination')
     }
   }else{
     for(let s of sides){
      lancet(b,x+1.256*s,-.039,3.52,1.55,2.29);
      corbels(b,x+1.256*s,3.52,1.55);
      tavernLamp(b,x+s*3.172,2.844,-.39)
     }
   }
 }else if(id==='owlery')owlOpening(b,x);
 else if(id==='divination')drapery(b,x,true);
 else if(m.f>0){
  lancet(b,x,-.039,1.76,2.34,4.13);
  if(id==='ravenclaw')drapery(b,x,false)
 }else{
  if(!['chamber','pipe','snares'].includes(id)){
   for(let s of sides)b.box(x+s*.462,3.86,-.116,.115,1.574,.186,0x76675b,0,'stone');
   face(b,x,3.86,-.04,.84,1.372,0x182438,'stone');
   for(let j=-1;j<=1;j++)b.box(x+j*.236,3.86,-.155,.047,1.39,.08,iron);
   b.box(x,3.112,-.144,1.28,.184,.224,0xa89581,0,'stone');
   tavernLamp(b,x,2.331,-.367)
  }
 }
}


// VI.27. Replace three glazed walls and a star-painted ceiling with
// crenellations open to the night sky. The stair exit stays under cover.
export function battlements(b,m,t){
 const cold=t.season==='winter',cap=cold?0xe8edf5:0xb6a590;
 for(let s of [-1,0,1]){
   const a=m.yaw+s*PI/2;
   b.frame(m.x+7*sin(a),m.y,m.z+7*cos(a),a);
   b.box(0,.389,-.125,14,.778,.348,0x998f8d,0,'stone');
   b.box(0,.832,-.124,14.03,.127,.433,cap,0,'stone');
   for(let j=-4;j<=4;j++){
    const x=1.616*j;
    b.box(x,1.274,-.125,.942,.801,.355,0xa99f94,0,'stone');
    b.box(x,1.673,-.124,1.003,.113,.446,cap);
    b.box(x,1.516,-.314,.946,.071,.05,0x796a61)
   }
   for(let i=0;i<16;i++){
    // Distant slopes extend below the horizon when looking down the wall.
    const P=(k,h)=>[5*(k-8),h,32];
    b.quad(P(i,-.51+sin(i*1.19)*.39),P(i+1,-.51+sin((i+1)*1.19)*.39),P(i+1,-32),P(i,-32),cold?0x8e9bb0:0x3d5c5c)
   }
 }
 b.frame(m.x,m.y,m.z,m.yaw);
 for(let i=0;i<32;i++){
    const a=i*PI/16,d=(i+1)*PI/16,p=(j,r)=>[r*sin(j),.031,r*cos(j)];
    b.quad(p(a,2.14),p(a,2.173),p(d,2.173),p(d,2.14),brass);
    b.face(p(a,2.14),p((a+d)/2,i%4?1.98:1.432),p(d,2.14),null,i%4?0xb6a69a:brass)
 }
}
const roundRooms=new Set(['office','owlery','gryffindor','ravenclaw','dorm','girls']);
export function upperWorks(b,m){
 if(m.type==='house'){rafters(b,m);return}
 if(m.id==='filch'){
   b.box(0,4.312,0,14,.281,14,0x795a41,0,'oak');
   for(let i=-2;i<=2;i++)seat(b,i*2.812,4.075,0,.218,.238,14,0x472b1a);
   const z=.61;
   b.cyl(0,3.237,z,.016,.016,.794,iron,5);
   b.cyl(0,2.789,z,.176,.204,.431,0xffc172,8,'',1);
   b.cyl(0,3.22,z,.318,.059,.139,iron,8);
   b.cyl(0,2.705,z,.101,.238,.104,brass,8);
   for(const d of sides)b.cyl(d*.183,2.761,z,.027,.027,.492,iron,4);
   b.glow(0,2.984,z,1.52,0xff9236,.78);
   b.zone.lights.push(b.global(0,3,z));return
 }
 if(!roundRooms.has(m.id))return false;
 const blue=m.id==='ravenclaw',owl=m.id==='owlery';
 const wood=blue?0x273b70:owl?0x928880:0x71412d,edge=blue?brass:owl?0xbcb4a6:0xd1a36c;
 const n=32,r=rng(4759);
 // A circular cornice and conical corner spandrels keep the original clearances
 // for high cabinets. The dome is tangent to the four original walls.
 function ring(angle,t){
   const u=sin(angle),v=cos(angle),rr=6.743*cos(t*PI/2);
   return [rr*u,5.743+.77*sin(t*PI/2),rr*v]
 }
 for(let i=0;i<n;i++){
   const a=i*TAU/n,d=(i+1)*TAU/n;
   const cornice=j=>[7*sin(j)/Math.max(abs(sin(j)),abs(cos(j))),6.051,7*cos(j)/Math.max(abs(sin(j)),abs(cos(j)))];
   b.quad(cornice(a),cornice(d),ring(d,0),ring(a,0),owl?0xa89687:0x745739,owl?'stone':'oak');
   b.beam(...ring(a,0),...ring(d,0),.136,edge,6);
   for(let j=0;j<5;j++){
     const u=j/5,v=(j+1)/5;
     b.quad(ring(a,u),ring(d,u),ring(d,v),ring(a,v),wood,blue?'cloth':owl?'stone':'oak');
     if(i%4===0)b.beam(...ring(a,u),...ring(a,v),.079,edge,5)
   }
 }
 // The star of the ribs converges on a carved timber boss around the
 // suspension chain. The inner ring has a gilded lip and a deeper reveal.
 if(!owl){
  for(let j=0;j<n;j++){
    const a=j*TAU/n,d=(j+1)*TAU/n;
    const point=(t,r,y)=>[r*sin(t),y,r*cos(t)];
    const band=(r,y,R,Y,col)=>b.quad(point(a,r,y),point(d,r,y),point(d,R,Y),point(a,R,Y),col,'oak',0,.241,.104);
    band(2.119,6.497,2.119,6.368,0x432620);
    band(2.119,6.368,2.057,6.339,edge);
    band(2.057,6.339,1.937,6.339,wood);
    band(1.937,6.339,1.887,6.38,edge);
    band(1.887,6.38,1.887,6.499,0x432620);
    const A=point(a,.493,6.426),D=point(d,.493,6.426);
    b.face(A,D,point((a+d)*.5,j%2?.621:.881,6.459),null,j%2?wood:edge);
  }
  b.cyl(0,6.386,0,.429,.586,.115,wood,16,'oak');
  b.cyl(0,6.354,0,.234,.438,.052,edge,16);
 }
 if(blue){
  for(let i=0;i<157;i++){
    const [x,y,z]=ring(r()*TAU,.02+r()*.784),radius=.037+r()*.101;
    const Q=j=>[x+radius*(j%2?.28:1)*sin(j*PI/4),y-.03,z+radius*(j%2?.27:1)*cos(j*PI/4)];
    for(let k=0;k<8;k++)b.face([x,y-.037,z],Q(k),Q(k+1),null,0xffdda0,'',1)
  }
 }
 if(!owl){
   // In the smaller chambers a rib carries the pendant over the desk aisle.
   const z=m.id==='gryffindor'||blue?0:1.38;
   pendant(b,0,z,6.48,4.723,.912)
 }
}


// I.3 and IV.15. A quartered escutcheon with the Cyrillic Х in this edition.
// Crop each woven animal from the existing house banners to keep the same dyes.
export function escutcheon(b,x,y,z,r){
 const p=(a,v,d=0)=>[x+r*sin(a)*v,y+r*cos(a)*v,z-r*d];
 const ring=(R,r2,d,c,n=24)=>{
   for(let i=0;i<n;i++){
     const a=i*TAU/n,t=(i+1)*TAU/n;
     b.quad(p(a,R,d),p(t,R,d),p(t,r2,d+.019),p(a,r2,d+.019),i%2?c:0xe9c37a)
   }
 };
 const shield=(u,v,d)=>[x+u*r,y+v*r,z-d*r];
 for(let i=0;i<4;i++){
   const s=i%2?1:-1,up=i<2,top=up?1:0,edge=up?0:-.56,mid=up?0:-1.16;
   const a=shield(s,top,.008),q=shield(0,top,.008),d=shield(s,edge,.008),e=shield(0,mid,.008);
   const start=b.raw.length;
   b.quad(...(s<0?[a,q,e,d]:[q,a,d,e]),0xfff1de,'banner'+[0,2,1,3][i],0,.82,.46);
   for(let k=start;k<b.raw.length;k+=10){b.raw[k+3]+=.09;b.raw[k+4]+=.264}
   b.beam(...a,...d,.048*r,brass,6);
   b.beam(...a,...q,.048*r,brass,6);
   if(!up)b.beam(...d,...e,.048*r,brass,6);
 }
 b.beam(...shield(0,1.03,.04),...shield(0,-1.16,.04),.038*r,brass,5);
 ring(.36,.001,.113,brass);
 for(let i=0;i<18;i++)b.face(p(0,0,.14),p(i*TAU/18,.312,.14),p((i+1)*TAU/18,.312,.14),null,0x28223a);
 for(let s of sides){
   b.beam(...shield(s*.165,.213,.158),...shield(-s*.165,-.213,.158),.039*r,0xffd886,6,1);
   for(let k of sides)b.beam(...shield(s*.084,k*.203,.158),...shield(s*.224,k*.203,.158),.022*r,cream,4,1)
 }
}

