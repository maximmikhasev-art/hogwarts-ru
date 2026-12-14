// Thresholds and stone inlays shared by the book's secret approaches.
import {PI,TAU,clamp} from './mesh.js?v=32f04f4ded12';
import {magic} from './magic.js?v=32f04f4ded12';
import {escutcheon} from './joinery.js?v=32f04f4ded12';
import {tavernLamp,portal,lancet} from './craft.js?v=32f04f4ded12';
const {abs,sin,cos}=Math;
const sides=[-1,1],gold=0xe5b259,brass=0xad723a,iron=0x383338,oak=0x70462d;
const home=(b,m)=>b.frame(m.x,m.y,m.z,m.yaw);
const face=(b,x,y,z,w,h,c,tx,e=0)=>b.quad([x-w/2,y+h/2,z],[x+w/2,y+h/2,z],[x+w/2,y-h/2,z],[x-w/2,y-h/2,z],c,tx,e);
function frame(b,x,y,z,w,h,metal){
 for(const s of sides){
  b.box(x+w/2*s,y,z,.116,h+.16,.14,metal);
  b.box(x,y+h/2*s,z,w+.16,.119,.14,metal);
  for(const q of sides)b.box(x+(w-.23)/2*s,y+(h-.23)/2*q,z-.025,.267,.267,.085,brass,PI*.25)
 }
}
function annulus(b,r,half,y,tint,emit=0){
 for(let i=0;i<128;i++){
   const p=(j,k)=>[sin(j*TAU/128)*(r+k*half),y,cos(j*TAU/128)*(r+k*half)];
   b.quad(p(i,-1),p(i+1,-1),p(i+1,1),p(i,1),tint,'',emit)
 }
}
export function inlaidFloor(b,m){
 // IV.16. The age line is measured to its centre, exactly three metres.
 const R=m.ageLine;
 annulus(b,R,.102,.021,0x664626);
 annulus(b,R,.041,.029,0xffcd59,1);
 annulus(b,R,.012,.031,0xffebb0,1);
 for(const s of sides){
   for(const q of sides){
     b.box(s*7.83,.016,q*7.48,2.65,.025,2.65,0x61483a,PI/4,'marble');
     b.box(s*7.83,.031,q*7.48,2.31,.023,2.31,0xe7cb94,PI/4,'marble');
     b.box(s*7.83,.049,q*7.48,2.13,.023,2.13,0x523632,PI/4,'marble')
   }
   for(let i=-9;i<=9;i++){
     for(const k of [0,1]){
       const a=4.87*s,u=1.197*i;
       b.box(k?u:a,.016,k?a:u,.529,.023,.529,0x493d3a,PI/4,'marble');
       b.box(k?u:a,.033,k?a:u,.387,.018,.387,(i+k)%2?0x8d3435:0xd5a558,PI/4,'marble')
     }
   }
   for(const j of [-1,1]){
     const z=s*4.87+j*.446;
     b.box(0,.018,z,23.4,.026,.12,0x71513b,0,'marble');
     b.box(z,.018,0,.12,.026,23.4,0x71513b,0,'marble')
   }
 }
 // Mounted torches and the Hogwarts arms above the west and east doors.
 for(const a of [-PI/2,PI/2,PI]){
    b.frame(m.x+sin(a)*12,m.y,m.z+cos(a)*12,a);
    const east=a===PI/2;
    escutcheon(b,0,east?10.74:8.94,-.67,1.65);
    for(const s of sides){
      for(const x of [6.43,9.48]){
        if(a===PI)lancet(b,x*s,-.069,3.54,2.46,8.63);
        else{
          b.box(s*x,6.73,-.125,.639,13.45,.286,0x907463,0,'stone');
          b.cyl(s*x,0,-.36,.33,.23,12.87,0xbda38a,9,'marble');
          for(const h of [.47,.62,4.64,11.4,12.54])b.cyl(s*x,h,-.36,.382,.395,.118,gold,8)
        }
        tavernLamp(b,s*x,2.55,-.78,1.38)
      }
    }
 }
 home(b,m)
}
// Transform the architectural shell only. Furniture stays at human scale.
export function roomCeiling(b,m,W,D,upper,roof){
 const first=b.raw.length,lights=m.lights.length;
 if(upper(b,m)===false)roof(b,m);
 if(m.type!=='room'&&m.type!=='foyer')return;
 const ux=m.type==='foyer'?1.2:W/14,uz=m.type==='foyer'?24/18:D/14;
 if(ux===1&&uz===1)return;
 const across=abs(sin(m.yaw))>.5,kx=across?uz:ux,kz=across?ux:uz;
 const scale=(arr,i)=>{arr[i]=m.x+(arr[i]-m.x)*kx;arr[i+2]=m.z+(arr[i+2]-m.z)*kz};
 for(let i=first;i<b.raw.length;i+=10)scale(b.raw,i);
 for(let i=lights;i<m.lights.length;i++)scale(m.lights[i],0)
}
export function thresholdFrame(b,m,n,x,w,h){
 if(m.underground||n.underground)return true;
 const d=m.gates?.find(d=>d.other(m)===n);
 if(!d)return false;
 if(d.finish==='portrait'||d.finish==='fruit'){
    b.box(x,h+.19,-.176,w+.65,.264,.399,oak,0,'oak');
    for(const s of sides){
       b.box(x+s*(w*.5+.167),h*.5,-.132,.304,h+.16,.287,oak,0,'oak');
       b.cyl(x+s*(w*.5+.158),0,-.317,.08,.081,h+.15,brass,6);
       tavernLamp(b,x+s*(w*1.5+1.05),2.644,-.45,1.28)
    }
 }else if(!['witch','stone','arras','pipe'].includes(d.finish))portal(b,x,w,h,'',false);
 return true
}
function facing(b,m,d){
 const a=d.axis==='x'?(d.x>m.x?PI/2:-PI/2):(d.z>m.z?0:PI);
 b.frame(d.x,m.y,d.z,a)
}
// VII.29. A single oak leaf, with a bronze eagle instead of a handle
// or keyhole. All of its metalwork travels with the actual entrance.
function eagleDoor(b,w,h,k){
 const shift=b.global((w+.32)*k,0,.43*k);
 b.frame(...shift,b.a);
 const spring=.632*h;
 // Fill the pointed arch, matching the curve used by portal().
 b.box(0,spring/2,-.047,w,spring,.115,0x593625,0,'oak');
 for(const s of sides){
   const crown=j=>{
     const t=j/9;
     return [s*w*.5*(1-.61*t*t-.39*t**4),spring+t*(h-spring),-.104]
   };
   for(let i=0;i<9;i++){
     const a=crown(i),c=crown(i+1);
     b.quad([0,a[1],a[2]],a,c,[0,c[1],c[2]],0x593625,'oak');
     b.beam(...a,...c,.061,brass,5);
   }
   for(let i=0;i<4;i++){
     const x=s*w*(i+.5)/8,top=crown(8-2*i)[1];
     b.box(x,top/2,-.102,w/8-.016,top,.034,i%2?0x70422b:0x663b29,0,'oak')
   }
   for(const y of [.39,spring-.08]){
     b.box(s*w*.347,y,-.135,w*.30,.107,.056,iron);
     for(const a of [.22,.44])b.ball(s*w*a,y,-.168,.032,.032,.018,brass,4)
   }
   // Overlapping flight feathers fan out from the bronze breast.
   for(let j=0;j<7;j++){
     const x=s*(.53+.101*j),y=2.49-.163*j;
     b.quad([s*.09,2.14,-.176],[s*.46,2.71,-.183],[x,y,-.214],[s*.19,1.85,-.192],j%2?brass:0xc58743,'gold');
     b.beam(s*.38,2.48,-.217,x,y,-.225,.033,gold,5)
   }
   b.beam(s*.087,1.98,-.212,s*.134,1.77,-.286,.061,brass,5)
 }
 b.ball(0,2.197,-.209,.231,.382,.152,brass,6);
 b.ball(.049,2.511,-.235,.18,.185,.165,gold,6);
 b.beam(.127,2.493,-.313,.284,2.424,-.382,.071,brass,5);
 b.ball(.111,2.541,-.389,.023,.024,.02,iron,4);
 const ring=j=>[.354*cos(TAU*j/18),1.439+.354*sin(TAU*j/18),-.291];
 for(let j=0;j<18;j++)b.beam(...ring(j),...ring(j+1),.056,j%3?0xc88a45:gold,6)
}
export function shutter(b,m,t){
 for(const d of m.gates){
   // Surveying a room outside the walk starts with the concealed face.
   const opened=d.closed===false?t.sec-(d.openedAt??-10):-1;
   const p=d.finish==='fruit'?clamp((opened-.34)/.78):clamp(opened/1.12);
   const w=d.w+.058,h=4.264;
   const k=p*p*(3-2*p);
   if(k===1&&d.finish!=='portrait'&&d.finish!=='fruit')continue;
   facing(b,m,d);
   const x=(d.finish==='portrait'?-1:1)*(w+.43)*k;
   if(d.finish==='oak'&&m.id==='trapdoor'){
     // The hatch in the floor ends at a concealed flight descending out
     // of the room. Lift the masonry with its skirting to reveal the shaft.
     const y=h*k;
     b.quad([-w/2,h,-.069],[w/2,h,-.069],[w/2,y,-.069],[-w/2,y,-.069],0x877971,'stone',0,w/4,(h-y)/4);
     for(const [offset,depth,height,thick,tint,finish] of [
       [.286,-.102,.568,.197,0x775a49,'oak'],[.59,-.125,.09,.24,0xae8653,''],
       [.076,-.13,.152,.258,0x412c24,'oak'],[.529,-.139,.054,.25,0xb59163,'']
     ]){
       const low=y+offset-height/2,top=Math.min(h,low+height);
       if(low<top)b.box(0,(top+low)/2,depth,w,top-low,thick,tint,0,finish)
     }
   }else if(d.finish==='knocker'){
     eagleDoor(b,w,h,k)
   }else if(d.finish==='fruit'||d.finish==='portrait'){
     const portrait=d.finish==='portrait',cy=2.113;
     b.box(x,cy,-.165,w,h,.19,0x4b2e1e,0,'oak');
     frame(b,x,cy,-.277,w-.15,h-.22,brass);
     frame(b,x,cy,-.323,w-.47,h-.56,gold);
     // The original landscape view contains both the portrait and the
     // surrounding wall. Fit just the painted canvas into its moving frame.
     const first=b.raw.length;
     face(b,x,cy,-.34,w-.59,h-.68,0xfff6e3,portrait?'art:fatlady':'apples',.33);
     if(portrait)for(let j=first+3;j<b.raw.length;j+=10)b.raw[j]=.318+.41*b.raw[j];
     for(const s of sides)for(let j=-6;j<=6;j++){
       b.ball(x+s*(w/2-.155),cy+j*.298,-.342,.046,.071,.055,gold,4)
     }
     if(!portrait){
       // The pear becomes a brass handle and travels with the painting.
       const o=b.global(x-.19,.577,-.433);
       magic(b.frame(...o,b.a),'pear',t,Math.min(2,opened*4.7));
     }
   }else if(d.finish==='arras'){
     b.box(0,h+.12,-.282,w+.66,.097,.088,gold);
     b.box(w*k,h*.5,-.135,w,h,.16,0x482327,0,'oak');
     if(p<.99){
       const slide=k*(w+.3);
       for(let i=0;i<18;i++){
         const L=Math.min(w,slide),A=j=>(j/18-.5)*(w-L)+L*.5;
         const v=(j,y)=>[A(j),y,-.304+.077*sin(2.39*j)];
         const start=b.raw.length;
         b.quad(v(i,h),v(i+1,h),v(i+1,0),v(i,0),0xcaa579,'art:seventh',0,1/18,1);
         for(let j=start+3;j<b.raw.length;j+=10)b.raw[j]+=i/18
       }
     }
   }else if(['witch','stone','pipe'].includes(d.finish)){
     b.box(0,h/2+h*k,-.048,w,h,.094,d.finish==='stone'?0x63807b:d.finish==='pipe'?0xb7c4bf:0xaea29b,0,'stone');
     b.box(0,.293+h*k,-.106,w,.58,.176,d.finish==='stone'?0x575668:0x775a49,0,'oak')
   }else{
     for(const s of sides){
       const u=s*(w*.25+k*(w/2+.21)),teal=d.finish==='serpent';
       b.box(u,h/2,-.055,w/2,h,.143,teal?0x375c57:0x714126,0,teal?'stone':'oak');
       for(let i=0;i<3;i++)frame(b,u,.673+i*1.345,-.145,w/2-.26,1.123,teal?0x869784:brass);
       for(const y of [.294,2.68,3.74])b.box(u,y,-.228,w/2-.048,.105,.058,iron);
       const a=u-s*(w/4-.21);
       b.ball(a,1.484,-.252,.091,.092,.077,gold,5);
       for(let i=0;i<10;i++){
         const point=j=>[a+.117*cos(j*TAU/10),1.36+.137*sin(j*TAU/10),-.34];
         b.beam(...point(i),...point(i+1),.023,brass,4)
       }
     }
   }
 }
}
export function doorFurniture(b,m,t){
 if(m.id==='pantryWalk'){
   for(const s of sides){
     b.frame(m.x+s*3,m.y,m.z,s*PI/2);
     for(let i=-2;i<=2;i++){
       const x=i*3.81;
       frame(b,x,2.38,-.199,2.54,1.934,gold);
       face(b,x,2.38,-.23,2.43,1.84,0xfff1dc,i%2?'apples':'wine',.38);
       if(i<2)tavernLamp(b,x+1.89,2.92,-.39,1.32)
     }
   }
 }
 if(m.id==='pear'){
   b.frame(m.x,m.y,m.lo,PI);
   for(const s of sides){
     const x=3.55*s;
     frame(b,x,2.804,-.159,3.04,2.426,brass);
     face(b,x,2.804,-.196,2.968,2.32,0xffead1,s===1?'wine':'apples',.36);
     tavernLamp(b,x-s*1.988,2.68,-.40)
   }
 }
 if(m.id==='level5'){
   // IV.23. Three intervening doors before the bath. These closed
   // leaves are architectural landmarks with no invented rooms behind.
   b.frame(m.x,m.y,m.lo,PI);
   for(const x of [-11,-18,-25]){
     portal(b,x,2.36,3.9,'',false);
     b.box(x,1.32,-.149,2.25,2.62,.197,oak,0,'oak');
     for(const y of [.57,1.13,2.27])b.box(x,y,-.29,2.29,.084,.06,iron);
     b.ball(x+.75,1.29,-.352,.104,.104,.085,brass,6)
   }
   b.cyl(-4,.042,-.681,.685,.622,.73,0x918579,8,'marble');
   b.cyl(-4,.77,-.68,.724,.701,.165,brass,8);
   const c=0x706961;
   b.cyl(-4,.934,-.666,.607,.367,1.277,c,9,'stone');
   b.ball(-4,2.422,-.667,.314,.373,.279,0xb5a89a,7);
   b.cyl(-4,2.599,-.661,.346,.042,.405,c,7);
   for(const s of sides){
     const u=-4+.325*s;
     b.beam(u,2.13,-.655,u+s*.26,1.64,-.747,.131,c,6);
     b.beam(u+s*.26,1.64,-.747,u+s*.27,1.426,-.978,.108,c,6)
   }
   b.block(-4,-.68,1.38,1.32)
 }
 home(b,m)
}
