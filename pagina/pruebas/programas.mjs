// Corre los programas de la página principal con GHC, con el compilador de la página y en su copia de un solo archivo, y compara.
//   node pagina/pruebas/programas.mjs            comprueba
//   node pagina/pruebas/programas.mjs --anotar   además escribe programas/salidas.json
import {readFileSync,writeFileSync,mkdtempSync,existsSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {motor} from '../../curso/haskell-web/correr.mjs';
import {celda,autonomo} from '../../curso/componentes/haskell.js';
import {expande} from '../../curso/componentes/lenguaje.js';
import {modulos} from '../modulos.mjs';
process.chdir(fileURLToPath(new URL('../',import.meta.url)));
const lee=f=>readFileSync(f,'utf8'),anota=process.argv.includes('--anotar'),fallas=[],salidas={},dir=mkdtempSync(join(tmpdir(),'pagina-')),piezas=modulos();
for(const [f,t] of Object.entries(piezas))writeFileSync(join(dir,f),t);
const web=await motor('../docs/haskell/mhs.js','../docs/haskell/mhs.wasm'),pide=(v,m)=>{if(!v)fallas.push(m)};
const ghc=(f,texto,...x)=>{writeFileSync(join(dir,f),texto);return spawnSync('runghc',['--ghc-arg=-w',...x,join(dir,f)],{encoding:'utf8',env:{...process.env,LANG:'C.UTF-8'}})};
const llano=s=>s.replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&amp;','&'),pagina=lee('pagina.html'),ids=new Set();
for(const [,id,pruebas=''] of pagina.matchAll(/<programa id="([\w-]+)"(?: pruebas="([^"]*)")?/g)){
 pide(!ids.has(id),id+' aparece dos veces');ids.add(id);
 const suyo=existsSync(`programas/${id}.hs`),codigo=lee(suyo?`programas/${id}.hs`:`../modelos/${id}.hs`),listo=expande(codigo);
 const a=ghc(id+'-Main.hs',listo,'-i'+dir);pide(a.status===0,id+': GHC no acepta el programa\n'+a.stderr);
 if(suyo)salidas[id]=a.stdout.replace(/\n+$/,'');
 const b=await web({...piezas,'Main.hs':listo});pide(b.estado===0&&b.salida===a.stdout,id+': la página responde distinto que GHC\n'+b.salida.slice(0,600));
 const c=ghc(id+'-solo.hs',autonomo(codigo,piezas));pide(c.status===0&&c.stdout===a.stdout,id+': el archivo descargable falla\n'+c.stderr.slice(0,600));
 for(const e of pruebas.split(' // ').filter(Boolean).map(llano)){
  let r=await web({...piezas,...celda(listo,'print ('+e+')')});if(/no instance for \(Show \(?IO/.test(r.salida))r=await web({...piezas,...celda(listo,e)});
  pide(r.estado===0,`${id}: falla la expresión ${e}\n${r.salida.slice(0,400)}`);console.log(`${id}> ${e}\n${r.salida.trim()}`);
 }
}
if(anota)writeFileSync('programas/salidas.json',JSON.stringify(salidas,null,1)+'\n');
else pide(existsSync('programas/salidas.json')&&JSON.stringify(JSON.parse(lee('programas/salidas.json')))===JSON.stringify(salidas),'programas/salidas.json no está al día. Usa --anotar');
if(fallas.length){console.error(fallas.join('\n\n'));process.exit(1)}
console.log(`${ids.size} programas de la página principal dan lo mismo en GHC, en el navegador y en su versión descargable.`);
