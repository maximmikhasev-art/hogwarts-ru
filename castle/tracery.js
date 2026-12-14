// Entrance hall, in metres. These are decorative details on the existing
// survey surfaces. Nothing changes a jamb, threshold or collision footprint.
import {PI,TAU,rng} from './mesh.js?v=32f04f4ded12';
const {sin,cos,abs}=Math, signs=[-1,1];
const gold=0xe3b260,glint=0xffdfa1,bronze=0x9d6334,iron=0x32242b;
const shell=0xf1dbba,cream=0xd6b992,umber=0x755443,linen=0xc6a787;
const azure=0x22415c,ink=0x202b39,porphyry=0x893e3a;

// Alternating Verona marble and dark blue inlays are cut in radial sections.
// The inlay leaves a recess for the three-metre age line, at y = .021.
function compass(b,R){
 const count=96,sector=TAU/count;
 const p=(i,r,y=.012)=>[sin(i*sector)*r,y,cos(i*sector)*r];
 for(let i=0;i<count;i++){
   const annulus=(a,d,c,h=.012)=>b.quad(p(i,a,h),p(i+1,a,h),p(i+1,d,h),p(i,d,h),c,'marble',0,.23,.41);
   annulus(0,.779,i%2?umber:linen);annulus(.779,.855,gold);
   annulus(.855,R-.64,i%2?0xc3ad95:0xcdb49b);
   annulus(R-.64,R-.581,bronze);
   annulus(R-.581,R-.166,i%6?ink:azure);
   annulus(R-.166,R-.121,gold);
   annulus(R-.121,R+.123,0x4f3426);
   annulus(R+.123,R+.334,i%2?porphyry:cream);
   annulus(R+.334,R+.429,iron);
   if(i%3===0){
     const x=R-.37;
     b.quad(p(i,x,.019),p(i+1.5,x+.157,.019),p(i+3,x,.019),p(i+1.5,x-.157,.019),i%6?gold:cream);
     b.quad(p(i+.71,x,.022),p(i+1.5,x+.081,.022),p(i+2.29,x,.022),p(i+1.5,x-.081,.022),i%6?porphyry:azure)
   }
   if(i%6===0){
     const tip=i%12?R-1.07:R-.672;
     for(const s of signs){
       const a=p(i,.29,.018),d=p(i+s*3,1.068,.018),e=p(i,tip,.018);
       b.face(a,d,e,null,i%12?(s>0?porphyry:0x563235):(s>0?azure:ink),'marble');
       b.face(p(i,.746,.024),p(i+s*.78,1.148,.024),p(i,tip-.213,.024),null,s>0?glint:bronze);
       b.face(p(i+s*3,1.286,.019),p(i+s*2.57,1.69,.019),p(i+s*3,1.909,.019),null,umber)
     }
   }
 }
 // Reverse the motif in the four corners of the square.
 for(const sx of signs)for(const sz of signs){
  const p=(r,a,h=.014)=>[sx*(4.345-r*cos(a)),h,sz*(4.345-r*sin(a))];
  for(let i=0;i<12;i++){
    const a=i*PI/24,d=a+PI/24;
    b.quad(p(2.205,a),p(2.205,d),p(2.28,d),p(2.28,a),bronze,'marble');
    b.quad(p(2.28,a),p(2.28,d),p(2.4,d),p(2.4,a),i%2?ink:porphyry,'marble');
    b.face(p(.35,(a+d)*.5),p(i%2?1.24:2.154,a),p(i%2?2.154:1.24,d),null,i%2?0xb78559:cream,'marble')
  }
 }
}

// A ring of leaves flares out at the spring of each arch. Individual leaf
// furls, ridges and tips are modelled so they remain visible from underneath.
function capital(b,x,z,y,scale){
 const row=(h,r,R,l,c)=>b.cyl(x,y+scale*h,z,r*scale,R*scale,scale*l,c,12,'marble');
 row(-.43,.69,.77,.105,umber);
 row(-.334,.773,.739,.083,gold);
 row(-.25,.705,.938,.516,linen);
 row(.262,.962,.985,.079,glint);
 row(.337,.986,.998,.109,umber);
 row(.444,1.024,.937,.09,cream);
 for(let j=0;j<12;j++){
   const p=(a,r,h)=>[x+scale*r*cos((j+a)*TAU/12),y+scale*h,z+scale*r*sin((j+a)*TAU/12)];
   for(const s of signs){
     b.face(p(0,.741,-.26),p(.45*s,.823,.016),p(.35*s,.984,.186),p(0,1.037,.142),cream,'marble',0,.11,.15,s===1?1.1:.77);
     b.quad(p(0,1.037,.142),p(.35*s,.984,.186),p(.19*s,1.014,.291),p(0,1.095,.222),s>0?shell:gold);
     b.face(p(0,.741,-.26),p(.07*s,.895,-.035),p(0,1.041,.151),null,gold)
   }
 }
}
function pier(b,x,z){
 const s=Math.sign(x);
 capital(b,x,z,8.96,1);
 capital(b,x,z,1.35,.93);
 for(const [y,r,col,h] of [[.092,.864,bronze,.092],[.175,.827,cream,.086],[.688,.764,umber,.102],[.787,.754,gold,.052],[1.887,.716,bronze,.068],[6,.703,umber,.097],[6.095,.714,gold,.058]])
   b.cyl(x,y,z,r,r,h,col,10,'marble');
 // Wrapped metalwork and a wall-mounted wrought brass basket.
 const u=x-s*.963;
 b.cyl(x,3.052,z,.71,.71,.147,bronze,10);
 for(const q of signs){
   b.beam(x-.578*s,3.09,z+q*.238,u,3.497,z+q*.122,.047,bronze,5);
   b.beam(x-.611*s,3.561,z+q*.201,u,3.594,z+q*.214,.032,gold,5)
 }
 b.cyl(u,3.38,z,.092,.239,.194,iron,9);
 b.cyl(u,3.552,z,.253,.306,.096,bronze,9);
 b.cyl(u,3.65,z,.243,.221,.195,0xffcd68,9,'',1);
 b.cyl(u,3.817,z,.326,.324,.052,gold,9);
 for(let i=0;i<9;i++){
   const a=i*TAU/9,C=cos(a),S=sin(a);
   b.beam(u+.235*C,3.602,z+.235*S,u+.324*C,3.853,z+.324*S,.028,iron,4);
   b.face([u+.322*C,3.863,z+.321*S],[u+.389*C,4.035,z+.386*S],[u+.323*cos(a+.28),3.863,z+.323*sin(a+.28)],null,bronze);
   b.face([u+.205*C,3.824,z+.206*S],[u+.079*cos(a*2),4.159+.29*abs(S),z+.089*S],[u+.203*cos(a+.81),3.824,z+.203*sin(a+.81)],null,i%2?0xffc452:0xffe38e,'',1)
 }
 b.cyl(u,3.806,z,.165,.019,.414,0xfff9c4,7,'',1);
 b.glow(u,4.035,z,2.12,0xff8931,1.07);
 b.zone.lights.push(b.global(u,4,z));
}

// Dropped beads are cut glass, each pale facet is a separate triangle.
function crystal(b,x,y,z,length,r){
 for(let i=0;i<5;i++){
   const p=j=>[x+r*cos(j*TAU/5),y-length*.312,z+r*sin(j*TAU/5)];
   b.face([x,y,z],p(i),p(i+1),null,i%2?0xe9d29e:0xfff5ca,'',1);
   b.face([x,y-length,z],p(i),p(i+1),null,[0x9fabb8,0xffcb7c,0xfff8e4,0xfde6b0,0x977352][i],'',1)
 }
}
// The existing 16-sided candle wheel is an ellipse at this scale.
function chandelier(b){
 const y=7.24,n=16,rad=2.59;
 for(let j=0;j<n;j++){
   const a=j*TAU/n;
   const p=(u,h,r=1)=>[rad*r*1.2*sin(a+u*TAU/n),y+h,rad*r*4/3*cos(a+u*TAU/n)];
   const chain=t=>p(t,-.142-.401*4*t*(1-t));
   for(let i=0;i<6;i++){
     const s=chain(i/6),t=chain((i+1)/6);
     b.beam(...s,...t,.021,gold,4);
     if(i%2===1)crystal(b,...s,i===3?.314:.197,i===3?.083:.047)
   }
   b.cyl(...p(0,-.147),.052,.05,.152,bronze,5);
   for(const s of signs){
     b.face(p(0,0),p(.235*s,.12),p(0,.249),p(.101*s,.12),s>0?gold:bronze);
     b.face(p(.5,.12),p(.5+.239*s,.045),p(.5+.289*s,.126),p(.5+.199*s,.209),s>0?cream:bronze)
   }
   if(j%2===0){
     const bow=i=>p(0,-.35-.469*sin(i*PI/6),.999-.95*i/6);
     for(let k=0;k<6;k++)b.beam(...bow(k),...bow(k+1),.033,bronze,5);
     crystal(b,...bow(4),.385,.093)
   }
 }
 b.cyl(0,6.674,0,.128,.233,.355,bronze,9);
 b.cyl(0,6.543,0,.09,.25,.136,gold,9);
 crystal(b,0,6.548,0,.739,.199);
 b.glow(0,6.25,0,1.18,0xffba53,.38);
}

// Blind tracery is a relief, not another opening. Deep splays surrounding
// a blue-and-gold field sit inside the existing pilasters on the side walls.
function niche(b,x){
 const y=8.11,w=1.217,base=3.179;
 b.box(x,base,-.111,2.62,.193,.23,umber,0,'stone');
 b.box(x,base+.11,-.139,2.516,.083,.279,cream);
 b.quad([x-w,y,-.052],[x+w,y,-.052],[x+w,base,-.052],[x-w,base,-.052],azure,'glass',.27);
 for(const s of signs){
   const p=(j,r=0,d=.062)=>[x+s*(w+r)*(1-(j/8)**1.9),y+j/8*(2.418+r),-d];
   for(let i=0;i<8;i++){
     b.face(p(i),p(i+1),[x,y,-.054],null,azure,'stone');
     b.quad(p(i),p(i+1),p(i+1,.192,.126),p(i,.192,.126),i%2?linen:umber);
     b.beam(...p(i,0,.151),...p(i+1,0,.151),.074,cream,5);
     b.beam(...p(i,.182,.146),...p(i+1,.182,.146),.024,gold,4)
   }
   b.cyl(x+s*(w+.07),base,-.143,.109,.093,y-base,cream,7,'marble');
   b.cyl(x+s*(w+.07),y-.133,-.143,.114,.179,.166,gold,7);
   const u=x+s*.595;
   const pt=(q,k)=>[u+q*.576*(1-(k/6)**2),y-.535+k*.246,-.107];
   for(const q of signs)for(let j=0;j<6;j++)b.beam(...pt(q,j),...pt(q,j+1),.049,cream,4)
 }
 for(const u of [-1.177,0,1.177])b.box(x+u,(base+y-.535)/2,-.106,.071,y-.532-base,.086,cream);
 const r=.506,t=y+1.06;
 for(let i=0;i<20;i++){
   const p=(j,r)=>[x+r*cos(j*PI/10),t+r*sin(j*PI/10),-.165];
   b.quad(p(i,r),p(i+1,r),p(i+1,r+.087),p(i,r+.087),gold);
   b.face(p(i,i%2?.207:r),p(i+1,i%2?r:.207),[x,t,-.204],null,i%2?glint:bronze,'',.39)
 }
}
// Garlands hang on the same crossbar as the standards, supported at each
// pier and at the centre from the banner rail. No flat chain of spheres.
function standards(b,winter){
 b.box(0,12.699,7.766,15.704,.179,.198,umber,0,'oak');
 b.box(0,12.627,7.695,15.637,.048,.193,gold);
 if(!winter)return;
 const r=rng(67890);
 b.cyl(0,7.238,7.736,.031,.031,5.413,gold,5);
 for(const s of signs){
   const pt=u=>[s*(u*7.692),7.314-.77*sin(u*PI),7.696-.315*sin(u*PI)];
   for(let j=0;j<48;j++){
     const u=j/48,[x,y,z]=pt(u);
     b.beam(x,y,z,...pt((j+1)/48),.113,0x1e4532,5);
     for(let q=0;q<6;q++){
       const v=q*PI/3+.36*r(),l=.236+.133*r(),tip=pt(u+.045);
       b.face([x,y,z], [x+.194*s,y+cos(v-.38)*l,z+sin(v-.38)*l],
         [tip[0],tip[1]+cos(v)*l*.75,tip[2]+sin(v)*l*.75],
         [x+.16*s,y+cos(v+.38)*l,z+sin(v+.38)*l],q%2?0x347051:0x2a5942,'leaves')
     }
     if(j%4===2){
       const c=j%8===2?0xb5212a:0xf7b549;
       b.ball(x,y-.142,z-.157,.119,.158,.118,c,5);
       b.ball(x-.037,y-.08,z-.26,.03,.035,.029,glint,3,1)
     }
     if(j%3===0){
       crystal(b,x,y-.103,z-.054,.202+r()*.385,.059);
       b.glow(x,y-.204,z-.32,.23+r()*.233,0xffbf61,.67)
     }
   }
 }
}
// Recessed frieze over the north arch. A centre cut-stone sun in relief.
function frieze(b){
 const X=0,Y=6.915,Z=11.573;
 const point=(i,r,d=0)=>[X+r*sin(i*TAU/32),Y+r*cos(i*TAU/32),Z-d];
 for(let i=0;i<32;i++){
   const band=(u,v,h,k,c)=>b.quad(point(i,u,h),point(i+1,u,h),point(i+1,v,k),point(i,v,k),c);
   band(.29,.875,.009,.009,ink);
   band(.875,.967,.085,.026,gold);
   band(.967,1.115,.026,-.081,i%2?linen:cream);
   band(1.115,1.137,-.081,-.38,umber);
   b.face(point(i,.295,.081),point(i+1,.294,.081),point(i+.5,i%2?.798:.616,.034),null,i%2?glint:gold,'',.29);
   if(i%2===0&&i%16<10){
     const s=i<16?1:-1;
     const a=1.353+(i%16)*.432;
     b.quad([a*s,Y+.379,Z+.127],[(a+.429)*s,Y,Z+.127],[a*s,Y-.379,Z+.127],[(a-.429)*s,Y,Z+.127],i%4?porphyry:azure,'marble');
     b.quad([a*s,Y+.197,Z+.111],[(a+.132)*s,Y,Z+.111],[a*s,Y-.197,Z+.111],[(a-.132)*s,Y,Z+.111],gold)
   }
 }
 b.box(0,Y,11.812,10.535,.728,.191,0x634733,0,'oak');
 b.ball(0,Y,Z,.319,.319,.175,gold,9,.48);
 for(const s of signs){
   const y=Y+s*.418;
   b.box(0,y,11.805,10.539,.146,.319,umber,0,'stone');
   b.box(0,y+s*.091,11.747,10.614,.048,.281,gold)
 }
 b.glow(0,Y,Z-.185,.946,0xffb552,.18)
}

function panel(b,x,width){
 const cells=Math.round(width/.581);
 b.box(x,.978,-.087,width,.888,.144,0x452a21,0,'oak');
 b.box(x,1.411,-.121,width,.126,.199,umber,0,'oak');
 b.box(x,1.367,-.146,width,.026,.155,gold);
 for(let j=0;j<cells;j++){
   const xx=x-width/2+width*(j+.5)/cells,w=(width/cells-.079)/2;
   const pt=(i,k,y,z)=>[xx+i*w*k,y,-z];
   for(const d of signs){
     b.quad(pt(d,1,.646,.161),pt(d,1,1.113,.161),pt(d,.812,1.114,.18),pt(d,.812,.684,.18),d>0?0x855738:0x533423);
     b.quad(pt(d,1,1.113,.161),pt(0,0,1.316,.161),pt(0,0,1.271,.18),pt(d,.812,1.114,.18),d>0?0xaf8951:0x775339);
     b.quad(pt(d,.812,1.114,.18),pt(0,0,1.271,.18),pt(0,0,.684,.18),pt(d,.812,.684,.18),0x74432d,'oak',0,.173,.371);
   }
 }
}
export function stonework(b,m,t){
 compass(b,m.ageLine);
 for(const s of signs)for(const q of signs) pier(b,s*7.8,q*7.47);
 chandelier(b);
 standards(b,t.season==='winter');
 frieze(b);
 for(const s of signs){
   b.frame(m.x+12*s,m.y,m.z,s*PI/2);
   for(const q of signs){
     niche(b,q*7.955);
     panel(b,7.972*q,3.021);
     panel(b,10.706*q,2.347);
     // Double mouldings carried through to the wall shafts.
     const t=s>0?4.054:3.473;
     for(const v of signs){
       const hi=11.706+v*.237;
       b.box(4.013*q,hi,-.089,4.12,.131,.18,umber,0,'stone');
       b.box(4.013*q,hi+.046*v,-.151,4.12,.027,.138,gold)
     }
     if(s<0)panel(b,q*4.459,3.913);
     const h=s>0?6.94:5.817;
     for(const d of signs){
       // An enamelled rose below each pointed hood. Crop the stained-glass
       // texture to the round lead cames and put the backing against the wall.
       const C=t*q;
       if(d===1){
         b.box(C,h-.826,-.123,2.243,.074,.141,cream);
         const point=(i,r,d)=>[C+r*cos(i*PI/12),h+.808+r*sin(i*PI/12),-d];
         for(let j=0;j<24;j++){
           const start=b.raw.length;
           b.face(point(0,0,.173),point(j,.676,.173),point(j+1,.676,.173),null,0xf6d6ae,'rose',.67);
           if(b.raw.length>start){
             b.raw[start+3]=b.raw[start+4]=.5;
             for(let u=0;u<2;u++){
               const a=(j+u)*PI/12;
               b.raw[start+13+u*10]=.5+.489*cos(a);
               b.raw[start+14+u*10]=.5-.489*sin(a)
             }
           }
           b.quad(point(j,.676,.173),point(j+1,.676,.173),point(j+1,.758,.235),point(j,.758,.235),j%2?gold:glint);
           b.quad(point(j,.758,.235),point(j+1,.758,.235),point(j+1,.831,.02),point(j,.831,.02),umber);
         }
       }
       for(let j=0;j<8;j++){
         const p=(k,dz)=>[C+q*d*1.137*(1-k*k/64),h+k*.324,-dz];
         b.face(p(j,.048),p(j+1,.048),[C,h,-.051],null,ink,'stone');
         b.beam(...p(j,.13),...p(j+1,.13),.092,cream,6);
         b.beam(...p(j,.205),...p(j+1,.205),.026,gold,4)
       }
       b.quad([C,h,-.05],[C+q*d*1.137,h,-.05],[C+q*d*1.137,h-.841,-.05],[C,h-.841,-.05],ink,'stone');
       for(let i=0;i<4;i++){
         const u=C+q*d*(i+.5)*.286;
         b.quad([u-.122,h-.35,-.076],[u,h-.194,-.076],[u+.122,h-.35,-.076],[u,h-.561,-.076],i%2?bronze:gold)
       }
       const a=t+1.137*d;
       b.box(q*a,h-.415,-.076,.173,.844,.158,linen,0,'stone');
       b.box(q*a,h-.025,-.117,.363,.094,.235,cream);
       b.cyl(q*a,h-1.118,-.134,.016,.155,.299,bronze,6);
     }
   }
 }
 b.frame(m.x,m.y,m.z,m.yaw)
}

