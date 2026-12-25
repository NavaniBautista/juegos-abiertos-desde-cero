// Corre los programas de la página principal con GHC y con el compilador de la página, y compara.
//   node pagina/pruebas/programas.mjs            comprueba
//   node pagina/pruebas/programas.mjs --anotar   además escribe programas/salidas.json
import {readFileSync,writeFileSync,readdirSync,mkdtempSync,existsSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {motor} from '../../curso/haskell-web/correr.mjs';
import {celda} from '../../curso/componentes/haskell.js';
process.chdir(fileURLToPath(new URL('../',import.meta.url)));
const lee=f=>readFileSync(f,'utf8'),anota=process.argv.includes('--anotar'),fallas=[],salidas={},dir=mkdtempSync(join(tmpdir(),'pagina-'));
const web=await motor('../docs/haskell/mhs.js','../docs/haskell/mhs.wasm'),pide=(v,m)=>{if(!v)fallas.push(m)};
const ids=readdirSync('programas').filter(f=>f.endsWith('.hs')).sort().map(f=>f.slice(0,-3));
for(const id of ids){
 const codigo=lee(`programas/${id}.hs`),f=join(dir,id+'.hs');writeFileSync(f,codigo);
 const a=spawnSync('runghc',['--ghc-arg=-w',f],{encoding:'utf8',env:{...process.env,LANG:'C.UTF-8'}});
 pide(a.status===0,id+': GHC no acepta el programa\n'+a.stderr);salidas[id]=a.stdout.replace(/\n+$/,'');
 const b=await web({'Main.hs':codigo});pide(b.estado===0&&b.salida===a.stdout,id+': la página responde distinto que GHC\n'+b.salida.slice(0,600));
 for(const e of (lee('pagina.html').match(new RegExp(`<programa id="${id}" pruebas="([^"]*)"`))?.[1]||'').split(' // ').filter(Boolean).map(s=>s.replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&amp;','&'))){
  const r=await web(celda(codigo,'print ('+e+')'));pide(r.estado===0,`${id}: falla la expresión ${e}\n${r.salida.slice(0,400)}`);console.log(`${id}> ${e}\n${r.salida.trim()}`);
 }
}
if(anota)writeFileSync('programas/salidas.json',JSON.stringify(salidas,null,1)+'\n');
else pide(existsSync('programas/salidas.json')&&JSON.stringify(JSON.parse(lee('programas/salidas.json')))===JSON.stringify(salidas),'programas/salidas.json no está al día. Usa --anotar');
if(fallas.length){console.error(fallas.join('\n\n'));process.exit(1)}
console.log(`${ids.length} programas de la página principal dan lo mismo en GHC y en el navegador.`);
