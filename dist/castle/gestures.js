// A finger on the movement disc is independent of contacts on the scene.
// One contact on the scene turns the camera, two control the lens.
const limit=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
export function baseLens(width,height){
  return 1.12+limit((1-width/Math.max(1,height))*.67,0,.405);
}
export function stickVector(dx,dz,radius){
  const d=Math.hypot(dx,dz),u=limit((d/radius-.12)/.88,0,1);
  if(!d||!u)return [0,0];
  const v=u*(.62+.38*u)/d;
  return [dx*v,dz*v];
}
export function gestures({on,canvas,pad,enabled,updateLens,turn,aim,manual}){
  const gaze=new Map();
  let stickId=null,base=1.12,lens=1.12,pair=null,sensitivity=1,dx=0,dz=0;
  const dist=()=>{const [a,b]=gaze.values();return Math.hypot(a.x-b.x,a.y-b.y)};
  const capture=(target,e)=>{try{target.setPointerCapture(e.pointerId)}catch{}};
  function changeLens(v){
    lens=limit(v,.57,Math.max(1.4,base+.12));
    updateLens(lens,Math.tan(base/2)/Math.tan(lens/2))
  }
  function resize(){
    const r=Math.tan(lens/2)/Math.tan(base/2);
    base=baseLens(canvas.clientWidth,canvas.clientHeight);
    changeLens(2*Math.atan(r*Math.tan(base/2)))
  }
  function lift(){
    stickId=null;dx=dz=0;
    pad.classList.remove('moving');
    pad.firstElementChild.style.transform=''
  }
  function clear(){
    lift();gaze.clear();pair=null;canvas.style.cursor=''
  }
  function stick(e){
    if(stickId!==e.pointerId)return;
    const r=pad.getBoundingClientRect(),radius=r.width*.318;
    [dx,dz]=stickVector(e.clientX-r.left-r.width/2,r.top+r.height/2-e.clientY,radius);
    pad.firstElementChild.style.transform=`translate3d(${dx*radius}px,${-dz*radius}px,0)`
  }
  on(pad,'pointerdown',e=>{
    if(stickId!==null||!enabled()||e.button!==0)return;
    manual();stickId=e.pointerId;capture(pad,e);pad.classList.add('moving');stick(e)
  });
  on(pad,'pointermove',stick);
  for(const type of ['pointercancel','pointerup','lostpointercapture'])on(pad,type,e=>{if(stickId===e.pointerId)lift()});
  on(canvas,'pointerdown',e=>{
    if(e.button!==0||!enabled()||gaze.has(e.pointerId)||gaze.size>=2)return;
    if(e.pointerType==='mouse')canvas.focus({preventScroll:true});
    capture(canvas,e);
    gaze.set(e.pointerId,{x:e.clientX,y:e.clientY,len:0,drag:false});
    canvas.style.cursor='grabbing';
    if(gaze.size===2){
      for(const a of gaze.values())a.drag=true;
      pair={d:Math.max(8,dist()),tangent:Math.tan(lens/2)}
    }
  });
  on(canvas,'pointermove',e=>{
    const a=gaze.get(e.pointerId);if(!a)return;
    const x=e.clientX-a.x,y=e.clientY-a.y;
    if(pair){
      a.x=e.clientX;a.y=e.clientY;
      changeLens(2*Math.atan(pair.tangent*pair.d/Math.max(8,dist())));return
    }
    const touch=e.pointerType!=='mouse';
    if(!a.drag&&Math.hypot(x,y)<(touch?7:4))return;
    a.drag=true;a.len+=Math.hypot(x,y);a.x=e.clientX;a.y=e.clientY;
    const scale=(touch?2.35*sensitivity:2.55)*lens/Math.max(400,Math.min(canvas.clientWidth,canvas.clientHeight));
    turn(x*scale,-y*scale,a.len)
  });
  function end(e){
    const a=gaze.get(e.pointerId);if(!a)return;
    gaze.delete(e.pointerId);pair=null;
    if(!gaze.size)canvas.style.cursor='';
    if(e.type==='pointerup'&&!a.drag&&enabled()&&Math.hypot(e.clientX-a.x,e.clientY-a.y)<9)aim(e)
  }
  for(const type of ['pointercancel','pointerup','lostpointercapture'])on(canvas,type,end);
  on(canvas,'wheel',e=>{if(!enabled())return;e.preventDefault();changeLens(lens+e.deltaY*.0006)},{passive:false});
  // Keep Safari's native zoom on text and menus, reserve only the scene for camera gestures.
  for(const target of [canvas,pad]){
    on(target,'contextmenu',e=>e.preventDefault());
    for(const type of ['gesturestart','gesturechange'])on(target,type,e=>e.preventDefault(),{passive:false})
  }
  resize();
  return {clear,resize,resetLens:()=>changeLens(base),speed:v=>sensitivity=v,
    get x(){return dx},get z(){return dz},get looking(){return !!gaze.size},
    get active(){return stickId!==null||!!gaze.size}
  }
}
