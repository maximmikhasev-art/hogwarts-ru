import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {layout} from './dist/castle/plan.js'
import {Mesh,rng} from './dist/castle/mesh.js'
import {Architecture} from './dist/castle/radiance.js'
import {buildZone} from './dist/castle/structure.js'
import {gladeMotion} from './dist/castle/forest.js'
const R=Object.fromEntries(JSON.parse(readFileSync('./dist/data/rooms.json')).map(r=>[r.id,r]))
const P=layout(R),rand=rng(800),tex=()=>1
const init=['anglia','centaurs','unicorn']
const saved={},caps={},times=[]
const report={walks:0,turns:0,collisions:0,frames:0,spawns:0,changes:0,checks:0}
for(const season of ['spring','summer','autumn','winter']){
 const t={season,hour:10,sec:0,day:0,weather:'clear'}
 for(const id of [...init,'forest','lair','deep']){
  const m=P.zone(id)
  const mesh=buildZone(m,P,t,tex,new Architecture(tex,m))
  assert(mesh.length%30===0 && mesh.every(Number.isFinite))
  if(!init.includes(id))continue
  if(saved[id])assert.deepEqual(m.blocks,saved[id])
  saved[id]=structuredClone(m.blocks)
  ;(caps[id]??={})[season]=[mesh.length/30,m.blocks.length]
  for(let x=-15.5;x<15.5;x+=.09)for(const p of [[0,x],[x,0]]){
    assert(P.allowed(m,m.x+p[0],m.z+p[1])===m,'axis')
    report.walks++
  }
  for(let i=0;i<30;i++){
    const p=P.spawn(id,.4+.07*i)
    assert(P.allowed(m,p.x,p.z)===m,'spawn')
    report.spawns++
  }
  for(const [x,z] of id==='anglia'?[[3.58,4.78],[2.55,4.102]]:[[2.57,5.25],[-2.57,5.90]]){
    assert(!P.allowed(m,m.x+x,m.z+z),'collision')
    report.collisions++
  }
  if(id==='anglia'){
    const at=(x,z)=>[m.x+3.58+x*Math.cos(-.386)+z*Math.sin(-.386),m.z+4.78+z*Math.cos(-.386)-x*Math.sin(-.386)]
    for(let j=0;j<50;j++){
      const u=j/49
      for(let s of [-1,1])for(let pos of [[s*.74,3.82*(u-.5)],[1.44*(u-.5),s*1.94],[-.744-u*.767,-.655+u*.79]]){
        assert(!P.allowed(m,...at(...pos)),'body')
        report.collisions++
      }
    }
  }
  for(let frame=0;frame<300;frame++){
    const mesh=new Mesh(tex,m)
    const start=performance.now()
    gladeMotion(mesh,id,{...t,sec:frame*.0833})
    const a=mesh.finish(true)
    times.push(performance.now()-start)
    assert(a.length%30===0 && a.every(Number.isFinite))
    report.frames++
  }
 }
 for(const id of init){
  const m=P.zone(id)
  for(const door of m.doors){
    for(const reverse of [false,true]){
      const start=reverse?door.other(m):m,end=door.other(start),p={...P.pos(start,0,0),m:start}
      P.move(p,end.x-start.x,end.z-start.z)
      assert(p.m===end && Math.hypot(end.x-p.x,end.z-p.z)<1e-5)
      report.changes++
    }
  }
  for(let j=0;j<240;j++){
    const p={...P.spawn(id,.41+rand()*1.36),m}
    for(let i=0;i<280;i++){
      const dx=(rand()-.5)*.89,dz=(rand()-.5)*.89
      if(Math.abs(p.x+dx-m.x)>15.38 || Math.abs(p.z+dz-m.z)>15.38)continue
      P.move(p,dx,dz)
      assert(P.allowed(m,p.x,p.z)===m && p.m===m)
      report.checks++
    }
    report.turns++
  }
 }
}
times.sort((a,b)=>a-b)
console.log({report,caps,medianMs:times[Math.floor(times.length/2)],p95Ms:times[Math.floor(.95*times.length)]})
