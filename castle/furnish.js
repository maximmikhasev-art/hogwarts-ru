import {bedsByRoom} from './dormitory.js?v=e99055d1f7e2';
import {sleepingTroll,smoothOval} from './resting.js?v=e99055d1f7e2';
// A common scale for the small props. The origins of all pieces of furniture are at floor level.
const gold=0xe1a64f, bronze=0xb76e38, silver=0xc7d1d8, black=0x151820, coal=0x2b2b33;
const chestnut=0x9e5733, walnut=0x6d392b, ebony=0x391e20, cream=0xffe4ac, parchment=0xe8c996;
const marble=0xe6d9c7, slate=0x69768b, ash=0x91867e;
const wine=0x952336, ochre=0xd98937, indigo=0x364990, teal=0x23665e, plum=0x673269;
const cloth=[wine,ochre,teal,plum,indigo,0x813c28,0x1a303e];
const gem=[0x3aeccb,0xbc83df,0x53abc5,0xde5261,0xeca14d];
const sides=[-1,1], pi=Math.PI, q=pi*.5, tau=pi*2;
/**
 * Interiors are authored in metres, looking north into a room.
 * The middle aisle joins the doorway to the room's interactive object.
 * Geometry and collision are registered together at construction time.
 */
export function furnish(b,id,t) {
  let ox=0,oy=0,oz=0,yaw=0,co=1,si=0;
  let seed=17519;
  for(const l of id) seed=(Math.imul(seed,37)+l.charCodeAt(0))|0;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
  const pick=a=>a[Math.floor(rand()*a.length)];
  const p=(x,y,z)=>[ox+x*co+z*si,y+oy,oz+z*co-x*si];
  // Only displace whole groups. Nested books, candles, knobs and chairs
  // retain their original size, clearance and relation to each other.
  const layoutRoom=b.zone.type==='room',turned=Math.abs(Math.sin(b.zone.yaw))>.5;
  const fitX=layoutRoom?(turned?b.zone.d:b.zone.w)/14:1,fitZ=layoutRoom?(turned?b.zone.w:b.zone.d)/14:1;
  let nesting=0;
  function at(x,z,a,build,y=0) {
    if(!nesting){x*=fitX;z*=fitZ}
    nesting++;
    const saved=[ox,oy,oz,yaw,co,si];
    [ox,oy,oz]=p(x,y,z); yaw+=a; co=Math.cos(yaw); si=Math.sin(yaw);
    build();
    nesting--;[ox,oy,oz,yaw,co,si]=saved;
  }
  function block(w,d,x=0,z=0){
    if(oy>.85)return; // Skip the upper boxes of stacked furniture.
    const [u,,v]=p(x,0,z),c=Math.abs(co),s=Math.abs(si);
    b.block(u,v,w*c+d*s,d*c+w*s);
  }
  const box=(x,y,z,w,h,d,c=walnut,tex='oak',rot=0,k=0)=>b.box(...p(x,y,z),w,h,d,c,yaw+rot,tex,k);
  const cyl=(x,y,z,r,u,h,c=gold,n=7,m='',e=0)=>b.cyl(...p(x,y,z),r,u,h,c,n,m,e);
  const ball=(x,y,z,rx,ry,rz,c,n=6,e=0)=>b.ball(...p(x,y,z),rx,ry,rz,c,n,e);
  const beam=(x,y,z,a,h,d,r,c=gold,n=4,e=0)=>b.beam(...p(x,y,z),...p(a,h,d),r,c,n,e);
  const glow=(x,y,z,r,c,k=.7)=>b.glow(...p(x,y,z),r,c,k);
  // Revolved profiles keep small turned objects rounded without stacking closed cylinders.
  function lathe(x,y,z,shape,n=10,tx=''){
    let prev,prevRadius;
    for(const [height,r,col] of shape){
      const row=Array.from({length:n},(_,i)=>p(x+r*Math.sin(i*tau/n),y+height,z+r*Math.cos(i*tau/n)));
      if(prev)for(let i=0;i<n;i++){
        const j=(i+1)%n;
        const k=.89+.14*Math.sin((i+.25)*tau/n);
        if(!r)b.face(row[i],prev[j],prev[i],null,col,tx,0,1,1,k);
        else if(!prevRadius)b.face(row[i],row[j],prev[j],null,col,tx,0,1,1,k);
        else b.face(row[i],row[j],prev[j],prev[i],col,tx,0,1,1,k);
      }
      prev=row;prevRadius=r;
    }
  }
  function chain(nodes,r,col,n=4){
    for(let i=1;i<nodes.length;i++)beam(...nodes[i-1],...nodes[i],Array.isArray(r)?r[i-1]:r,col,n);
  }
  function curve(fn,n,r,col,s=4){
    chain(Array.from({length:n+1},(_,i)=>fn(i/n)),r,col,s);
  }
  function leaf(a,d,w,h,c,tx='leaves'){
    const mid=a.map((v,i)=>(v+d[i])*.5+(i===1?h:0));
    const theta=Math.atan2(d[2]-a[2],d[0]-a[0]),x=Math.sin(theta)*w,z=Math.cos(theta)*w;
    for(const s of sides)b.face(p(...a),p(mid[0]-s*x,mid[1]-.032,mid[2]+s*z),p(...d),p(...mid),c,tx,0,1,1,s===1?1:.77);
  }
  function iris(x,y,z,r,c){
    const edge=i=>p(x+r*Math.cos(i*tau/9),y+r*Math.sin(i*tau/9),z);
    for(let i=0;i<9;i++)b.face(p(x,y,z-.006),edge(i),edge(i+1),null,c);
  }
  function front(x,y,z,w,h,c=cream,m='',e=0,u=1,v=1){
    const a=x-w/2,d=x+w/2,f=y-h/2,k=y+h/2;
    b.quad(p(a,k,z),p(d,k,z),p(d,f,z),p(a,f,z),c,m,e,u,v);
  }
  function flat(x,y,z,w,d,c,m='',e=0,u=1,v=1){
    const a=x-w/2,k=x+w/2,f=z-d/2,h=z+d/2;
    b.quad(p(a,y,h),p(k,y,h),p(k,y,f),p(a,y,f),c,m,e,u,v);
  }
  // Lightly bevelled joinery, with inexpensive inlaid ornament on broad faces.
  function strip(corners,tex,u,w,color=0xffffff,bright=1){
    // UV strip of an engraved sheet. Allow negative spans on verso pages.
    const a=b.raw.length;
    b.face(...corners,color,tex,0,w,1,bright);
    for(let i=a+3;i<b.raw.length;i+=10)b.raw[i]+=u;
  }
  function trim(x,y,z,w,h,c=gold,r=.035){
    for (const s of sides) {
      front(x+s*(w-r)/2,y,z,r,h,c);
      front(x,y+s*(h-r)/2,z,w-r,r,c);
    }
  }
  // Joinery. Draw only the exposed sides on built-in mouldings, where the
  // hidden edge is flush to the wall. These bevels remain legible at low LOD.
  function rail(x,y,z,w,h,projection,c=chestnut,highlight=bronze){
    const a=x-w/2,f=x+w/2,t=y+h/2,l=y-h/2;
    front(x,y,z-projection,w,h,c,'oak');
    b.quad(p(a,t,z),p(f,t,z),p(f,t,z-projection),p(a,t,z-projection),highlight,'oak');
    b.quad(p(a,l,z),p(a,l,z-projection),p(f,l,z-projection),p(f,l,z),ebony);
    for(const i of [a,f])b.quad(p(i,t,z),p(i,t,z-projection),p(i,l,z-projection),p(i,l,z),walnut,'oak');
  }
  function diamond(x,y,z,w,h,col=gold){
    b.quad(p(x,y+h,z),p(x+w,y,z),p(x,y-h,z),p(x-w,y,z),col);
  }
  function streak(x,y,X,Y,z,r,c) {
    const d=Math.hypot(X-x,Y-y)||1,dh=(X-x)*r/d,dw=(y-Y)*r/d;
    b.quad(p(x-dw,y-dh,z),p(x+dw,y+dh,z),p(X+dw,Y+dh,z),p(X-dw,Y-dh,z),c);
  }
  function clothValance(w,y,z,h,c){
    // The weighted hem hangs lower between the pins.
    const u=j=>j/14, low=j=>y-h*(.37+.57*Math.sin(pi*u(j))),x=j=>(u(j)-.5)*w;
    for(let j=0;j<14;j++){
      const d=z-j%2*.046,f=z-(j+1)%2*.046;
      b.quad(p(x(j),y,d),p(x(j+1),y,f),p(x(j+1),low(j+1),f),p(x(j),low(j),d),j%2?c:0x68172c,'cloth');
      b.quad(p(x(j),low(j),d),p(x(j+1),low(j+1),f),p(x(j+1),low(j+1)-.031,f),p(x(j),low(j)-.031,d),gold);
    }
  }
  function rug(x,z,w,d,c=0xf6dfc2){
    flat(x,.016,z,w,d,c,'rug');
    for(const s of sides) {
      flat(x+s*(w/2-.12),.019,z,.026,d-.24,gold);
      flat(x,.019,z+s*(d/2-.12),w-.24,.026,gold);
      for(let j=-3;j<=3;j++)flat(x+j*w*.13,.02,z+s*(d/2-.058),.18,.055,cream);
    }
  }
  function light(x,y,z,h=.29,c=0xffbf66){
    cyl(x,y,z,.096,.055,.048,gold,6);
    cyl(x,y+.048,z,.044,.039,h,cream,6);
    cyl(x,y+h+.05,z,.043,.005,.136,c,5,'',1); glow(x,y+h+.106,z,.28,c);
  }
  // Sample a rect on the shared bindery sheet. Inset all vertical edges so
  // bilinear filtering never selects the row on the opposite side of a seam.
  function printed(corners,u,v,du,dv,tint=0xffffff,shade=1){
    const start=b.raw.length;
    b.face(...corners,tint,'bindery',0,du,dv,shade);
    for(let i=start;i<b.raw.length;i+=10){b.raw[i+3]+=u;b.raw[i+4]+=v}
  }
  function raisedSpine(x,y,z,w,h,style,tint,round){
    const u=(style*64+2)/1024;
    const edge=(f,dy)=>p(x+w*(f-.5),y+dy,z-(round&&f>0&&f<1?.014:0));
    if(round){
      // Broad shoulders on lower shelves, the silhouette is a single plane
      // again above eye level. Tint and gilding are baked into the spine.
      for (const [a,c,k] of [[0,.16,.88],[.16,.84,1.05],[.84,1,.72]]){
        printed([edge(a,h),edge(c,h),edge(c,0),edge(a,0)],u+.0586*a,.003,.0586*(c-a),.244,tint,k);
      }
      b.quad(edge(0,h),edge(.16,h),edge(.84,h),edge(1,h),bronze);
    }else printed([edge(0,h),edge(1,h),edge(1,0),edge(0,0)],u,.003,.0586,.244,tint);
    for(const e of [0,1]){
      const X=x+(e-.5)*w;
      b.quad(edge(e,h),p(X,y+h,-.17),p(X,y,-.17),edge(e,0),e?ebony:walnut);
    }
    flat(x,y+h,(z-.17)/2,w,-.17-z,parchment,'paper');
  }
  function shelf(w=2.65,h=3.35,c=chestnut){
    block(w,.708);
    // Recessed banks of books face projecting shelves. A few large vellum
    // volumes interrupt the regular texture and throw a deeper edge in profile.
    const rows=h>3.8?10:5,v=(h-.3)/rows;
    box(0,h*.5,.071,w,h,.391,ebony);
    const phase=Math.abs(Math.floor(ox*13+oz*17)),bay=w/2-.11;
    const tint=id==='restricted'?0xae9d9a:0xfff8ee;
    for(let j=0;j<rows;j++){
      const k=(j*3+phase)%5;
      const y=.15+j*v,top=y+v,depth=-.171;
      // Offset both row and horizontal phase between neighbouring bays.
      printed([p(-bay,top,depth),p(bay,top,depth),p(bay,y,depth),p(-bay,y,depth)],
        ((31*phase+j*71)%101)/101,.25*(1+(phase+j)%3)+.004,bay*.81,.242,tint);
      if(j>0){
        front(0,y-.002,-.317,w-.23,.066,c,'oak');
        flat(0,y+.032,-.223,w-.23,.192,bronze,'oak');
        front(0,y+.019,-.322,w-.256,.012,0xd49951);
      }
      if(j===1||j===3){
        const x=(k-2)*w*.114;
        // A volume pulled partway out of its rack.
        raisedSpine(x,y+.032,-.376,.158,v*.83-.032,(j*3+phase)%16,tint,true);
      }
    }
    if(id==='library'||id==='restricted'||id==='ravenclaw'||id==='office'||id==='requirement')bindings(w,h,id==='restricted');
    rail(0,h-.115,-.345,w+.192,.077,.104,0x734128,gold);
    rail(0,h-.236,-.304,w+.072,.061,.078,walnut,bronze);
    for(const s of sides){
      box(s*(w*.5-.066),h*.5,-.27,.13,h,.15,c);
      box(0,h*.5+s*(h*.5-.08),-.02,w+.15,.16,.72,c);
      front(0,h*.5+s*(h*.5-.115),-.386,w+.13,.025,gold);
      front(s*(w*.5-.061),h*.5,-.35,.022,h-.32,bronze);
    }
  }
  // Recessed books restored as small reliefs in front of the more distant
  // bindings. Deliberately vary the raised bands, fore-edges and faded gilding.
  function bindings(w,h,rare=false){
    const rows=h>3.8?10:5,v=(h-.3)/rows;
    const tint=rare?0xcba9a3:0xfffcf4;
    for(let j=0;j<rows;j++){
      if(j===1||j===3)continue;
      // Fit the full group inside the stiles, even with five thick folios.
      let right=.5+(rand()-.5)*(w-1.56), y=.182+j*v;
      for(let i=0;i<5;i++){
        const width=.113+rand()*.074,H=v*(.66+.194*rand()),z=-.222-rand()*.069;
        const style=(Math.floor(rand()*16)+j+i)%16;
        raisedSpine(right-width*.5,y,z,width,H,style,tint,y<2.6);
        right-=width+.005;
      }
    }
  }
  function cabinet(w=1.72,h=2.64,c=chestnut,door=walnut){
    block(w,.94);
    box(0,h/2,0,w,h,.91,c);
    for(const s of sides){
      const x=s*w*.234;
      box(x,h*.48,-.458,w*.456,h-.27,.06,door);
      trim(x,h*.48,-.49,w*.392,h-.39,0xd49a59);
      trim(x,h*.48,-.493,w*.348,h-.48,ebony);
      box(s*.074,h*.45,-.51,.086,.124,.071,gold,'gold');
      box(0,h*.5+s*(h*.5-.077),0,w+.15,.154,1.02,walnut);
      front(0,h*.5+s*(h*.5-.127),-.515,w+.12,.026,gold);
    }
    box(0,h+.032,0,w+.2,.064,1.06,c);
    rail(0,h+.097,-.451,w+.22,.074,.115,c,gold);
    for(const s of sides){
      const x=s*w*.236;
      front(x,h*.48,-.496,w*.337,.052,bronze);
      for(const i of sides){
        diamond(x,h*(.48+i*.192),-.497,w*.083,.183,bronze);
        diamond(x,h*(.48+i*.192),-.501,w*.053,.128,ebony);
        rail(s*w*.447,h*(.48+i*.312),-.494,.153,.045,.034,bronze,gold);
      }
    }
  }
  function vanishingCabinet(){
    // Paired walk-through cabinets, each built out from the same opening.
    // The casing and each open door have separate collision bounds.
    const school=id==='cabinet',sign=school?1:-1;
    const gate=b.zone.doors.find(d=>d.other(b.zone).id===(school?'borgin':'cabinet'));
    const half=(gate?.w??2.2)/2,h=4.25,w=2*half+.574;
    at(0,sign*7,school?0:pi,()=>{
      const depth=1.213,wood=0x412c2e,ink=0x211e2a;
      for(const s of sides){
        const x=s*(half+.137);
        block(.274,depth,x,-depth/2);
        box(x,h/2,-depth/2,.274,h,depth,wood);
        box(x,h/2,-depth,.247,h,.14,ink);
        for(const v of sides)front(x+v*.071,h/2,-depth-.081,.023,h-.109,bronze);
        for(const y of [.19,1.111,3.441,h-.145]){
          box(x,y,-depth,.286,.118,.177,bronze,'metal');
          diamond(x,y,-depth-.096,.074,.086,gold)
        }
        at(x+s*half*.418,-depth-half*.294,s*.613,()=>{
          block(half,.141);
          box(0,h*.488,0,half,h*.958,.141,wood);
          trim(0,h*.488,-.079,half-.094,h*.916,bronze,.058);
          for(const y of [1.216,2.948]){
            front(0,y,-.081,half-.218,1.551,ink,'oak');
            trim(0,y,-.09,half-.22,1.563,gold,.021);
            diamond(0,y,-.096,.306,.668,bronze);
            diamond(0,y,-.103,.272,.611,wood);
            arc(0,y,-.107,.187,bronze,.022);
            diamond(0,y,-.112,.071,.137,gold)
          }
          box(s*half*.29,2.08,-.127,.157,.173,.14,bronze,'metal');
          arc(s*half*.29,2.003,-.214,.092,gold,.025)
        })
      }
      box(0,h+.143,-depth/2,w+.095,.298,depth+.116,wood);
      rail(0,h+.285,-depth,w+.267,.122,.262,ink,bronze);
      for(const s of sides){
        const crest=(v,a)=>p(s*w*.5*v,h+.34+(1-v)*.654+a,-depth-.083);
        b.quad(crest(0,0),crest(1,0),p(s*w*.5,h+.28,-depth),p(0,h+.28,-depth),wood,'oak');
        beam(0,h+.965,-depth-.133,s*w*.51,h+.32,-depth-.133,.052,bronze,5)
      }
      arc(0,h+.592,-depth-.177,.231,gold,.042);
      diamond(0,h+.592,-depth-.199,.094,.156,school?0x91d5c6:0x845553);
      flat(0,.059,-depth/2,2*half,depth,ink,'oak');
      for(const s of sides)flat(s*(half-.091),.062,-depth/2,.024,depth,bronze);
      // Only the school side carries a curtain of motes. Keep the distant
      // shop visible through the open back, including on small screens.
      if(school)for(let i=0;i<29;i++){
        const a=(rand()-.5)*2*half,y=.26+rand()*(h-.54),z=-rand()*.43;
        glow(a,y,z,.052+rand()*.126,0x9ed8eb,.545);
        front(a,y,z,.018,.036,0xb7edff,'',1)
      }
    })
  }
  function drawers(w=2.45,h=2.34,ny=5){
    block(w,.86); box(0,h/2,0,w,h,.86,ebony);
    box(0,h+.03,0,w+.14,.1,1.0,chestnut);
    for(let a=-1;a<=1;a++)for(let j=0;j<ny;j++){
      const x=a*(w-.1)/3,y=(j+.5)*(h-.1)/ny+.05;
      front(x,y,-.436,(w-.18)/3,(h-.16)/ny,chestnut,'oak');
      front(x,y+.065,-.443,.19,.07,parchment);
      front(x,y-.052,-.448,.22,.055,gold);
    }
  }
  function hearth(w=2.86){
    block(w,.89);
    box(0,1.2,.12,w,2.4,.68,ash,'brick');
    front(0,.975,-.226,w-.65,1.83,0x140d10);
    for(const s of sides){
      box(s*(w-.35)/2,1.14,-.19,.33,2.28,.56,marble,'marble');
      box(0,1.13+s*1.05,-.063,w+.23,.16,1.02,ash,'stone');
      box(s*(w*.5-.2),1.91,-.18,.5,.13,.65,marble,'marble');
    }
    box(0,2.38,-.07,w+.41,.15,1.13,walnut);
    rail(0,2.292,-.439,w+.22,.071,.159,bronze,gold);
    front(0,2,-.25,w-.61,.03,gold);
    // Stone voussoirs turn the square firebox into a tall Tudor hearth.
    const point=(j,f)=>{const a=pi*j/12;return p(Math.cos(a)*(w/2-.347+f*.155),1.181+Math.sin(a)*(.675+f*.193),-.36-.045*f);};
    for(let j=0;j<12;j++){
      b.quad(point(j,.99),point(j+1,.99),point(j+1,0),point(j,0),j%2?marble:0xb7a48a,'marble');
      b.quad(point(j,0),point(j+1,0),point(j+1,-.22),point(j,-.22),0x6a4b39);
    }
    for(let s of sides){
      rail(s*(w/2-.182),.233,-.31,.461,.255,.232,ash,marble);
      front(s*(w/2-.182),1.115,-.481,.142,1.423,0xad9787,'marble');
      diamond(s*(w/2-.182),1.365,-.491,.062,.274,cream);
      beam(s*.899,.231,-.384,-s*.881,.413,-.414,.084,0x632415,5);
    }
    for(let j=0;j<12;j++){
      const x=(j-5.5)*.133,v=.32+rand()*.757;
      b.quad(p(x-.165,.212,-.247),p(x+.14,.207,-.247),p(x+.074,.23+v*.55,-.266),p(x-.046,.23+v,-.27),j%2?0xf3651b:0xd93109,'fire',1);
      b.quad(p(x-.088,.221,-.297),p(x+.095,.213,-.297),p(x+.082,.22+v*.37,-.312),p(x-.064,.23+v*.642,-.316),j%3?0xffbc58:0xff8021,'',1);
      front(x,.49+rand()*.779,-.445,.021,.044,0xffcf83,'',1);
    }
    glow(0,.791,-.466,1.211,0xff7c2a,.619);
    box(0,.38,-.534,w-.64,.054,.061,coal,'metal');
    for(let n=-3;n<=3;n++) box(n*.253,.32,-.534,.039,.36,.039,coal,'metal');
  }
  // Furniture faces local -Z. Tables have a one metre work surface.
  function desk(w=2,d=1,c=chestnut) {
    block(w,d);
    box(0,.93,0,w,.14,d,c);
    box(0,.72,0,w-.19,.28,d-.19,walnut);
    for(let j=-1;j<=1;j++)flat(0,1.001,j*d*.234,w-.044,.006,0x512819);
    for(const u of sides)flat(u*(w/2-.064),1.002,0,.008,d-.06,0xe4af64);
    for(const u of sides)for(const v of sides){
      const a=u*(w/2-.21),r=v*(d/2-.152);
      beam(a,.444,r,a-u*.272,.763,r,.048,0x7e4225);
      front(a,.215,v*(d/2-.134),.091,.065,bronze);
    }
    for(const s of sides) {
      // Carved trestles, through-tenons and diagonal foot braces.
      const x=s*(w/2-.21);
      box(x,.4,0,.16,.8,d-.26,walnut);
      box(x,.207,0,.214,.067,d-.202,chestnut);
      box(x,.557,0,.216,.054,d-.208,chestnut);
      const X=x+s*.082,t=d/2-.198;
      b.quad(p(X,.54,0),p(X,.344,t),p(X,.22,0),p(X,.344,-t),0x3c2118);
      for(const v of sides){
        beam(x,.24,t*v*.379,x,.467,t*v,.042,chestnut);
      }
      box(x+s*.084,.27,0,.068,.113,.15,bronze,'metal');
      box(s*(w/2-.21),.073,0,.27,.146,d-.072,c);
      front(0,.858,s*(d/2+.003),w-.04,.025,gold);
    }
    front(0,.733,-d*.5+.08,w-.44,.126,0xffe0b1,'woodcut',0,Math.max(1,Math.round(w/1.41)),1);
    front(0,.733,d*.5-.08,w-.44,.126,0xf0ceaa,'woodcut',0,Math.max(1,Math.round(w/1.41)),1);
    trim(0,.717,-d/2+.088,w-.31,.207,bronze,.021);
    // Dark stretcher with a pair of pegged shoulders and light-catching edges.
    box(0,.213,0,w-.238,.093,.123,0x6c3b2b);
    for (const s of sides){
      front(s*(w*.5-.201),.721,-d*.5+.081,.071,.071,gold,'gold');
      diamond(s*(w*.5-.214),.721,-d*.5+.074,.037,.061,bronze);
      front(0,.948,s*(d*.5+.003),w-.01,.023,0xd49452);
    }
  }
  function round(r=.75,h=.82,c=walnut) {
    block(r*1.79,r*1.79);
    // One continuous grain across the tabletop instead of a texture per
    // triangle. The rounded nosing and slim brass bead share a single rim.
    const n=r>.65?20:12;
    for(let j=0;j<n;j++){
      const a=j*tau/n,d=(j+1)*tau/n;
      const pt=(t,R,y)=>p(r*R*Math.sin(t),h-y,r*R*Math.cos(t));
      const edge=(R,y,S,Y,color,k)=>b.face(pt(a,R,y),pt(d,R,y),pt(d,S,Y),pt(a,S,Y),color,'oak',0,.151,.036,k);
      const k=.917+.108*Math.cos(a);
      edge(.966,0,1,.028,c,1.11*k);
      edge(1,.028,1,.091,c,k);
      edge(1,.091,.945,.114,bronze,.94*k);
      edge(.945,.114,.927,.141,c,.73*k);
      const start=b.raw.length;
      b.face(pt(a,.966,0),pt(d,.966,0),p(0,h,0),null,c,'oak',0,1,1,1.062);
      for(const [i,t] of [a,d,null].entries()){
        b.raw[start+i*10+3]=.5+(t===null?0:.478*Math.sin(t));
        b.raw[start+i*10+4]=.5+(t===null?0:.478*Math.cos(t));
      }
      b.face(pt(a,.927,.141),pt(d,.927,.141),p(0,h-.141,0),null,c,'oak',0,1,1,.48);
    }
    lathe(0,0,0,[[0,.324],[.078,.267,c],[.101,.219,bronze],[.21,.086,c],
      [h*.47,.126,c],[h*.53,.133,gold],[h*.58,.115,c],[h-.24,.079,c],[h-.141,.261,c]],9,'oak');
  }
  // Upholstered wings flow into the rolled arms. Reuse the seat's collision
  // footprint and shade the curved edges independently of the quilt pattern.
  function wingChair(c){
    const shape=[[.42,.426,-.462],[.418,.458,-.495],[.415,.505,-.503],[.392,.554,-.487],[.362,.577,-.453]];
    for(let i=1;i<shape.length;i++){
      const [x,y,z]=shape[i-1],[X,Y,Z]=shape[i];
      b.face(p(-X,Y,Z),p(X,Y,Z),p(x,y,z),p(-x,y,z),c,'cloth',0,1,.08,.56+.15*i);
      for(const s of sides)b.face(p(s*X,Y,.339),p(s*X,Y,Z),p(s*x,y,z),p(s*x,y,.339),c,'cloth',0,1,.08,.53+.098*i);
    }
    flat(0,.577,-.057,.724,.792,c,'quilt');
    const profile=[[.32,.423],[-.476,.423],[-.51,.49],[-.49,.665],[-.485,.808],
      [-.012,.808],[.045,.914],[.051,1.036],[.021,1.179],[.033,1.297],[.107,1.397],[.196,1.448],[.321,1.435]];
    for(const side of sides){
      const pt=(x,[z,y])=>p(side*x,y,z);
      // Shared cross-sections follow the changing tangent so no gaps open
      // at the crown of the wing. The centre segment is the piping.
      const rim=(j,t)=>{
        const a=profile[j-1],d=profile[Math.min(j+1,profile.length-1)];
        const dz=d[0]-a[0],dy=d[1]-a[1],r=.073*Math.cos(t)/Math.hypot(dz,dy);
        return p(side*(.434+.073*Math.sin(t)),profile[j][1]+dz*r,profile[j][0]-dy*r);
      };
      const angles=[-q,-.79,-.09,.09,.79,q],centre=[.223,.712];
      for(let j=1;j<=profile.length;j++){
        const a=profile[j-1],d=profile[j%profile.length];
        for(const s of sides){
          const x=.434+s*.073,start=b.raw.length;
          b.face(pt(x,a),pt(x,d),pt(x,centre),null,c,'cloth',0,1,1,s>0?.81:.66);
          for(const [i,[z,y]] of [a,d,centre].entries()){
            b.raw[start+i*10+3]=z+.531;
            b.raw[start+i*10+4]=1.446-y;
          }
        }
        if(j<6||j===profile.length)b.face(pt(.507,a),pt(.507,d),pt(.361,d),pt(.361,a),c,'cloth',0,.13,.15,.83);
        else for(let i=1;i<angles.length;i++){
          const t=angles[i-1],T=angles[i];
          b.face(rim(j-1,t),rim(j-1,T),rim(j,T),rim(j,t),i===3?bronze:c,'cloth',0,.04,.16,
            .93+.15*Math.cos(t)+.33*(d[0]-a[0]));
        }
      }
      const x=side*.439,y=.802;
      beam(x,y,-.504,x,y,.027,.112,c,14);
      iris(x,y,-.507,.114,c);
      iris(x,y,-.511,.077,bronze);
      iris(x,y,-.514,.069,c);
      iris(x,y,-.517,.021,gold);
      for(let j=0;j<5;j++){
        const z=-.415+j*.084;
        b.quad(p(side*.508,.63,z),p(side*.508,.617,z+.011),p(side*.508,.604,z),p(side*.508,.617,z-.011),bronze);
      }
    }
  }
  function seat(c=wine,big=false){
    const k=big?1.36:1;
    block(.69*k,.72*k);
    box(0,.36,0,.61*k,.116,.63*k,walnut);
    for(const v of sides)for(const s of sides){
      beam(v*.283*k,.012,s*.29*k,v*.235*k,.315,s*.24*k,.042*k,walnut,5);
      cyl(v*.283*k,.006,s*.29*k,.05*k,.046*k,.048,bronze,5);
    }
    for(const v of sides)beam(v*.271*k,.181,-.263*k,v*.271*k,.181,.261*k,.027,walnut);
    box(0,1.446,.289*k,.693*k,.06,.186,walnut);
    for(const s of sides)cyl(s*.317*k,1.472,.287*k,.049,.021,.106,bronze,5);
    if(big)wingChair(c);
    else box(0,.49,0,.69*k,.177,.72*k,c,'cloth');
    box(0,.951,.29*k,.68*k,.99,.165,c,'cloth');
    // The carved crest and upholstery are also visible from the door.
    for(const u of [-1,1]){
      const z=.29*k+u*.088;
      front(0,1.009,z,.567*k,.758,c,'quilt',0,.741,1);
      front(0,.555,z,.549*k,.091,0xffdaab,'woodcut');
      // Recess the brass fillet into a bevel instead of laying two surfaces
      // in the same plane. Both the front and back are visible in the room.
      const h=big?.213:.161,n=big?16:10;
      const top=(j,r=0,d=.087)=>p((k*.343-r)*Math.cos(j*pi/n),1.465+Math.sin(j*pi/n)*(h-r),.29*k+u*d);
      for(let j=0;j<n;j++){
        b.face(top(j,.034,.113),top(j+1,.034,.113),p(0,1.459,z+.025*u),null,walnut,'oak');
        b.face(top(j),top(j+1),top(j+1,.034,.113),top(j,.034,.113),big?chestnut:bronze,'oak',0,.1,.1,1.08+.16*Math.cos(j*pi/n));
        if(big)b.quad(top(j,.039,.116),top(j+1,.039,.116),top(j+1,.047,.116),top(j,.047,.116),bronze);
        if(u===1)b.quad(top(j),top(j+1),top(j+1,0,-.087),top(j,0,-.087),chestnut,'oak');
      }
      if(big){
        for(let j=0;j<8;j++){
          const a=j*pi/4,P=(t,r)=>p(r*Math.sin(t),1.539+r*Math.cos(t),z+u*.038);
          b.quad(P(a,.069),P(a+.331,.034),P(a,.009),P(a-.331,.034),j%2?bronze:gold);
        }
        iris(0,1.539,z+u*.042,.014,gold);
      }else diamond(0,1.527,z+.033*u,.048,.051,gold);
    }
    trim(0,1.017,.29*k-.091,.564*k,.713,bronze,.011);
    for(const s of sides)box(s*.32*k,.982,.285*k,.062,.997,.187,walnut);
  }
  function book(x,y,z,w=.32,c=pick(cloth),a=0) {
    at(x,z,a,()=>{
      box(0,.054,0,w,.104,w*.76,c,'cloth');
      for(const s of sides){
        const x=s*(w*.5+.001);
        b.quad(p(x,.086,-w*.362),p(x,.086,w*.336),p(x,.02,w*.336),p(x,.02,-w*.362),parchment,'paper');
        front(s*w*.385,.054,w*.38+.003,.019,.101,gold);
        flat(s*w*.401,.108,-w*.298,.037,.034,gold);
      }
      front(0,.054,-w*.38-.004,w-.026,.07,parchment,'paper');
      flat(0,.108,0,w*.66,w*.046,gold);
      flat(0,.109,.117*w,w*.41,w*.029,bronze);
      for(const s of sides)flat(w*s*.396,.109,0,.015,w*.652,bronze);
    },y);
  }
  function stack(x,y,z,n=3,w=.37){
    for(let i=0;i<n;i++) book(x,y+i*.108,z,w-i*.018,pick(cloth),rand()*.48-.24);
  }
  function feather(x,y,z){
    cyl(x,y,z,.082,.065,.108,coal,6);cyl(x,y+.108,z,.072,.072,.026,bronze,6);
    beam(x,y+.116,z,x+.193,y+.514,z,.01,cream);
    featherVane(x+.044,y+.196,z,.218,.425,.063,cream);
  }
  function featherVane(x,y,z,dx,dy,w,col) {
    const path=(u,v)=>p(x+dx*u+v*w-.033*Math.sin(u*pi),y+dy*u-v*w*.48,z+.052*u*u);
    for(let j=0;j<6;j++){
      const a=j/6,t=(j+1)/6;
      for(let s of sides){
        const n=s*Math.sin(pi*(.061+.936*t)),m=s*Math.sin(pi*(.064+.931*a));
        b.quad(path(a,0),path(t,0),path(t+.026,n),path(a+.046,m),s<0?col:0xcaad87,'paper');
      }
    }
    beam(x,y,z,x+dx,y+dy,z+.052,.007,0xffedcc,3);
  }
  function paper(x,y,z,w=.52){
    const l=x-w/2,r=x+w/2,h=w*.336,leaf=id==='transfiguration'||id==='potions'?3:2;
    strip([p(l,y+.008,z+h),p(l,y+.008,z-h),p(r,y+.008,z-h),p(r,y+.008,z+h)],'folioArt',leaf*.25+.001,.248);
    for(let j=0;j<6;j++)rand(); // Keep the established room's seed sequence.
    for(const s of sides){
      beam(l,y+.034,z+s*h,r,y+.034,z+s*h,.029,cream,7);
      beam(l+.04,y+.036,z+s*h,l+.069,y+.036,z+s*h,.031,bronze,7);
    }
  }
  function cup(x,y,z,c=gold){
    lathe(x,y,z,[[0,.092],[.024,.078,c],[.046,.021,c],[.11,.018,c],[.133,.037,bronze],[.147,.025,c],
      [.159,.069,c],[.214,.105,c],[.29,.119,c],[.302,.123,cream],[.301,.104,gold],[.238,.082,bronze]],9);
    cyl(x,y+.241,z,.087,.089,.007,id==='umbridge'?0x8f6038:0x652033,9);
  }
  function bottle(x,y,z,c=pick(gem),h=.36){
    const r=h*.265;
    lathe(x,y,z,[[0,r*.76],[.074*h,r,c],[h*.48,r,c],[h*.605,r*.776,c],[h*.69,r*.42,c],
      [h*.734,r*.36,c],[h*.854,r*.36,c],[h*.858,r*.48,silver],[h*.91,r*.48,c]],8);
    cyl(x,y+h*.895,z,r*.306,r*.37,h*.105,parchment,6);
    front(x-r*.55,y+h*.322,z-r*.807,r*.089,h*.274,marble);
    front(x-r*.38,y+h*.569,z-r*.755,r*.156,h*.042,marble);
    front(x,y+h*.28,z-r-.003,r*1.06,h*.245,cream,'paper');
    for(const s of sides)front(x,y+h*(.28+s*.091),z-r-.004,r*.93,h*.013,bronze);
    diamond(x,y+h*.28,z-r-.006,r*.131,h*.071,walnut);
    const glint=0xffefd7;
    front(x-r*.272,y+h*.756,z-r*.262,r*.065,h*.131,glint);
    front(x+r*.39,y+h*.456,z-r*.963,r*.139,h*.057,glint);
    // Curved reflections on the oblique glass, a gilt seal across the cork.
    for(const s of sides){
      b.quad(p(x+s*r*.701,y+.075*h,z-r*.721),p(x+s*r*.767,y+.075*h,z-r*.647),
             p(x+s*r*.767,y+.47*h,z-r*.647),p(x+s*r*.701,y+.47*h,z-r*.721),s<0?0xf0e4d2:0x5f6a73);
    }
    front(x,y+.917*h,z-r*.486,r*.149,h*.115,wine);
  }
  function kettle(x,y,z,c=0x546880,r=.33){
    lathe(x,y,z,[[0,r*.66],[.118,r*.925,c],[.267,r,c],[.379,r*.808,c],[.426,r*.704,gold],[.438,r*.65,bronze],[.481,r*.353,c],[.502,.038,gold]],14,'metal');
    ball(x,y+.539,z,.074,.051,.074,ebony);
    curve(u=>[x+r*.866*Math.cos(u*pi),y+.341+r*.977*Math.sin(u*pi),z+.031],11,.028,coal);
    for(const v of sides)ball(x+r*.878*v,y+.346,z,.048,.057,.051,gold);
    chain([[x+.729*r,y+.177,z],[x+1.13*r,y+.268,z],[x+1.311*r,y+.441,z],[x+1.556*r,y+.483,z]],[.109,.078,.048],c,8);
    beam(x+1.487*r,y+.469,z,x+1.571*r,y+.485,z,.062,gold,8);
  }
  function plinth(r=.58,h=1.05,c=ash){
    block(r*1.95,r*1.95);
    cyl(0,0,0,r,r*.89,.16,c,8,'marble');
    cyl(0,.16,0,r*.72,r*.64,h-.31,c,8,'marble');
    cyl(0,h-.15,0,r*.76,r*.96,.084,gold,8);
    cyl(0,h-.066,0,r,r,.066,c,8,'marble');
  }
  function plant(x,y,z,h=1.5,c=0x68984c){
    const r=h*.206;
    cyl(x,y,z,r*.65,r,.31*h,bronze,7,'brick');
    cyl(x,y+h*.29,z,r*1.14,r*1.14,.065*h,ochre);
    cyl(x,y+.35*h,z,r*.971,r*.979,.011,0x50392d,9);
    for(let i=0;i<11;i++){
      const a=i*2.4,dx=Math.cos(a),dz=Math.sin(a),f=(.281+rand()*.195)*h,y0=y+h*.35;
      const up=(.26+rand()*.46)*h,start=[x+dx*f*.344,y0+up*.63,z+dz*f*.344];
      beam(x,y0,z,...start,.013,0x384920,3);
      leaf(start,[x+dx*f,y0+up*.531,z+dz*f],.081*h,.115*h,i%2?c:0x488363);
      if(i%3===0)leaf(start,[x+dx*f*.39+dz*.116,y0+up,z+dz*f*.39-dx*.116],.047*h,.042*h,0x89ae59);
    }
  }
  function chest(c=walnut,w=1.25,h=.78,d=.81){
    block(w,d);
    box(0,h*.48,0,w,h*.96,d,c);
    box(0,h*.82,0,w+.039,h*.29,d+.026,c);
    // Leather binding and a shadow at the lid seam.
    box(0,h*.679,0,w+.045,.023,d+.032,ebony);
    for(const s of sides) box(s*w*.31,h*.51,0,.073,h,d+.058,bronze,'metal');
    box(0,h*.67,-d/2,.165,.149,.099,gold,'gold');
    front(0,h*.67,-d/2-.055,.04,.067,black);
    for(const s of sides){
      for(const i of [-1,0,1])front(s*w*.31,h*(.51+.312*i),-d/2-.031,.036,.036,cream);
      const X=s*(w/2+.043),r=.024;
      for(const v of sides){
        const z=d*.153*v;
        // The straps lie flush with the side of the trunk.
        const strap=(depth,height)=>p(s*(w/2+.025),h*height,depth);
        const edge=v*d*.5;
        b.quad(strap(z-.04,.61),strap(z+.04,.61),strap(z+.04,.482),strap(z-.04,.482),bronze,'metal');
        b.quad(strap(edge,.962),strap(edge-v*.088,.962),strap(edge-v*.088,.698),strap(edge,.698),bronze,'metal');
        beam(X,h*.559,z,X,h*.435,z,r,bronze,4);
      }
      beam(X,h*.436,-d*.17,X,h*.436,d*.17,r,gold,6);
    }
  }
  function mirror(c=gold,h=3.8,w=2.03,m='glass'){
    block(w,.66);
    box(0,h*.5,0,w,h,.34,walnut);
    front(0,h*.5,-.179,w-.18,h-.25,c,'gold');
    front(0,h*.5,-.189,w-.39,h-.46,id==='mirror'?0x77a4b1:0xafe1f7,m);
    trim(0,h*.5,-.196,w-.32,h-.36,bronze,.04);
    if(id==='stone'||id==='erised'){
      box(0,h-.376,-.201,w-.138,.531,.15,gold,'gold');
      front(0,h-.375,-.285,w-.227,.437,0xffffff,'sign:Еиналеж еечяр огеома сеш авон оциле шавеню авыза копя',.41);
      for(const v of sides){
        curve(t=>[v*(w*.48-t*w*.48),h-.038+.457*Math.sin(q*t),-.18],11,.059,gold,6);
        for(let i=0;i<=7;i++){
          const a=i/8;
          diamond((w*.413-a*w*.413)*v,h+.227*Math.sin(q*a),-.199,.052,.087,gold);
        }
      }
      front(0,h/2,-.195,w-.41,h-.478,0x477485,'metal');
      for(const s of sides){
        streak(.68*s,.64,-.136*s,3.861,-.205,.019,0x537f8f);
        streak(.388*s,.715,-.281*s,3.343,-.206,.009,0x4f7c8c);
        for(let j=-1;j<=1;j++){
          const x=(w*.5-.08)*s;
          beam(x, .176,-.327,x+.091*j,.095,-.518,.049,gold,6);
        }
        for(let i=0;i<12;i++)diamond(s*(w*.5-.214),.474+i*(h-1.337)/11,-.207,.059,.093,gold);
      }
      arc(0,h,-.061,.289,gold,.061);
    }
    for (const s of sides){
      cyl(s*(w*.5-.09),0,-.192,.092,.092,h+.077,c,7,'gold');
      cyl(s*(w*.5-.09),h+.067,-.192,.101,.009,.339,c);
      box(s*(w*.5-.09),.111,-.118,.27,.22,.646,c,'gold');
    }
    cyl(0,h+.03,0,.19,.03,.31,c);
  }
  // A continuous gathered curtain on each side of the post. The cloth fans
  // out from a narrow braided tie and turns round the corner at the bed end.
  function bedCurtain(x,z,side,end){
    const edge=(i,y,width,gather,drop=0)=>{
      const u=i/10,t=u*1.55;
      const ripple=(.019+.017*gather)*Math.cos(i*pi*.833),r=y>2?.048:.091;
      return p(x+side*(r+ripple-.61*width*Math.max(0,t-1)**2*2.75),
        y-drop*Math.sin(u*pi)**2,z+end*(r-width*Math.max(0,.88-t)-ripple*Math.min(1,t)));
    };
    const rows=[[2.926,.79,1],[1.395,.214,0],[1.313,.214,0],[.312,.532,.84,.05]];
    for(let j=0;j<3;j++)for(let i=0;i<10;i++){
      const a=rows[j],d=rows[j+1];
      const k=.86+.22*Math.sin((i+.5)*pi*.833);
      strip([edge(i,...a),edge(i+1,...a),edge(i+1,...d),edge(i,...d)],j===1?'metal':'cloth',i/10,1/10,j===1?gold:wine,k);
    }
    const X=x+side*.093,Z=z+end*.142;
    beam(X,1.358,Z,X,1.206,Z,.012,gold,5);
    lathe(X,1.022,Z,[[0,.044],[.119,.014,ochre],[.145,.032,gold],[.184,.009,bronze]],6);
  }
  function bed(w=1.37,hospital=false){
    const c=hospital?0x8fa4b2:walnut,f=hospital?0xcfdeea:wine;
    block(w,2.38);
    box(0,.35,0,w,.25,2.29,c,hospital?'metal':'oak');
    box(0,.54,0,w-.05,.22,2.29,cream,'cloth');
    box(0,.675,-.287,w+.04,.153,1.74,f,'cloth');
    ball(0,.741,.842,w*.42,.139,.287,0xfff5de,10);
    flat(0,.755,-.374,w-.064,1.423,f,'quilt',0,1,1.21);
    flat(0,.759,-.865,w+.023,.135,hospital?0x94b8bf:0xffbd83,'woodcut');
    if(!hospital){
      for(const side of sides){
        at(side*(w*.5+.081),0,side*q,()=>clothValance(2.404,2.931,0,.403,wine));
      }
      front(0,2.935,-1.226,w+.179,.117,0xffe8c8,'woodcut');
    }
    for(const s of sides) for(const d of sides){
      const x=s*(w/2-.04), z=d*1.128;
      if(hospital)box(x,.46,z,.082,.92,.082,c,'metal');
      else {
        box(x,1.488,z,.084,2.976,.084,walnut);
        lathe(x,2.997,z,[[0,.085],[.042,.058,bronze],[.099,.076,gold],[.196,.003,bronze]],7);
        bedCurtain(x,z,s,d);
      }
    }
    for(const v of sides){
      flat(0,.754,v*.08+.48,w-.048,.026,hospital?0x7d95ae:ochre);
      // Rounded over the mattress, with uneven creases along the lower hem.
      const hem=(i,fold)=>{
        const z=.557-i*1.699/16,r=Math.sin(i*1.85+v);
        return p(v*(w*.5+.02+fold*(.031+.028*r)),.751-fold*(.422+.021*r),z);
      };
      for(let j=0;j<16;j++){
        const k=.858+.157*Math.cos((j+.5)*1.85+v);
        b.face(hem(j,0),hem(j+1,0),hem(j+1,.94),hem(j,.94),f,'cloth',0,.083,1,k);
        b.face(hem(j,.94),hem(j+1,.94),hem(j+1,1),hem(j,1),hospital?0xb6c9d4:bronze,'cloth',0,.083,.06,k);
      }
    }
    if(!hospital){
      box(0,2.928,0,w+.16,.14,2.43,wine,'cloth');
      clothValance(w+.137,2.919,-1.223,.342,wine);
      front(0,2.884,-1.219,w+.16,.047,gold);
      box(0,1,1.12,w-.045,.919,.137,walnut);
      trim(0,.978,1.045,w-.201,.619,gold);
    }else for(const s of sides){
      box(0,.897,s*1.128,w,.069,.09,c,'metal');
      for(let j=-3;j<=3;j++)cyl(j*w*.109,.37,s*1.128,.021,.022,.51,c,5);
      for(const v of sides)ball(v*(w*.5-.04),.959,s*1.128,.057,.067,.057,bronze,5);
    }
    flat(0,.756,-.782,w+.038,.083,hospital?indigo:gold);
  }
  function banner(x,y,z,w,h,c=wine,stitch=gold){
    // Split hem with a stitched diamond motif.
    box(x,y+h*.5,z,w+.19,.053,.062,bronze,'metal');
    for(const s of sides){
      b.quad(p(x,y+h*.49,z),p(x+w*.5*s,y+h*.49,z),p(x+w*.5*s,y-h*.5,z),p(x,y-h*.39,z),c,'cloth');
      front(x+s*w*.449,y,z-.018,.024,h*.952,stitch);
      front(x+s*w*.41,y+.033,z-.018,.012,h*.91,stitch);
    }
    function lozenge(w,h,d,col) {
      b.quad(p(x,y+h,z-d),p(x+w,y,z-d),p(x,y-h,z-d),p(x-w,y,z-d),col,'cloth');
    }
    lozenge(w*.351,w*.598,.021,stitch);lozenge(w*.311,w*.528,.032,c);lozenge(w*.115,w*.224,.046,stitch);
    for(const v of sides){
      for(let i=0;i<3;i++)front(x+v*w*.385,y+h*(.306-.31*i),z-.06,.023,.127,stitch);
      for(let i=0;i<4;i++){
        const a=x+v*w*(.467-i*.061);
        const bottom=y-h*(.493-i*.0134);
        b.quad(p(a-.026,bottom,z),p(a+.026,bottom,z),p(a+.014,bottom-.141,z-.022),p(a-.022,bottom-.163,z-.015),stitch);
      }
      cyl(x+v*w*.49,y+h/2-.075,z,.044,.067,.141,stitch,5);
    }
  }
  function lamp(x,z,h,c=0xffbc53){
    cyl(x,h+.36,z,.014,.014,6.13-h,bronze,5);
    if(id==='slytherin'||id==='filch')for(let j=0;j<11;j++){
      const y=h+.437+j*.123;
      for(const s of sides)beam(x+s*.031,y,z,x+s*.031,y+.117,z,.013,bronze,3);
    }
    // The lead came and front-lit glass are a single painted panel per side.
    // Open revolved profiles avoid the hidden caps of stacked solid cylinders.
    const n=8,edge=(i,r,y)=>p(x+r*Math.sin(i*tau/n),h+y,z+r*Math.cos(i*tau/n));
    for(let j=0;j<n;j++){
      b.face(edge(j,.165,.223),edge(j+1,.165,.223),edge(j+1,.214,-.225),edge(j,.214,-.225),c,'lancetGlass',1,1,1,.97+.12*Math.cos((j+.5)*tau/n));
    }
    lathe(x,h,z,[[-.435,0],[-.373,.064,gold],[-.279,.184,walnut],[-.254,.236,bronze],[-.229,.236,gold],[-.219,.207,bronze]],8);
    lathe(x,h,z,[[.216,.158],[.231,.223,gold],[.246,.222,bronze],[.279,.141,0x85421d],[.367,.052,bronze],[.406,.047,gold],[.428,0,bronze]],8);
    glow(x,h,z,.72,c,.62);
  }
  function arc(x,y,z,r,c=bronze,w=.054){
    for(let j=0;j<18;j++){
      const a=tau*j/18,a1=tau*(j+1)/18;
      b.quad(p(x+r*Math.cos(a),y+r*Math.sin(a),z),p(x+r*Math.cos(a1),y+r*Math.sin(a1),z),
             p(x+(r-w)*Math.cos(a1),y+(r-w)*Math.sin(a1),z),p(x+(r-w)*Math.cos(a),y+(r-w)*Math.sin(a),z),c,'gold');
    }
  }
  function orrery(){
    plinth(.58,.93,0x635456);
    cyl(0,.93,0,.093,.053,.86,bronze);
    ball(0,1.79,0,.377,.377,.377,0xffce71,8,1);glow(0,1.79,0,.85,0xffce71,.46);
    for(let j=0;j<3;j++){
      const r=.551+.182*j;
      at(0,0,j*1.093,()=>{
        arc(0,1.791,0,r,gold,.034);
        ball(Math.cos(j*1.91+.24)*r,1.79+Math.sin(j*1.91+.24)*r,0,.121,.121,.121,[indigo,teal,bronze][j],6);
      });
    }
  }
  function telescope(){
    block(1.38,1.38);
    for (let a=0;a<3;a++){
      const x=Math.sin(a*tau/3)*.71,z=Math.cos(a*tau/3)*.71;
      beam(x,0,z,0,1.48,0,.051,chestnut);
      beam(x,.011,z,x*.923,.117,z*.923,.063,bronze);
      beam(x*.557,.657,z*.557,0,.697,0,.018,bronze);
    }
    ball(0,1.51,0,.127,.127,.127,bronze);
    beam(0,1.28,-.78,0,2.06,.852,.128,bronze,8);
    beam(0,1.55,-.214,0,2.223,1.172,.157,0x23344c,9);
    beam(0,2.107,.914,0,2.255,1.23,.191,gold,9);
    beam(0,1.191,-.954,0,1.31,-.706,.064,gold,7);
    beam(0,2.246,1.23,0,2.26,1.26,.148,0x78addb,8);
    for(const v of sides)beam(.127*v,1.493,0,.222*v,1.494,0,.067,gold,9);
    beam(0,1.174,-.993,0,1.198,-.942,.079,coal,9);
    for(let j=0;j<12;j++){
      const point=i=>p(.151*Math.sin(i*tau/12),2.263+.133*Math.cos(i*tau/12),1.267-.066*Math.cos(i*tau/12));
      b.face(point(j),point(j+1),p(0,2.268,1.277),null,0x284457);
    }
    for(let i=0;i<3;i++){
      let z=-.23+i*.44,y=1.55+i*.216;
      beam(0,y,z,0,y+.023,z+.043,.17,bronze,8);
    }
  }
  // Loft elliptical sections with a continuous key light around the profile.
  // This stays in the static room mesh. No per-frame work or texture changes.
  function loft(point,profile,n,m=''){
    let bottom,previous;
    for(const row of profile){
      const [h,w,d,tint,x=0,z=0]=row;
      const top=Array.from({length:n},(_,j)=>point(x+w*Math.sin(j*tau/n),h,z-d*Math.cos(j*tau/n)));
      if(bottom)for(let i=0;i<n;i++){
        const j=(i+1)%n,start=b.raw.length;
        if(!w)b.face(bottom[i],bottom[j],top[0],null,tint,m,0,.24,.24);
        else if(!previous[1])b.face(top[i],top[j],bottom[0],null,tint,m,0,.24,.24);
        else b.face(top[i],top[j],bottom[j],bottom[i],tint,m,0,.24,.24);
        if(b.raw.length===start)continue;
        for(let u=start,k=0;u<b.raw.length;u+=10,k++){
          const phase=(k===1||k===2&&w&&previous[1]?j:i)*tau/n;
          const key=.88+.129*Math.cos(phase+.67)+.11*Math.pow(Math.max(0,Math.cos(phase+.77)),8);
          for(let v=5;v<8;v++)b.raw[u+v]*=key;
        }
      }
      bottom=top;previous=row;
    }
  }
  let birdNumber=0;
  function owl(x,y,z,c=0xb48262){
    const bird=birdNumber++,cast=id==='eagle';
    const pose=(bird*7+Math.round(Math.abs(ox+oz)))%11;
    const asleep=!cast&&(id==='owlery'?pose%3!==0:pose===1);
    const tuft=!cast&&pose%4===0;
    const light=cast?0xf1bf72:c===marble?0xf7e5c3:c===ash?0xd8d2b8:0xe9bf8c;
    const deep=cast?0x6c391c:c===marble?0x8f7b64:c===ash?0x4b4446:0x532d28;
    const scale=cast?1.17:.88+.021*pose;
    const turn=cast?0:(pose-5)*.094,cant=cast?0:(asleep?-.16:.058)*(pose%2?1:-1);
    const body=(u,h,d)=>p(x+scale*u,y+scale*h,z+scale*d);
    const head=(u,h,d)=>{
      const v=u*Math.cos(cant)-h*Math.sin(cant);
      return body(v*Math.cos(turn)+d*Math.sin(turn),.48+(asleep?-.034:0)+h*Math.cos(cant)+u*Math.sin(cant),
            -.018+d*Math.cos(turn)-v*Math.sin(turn));
    };
    loft(body,[[.033,0,0],[.077,.104,.111,c,0,.033],[.2,.164,.151,c,0,.018],
      [.32,.161,.131,c],[.407,.106,.101,c]],10);
    loft(head,[[-.123,.067,.065],[-.081,.151,.135,c],[.012,.182,.161,c],[.082,.164,.137,c],
      [.123,.097,.09,c],[.134,0,0,c]],12);
    // Two nested facial discs turn and tilt with the head. Their outer rims
    // wrap onto the cheeks. The eyes on the sleeping birds have arched lids.
    for(const s of sides){
      const edge=(j,r,d)=>{
        const a=j*tau/12,u=.076+Math.sin(a)*r;
        return head(u*s,.004+r*1.09*Math.cos(a),d+u*u*2.16);
      };
      for(let i=0;i<12;i++){
        const j=i+1;
        b.quad(edge(i,.086,-.145),edge(j,.086,-.145),edge(j,.072,-.18),edge(i,.072,-.18),i<4?deep:c);
        b.face(edge(i,.072,-.18),edge(j,.072,-.18),head(.076*s,.004,-.177),null,light);
        if(!asleep){
          b.quad(edge(i,.043,-.189),edge(j,.043,-.189),edge(j,.026,-.195),edge(i,.026,-.195),cast?gold:0xe49a2c);
          b.face(edge(i,.026,-.195),edge(j,.026,-.195),head(.076*s,.004,-.187),null,cast?ebony:0x16161e);
        }
      }
      if(asleep){
        const arc=(t,h)=>head(s*(.037+t*.079),h-.011*Math.sin(t*pi),-.188+(.037+t*.079)**2*2.16);
        for(let j=0;j<6;j++)b.quad(arc(j/6,.003),arc((j+1)/6,.003),arc((j+1)/6,-.004),arc(j/6,-.004),deep);
      }else b.quad(head(s*.061,.018,-.193),head(s*.071,.021,-.19),head(s*.077,.009,-.188),head(s*.065,.007,-.192),0xfff7d9);
      if(tuft)for(let j=0;j<3;j++)b.face(head(s*(.055+.019*j),.082,-.073),head(.16*s,.032,-.045),
                head(s*(.194-.02*j),.187-j*.016,.008),null,j%2?deep:c);
      // Overlapping primary feathers fold back over the tail rather than
      // forming a flat fan in profile. Each has its own narrow, pale bar.
      for(let j=0;j<6;j++){
        const u=j/5,v=.067+.014*j;
        const tip=body(s*(.125-u*.045),.052-.02*u,.113+.132*u);
        const root=body(s*.116,.361-v*.34,-.115+.202*u);
        const ridge=body(s*(.198-.028*u),.268,-.101+.229*u);
        const lap=body(s*(.169-.026*u),.18,-.014+.201*u);
        b.face(root,ridge,tip,null,j%2?c:deep);
        b.face(root,lap,tip,null,j%2?deep:c);
        b.face(ridge,body(s*(.202-.028*u),.241,-.075+.223*u),lap,null,j%2?light:c);
      }
      // Gripping toes and a pair of tapering tarses.
      for(let j=-1;j<=1;j++){
        const k=.057*s+.016*j;
        b.quad(body(k-.008,.032,-.015),body(k+.008,.032,-.015),
               body(k+.013+j*.011,.006,-.084),body(k-.006+j*.011,.006,-.084),ochre);
        b.face(body(k-.006+j*.011,.006,-.084),body(k+.013+j*.011,.006,-.084),
               body(k+.018*j,.001,-.107),null,deep);
      }
      b.quad(body(.035*s,.009,-.042),body(.077*s,.009,-.042),body(.094*s,.093,.004),body(.048*s,.095,.004),bronze);
      const beak=head(0,-.026,-.225);
      b.face(head(s*.029,-.016,-.169),head(0,.019,-.174),beak,null,s<0?gold:ochre);
      b.face(head(s*.029,-.016,-.169),head(0,-.081,-.197),beak,null,s<0?ochre:bronze);
    }
    for(let j=0;j<4;j++){
      const h=.31-.043*j,n=j%2?3:4;
      for(let i=0;i<n;i++){
        const u=(i-(n-1)*.5)*.05;
        const tick=(d,v)=>{
          const a=u+d,w=h+v+u*u*1.8;
          return body(a,w,-.144+a*a*3.33+Math.max(0,.2-w)*.422);
        };
        for(const s of sides)b.quad(tick(0,-.01),tick(.021*s,0),tick(.016*s,-.012),tick(0,-.024),j%2?deep:light);
      }
    }
  }
  // IV. Fawkes has a curved bill, gold tail and scarlet plumage. No reuse of the owl mesh.
  function phoenix(){
    block(.842,.791);
    lathe(0,0,0,[[0,.357],[.089,.339,bronze],[.184,.127,gold],[.307,.067,bronze],[1.432,.041,gold],[1.493,.083,bronze]],10);
    beam(-.588,1.512,0,.588,1.512,0,.059,gold,9);
    for(const s of sides){
      ball(s*.589,1.511,0,.084,.083,.083,bronze);
      beam(s*.11,1.524,0,s*.113,1.741,.042,.037,gold);
      for(let i=0;i<3;i++)beam(s*.109+(i-1)*.052,1.582,.038,s*.123+(i-1)*.052,1.498,-.075,.014,ochre);
    }
    const red=0xbe2621,amber=0xff973a,lemon=0xffea6e;
    ball(0,1.871,.069,.264,.316,.389,red,11);
    chain([[0,1.9,-.04],[0,2.178,-.217],[-.034,2.361,-.183]],[.144,.118],red,9);
    ball(-.031,2.392,-.201,.142,.146,.183,red,11);
    chain([[-.031,2.384,-.334],[-.043,2.369,-.483],[-.034,2.3,-.519]],[.055,.03],gold,7);
    for(const s of sides){
      ball(-.031+s*.088,2.414,-.329,.032,.042,.032,lemon);
      ball(-.031+s*.089,2.412,-.341,.029,.032,.032,black);
      for(let j=0;j<16;j++){
        const y=2.094-j*.022,z=-.158+j*.013;
        const x=s*(.204-.068*Math.cos(pi*j/16));
        b.quad(p(.133*s,y,z),p(x,y+.071,z+.192),p(.146*s,y-.226,.807-j*.021),p(.285*s,y-.153,z+.092),[red,0xde4923,0xe65727,amber][j%4]);
      }
      for(let j=0;j<4;j++)leaf([-.033,2.456,-.126],[-.069+s*j*.024,2.689-j*.047,.028+j*.064],.033,.057,j%2?red:lemon,'cloth');
    }
    for(let j=-5;j<=5;j++){
      const plume=(u,v)=>p((.606+j*.078)*u+.136*Math.sin(u*pi)+v*.054,1.937-(1.469-.047*Math.abs(j))*u*u,
        .176+(.617+j*.044)*Math.sin(u*2.751));
      for(let i=0;i<10;i++){
        const a=i/10,d=(i+1)/10;
        b.quad(plume(a,-1),plume(d,-1),plume(d,1),plume(a,1),i<3?red:j%2?lemon:amber,'cloth',.23);
      }
    }
    glow(0,1.984,.137,.754,0xff7024,.319);
  }
  function owlStand(n=2){
    block(2.97,.54);
    for(const s of sides) box(s*1.397,1.831,0,.138,3.66,.155,walnut);
    for(let j=0;j<4;j++){
      const h=.568+j*.967;
      box(0,h,0,3,.11,.57,chestnut);
      box(0,h-.105,0,.14,.115,.205,gold,'metal');
      for(let i=0;i<n;i++){
        const x=(i-(n-1)*.5)*1.204+(rand()-.5)*.31;
        if((j+i)%3===0){
          box(x,h+.213,0,.451,.292,.411,parchment,'paper');
          box(x,h+.219,0,.06,.303,.432,pick(cloth),'cloth');
        }else owl(x,h+.058,0,pick([marble,ash,chestnut]));
      }
    }
  }
  let standNumber=0;
  function knight(){
    block(1,1);
    const serial=standNumber++,kind=(serial+(id==='third'?1:id==='shortcut'?2:0))%4;
    const mirror=serial>=4?-1:1;
    const bright=[0xe3d8bd,0xc6d7e2,0xbabdd0,0xe2c690][kind];
    const steel=[0x88909a,0x63788b,0x77748a,0x9e8571][kind];
    const accent=[wine,teal,indigo,ochre][kind],edge=kind===1?silver:gold;
    const yawOffset=mirror*[-.14,.214,-.31,.08][kind],lean=mirror*[-.018,.013,.026,-.012][kind];
    const point=(u,h,d)=>p(u+lean*(h-1),h,d);
    const head=(u,h,d)=>point(u*Math.cos(yawOffset)+d*Math.sin(yawOffset),h,d*Math.cos(yawOffset)-u*Math.sin(yawOffset));
    // The four museum sets have different head turns, breast profiles,
    // shoulders, surcoats and plumes. Their stone plinths keep the same footprint.
    lathe(0,0,0,[[0,.526],[.054,.526,ash],[.074,.476,bright],[.21,.461,slate],[.243,.453,ash],[.243,0,ash]],12,'stone');
    for(const s of sides) {
      const advance=mirror*s*([.05,-.093,.073,-.033][kind]);
      const foot=(x,y,z)=>p(s*.198+x,y,z+advance);
      loft(foot,[[.244,.103,.176,null,0,-.049],[.278,.117,.192,steel,0,-.056],
        [.32,.109,.167,bright,0,-.065],[.401,.081,.086,steel,0,.012]],8,'metal');
      const leg=(u,h,d)=>p(s*(.217-.052*(h-.31))+u,h,d+advance*(1.2-h));
      loft(leg,[[.351,.078,.079],[.555,.092,.092,steel],[.689,.106,.103,bright],
        [.726,.115,.136,edge,0,-.02],[.801,.128,.151,bright,0,-.037],
        [.869,.111,.119,steel],[1.08,.14,.13,steel]],8,'metal');
      const raise=s===mirror?(kind%2?.065:.006):-.018;
      const arm=(u,h,d)=>point(s*(.389-.033*(h-1))+u,h+raise,d-(1.42-h)*(.24+.08*(kind%2)));
      loft(arm,[[.923,0,0],[1.023,.073,.087,steel],[1.112,.087,.089,bright],
        [1.15,.095,.092,edge],[1.327,.082,.083,steel],[1.414,.108,.099,bright],
        [1.555,.09,.084,steel]],8,'metal');
      const shoulder=(u,h,d)=>point(s*.351+u,h+raise,d-.035);
      const w=.145+.008*kind;
      loft(shoulder,[[1.408,w,.143],[1.43,w+.014,.164,edge],[1.536,w-.018,.137,steel],
        [1.534,w+.01,.175,edge],[1.617,w-.009,.151,bright],[1.67,.082,.08,steel],
        [1.68,0,0,edge]],10,'metal');
    }
    // The shallow central ridge is interrupted by a raised gold collar.
    loft(point,[[.93,.267,.178],[1.007,.283,.213,steel],[1.103,.241,.165,steel],
      [1.138,.247,.171,edge],[1.352,.283,.236,steel],[1.511,.327,.244,bright],
      [1.602,.292,.198,steel],[1.644,.167,.143,bright],[1.674,.159,.15,edge],
      [1.727,.12,.118,steel]],12,'metal');
    for(const s of sides){
      b.quad(point(0,1.376,-.247),point(.216*s,1.517,-.208),point(s*.201,1.539,-.213),point(0,1.401,-.258),edge);
      b.face(point(0,1.397,-.257),point(.056*s,1.488,-.255),point(0,1.607,-.218),null,s>0?bright:edge);
    }
    const clothPoint=(k,v)=>{
      const f=k/8-.5;
      return point(f*(.438-.075*v),1.177-v*(.586-Math.abs(f)*.221),-.232-.069*v+.012*Math.sin(k*1.69));
    };
    for(let k=0;k<8;k++){
      strip([clothPoint(k,0),clothPoint(k+1,0),clothPoint(k+1,1),clothPoint(k,1)],'livery',
        kind*.25+.002+k*.03075,.03075,0xffffff,.99+.105*Math.cos(k*1.69));
    }
    const dome=[.113,.055,.171,.084][kind];
    loft(head,[[1.682,.099,.105],[1.738,.166,.171,steel],[1.875,.191,.196,bright],
      [2.002,.197,.203,steel],[2.028,.206,.214,edge],[2.079,.193,.193,bright],
      [2.122,.144,.134,steel],[2.122+dome,0,0,bright]],12,'metal');
    // Curved open visor and concentric lip. The black interior remains
    // recessed behind the ridge at every turn of the display.
    const mask=(j,y,r)=>head(r*Math.sin(j*.198),y,r*(-Math.cos(j*.198))-.01);
    for(let j=-5;j<5;j++){
      for(const [y,r,Y,R,col] of [[1.763,.172,1.877,.228,steel],[1.877,.228,1.898,.231,edge],
          [1.898,.215,1.968,.216,0x141927],[1.968,.229,1.986,.231,edge],[1.986,.231,2.024,.217,bright]]){
        b.quad(mask(j,y,r),mask(j+1,y,r),mask(j+1,Y,R),mask(j,Y,R),col);
      }
      if(j%2===0)b.quad(mask(j,1.793,.194),mask(j+.27,1.793,.194),mask(j+.27,1.865,.23),mask(j,1.865,.23),coal);
    }
    for(const s of sides){
      b.face(head(0,2.012,-.253),head(s*.035,1.981,-.242),head(0,1.867,-.255),null,s>0?edge:bright);
      for(let k=0;k<6;k++){
        const stud=i=>head(s*.199,1.951+.041*Math.cos(i*pi/3),.041*Math.sin(i*pi/3));
        b.face(stud(k),stud(k+1),head(s*.211,1.951,0),null,k%2?bright:edge);
      }
    }
    const plume=(t,k)=>{
      const spread=(.071+.015*kind)*Math.sin(pi*t);
      return head(k*spread+.092*mirror*t*t,2.119+dome+.319*Math.sin(t*2.61)+.098*t-k*spread*.17,
                  t*(.252+.039*kind)-.091*Math.sin(2*t*pi));
    };
    for(let j=0;j<9;j++)for(const s of sides){
      const lo=j/9,hi=(j+1)/9;
      b.face(plume(lo,0),plume(hi,0),plume(j===8?lo:hi,s),j===0||j===8?null:plume(lo,s),accent,'cloth',0,.13,.4,s>0?1.25:.8);
    }
  }
  // Freestanding carvings use the same pedestal footprint as the old busts.
  // Build the shoulders, neck and head from continuous sections, then cut
  // shadows under the brows, lip and mantle. No per-frame skinning.
  function bust(c=marble,kind='lady'){
    const old=kind==='witch',dragon=kind==='dragon';
    const shadow=c===marble?0x918576:c===slate?0x41485d:0x5b5151;
    const edge=c===marble?0xffebc6:c===slate?0x949eac:0xc1b4a8;
    lathe(0,0,0,[[0,.388],[.063,.388,shadow],[.083,.39,edge],[.119,.323,c],
      [.143,.303,c],[.175,.308,edge],[.203,.233,c],[.31,.209,shadow],
      [.333,.269,c],[.381,.279,edge],[.409,.254,c]],12,'marble');
    if(dragon){
      // Crouching stone grotesque. Faceted wings wrap behind the shoulders.
      loft(p,[[.387,.239,.227],[.493,.327,.253,c],[.758,.371,.291,c],
        [.969,.349,.271,c],[1.124,.243,.206,c,0,.046],[1.248,.222,.21,shadow]],11,'marble');
      for(let i=0;i<4;i++){
        const y=.55+i*.133,z=i===0?-.239:i===3?-.251:-.285;
        for(const s of sides)b.face(p(0,y-.066,z-.033),p(.215*s,y+.033,z+.045),
          p(.186*s,y+.071,z+.033),p(0,y+.022,z-.023),i%2?edge:c,'stone',0,.21,.22,s>0?.87:1);
      }
      loft(p,[[1.115,.085,.141,0,0,-.086],[1.201,.259,.269,c,0,-.058],
        [1.345,.323,.297,c,0,-.03],[1.518,.31,.258,c],[1.66,.247,.217,c,0,.03],
        [1.742,.109,.122,edge],[1.768,0,0,c]],12,'marble');
      loft(p,[[1.091,.056,.084,0,0,-.387],[1.142,.179,.158,c,0,-.389],
        [1.175,.207,.193,shadow,0,-.384],[1.211,.207,.203,0x302b30,0,-.38],
        [1.306,.226,.219,c,0,-.369],[1.344,.181,.162,edge,0,-.359],
        [1.444,.109,.09,c,0,-.27]],10,'stone');
      for(const s of sides){
        const wing=(x,y,z)=>p(s*x,y,z);
        loft(wing,[[1.565,.148,.13,0,.19,.031],[1.742,.097,.113,c,.243,.076],
          [1.888,.053,.065,edge,.292,.176],[2.003,0,0,c,.278,.305]],7,'stone');
        // Raised brow, dark sockets and narrow, luminous mineral inlays.
        ball(s*.174,1.428,-.259,.093,.069,.051,shadow,7);
        ball(s*.174,1.423,-.298,.055,.029,.024,0x86d6b5,7,.62);
        beam(s*.071,1.453,-.317,s*.287,1.545,-.207,.051,edge,6);
        ball(s*.114,1.305,-.55,.042,.026,.021,0x44393a,6);
        cyl(s*.117,1.134,-.546,.005,.032,.112,edge,6);
        const root=wing(.263,1.012,.111),hinge=wing(.683,1.58,.179),tip=wing(1.036,1.839,.343);
        b.face(root,wing(.374,1.33,.18),hinge,null,c,'stone');
        b.face(hinge,wing(.877,1.816,.271),tip,null,edge,'stone');
        const rim=[wing(.258,.482,.241),wing(.547,.58,.436),wing(.828,.823,.477),wing(.973,1.23,.421),tip];
        for(let j=0;j<4;j++){
          const a=rim[j],d=rim[j+1],fold=a.map((x,i)=>(x+d[i])*.5+[0,.128,.047][i]);
          b.face(hinge,a,fold,null,c,'stone',0,.45,.57,.80);
          b.face(hinge,fold,d,null,shadow,'stone',0,.45,.57,1.09);
          b.beam(...hinge,...a,.026,edge,5);
        }
        b.beam(...hinge,...tip,.05,edge,6);b.beam(...root,...hinge,.055,c,6);
        loft(wing,[[.069,.078,.104,0,.382,-.287],[.159,.088,.107,c,.386,-.237],
          [.393,.099,.125,c,.429,-.101],[.487,.136,.137,edge,.444,-.065],
          [.596,.118,.144,c,.432,-.054],[.781,.134,.161,c,.353,-.061],
          [.964,.116,.132,c,.278,.013],[1.008,0,0,c,.241,.029]],8,'stone');
        ball(s*.381,.092,-.293,.124,.08,.169,c,8);
        for(let j=-1;j<=1;j++)beam(s*.385+j*.064,.091,-.358,s*.38+j*.067,.037,-.485,.029,edge,5);
      }
      return;
    }
    // A draped classical herm. The old and new stone have different veining.
    loft(p,[[.395,.248,.211],[.56,.288,.218,c],[.837,.416,.229,c],
      [.93,.464,.222,c],[1.007,.378,.194,c],[1.059,.191,.155,edge],
      [1.134,.133,.139,c],[1.313,.14,.149,shadow]],14,'marble');
    for(const s of sides){
      for(let i=0;i<3;i++){
        const x=.236+.081*i,y=1.036-.043*i;
        const a=p(x*s,y,-.136),d=p(-.074*s,.691-.088*i,-.219),k=p(.101*s,y-.065,-.248);
        b.face(a,k,d,null,i===1?c:edge,'marble',0,.39,.41);
        b.face(a,d,p(.212*s,y-.197,-.23),null,shadow,'marble',0,.38,.45);
      }
    }
    loft(p,[[1.142,.064,.066,0,0,-.099],[1.178,.113,.113,c,0,-.094],
      [1.256,.18,.179,c,0,-.048],[1.398,.216,.223,c,0,.004],
      [1.528,.218,.219,c,0,.009],[1.652,.191,.193,c,0,.013],
      [1.715,.128,.121,edge,0,.018],[1.742,0,0,c]],14,'marble');
    // Nose bridge, philtrum and two lips are cut into the same block of stone.
    for(const s of sides){
      b.face(p(0,1.471,-.215),p(s*.046,1.335,-.22),p(0,1.339,-.282),null,s<0?edge:c);
      b.face(p(s*.046,1.335,-.22),p(0,1.306,-.234),p(0,1.339,-.282),null,shadow);
      b.face(p(0,1.268,-.235),p(s*.067,1.264,-.222),p(0,1.251,-.239),null,shadow);
      b.face(p(0,1.248,-.233),p(s*.062,1.26,-.218),p(0,1.229,-.235),null,edge);
      const eye=(x,y,z)=>p(s*x,y,z);
      if(!old||s<0){
        b.face(eye(.032,1.414,-.223),eye(.095,1.443,-.222),eye(.16,1.422,-.16),eye(.092,1.394,-.223),shadow);
        b.face(eye(.044,1.414,-.226),eye(.095,1.431,-.227),eye(.148,1.418,-.175),eye(.092,1.403,-.227),edge);
        b.face(eye(.074,1.425,-.228),eye(.103,1.43,-.223),eye(.103,1.412,-.222),eye(.089,1.403,-.233),slate);
        beam(s*.037,1.464,-.212,s*.13,1.482,-.202,.015,shadow,5);
        beam(s*.13,1.482,-.202,s*.167,1.451,-.159,.014,shadow,5);
      }
      for(let i=0;i<4;i++){
        const x=.19+i*.026,z=-.116+i*.089;
        chain([[s*.134,1.643,z+.061],[s*x,1.493,z],[s*(x+.025),1.311,z-.008],
          [s*(x-.023),1.213,z+.028],[s*(x+.078),1.043,z-.079],[s*(x+.094),.921+.034*i,z-.103]],
          [.064,.059,.062,.054,.042],i%2?c:shadow,4);
      }
    }
    loft(p,[[1.036,.154,.126,0,0,.109],[1.284,.243,.161,shadow,0,.123],
      [1.592,.261,.235,shadow,0,.044],[1.708,.198,.199,c,0,.028],[1.79,0,0,c]],12,'marble');
    if(old){
      // Stone cap, leaning crown and a gathered hood.
      loft(p,[[1.572,.261,.253],[1.556,.416,.368,c],[1.598,.442,.385,shadow],
        [1.649,.287,.26,c],[1.767,.227,.201,shadow,.017,.019],
        [1.987,.091,.095,c,.095,.05],[2.09,.04,.037,c,.18,.071],[2.083,0,0,edge,.284,.097]],11,'marble');
    }else{
      lathe(0,0,0,[[1.538,.253],[1.555,.268,bronze],[1.581,.272,gold],[1.612,.25,bronze]],15);
      for(const s of sides)for(let i=0;i<3;i++){
        const x=.043+.063*i,z=-.27+.022*i;
        b.face(p(s*x,1.565,z),p(s*(x+.079),1.718-.021*i,z+.044),p(s*(x+.047),1.557,z+.057),null,gold);
      }
      diamond(0,1.591,-.276,.061,.112,gold);diamond(0,1.59,-.282,.041,.076,indigo);
    }
  }
  function statue(kind,c=marble){
    plinth(.798,.94);at(0,0,0,()=>bust(c,kind),.94);
  }
  function bathSink(mark=false){
    block(2.78,.92);
    box(0,.789,0,2.825,.161,.898,marble,'marble');
    for (const s of sides){
      box(s*.977,.389,0,.216,.786,.688,ash,'marble');
      const x=s*.692;
      cyl(x,.869,-.02,.311,.393,.175,marble,10,'marble');
      cyl(x,1.043,-.02,.351,.351,.014,0xa1b7c7,10,'water');
      cyl(x,.841,.357,.045,.045,.458,bronze,6);
      beam(x,1.282,.354,x,1.282,.061,.046,bronze,6);
      cyl(x,1.223,.058,.062,.062,.081,bronze,6);
      beam(x-.125,1.136,.357,x+.125,1.136,.357,.029,bronze);
      for(const v of sides)cyl(x+.11*v,1.133,.356,.019,.017,.071,gold,6);
      if(mark&&s===-1){
        front(x,1.258,-.006,.088,.073,gold);
        for(let j=0;j<9;j++)streak(x+.014*Math.sin(j),1.227+j*.007,x+.014*Math.sin(j+1),1.234+j*.007,-.011,.003,0x252e1f);
        diamond(x+.009,1.292,-.014,.009,.011,0x252e1f);
      }
      if(s<0)continue;
      const fracture=[[-.76,.45],[-.715,.125],[-.817,-.067],[-.69,-.39],[-.721,-.65]];
      for(let j=0;j<4;j++){
        const [u,v]=fracture[j],[a,t]=fracture[j+1];streak(u,1.996+v,a,1.996+t,.214,.007,0x394851);
      }
    }
    box(0,1.982,.291,2.74,1.44,.111,slate,'metal');
    front(0,1.982,.228,2.64,1.334,silver,'glass');
    trim(0,1.982,.218,2.68,1.358,bronze);
  }
  function tableMeal(d=4,ghost=false){
    desk(d,1.59,ghost?ebony:chestnut);
    flat(0,1.004,0,d,.576,ghost?0x392e51:0xfbdf9b,'cloth');
    for(let j=0;j<4;j++)for(const s of sides) {
      const x=(j-1.5)*d/4;
      cyl(x,1.009,s*.53,.169,.194,.038,ghost?silver:gold,7);
      if(s===1) cyl(x,1.052,s*.53,.113,.061,.149,ghost?0x69814e:ochre,7,'straw');
    }
  }
  function corners(fn,z=5.981,x=4.54){
    for(const s of sides) at(x*s,z,0,()=>fn(s));
  }
  function walls(fn,z=0,x=6.12){
    for(const s of sides) at(s*x,z,s*q,()=>fn(s));
  }
  function workbench(x,z,a,c,fn){
    at(x,z,a,()=>{
      desk(2.65,1.31,c);
      fn();
      at(.55,1.127,pi,()=>seat(wine));
    });
  }
  function openBook(x,y,z,w,a=0,c=wine){
    at(x,z,a,()=>{
      box(0,.023,0,w,.046,w*.68,c,'cloth');
      // The paper curves up to the outer corners and dips at the spine.
      for(const sign of sides){
        const edge=w*.468*sign;
        const page=(u,v,h=0)=>p(u*edge,.062+h+w*.103*Math.sin(u*2.6),v*w*.313);
        const bends=w>.74?8:w>.62?6:4;
        for(let j=0;j<bends;j++){
          const v=j/bends,u=(j+1)/bends;
          const offset=id==='charms'||id==='transfiguration'||id==='potions'||id==='gryffindor'?.5:0;
          const uv=n=>offset+.25+sign*(.002+.245*n);
          strip([page(v,1),page(u,1),page(u,-1),page(v,-1)],'folioArt',uv(v),uv(u)-uv(v),0xfff4e6,j?.985:.855);
          b.quad(page(v,-1),page(u,-1),p(u*edge,.048,-w*.313),p(v*edge,.048,-w*.313),0xbb976e,'paper');
          b.quad(page(v,1),page(u,1),p(u*edge,.048,w*.313),p(v*edge,.048,w*.313),0xbb976e,'paper');
        }
        for(let j=1;j<=3;j++)front(edge*.51,.047+j*.01,-w*.314,Math.abs(edge)*.94,.0025,parchment);
        b.quad(page(1,1),page(1,-1),p(edge,.043,-w*.313),p(edge,.043,w*.313),0xb4966c,'paper');
      }
      // Twill ribbon follows the gutter, folds over the fore-edge and ends
      // with two pointed tips resting on the desk.
      const ribbon=(u,v,d)=>p(u*w,v,d*w);
      const folds=[[.003,.077,.221],[.003,.077,-.316],[-.006,.05,-.349],[-.009,.009,-.355],[-.011,.007,-.397]];
      for(let j=1;j<folds.length;j++){
        const [x,h,z]=folds[j-1],[X,H,Z]=folds[j];
        b.quad(ribbon(x-.019,h,z),ribbon(x+.019,h,z),ribbon(X+.019,H,Z),ribbon(X-.019,H,Z),j===2?0x85212e:0xc2303d,'cloth');
      }
      const tip=ribbon(-.011,.007,-.416),L=ribbon(-.03,.007,-.397),R=ribbon(.008,.007,-.397);
      b.face(L,R,tip,null,wine);
      b.face(L,tip,ribbon(-.03,.007,-.447),null,wine);
      b.face(tip,R,ribbon(.008,.007,-.447),null,wine);
    },y);
  }
  function ladder(x,h,w=.707){
    // Two rails lean on the upper gallery, with a brass guide.
    block(w+.176,1.166,x,-.886);
    for(const s of sides){
      beam(x+s*w*.5,.032,-1.418,x+s*w*.5,h,-.337,.057,chestnut,5);
      beam(x+s*w*.5,.018,-1.418,x+s*w*.5,.182,-1.375,.071,bronze,4);
    }
    for(let k=1;k<10;k++) {
      const v=k/10;
      beam(x-w*.5,v*h,-1.418+v*1.081,x+w*.5,v*h,-1.418+v*1.081,.058,k%2?0xa75d35:0xb87a43,4);
    }
    beam(x-w*.68,h-.044,-.316,x+w*.68,h-.044,-.316,.068,gold,6);
  }
  function apothecary(){
    // Cabinet depth, the light-catching shoulder and cork of each stoppered bottle
    // remain visible from the middle aisle and from the neighbouring workbench.
    block(3.266,.775);
    box(0,1.929,.183,3.149,3.856,.316,0x30251e);
    for(const s of sides)box(s*1.51,1.926,-.121,.155,3.851,.721,walnut);
    for(let j=0;j<6;j++){
      const y=.175+j*.704;
      rail(0,y,-.011,3.098,.098,.507,chestnut,0xcf9254);
      if(j===5)break;
      for(let i=0;i<7;i++){
        const x=(i-3)*.395,dy=y+.049;
        const h=.342+rand()*.239,w=.218+rand()*.079,top=dy+.72*h;
        const c=pick([0x609186,0x9e653d,0x6f878a,0x6b8971,0x7a4648,0x6c788e]);
        const z=-.301-rand()*.089;
        front(x,dy+.34*h,z,w,h*.68,c);
        b.quad(p(x-w*.176,dy+.894*h,z),p(x+w*.176,dy+.894*h,z),p(x+w*.5,dy+.67*h,z),p(x-w*.5,dy+.67*h,z),c);
        front(x,dy+h*.94,z,w*.393,.117*h,0xd2a36b);
        front(x,dy+h*.36,z-.009,w*.72,h*.219,parchment,'paper');
        front(x-w*.36,dy+.36*h,z-.016,.014,h*.568,0xb8cec1);
        b.quad(p(x+w*.5,top,z),p(x+w*.5,top,-.042),p(x+w*.5,dy,-.042),p(x+w*.5,dy,z),0x55413c);
      }
    }
    rail(0,3.828,-.022,3.289,.141,.515,walnut,gold);
  }
  function decoction(i){
    // Iron kettle suspended in a chased copper stand, lid off.
    const x=.504,liquid=[0x63d7bc,0xce84cc,0xcc954d,0x579ee6,0x76c77a,0xe0786f][i];
    for(let k=0;k<3;k++){
      const a=tau*k/3;
      beam(x+Math.sin(a)*.34,1,.334*Math.cos(a),x+Math.sin(a)*.212,1.299,.212*Math.cos(a),.027,bronze,4);
    }
    cyl(x,1.003,0,.221,.058,.159,0xff812a,5,'',1);
    glow(x,1.122,-.1,.32,0xfb761e,.44);
    cyl(x,1.144,0,.202,.348,.162,0x47516b,8,'metal');
    cyl(x,1.306,0,.348,.301,.161,0x394449,8,'metal');
    cyl(x,1.466,0,.327,.327,.048,bronze,8);
    cyl(x,1.517,0,.285,.28,.008,liquid,8,'',1);
    glow(x,1.564,0,.334,liquid,.317);
    // One sweeping handle, built along an arc.
    const handle=a=>[x+.345*Math.cos(a),1.42+.326*Math.sin(a),Math.sin(a)*.086];
    for(let j=0;j<6;j++)beam(...handle(j*pi/6),...handle((j+1)*pi/6),.018,bronze,3);
    beam(x+.068,1.54,-.153,x+.423,1.898,-.194,.023,0x998470);
    bottle(-.749,1,.073,pick(gem),.31+rand()*.17);
    const grain=.092+.011*(i%3);
    // A pestle and mortar, curled herb strips and a folded reagent packet.
    lathe(-.337,1,-.124,[[0,.093],[.033,.106,bronze],[.145,.154,marble],[.162,.152,ash],[.158,.128,cream],[.052,.046,ash]],8);
    beam(-.339,1.05,-.139,-.478,1.264,-.245,.037,marble,7);
    for(let j=0;j<4;j++){
      const x=-.303-.041*j,z=.178+.037*Math.cos(i+j);
      leaf([x,1.013,z],[x-grain,1.033,z+.187],.044,.034,j%2?0x609336:0x879755);
    }
    for(const sign of sides){
      beam(x+.337*sign,1.421,0,x+.362*sign,1.421,0,.056,gold,7);
      diamond(x+.187*sign,1.334,-.289,.025,.036,bronze);
    }
    for(let j=0;j<7;j++){
      const a=j*tau/7,X=x+.157*Math.cos(a),Z=.157*Math.sin(a);
      ball(X,1.528,Z,.025,.013,.025,0xffecb6,4,1);
    }
  }
  function herbBundle(x,y,z){
    beam(x,6.341,z,x,y,z,.014,walnut);
    for(let j=0;j<14;j++){
      const a=tau*j/14,d=.127+rand()*.229,l=.354+rand()*.552,dx=Math.cos(a)*d,dz=Math.sin(a)*d;
      b.quad(p(x,y,z),p(x+dx*.31+dz*.33,y-l*.55,z+dz*.31-dx*.33),p(x+dx,y-l,z+dz),p(x+dx*.46-dz*.274,y-l*.6,z+dz*.46+dx*.274),pick([0x89834f,0x949854,0x637645,0x967047]),'leaves');
    }
    cyl(x,y-.137,z,.069,.046,.068,ochre,5);
  }
  function chalkboard(topic){
    const W=3.026,y=2.78;
    const chalk=0xebe4c9;
    block(W,.361);
    box(0,y,0,W,1.798,.157,walnut);
    front(0,y,-.088,W-.192,1.597,0x283b3b,'cloth');
    trim(0,y,-.096,W-.163,1.643,bronze,.027);
    for(const s of sides)box(s*1.285,1.276,.076,.136,2.532,.147,walnut);
    rail(0,1.932,-.083,3.04,.039,.194,chestnut,gold);
    box(.684,1.976,-.183,.173,.032,.031,cream,'');
    for(let j=0;j<4;j++) {
      for(let n=0;n<8;n++){
        const v=.103*n-.966,u=y+.427-j*.238;
        streak(v,u,v+.064,u+.068*Math.sin(j*n),-.108,.012,0xabae92);
        if((j+n)%3===0)streak(v+.04,u-.038,v+.051,u+.084,-.108,.009,0xc7ccb6);
      }
    }
    const line=(a,f,r=.013,col=chalk)=>streak(.631+a[0],y+a[1],.631+f[0],y+f[1],-.109,r,col);
    const compass=a=>[Math.sin(a)*.492,Math.cos(a)*.492];
    switch(topic){
      case 'charms':
        // A dusty swish-and-flick drawn on the professor's slate.
        for(let i=0;i<18;i++){
          const arc=j=>[-.523+j*.048,.256-.541*Math.sin(pi*j/18)];
          line(arc(i),arc(i+1));
        }
        line([.34,.256],[.161,.147]);line([.161,.147],[.553,.563]);
        for(let j=0;j<3;j++)diamond(1.106-j*.144,3.305+j*.047,-.118,.031,.072,cream);
        break;
      case 'transfiguration':
        line([-.451,.058],[-.041,.058],.022);line([.144,.058],[.542,.058],.011);
        arc(.756,2.838,-.115,.059,chalk,.016);
        line([-.386,-.136],[.354,-.136],.006);
        line([.264,-.214],[.354,-.136],.006);
        line([.264,-.046],[.354,-.136],.006);
        diamond(.196,2.838,-.116,.063,.071,0xdd815b);
        break;
      case 'history':
        for(const k of [-.492,-.213,.093,.466]) {
          line([k,.376],[k,-.417],.006);line([-.584,k],[.562,k],.006);
          diamond(.631+k,2.78+k,-.112,.037,.048,parchment);
        }
        arc(.595,y,-.114,.352,gold,.014);break;
      default:
        for(let j=0;j<5;j++)line(compass(j*tau/5),compass((j+2)*tau/5));
        arc(.631,y,-.118,.571,chalk,.018);
        break;
    }
  }
  // The shelf gallery is high enough to pass beneath, and its cutwork casts a
  // separate silhouette against the upper books. The ladder meets the oak rail.
  function stackGallery(w){
    const rare=id==='restricted';
    const c=rare?0x523733:0x87522e, metal=rare?0x9d8e73:0xd7a666;
    box(0,3.074,-.866,w+.094,.121,1.087,c);
    rail(0,3.051,-1.351,w+.089,.242,.104,walnut,metal);
    front(0,3.144,-1.461,w+.087,.021,metal);
    box(0,3.949,-1.351,w+.093,.087,.123,c);
    front(0,3.971,-1.416,w+.094,.023,metal);
    front(0,3.05,-1.462,w+.079,.139,0xffd595,'woodcut',0,3,1);
    for(let i=-4;i<=4;i++){
      const x=i*w/8;
      box(x,3.526,-1.351,.055,.829,.067,c);
      for(const s of sides)streak(x,3.848,x+s*.222,3.692,-1.377,.016,metal);
      diamond(x,3.451,-1.39,.046,.091,metal);
      if(i===-4||i===0||i===4){
        cyl(x,3.987,-1.351,.069,.023,.144,metal,5);
        beam(x,3.009,-1.337,x,2.345,-.354,.061,c,5);
        box(x,2.913,-1.283,.131,.19,.313,c);
      }
    }
    for(const i of [-3.5,-2.5,-1.5,-.5,.5,1.5,2.5,3.5]){
      const x=i*w/8;
      for(const s of sides)streak(x+s*.176,3.247,x,3.542,-1.35,.018,c);
      diamond(x,3.636,-1.37,.043,.066,metal);
    }
  }
  function readingLamp(x,z,rare){
    // Brass pedestal, green or amber glass, and a pierced conical cap.
    const color=rare?0xe39a49:0x58b58d;
    const shape=[[0,.174],[.032,.177,bronze],[.085,.067,gold],[.16,.036,bronze],
      [.471,.028,bronze],[.49,.071,gold],[.511,.066,bronze],[.56,.089,bronze]];
    lathe(x,1,z,shape,12);
    const ring=(i,y,r)=>p(x+r*Math.sin(i*pi/6),y,z+r*Math.cos(i*pi/6));
    for(let j=0;j<12;j++)b.face(ring(j,1.586,.116),ring(j+1,1.586,.116),ring(j+1,1.408,.199),ring(j,1.408,.199),color,'lancetGlass',1,1,1,1.12);
    lathe(x,1,z,[[.396,.188],[.4,.207,bronze],[.416,.207,gold],[.42,.193,bronze]],12);
    lathe(x,1,z,[[.58,.111],[.589,.128,gold],[.637,.045,bronze],[.658,.032,gold],[.696,0,bronze]],12);
    glow(x,1.4,z,.389,0xffbe67,.414);
  }
  function folio(){
    // The oversized black and silver volume on the lower shelf (I, ch.12).
    book(0,0,0,.74,0x24232c,.01);
    for(const s of sides) {
      flat(.312*s,.114,0,.033,.539,silver);
      flat(0,.115,.223*s,.632,.018,silver);
      for(const v of sides)cyl(.314*s,.114,.221*v,.035,.022,.016,silver,6);
    }
    for(const s of sides)box(.243*s,.065,-.289,.043,.128,.037,silver,'metal');
    for(let j=0;j<8;j++)flat(0,.116,.018*j-.064,.204-.035*Math.abs(j-3.5),.018,slate);
  }
  // Brass-fitted folding screens stand between beds (II, ch.10).
  function screen(){
    block(2.711,.369);
    const cotton=[0xc0d3d7,0xe6e7dd,0xd3e2dc,0xefedda];
    const post=i=>[(i-1.5)*.868,(i%2?1:-1)*.096];
    for(let i=0;i<=3;i++){
      const [x,z]=post(i);
      cyl(x,.064,z,.028,.024,1.954,0x837050,6);
      cyl(x,1.977,z,.047,.016,.097,bronze,6);
      ball(x,.061,z,.062,.061,.055,slate,4);
      if(i===3)break;
      const [X,Z]=post(i+1);
      for(const y of [.271,1.934])beam(x,y,z,X,y,Z,.022,bronze);
      const edge=(k,y)=>p(x+(X-x)*k/10,y,z+(Z-z)*k/10-.041*(k%2));
      for(let k=0;k<10;k++){
        for(const [y,h,col] of [[.276,.123,0x51768d],[.399,1.319,cotton[k%4]],[1.718,.043,0x51768d],[1.761,.169,cotton[k%4]]]){
          b.quad(edge(k,y+h),edge(k+1,y+h),edge(k+1,y),edge(k,y),col,'cloth');
        }
      }
    }
  }
  function trolley(){
    block(1.774,.788);
    for(const s of sides)for(const t of sides){
      const x=.729*s,z=.331*t;
      cyl(x,.118,z,.036,.031,1.072,bronze,5);
      ball(x,.103,z,.095,.113,.08,slate,5);
    }
    for(const h of [.266,.947]){
      box(0,h,0,1.577,.084,.775,marble,'marble');
      for(const s of sides)beam(s*.729,h+.152,-.331,s*.729,h+.152,.331,.028,bronze);
    }
    for(let k=0;k<4;k++){
      box(-.269,.365+.111*k,0,.626,.109,.604,k%2?0xb6c9cf:0xeaeade,'cloth',k*.047);
      front(-.26,.349+.111*k,-.32,.61,.02,0x8ca9bb);
    }
    for(let i=-2;i<=0;i++)bottle(.238*i+.026,.989,.073-.089*(i%2),pick([0xbd763e,0x39796c,0x507f9e]),.343+rand()*.206);
    lathe(.438,.989,-.06,[[0,.112],[.04,.125,ash],[.154,.214,marble],[.179,.208,0x94adbb],[.179,.191,cream],[.046,.128,marble]],9);
    cyl(.438,1.082,-.06,.159,.159,.005,0x87afbf,9,'water');
  }
  function prizeCase(i){
    // A faceted front, a reflective strip of brass, and a dark plinth outline
    // transparent crystal in both the low-memory renderer and WebGL.
    const w=3.794,h=2.763,d=1.298;
    box(0,1.877,.557,w,h-1,.096,i%2?0x532332:0x192f4b,'cloth');
    trim(0,1.878,.501,w-.174,h-1.142,bronze);
    for(const v of sides){
      for(const s of sides){
        box(s*(w/2-.051),1.878,v*.597,.052,h-1,.059,bronze,'metal');
        box(s*(w/2-.127),1.878,v*.603,.013,h-1,.017,cream,'glass',0,.26);
      }
      rail(0,1.88+v*.832,-.637,w,.054,.057,bronze,gold);
      streak(v*1.809,2.588,v*1.574,1.97,-.658,.013,0xb6c6d4);
      streak(v*1.764,2.479,v*1.655,2.192,-.658,.009,marble);
    }
    box(0,h,0,w+.104,.122,d+.116,walnut);
    rail(0,h+.074,-.529,w-.079,.088,.102,chestnut,bronze);
    for(const x of [-1.199,0,1.199]){
      const v=Math.round(x)+i,j=(v%4+4)%4;
      const c=[wine,ochre,indigo,teal][j],y=h+.603;
      // Shield escutcheon with a silk field and a polished brass boss.
      const shape=[[0,.421],[.476,.336],[.426,-.107],[.218,-.344],[0,-.476],[-.218,-.344],[-.426,-.107],[-.476,.336]];
      const contour=(k,f,z)=>p(x+shape[k%8][0]*f,y+shape[k%8][1]*f,z);
      for(let n=0;n<8;n++){
        b.face(contour(n,1,-.07),contour(n+1,1,-.07),p(x,y,-.123),null,c,'cloth');
        b.quad(contour(n,1.07,-.073),contour(n+1,1.07,-.073),contour(n+1,.927,-.08),contour(n,.927,-.08),j%2?gold:silver);
      }
      for(const s of sides)streak(x,.113+y,x+.386*s,y-.066,-.146,.052,j%2?cream:gold);
      diamond(x,y+.113,-.152,.109,.127,j%2?gold:silver);
      front(x,1.116,-.658,.498,.127,gold);
      for(let k=0;k<2;k++)front(x,1.136-k*.039,-.662,.318-k*.091,.013,ebony);
    }
  }
  // Individual teaching aids. They stand behind the usable demonstration
  // table, so the instructor, floor stations and entrances remain reachable.
  function teachingAids(topic,paint){
    const back=7-.728/fitZ;
    if(topic==='history'){
      // Pigment and gilt on a suspended vellum chart, with a compass rose,
      // crest markers and a miniature skyline instead of an unreadable title.
      at(0,back,0,()=>{
        front(0,2.491,0,4.31,2.702,0xd5b980,'paper');
        for(const s of sides)beam(-2.382,2.491+s*1.327,0,2.382,2.491+s*1.327,0,.086,walnut,7);
        trim(0,2.491,-.022,4.128,2.447,0x7b4825,.029);
        for(let j=0;j<38;j++){
          const river=i=>[-1.946+i*.099,2.109+.127*Math.sin(i*.273)+.171*Math.sin(i*.49)];
          streak(...river(j),...river(j+1),-.042,.039,0x61808a);
        }
        for(let i=-3;i<=3;i++){
          const x=i*.266,h=2.983-.112*Math.abs(i)+.081*Math.sin(i*2.387);
          front(x,(h+2.37)*.5,-.061,.246,h-2.37,0x80472c);
          b.face(p(x-.148,h,-.069),p(x+.148,h,-.069),p(x,h+.266,-.069),null,wine);
          for(const s of sides)front(x+s*.061,h-.099,-.075,.038,.122,parchment);
        }
        for(let j=0;j<8;j++){
          const a=j*pi/4;
          b.face(p(1.408,3.082,-.039),p(1.408+.117*Math.cos(a+.272),3.082+.117*Math.sin(a+.272),-.039),p(1.408+.423*Math.cos(a),3.082+.423*Math.sin(a),-.041),null,0x6e4237);
        }
        arc(1.408,3.082,-.058,.284,0x764835,.018);
        for(let j=0;j<6;j++)front(-1.504,3.359-j*.077,-.059,.568+.127*rand(),.021,0x835534);
        for(let j=0;j<12;j++)diamond((j-5.5)*.323,1.628,-.057,.051,.074,j%3?wine:teal);
      });
      walls(()=>drawers(2.833,1.373,4),.216,7-.683/fitX);
    }else if(topic==='potions'){
      // Individual specimens are sealed behind the glass. The shape of the
      // glowing content varies from jar to jar, as do the brass retaining bands.
      at(0,back,0,()=>{
        block(4.066,.851);
        box(0,1.979,.131,4.066,3.958,.244,0x263331,'oak');
        for(let j=0;j<4;j++)rail(0,.554+j*1.037,.09,4.137,.13,.628,walnut,gold);
        for(const s of sides)box(1.982*s,2.008,-.217,.135,4.016,.679,walnut);
        for(let i=0;i<5;i++)for(let j=0;j<3;j++){
          const x=(i-2)*.719,y=.626+j*1.037,h=.591+.228*rand(),c=[0x478676,0x995e37,0x617f97,0x417463][(3*j+i)%4];
          cyl(x,y,-.246,.243,.236,h,c,9,'glass',.29);
          cyl(x,y+h,-.246,.238,.183,.067,bronze,9,'metal');
          cyl(x,y+.048,-.246,.252,.257,.044,gold,9);
          front(x,y+h*.317,-.499,.271,.083,parchment,'paper');
          front(x-.177,y+h*.611,-.422,.031,h*.41,marble);
          if((i+j)%2===0){
            iris(x,y+h*.681,-.496,.089,0xd3bb89);
            iris(x,y+h*.681,-.501,.049,0x2b4753);
            iris(x,y+h*.681,-.51,.022,0x111f22);
          }else for(let k=0;k<4;k++)diamond(x+.046*Math.sin(k*1.78),y+.512*h+k*.079,-.498,.043,.052,0x80996c);
        }
      });
      for(const s of sides)for(const z of [-3.72,.08,3.911])at(s*3.458,z,0,()=>{
        rail(0,3.648,.281,3.412,.122,.581,walnut,bronze);
        for(const v of sides)beam(v*1.437,3.665,0,v*1.437,6.51,0,.027,bronze);
        for(let j=-3;j<=3;j++){
          if((j+3)%3===1)herbBundle(j*.458,3.596,0);
          else bottle(j*.455,3.709,0,pick([0x975838,0x579179,0x7396a2]),.279+rand()*.355);
        }
      });
    }else if(topic==='charms'){
      // A fan of suspended leaves and books follows the sweep on the board.
      for(const s of sides){
        for(let j=0;j<5;j++){
          const x=s*(1.528+.452*j),z=fitZ*2.659+.531*j;
          openBook(x,3.143+.267*j,z,.681+.074*j,-s*.303*j,pick([wine,teal,indigo,plum]));
          glow(x,3.332+.267*j,z,.521,0xffcd7a,.267);
        }
        at(s*2.541,back,0,()=>{
          banner(0,3.325,0,1.079,3.753,paint);
          for(let k=0;k<3;k++)diamond(0,2.507-.213*k,-.059,.034,.091,cream);
        });
      }
      at(4.133,4.867+.997/fitZ,0,()=>{
        block(.985,.691);
        stack(0,0,0,8,1.004);
      });
    }else if(topic==='transfiguration'){
      // Two worn brass cages for practice, with hinged doors and raised clasps.
      at(0,back-.154,0,()=>{
        drawers(3.911,1.281,3);
        for(const s of sides){
          const x=s*.929;
          cyl(x,1.362,0,.636,.636,.136,walnut,12);
          for(let k=0;k<12;k++){
            const a=tau*k/12,u=.596*Math.cos(a),v=.596*Math.sin(a);
            chain([[x+u,1.498,v],[x+u,2.437,v],[x+u*.734,2.78,v*.734],[x,2.928,0]],.019,gold);
          }
          arc(x,3.062,0,.159,bronze,.041);
          cyl(x,2.414,0,.627,.626,.043,bronze,12);
          box(x,2.024,-.593,.129,.196,.072,gold,'metal');
          for(const j of [-1,1])beam(x+j*.27,1.498,0,x+j*.27,1.939,0,.027,walnut);
          beam(x-.445,1.937,0,x+.445,1.937,0,.043,walnut);
        }
      });
    }else if(topic==='defence'){
      at(0,back-.033,0,()=>{
        // Tall wardrobe, paired hinges and a heavy brass latch.
        cabinet(3.022,3.418,0x583329,0x633321);
        for(const v of sides)for(const h of [.593,2.775]){
          front(v*1.056,h,-.531,.744,.078,coal);
          diamond(v*.683,h,-.543,.114,.087,coal);
          for(let j=0;j<3;j++)iris(v*(.854+j*.202),h,-.551,.021,gold);
        }
        beam(-.554,1.542,-.556,.554,1.542,-.556,.061,bronze);
        arc(0,1.399,-.674,.132,gold,.049);
        box(0,1.273,-.681,.236,.219,.106,bronze,'metal');
      });
    }
  }
  // An embroidered subject panel is made of cloth strips. Hang by two
  // points, pleat the silk below the rod and gather the hem to a central drop.
  function standard(x,z,w,top,h,i=0,house=false){
    const edge=house&&i===3?silver:gold;
    beam(x-w*.59,top,z,x+w*.59,top,z,.048,bronze,6);
    for(const s of sides){
      const X=x+s*w*.42;
      beam(X,top,z,X,6.43,z,.016,bronze);
      ball(x+s*w*.592,top,z,.085,.087,.086,edge,5);
    }
    const v=(j,k)=>{
      const u=j/16,f=Math.sin(u*5*pi);
      return p(x+(u-.5)*w,top-h*k+k*.422*Math.abs(u-.5),z-.06*f-k*.039);
    };
    for(let j=0;j<16;j++){
      strip([v(j,0),v(j+1,0),v(j+1,1),v(j,1)],house?'banner'+i:'livery',
        (house?0:i/4)+j/16*(house?1:.25),house?1/16:1/64,0xfff6df,.974+.21*Math.cos((j+.5)*5*pi/16));
      const a=v(j,1),d=v(j+1,1);
      b.quad(a,d,[d[0],d[1]-.054,d[2]],[a[0],a[1]-.054,a[2]],edge);
    }
    for(const u of [-.49,0,.49]){
      const y=top-h+Math.abs(u)*.422;
      cyl(x+w*u,y-.15,z-.081,.024,.023,.159,edge,5);
      cyl(x+w*u,y-.278,z-.081,.081,.024,.16,edge,6);
    }
  }
  function academicDisplay(topic,c){
    if(topic==='potions'){
      // Copper vents hang in front of the long drying racks. The brass
      // tension rods clear the service path and adjacent workbenches.
      for(const s of sides){
        const x=2.57*s,z=-2.36*fitZ;
        beam(x,4.072,z,x,6.413,z,.027,bronze,6);
        const circle=(a,r,d)=>[x+r*Math.sin(a),3.608+r*Math.cos(a),z+d];
        for(let j=0;j<24;j++){
          const a=j*pi/12,c=a+pi/12;
          beam(...circle(a,.728,0),...circle(c,.728,0),.034,bronze,5);
          beam(...circle(a,.617,-.039),...circle(c,.617,-.039),.017,gold);
          if(!(j%3))beam(...circle(a,.732,0),...circle(a,.593,-.039),.03,gold);
        }
        lathe(x,3.172,z,[[0,.065],[.116,.283,bronze],[.149,.287,gold],[.151,.236,bronze],
          [.398,.23,0x548c82],[.577,.137,0x87ab91],[.651,.104,gold],[.697,.153,bronze],
          [.727,.169,gold],[.861,.068,bronze],[1.217,.061,0x984c2c]],10);
        cyl(x,3.37,z,.221,.216,.163,0xf6d788,9,'',1);
        for(const v of sides)beam(x+v*.177,3.333,z-.168,x+v*.11,3.738,z-.153,.019,bronze);
        glow(x,3.482,z-.196,.932,0xffc661,.684);
      }
      // Two copper condensing heads and their serpentine cooling tubes.
      for(const s of sides)at(s*3.498,-4.307,0,()=>{
        const x=s*1.211;
        lathe(x,1,0,[[0,.153],[.052,.186,bronze],[.125,.127,0x562c1d],[.225,.172,0x68bfa9],
          [.329,.092,0x417e78],[.386,.097,bronze],[.404,.113,gold],[.506,.057,bronze],[.57,.035,cream]],10);
        curve(u=>[x+.119*Math.cos(u*tau*3),1.585+.613*u,.119*Math.sin(u*tau*3)],29,.021,0xe59950,4);
        beam(x,1.5,0,x,2.235,0,.049,0x86402b,6);
        cyl(x,2.197,0,.114,.032,.14,bronze,7);
        chain([[x,2.297,0],[x-.18*s,2.39,0],[x-.34*s,2.34,0],[x-.43*s,2.211,0]],.026,0xf4b66f,6);
      });
      return;
    }
    const topicIndex=['charms','transfiguration','defence','history'].indexOf(topic);
    for(const s of sides)at(s*2.42,-1.541,s*.127,()=>standard(0,0,1.36,5.59,2.259,topicIndex));
    // Raked study desks have a leather satchel and a small travel case
    // under the worktop, all within its existing collision envelope.
    for(const s of sides)at(s*3.498,topic==='charms'&&s>0?-4.905:-4.307,-s*.112,()=>{
      const x=.487*s;
      box(x,.744,-.511,.534,.397,.122,0x573026);
      rail(x,.827,-.564,.583,.24,.043,0x955331,0xd98043);
      for(const t of sides){
        const X=x+.181*t;
        front(X,.741,-.612,.047,.391,0x472622);
        trim(X,.757,-.619,.082,.073,gold,.012);
        beam(X,.809,-.573,X,.916,-.569,.016,bronze);
      }
      curve(u=>[x+.16*Math.cos(pi*u),.943+.086*Math.sin(pi*u),-.527],6,.018,0x592d22);
      box(-x,1.049,.3,.571,.092,.164,c,'cloth',.048);
      for(const v of sides)box(-x+v*.202,1.05,.3-v*.01,.028,.103,.171,bronze,'metal',.048);
    });
    if(topic==='history'){
      for(const s of sides)at(s*4.397,1.013,0,()=>{
        // Suspended vellum cylinders with wooden spindles and two bands.
        for(let j=-1;j<=1;j++) {
          const x=j*.332,h=3.69+.198*Math.sin(j+s),r=.119;
          cyl(x,h,0,r,r,.847,0xf3d496,9,'paper');
          beam(x,h+.834,0,x,6.435,0,.012,walnut);
          for(const y of [h+.106,h+.733])cyl(x,y,0,r+.008,r+.008,.046,wine,9);
          cyl(x,h-.073,0,.083,.086,.087,bronze,6);
          diamond(x,h+.473,-.119,.063,.113,0xab8127);
        }
      });
    }
  }
  // Deep hammer-beams bridge the two projecting galleries in the stacks.
  // A paired curve runs from the gallery rail to the gilded boss.
  function tierArches(rare){
    const X=7*fitX-2.14,col=rare?0x482d27:0x7d4021,metal=rare?0xc7a780:0xe4aa5f;
    for(const z of [-3.741,0,3.741]){
      const Z=z*fitZ;
      box(0,5.952,Z,2*X+.39,.248,.336,col);
      front(0,5.945,Z-.172,X*2,.173,0xffe5c6,'woodcut',0,6,1);
      for(const s of sides){
        const x=s*X;
        box(x,4.526,Z,.229,3.034,.257,col);
        for(const y of [3.131,3.296,3.907,5.896])box(x,y,Z,.308,.086,.387,metal);
        const pt=(j,k=0,r=0)=>{
          const u=j/14;
          return p(x*(1-u*u),3.299+u*2.283+k,Z+r);
        };
        for(let j=0;j<14;j++){
          for(const v of sides){
            b.quad(pt(j,0,v*.118),pt(j+1,0,v*.118),pt(j+1,.238,v*.118),pt(j,.238,v*.118),col,'oak');
            b.quad(pt(j,.053,v*.124),pt(j+1,.053,v*.124),pt(j+1,.092,v*.124),pt(j,.092,v*.124),metal);
          }
          b.quad(pt(j,0,-.118),pt(j+1,0,-.118),pt(j+1,0,.118),pt(j,0,.118),0x381d16);
          if(j>4&&j%2===0){
            const y=3.52+2.283*j/14;
            box(x*(1-j*j/196),(5.85+y)/2,Z,.073,5.85-y,.157,col);
          }
        }
        if(z){
          const u=s*2.046;
          lamp(u,Z,3.619,rare?0xffb468:0xffcc71);
          cyl(u,3.294,Z,.138,.235,.13,bronze,8);
          cyl(u,3.819,Z,.247,.076,.224,metal,8);
          glow(u,3.566,Z,.962,0xff9c46,.633);
        }
      }
      cyl(0,5.433,Z,.154,.288,.474,metal,8);
    }
  }
  function commonDetails(house,c,m){
    const mark=['gryffindor','hufflepuff','ravenclaw','slytherin'].indexOf(house);
    for(const s of sides){
      at(s*2.512,-2.11,s*.263,()=>standard(0,0,1.155,5.15,2.045,mark,true));
      at(s*3.93,-.081,0,()=>{
        // A folded letter, a wax seal and a small brass cup.
        flat(.224,.724,.208,.216,.164,0xffd9a1,'paper');
        cyl(.24,.725,.233,.029,.029,.009,wine,7);
        cup(-.24,.721,-.281,m);
      });
    }
    if(house==='hufflepuff'){
      // Opening leaves pulled down by the weight of braided vines.
      for(const s of sides)at(s*2.527,2.419,0,()=>{
        for(let j=0;j<3;j++)beam(.412*Math.cos(j*tau/3),3.519,.412*Math.sin(j*tau/3),0,5.227,0,.016,bronze);
        beam(0,5.196,0,0,6.426,0,.024,bronze);
        lathe(0,3.22,0,[[0,.093],[.14,.314,bronze],[.372,.467,0xb57539],[.416,.491,gold],[.437,0,0x473628]],9);
        for(let j=0;j<12;j++){
          const a=j*pi/6,x=Math.cos(a)*.559,z=Math.sin(a)*.559;
          leaf([0,3.67,0],[x*1.36,3.361,z*1.35],.204,.596,j%2?0x598f37:0x87b059);
          if(j%3===0)for(let k=0;k<6;k++){
            const h=3.621-k*.16,u=x+Math.sin(k)*.054;
            beam(u,h,z,x+Math.sin(k+1)*.054,h-.16,z,.013,0x485934);
            leaf([u,h,z],[u+.227*(k%2?1:-1),h-.257,z+.127],.112,.114,0x6a9035);
          }
        }
      });
    }
    if(house==='slytherin'){
      for(const s of sides)for(const k of [-1,1]){
        const x=s*3.366,z=k*4.741*fitZ;
        for(let j=-4;j<=4;j++){
          const t=j*.194;
          const y=4.68+.311*t*t;
          beam(x+t,y,z,x+t+.194,4.68+.311*(t+.194)**2,z,.027,m);
        }
        lamp(x,z,3.299,0xbeffc2);
        glow(x,3.275,z,1.055,0x61cfa7,.587);
      }
    }
  }
  function officeDetails(kind,c){
    if(kind==='filch')return;
    for(const s of sides){
      // A pierced copper pelmet anchors a pair of curtains to a brass pole.
      at(s*2.039,7-.605/fitZ,0,()=>{
        beam(-.525,5.347,0,.525,5.347,0,.048,gold,7);
        for(let j=0;j<11;j++){
          const edge=(n,k)=>{
            const u=n/11-.5;
            return p(u*(k?.565:1.092)-s*(k?.123:0),5.327-4.442*k,-.072*Math.sin(25*u));
          };
          b.face(edge(j,0),edge(j+1,0),edge(j+1,1),edge(j,1),c,'cloth',0,.125,2,.831+.208*Math.cos(j*2.15));
        }
        front(0,5.272,-.099,1.077,.138,0xffffff,'woodcut');
        front(-s*.079,1.844,-.103,.751,.076,gold);
        cyl(-s*.36,1.571,-.119,.06,.021,.31,gold,7);
      });
    }
    if(kind==='office'||kind==='snape'){
      at(-4.332,6.154,0,()=>{
        for(const s of sides){
          const x=s*.654;
          lathe(x,3.095,0,[[0,.243],[.093,.212,bronze],[.226,.061,gold],[.317,.248,silver],[.512,.07,silver],[.605,.047,gold]],9);
          arc(x,3.964,0,.316,bronze,.025);
          ball(x,3.961,0,.176,.177,.174,kind==='office'?0x789abf:teal,7);
        }
      });
    }
  }


  function classroom(topic) {

    const paint=({charms:wine,history:ochre,transfiguration:teal,potions:plum,defence:indigo})[topic];
    teachingAids(topic,paint);
    academicDisplay(topic,paint);
    const rows=Math.max(3,Math.round(fitZ*3));
    const bench=fitX>=1.12?3.17:2.497;
    for(const s of sides) {
      for(let j=0;j<rows;j++){
        // The Charms room also admits pupils through a side corridor.
        const z=topic==='charms'&&s>0&&rows===4?[-4.905,-3.329,-1.755,2.419][j]:-4.307+j*6.636/(rows-1);
        at(s*(3.498+(j%2?.127:0)),z,topic==='potions'?0:-s*.112,()=>{
          desk(bench,1.032);
          block(bench-.266,.391,0,-.913);
          box(0,.453,-.913,bench-.266,.121,.384,walnut);
          for(const v of sides)box(v*(bench*.5-.419),.211,-.913,.146,.423,.281,chestnut);
          if(bench>3&&topic!=='potions'){
            if(j%2)openBook(-1.107,1,-.077,.547,.06,paint);
            else paper(-1.115,1,-.049,.516);
            book(1.143,1,-.072,.448,paint,-s*.139);
          }
          if(topic==='potions'){
            decoction((j+(s>0?3:0))%6);
          }else {
            if((j===0||j===2)&&topic!=='transfiguration')openBook(.487,1,.049,.577,.112*s,paint);
            else paper(.357,1,.08);
            if(j===1||topic==='charms')feather(-.424,1,.041);
            else book(-.721,1,.04,.441,paint,.13);
            if(topic==='transfiguration'){
              box(.583,1.035,-.239,.28,.027,.026,parchment,'oak',.22);
              box(.723,1.035,-.266,.052,.035,.042,wine,'',.22);
            }
          }
        });
      }
    }
    if(topic==='potions') {
      at(-4.335,5.924,-.092,apothecary);
      // Ingredients on a balance, brass dishes hanging at different heights.
      at(4.324,4.867+.248/fitZ,0,()=>{
        cyl(0,0,0,.178,.129,.062,bronze,8);cyl(0,.048,0,.029,.022,.777,gold);
        beam(-.517,.731,0,.517,.857,0,.023,gold,5);
        for(const v of sides){
          const x=v*.439,y=.322+v*.056;
          cyl(x,y,0,.122,.221,.078,bronze,10);
          for(let i=0;i<3;i++)beam(x,y+.471,0,x+.213*Math.cos(tau*i/3),y+.074,.213*Math.sin(tau*i/3),.008,gold);
        }
      },1);
      for(let j=0;j<5;j++)herbBundle(-4.335*fitX+(j-2)*.747,4.879+rand()*.457,4.219*fitZ);
      walls(apothecary,-2.476,7-.744/fitX);
      // Steam vent and brass bands above the demonstration bench.
      at(4.133,4.867,0,()=>{
        beam(0,3.673,0,0,6.517,0,.156,bronze,8);
        cyl(0,3.197,0,.649,.153,.547,bronze,8,'metal');
        cyl(0,3.109,0,.674,.671,.098,gold,8);
        for(const s of sides)beam(0,4.206,0,s*1.617,4.479,0,.055,bronze,5);
      });
    }else {
      at(-4.264,5.713,0,()=>shelf(2.813,3.513));
      at(4.252,6.284,0,()=>chalkboard(topic));
    }
    at(4.133,4.867,0,()=>{
      desk(2.62,1.343);
      switch(topic) {
      case 'potions':for(let i=-1;i<=1;i++) bottle(i*.646,1,-.382,gem[i+1],.675);break;
      case 'charms':stack(-.488,1,0,6,.847);feather(.464,1,0);break;
      case 'history':at(-.293,0,0,()=>chest(chestnut,1.394,.754,.84),1);light(.807,1,.077);break;
      case 'transfiguration':paper(-.179,1,0,.613);stack(.681,1,0);light(-.876,1,.085);break;
      case 'defence':
        cyl(0,1,0,.53,.53,.089,coal);
        for(let j=0;j<10;j++){
          const a=tau*j/10;
          beam(Math.sin(a)*.494,1.09,Math.cos(a)*.494,Math.sin(a)*.438,1.929,Math.cos(a)*.438,.018,silver);
        }
        cyl(0,1.91,0,.517,.21,.28,indigo,8,'cloth');
        for(let j=-5;j<10;j++){
          const w=i=>[Math.sin(i*.2618),Math.cos(i*.2618)];
          const [x,z]=w(j),[a,d]=w(j+1);
          b.quad(p(x*.519,1.925,z*.519),p(a*.519,1.925,d*.519),p(a*.538,1.267+.198*d,d*.538),p(x*.538,1.267+.198*z,z*.538),j%2?indigo:0x273364,'cloth');
        }
        ball(0,1.477,0,.074,.131,.077,0x35a9ff,6,1);glow(0,1.49,0,.385,0x35a9ff);break;
      }
    });
    walls(()=>banner(0,3.482,0,1.47,3.71,paint),3.67,6.627);
    if(topic==='charms') {
      for(const s of sides){
        for(let i=0;i<4;i++){
          const x=s*(2.676+rand()*1.478),y=1.758+i*.392,z=-3.935+i*.996;
          at(x,z,s*(i*.151-.518),()=>{
            featherVane(0,0,0,s*.317,.341,.084,0xfff3da);
            for(let k=0;k<5;k++)diamond(.158*s+Math.sin(k*2.17)*.19,k*.076-.127,-.081,.016,.032,0xffe0a1);
          },y);
          glow(x*fitX,y+.167,z*fitZ,.388,0xf4cc78,.318);
        }
      }
      for(let j=0;j<3;j++)light(-4.264*fitX+(j-1)*.53,3.52,5.713*fitZ,.266+j*.102);
    } else if(topic==='history'){
      // A small armillary globe on a lectern beside the entrance.
      at(-5.99,-1.725,-q,orrery);
      at(-4.264,5.713,0,()=>{for(let i=-2;i<=2;i++)beam(i*.205,3.602,-.314,i*.205,3.602,.314,.089,parchment,6)});
    } else if(topic==='transfiguration'){
      at(4.133,4.867,0,()=>{
        // McGonagall's first lesson transforms the desk into a pig.
        ball(-.422,1.287,0,.361,.208,.164,0xd69e8b,7);
        ball(-.127,1.36,-.031,.165,.172,.164,0xe5ae9d,6);
        for(const s of sides) {
          cyl(-.092,1.445,s*.089-.031,.073,.009,.131,0xbc8273,4);
          for(const t of sides)beam(-.418+t*.188,1.017,s*.082,-.418+t*.184,1.209,s*.081,.037,0xa87363);
          ball(-.043,1.363,-.029+s*.113,.027,.027,.027,black,4);
        }
        ball(.019,1.313,-.032,.076,.064,.082,0xbf806f,5);
        beam(-.712,1.311,0,-.775,1.441,0,.013,0xe1a088);
      });
    } else if(topic==='defence'){
      // Protective display cases of old armour flank the chalkboard.
      walls(()=>knight(),-.258,6.172);
    }
  }
  function commons(house){
    const c=({gryffindor:wine,ravenclaw:0x204f98,slytherin:0x136450,hufflepuff:0xde9725})[house];
    const m=house==='slytherin'?silver:(house==='ravenclaw'?bronze:gold);
    commonDetails(house,c,m);
    const lighting=({gryffindor:0xffb04a,ravenclaw:0x8bc3fc,slytherin:0x63e3ad,hufflepuff:0xffde78})[house];
    for(const s of sides){
      rug(s*3.96*fitX,-.145*fitZ,4.79*fitX,5.882*fitZ,c);
      at(3.93*s,-.081,0,()=>{
        round(.749,.721,walnut);
        book(-.211,.72,.148,.48,c,-.28);
        light(.253,.721,-.131,.24,lighting);
      });
      for(const v of sides)at(s*(3.949+.293*v),v*1.69,v>0?s*.49:pi+s*.357,()=>seat(c,true));
      at(s*3.792,-6.395,pi,()=>banner(0,3.311,0,1.336,3.347,c,m));
      lamp(4.187*s*fitX,.186*fitZ,3.89,lighting);
    }
    // The mantle carries the local house colours. Rich folds sit in front
    // of the chimney breast while the bronze strips follow its outline.
    at(house==='gryffindor'?0:-4.16,7-.935/fitZ,0,()=>{
      hearth(3.331);
      box(0,4.256,.134,2.098,3.604,.619,0xab8976,'brick');
      rail(0,2.613,-.208,2.455,.119,.078,ash,marble);
      for(const s of sides) {
        box(s*1.038,4.147,-.195,.104,3.421,.168,bronze);
        light(s*1.315,2.459,-.309,.379,lighting);
      }
      front(0,3.863,-.214,1.068,2.092,0xffffff,'banner'+['gryffindor','hufflepuff','ravenclaw','slytherin'].indexOf(house));
      trim(0,3.863,-.226,1.103,2.136,m,.031);
    });
    if(house==='ravenclaw'){
      at(0,7-1.676/fitZ,0,()=>{
        // White marble niche opposite the entrance. The diadem and the
        // bronze sky pick up the stars from the ceiling and the floor.
        front(0,1.863,.717,2.842,3.724,0x172442,'cloth');
        for(const s of sides){
          const x=1.414*s;
          cyl(x,0,.311,.198,.175,.217,bronze,8);
          cyl(x,.216,.311,.143,.111,3.344,0xd6d9d4,10,'marble');
          cyl(x,3.56,.311,.123,.232,.268,bronze,8);
        }
        const arch=(j,r,z)=>p(r*Math.cos(pi*j/18),3.671+r*Math.sin(pi*j/18),z);
        for(let j=0;j<18;j++){
          b.face(arch(j,1.396,.717),arch(j+1,1.396,.717),p(0,3.664,.717),null,0x172442);
          b.quad(arch(j,1.598,.268),arch(j+1,1.598,.268),arch(j+1,1.341,.268),arch(j,1.341,.268),j%2?marble:0xbca979,'marble');
          b.quad(arch(j,1.341,.268),arch(j+1,1.341,.268),arch(j+1,1.341,.719),arch(j,1.341,.719),bronze);
        }
        statue('lady');
        arc(0,2.309,.412,.946,bronze,.036);
        for(let j=0;j<16;j++) {
          const a=tau*j/16;
          diamond(.965*Math.cos(a),2.309+.965*Math.sin(a),.398,.036,.072,cream);
        }
        for(let j=0;j<18;j++){
          const x=Math.cos(j*tau/18)*1.436,z=Math.sin(j*tau/18)*1.436;
          const i=Math.cos((j+1)*tau/18)*1.436,k=Math.sin((j+1)*tau/18)*1.436;
          b.quad(p(x,.031,z),p(i,.031,k),p(i*.961,.031,k*.961),p(x*.961,.031,z*.961),gold,'gold');
        }
      });
      at(4.412,-4.801,0,orrery);
      at(4.243,7-.842/fitZ,0,()=>{shelf(3.966,3.768);light(0,3.769,0)});
      walls(()=>shelf(3.941,3.767),3.218,7-.761/fitX);
      walls(()=>shelf(3.04,3.577),-2.684,6.323);
      // A star-strewn blue floor.
      flat(0,.009,0,13.855*fitX,13.855*fitZ,0x2f559d,'cloth',0,3,3);
      for(let j=0;j<44*fitX*fitZ;j++){
        const x=(rand()-.5)*13*fitX,z=(rand()-.5)*13*fitZ,w=.053+rand()*.195;
        flat(x,.012,z,w,.031,cream);flat(x,.012,z,.031,w,cream);
      }
    }else if(house==='slytherin'){
      at(4.114,5.877,0,()=>{
        cabinet(2.278,3.27,0x344645,0x1d3437);
        // Two engraved silver serpents descend the doors.
        for(const s of sides) {
          const curve=j=>[s*(.514+.228*Math.sin(j*.609)),.388+j*.126];
          for(let j=0;j<18;j++)streak(...curve(j),...curve(j+1),-.505,.014+j*.0023,silver);
          const [x,y]=curve(18);
          diamond(x,y,-.511,.131,.182,0xc3ded1);
          for(const v of sides)diamond(x+v*.051,y+.015,-.517,.018,.033,0x348f69);
        }
      });
      // Low chains and transverse ribs give this underground room a lower vault.
      for(const z of [-4.741*fitZ,.186*fitZ,4.74*fitZ]){
        const Y=i=>4.733+.046*i*i;
        for(let i=-5;i<5;i++)beam(i*1.09,Y(i),z,(i+1)*1.09,Y(i+1),z,.148,0x45524c,5);
        for(const s of sides)beam(s*5.45,Y(5),z,s*6.688,6.242,z,.176,0x758074,5);
      }
      for(const s of sides)at(s*4.397,5.233,0,()=>{
        arc(0,3.798,.488,.439,silver,.039);
        diamond(0,3.803,.483,.168,.289,0x70a781);
      });
      at(-4.16,7-.935/fitZ,0,()=>{
        for(const sign of sides){
          // Silvered foliage cut into the lintel of the carved chimney.
          for(let i=0;i<7;i++){
            const pos=k=>[sign*(.098+k*.219),2.199+Math.sin(k*pi/3)*.086];
            streak(...pos(i),...pos(i+1),-.492,.026,silver);
            diamond(...pos(i),-.499,.046,.063,0x689884);
          }
        }
      });
      for(const s of sides){
        at(s*4.216,3.323,0,()=>seat(c,true));
        lamp(4.41*s,4.74*fitZ,3.654,lighting);
        lamp(4.41*s,-4.741*fitZ,3.654,lighting);
        at(s*5.495,-4.749,s*q,()=>chest(0x243e38));
      }
    }else if(house==='hufflepuff'){
      at(4.443,5.819,0,()=>drawers(2.58,1.42,3));
      // A low, barrel-shaped timber alcove with paired portholes.
      walls(()=>{
        for(const v of sides)at(v*1.99,0,0,()=>{
          iris(0,2.94,-.186,1.11,0x99bd83);
          arc(0,2.94,-.242,1.254,walnut,.179);
          arc(0,2.94,-.252,1.143,gold,.049);
          for(let i=-2;i<=2;i++){
            const h=Math.sqrt(1.137-.172*i*i);
            front(.413*i,2.94,-.255,.048,h*2,chestnut);
            front(0,2.94+.413*i,-.255,h*2,.052,chestnut);
          }
          rail(0,1.964,-.235,2.263,.103,.24,walnut,bronze);
          plant(0,2.02,-.343,.73);
        });
      },0,6.492);
      plant(4.443*fitX,1.503,5.819*fitZ,1.43);
      // Hanging herbs and broad copper planters in the warm back corners.
      for(const s of sides){
        const x=s*5.461;
        const z=2.834;
        at(x,z,0,()=>{
          block(1.429,1.614);
          for(let j=0;j<3;j++) {
            const v=j*tau/3;
            beam(.492*Math.cos(v),.583,.492*Math.sin(v),0,1.224,0,.028,bronze);
          }
          cyl(0,0,0,.483,.691,.612,0xb97146,10,'metal');
          cyl(0,.52,0,.733,.74,.105,gold,10);
          for(let j=0;j<3;j++) {
            const X=.283*Math.cos(j*tau/3),Z=.283*Math.sin(j*tau/3);
            plant(X,.427,Z,1.127+rand()*.693,j===1?0x5d8d2d:0x319264);
          }
        });
        for(let j=0;j<2;j++)herbBundle(x*fitX,4.439+.246*j,z*fitZ+.753*j);
      }
      for(const s of sides)for(let j=0;j<3;j++)at(s*5.35,-5+j*1.066,0,()=>{
        block(.709,.711);plant(0,0,0,1.3+rand()*.757);
      });
    }else{
      at(7-.792/fitX,4.078,q,()=>{
        shelf(3.123,3.138);
        // A little gilt clock rests above the books.
        box(0,3.448,0,.764,.564,.392,walnut);
        box(0,3.718,0,.83,.077,.431,bronze);
        arc(0,3.431,-.203,.234,cream,.234);
        arc(0,3.431,-.206,.262,gold,.041);
        streak(0,3.431,.137,3.507,-.213,.013,walnut);
        streak(0,3.431,.015,3.602,-.216,.011,walnut);
      });
      // Full-height crimson swags above the reading windows, paired high-backed
      // settles along each wall and an opened volume beside the fire.
      for(const s of sides){
        at(6.414*s,0,s*q,()=>{
          clothValance(5.939,5.267,-.15,.896,wine);
          for(const v of sides){
            const x=v*2.665;
            for(let j=-2;j<=2;j++) {
              const a=x+j*.164,z=-.167+(j%2)*.087;
              b.quad(p(a-.096,5.264,z),p(a+.098,5.264,z),p(a+.078,1.571,z),p(a-.089,1.571,z),j%2?0x751931:0xac2f39,'cloth');
            }
            front(x,1.939,-.263,.843,.067,gold);
          }
          block(2.069,.811);
          box(0,.291,0,2.073,.564,.711,walnut);
          box(0,.634,0,2.136,.194,.765,wine,'cloth');
          box(0,.951,.306,2.061,.676,.164,wine,'cloth');
          rail(0,1.291,.228,2.142,.082,.062,chestnut,gold);
          for(const v of sides)diamond(v*.511,.331,-.363,.245,.159,bronze);
        });
      }
      at(-4.042,3.939,0,()=>{
        round(.682,.64);
        openBook(0,.644,0,.872,-.228,wine);
      });
      // Half-finished chess game beside the fireplace (I, ch.12).
      at(4.247,3.461,.192,()=>{
        round(.781,.694);
        for(let i=0;i<8;i++)for(let j=0;j<8;j++){
          const x=(i-3.5)*.121,z=(j-3.5)*.121,c=j>3?coal:marble;
          flat(x,.702,z,.121,.121,(i+j)%2?0x412622:parchment);
          if(j===0||j===7||(i%3===0&&(j===1||j===6))||(i===2&&j===3)||(i===5&&j===4)){
            const h=j===0||j===7?.123:.078;
            cyl(x,.702,z,.043,.021,h,c,6);
            ball(x,.713+h,z,.032,.037,.032,c,4);
          }
        }
      });
      for(const s of sides){
        at(4.247+s*1.016,3.478,s*q,()=>seat(wine,true));
        at(2.414*s,.226,s*q,()=>seat(wine,true));
      }
      at(4.05,-5.033,0,()=>chest(wine));
      at(-4.079,-5.13,0,()=>{desk(2.04,.863);paper(-.316,1,0);feather(.226,1,.11);stack(.624,1,0,2);});
    }
  }
  // VI, ch.15. The winter party changes the entire ceiling into a tent.
  function christmasParty(){
    const strips=36,dimX=7*fitX-.312,dimZ=7*fitZ-.312;
    function pleat(k,j){
      const a=k*tau/strips,t=j/10,r=.143+.857*t;
      const x=Math.cos(a),z=Math.sin(a),edge=Math.min(dimX/Math.abs(x),dimZ/Math.abs(z));
      return p(r*edge*x,5.517-.917*t-.608*Math.sin(t*pi)+.061*Math.cos(k*2.6),r*edge*z);
    }
    for(let k=0;k<strips;k++){
      const c=[0x136252,0xc39143,0xa72a32][k%3];
      for(let j=0;j<10;j++){
        b.face(pleat(k,j),pleat(k,j+1),pleat(k+1,j+1),pleat(k+1,j),c,'cloth',0,1,1,k%2?.92:1.095);
      }
      b.quad(pleat(k,10),pleat(k+1,10),pleat(k+1,10).map((v,i)=>i===1?4.398:v),pleat(k,10).map((v,i)=>i===1?4.398:v),c,'cloth');
    }
    walls(()=>{
      for(const k of [-2,-1,0,1,2])at(k*3.48,0,0,()=>{
        clothValance(3.646,4.617,.09,1.522,k===0?teal:k%2?wine:ochre);
        for(const v of sides)front(v*1.612,2.362,0,.339,4.67,v<0?0x8b1828:0x9e7131,'cloth');
      });
    },0,7-.528/fitX);
    cyl(0,4.337,0,.057,.057,2.135,gold,8);
    cyl(0,3.978,0,1.383,.094,.369,gold,18,'metal');
    cyl(0,3.033,0,.291,1.373,.247,gold,18,'metal');
    for(let i=0;i<18;i++){
      const a=tau*i/18,x=1.33*Math.cos(a),z=1.33*Math.sin(a);
      beam(x,3.272,z,x,3.998,z,.023,gold);
      const u=x*rand(),v=z*rand(),h=3.354+.552*rand();
      ball(u,h,v,.032,.054,.034,0xffb968,4,1);
      glow(u,h,v,.291,i%2?0xfab575:0xff664c,.869);
    }
    glow(0,3.48,0,2.893,0xf53521,.55);
  }
  function office(kind){
    const c=({office:indigo,snape:teal,mcgonagall:0x286140,lupin:0x76664d,lockhart:plum,umbridge:0xe27da5,slughorn:wine,filch:walnut})[kind];
    const pink=kind==='umbridge',aurum=kind==='slughorn';
    officeDetails(kind,c);
    rug(-4.21*fitX,1.381*fitZ,4.386*fitX,4.693*fitZ,pink?0xffb1c8:c);
    workbench(-4.156,1.11,-.168,pink?0xd99590:chestnut,()=>{
      paper(-.168,1,-.123,.661);feather(.428,1,.164);
      if(pink||aurum) cup(-.866,1,.103,pink?0xffb2d2:gold);
      else light(-.906,1,.166);
      if(kind==='office'){for(const v of sides)for(let i=-1;i<=1;i++)beam(1.11*v,.124,-.512,1.126*v+.087*i,.023,-.672,.039,bronze);}
      if(kind==='mcgonagall'){
        box(.921,1.062,.023,.476,.124,.389,0x365e48,'metal');
        for(let i=0;i<4;i++)cyl(.828+(i%2)*.18,1.123,Math.floor(i/2)*.161-.062,.061,.062,.031,ochre,6);
      }else stack(.882,1,.045,3,.481);
    });
    at(-4.332,6.154,0,()=>kind==='filch'?drawers(3.281,3.375,7):shelf(2.924,3.094));
    if(kind==='snape'||kind==='filch'||kind==='lupin') {
      at(4.336,5.922,0,()=>cabinet(2.38,3.365));
    } else at(4.275,5.886,0,()=>hearth());
    at(-4.329,-2.429,pi-.714,()=>seat(c,true));
    switch(kind) {
      case 'office':
        at(4.261,-1.309,0,()=>orrery());
        walls(()=>banner(0,3.132,0,1.656,3.491,c),-3.386,6.427);
        at(4.231,2.224,0,()=>{
          round(.868,.987);cyl(0,.986,0,.331,.402,.326,silver,9,'metal');
          cyl(0,1.313,0,.363,.363,.011,0x8af1ff,9,'',1);glow(0,1.334,0,.51,0x5de7ed);
        });
        at(-3.56,-5.191,-1.721,phoenix);
        break;
      case 'lupin':
        at(4.234,-.198,.256,()=>{
          desk(2.249,1.238);
          box(0,1.714,.018,2.142,1.417,1.134,0x247d80,'glass');
          for(const v of sides)box(0,1.704+v*.684,.018,2.223,.103,1.199,bronze,'metal');
          ball(-.063,1.654,-.463,.295,.284,.186,0x7ebe84);
          for (const v of sides){
            ball(v*.112-.063,1.691,-.646,.045,.05,.025,cream,4,1);
            cyl(v*.148-.063,1.79,-.563,.08,.006,.281,0x66936b,5);
            for(let j=0;j<3;j++)beam(v*.192,1.593,-.569,v*(.405+j*.091),1.343+j*.055,-.568,.022,0x619e6a);
          }
          for(let j=0;j<7;j++)ball(.409+rand()*.395,1.193+rand()*1.013,-.557,.047,.054,.032,0xa1fff8,4,1);
        });
        at(4.227,-3.928,0,()=>chest(chestnut));
        break;
      case 'lockhart':
        for(const s of sides)at(3.972+s*.87,-.471,s*.19,()=>{
          chest(s>0?plum:teal,1.37,.656,.957);
          if(s>0)stack(.159,.658,.029,4,.765);
          else for(let j=0;j<3;j++)box(0,.691+j*.071,0,.86,.071,.689,cloth[j+1],'cloth',j*.113);
        });
        walls(()=>banner(0,3.4,0,1.451,3.939,c),-1.284,6.391);
        break;
      case 'umbridge':
        at(-4.239,1.178,0,()=>{
          cyl(-.77,1.002,-.331,.213,.212,.008,cream,16);
          for(let i=0;i<16;i++)cyl(-.77+.203*Math.sin(tau*i/16),1.003,-.331+.204*Math.cos(tau*i/16),.052,.052,.009,cream,5);
          lathe(-.77,1.012,-.331,[[0,.082],[.113,.127,0xe3a0b0],[.195,.063,0xeeb5ba],[.223,.074,gold]]);
          for(let j=-2;j<=2;j++){
            const x=-.77+.098*j,y=1.638-.05*j*j;
            beam(-.77,1.208,-.331,x,y,-.288,.009,0x6d7228);
            ball(x,y,-.288,.067,.057,.061,j%2?0xb87843:0xbf7467,5);
          }
        });
        at(4.597,-.912,q,()=>{
          cabinet(2.91,3.054,0xb76385,0xd28f9e);
          for(let j=0;j<3;j++)for(const s of sides){
            const x=s*.539,y=1.111+j*.691;
            arc(x,y,-.517,.302,cream,.302);
            arc(x,y,-.524,.29,bronze,.025);
            ball(x,y,-.511,.149,.136,.036,j%2?ash:walnut,5);
            for(const v of sides){
              cyl(x+.092*v,y+.061,-.523,.066,.004,.148,walnut,4);
              front(x+v*.055,y+.007,-.557,.031,.031,cream);
            }
            front(x,y-.136,-.549,.213,.043,pick(cloth));
          }
        });
        at(4.196,2.392,.397,()=>seat(c,true));plant(-4.243,0,-4.496,1.417);break;
      case 'snape':
        for(const z of [-2.926,1.271])at(4.27,z,q,()=>{
          desk(3.536,1.241,walnut);
          for(let j=0;j<6;j++)bottle((j-2.5)*.557,1,.058,pick(gem),.465+rand()*.353);
          box(0,1.813,.524,3.55,1.714,.158,ebony);
          box(0,2.029,.258,3.589,.098,.621,chestnut);
          for(let j=-3;j<=3;j++){
            const x=j*.45;
            front(x,2.312,.079,.283,.422,pick(gem),'glass');
            front(x,2.571,.079,.191,.103,bronze);
            front(x,2.267,.069,.229,.063,parchment);
          }
        });
        break;
      case 'mcgonagall':
        at(4.425,-1.672,.737,()=>seat(0x306640,true));
        at(3.376,1.862,0,()=>{round(.655,.834);stack(0,.835,0,5,.59)});
        for(const s of sides)at(4.136*s,-5.595,pi,()=>shelf(2.701,3.428));
        lamp(4.1,-1.53,3.141,0xfbd889);break;
      case 'slughorn':
        if(t?.season==='winter')christmasParty();
        else for(let j=-1;j<=1;j++)lamp(4.331*fitX+j*.931,-.313*fitZ,3.85+.469*Math.abs(j),0xff745f);
        at(4.331,-.313,0,()=>{
          round(.951,.931);cup(-.394,.933,.112);cup(.375,.933,.251);bottle(0,.933,-.154,0xfcb629,.68);
        });
        for(const s of sides)at(4.429,s*2.472,s>0?0:pi,()=>seat(c,true));
        break;
      case 'filch':
        lamp(-3.823,1.219,2.727,0xffcc82);
        walls(()=>drawers(3.619,2.083,5),-3.933,6.231);
        at(4.51,0,.316,()=>{
          desk(2.117,1.131);paper(0,1,0);stack(.636,1,0);light(-.654,1,.11,.233);
        });
    }
  }
  function galleryBack(c){
    for(const s of sides)at(s*4.046,5.859,0,()=>{
      banner(0,2.99,0,1.717,3.96,c);block(2.067,.18);
    });
  }
  function barCounter(gloomy=false){
    at(-4.134,-.1,-q,()=>{
      block(6.811,1.193);
      box(0,.567,0,6.826,1.134,1.145,walnut);
      box(0,1.163,0,7.022,.164,1.376,chestnut);
      for(let i=-2;i<=2;i++) {
        const x=i*1.315;
        trim(x,.583,-.578,1.221,.913,bronze,.049);
        const c=gloomy?0x49663e:0xd29137;
        cyl(x,1.246,0,.13,.14,.259,c);
        cyl(x,1.505,0,.153,.149,.061,cream);
        if(i%2)light(x+.472,1.246,.257,.393);
      }
    });
    walls(()=>lamp(0,0,3.743,gloomy?0xfec75e:0xffdd81),-.891,3.976);
  }
  // Scallops and a miniature porcelain service at the tea shop only. The
  // silhouette, piping and folds are static, built into the table mesh.
  function teaService(xside,table){
    const rim=(i,k)=>{
      const a=i*tau/30,r=.967+k*(.046+.034*Math.cos(10*a));
      return p(r*Math.sin(a),.911-k*(.301+.057*Math.cos(a*5)),r*Math.cos(a));
    };
    for(let i=0;i<30;i++){
      b.quad(rim(i,0),rim(i+1,0),rim(i+1,.84),rim(i,.84),[0xef9cab,0xc45a81,0xffb0c1][i%3],'cloth');
      b.quad(rim(i,.84),rim(i+1,.84),rim(i+1,.936),rim(i,.936),0xffebd5);
      b.quad(rim(i,.936),rim(i+1,.936),rim(i+1,1),rim(i,1),i%3?0x8f3459:0xe95492);
    }
    const china=0xfbecda,petal=table?0xf7b1a4:0x9fc8dc;
    // Point the spout away from the central candle.
    at(xside*.033,.314,-q+xside*.173,()=>{
      lathe(0,0,0,[[0,.115],[.021,.118,gold],[.085,.178,china],[.194,.193,china],[.215,.189,petal],
        [.279,.137,china],[.293,.114,gold],[.308,.128,petal],[.339,.032,china],[.382,0,gold]],10);
      chain([[.132,.109,0],[.234,.142,0],[.29,.27,0],[.367,.29,0]],[.054,.043,.031],china,6);
      beam(.354,.285,0,.375,.293,0,.034,gold,6);
      curve(u=>[-.13-.176*Math.sin(pi*u),.182+.094*Math.cos(pi*u),0],6,.017,petal,4);
    },.917);
    for(const s of sides){
      const x=s*.489,z=-s*.068;
      lathe(x,.917,z,[[0,.108],[.022,.179,china],[.032,.183,gold],[.027,.108,china],
        [.029,.066,china],[.103,.108,petal],[.166,.113,china],[.17,.118,gold],[.163,.101,china],
        [.146,.098,china],[.146,0,0xa45529]],8);
      curve(u=>[x+s*.035,.917+.109+.043*Math.cos(pi*u),z-.093-.078*Math.sin(pi*u)],5,.012,china);
      beam(x-s*.142,.971,z-.072,x-s*.076,.935,z+.15,.009,silver,4);
    }
  }
  function cafe(c,publicHouse=false){
    const fancy=id==='tea',div=id==='divination';
    if(div){
      cyl(0,5.774,0,.154,.253,.265,bronze,8);
      cyl(0,5.686,0,.017,.139,.147,gold,8);
      // A tented silk ceiling. The stitched gores meet at the central
      // rosette, leaving the silver ladder by the hatch unobstructed.
      for(let j=0;j<32;j++){
        const point=(i,k)=>{
          const a=i*tau/32,r=1.24+3.46*k;
          return [r*Math.cos(a),5.874-k*1.031-.804*Math.sin(pi*k),r*Math.sin(a)];
        };
        for(let k=0;k<5;k++){
          const a=k/5,t=(k+1)/5;
          b.quad(p(...point(j,a)),p(...point(j+1,a)),p(...point(j+1,t)),p(...point(j,t)),j%2?0x821e3d:0x5b1945,'cloth');
          if(!(j%4))beam(...point(j,a),...point(j,t),.021,gold);
        }
        const joint=point(j,0);
        beam(...joint,...point(j+1,0),.065,bronze,5);
        if(!(j%4)){
          beam(...joint,joint[0],6.431,joint[2],.029,gold,5);
          beam(...joint,0,5.972,0,.04,gold,5);
        }
        const a=point(j,1),c=point(j+1,1),m=point(j+.5,1);
        beam(...a,...c,.041,bronze);
        b.face(p(...a),p(...c),p(m[0],4.431,m[2]),null,j%2?plum:wine,'cloth');
        cyl(m[0],4.29,m[2],.052,.014,.154,gold,5);
        if(!(j%4))beam(...a,a[0],6.41,a[2],.018,bronze);
      }
    }
    for(const s of (publicHouse?[1]:sides)){
      for(let j=0;j<2;j++)at(s*4.003,-2.817+j*4.503,j*.065,()=>{
        round(.93,.87,publicHouse?walnut:chestnut);
        if(!publicHouse)cyl(0,.862,0,.948,.967,.049,c,fancy?30:10,'cloth');
        if(div){
          // Curved silk tablecloth, piping and tassels.
          for(let i=0;i<20;i++){
            const P=(j,k)=>p(Math.sin(j*pi/10)*(.962+.042*k),.911-(.316+.047*Math.sin(j*2.49))*k,Math.cos(j*pi/10)*(.962+.042*k));
            b.quad(P(i,0),P(i+1,0),P(i+1,1),P(i,1),i%2?0x882748:0x632442,'cloth');
            b.quad(P(i,.92),P(i+1,.92),P(i+1,1),P(i,1),gold);
          }
          lathe(0,.914,0,[[0,.251],[.06,.223,bronze],[.092,.281,gold],[.125,.231,bronze]],9);
          ball(0,1.232,0,.24,.24,.24,0x9776ca,11,1);glow(0,1.226,0,.413,0x976ce2);
          ball(-.115,1.34,-.179,.04,.051,.026,0xffe3ff,5,1);
          ball(-.056,1.391,-.18,.012,.012,.011,0xffffff,4,1);
        }else if(fancy){
          teaService(s,j);
          light(0,.915,0,.417);
        }else light(0,.873,0,.417);
        for(const v of sides){
          at(v*.106,v*1.486,v>0?0:pi,()=> {
            if(div){
              block(.868,.868);
              cyl(0,0,0,.365,.477,.39,pick(cloth),8,'cloth');
              cyl(0,.388,0,.479,.373,.114,c,8,'cloth');
            }else seat(c,false);
          });
          if(fancy)continue;
          const y=publicHouse?.872:.917;
          cyl(-v*.234,y,v*.484,.168,.178,.034,cream);
          cyl(-v*.234,y+.033,v*.484,.065,.106,.14,publicHouse?bronze:marble);
          cyl(-v*.234,y+.171,v*.484,.083,.083,.013,chestnut);
        }
      });
    }
  }
  function snakeColumn(x,z,c){
    at(x,z,0,()=>{
      block(1.321,1.221);
      box(0,.137,0,1.34,.274,1.174,ash,'stone');
      lathe(0,0,0,[[.261,.606],[.38,.581,c],[.46,.479,0x496357],[4.901,.382,c],[5.09,.449,c],
         [5.238,.417,slate],[5.617,.681,c],[5.759,.691,0x44625c],[5.8,.604,c],[6.513,.683,c]],12,'stone');
      const a=x<0?-.753:.753, sign=Math.sign(x);
      const body=u=>[(.527-.018*u)*Math.sin(a+sign*u*14),4.376-3.972*u,(.527-.018*u)*-Math.cos(a+sign*u*14)];
      const snake=0x577e6b;
      const n=43; curve(body,n,Array.from({length:n},(_,i)=>.041+.119*(1-(i/n)**2)),snake,6);
      const [X,Y,Z]=body(0);
      beam(X,Y,Z,X-sign*.315,Y+.241,Z-.221,.137,snake,6);
      at(X-sign*.342,Z-.244,a,()=>{
        ball(0,4.607,0,.219,.151,.352,snake,8);
        for(const v of sides){
          ball(.127*v,4.634,-.224,.047,.046,.035,black,5);
          front(.125*v,4.64,-.261,.011,.021,teal);
          streak(0,4.593,.12*v,4.611,-.332,.009,coal);
        }
      });
    });
  }
  function chamberVault(){
    // The first sight line follows a long sequence of pairs of stone serpents
    // into the green haze. Ribs meet below the vault instead of crossing it.
    const rows=Math.max(3,Math.round(3*fitZ)),dx=3.29*fitX;
    const inner=2.633*fitX,end=5.86*fitZ;
    flat(0,.026,0,inner*2,2*end,0x506964,'marble',0,2,7);
    for(let j=-7;j<=7;j++){
      flat(0,.028,1.545*j,2*inner-.925,.022,0x293e36);
      for(const s of sides){
        const x=s*(1.103+(j%2)*.429);
        flat(x,.029,1.545*j+.774,.014,1.543,0x3a5144);
      }
    }
    for(let i=0;i<rows;i++){
      const z=(-5.227+i*9.342/(rows-1))*fitZ;
      for(const s of sides){
        snakeColumn(s*3.29,z/fitZ,0x6b7b79);
        // Scalloped keystone moulding and weathered capitals.
        const rib=(k,y=0,d=0)=>{
          const t=k/10;
          return p((dx-.378)*(1-t)*s,5.176+.991*Math.sin(q*t)+y,z+d);
        };
        for(let k=0;k<10;k++){
          b.quad(rib(k,.217,-.165),rib(k+1,.217,-.165),rib(k+1,0,-.165),rib(k,0,-.165),k%2?0x63716c:0x485f59,'stone');
          b.quad(rib(k,.217,.165),rib(k+1,.217,.165),rib(k+1,0,.165),rib(k,0,.165),0x354941,'stone');
          b.quad(rib(k,0,-.165),rib(k+1,0,-.165),rib(k+1,0,.165),rib(k,0,.165),0x293d32,'stone');
        }
        // Long diagonal shadows across the worn flagstones (II, ch.17).
        const shadow=(v,d)=>p(s*(dx-3.928*v),.046,z+.854*v+d*(.617-.239*v));
        b.face(shadow(0,-1),shadow(0,1),shadow(1,1),shadow(1,-1),0xffffff,'shade',4,1,1,.863);
        for(const y of [.344,5.098,5.697])cyl(s*dx,y,z,y<1?.615:.58,y<1?.611:.677,.075,0x415650,10,'stone');
        if(i%2===0){
          // Cold light escapes from the seams of the pool surround.
          const X=s*(inner+.259);
          flat(X,.041,z-.336,.253,1.912,0x296d5a,'warm',2);
          glow(X,.413,z-.593,1.589,0x54deac,.363);
        }
      }
      cyl(0,5.893,z,.117,.249,.581,0x486354,8,'stone');
    }
    for(const s of sides){
      flat(s*4.381*fitX,.023,0,3.496*fitX,11.722*fitZ,0x427267,'water',0,2,6*fitZ);
      for(const edge of [inner,6.129*fitX]){
        box(s*edge,.062,0,.182,.148,2*end,0x3f5856,'stone');
        box(s*edge,.144,0,.069,.029,2*end,0x9ab9a2,'marble');
      }
      for(let j=0;j<25;j++) {
        const x=4.184+rand()*1.434,z=rand()*end*2-end;
        flat(x*s*fitX,.032,z,.092+rand()*.314,.022,0x80a99b);
      }
      for(let j=-5;j<=5;j++){
        const z=j*end*.184;
        flat(s*(inner-.249),.028,z,.064,.878,0x324d44);
        flat(s*(inner-.381),.029,z,.043,.873,0x96a89b);
      }
      at(2.235*s,6.453,0,()=>{
        const stone=0x465e56;
        box(0,3.031,.073,.488,6.061,.588,stone,'stone');
        for(let i=0;i<9;i++){
          diamond(0,.624+.594*i,-.237,.162,.288,0x76907b);
          diamond(0,.624+.594*i,-.242,.096,.21,0x344e45);
        }
        glow(0,.361,-.346,2.67,0x50e9a4,.546);
      });
    }
    at(0,6.432,0,()=>{
      box(0,3.141,.43,4.692,6.234,.199,0x1e342c,'stone');
      stoneFounder();
    });
  }
  function stoneFounder(){
    block(3.011,1.697,0,-.064);
    const pale=0x99a496,grey=0x667a72,low=0x415350;
    for(const s of sides){
      ball(s*.782,.222,-.229,.408,.287,.599,grey,10);
      for(let j=0;j<5;j++)ball(s*(.51+j*.132),.173,-.811+.046*j,.091,.099,.161,grey,6);
    }
    const fold=(i,y,w,d,j)=>p(Math.sin(tau*i/48)*w*(1+.042*(i%2)),y,-Math.cos(tau*i/48)*d+j);
    for(let i=0;i<48;i++){
      const row=(y,w,d,z)=>[fold(i,y,w,d,z),fold(i+1,y,w,d,z)];
      const [a,k]=row(.361,1.391,.71,0),[d,h]=row(2.831,.859,.642,.064);
      const [f,g]=row(4.416,1.173,.572,.036),[v,w]=row(4.904,.559,.445,.099);
      b.quad(a,k,h,d,i%2?grey:low,'stone',0,.17,1);
      b.quad(d,h,g,f,i%2?pale:grey,'stone',0,.17,1);b.quad(f,g,w,v,grey,'stone');
    }
    ball(0,5.318,0,.683,.764,.601,pale,13);
    ball(0,4.948,-.324,.558,.456,.409,grey,12);
    for(const s of sides){
      ball(s*.646,5.27,-.006,.106,.231,.152,grey);
      ball(s*.267,5.385,-.519,.195,.084,.049,low,8);
      ball(s*.265,5.376,-.552,.079,.049,.031,grey);
      beam(.094*s,5.428,-.571,.49*s,5.494,-.464,.094,pale,7);
      ball(.332*s,5.187,-.461,.187,.184,.149,pale,7);
      chain([[s*.92,4.316,0],[s*1.289,3.243,0],[s*.866,2.737,-.559]],[.313,.377],grey,9);
      ball(s*.758,2.681,-.62,.197,.261,.158,pale,8);
      for(let i=0;i<4;i++)beam(s*(.617+.084*i),2.695,-.744,s*(.579+.096*i),2.367,-.666,.048,pale);
    }
    ball(0,5.245,-.577,.129,.278,.236,pale,8);
    ball(0,5.105,-.702,.21,.115,.156,grey,9);
    for(const s of sides)ball(s*.105,5.069,-.831,.039,.029,.018,low);
    ball(0,4.884,-.722,.237,.071,.041,0x1f3331,10);
    for(let j=-10;j<=10;j++){
      let x=j*.043;
      chain([[x,4.741+.883*x*x,-.69],[x*.788,4.014,-.756],[x*.611,2.49,-.787],[x*.487-.069,.644+.099*(j%3)+4*x*x,-.856]],
        [.047,.039,.023],j%3?0x82938a:pale,5);
    }
  }
  function sinkRoom() {
    walls(v=>bathSink(v===1),-2.489,5.992);
    walls(()=>bathSink(),1.369,5.992);
    for(const s of sides)at(s*4.19,5.764,0,()=>{
      block(3.49,1.097);
      box(0,1.463,.498,3.499,2.93,.149,slate,'tile');
      for(const z of [-1,0,1]){
        box(z*1.135,1.359,-.538,1.047,2.167,.089,s>0?0x425768:0x446962);
        box(z*1.135+.395,1.273,-.638,.121,.101,.114,bronze,'metal');
      }
      for(let j=0;j<=3;j++) box((j-1.5)*1.133,1.451,0,.064,2.894,1.131,ash,'tile');
    });
    for(const s of sides)flat(s*3.424,.014,.089,2.636,4.085,0x688a90,'water');
  }
  function tub() {
    // The water stays flush so visitors can wade in from the poolside.
    const span=6.40,depth=6.15;
    flat(0,.041,0,16.839,18.9,marble,'marble',0,6,7);
    flat(0,.054,0,span*2,depth*2,0x4bb6c7,'water',0,6,6);
    for(const s of sides){
      box(s*(span+.133),.111,0,.297,.166,2*depth+.528,marble,'marble');
      box(0,.111,s*(depth+.126),2*span,.166,.249,marble,'marble');
      for(let i=-1;i<=1;i++){
        const r=.466+.071*i,c=i?0x427186:gold;
        flat(s*(span+r),.056,0,.041,2*depth+2*r,c);
        flat(0,.056,s*(depth+r),2*span+2*r,.041,c);
      }
      at(s*(span+.133)/fitX,0,s*q,()=>taps(28,.423));
      at(0,s*(depth+.126)/fitZ,s<0?pi:0,()=>taps(28,.448,true));
    }
    function taps(n,d,end=false){
      // Four banks with gaps at the two access points and diving board.
      for(let j=0;j<n;j++){
        const x=(j-(n-1)*.5)*d;
        if(end&&((j>=12&&j<=15)||(j>=20&&j<=21)))continue;
        cyl(x,.192,0,.047,.04,.284,gold,5);
        beam(x,.436,0,x,.436,-.183,.039,gold,5);
        cyl(x,.389,-.184,.046,.039,.076,gold,5);
        cyl(x,.472,0,.062,.041,.053,gem[j%5],5,'',.31);
        if((j+n)%7===0)beam(x,.395,-.184,x,.072,-.244,.016,0xace7ff,4,.39);
      }
    }
    at(-3.136/fitX,-(depth-.031)/fitZ,0,()=>{
      for(const v of sides)box(v*.197,.385,-.606,.084,.692,.114,bronze,'metal');
      box(0,.723,0,.611,.088,2.079,0x408282,'cloth');
    });
    // Stylised mermaid on a rock.
    at(0,6.641,0,()=>{
      box(0,3.114,0,3.664,2.704,.162,bronze);
      front(0,3.114,-.092,3.518,2.561,0x376582,'water');
      trim(0,3.114,-.119,3.564,2.606,gold,.089);
      for(let j=-2;j<=2;j++)diamond(.519*j,2.264,-.122,.599,.201+.107*Math.cos(j*2),0x59606b);
      b.quad(p(-.672,2.733,-.129),p(-.427,3.07,-.129),p(.774,2.658,-.129),p(1.008,2.219,-.129),0x65c3ad);
      for(const v of sides)b.quad(p(.897,2.313,-.135),p(1.295,2.291+v*.375,-.135),p(1.431,2.363+v*.347,-.135),p(1.144,2.248,-.135),0xa1dfc3);
      streak(-.606,2.857,-.77,3.261,-.152,.213,0x52838a);
      iris(-.858,3.452,-.17,.226,cream);
      for(let j=0;j<7;j++)for(let i=0;i<12;i++){
        const strand=u=>[-.955-.051*j+.117*Math.cos(u*.515),3.683-u*.081-.076*j];
        streak(...strand(i),...strand(i+1),-.189,.039,j%2?gold:ochre);
      }
    });
    beam(0,4.289,0,0,6.413,0,.073,bronze);
    for(let j=0;j<10;j++){
      const x=1.136*Math.sin(j*tau/10),z=1.136*Math.cos(j*tau/10);
      chain([[0,4.384,0],[x*.68,4.184,z*.68],[x,4.558,z]],.047,gold,5);
      light(x,4.548,z,.313);
    }
  }
  function chessman(r=.38,rank=0,c=marble) {
    block(.792,.792);
    if(rank===4||rank===5){
      lathe(0,0,0,[[.028,r],[.112,r,c],[.227,r*.623,c],[.412,r*.653,c],[.881,r*.366,c],[.954,r*.739,c],[1.021,r*.809,c]],10,'marble');
      if(rank===4){
        beam(0,1.041,.136,0,1.507,.043,.207,c,8);
        beam(0,1.527,.113,0,1.388,-.302,.135,c,7);
        for(const s of sides){
          ball(s*.129,1.516,-.077,.025,.034,.031,gold,5);
          cyl(s*.102,1.571,.021,.069,.005,.167,c,5);
        }
      }else{
        ball(0,1.239,0,.192,.246,.184,c,8);
        cyl(0,1.347,0,.167,.016,.289,c,8);
        ball(0,1.653,0,.059,.058,.059,gold);
      }
      return;
    }
    cyl(0,0,0,r,r*.863,.135,c,7,'marble');
    cyl(0,.135,0,r*.677,r*.352,.652+rank*.212,c,7,'marble');
    cyl(0,.788+rank*.212,0,r*.607,r*.544,.099,c,7,'marble');
    if(rank===0)ball(0,1.087,0,r*.646,.242,r*.646,c,6);
    else if(rank===1){
      cyl(0,1.075,0,.179,.277,.31,c,7,'marble');
      for(const s of sides)box(s*.184,1.434,0,.138,.157,.213,c,'marble');
    }else{
      cyl(0,1.297,0,.147,.309,.413,c,8,'marble');
      cyl(0,1.708,0,.332,.091,.136,gold,8);
      if(rank===3){
        cyl(0,1.818,0,.065,.067,.34,bronze,5);
        box(0,2.021,0,.291,.063,.062,bronze,'metal');
      }else ball(0,1.88,0,.093,.116,.093,gold,5);
    }
  }
  function debris(x,z,w=2){
    at(x,z,0,()=>{
      block(w,w*.812);
      for(let j=0;j<12;j++) {
        const d=.237+rand()*.562;
        box((rand()-.5)*w*.724,j<7?d*.365:d*.457+.209,(rand()-.5)*w*.655,d,d*.727,d*.781,pick([slate,ash,0x604f44,0xa79b90]),'stone',rand()*pi);
      }
    });
  }
  function forestTree(x,z,main=false){
    at(x,z,0,()=>{
      block(1.36,1.36);
      const bark=0x624533,shade=0x422e24,sign=Math.sign(x);
      function limb(path,radii,n){
        let tail;
        path.forEach(([u,y,v],i)=>{
          const row=Array.from({length:n},(_,j)=>{
            const a=tau*j/n,r=radii[i]*(1+.133*Math.cos(j*2.56+i*.194));
            return p(u+r*Math.sin(a),y,v+r*Math.cos(a));
          });
          if(tail)for(let j=0;j<n;j++){
            const k=(j+1)%n;
            b.quad(row[j],row[k],tail[k],tail[j],j%3?bark:shade,'bark',0,.18,.75);
          }
          tail=row;
        });
      }
      const top=.298*sign;
      limb([[0,0,0],[-top*.61,.53,-.046],[-top*.58,1.572,.176],[top,2.59,-.067],[top*.848,3.678,.209],[top*2.05,5.164,.021]],
        [.774,.483,.409,.363,.261,.108],16);
      for(let j=0;j<10;j++){
        const a=j*tau/10+rand()*.18,dx=Math.sin(a),dz=Math.cos(a),l=.682+rand()*.701;
        limb([[dx*l,.028,dz*l],[dx*.52,.197,dz*.52],[dx*.262-top*.61,.746,dz*.214]],[.035,.207,.156],6);
        for(let i=0;i<4;i++)leaf([dx*.613,.026,dz*.617],[dx*l+(i-2)*.108,.151+rand()*.334,dz*l],[.031,.064][i%2],.012,0x6c9447);
      }
      for(let j=0;j<8;j++){
        const a=j*tau/8+rand()*.489,w=1.593+rand()*.712,dx=Math.cos(a),dz=Math.sin(a);
        const y1=2.74+rand()*.934,h=4.737+rand()*.727;
        const x1=w*dx,z1=w*dz,ux=dx*w*.442+.283*sign,uz=dz*w*.562+.044;
        limb([[top*.892,y1,.052],[ux,y1+.559,uz],[x1*.765,h-.472,z1*.74],[x1,h,z1]],[.173,.119,.086,.026],7);
        for(const v of sides){
          const ux1=x1*.832+dz*.794*v,uz1=z1*.823-dx*.733*v;
          chain([[ux,y1+.557,uz],[ux1*.742,h-.313,uz1*.744],[ux1,h+.169,uz1]],[.058,.034],shade,4);
          for(let k=0;k<10;k++){
            const u=rand()*tau,t=.528+rand()*.427,r=.773+rand()*.424;
            const root=[ux1*.882,h+t*.471,uz1*.882];
            const end=[root[0]+r*Math.cos(u),h+rand()*.55-.414,root[2]+r*Math.sin(u)];
            leaf(root,end,.346,.168,pick([0x405b2f,0x386536,0x719747,0x294e30,0x56813c,0x73914b]));
            if(k%2===0)leaf([end[0]*.908,end[1]+.167,end[2]*.882],[end[0]+.186,end[1]-.152,end[2]+.115],.133,.058,0x709e55);
          }
        }
      }
    });
  }
  function shop(){
    const sweets=id==='honeydukes',rose=0xda547e,mint=0x48bca7,violet=0x562777,tangerine=0xef711a;
    // Merchandise stays within the four existing furniture footprints. The
    // confectioner stacks stock in tiers. The joke shop uses staggered bays.
    function parcel(x,y,z,w,h,c,ribbon){
      box(x,y+h*.5,z,w,h,w*.84,c,'cloth');
      box(x,y+h-.039,z,w*1.05,.078,w*.89,c,'cloth');
      front(x,y+h*.5,z-w*.45,.058,h,ribbon);
      front(x,y+h*.52,z-w*.456,w,.051,ribbon);
      flat(x,y+h+.004,z,.058,w*.88,ribbon);
      for(const side of sides)b.face(p(x,y+h,z),p(x+side*w*.27,y+h+.084,z),p(x+side*w*.29,y+h+.016,z),null,ribbon);
    }
    function bonbonJar(x,y,z,r,h,c){
      lathe(x,y,z,[[0,r*.78],[.07*h,r,gold],[.57*h,r,c],[.76*h,.71*r,c],[.84*h,.76*r,cream],
        [.92*h,.41*r,gold],[h,0,bronze]],8);
      front(x,y+.371*h,z-r-.004,r*1.38,.231*h,cream,'paper');
      diamond(x,y+.371*h,z-r-.008,.241*r,.089*h,rose);
    }
    function spinner(x,y,z,r,theta,c,d){
      for(let j=0;j<5;j++){
        const pos=(u,k,depth)=>p(x+r*k*Math.sin((j+u)*tau/5+theta),y+r*k*Math.cos((j+u)*tau/5+theta),z+r*depth);
        b.face(pos(0,0,0),pos(0,1,0),pos(.81,.75,.08),null,c);
        b.face(pos(0,0,-.01),pos(.81,.75,.08),pos(.38,.49,-.23),null,d);
      }
      iris(x,y,z-r*.086,r*.125,gold);
    }
    function spring(x,y,z,h,drift,c){
      parcel(x,y,z,.562,.353,c,gold);
      curve(u=>[x+drift*u*u+.112*Math.sin(6*pi*u),y+.352+h*u,z+.112*Math.cos(6*pi*u)],23,.024,gold,3);
      const X=x+drift,Y=y+.371+h;
      ball(X,Y,z,.189,.173,.173,tangerine);
      for(let v of sides){
        iris(X+v*.07,Y+.03,z-.156,.054,cream);
        iris(X+v*.07+.012,Y+.03,z-.163,.025,black);
      }
      ball(X,Y-.034,z-.162,.058,.056,.07,wine,4);
    }
    at(-4.134,-.1,-q,()=>{
      block(6.811,1.193);
      box(0,.567,0,6.826,1.134,1.145,sweets?mint:violet);
      box(0,1.163,0,7.022,.164,1.376,sweets?cream:ochre);
      rail(0,.134,-.575,6.83,.108,.038,sweets?rose:walnut,gold);
      if(sweets){
        // Striped canopy, curved valance and fudge stairs below the jars.
        for(const a of sides)cyl(3.282*a,1.236,.367,.045,.045,1.842,bronze);
        for(let j=0;j<14;j++){
          const x=.49*j-3.43,c=j%2?rose:cream;
          b.quad(p(x,3.077,.47),p(x+.49,3.077,.47),p(x+.49,2.838,-.692),p(x,2.838,-.692),c,'cloth');
          const hem=i=>p(x+.1225*i,2.759-.188*Math.sin(i*pi/4),-.692);
          for(let i=0;i<4;i++)b.quad(p(x+.1225*i,2.838,-.692),p(x+.1225*(i+1),2.838,-.692),hem(i+1),hem(i),c,'cloth');
          front(x+.245,.625,-.576,.178,.849,cream);
        }
        for(let j=-4;j<=4;j++){
          const x=j*.716;
          bonbonJar(x,1.245,.223,.271,.771+.284*Math.cos(j*1.52),j%2?rose:mint);
          for(let k=0;k<3;k++)for(let i=0;i<3-k;i++)
            box(x+(i-1+k*.5)*.204,1.292+k*.094,-.368,.195,.094,.271,k%2?cream:0x7d3726,'');
        }
      }else{
        for(let j=0;j<12;j++){
          const x=(j-5.5)*.55;
          diamond(x,.63,-.577,.27,.407,j%2?tangerine:cream);
          diamond(x,.63,-.581,.101,.159,j%2?cream:violet);
        }
        for(let j=0;j<6;j++){
          const x=j*1.105-2.79;
          spring(x,1.245,-.09,.482+.33*Math.sin(j*1.48)**2,j%2?.166:-.21,j%2?plum:teal);
          if(j<5)parcel(x+.49,1.245,.314,.38,.225+.107*(j%3),j%2?tangerine:indigo,cream);
        }
      }
    });
    walls(()=>lamp(0,0,3.743,0xffdd81),-.891,3.976);
    corners(s=>{
      block(3.02,.847);
      if(sweets){
        box(0,1.89,.276,2.99,3.78,.18,s<0?teal:0x983252);
        for(const v of sides)box(v*1.443,1.9,0,.12,3.8,.762,cream);
        for(let j=0;j<4;j++){
          const h=.296+j*.873;
          box(0,h,0,3.032,.114,.811,cream);
          rail(0,h,-.407,3.022,.058,.019,rose);
          for(let i=-2;i<=2;i++){
            const x=i*.528,c=gem[(i+j+3+s)%5];
            if((i+j+s)%3===0)bonbonJar(x,h+.057,-.102,.202,.636,c);
            else parcel(x,h+.057,-.113,.411,.315+.218*Math.cos(i*1.367+j+s)**2,c,cream);
          }
        }
        for(let j=-3;j<=3;j++){
          const h=3.794-.035*j*j;
          box(j*.443,h,0,.443,.273,.743,s>0?rose:mint);
          diamond(j*.443,h,-.376,.118,.109,cream);
        }
      }else{
        for(let j=-1;j<=1;j++){
          const x=j*.967,n=j===s?4:j===0?3:2,h=n*.883+.303;
          box(x,h*.5,.307,.978,h,.178,j===0?walnut:violet);
          for(const k of sides)box(x+k*.451,h*.5,0,.077,h,.779,chestnut);
          for(let i=0;i<=n;i++){
            const y=i*.883+.193;
            box(x,y,0,1.009,.117,.835,i%2?bronze:ochre);
            if(i===n){
              beam(x,y,0,x,y+.624,0,.028,bronze);
              spinner(x,y+.586,-.042,.428,i,tangerine,indigo);
            }else if((i+j)%2===0){
              parcel(x,y+.059,-.038,.58,.302,i?plum:teal,gold);
              parcel(x-s*.072,y+.361,-.04,.41,.26,tangerine,cream);
            }else{
              cyl(x,y+.059,-.101,.284,.309,.084,violet,9,'cloth');
              loft((u,v,d)=>p(x+u,y+v,d-.101),[[.141,.21,.21],[.346,.19,.187,indigo,.047*s],
                [.424,.166,.163,tangerine,.095*s],[.613,.097,.086,indigo,.139*s],[.724,0,0,plum,.25*s]],8);
            }
          }
        }
      }
    });
    at(4.127,-1.413,0,()=>{
      round(1.263,1.018,sweets?rose:violet);
      if(sweets){
        // A three-tier cake with almond drops, icing and peppermint wheels.
        for(let i=0;i<3;i++){
          const r=.928-.224*i,h=1.018+.324*i;
          lathe(0,h,0,[[0,r],[.044,r*1.024,gold],[.06,r*.95,cream],[.238,r*.95,i%2?mint:rose],
            [.291,r*.973,cream],[.324,r*.898,cream],[.324,0,cream]],16);
          for(let j=0;j<16;j++){
            const a=j*tau/16;
            ball(r*.799*Math.sin(a),h+.329,r*.799*Math.cos(a),.071,.077,.071,j%2?rose:mint,4);
          }
        }
        for(let i=-1;i<=1;i++)at(i*.249,-i*.226,.87+i*.256,()=>{
          const h=i===0?2.837:2.409;
          cyl(0,1.989,0,.027,.027,h-1.989,cream,5);
          const candy=(k,a,d=0)=>p(.229*k*Math.sin(a+k),h+.229*k*Math.cos(a+k),-.024*k+d);
          for(let j=0;j<24;j++){
            const a=j*tau/24,d=(j+1)*tau/24,c=j%4<2?cream:rose;
            b.face(candy(0,a),candy(.5,a),candy(.5,d),null,c);
            b.quad(candy(.5,a),candy(1,a),candy(1,d),candy(.5,d),c);
            b.quad(candy(1,a),candy(1,d),candy(1,d,.053),candy(1,a,.053),c);
            b.face(candy(0,a,.053),candy(1,a,.053),candy(1,d,.053),null,c);
          }
        });
      }else{
        at(.37,-.576,.463,()=>spring(0,1.018,0,.859,-.207,teal));
        at(-.607,.452,1.147,()=>spring(0,1.018,0,.46,-.086,plum));
        at(.082,.145,.778,()=>{
          parcel(0,1.018,0,.743,.558,tangerine,indigo);
          beam(0,1.558,0,.233,2.732,0,.057,bronze);
          spinner(.233,2.732,-.058,.947,.386,violet,tangerine);
          spinner(.233,2.732,-.142,.585,-.236,cream,teal);
        });
      }
    });
    for(const s of sides)lamp(s*4.282,-1.811,3.621,sweets?0xff9dcd:0xf1ce7c);
  }
  function rope(x1,x2,z,h) {
    for(const x of [x1,x2]) {
      cyl(x,0,z,.213,.091,.189,gold);cyl(x,.187,z,.044,.044,h-.143,gold);
      ball(x,h+.073,z,.092,.103,.093,gold,5);
    }
    for(let j=0;j<6;j++) {
      const y=m=>h-Math.sin(pi*m/6)*.351;
      beam(x1+(x2-x1)*j/6,y(j),z,x1+(x2-x1)*(j+1)/6,y(j+1),z,.043,wine);
    }
    block(x2-x1,.145,(x1+x2)/2,z);
  }
  function tavern(gloomy) {
    barCounter(gloomy);
    cafe(gloomy?teal:wine,true);
    if(gloomy){
      // The portrait opens above the mantelpiece. Use its canvas alone,
      // without the second fireplace and the staircase in the illustration.
      at(0,6.386,0,()=>{
        hearth(3.195);
        box(0,4.297,.123,3.117,3.788,.688,0x64524d,'brick');
        for(const s of sides){
          box(s*1.398,4.249,-.243,.152,3.583,.163,0x766558,'stone');
          light(s*1.143,2.456,-.489,.386)
        }
      });
      paintedPortrait(0,3.886,1.551,2.339,[[208,36],[298,25],[297,172],[208,168]],'portrait',6.029);
      at(-4.648,5.872,0,()=>drawers(2.389,1.241,3));
      at(4.579,5.859,0,()=>cabinet(2.183,2.812));
    }else{
      at(-4.327,5.94,0,()=>hearth());
      at(4.177,5.859,0,()=>cabinet(2.183,2.812));
    }
    for(let j=0;j<3;j++)at(-4.175+j*.888,-5.047,0,()=>{
      block(.802,.816);
      cyl(0,0,0,.396,.411,.916,walnut,8,'oak');
      for(const y of [.101,.769])cyl(0,y,0,.421,.427,.066,slate,7,'metal');
    });
  }
  function snakeWall(){
    block(3.542,.443);
    box(0,1.879,0,3.513,3.758,.418,0x667779,'stone');
    for(const s of sides) {
      const path=(j)=>[s*(.747+.386*Math.sin(j*.85)),.296+j*.187,-.291];
      for(let j=0;j<14;j++)beam(...path(j),...path(j+1),.083,0x66806e,5);
      const x=path(14)[0];
      ball(x,2.952,-.273,.211,.227,.12,0x98a995);
      for(const sign of sides)ball(x+sign*.097,3.038,-.392,.048,.056,.04,0x4effb5,4,1);
      glow(x,3.021,-.449,.364,0x29df98,.48);
    }
  }
  function paintedPortrait(x,y,w,h,uv,art='champions',z=6.79){
    // Four corners measured on a 490 by 276 preview of the room illustration
    // remove the original perspective from each painting.
    box(x,y,z,w+.17,h+.17,.132,walnut);
    trim(x,y,z-.073,w+.168,h+.168,bronze,.092);
    trim(x,y,z-.079,w+.074,h+.074,gold,.051);
    for(const s of sides){
      for(const v of sides)diamond(x+s*(w*.5+.033),y+v*(h*.5+.033),z-.086,.099,.142,gold);
      streak(x+s*w*.29,y+h*.5+.091,x,y+h*.5+.222,z-.071,.027,bronze);
    }
    diamond(x,y+h*.5+.199,z-.087,.09,.133,gold);
    const first=b.raw.length;
    front(x,y,z-.081,w,h,0xffedce,'art:'+art,.57);
    for(const [i,c] of [0,1,2,0,2,3].entries()){
      b.raw[first+10*i+3]=uv[c][0]/490;
      b.raw[first+10*i+4]=uv[c][1]/276;
    }
  }
  function collapsedTroll(){
    block(3.856,2.084);
    sleepingTroll(b,p,beam,cyl)
  }
  switch(id){
    case 'antechamber':
      // In the text the waiting room is empty, apart from travelling ghosts.
      corners(s=>banner(0,2.937,0,1.548,3.633,s>0?indigo:wine));
      walls(()=>banner(0,2.94,0,1.577,3.644,teal),-3.24,6.481);
      walls(()=>lamp(0,0,3.934,0xf8cb71),.587,3.731);
      break;
    case 'champions':
      at(-4.952,6.405,0,()=>hearth(3.219));
      paintedPortrait(-4.952,3.893,1.828,2.308,[[19,18],[97,34],[94,134],[18,126]]);
      paintedPortrait(4.224,3.453,1.393,2.173,[[134,26],[191,41],[189,134],[132,128]]);
      paintedPortrait(5.989,3.453,1.317,2.173,[[222,55],[266,65],[265,143],[218,139]]);
      for(const s of sides){
        rug(s*3.973,-.147,4.414,5.541);
        at(s*4.129,0,0,()=>{round(.879,.783);cup(-.297,.784,.142);cup(.31,.784,.176);light(0,.787,-.184)});
        for(const j of sides)at(s*4.171,j*1.798,j===1?s*.193:pi-s*.173,()=>seat(s>0?teal:wine,true));
      }
      break;
    case 'trophy':
      for(const s of sides)for(const z of [-3.021,2.618])at(s*4.431,z,s*q,()=>{
        desk(3.827,1.385);
        prizeCase((z>0?2:0)+(s>0?1:0));
        for(let j=0;j<3;j++){
          const x=(j-1)*1.178,h=.312+(j===1?.371:0),c=j===1?gold:silver;
          box(x,1.114,0,.694,.233,.61,ebony);
          front(x,1.114,-.309,.448,.108,parchment);
          if(j===2&&z*s>0){
            // Small statuette amongst the cups, on a turned base.
            lathe(x,1.232,0,[[0,.194],[.086,.177,gold],[.144,.101,bronze],[.212,.179,gold],[.452,.089,gold],[.699,.143,c],[.742,.058,c]],8);
            ball(x,2.068,0,.103,.127,.101,c,7);
            for(const v of sides){
              beam(x+v*.119,1.913,0,x+v*.204,1.738,-.027,.054,c,5);
              beam(x+v*.204,1.738,-.027,x+v*.104,1.654,-.108,.04,c,5);
            }
          }else{
            lathe(x,1.232,0,[[0,.211],[.051,.199,c],[.131,.053,c],[h-.104,.041,c],[h-.039,.084,bronze],[h,.057,c],[h+.047,.18,c],[h+.19,.279,c],[h+.451,.296,c],[h+.495,.322,cream],[h+.495,.291,c],[h+.39,.275,bronze]],9);
            cyl(x,1.613+h,0,.275,.276,.018,bronze,9);
            for(const v of sides)arc(x+v*.302,1.51+h,-.01,.155,c,.039);
          }
        }
      });
      galleryBack(ochre);break;
    case 'armour':
      for(const s of sides)for(const z of [-4.903,-2.832,2.832,4.903])at(s*3.82,z,s*.847,knight);
      galleryBack(wine);break;
    case 'passageway':case 'seventh':case 'fatlady':case 'pear':
      for(const s of sides) {
        const c=({passageway:indigo,seventh:plum,fatlady:0xbd5f85,pear:teal})[id];
        for(let j=0;j<2;j++)if(id!=='pear'||!j)at(5.247*s,-3.979+j*5.231,s*q,()=>{
          banner(0,2.91,0,1.931,3.911,c);
          box(0,.437,-.694,2.319,.132,.561,walnut);
          for(const k of sides)box(k*.879,.191,-.711,.162,.388,.454,chestnut);
          block(2.331,1.348,0,-.35);
        });
      }
      if(id==='pear'){
        corners(()=>{
          desk(2.423,1.091);
          cyl(0,1,0,.532,.731,.129,silver,8,'metal');
          for(let j=0;j<6;j++)ball(.418*Math.cos(j*1.047),1.212,.26*Math.sin(j*1.047),.139,.146,.135,pick([wine,ochre,0x75a333]),5);
          ball(0,1.318,0,.167,.185,.166,0x99bb42,6);
          cyl(0,1.388,0,.157,.066,.187,0x99bb42,7);cyl(0,1.566,0,.021,.016,.087,ebony,5);
        });
      }else if(id==='seventh'){
        at(3.981,4.77,0,()=>{
          block(3.38,.317);box(0,2.186,0,3.47,4.384,.21,bronze);
          front(0,2.147,-.122,3.188,4,0xf8deb8,'art:seventh');
          trim(0,2.145,-.127,3.252,4.093,gold,.047);
        });
      } else walls(()=>lamp(0,0,3.581,0xeeb168),1.033,3.282);
      break;
    case 'third':
      galleryBack(indigo);
      at(-3.873,-.214,-.386,()=>statue('witch',slate));
      at(4.03,-2.89,.379,()=>knight());
      at(-3.958,4.91,.134,()=>chest(0x55473c));break;
    case 'mirror':
      at(0,3.6,0,()=>mirror(bronze,4.27,4.36,'metal'));
      debris(4.185,4.132,3.126);debris(-4.148,4.69,2.065);
      debris(3.924,-2.085,2.361);debris(-4.316,-1.37,1.772);
      corners(()=>banner(0,3.06,0,1.57,3.994,0x564e59));break;
    case 'prefects':
      tub();
      corners(()=>{desk(2.331,1.082);for(let j=0;j<4;j++)box(.186,1.067+j*.133,0,.859,.134,.594,0xfff5e3,'cloth',j*.051);});
      break;
    case 'infirmary': {
      const beds=Math.round((14*fitZ-2.181)/3);
      for(const s of sides)for(let i=0;i<beds;i++)at((7-2.017/fitX)*s,(i+.5-beds/2)*(14-2.181/fitZ)/beds,s*q,()=>{
        bed(1.476,true);
        box(.962,.394,.744,.407,.792,.685,ash,'marble');
        block(.408,.686,.96,.746);
        if(!(i%2))cyl(.97,.792,.74,.163,.211,.098,marble,7);
        else if(i!==1||s>0)bottle(.971,.793,.747,0x56b790,.344);
        if((s===1&&i===1)||(s<0&&i===2)||(beds>6&&i===beds-3))at(-1.279,.034,q,screen);
        if(!(i%2)){
          flat(0,.756,-.914,1.392,.388,0x7396aa,'cloth');
          for(const v of sides)flat(0,.759,-.914+.133*v,1.391,.026,marble);
        }
        if(i===1&&s<0) {
          // Confectionery brought by visitors (I, ch.17).
          for(let k=0;k<3;k++)box(.963,.846+k*.109,.683,.379,.109,.423,[wine,teal,plum][k],'cloth',k*.133);
          flat(.943,1.124,.674,.411,.052,gold);
        }
      });
      corners(s=>{
        if(s<0){
          cabinet(2.132,2.939,0x708493,0x9bb4bf);
          for(const v of sides)front(v*.497,1.819,-.506,.727,1.499,0xa8bfc4,'glass');
        }else drawers(2.355,1.34,4);
      },6.156,2.775);
      at(2.941,4.265,.228,trolley);
      for(const s of sides)for(const z of [-3.942,0,3.942])lamp(s*3.207*fitX,z*fitZ,3.684,0xffde9b);
      break;
    }
    case 'shortcut':case 'gargoyle':
      if(id==='gargoyle')at(-4.204,-.131,-.41,()=>{
        plinth(.745,.791);
        at(0,0,0,()=>bust(ash,'dragon'),.791);
      });
      else at(-4.204,-.131,-.41,()=>knight());
      if(id==='shortcut'){
        // The concealed stair turns out through the left half of the end wall.
        at(4.112,5.861,0,()=>banner(0,2.99,0,1.717,3.96,indigo));
      }else galleryBack(teal);break;
    case 'slydoor':
      corners(()=>lamp(0,0,3.8,0x54efad));
      for(const s of sides) {
        at(4.381*s,.33,s*q,snakeWall);
        flat(s*3.926,.023,-1.496,2.972,6.974,0x435f65,'water');
      }
      break;
    case 'eagle':
      // The stair above the landing is reached through the moving oak door.
      for(const s of sides){
        at(s*5.663,6.628,0,()=>banner(0,3.531,0,1.577,3.568,indigo,bronze));
        at(s*4.679,4.312,s*.378,()=>{plinth();owl(0,1.054,0,bronze)});
      }
      break;
    case 'gryffindor':case 'ravenclaw':case 'slytherin':case 'hufflepuff': commons(id);break;
    case 'girls':case 'dorm':{
      // The stair comes up on opposite sides of the two rooms.
      const hand=id==='girls'?-1:1;
      for(const [i,{x,z,yaw,owner}] of bedsByRoom[id].entries())at(x,z,yaw,()=>{
        bed(1.612);
        at(0,-1.725,0,()=>{
          chest(i%2?chestnut:walnut,1.196,.546,.711);
          if(owner==='hermione'||owner==='neville')stack(0,.55,0,3,.42);
          else if(i!==0){
            // Folded house scarf, with one end hanging over the brass latch side.
            box(-.24,.561,-.032,.244,.041,.693,wine,'cloth');
            box(-.24,.433,-.375,.244,.285,.033,wine,'cloth');
            for(const y of [.336,.392])box(-.24,y,-.394,.245,.029,.01,gold,'cloth');
            for(let k=-4;k<=4;k++)box(-.24+.027*k,.276,-.375,.013,.042,.012,ochre,'cloth');
          }
        });
        const side=z>2?-Math.sign(x):Math.sign(x);
        at(side*1.354,.69,0,()=>{
          round(.349,.75);
          if(owner==='hermione')stack(0,.75,0,5,.4);
          else if(i%2===0)stack(0,.75,0,2,.354);
          else at(0,0,0,()=>readingLamp(0,0,true),-.25);
        });
      });
      at(hand*4.435,6.06,0,()=>cabinet(2.46,3.24));
      at(-hand*2.89,6.10,0,()=>{
        desk(2.63,1.12);
        stack(-.96,1,0,id==='girls'?5:2,.47);
        openBook(-.1,1,-.08,.83,.03,wine);feather(.48,1,.03);readingLamp(.99,.17,true);
        at(.19,-1.11,pi,()=>seat(wine));
      });
      break;
    }
    case 'kitchen':
      for(const s of sides) for(let j=0;j<2;j++)at(s*3.982,-3.715+j*5.021,q,()=>tableMeal(4.162));
      corners(s=>s<0?hearth():drawers(3.07,1.631,3));
      at(4.546,5.991,0,()=>{for(let i=-1;i<=1;i++)kettle(i*.882,1.713,0,bronze,.361);});
      break;
    case 'dungeon':
      for(const s of sides) for(let j=-1;j<=1;j++)at(s*4.91,j*3.901,s*q,()=>{
        block(3.416,.439);
        box(0,1.893,.219,3.416,3.786,.23,0x21232b,'stone');
        for(let j=-4;j<=4;j++)box(.361*j,1.867,0,.069,3.734,.069,slate,'metal');
        for(const y of [.356,3.34])box(0,y,0,3.53,.115,.115,slate,'metal');
        if(!j)lamp(0,-.752,2.726,0x65d4b9);
      });
      break;
    case 'ghosts':
      for(const s of sides)at(s*4.092,0,q,()=>{
        tableMeal(8.78,true);
        for(const z of [-3.63,-1.62,1.63,3.64])light(z,1.03,0,.619,0x6988ff);
        box(0,1.209,0,1.572,.419,.938,0xb2a2b7,'marble');
        box(0,1.453,0,1.662,.103,1.053,0xcebfce,'marble');
        flat(0,1.514,0,.168,.692,slate);flat(-.151,1.513,0,.89,.12,slate);
      });
      break;
    case 'library':case 'restricted': {
      const rare=id==='restricted',oak=rare?0x563a2a:chestnut;
      tierArches(rare);
      for(const s of sides){
        const run=14*fitZ-2.021,count=Math.round(run/4),bay=run/count;
        for(let j=0;j<count;j++)at((7-.788/fitX)*s,(j+.5-count/2)*bay/fitZ,s*q,()=>{
          shelf(bay-.093,5.68,oak);
          stackGallery(bay-.093);
          if(j===0||j===count-2){
            at(.65*s,-1.013,0,()=>ladder(0,3.104));
            if(rare&&s<0)at(-.614,-.407,0,folio,.166);
          }else lamp(-.68*s,-1.974,3.392,rare?0xd87b40:0xffc06d);
        });
        const tables=fitZ>=1.5?[-1.382,2.38]:[1.261];
        for(const z of tables)at(s*3.523,z,s*q,()=>{
          desk(3.931,1.441,oak);
          stack(-1.337,1,.054,3,.611);openBook(.182,1,.061,.911,.075,rare?coal:wine);
          feather(-.562,1,.14);readingLamp(1.48,.333,rare);
          paper(1.092,1,-.172,.603);
          for(const k of sides){
            const v=k*1.16;
            at(v,-1.144,pi-.091*s*k,()=>seat(rare?0x493539:teal));
          }
          at(.147,1.104,-.043*s,()=>seat(rare?0x493539:teal));
        });
        at(s*3.636,7-.792/fitZ,0,()=>shelf(3.313*fitX,4.931,oak));
        if(rare){
          at(s*3.636,7-1.235/fitZ,0,()=>{
            for(let j=-1;j<=1;j++)curve(t=>[-1.461+2.922*t,2.764+j*1.09-.76*Math.sin(pi*t),-.131],12,.022,bronze);
            box(0,1.923,-.131,.221,.212,.105,bronze,'metal');
            arc(0,2.063,-.13,.091,gold,.029);
          });
        }else{
          // Split low red cord at the far end leaves a single clear aisle into the stacks.
          at(s*2.104,7-1.699/fitZ,0,()=>rope(-.729,.729,0,.862));
          at(s*3.308,-4.223,s*.204,()=>{
            drawers(1.764,1.294,4);
            stack(-.424,1.374,0,3,.541);at(.437,0,0,()=>readingLamp(0,0,false),.374);
          });
        }
      }
      break;
    }
    case 'erised':
      at(0,3.6,0,()=>mirror(gold,5.558,2.536,'metal'));
      for(const s of sides)for(let j=-1;j<=1;j++)at(s*4.67,j*3.672,s*q+j*.17,()=>{
        desk(2.331,1.141);
        if(j!==0)at(0,0,.187,()=>desk(2.173,1.012),1);
      });
      at(2.745,-1.954,0,()=>{block(.68,.633);cyl(0,0,0,.397,.221,.68,chestnut,8,'straw');});
      break;
    case 'charms':case 'transfiguration':case 'history':case 'defence':case 'potions':classroom(id);break;
    case 'divination':case 'tea':
      cafe(id==='tea'?0xec88a0:0x893760);
      corners(s=>s<0?hearth():shelf(3.237,3.077));
      for(const s of sides) {
        if(id==='tea') {
          for(let j=0;j<2;j++){
            const z=-2.817+j*4.503,x=s*4.003;
            ball(x,2.469,z,.123,.16,.121,gold,6);
            cyl(x,2.107,z,.171,.078,.264,bronze,6);
            for(const v of sides)b.quad(p(x,2.291,z),p(x+v*.438,2.521,z),p(x+v*.339,2.231,z),p(x,2.186,z),gold,'gold');
          }
        }else {
          lamp(s*4.143,0,3.661,0xff5951);
          cyl(s*4.143,3.403,0,.531,.201,.573,0xa42833,12,'cloth',.39);
          cyl(s*4.143,3.41,0,.547,.546,.033,bronze,12);
          for(let j=0;j<14;j++)cyl(s*4.143+.511*Math.sin(j*tau/14),3.252,.511*Math.cos(j*tau/14),.023,.018,.164,gold,4);
          if(s===1){
            for(let v of sides)beam(-5.749+v*.289,.041,-4.869,-5.837+v*.289,6.491,-5.317,.024,silver);
            for(let j=1;j<19;j++)beam(-6.038-.0046*j,.344*j,-4.869-.024*j,-5.46-.0046*j,.344*j,-4.869-.024*j,.036,silver,5);
          }
        }
      }
      break;
    case 'firenze':
      flat(0,.023,0,13.98*fitX,13.98*fitZ,0x86a653,'grass',0,7,7);
      for(const s of sides){
        for(const z of [-3.679,3.541]) forestTree(s*4.054,z,s===1);
        for(const v of sides){
          at(s*3.64,v*.945,0,()=>{
            block(1.48,1.141);ball(0,.156,0,.871,.674,.764,0x77816c,6);
          });
        }
        for(let i=0;i<67;i++){
          const x=s*(1.417+rand()*4.789)*fitX,z=(rand()*11.494-5.747)*fitZ;
          leaf([x,.024,z],[x+.268,.062+rand()*.216,z+rand()*.289],.073,.043,i%2?0x597d2e:0x92ab49);
        }
      }
      break;
    case 'astronomy':
      for(const s of sides){
        at(4.183*s,3.928,s*.784,telescope);
        at(4.351*s,-3.53,s*2.407,telescope);
        at(4.149*s,.168,s*q,()=>{desk(2.258,1.237);paper(0,1,0,.916);feather(-.647,1,.174);book(.796,1,0,.358,indigo);});
      }
      break;
    case 'owlery':case 'post':
      for(const s of sides){
        for(const z of [-2.374,2.321])at(s*4.871,z,s*q,()=>owlStand(2));
        at(s*4.176,5.901,0,()=>{
          desk(2.372,1.133);paper(.123,1,0,.622);feather(-.383,1,.16);stack(.709,1,.035,2,.438);
        });
      }
      if(id==='owlery')flat(0,.011,0,12.416,12.621,0xc7a56a,'straw',0,6,6);
      break;
    case 'staff':
      at(-4.328,5.976,0,()=>cabinet(2.918,3.013));
      at(4.068,5.937,0,()=>hearth());
      for(const s of sides) {
        rug(s*3.875,-.562,4.628,6.992,0xce9973);
        for(let j=-1;j<=1;j++)at(s*4.639,j*2.454-1.052,s*q+j*.534,()=>seat(pick(cloth),true));
        at(s*2.81,-.591,0,()=>{round(.553,.764);cup(.125,.775,0);book(-.165,.764,0,.307);});
      }
      break;
    case 'filch':case 'office':case 'snape':case 'mcgonagall':case 'lupin':case 'lockhart':case 'umbridge':case 'slughorn':office(id);break;
    case 'bathroom':sinkRoom();break;
    case 'pipe':
      // Snakeskin shed in the passage.
      for(let i=0;i<34;i++){
        const pt=(n,v)=>p(-2.428+.421*Math.sin(n*.326)+v*(.292-.004*n),.036+.017*Math.cos(n),-4.158+n*.239);
        b.quad(pt(i,1),pt(i+1,1),pt(i+1,-1),pt(i,-1),i%2?0x75896c:0x697a67,'leaves');
      }
      corners(s=>s===1?snakeWall():debris(0,0,1.942),5.365);
      for(const s of sides){
        at(s*4.093,-.818,s*q,()=>{
          block(6.65,1.307);
          beam(-3.186,.77,0,3.185,.77,0,.626,0x465557,10);
          for(let j=-3;j<=3;j++)beam(j-.071,.77,0,j+.071,.77,0,.706,0x816657,10);
          flat(0,.018,0,7.259,3.796,0x6e988f,'water',0,3,2);
        });
      }
      break;
    case 'chamber':
      chamberVault();break;
    case 'requirement':
      for(const s of sides) {
        for(const z of [-2.489,1.09,4.717])at(s*6.226,z,s*q,()=>shelf(3.229,3.531));
        for(let j=0;j<7;j++){
          const x=(2.684+rand()*1.631)*s,z=-4.466+j*1.474;
          const c=pick(cloth),a=rand()*.685;
          at(x,z,a,()=>{
            ball(0,.163,0,.647,.221,.53,c,8);
            for(let i=0;i<4;i++)for(const v of sides)beam(v*.436,.157,-.273+i*.166,v*.525,.149,-.221+i*.166,.013,gold,3);
          });
        }
      }break;
    case 'hidden':
      corners(s=>s===1?cabinet(2.367,2.782):shelf(3.537,3.567));
      at(4.532,5.922,0,()=>bust(marble),2.863);
      for(const s of sides)for(let i=0;i<3;i++)at(s*4.241,-4.247+i*2.993,(rand()-.5)*.719,()=>{
        desk(2.089,1.207);
        at(0,0,rand()*.26,()=>chest(pick(cloth)),1);
        if(i===0)stack(.118,1.789,0,4,.7);
        else at(-.128,.133,.168,()=>chest(ebony,1.11,.557,.648),1.781);
      });
      // Leave a clear avenue to the cabinet and alleys around the heaps.
      for(const s of sides){
        for(const j of [-1,0,1]){
          at(s*6.341,j*3.37+.091,s*q,()=>{
            if(j===s)drawers(3.212,2.061,4);
            else cabinet(2.439,j?3.021:2.564,0x593834,0x4d3334);
            if(j===s)for(let k=-1;k<=1;k++)stack(k*.893,2.074,0,3+Math.floor(rand()*5),.645);
          });
          at(s*(2.653+.088*j),j*3.32-.811,-s*.217,()=>{
            const n=j===s?2:3;
            for(let i=0;i<n;i++)at(0,0,(rand()-.5)*.32,()=>chest(pick(cloth),1.479-.156*i,.681,.849),i*.681);
            stack(0,n*.681,0,3,.585);
          })
        }
      }
      break;
    case 'cabinet':case 'borgin':
      vanishingCabinet();
      at(-4.126,1.175,-.174,()=>{
        drawers(2.416,1.419,3);
        if(id==='cabinet'){
          at(-.337,0,.052,()=>chest(0x57443c),1.505);
          stack(.717,1.511,0,4,.543)
        }else{
          at(-.211,0,0,()=>bust(ash,'dragon'),1.505);
          light(.786,1.506,-.147)
        }
      });
      at(4.35,-.842,.107,()=>{desk(2.632,1.325);at(-.516,0,0,()=>bust(ash),1);light(.84,1,.152);});
      corners(s=>s===1?shelf(2.908,3.295):drawers(2.919,2.171,4));
      if(id==='borgin') {
        at(4.351,-.842,.107,()=>{
          box(.392,1.067,-.311,1.035,.126,.504,ebony);
          for(let i=0;i<17;i++){
            const a=tau*i/17;
            ball(.391+.441*Math.sin(a),1.154,-.31+.185*Math.cos(a),.039,.032,.038,i%3?0x85acac:gold,5,.14);
          }
        });
        for(const v of sides)banner(v*3.314,4.344,6.353,1.192,1.684,0x382638);
      }else{
        for(const v of sides)at(v*4.186,4.381,.79*v,()=>{
          box(0,.436,.136,1.409,.872,1.327,walnut);
          for(let j=0;j<6;j++)box(.083*j,.949+.149*j,-.042,1.273,.143,.889,j%2?coal:bronze,'cloth',.129*j);
          block(1.601,1.394);
        });
      }
      for(const s of sides)at(s*4.272,-4.656,-.183,()=>chest(0x57443c));
      break;
    case 'trapdoor':
      // The boarded hatch leads directly to the guarded descent. The two
      // side aisles meet beyond the dog's back, at the mouth of the shaft.
      at(0,3.568,0,()=>{
        box(0,.005,0,3.235,.011,6.826,ebony);
        for(let j=-4;j<=4;j++)box(j*.35,.016,0,.336,.017,6.727,j%2?walnut:0x815033);
        for(const s of sides){
          box(0,.029,s*3.221,3.189,.012,.114,coal,'metal');
          for(let j=-4;j<=4;j++)cyl(j*.35,.036,s*3.221,.034,.031,.013,bronze,5);
        }
        box(0,.046,-3.093,.337,.032,.113,slate,'metal');
        curve(t=>[.146*Math.sin(t*tau),.065,-3.233-.146*Math.cos(t*tau)],14,.034,bronze,5);
      });
      at(0,3.496,0,()=>{
        // The harp stands between the forepaws, clear of all three faces.
        block(3.383,3.794,0,.164);
        const oval=(...args)=>smoothOval(b,p,...args);
        oval(0,1.094,.659,1.37,1.009,1.428,0x51362d,13);
        for(let j=-1;j<=1;j++){
          // The outer heads lie at different heights across the forepaws.
          const y=j<0?1.054:j>0?1.147:1.568;
          at(j*1.023,j?-.717:-.604,j<0?.265:j>0?-.348:-.111,()=>{
            oval(0,y,0,.614,.718,.687,0x624132,11);
            oval(0,y-.177,-.51,.414,.33,.436,0x8d5b41,10);
            oval(0,y-.096,-.911,.182,.128,.099,black,8);
            for(const s of sides){
              curve(t=>[s*(.119+.222*t),y+.134-.049*Math.sin(pi*t),-.678+.105*t],5,.021,black,4);
              oval(s*.231,y+.257,-.528,.143,.071,.092,0x452d28,7);
              oval(s*.536,y+.063+j*s*.067,-.102,.174,.511,.246,0x382425,9);
              oval(s*.096,y-.093,-.994,.041,.032,.024,0x080a10,5);
              oval(s*.164,y-.284,-.776,.202,.181,.185,0x895437,8);
              for(let i=0;i<3;i++)ball(s*(.158+i*.046),y-.262+.027*(i%2),-.962+.022*i,.013,.014,.014,0x432c23,4);
            }
          })
        }
        for(const s of sides){
          oval(s*1.136,.333,-1.223,.438,.29,1.139,0x603b2e,10);
          for(let i=-1;i<2;i++){
            const x=s*1.136+i*.235,z=-2.234+Math.abs(i)*.087;
            oval(x,.216,z,.156,.175,.278,0x774934,8);
            ball(x,.143,z-.224,.065,.059,.109,0x352d2c,5);
          }
        }
      });
      corners(()=>banner(0,3.086,0,1.74,3.455,wine));break;
    case 'snares':
      for(const s of sides) {
        for(let j=0;j<9;j++) {
          const z=-4.832+j*1.208;
          const p1=i=>[s*(5.891-i*.551),.18+Math.abs(Math.sin(i*.471+j*.675))*1.282,z+Math.cos(i*.819+j)*.446];
          for(let i=0;i<6;i++)beam(...p1(i),...p1(i+1),.148-.014*i,i%2?0x465d36:0x35563d,5);
          for(let i=0;i<6;i++){
            const [x,y,z]=p1(i),v=i%2?-1:1;
            leaf([x,y,z],[x-.357*s,y+.26,z+.566*v],.174,.137,0x465e2d);
            leaf([x,y,z],[x+.172*s,y-.341,z-.224*v],.103,.092,0x638342);
          }
          curve(t=>[s*(5.66-4*t),.343+.226*Math.sin(19*t+j),z+.485*Math.sin(12*t+j)],16,.067,0x2e4c3b);
        }
        flat(s*4.198,.022,0,4.374,11.138,0x568040,'leaves',0,4,5);
      }
      break;
    case 'keys':
      // The moving keys occupy the action pedestal. Brooms line the side aisles.
      for(const s of sides) {
        at(s*4.713,-1.239,s*q,()=>{
          block(4.187,1.024);
          box(0,.411,.193,4.087,.131,.314,walnut);
          for(const k of sides)box(k*1.773,.268,.193,.188,.539,.359,chestnut);
          for(let j=-1;j<=1;j++){
            const x=j*1.265;
            cyl(x,.051,-.211,.22,.077,.664,0xd7a359,8,'straw');
            cyl(x,.538,-.211,.155,.12,.082,bronze,8);
            beam(x,.601,-.211,x+.152,2.364,.266,.031,chestnut,6);
          }
        });
        for(let j=0;j<9;j++){
          const x=s*(2.47+rand()*2.79),y=2.51+rand()*2.72,z=rand()*9.5-4.75;
          beam(x,y,z,x,y+.344,z,.024,gold);
          arc(x,y+.414,z,.094,gold,.029);
          front(x+.045,y+.14,z,.094,.034,gold);
          front(x+.051,y+.067,z,.097,.094,gold);
          for(const d of sides)b.quad(p(x,y+.38,z),p(x+d*.273,y+.477,z),p(x+d*.183,y+.264,z),p(x,y+.24,z),0xb7def2,'glass');
        }
      }
      break;
    case 'chess':
      for(let i=0;i<8;i++)for(let j=0;j<8;j++)flat((i-3.5)*1.452*fitX,.033,(j-3.5)*1.452*fitZ,1.451*fitX,1.451*fitZ,(i+j)%2?marble:0x232b41,'marble');
      for(const s of sides)for(let i=0;i<8;i++){
        at(s*5.082,1.452*(i-3.5),s*q,()=>chessman(.41,[1,4,5,2,3,5,4,1][i],s>0?0x24324b:marble));
        at(s*3.63,1.452*(i-3.5),0,()=>chessman(.36,0,s>0?0x24324b:marble));
      }
      break;
    case 'troll':
      at(4.091,-.993,.186,collapsedTroll);
      debris(-3.677,-2.982,3.178);debris(-4.113,3.523,2.478);debris(4.297,4.126);
      break;
    case 'riddle':
      for(const s of sides) {
        at(0,s*5.184,0,()=>{
          const tone=s>0?[0x090b19,0x27153b,0x0d0d1b]:[0x6c1def,0xb443f3,0x6d28b6];
          for(let i=0;i<56;i++){
            const x=(i-28)*.163,h=.686+rand()*1.983,z=rand()*.387;
            if(Math.abs(x)<1.971)continue; // A strip of clear floor between the two banks of fire.
            const flame=(k,v)=>p(x+.162*Math.sin(k*1.42+i)+v*(.227-k*.043),h*k*.19,z+.018*k);
            for(let j=0;j<5;j++)b.quad(flame(j,1),flame(j,-1),flame(j+1,-1),flame(j+1,1),tone[i%3],'',1);
            if(i%4===0)glow(x,.394,z-.326,.693,s>0?0x573584:0x9e43ed,.341);
          }
        });
      }
      at(-4.304,5.947,0,()=>{desk(2.471,1.317);paper(0,1,0,.918);light(-.783,1,.181);feather(.744,1,.131)});
      at(4.213,5.803,0,()=>shelf(2.899,3.076));
      break;
    case 'stone':
      at(0,5.972,0,()=>mirror(gold,5.558,2.536,'metal'));
      for(const s of sides)for(const z of [-3.091,4.569])at(s*4.531,z,0,()=>{
        plinth(.437,1.318);light(0,1.318,0,.718,0x77beef);
      });
      rug(-3.936,.721,3.402,5.737,0x9b3247);break;
    case 'tunnel':case 'passage':case 'portrait': {
      // The three paths predate the present-day school layout. Their sections
      // deliberately differ: rooted earth, rough stone, then a lit gallery.
      const polished=id==='portrait',rough=id==='tunnel',beamColor=polished?marble:walnut;
      for(const s of sides){
        at(s*4.62,0,s*q,()=>{
          block(11.57,1.074);
          box(0,.283,0,11.522,.566,.955,polished?marble:0x7d6149,polished?'marble':'stone');
          for(let j=-2;j<=2;j++) {
            const x=j*2.552;
            box(x,1.872,0,.321,3.762,.46,beamColor,polished?'marble':'bark');
            box(x,3.78,0,.533,.212,.564,polished?ash:chestnut,'stone');
            beam(x,3.772,-.143,x,4.897,-1.93,.176,beamColor,5);
            beam(x,4.897,-1.93,x,5.337,-4.621,.192,beamColor,5);
            if(polished||id==='passage') {
              if(j%2===0)lamp(x,-.694,2.533,polished?0xffb853:0xfbbd78);
            } else {
              if(j%2===0)light(x,.573,-.221,.473,rough?0xfaba5f:0x78baf4);
              if(rough)for(let k=0;k<3;k++){
                const a=x+(k-1)*.394;
                const h=rand()*.68;
                beam(a,5.632,-1.79,a+.293,4.526-h,-1.436,.141,0x705033);
                beam(a+.293,4.526-h,-1.436,a+.488,3.72-h,-.68,.096,0x533c26);
                beam(a+.488,3.72-h,-.68,a+.623,2.991-h,-.838,.044,0x493326);
              }
            }
          }
        });
        if(id==='passage')at(s*4.948,0,s*q,()=>{
          // Close the space behind the props with earth and timber rather
          // than leaving a pair of isolated staircases without landings.
          block(13.871,3.112,0,.48);
          for(let j=-3;j<=3;j++){
            const x=j*1.982;
            const edge=(u,h)=>[u,h,.161+.172*Math.sin(4*u+h)];
            for(let k=0;k<4;k++){
              const y=1.397*k;
              b.quad(p(...edge(x-.991,y)),p(...edge(x+.991,y)),p(...edge(x+.991,y+1.397)),p(...edge(x-.991,y+1.397)),0x705540,'rock');
            }
            ball(x,.351,-.326,1.032,.51+rand()*.287,.632,0x655141,6);
          }
          for(let j=-2;j<2;j++)beam(j*2.552,.829,-.328,(j+1)*2.552,3.588,-.328,.113,0x5a3928,5);
        });
      }
      if(id==='passage'){
        flat(0,.027,0,13.964,13.958,0x806044,'rock',0,4,4);
        // One run of low, worn stone treads meets the far portal at grade.
        for(let j=0;j<8;j++){
          const x=.071*Math.sin(j*1.24),z=2.207+j*.57;
          box(x,.041+.004*j,z,2.877-j*.041,.061+.007*j,.557,0x947b66,'stone');
          flat(x,.075+.0075*j,z-.237,2.811-j*.041,.042,0xa88e74);
        }
        for(const s of sides)for(const j of [-1,1]){
          at(s*3.374,j*3.212,0,()=>{
            block(1.13,1.249);
            for(let i=0;i<6;i++)ball((rand()-.5)*.75,.123,(rand()-.5)*.788,.261+rand()*.152,.171+rand()*.294,.327,0x665044,6);
          });
        }
      }
      if(rough){debris(2.985,-2.619,1.55);debris(-3.111,1.865,1.306);}
      if(polished){
        // Smooth stone lips across the actual walking line at the far end.
        // The landing and lamps are on the same axis as the exit.
        flat(0,.026,0,8.412,13.963,0x806a57,'rock',0,3,5);
        for(let j=0;j<5;j++){
          const top=.071+j*.028,z=4.844+j*.476;
          box(0,top/2,z,3.353,top,.472,marble,'marble');
          box(0,top-.006,z-.223,3.36,.028,.042,bronze,'metal');
        }
        for(const s of sides)at(s*1.783,5.686,0,()=>{
          block(.266,2.358);
          for(let j=-1;j<=1;j++){
            const h=.89+.062*j,z=1.072*j;
            cyl(0,.036,z,.065,.052,h,bronze,7);
            cyl(0,.028,z,.133,.11,.097,bronze,7);
            ball(0,h+.108,z,.097,.104,.096,gold,6)
          }
          beam(0,.873,-1.136,0,1,1.136,.051,bronze,7);
        })
      }
      break;
    }
    case 'shack':
      walls(()=>{
        box(0,2.947,0,2.981,3.123,.118,coal,'oak');
        for(let i=-3;i<=3;i++)box(0,2.938+i*.433,-.123,3.202,.345,.132,i%2?chestnut:walnut);
        beam(-1.566,1.272,-.226,1.532,4.412,-.221,.092,walnut);
        block(3.283,.472);
      },-.714,5.993);
      at(-3.842,4.342,-.466,()=>{
        bed(1.71);
        clothValance(1.856,2.947,-1.261,.551,0x6e5655);
        for(let j=0;j<16;j++){
          const x=-.848+j*.113;
          b.quad(p(x,2.897,-1.265),p(x+.116,2.897,-1.294),p(x+.109,2.682+rand()*.112,-1.321),p(x,2.708,-1.311),j%2?0x866f69:0x715c59,'cloth');
        }
        flat(0,.771,-.018,1.728,1.261,0x7a6556,'cloth');
      });
      for(const v of sides)at(6.579*v,.061,v*q,()=>{
        for(let j=-6;j<=6;j++){
          const x=j*.954,y=2.327+rand()*1.874,z=-rand()*.068;
          b.quad(p(x-.468,5.927,z),p(x+.476,5.927,z),p(x+.476,y+.269,z-.039),p(x-.468,y,z-.057),j%2?0x8c7861:0x6a594d,'paper');
          b.quad(p(x-.468,y,z-.057),p(x-.11,y+.121,z-.06),p(x-.163,y-.431,z-.271),p(x-.472,y-.619,z-.228),parchment,'paper');
        }
      });
      at(4.048,3.843,-.21,()=>cabinet(2.393,2.993,ash,0x614132));
      for(const s of sides)at(s*4.231,-3.838,.38,()=>{
        block(2.147,1.864);
        for(let j=0;j<12;j++)box((rand()-.5)*1.013,.058+j*.058,(rand()-.5)*.632,1.326,.104,.231,pick([walnut,chestnut,ebony]),'oak',rand()*pi);
      });
      break;
    case 'hut':
      at(-4.069,5.987,0,()=>{
        hearth(3.577);
        beam(-1.112,1.583,-.67,1.113,1.583,-.67,.041,coal);
        for(const s of sides)beam(s*1.102,1.586,-.666,s*1.141,1.612,-.241,.031,coal);
        beam(0,1.586,-.667,0,1.468,-.677,.024,coal);
        kettle(0,.694,-.653,0xd68642,.448);
      });
      // I.8. Loft rack of smoked hams over the wooden table.
      at(-3.721,.156,-q,()=>{
        for(const s of sides)beam(s*1.691,3.664,0,s*1.691,6.412,0,.028,coal);
        beam(-1.814,3.671,0,1.814,3.671,0,.064,walnut);
        for(let j=-2;j<=2;j++){
          const x=j*.715,z=rand()*.126,y=2.545+rand()*.366;
          beam(x,3.683,0,x,y+.598,z,.019,parchment);
          lathe(x,y,z,[[0,.041],[.112,.232,0x713428],[.339,.247,0x964f2f],[.51,.124,0x89422d],[.635,.071,0xa35734],[.677,.07,parchment]],9);
          for(let k=0;k<3;k++)beam(x-.209+k*.132,y+.18,z-.13,x+.023+k*.04,y+.465,z-.123,.017,0xcc8757);
        }
      });
      at(4.06,4.264,.082,()=>{
        block(2.281,2.872);
        box(0,.342,.183,2.292,.341,2.901,walnut);
        box(0,.576,.189,2.286,.302,2.861,parchment,'cloth');
        for(const s of sides){
          for(const v of sides)cyl(1.079*s,0,.191+v*1.367,.119,.105,v>0?1.36:.839,walnut,7,'oak');
          box(1.15*s,.601,-.289,.047,.323,1.712,0x764437,'cloth');
          ball(s*.508,.797,1.092,.524,.151,.368,cream,8);
        }
        for(let j=0;j<3;j++)box(0,.795+.195*j,1.551,2.103,.185,.096,chestnut);
        box(0,.721,-.268,2.284,.074,1.914,0x553334,'cloth');
        for(let i=0;i<5;i++)for(let j=0;j<4;j++)flat((i-2)*.437,.762,.329-j*.404,.434,.398,pick(cloth),'cloth');
      });
      at(-3.974,.349,-q,()=>{
        desk(3.473,1.524);
        cup(-.729,1,-.151,0x935c45); cup(-1.241,1,.238,ash);
        light(-.752,1,.446,.471);
        for(let i=0;i<5;i++) {
          cyl(.695+Math.cos(i*tau/5)*.418,1.002,.389*Math.sin(i*tau/5),.154,.116,.144,ochre,6,'straw');
        }
      });
      at(4.069,-1.433,.208,()=>seat(teal,true));
      for(const s of sides)at(s*4.417,-4.411,.513,()=>{block(1.476,1.436);plant(0,0,0,2.55);});
      lamp(-3.981,.327,3.624,0xf8ca87);break;
    case 'hogshead':case 'broomsticks':tavern(id==='hogshead');break;
    case 'honeydukes':case 'joke':shop();break;
  }
}
