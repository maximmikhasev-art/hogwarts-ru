// Run with Node.js and Playwright. Optional BROWSER_LAUNCHER supplies a local browser.
const {resolve,join,extname}=require('node:path');
const fs=require('node:fs'),http=require('node:http'),assert=require('node:assert/strict');
const engine=process.argv[2]||'chromium', kind=process.argv[3]||'layout';
const dest=process.env.QA_DIR||'qa-output',root=resolve(__dirname,'dist');
const rooms=require('./dist/data/rooms.json');
const viewports=[[320,568],[568,320],[375,667],[667,375],[390,844],[844,390],[430,932],[932,430],[768,1024],[1024,768],[820,1180],[1180,820],[1024,1366],[1366,1024],[1280,720],[1440,900],[1920,1080]];
const mime={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.json':'application/json','.webp':'image/webp','.svg':'image/svg+xml','.ttf':'font/ttf'};
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost'),file=join(root,url.pathname==='/'?'index.html':url.pathname);
 if(!file.startsWith(root+'/')||!fs.existsSync(file)){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type',mime[extname(file)]||'application/octet-stream');res.end(fs.readFileSync(file));
});
const errors=[],results=[];
const shots=async(p,name)=>{if(process.env.SHOTS)await p.screenshot({path:join(dest,engine+'-'+name+'.jpg'),quality:89,timeout:30000})};
const wait=async(p,sel)=>p.locator(sel).first().waitFor({state:'visible',timeout:45000});
async function setup(b,width,height,mobile,id){
 const p=await b.newPage({viewport:{width,height},hasTouch:mobile,isMobile:mobile,deviceScaleFactor:1,locale:'ru-RU'});
 p.setDefaultTimeout(35000);
 p.on('pageerror',e=>errors.push('script '+e.message));
 p.on('response',r=>{if(r.status()>=400&&!r.url().includes('favicon'))errors.push(r.url())});
 p.on('console',m=>{if(m.type()==='error'&&!/favicon|404/.test(m.text()))errors.push(m.text().slice(0,160))});
 await p.goto('http://127.0.0.1:'+server.address().port+'/#'+id);
 await p.waitForSelector('#plate img',{state:'attached'});await p.evaluate(()=>document.fonts.ready);
 return p
}
async function layout(b){
 for(let group of [true,false]){
 const sizes=viewports.filter((v,i)=>(i<14)===group);
 const p=await setup(b,...sizes[0],group,'grounds');
 const assets=await p.evaluate(async ids=>{
   const dims=[];for(const id of ids){const img=new Image;img.src='art/'+id+'.webp';await img.decode();dims.push([img.naturalWidth,img.naturalHeight])}
   return dims
 },rooms.map(r=>r.art));
 assert(assets.every(([w,h])=>w&&h));
 for(const [width,height] of sizes){
   await p.setViewportSize({width,height});
   const summary=await p.evaluate(ids=>{
    const problems=[],seen=new Set();
    let min=500,minH=3000;
    for(const id of ids){
     openScene(id,false);
     const issue=msg=>{if(!seen.has(msg)){problems.push([id,msg]);seen.add(msg)}};
     const $=s=>document.querySelector(s),box=s=>$(s).getBoundingClientRect();
     const pic=box('#plate img'),cap=box('#ribbon'),story=box('#story');
     minH=Math.min(minH,pic.height);
     if(document.documentElement.scrollWidth>innerWidth||document.documentElement.scrollHeight>innerHeight||scrollY||scrollX)issue('scroll');
     if(pic.top<cap.bottom-1||pic.bottom>innerHeight+1||pic.width<120||pic.height<110||getComputedStyle($('#plate img')).objectFit!=='contain')issue('art');
     if(story.bottom>innerHeight+1||(pic.bottom>story.top+1&&pic.right>story.left+1))issue('story');
     const items=[...document.querySelectorAll('#ribbon button,#caption,#exits button,#plate span')];
     for(let i=0;i<items.length;i++){
       const el=items[i],r=el.getBoundingClientRect(),what=el.dataset.a||'eye';
       min=Math.min(min,r.height,r.width);
       if(r.x<-.5||r.y<-.5||r.right>innerWidth+.5||r.bottom>innerHeight+.5)issue('bounds '+what);
       if(el.scrollWidth>el.clientWidth+1||el.scrollHeight>el.clientHeight+1)issue('text '+what);
       if(r.width<43.9||r.height<43.9)issue('target '+what);
       for(let j=0;j<i;j++){const t=items[j].getBoundingClientRect();if(t.x<r.right-1&&r.x<t.right-1&&t.y<r.bottom-1&&r.y<t.bottom-1)issue('overlap '+what)}
     }
    }
    return {problems,min,minH,count:ids.length,actual:[innerWidth,innerHeight]}
   },rooms.map(r=>r.id));
   results.push({width,height,...summary});console.log(width,height,JSON.stringify(summary));
   if(summary.problems.length)errors.push([width,height,...summary.problems]);
   if(summary.actual[0]!==width||summary.actual[1]!==height)errors.push('viewport '+width+' '+height);
 }
 await p.close()
 }
}
async function flows(b,width,height,mobile){
 const p=await setup(b,width,height,mobile,'grounds');
 const act=(s)=>mobile?p.locator(s).first().tap():p.locator(s).first().click();
 const a=name=>act('[data-a="'+name+'"]'),top=name=>act('#ribbon [data-a="'+name+'"]'),close=()=>act('#x');
 const check=async name=>{
  const bad=await p.evaluate(()=>[...document.querySelectorAll('#panel[open],#panel[open] #content,.wc-sheet:not([hidden]) .wc-paper')].filter(e=>e.scrollWidth>e.clientWidth+2||e.getBoundingClientRect().bottom>innerHeight+1).map(e=>[e.id,e.scrollWidth,e.clientWidth]));
  if(bad.length)errors.push([width,height,name,bad])
 };
 try{
 await act('#plate button');assert(!(await p.locator('#ribbon').isVisible()));await act('#plate button');
 await top('people');assert.equal(await p.locator('#results button').count(),17);await check('people');
 await p.fill('#query','Флоренц');await a('person:firenze');await a('prev');assert.equal(await p.inputValue('#query'),'Флоренц');await close();
 await top('creatures');assert.equal(await p.locator('#results button').count(),15);await check('creatures');
 await p.fill('#query','Ронан');await a('beast:centaur');await check('centaur');await a('go:centaurs');
 assert.equal(new URL(p.url()).hash,'#centaurs');await a('forestGuide');await check('trails');await a('go:anglia');
 await top('spells');await p.fill('#query','люмос');await a('spell:lumos');await a('try:lumos');await wait(p,'#content canvas');await check('lesson');await close();
 await top('potions');await wait(p,'.po-shelf input');await check('potions');const total=await p.locator('[data-po=read]').count();assert(total>10);
 await p.fill('.po-shelf input','Феликс');await act('[data-po=read]');await wait(p,'.po-study h3');await check('cauldron');await close();
 await top('sections');await a('journal');await p.fill('#memo','Запись №1');await a('note');await close();
 await top('sections');await a('journal');assert.equal(await p.inputValue('#memo'),'Запись №1');await close();
 await top('sections');await act('#panel [data-a=map]');await p.fill('#query','единорог');await a('place:unicorn');await a('go:unicorn');await a('back');
 assert.equal(new URL(p.url()).hash,'#anglia');
 await shots(p,'2d-'+width);
 const start=Date.now();
 await top('mode:3D');await wait(p,'.wc-title strong:not(:empty)');const cold=Date.now()-start;await shots(p,'3d-'+width);
 const backend=await p.evaluate(()=>{window.original=document.querySelector('.wc-scene');return original.getContext('webgl2')?'WebGL2':'Canvas'});
 console.log('3D',width,height,cold,backend);
 await top('sections');await check('3dmenu');await act('.wc-sheet [data-w="show:forestGuide"]');await a('guide:unicorn');await wait(p,'.wc-nav');
 await act('[data-w="routeoff"]');await top('marauders');await wait(p,'.mm-host');await act('[data-m="close"]');
 await act('.wc-clock');await act('[data-w="set:18"]');await act('[data-w="close"]');
 if(mobile){await p.setViewportSize({width:height,height:width});await wait(p,'.wc-title');await shots(p,'rotate-'+width)}
 await top('creatures');await a('beast:unicorn');await a('go:unicorn');await wait(p,'.wc-title strong');
 await top('mode:2D');assert.equal(new URL(p.url()).hash,'#unicorn');
 await top('mode:3D');await wait(p,'.wc-title');assert.equal(new URL(p.url()).hash,'#3d-unicorn');
 assert(await p.evaluate(()=>original===document.querySelector('.wc-scene')&&document.querySelector('.wc-clock b').innerText.includes('18:')));
 await top('mode:2D');await a('forestGuide');await a('go:centaurs');await top('mode:3D');await wait(p,'.wc-title');assert.equal(new URL(p.url()).hash,'#3d-centaurs');
 await shots(p,'herd-'+width);
 await top('mode:2D');
 const cycles=await p.evaluate(()=>{
  const go=a=>document.querySelector('#ribbon [data-a="'+a+'"]').click();
  const times=[];for(let i=0;i<12;i++){let t=performance.now();go('mode:3D');go('mode:2D');times.push(performance.now()-t)}
  for(let i=0;i<25;i++){for(const lib of ['people','creatures','spells','potions']){go(lib);document.querySelector('#x').click()}}
  return {same:original===document.querySelector('.wc-scene'),canvases:document.querySelectorAll('.wc-scene').length,modal:document.querySelector('#panel').open,worstDispatchMs:Math.round(Math.max(...times))};
 });
 assert(cycles.same&&cycles.canvases===1&&!cycles.modal);
 const r={width,height,total,backend,cold,cycles};results.push(r);console.log('OK',JSON.stringify(r));
 }catch(e){errors.push([width,height,e.message.slice(0,650)]);console.log('FAILED',width,height,e.message.slice(0,500));await shots(p,'fail-'+width).catch(()=>{})}
 finally{await p.close()}
}
(async()=>{
 fs.mkdirSync(dest,{recursive:true});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 let b;
 try{
 b=process.env.BROWSER_LAUNCHER?await require(resolve(process.env.BROWSER_LAUNCHER))():await require('playwright')[engine].launch({headless:true});
 console.log(engine,b.version());
 if(kind==='layout')await layout(b);
 else for(const [w,h,t] of [[390,844,true],[820,1180,true],[1280,720,false]])if(!process.env.ONLY||w===+process.env.ONLY)await flows(b,w,h,t);
 }catch(e){errors.push(e.stack)}
 finally{const report={engine,version:b?.version(),kind,results,errors};fs.writeFileSync(join(dest,engine+'-'+kind+'.json'),JSON.stringify(report,null,2));console.log('errors',JSON.stringify(errors).slice(0,1300));if(errors.length)process.exitCode=1;await b?.close();server.close()}
})();
