/* Copia para dist/app somente o que vai para a TV. */
const fs=require('fs'),p=require('path'),r=p.join(__dirname,'..'),o=p.join(r,'dist/app');
fs.mkdirSync(o,{recursive:true});
for(const f of ['appinfo.json','index.html','icon.png','largeIcon.png','css','js','assets'])fs.cpSync(p.join(r,f),p.join(o,f),{recursive:true});
