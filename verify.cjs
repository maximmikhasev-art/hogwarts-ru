const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
process.chdir(__dirname+'/dist')
const read=n=>JSON.parse(fs.readFileSync('data/'+n+'.json','utf8'));
const rooms=read('rooms'), routes=read('routes'), chapters=read('chapters'),spells=read('spells'),people=read('people')
const dict=a=>Object.fromEntries(a.map(z=>[z.id,z]))
const R=dict(rooms),P=dict(people),S=dict(spells)
for(const l of [rooms,spells,people]){
 assert.equal(Object.keys(dict(l)).length,l.length)
 l.forEach(it=>assert.ok(chapters[it.ref],it.id+it.ref))
}
const edges=new Set()
for(const [a,b,ref] of routes){
 assert(R[a].links.includes(b)&&R[b].links.includes(a)&&chapters[ref])
 edges.add([a,b].sort().join(':'))
}
assert.equal(edges.size,routes.length)
const all=new Set()
for(const room of rooms){
 assert(fs.existsSync('art/'+room.art+'.webp'))
 assert(room.desc&&room.detail&&room.lore&&room.area)
 for(const id of room.links){
 assert(R[id].links.includes(room.id))
 all.add([room.id,id].sort().join(':'))
 }
}
const el={},empty=()=>({innerHTML:'',style:{},classList:{toggle(){},remove(){},add(){}},replaceChildren(){},showModal(){},close(){},scrollTop:0,scrollWidth:100,clientWidth:100})
let doc={getElementById:id=>el[id]??=empty()}
const source=['icons.js','guide.js','world.js'].map(n=>fs.readFileSync(n,'utf8')).join('\n').replace(/boot\(\).catch.*\n/,'')
const run=source+`
rooms=inData.rooms;routes=inData.routes;chapters=inData.chapters;spells=inData.spells;people=inData.people;P=index(people);S=index(spells);R=index(rooms);
for(const r of rooms){
 openScene(r.id);
 assert(shortest('grounds',r.id).length>0);
 for(const k of ['inspect','place:'+r.id,'network','here','journal'])show(k);
 if(special[r.id]){
  assert(r.links.includes(special[r.id][0]),r.id);show('discover:'+r.id);
  for(let ix=1;ix<special[r.id].length;ix++)step();
 }
 for(const to of rooms){const path=shortest(at,to.id);assert(path.length&&path.at(-1)===to.id)}
}
for(const [i,ps] of Object.entries(encounters)){for(const p of ps.split(' '))assert(P[p],p)}
for(const key of protagonists)assert(P[key]);
for(const w of wildlife){assert(R[w.room]&&chapters[w.ref]&&w.cast.every(k=>P[k]),w.id);show('beast:'+w.id)}
for(const p of people)show('person:'+p.id)
for(const s of spells)show('spell:'+s.id)
for(const k of ['map','people','spells','lessons','plan','about','creatures','forestGuide','sections'])show(k)
for(const k of Object.keys(departments))show('class:'+k)
const practice=new Set(Object.values(departments).flatMap(i=>i[2].split(' ')));
assert.equal([...practice].sort().join(' '),spells.filter(s=>s.safe).map(s=>s.id).sort().join(' '))
`;
vm.runInNewContext(run,{setTimeout:()=>1,clearTimeout:()=>{},document:doc,history:{replaceState(){}},assert,inData:{rooms,routes,chapters,spells,people}})
console.log({locations:rooms.length,illustrations:new Set(rooms.map(r=>r.art)).size,links:all.size,documented:edges.size,people:people.length,dialogs:people.filter(p=>p.line).length,spells:spells.length,formulae:spells.filter(s=>s.formula).length,practice:spells.filter(s=>s.safe).length,chapters:Object.keys(chapters).length});
