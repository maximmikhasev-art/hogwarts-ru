const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path');
const browsers=['webkit','chromium'].map(name=>[name,()=>{
 const launcher=process.env[name.toUpperCase()+'_LAUNCHER'];
 return launcher?require(path.resolve(launcher))():require('playwright')[name].launch();
}]);
const html=`<!doctype html><html lang="ru"><head><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<link rel="stylesheet" href="styles.css"><link rel="stylesheet" href="castle/walk.css"><link rel="stylesheet" href="castle/marauders.css">
</head><body><div id="walk"><div id="walkHost"><div class="mm-host" role="dialog" aria-modal="true" aria-label="Карта Мародёров"></div></div></div>
<script type="module">
import {createMap} from './castle/marauders.js'
import {layout} from './castle/plan.js'
import {createTracker} from './castle/residents.js'
import {prepare,measure} from './castle/measured.js'
import {Mesh} from './castle/mesh.js'
import {buildZone} from './castle/structure.js'
const load=async id=>Object.fromEntries((await (await fetch('data/'+id+'.json')).json()).map(r=>[r.id,r]));
const R=await load('rooms'),P=await load('people'),plan=layout(R,()=>innerWidth/innerHeight),t={hour:9.25,season:'winter',weather:'clear',sec:1,day:0,daylight:1};
const player=()=>({...plan.spawn('entrance'),m:plan.zone('entrance')});
prepare(plan,t,buildZone,Mesh);
window.mmap=createMap(document.querySelector('.mm-host'),{R,P,plan,special:{},icon:(ic,n)=>'<svg height="'+n+'" width="'+n+'"><circle r="6" cx="8" cy="8" /></svg>',clock:()=>'9:15',track:createTracker(plan),player,time:()=>t,guide:(id)=>window.lastGuide=id,stopGuide(){},travel:(id)=>window.lastTravel=id,measure:(...args)=>measure(plan,...args),close(){},pause(){},running:()=>false,pace:()=>1.7});
mmap.start()
</script></body>`
;(async()=>{
for(const [name,launch] of browsers){
 const browser=await launch();
 try {
 const errors=[];
 for(const [width,height] of [[320,568],[568,320],[390,844],[844,390],[768,1024],[1024,768],[1366,768]]){
  const mobile=width<1366, page=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile,locale:'ru-RU'});
  page.on('crash',()=>console.error(name,width,'render process closed'));
  page.on('requestfailed',r=>console.log(r.url(),r.failure()));page.on('console',m=>{console.log(m.text())});page.on('pageerror',e=>{console.error(e);errors.push(e)});
  page.setDefaultTimeout(45000);
  await page.route('**/*',r=>{
    const resource=new URL(r.request().url());
    const base=path.join(__dirname,'dist'),file=path.join(base,resource.pathname);
    if(!file.startsWith(base+'/')||!fs.existsSync(file))return r.abort();
    return r.fulfill({path:file})
  });
  await page.route('**/map_test',r=>r.fulfill({status:200,contentType:'text/html; charset=utf-8',body:html}));
  await page.goto('http://localhost/map_test');
  await page.locator('.mm-head').waitFor();
  await page.evaluate(()=>document.fonts.ready);
  const click=async selector=>{if(mobile)await page.tap(selector);else await page.click(selector)};
  console.log(name,width,height,'ready');
  for(const [word,id] of [['фордик','anglia'],['Ронан','centaurs'],['жеребенок','unicorn']]){
    if(await page.isVisible('.mm-find'))await click('.mm-find');
    const input=page.locator('.mm-input input');
    await input.fill(word);
    await click('.mm-list [data-m="room:'+id+'"]');
    await page.locator('.mm-world [data-m="room:'+id+'"]').waitFor({state:'visible'});
    await page.locator('.mm-foot-title strong').filter({hasText:({anglia:'Форд',centaurs:'кентавров',unicorn:'единорогов'})[id]}).waitFor({state:'visible'});
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
    const bounds=await page.locator('.mm-world [data-m="room:'+id+'"]').boundingBox();
    const world=await page.locator('.mm-world').boundingBox();
    const overlaps=await page.evaluate(()=>[...document.querySelectorAll('.mm-foot button, .mm-find, .mm-key button')].filter(b=>{
       const r=b.getBoundingClientRect();return !!r.width&&(r.left<0||r.right>innerWidth+.5||r.top<0||r.bottom>innerHeight+.5||b.scrollWidth>b.clientWidth+1);
    }).map(b=>b.innerText))
    assert.deepEqual(overlaps,[])
    console.log(id,bounds,world);assert(bounds&&world&&bounds.x>=world.x-1&&bounds.x+bounds.width<=world.x+world.width+1&&bounds.y>=world.y-1&&bounds.y+bounds.height<=world.y+world.height+1);
    await click('[data-m="go"]');
    await click('[data-m="jump"]');
    assert.equal(await page.evaluate(()=>window.lastGuide),id);
    assert.equal(await page.evaluate(()=>window.lastTravel),id);
    await click('[data-m="fit"]');
  }
  await click('[data-m="help"]');
  await page.locator('.mm-reading h2').waitFor();
  await click('[data-m="return"]');
  await page.close()
 }
 assert.equal(errors.length,0);console.log(name,'passed');
 } finally {await browser.close()}
}
})().catch(e=>{console.error(e);process.exitCode=1})
