// Check that every comparison shown on the model page has a valid pair,
// and all live close-up positions exist in all seasonal collision meshes.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {details,detailAt} from './dist/castle/details.js';
import {layout} from './dist/castle/plan.js';
import {prepare} from './dist/castle/measured.js';
import {buildZone} from './dist/castle/structure.js';
import {Mesh} from './dist/castle/mesh.js';
const locations=JSON.parse(readFileSync('dist/data/rooms.json'));
const plan=layout(Object.fromEntries(locations.map(r=>[r.id,r])));
const archive=[...locations.map(r=>r.id),'banquet','spring','summer','autumn','bank','knot'];
let pairs=0,positions=0,files=0;
for(const key of [...archive,...Object.keys(details)]){
  const original=archive.includes(key);
  const variants=original?['present','v7','prior']:['present','v7'];
  const unique=new Set();
  for(const name of variants){
    const content=readFileSync('dist/views/'+name+'-'+key+'.webp');
    assert(content.length>1500&&content.toString('ascii',0,4)==='RIFF'&&content.toString('ascii',8,12)==='WEBP',name+': '+key);
    assert.equal(content.readUInt32LE(4)+8,content.byteLength);
    if(name!=='prior')unique.add(content.toString('base64'));
    files++;
  }
  assert.equal(unique.size,2,'Identical comparison '+key);
  pairs++
}
for(const season of ['winter','spring','summer','autumn']){
  prepare(plan,{season,weather:'clear',daylight:1,hour:9.2,day:0,sec:0},buildZone,Mesh);
  for(const [name,v] of Object.entries(details)){
    const m=plan.zone(v.room),p=detailAt(name,m,plan);
    assert(p&&plan.allowed(m,p.x,p.z)===m&&Object.values(p).every(Number.isFinite),name);
    assert.equal(detailAt(name,plan.zone('entrance'),plan),null);
    positions++
  }
}
console.log('Gallery checks passed',{pairs,files,positions});
