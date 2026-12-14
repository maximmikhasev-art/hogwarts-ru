// Fixed viewpoint comparison. Use the same viewport and interval count for all builds.
// node profile.cjs dist webkit > timings.json
const {resolve,join,extname,sep}=require('node:path'),fs=require('node:fs'),http=require('node:http'),assert=require('node:assert/strict');
const root=resolve(process.argv[2]||'dist'),browser=process.argv[3]||'webkit',width=+(process.env.W||390),height=+(process.env.H||844);
const dpr=+(process.env.DPR||1),zones=(process.env.ZONES||'anglia hall girls').split(' '),n=+(process.env.STEPS||36),reps=+(process.env.REPS||2);
const mime={'.js':'text/javascript','.json':'application/json','.webp':'image/webp','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost'),file=join(root,url.pathname);
 if(url.pathname==='/'){
  res.setHeader('Content-Type','text/html');res.end('<meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0}canvas{width:100%;height:100%;display:block}</style><canvas></canvas>');return;
 }
 if(!file.startsWith(root+sep)||!fs.existsSync(file)){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type',mime[extname(file)]||'application/octet-stream');res.end(fs.readFileSync(file));
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 let b;
 try{
 b=process.env.BROWSER_LAUNCHER?await require(resolve(process.env.BROWSER_LAUNCHER))():await require('playwright')[browser].launch();
 const page=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:true,deviceScaleFactor:dpr});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,120))});
 await page.goto('http://127.0.0.1:'+server.address().port+'/');
 await page.evaluate(async()=>{
  const {layout}=await import('./castle/plan.js'),{createScene}=await import('./castle/scene.js'),{baseLens}=await import('./castle/gestures.js');
  const R=Object.fromEntries((await (await fetch('./data/rooms.json')).json()).map(i=>[i.id,i]));
  const c=document.querySelector('canvas'),plan=layout(R,()=>c.clientWidth/c.clientHeight),scene=createScene(c,plan,R);
  const gl=c.getContext('webgl2');
  if(!gl||scene.backend!=='webgl2')throw Error('No WebGL2');
  const frame=()=>new Promise(r=>requestAnimationFrame(r)),rawDraw=gl.drawElements.bind(gl),rawUpload=gl.bufferData.bind(gl);
  let triangles=0,draws=0,bytes=0,resolves=0;
  const rawArrays=gl.drawArrays.bind(gl);gl.drawArrays=(...a)=>{resolves++;rawArrays(...a)};
  gl.drawElements=(...a)=>{draws++;triangles+=a[1]/3;rawDraw(...a)};
  gl.bufferData=(...a)=>{bytes+=a[2]===gl.STATIC_DRAW?a[4]*a[1].BYTES_PER_ELEMENT:0;rawUpload(...a)};
  window.probe=async({id,n,reps})=>{
    const t={hour:9.2,day:0,sec:1,season:'winter',weather:'clear',daylight:1};
    const p={m:plan.zone(id),pitch:.025,...plan.spawn(id,c.clientWidth/c.clientHeight),fov:baseLens(c.clientWidth,c.clientHeight)};
    const start=p.yaw,begin=performance.now();scene.zone(p.m,t);scene.draw(p,t,{});
    const coldMs=Math.round(performance.now()-begin),stats=[];
    for(let i=0;i<reps+1;i++){
     let previous=await frame();
     for(let j=0;j<n;j++){
      p.yaw=start+j*2*Math.PI/n;t.sec=1+j/15;
      triangles=draws=bytes=resolves=0;
      const then=performance.now();scene.draw(p,t,{});const submit=performance.now()-then;
      const now=await frame();if(i>0)stats.push({triangles,draws,bytes,extraPasses:resolves-1,submit,ms:now-previous});previous=now;
     }
    }
    const metrics={};
    for(const k of Object.keys(stats[0])){
      const values=stats.map(x=>x[k]).sort((x,y)=>x-y);
      const pct=q=>values[Math.ceil(q*values.length)-1];
      metrics[k]={median:pct(.5),p95:pct(.95),mean:+(values.reduce((x,y)=>x+y,0)/values.length).toFixed(2)};
    }
    return {id,size:[c.width,c.height],coldMs,count:stats.length,...metrics,over50ms:stats.filter(x=>x.ms>50).length,error:gl.getError()}
  };
  window.finish=()=>scene.dispose()
 });
 const results=[];
 for(const id of zones){
  const data=await page.evaluate(o=>probe(o),{id,n,reps});
  assert.equal(data.error,0);results.push(data);console.error(id,JSON.stringify(data))
 }
 await page.evaluate(()=>finish());
 assert.deepEqual(errors,[]);
 console.log(JSON.stringify({browser,version:b.version(),width,height,dpr,n,reps,results},null,2))
 }finally{if(b)await b.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
