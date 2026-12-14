import assert from 'node:assert/strict';
import {baseLens,stickVector,gestures} from './dist/castle/gestures.js';

const approx=(a,b)=>assert(Math.abs(a-b)<1e-8,a+' ≠ '+b);
const mock=()=>({
  listeners:{},style:{},firstElementChild:{style:{}},
  clientWidth:390,clientHeight:844,classList:{add(){},remove(){}},
  getBoundingClientRect:()=>({width:112,height:112,left:0,top:0}),
  setPointerCapture(){}
});
const canvas=mock(),pad=mock();
const on=(el,type,cb)=>el.listeners[type]=cb;
function send(target,type,id,x,y){
  type=type==='lost'?'lostpointercapture':'pointer'+type;
  target.listeners[type]({type,pointerId:id,button:0,clientX:x,clientY:y,pointerType:'touch'});
}
let lens,factor,aims=0,canMove=true,manual=0;
const turns=[];
const input=gestures({canvas,pad,on,enabled:()=>canMove,
  updateLens(v,k){lens=v;factor=k},turn(...v){turns.push(v)},
  aim(){aims++},manual(){manual++}});
approx(lens,baseLens(390,844));approx(factor,1);
assert(lens>baseLens(844,390));
assert.deepEqual(stickVector(1,1,36),[0,0]);
approx(Math.hypot(...stickVector(100,100,35)),1);

// Independent contacts steer and look at the same time. A stray finger
// on the pad cannot take it over or release the original movement.
send(pad,'down',1,56,56);send(pad,'move',1,56,4);
send(pad,'down',2,90,56);send(pad,'up',2,90,56);
approx(input.z,1);approx(input.x,0);assert.equal(manual,1);
send(canvas,'down',3,130,230);send(canvas,'move',3,150,210);
assert(input.looking&&turns.length===1&&turns[0][0]>0&&turns[0][1]>0);
approx(input.z,1);
send(canvas,'down',4,250,210);send(canvas,'move',4,350,210);
approx(factor,2);assert.equal(turns.length,1);
send(canvas,'cancel',4,350,210);send(canvas,'lost',4,350,210);
assert(input.looking);
send(canvas,'move',3,170,210);send(canvas,'up',3,170,210);
assert.equal(turns.length,2);assert.equal(aims,0);assert(!input.looking);
assert(input.active);approx(input.z,1);
send(pad,'lost',1,56,4);
assert(!input.active);approx(input.z,0);assert.equal(pad.firstElementChild.style.transform,'');

// Preserve zoom across device rotation and forget all pre-rotation touches.
send(pad,'down',1,110,56);send(canvas,'down',3,120,150);input.clear();
canvas.clientWidth=844;canvas.clientHeight=390;input.resize();approx(factor,2);
send(canvas,'up',3,120,150);send(pad,'move',1,105,56);
assert(!input.active);approx(input.x,0);assert.equal(aims,0);
input.resetLens();approx(factor,1);approx(lens,baseLens(844,390));

for(const type of ['up','cancel','lost']){
  send(pad,'down',5,4,56);approx(input.x,-1);send(pad,type,5,4,56);
  assert(!input.active);approx(input.x,0);
  send(canvas,'down',6,120,120);send(canvas,'move',6,122,123);
  send(canvas,type,6,122,123);send(canvas,'lost',6,122,123);
  assert(!input.active);
}
assert.equal(aims,1,'only an intentional tap should activate an object');
send(canvas,'down',3,130,210);send(canvas,'down',4,280,210);
send(canvas,'up',3,130,210);send(canvas,'up',4,280,210);
assert.equal(aims,1,'lifting both fingers after a pinch must not select an object');
canMove=false;send(pad,'down',7,56,0);send(canvas,'down',8,170,255);
assert(!input.active);
console.log('Touch tests passed: simultaneous movement, camera, pinch, rotation, release, cancellation, tap and menu lock.');
