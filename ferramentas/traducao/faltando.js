// textos sem tradução em qualquer arquivo, menos os que já eram ignorados na versão enviada de manhã
process.chdir(__dirname);
const {out,I,norm}=require('./textos.js'),{execSync}=require('child_process'),fs=require('fs');const have=new Set(Object.keys(I).map(norm));
const old=fs.existsSync('ignorados.json')?new Set(JSON.parse(fs.readFileSync('ignorados.json'))):new Set();
if(process.argv[2]==='save'){fs.writeFileSync('ignorados.json',JSON.stringify([...out.keys()]));process.exit()}
for(const [s,f] of out)if(!have.has(s)&&!old.has(s)&&!/=>|HKLM|HKCU|powershell|px;|\$_|Get-|^[a-z0-9_.:-]+$/.test(s))console.log(f.slice(0,8)+'|'+s);
