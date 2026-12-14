// Functional check of the optional resolve pass. Artificial pressure is used
// for deterministic activation. Never use the clock here as a speed estimate.
const path=require('node:path'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
const web=process.argv[2]||'webkit';
(async()=>{
 const browser=process.env.BROWSER_LAUNCHER?await require(path.resolve(process.env.BROWSER_LAUNCHER))():await require('playwright')[web].launch();
 try{
   const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
   const errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   p.on('request',r=>{if(r.url().startsWith('http'))errors.push(r.url())});
   p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,160))});
   p.setDefaultTimeout(45000);
   await p.goto(pathToFileURL(path.resolve(process.argv[3]||'Hogwarts-RU-Optimized.html')).href+'#anglia');
   await p.waitForFunction(()=>document.querySelector('#plate img')?.naturalWidth>0);
   await p.evaluate(async()=>await enterWalk('anglia'));
   await p.waitForSelector('.wc-title strong:not(:empty)');
   const aa=await p.evaluate(()=>{
     const canvas=document.querySelector('.wc-scene'),gl=canvas.getContext('webgl2');
     if(!gl)throw Error('WebGL 2 unavailable');
     let draws=0,offset=0;
     const draw=gl.drawArrays.bind(gl),now=performance.now.bind(performance);
     gl.drawArrays=(...a)=>{draws++;draw(...a)};
     performance.now=()=>now()+offset;
     const tick=()=>new Promise(r=>requestAnimationFrame(r));
     window.sample=async (moving,n)=>{
       dispatchEvent(new KeyboardEvent(moving?'keydown':'keyup',{code:'ArrowRight'}));
       const samples=[];
       for(let i=0;i<n;i++){
         draws=0;offset+=moving?40:80;await tick();samples.push(draws)
       }
       const pix=new Uint8Array(4),colors=new Set();
       for(let iy=1;iy<5;iy++)for(let ix=1;ix<5;ix++){
         gl.readPixels(Math.floor(canvas.width*ix/5),Math.floor(canvas.height*iy/5),1,1,gl.RGBA,gl.UNSIGNED_BYTE,pix);
         colors.add(pix.slice(0,3).join())
       }
       return {moving,samples,colors:colors.size,size:[canvas.width,canvas.height],error:gl.getError()}
     };
     return gl.getContextAttributes().antialias;
   });
   console.log(web,browser.version(),{aa});
   for(let i=0;i<2;i++){
     if(i){
       await p.setViewportSize({width:844,height:390});
       await p.evaluate(async()=>{action('go:hall');await sample(false,6)});
     }
     for(const moving of [true,false]){
       const res=await p.evaluate(m=>sample(m,m?15:10),moving);
       console.log(JSON.stringify(res));
       assert.equal(res.error,0);
       assert(res.colors>1);
       assert.equal(res.samples.at(-1),moving&&aa?2:1);
       assert.equal(res.size[0]>res.size[1],!!i);
       if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,web+'-'+i+'-'+(moving?'move':'still')+'.jpg'),quality:88});
     }
   }
   const restored=await p.evaluate(async()=>{
     const canvas=document.querySelector('.wc-scene'),gl=canvas.getContext('webgl2'),ext=gl.getExtension('WEBGL_lose_context');
     if(!ext)return null;
     await new Promise((resolve,reject)=>{
       const id=setTimeout(()=>reject(Error('context restore timeout')),12000);
       canvas.addEventListener('webglcontextlost',()=>setTimeout(()=>ext.restoreContext(),100),{once:true});
       canvas.addEventListener('webglcontextrestored',()=>{clearTimeout(id);resolve()},{once:true});
       ext.loseContext()
     });
     gl.getError();return sample(false,8)
   });
   console.log('restored',JSON.stringify(restored),errors);
   if(restored){assert.equal(restored.error,0);assert(restored.colors>1)}
   assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
