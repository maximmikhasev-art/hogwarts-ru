import {skinLoft} from './creatures.js?v=e99055d1f7e2';
// Local, cached meshes. Fitted to the original floor footprints, including
// the two clear passages around the hatch and the central harp.
const sides=[-1,1],{sin,cos,PI}=Math;
export function smoothOval(b,p,x,y,z,rx,ry,rz,color,n=10){
  const m=Math.max(4,Math.round(n*.57));
  const levels=Array.from({length:m+1},(_,i)=>{
    const a=PI*(i/m-.5);
    return [x,y+ry*sin(a),z,rx*cos(a),rz*cos(a)]
  });
  skinLoft(b,([u,v,w])=>p(u,v,w),false,levels,color,n)
}
export function sleepingTroll(b,p,beam,cyl){
  const grey=0x8a908a,ash=0x91867e,crease=0x50403c,coal=0x2b2b33;
  const oval=(...args)=>smoothOval(b,p,...args);
  const loft=(rows,c,n=12)=>skinLoft(b,([u,v,w])=>p(u,v,w),false,rows,c,n);
  // Shoulder, ribs, belly and hips along the spine, resting on the floor.
  skinLoft(b,([u,v,w])=>p(w,v,u),false,[
    [0,.63,-1.06,.08,.18],[0,.64,-.81,.55,.55],[0,.68,-.59,.723,.63],
    [0,.72,-.37,.81,.71],[0,.76,-.08,.91,.74],[0,.76,.26,.861,.726],
    [0,.75,.51,.794,.656],[0,.69,.72,.621,.532],[0,.65,.91,.34,.28],
    [0,.61,1.04,0,0]
  ],grey,16,true);
  // A worn leather wrap with a bound hem and widely spaced stitches.
  beam(-.52,.659,0,-1.015,.635,0,.712,0x633a30,14);
  for(const x of [-.56,-.985])beam(x,.662,0,x-.043,.656,0,.723,0x8e5838,14);
  for(let i=0;i<17;i++){
    const a=-1.36+i*.166;
    beam(-.619,.662+.72*cos(a),.72*sin(a),-.684,.656+.72*cos(a+.017),.72*sin(a+.017),.011,0xc09a66,3)
  }
  // Bent knees and flattened toes. The lower arm rests palm down,
  // while the other hand is tucked behind the head.
  for(const d of sides){
    const X=d<0?.485:.856,Z=d<0?-1.046:.894;
    oval(-1.148,.478,d*.377,.44,.37,.327,grey,8);
    beam(-1.077,.471,d*.373,-1.758,.292,d*.489,.22,grey,8);
    oval(-1.768,.296,d*.488,.245,.279,.241,grey,8);
    for(let j=-1;j<=1;j++){
      const z=d*.489+j*.133;
      oval(-1.976,.172,z,.144,.091,.081,grey,6)
    }
    const shoulder=[.167,.74,d*.684],elbow=[-.03,.351,d*.952];
    oval(...shoulder,.358,.359,.31,grey,9);
    beam(...shoulder,...elbow,.258,grey,9);
    oval(...elbow,.247,.259,.231,grey,9);
    beam(...elbow,X-.104,.219,Z,.178,grey,9);
    oval(X-.104,.219,Z,.202,.205,.199,grey,9);
    oval(X,.188,Z,.257,.157,.226,grey,9);
    for(let i=-1;i<=2;i++){
      const u=X+.135+.11*cos((i-.5)*.81),v=Z+(i-.5)*.101;
      oval(u,.119,v,.172,.091,.064,grey,6);
      oval(u+.111,.157,v,.062,.023,.039,0xb5a189,5)
    }
    oval(X+.087,.195,Z-.214*d,.154,.095,.089,grey,6)
  }
  // Drooping brow, closed eyelids, recessed nostrils and a heavy lower lip.
  loft([[1.039,.065,-.069,.071,.147],[1.066,.114,-.074,.316,.344],
    [1.113,.29,-.068,.432,.424],[1.103,.42,-.062,.459,.467],
    [1.074,.627,-.046,.449,.475],[1.048,.775,-.048,.409,.45],
    [1.038,.937,-.035,.376,.366],[1.04,1.064,-.024,.27,.288],
    [1.023,1.145,0,.154,.113],[1.012,1.173,0,0,0]],ash,16);
  oval(1.054,1.044,-.027,.283,.223,.284,0x6f6969,10);
  for(const d of sides){
    oval(1.069+d*.423,.641,-.042,.134,.19,.12,grey,8);
    oval(1.069+d*.455,.653,-.126,.078,.123,.046,0x836862,7);
    const x=1.076+d*.191;
    oval(x,.778,-.465,.177,.078,.092,0x786e62,8);
    oval(x,.672,-.454,.115,.067,.068,0xb1a290,7);
    for(let j=0;j<5;j++){
      const pt=t=>[x+d*(t-.5)*.195,.663-.022*sin(t*PI),-.523+.043*(2*t-1)**2+.029*t];
      beam(...pt(j/5),...pt((j+1)/5),.011,coal,4)
    }
    oval(x,.495,-.417,.172,.131,.11,ash,8)
  }
  oval(1.087,.633,-.504,.13,.151,.147,ash,9);
  oval(1.114,.561,-.602,.135,.101,.132,0xa78c7a,8);
  for(const d of sides)oval(1.114+.073*d,.542,-.713,.031,.017,.021,crease,5);
  oval(1.116,.327,-.441,.297,.127,.117,ash,9);
  oval(1.116,.371,-.51,.242,.042,.056,crease,9);
  for(let j=-1;j<=1;j++)cyl(1.117+j*.086,.297+.008*j,-.565,.026,.033,.082,0xe0c496,7)
}
