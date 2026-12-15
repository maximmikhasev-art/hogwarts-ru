// Produce a fresh GitHub Pages directory, leaving dist usable by Node and the offline builder.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const root=path.join(__dirname,'dist'),output=path.resolve(process.argv[2]||'pages');
const files=fs.readdirSync(root,{recursive:true}).filter(f=>fs.statSync(path.join(root,f)).isFile()).sort();
const fingerprint=crypto.createHash('sha256');
for(const file of files)fingerprint.update(file.split(path.sep).join('/')+'\0').update(fs.readFileSync(path.join(root,file))).update('\0');
const suffix='?v='+fingerprint.digest('hex').slice(0,12);
assert(!fs.existsSync(output),'Choose a new output directory');
fs.mkdirSync(output,{recursive:true});
for(const file of files){
  const target=path.join(output,file);
  fs.mkdirSync(path.dirname(target),{recursive:true});
  const source=fs.readFileSync(path.join(root,file));
  if(file!=='index.html'&&!file.endsWith('.js')){fs.writeFileSync(target,source);continue}
  let code=source.toString('utf8');
  if(file==='index.html'){
    code=code.replace(/((?:src|href)="[^"]+\.(?:css|js))"/g,'$1'+suffix+'"');
    assert(code.includes('world.js'+suffix));
  }else{
    code=code.replace(/((?:from\s*|import\s*(?:\(\s*)?)['"]\.\.?\/[^'"]+\.js)(['"])/g,'$1'+suffix+'$2');
    if(file==='world.js'){
      code=code.replace("fetch('data/'+f+'.json')","fetch('data/'+f+'.json"+suffix+"')");
      assert(code.includes('castle/walk.js'+suffix)&&code.includes('.json'+suffix));
    }
  }
  assert(code.replaceAll(suffix,'')===source.toString('utf8'));
  fs.writeFileSync(target,code);
}
// The TV app and the shared controller are standalone bundles, outside dist.
// Copy only the public release files. Keep the source archive in the main branch.
const tvFiles=['tv/index.html','remote/index.html','tv/Hogwarts-TV-v8.apk','tv/Hogwarts-TV-v8.apk.sha256','tv/Hogwarts-TV-v9.apk','tv/Hogwarts-TV-v9.apk.sha256','tv/Hogwarts-TV-v9.1.apk','tv/Hogwarts-TV-v9.1.apk.sha256','tv/Hogwarts-TV-v10.apk','tv/Hogwarts-TV-v10.apk.sha256'];
for(const file of tvFiles){
  const source=path.join(__dirname,file),target=path.join(output,file);
  fs.mkdirSync(path.dirname(target),{recursive:true});
  fs.copyFileSync(source,target);
}
fs.writeFileSync(path.join(output,'.nojekyll'),'');
console.log((files.length+tvFiles.length)+' files, '+suffix);
