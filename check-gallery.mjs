// Verify unique illustrations and walkable camera positions.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {details,detailAt} from './dist/castle/details.js';
import {layout} from './dist/castle/plan.js';
import {prepare} from './dist/castle/measured.js';
import {buildZone} from './dist/castle/structure.js';
import {Mesh} from './dist/castle/mesh.js';
const locations=JSON.parse(readFileSync('dist/data/rooms.json'));
const plan=layout(Object.fromEntries(locations.map(r=>[r.id,r])));
let positions=0;
const unique=new Set();
for(const r of locations){
  const data=readFileSync('dist/art/'+r.art+'.webp');
  assert.equal(data.toString('ascii',8,12),'WEBP');
  assert.equal(data.readUInt32LE(4)+8,data.byteLength);
  unique.add(data.toString('base64'));
}
assert.equal(unique.size,locations.length);
for(const f of ['index.html','world.js','castle/walk.js'])assert.doesNotMatch(readFileSync('dist/'+f,'utf8'),/(?:models|changes|validation)\.html|Галерея 3D/);
for(const season of ['winter','spring','summer','autumn']){
  prepare(plan,{season,weather:'clear',daylight:1,hour:9.2,day:0,sec:0},buildZone,Mesh);
  for(const [name,v] of Object.entries(details)){
    const m=plan.zone(v.room),p=detailAt(name,m,plan);
    assert(p&&plan.allowed(m,p.x,p.z)===m&&Object.values(p).every(Number.isFinite),name);
    assert.equal(detailAt(name,plan.zone('entrance'),plan),null);
    positions++
  }
}
console.log('Gallery checks passed',{illustrations:unique.size,positions});
