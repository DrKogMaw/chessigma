const fs=require('node:fs');const path=require('node:path');
class Store {
  constructor(dir){this.dir=dir;fs.mkdirSync(dir,{recursive:true});this.file=path.join(dir,'library.json');this.data=this.read(this.file,{version:1,games:[],reports:{},settings:{preset:'balanced'}});this.cache=this.read(path.join(dir,'positions.json'),{});}
  read(file,fallback){try{return JSON.parse(fs.readFileSync(file,'utf8'));}catch(e){if(e.code!=='ENOENT') {try{fs.copyFileSync(file,file+'.corrupt-'+Date.now());}catch{};}return fallback;}}
  atomic(file,value){const tmp=file+'.tmp';fs.writeFileSync(tmp,JSON.stringify(value));fs.renameSync(tmp,file);}
  save(){this.atomic(this.file,this.data);}
  saveCache(){const keys=Object.keys(this.cache);if(keys.length>12000) for(const key of keys.slice(0,keys.length-12000)) delete this.cache[key];this.atomic(path.join(this.dir,'positions.json'),this.cache);}
  add(games){const ids=new Set(this.data.games.map(g=>g.id));const fresh=games.filter(g=>!ids.has(g.id)&&ids.add(g.id));this.data.games.unshift(...fresh);this.save();return fresh.length;}
}
module.exports={Store};
