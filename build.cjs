const fs=require('node:fs'),path=require('node:path');
const file=name=>path.join(__dirname,name);
const read=name=>fs.readFileSync(file(name),'utf8').replace(/\r\n/g,'\n');
const css=read('style.css').replace('ROOFTOP',fs.readFileSync(file('rooftop.png')).toString('base64'));
const js=['art','icons','people','street','main','hunt'].map(x=>read(x+'.js')).join('\n');
const html=read('template.html').replace('/* STYLE */',()=>css).replace('/* SCRIPT */',()=>"'use strict';\n"+js);
const entry=file('docs/index.html');
if(process.argv.includes('--check')){
  if(!fs.existsSync(entry)||fs.readFileSync(entry,'utf8')!==html){
    throw new Error('Run node build.cjs and commit docs/index.html with the sources.');
  }
}else{
  fs.mkdirSync(file('docs'),{recursive:true});
  fs.writeFileSync(entry,html);
  if(process.argv.includes('--offline'))fs.writeFileSync(file('../黑猫暴食夜.html'),html);
}
console.log('docs/index.html',Buffer.byteLength(html));
