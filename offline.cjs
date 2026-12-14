// Build a local, self-contained HTML document. All generated URLs are local blob URLs.
const {join,resolve}=require('node:path'),fs=require('node:fs'),esbuild=require('esbuild');
const root=join(__dirname,'dist');
const read=(name,format='utf8')=>fs.readFileSync(join(root,name),format);
const image=(name,format)=>'data:'+format+';base64,'+read(name,'base64');
const art=Object.fromEntries(fs.readdirSync(join(root,'art')).filter(f=>f.endsWith('.webp')).map(f=>[f.slice(0,-5),read('art/'+f,'base64')]));
const data=Object.fromEntries(['rooms','people','spells','routes','chapters'].map(k=>[k,JSON.parse(read('data/'+k+'.json'))]));
const bootstrap=`const embedded=${JSON.stringify(art)},localData=${JSON.stringify(data)},artURL={};
function localArt(id){
 if(!artURL[id]){
   const bytes=Uint8Array.from(atob(embedded[id]),ch=>ch.charCodeAt(0));
   artURL[id]=URL.createObjectURL(new Blob([bytes],{type:'image/webp'}));
   delete embedded[id]
 }
 return artURL[id]
}`;
let scene=esbuild.buildSync({entryPoints:[join(root,'castle/walk.js')],bundle:true,platform:'browser',format:'iife',globalName:'Castle',write:false,target:'es2022',minify:false}).outputFiles[0].text;
scene=scene.replace('castle/inkview.svg',()=>image('castle/inkview.svg','image/svg+xml'))
 .replace(/source\.src = "art\/" \+ \(R\[name\.slice\(4\)\]\?\.art \|\| name\.slice\(4\)\) \+ "\.webp"/,'source.src=localArt(R[name.slice(4)]?.art||name.slice(4))');
if(scene.includes('source.src = "art/"')||!scene.includes('source.src=localArt'))throw Error('Texture binding not found');
const world=read('world.js').replace("'art/'+R[id].art+'.webp'",'localArt(R[id].art)').replace("await import('./castle/walk.js')",'await Promise.resolve(Castle)').replace("fetch('data/'+f+'.json').then(r=>r.json())",'localData[f]');
const scripts=[bootstrap,...['castle/viewport.js','icons.js','practice.js','potions.js','guide.js'].map(f=>read(f)),scene,world];
let html=read('index.html').replace(/<link rel="preload"[^>]*>/g,'').replace(/<link rel="stylesheet" href="([^"]+)">/g,(_,file)=>'<style>'+read(file).replace(/url\((fonts\/[^)]+)\)/g,(_,f)=>'url('+image(f,'font/ttf')+')')+'</style>')
 .replace(/<script src=[\s\S]*?(?=<\/body>)/,()=>scripts.map(s=>'<script>'+s.replace(/<\/script/gi,'<\\/script')+'</script>').join('\n'));
const output=resolve(process.argv[2]||'Hogwarts-RU.html');fs.writeFileSync(output,html);console.log(output,html.length);
