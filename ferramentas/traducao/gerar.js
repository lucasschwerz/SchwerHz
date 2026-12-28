process.chdir(__dirname);
const fs=require('fs'),m=require('./chaves.json'),out={};
for(const f of fs.readdirSync('.').filter(f=>/^b\d\.txt$/.test(f)))for(const l of fs.readFileSync(f,'utf8').split(/\r?\n/)){const p=l.split('|');if(p.length<3)continue;let k=/^\d+$/.test(p[0])?m[+p[0]][0]:p[0],[en,es]=p.slice(1);if(k==='Teste em marcha')continue;if(p.length!==3)console.log('??',l);if(/^\{0\}\S/.test(k)&&/^\{0\}\S/.test(en)&&!/^\{0\}[%.,:]/.test(k)){k=k.slice(3);en=en.slice(3);es=es.slice(3)}const n=s=>(s.match(/\{\d\}/g)||[]).sort().join();if(n(k)!==n(en)||n(k)!==n(es))console.log('MARCA',k,'|',en,'|',es);out[k]=[en,es]}
{ // revisão do inglês: vale também para os textos que ainda vivem no dicionário antigo do index.html
  const old=JSON.parse(fs.readFileSync('antigos.json','utf8')),fix={};for(const l of fs.readFileSync('en_fix.txt','utf8').split(/\r?\n/)){const i=l.indexOf('|');if(i>0)fix[l.slice(0,i)]=l.slice(i+1)}
  const used=new Set();for(const [k,v] of Object.entries({...old,...out})){let e=v[0];if(fix[e]!==undefined){used.add(e);e=fix[e]}
    e=e.replace(/\b([Tt]he|[Tt]his) program('s)?\b(?! list)/g,'$1 app$2').replace(/\bNeeds a restart\b/g,'Requires a restart').replace(/\bneeds a restart\b/g,'requires a restart').replace(/\bgraphics card's memory\b/g,"GPU's memory");
    if(e!==v[0])out[k]=[e,v[1]]}
  for(const k in fix)if(!used.has(k)&&fix[k]!==k)console.log('SEM USO',k)}
fs.writeFileSync('../../idiomas.js','// idiomas.js - tradução para inglês e espanhol. O português é a chave; {0} e {1} são os valores que mudam. Uma linha por texto.\nconst IDIOMAS = {\n'+Object.entries(out).map(([k,v])=>`  ${JSON.stringify(k)}: ${JSON.stringify(v)},`).join('\n')+'\n};\nif (typeof module === \'object\' && module.exports) module.exports = IDIOMAS; else Object.assign(I18N, IDIOMAS);\n');console.log(Object.keys(out).length,'textos');
