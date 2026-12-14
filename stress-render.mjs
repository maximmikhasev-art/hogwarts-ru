// Optional offline render regression (Node 22+ and @napi-rs/canvas).
// Run node stress-render.mjs or set NODE_PATH to an existing node_modules.
// --rounds=N repeats the full tour and context tests. The software pass
// draws real pixels. The WebGL2 double checks resource and upload contracts,
// not shader compilation, fill rate, or physical device memory.
import { strict as assert } from 'node:assert';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { performance } from 'node:perf_hooks';
import { setImmediate as yieldImages, setTimeout as sleep } from 'node:timers/promises';
import { layout } from './dist/castle/plan.js';
import { baseLens } from './dist/castle/gestures.js';
import { createScene } from './dist/castle/scene.js';

const require=createRequire(import.meta.url);
const {createCanvas,Image}=require('@napi-rs/canvas');
const rounds=Number(process.argv.find(a=>a.startsWith('--rounds='))?.slice(9)??1);
assert(Number.isSafeInteger(rounds)&&rounds>0);
const start=performance.now(), mb=1024**2;
const stats={node:process.version,canvas:require('@napi-rs/canvas/package.json').version,
  rounds,renderedFrames:0,decodedImages:0,rotations:0,cacheReloads:0,weatherSeasonPairs:0,thresholdCrossings:0,
  mockGLFrames:0,mockIndexedDraws:0,mockContextRestorations:0,mockLiveResourcePeak:0,
  mockGeometryPeakMiB:0,sceneDisposals:0};
const images=[];
process.chdir(fileURLToPath(new URL('./dist/',import.meta.url)));
globalThis.document={createElement(tag){assert.equal(tag,'canvas');return createCanvas(1,1)}};
globalThis.Image=class extends Image {
  set src(path){
    assert(/^art\/[^/]+\.webp$/.test(path),path);
    const done=this.onload;
    const image=new Promise((resolve,reject)=>{
      this.onload=()=>{
        try {
          assert(this.width>0&&this.height>0,path);done?.();stats.decodedImages++;resolve();
        } catch(e) {reject(e)}
      };
      this.onerror=e=>reject(new Error('Could not decode '+path,{cause:e}));
    });
    images.push(image);
    image.catch(()=>{}); // Decode errors are reported at the drain below.
    super.src=path;
  }
};
async function drain(){
  await Promise.all(images.splice(0));
}
const R=Object.fromEntries(JSON.parse(readFileSync('data/rooms.json')).map(r=>[r.id,r]));
const all=Object.keys(R), seasons=['winter','spring','summer','autumn'];
const skies=['clear','snow','rain','storm','fog'];
const sizes=[[390,844],[844,390],[768,1024],[1024,768],[320,568],[568,320],[820,1180],[1180,820]];
const clock=()=>({hour:9.2,day:0,sec:2,daylight:1,season:'winter',weather:'clear'});
function device(touch){
  globalThis.matchMedia=()=>({matches:touch});
  globalThis.devicePixelRatio=touch?3:1.25;
}
function resize(c,[w,h]){
  if(c.clientWidth&&((w>h)!==(c.clientWidth>c.clientHeight)))stats.rotations++;
  c.clientWidth=w;c.clientHeight=h;
}
function validateSize(c){
  const w=c.clientWidth,h=c.clientHeight;
  assert(c.width>=2&&c.height>=2&&c.width<=w*2+1&&c.height<=h*2+1);
  assert(Math.abs(c.width/c.height-w/h)<.012,`distortion ${c.width}×${c.height} in ${w}×${h}`);
}
function pose(plan,c,id){
  const p={pitch:.041,...plan.spawn(id),m:plan.zone(id),fov:baseLens(c.clientWidth,c.clientHeight)};
  if(id==='duel')p.pitch=-.09;
  if(id==='goblet')p.pitch=-.08;
  return p;
}
function frame(scene,plan,c,p,t,path=null){
  const people=scene.draw(p,t,{[p.m.id]:t.sec-.7},path,p.m.id==='tunnel');
  validateSize(c);
  assert(plan.allowed(p.m,p.x,p.z)===p.m,'Blocked spawn in '+p.m.id);
  assert(t.daylight>=0&&t.daylight<=1);
  for(const q of people)assert(Number.isFinite(q.x+q.y+q.z),'Invalid person in '+p.m.id);
}
const cases=new Set(),screenCaptures=new Set();
function pixels(c,id){
  // Horizontal variation rejects an empty scene even when a gradient sky filled the canvas.
  const w=c.width,h=c.height,data=c.getContext('2d').getImageData(0,0,w,h).data;
  let edges=0,count=0,hash=2166136261;
  for(let y=0;y<h;y+=Math.ceil(h/64)){
    for(let x=0,step=Math.ceil(w/88);x<w;x+=step){
      const i=4*(y*w+x);
      assert.equal(data[i+3],255,'Transparent frame '+id);
      const value=(data[i]<<16)|(data[i+1]<<8)|data[i+2];
      hash=Math.imul(hash^value,16777619);
      count++;
      if(x>0&&[0,1,2].some(k=>Math.abs(data[i+k]-data[i+k-4*step])>=3))edges++;
    }
  }
  assert(edges>count*.004,`Blank or uniform scene ${id}, ${edges}/${count} edges`);
  stats.renderedFrames++;
  return hash;
}
async function software(){
  device(true);
  const c=createCanvas(2,2),plan=layout(R),t=clock();
  resize(c,sizes[0]);
  const scene=createScene(c,plan,R);
  assert.equal(scene.backend,'canvas');
  for(const d of plan.doors)if(d.finish)d.closed=true;
  const inspect=async(id,size)=>{
    resize(c,size);
    const p=pose(plan,c,id);
    t.sec+=.21;
    frame(scene,plan,c,p,t);
    const hash=pixels(c,id);
    await yieldImages();
    return hash;
  };
  // Overfill both the 32-room limit and the touch byte budget. The first
  // room must be rebuilt with an identical collision map, not accumulated.
  const first=plan.zone('stone'),mesh=scene.zone(first,t);
  const blocks=JSON.stringify(first.blocks);
  assert.equal(scene.zone(first,t),mesh);
  const tour=['stone',...all.filter(id=>id!=='stone')];
  for(const [i,id] of tour.entries()){
    t.hour=i%9===0?18.7:i%4?9.2:22.35;
    t.weather=skies[i%skies.length];
    const hash=await inspect(id,sizes[i%sizes.length]);
    screenCaptures.add(hash);
    if(i===0)await drain();
  }
  assert.notEqual(scene.zone(first,t),mesh,'Old room still cached');
  assert.equal(JSON.stringify(first.blocks),blocks);
  assert(screenCaptures.size>=all.length*.95,'Repeated scene outputs');
  stats.cacheReloads++;
  // Five weather modes in every season, including daytime, twilight,
  // midnight, a storm pulse, and the busiest dinner service.
  const heavy=['grounds','willow','village','hall','entrance','library','greenhouse','kitchen','potions','astronomy'];
  const courtyard=new Set();
  for(const [k,season] of seasons.entries()){
    t.season=season;
    for(const [j,weather] of skies.entries()){
      Object.assign(t,{weather,hour:[12,6.3,23.9,18.7,14.5][j],sec:j===3?4.32:5+j*.25});
      const hash=await inspect(heavy[j],sizes[(k+j)%sizes.length]);
      if(!j)courtyard.add(hash);
      cases.add(season+':'+weather);
      await inspect(heavy[j+5],sizes[(k+j+1)%sizes.length]);
    }
  }
  assert.equal(cases.size,20);stats.weatherSeasonPairs=cases.size;
  assert.equal(courtyard.size,4);
  // Settle into the full-resolution static colour/depth cache, animate
  // twice, then invalidate it by looking around, zooming and changing time.
  Object.assign(t,{hour:18.7,weather:'clear'});
  const p=pose(plan,c,'hall');p.pitch=.192;
  await inspect('hall',[844,390]);await drain();await sleep(265);
  p.fov=1.12;
  const seen=[];
  for(let i=0;i<7;i++){
    if(i===3){p.fov=.59;p.yaw+=.28}
    if(i===4)t.hour=12.1;
    if(i===5){p.fov=1.49;resize(c,[390,844])}
    t.sec+=.12;frame(scene,plan,c,p,t);seen.push(pixels(c,'hall'));
    if(i===0)assert(c.width>c.clientWidth,'No full-resolution idle render');
  }
  assert.notEqual(seen[0],seen[2],'Frozen scene');
  assert.notEqual(seen[3],seen[4],'No time-of-day change');
  // Move through the arch in both directions in short steps. Include
  // the exact portal plane, multiple near-plane clips, and route lights.
  const from=plan.zone('entrance'),to=plan.zone('hall');
  const arch=from.doors.find(d=>d.other(from)===to);
  const axis=arch.axis,sign=Math.sign(to[axis]-from[axis]);
  const walker={m:from,x:arch.x,z:arch.z,y:from.y,pitch:.12};
  walker[axis]-=sign*1.5;
  for(const direction of [sign,-sign,sign,-sign]){
    const dest=direction===sign?to:from;
    const dx=axis==='x'?direction:0,dz=axis==='z'?direction:0;
    walker.yaw=Math.atan2(dx,dz);
    resize(c,direction===sign?sizes[0]:sizes[1]);
    walker.fov=baseLens(c.clientWidth,c.clientHeight);
    for(let j=1;j<=12;j++){
      plan.move(walker,dx*.25,dz*.25);t.sec+=.14;
      const trace=[{x:walker.x,z:walker.z,id:walker.m.id}];
      if(walker.m!==dest)trace.push({x:arch.x,z:arch.z,id:dest.id});
      trace.push({x:arch.x+dx*3,z:arch.z+dz*3,id:dest.id});
      if(j===6){
        assert(Math.abs(walker[axis]-arch[axis])<1e-6);
        walker[axis]=arch[axis];
      }
      frame(scene,plan,c,walker,t,trace);pixels(c,walker.m.id);
    }
    assert.equal(walker.m.id,dest.id);
    stats.thresholdCrossings++;
  }
  await drain();scene.dispose();stats.sceneDisposals++;
}

// Deliberately model object lifetime and binding ownership, not shader
// behaviours. Reject stale handles, overruns, invalid vertices, and leaks.
class GLCanvas extends EventTarget{
  width=2;height=2;generation=1;
  live=new Set();
  geometry=0;draws=0;staticWrites=0;uploads=0;
  getContext(type){assert.equal(type,'webgl2');return this.gl}
  make(kind){
    const handle={kind,generation:this.generation,bytes:0};
    this.live.add(handle);
    stats.mockLiveResourcePeak=Math.max(stats.mockLiveResourcePeak,this.live.size);
    return handle;
  }
  verify(h,kind){
    assert(h&&h.kind===kind&&h.generation===this.generation&&this.live.has(h),'Stale '+kind);
  }
  remove(h,kind){
    this.verify(h,kind);this.geometry-=h.bytes;
    this.live.delete(h);assert(this.geometry>=0);
  }
  loss(){
    const ev=new Event('webglcontextlost',{cancelable:true});
    this.dispatchEvent(ev);
    assert(ev.defaultPrevented,'Loss event went unhandled');
    this.generation++;this.geometry=0;this.live.clear();
  }
  restore(){
    this.dispatchEvent(new Event('webglcontextrestored'));
    assert(this.live.size>0,'Context recovery failed');
    stats.mockContextRestorations++;
  }
  constructor(){
    super();
    const c=this,g=this.gl={};
    let array,vao,texture,program;
    for(const k of ('VERTEX_SHADER FRAGMENT_SHADER COMPILE_STATUS LINK_STATUS ARRAY_BUFFER ELEMENT_ARRAY_BUFFER FLOAT '+
        'STATIC_DRAW STREAM_DRAW TEXTURE_2D TEXTURE_WRAP_S TEXTURE_WRAP_T REPEAT TEXTURE_MAG_FILTER TEXTURE_MIN_FILTER LINEAR '+
        'LINEAR_MIPMAP_LINEAR UNPACK_FLIP_Y_WEBGL UNPACK_PREMULTIPLY_ALPHA_WEBGL RGBA UNSIGNED_BYTE CULL_FACE LEQUAL TEXTURE0 '+
        'DEPTH_BUFFER_BIT BLEND DEPTH_TEST TRIANGLES UNSIGNED_INT ONE ONE_MINUS_SRC_ALPHA').split(' '))g[k]=k;
    for(const k of 'Shader Program Buffer VertexArray Texture'.split(' ')){
      g['create'+k]=()=>c.make(k);g['delete'+k]=h=>c.remove(h,k);
    }
    for(const k of 'shaderSource compileShader attachShader linkProgram enableVertexAttribArray texParameteri texParameterf pixelStorei generateMipmap disable enable depthFunc activeTexture depthMask clear blendFunc'.split(' '))g[k]=()=>{};
    const uniform=(loc,...args)=>{
      assert.equal(loc.program,program);
      assert(args.flat().every(Number.isFinite),'Invalid '+loc.name);
    };
    Object.assign(g,{
      getShaderParameter:()=>true,getProgramParameter:()=>true,
      getExtension:()=>({MAX_TEXTURE_MAX_ANISOTROPY_EXT:1,TEXTURE_MAX_ANISOTROPY_EXT:2}),
      getParameter:()=>16,
      getUniformLocation:(program,name)=>({program,name}),
      useProgram(h){c.verify(h,'Program');program=h},
      uniform3f:uniform,uniform4f:uniform,uniform3fv:uniform,uniform1i:uniform,
      viewport(x,y,w,h){assert.equal(w,c.width);assert.equal(h,c.height)},
      bindVertexArray(h){if(h)c.verify(h,'VertexArray');vao=h},
      bindBuffer(mode,h){
        c.verify(h,'Buffer');
        if(mode===g.ARRAY_BUFFER)array=h;
        else {assert.equal(mode,g.ELEMENT_ARRAY_BUFFER);vao.indices=h}
      },
      vertexAttribPointer(i,n,type,normalized,stride,offset){
        assert.equal(stride,40);assert(offset+n*4<=stride);vao.vertices=array;
      },
      bindTexture(mode,h){c.verify(h,'Texture');texture=h},
      texImage2D(...args){
        c.verify(texture,'Texture');
        const source=args.at(-1);
        if(args.length===6)assert(source.width&&source.height);
        texture.ready=true;c.uploads++;
      },
      bufferData(mode,data,usage,offset,count){
        c.verify(vao,'VertexArray');
        assert(count>0&&count%3===0&&count+offset<=data.length);
        const vertex=mode===g.ARRAY_BUFFER,buf=vertex?array:vao.indices;
        c.verify(buf,'Buffer');c.geometry-=buf.bytes;
        buf.bytes=count*data.BYTES_PER_ELEMENT;c.geometry+=buf.bytes;
        stats.mockGeometryPeakMiB=Math.max(stats.mockGeometryPeakMiB,Math.ceil(c.geometry/mb));
        if(vertex){
          assert.equal(buf,vao.vertices);
          assert(data instanceof Float32Array&&count%30===0);
          if(usage===g.STATIC_DRAW)c.staticWrites++;
          for(let i=offset;i<offset+count;i++)if(!Number.isFinite(data[i]))assert.fail('Invalid vertex at '+i);
        }else{
          assert(data instanceof Uint32Array);
          assert.equal(count*40,vao.vertices.bytes);
          for(let i=offset;i<offset+count;i+=3){
            const n=data[i];
            if(n+2>=count||n%3||data[i+1]!==n+1||data[i+2]!==n+2)assert.fail('Invalid mesh index '+i);
          }
        }
      },
      drawArrays(mode,start,count){c.verify(program,'Program');assert.equal(count,3)},
      drawElements(mode,count,type,offset){
        c.verify(vao,'VertexArray');c.verify(program,'Program');c.verify(texture,'Texture');
        c.verify(vao.indices,'Buffer');c.verify(vao.vertices,'Buffer');
        assert(texture.ready&&count>0&&count%3===0&&offset%12===0&&count*4+offset<=vao.indices.bytes);
        c.draws++;stats.mockIndexedDraws++;
      }
    });
  }
}

async function resources(touch){
  device(touch);globalThis.WebGL2RenderingContext=GLCanvas;
  const c=new GLCanvas(),plan=layout(R),t=clock();
  resize(c,touch?sizes[0]:[1920,1080]);
  const scene=createScene(c,plan,R);
  assert.equal(scene.backend,'webgl2');
  const show=(id,check=true)=>{
    t.sec+=.049;
    const prev=c.draws;
    frame(scene,plan,c,pose(plan,c,id),t);
    if(check){
      assert(c.draws>prev,'Missing indexed draw '+id);
      if(touch)assert(c.width*c.height<2053000);
      stats.mockGLFrames++;
    }else assert.equal(c.draws,prev,'Draw during context loss');
  };
  const route=['entrance','hall','grounds','willow','kitchen','chamber','village','library','potions','gates'];
  for(let k=0;k<2;k++){
    t.season=seasons[k+Number(touch)];
    for(const [j,id] of route.entries()){
      const size=touch?sizes[j%sizes.length]:j%2?[1920,1080]:[3840,2160];
      resize(c,size);
      t.hour=j%2?18.7:9.2;t.weather=skies[j%5];
      show(id);
      const writes=c.staticWrites;
      show(id);assert.equal(c.staticWrites,writes,'Static mesh re-uploaded without scene change');
      if(id==='hall'||id==='village'){
        await drain();
        const textures=Array.from(c.live).filter(h=>h.kind==='Texture').length;
        c.loss();
        const before=c.uploads;
        t.weather='storm';show(id,false);
        assert.equal(c.uploads,before,'Upload during context loss');
        c.restore();
        assert(c.uploads-before>=textures,'Some textures were lost');
        show(id);assert(c.staticWrites>writes,'Missing post-restore geometry');
      }
    }
  }
  // Static room handles stay bounded across many animation updates.
  show('hall');await drain();
  const live=c.live.size,stable=c.staticWrites;
  for(let i=0;i<50;i++){
    show('hall');assert.equal(c.live.size,live,'Handles growing on static view');
    assert.equal(c.staticWrites,stable,'Room re-uploaded on static view');
  }
  scene.dispose();stats.sceneDisposals++;
  // Delayed texture callbacks and stale canvas events must stay inert.
  await drain();
  c.dispatchEvent(new Event('webglcontextrestored'));
  assert.equal(c.live.size,0,'Resource leak after teardown');
  assert.equal(c.geometry,0,'Buffer leak after teardown');
  delete globalThis.WebGL2RenderingContext;
}
for(let i=0;i<rounds;i++){
  await software();
  console.log('Software rendered and sampled',stats.renderedFrames,'frames across',all.length,'locations');
  await resources(true);await resources(false);
  globalThis.gc?.();
}
assert(stats.decodedImages>0);
console.log('Render stress passed',{...stats,seconds:+((performance.now()-start)/1000).toFixed(1),
  hostProcessPeakRSSMiB:Math.round(process.resourceUsage().maxRSS/1024)});
