// Corre todos los programas con GHC y con el compilador de la página, y compara.
//   node pruebas/haskell.mjs            comprueba
//   node pruebas/haskell.mjs --anotar   además escribe contenido/talleres/salidas.json
import {readFileSync,writeFileSync,readdirSync,mkdtempSync,existsSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {motor} from '../haskell-web/correr.mjs';
import {autonomo} from '../componentes/haskell.js';
process.chdir(fileURLToPath(new URL('../',import.meta.url)));
const lee=f=>readFileSync(f,'utf8'),L='../codigo/laboratorios/',T='contenido/talleres/',anota=process.argv.includes('--anotar');
const piezas={'Arena.hs':lee('../codigo/Arena.hs'),'Juegos.hs':lee('../codigo/Juegos.hs')};
const web=await motor('../docs/haskell/mhs.js','../docs/haskell/mhs.wasm');
const ghc=(f,...x)=>{const r=spawnSync('runghc',[...x,f],{encoding:'utf8'});return {ok:r.status===0,salida:r.stdout,error:r.stderr}};
const dir=mkdtempSync(join(tmpdir(),'juegos-')),salidas={},fallas=[];
const pide=(v,m)=>{if(!v)fallas.push(m)};
const ids=readdirSync(L).filter(f=>f.endsWith('.hs')).sort().map(f=>f.slice(0,-3));
for(const id of ids){
 const a=ghc(L+id+'.hs','-i../codigo');
 pide(a.ok,id+': GHC no acepta la solución\n'+a.error);
 salidas[id]=a.salida.replace(/\n+$/,'');
 const b=await web({...piezas,'Main.hs':lee(L+id+'.hs')});
 pide(b.estado===0&&b.salida===a.salida,id+': la página responde distinto que GHC\n'+b.salida.slice(0,400));
 // La descarga de un solo archivo también debe compilar.
 const solo=join(dir,id+'.hs');writeFileSync(solo,autonomo(lee(L+id+'.hs'),piezas));
 const c=ghc(solo);pide(c.ok&&c.salida===a.salida,id+': el archivo descargable falla\n'+c.error.slice(0,600));
 if(!existsSync(T+id+'.hs')){pide(false,id+': falta el código inicial');continue}
 const d=await web({...piezas,'Main.hs':lee(T+id+'.hs')}),igual=lee(T+id+'.hs')===lee(L+id+'.hs');
 pide(igual||d.salida.trim()!==a.salida.trim(),id+': el código inicial ya da la salida correcta');
}
for(const f of readdirSync(T).filter(f=>f.endsWith('.hs')))pide(ids.includes(f.slice(0,-3)),f+': no tiene solución');
if(anota)writeFileSync(T+'salidas.json',JSON.stringify(salidas,null,1)+'\n');
else pide(JSON.stringify(JSON.parse(lee(T+'salidas.json')))===JSON.stringify(salidas),'salidas.json no está al día. Usa --anotar');
if(fallas.length){console.error(fallas.join('\n\n'));process.exit(1)}
console.log(`${ids.length} programas dan lo mismo en GHC, en la página y en su versión descargable.`);
