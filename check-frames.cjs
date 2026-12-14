// Short local rAF sample while continuously turning, excluding the initial load.
const {resolve}=require('node:path'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
const name=process.argv[2]||'webkit';
(async()=>{
 const b=process.env.BROWSER_LAUNCHER?await require(resolve(process.env.BROWSER_LAUNCHER))():await require('playwright')[name].launch();
 try{
  const page=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(pathToFileURL(resolve(process.argv[3]||'Hogwarts-RU.html')).href+'#3d-anglia');
  await page.waitForSelector('.wc-title strong:not(:empty)',{timeout:60000});
  const test=await page.evaluate(async ({warm,lap})=>{
   const canvas=document.querySelector('.wc-scene'),gl=canvas.getContext('webgl2'),result=[];
   const frame=()=>new Promise(r=>requestAnimationFrame(r));
   const dbg=gl?.getExtension('WEBGL_debug_renderer_info'),renderer=dbg?gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL):gl?.getParameter(gl.RENDERER);
   for(const id of ['anglia','girls','hall']){
    action('go:'+id);
    window.dispatchEvent(new KeyboardEvent('keydown',{code:'ArrowRight'}));
    // Mirror walk.js rotation clamp. A fixed frame count covers different
    // angles at different speeds. LAPS=1 compares a full turn after a full turn.
    const times=[];let last=await frame(),angle=0,first=[];
    for(let i=0;lap?angle<4*Math.PI:i<(warm?70:35);i++){
     const now=await frame(),dt=now-last;last=now;
     if(lap?angle>=2*Math.PI:i>=(warm?40:5))times.push(dt);else first.push(dt);
     angle+=Math.min(dt*.001,.135)*1.84;
    }
    window.dispatchEvent(new KeyboardEvent('keyup',{code:'ArrowRight'}));
    times.sort((a,b)=>a-b);
    result.push({id,size:[canvas.width,canvas.height],n:times.length,firstFrames:first.length,firstMaxMs:Math.max(...first),medianMs:+times[Math.ceil(.5*times.length)-1].toFixed(1),p95Ms:+times[Math.ceil(.95*times.length)-1].toFixed(1),glError:gl?.getError(),over50ms:times.filter(t=>t>50).length});
   }
   return {renderer,result,warm,lap}
  },{warm:!!process.env.WARM,lap:!!process.env.LAPS});
  console.log(JSON.stringify({name,version:b.version(),test,errors},null,2));assert(!errors.length);assert(test.result.every(i=>i.glError===0));
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
