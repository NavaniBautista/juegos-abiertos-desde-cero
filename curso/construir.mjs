// Construye el sitio en docs/.
//   npm run construir   escribe docs/
//   npm run comprobar   confirma que docs/ corresponde al contenido, sin dejar cambios
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

process.chdir(fileURLToPath(new URL('../',import.meta.url)));
const hechos=['docs/index.html','docs/js/pagina.js','docs/curso/index.html','docs/js/curso.js','docs/haskell/obrero.js','docs/haskell/mhs-local.js'];
const comprobar=process.argv.includes('--comprobar'),antes=new Map(hechos.map(f=>[f,existsSync(f)?readFileSync(f):null]));
execFileSync(process.execPath,['curso/generar.mjs',...process.argv.filter(a=>a==='--borrador')],{stdio:'inherit'});
execFileSync(process.execPath,['pagina/generar.mjs'],{stdio:'inherit'});
// Copia del compilador como texto, para abrir la página desde el disco, sin servidor.
writeFileSync('docs/haskell/mhs-local.js','globalThis.MHS_LOCAL='+JSON.stringify({js:readFileSync('docs/haskell/mhs.js','utf8'),wasm:readFileSync('docs/haskell/mhs.wasm').toString('base64')})+';\n');
if(comprobar){
 const mal=hechos.filter(f=>!antes.get(f)?.equals(readFileSync(f)));
 for(const f of mal)if(antes.get(f))writeFileSync(f,antes.get(f));
 if(mal.length){console.error('docs/ no está al día. Difiere '+mal.join(', ')+'. Ejecuta npm run construir.');process.exit(1)}
 console.log('docs/ corresponde al contenido actual.');
}
