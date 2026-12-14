const path=require('node:path'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
const web=process.argv[2]||'chromium';
(async()=>{
 const browser=process.env.BROWSER_LAUNCHER?await require(path.resolve(process.env.BROWSER_LAUNCHER))():await require('playwright')[web].launch();
 try{
 const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(r.url().startsWith('http'))errors.push(r.url())});
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,140))});
 p.setDefaultTimeout(45000);
 await p.goto(pathToFileURL(path.resolve(process.argv[3]||'Hogwarts-RU.html')).href+'#anglia');
 await p.waitForFunction(()=>document.querySelector('#plate img')?.naturalWidth>0);
 const result=await p.evaluate(async()=>{
   for(const r of rooms){const im=new Image;im.src=roomPic(r.id);await im.decode()}
   action('people');const choices=$('results').childElementCount;closePanel();action('creatures');const creatures=$('results').childElementCount;closePanel();action('potions');const potions=document.querySelectorAll('[data-po=read]').length;closePanel();action('spells');const spells=$('results').childElementCount;closePanel();await enterWalk('anglia');
   return {rooms:rooms.length,choices,creatures,potions,spells}
 });
 console.log(web,result);
 assert.deepEqual(result,{rooms:98,choices:17,creatures:15,potions:33,spells:135});
 await p.waitForSelector('.wc-title strong:not(:empty)');
 const zones=await p.evaluate(async()=>{
  const canvas=document.querySelector('.wc-scene'),gl=canvas.getContext('webgl2'),names=[];
  for(const id of ['centaurs','unicorn','girls','hall','anglia']){
   action('go:'+id);
   await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
   if(gl&&gl.getError()!==gl.NO_ERROR)throw Error('WebGL error in '+id);
   names.push([location.hash,document.querySelector('.wc-title strong').textContent]);
  }
  action('marauders');await document.querySelector('.mm-print').decode();document.querySelector('[data-m=close]').click();action('mode:2D');
  return {names,gl:!!gl,hash:location.hash}
 });
 console.log(zones,errors);assert.equal(zones.hash,'#anglia');assert(zones.names.every(([k,v])=>k.startsWith('#3d-')&&v));assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e.message.slice(0,850));process.exitCode=1})
