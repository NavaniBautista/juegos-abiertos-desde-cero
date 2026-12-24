// El lenguaje [opengame| |] tiene dos traductores: el de la página, en JavaScript, y el del paquete, en
// Haskell. Aquí se comprueba que dan lo mismo, letra por letra, y que se quejan de lo mismo.
//   node pruebas/lenguaje.mjs
import {readFileSync,readdirSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {expande} from '../componentes/lenguaje.js';
process.chdir(fileURLToPath(new URL('../../',import.meta.url)));
const dir=mkdtempSync(join(tmpdir(),'lenguaje-')),exe=join(dir,'expandir'),env={...process.env,LANG:'C.UTF-8'};
const c=spawnSync('ghc',['-v0','-O0','-imotor/src','-outputdir',dir,'-o',exe,'motor/app/Expandir.hs'],{encoding:'utf8',env});
if(c.status!==0){console.error(c.stderr);process.exit(1)}
const haskell=t=>{const f=join(dir,'m.hs');writeFileSync(f,t);const r=spawnSync(exe,[f],{encoding:'utf8',env});return r.status===0?r.stdout:'ERROR '+r.stderr.trim().replace(/^.*?:(\d+):1: error: /,'$1 ')};
const pagina=t=>{try{return expande(t)}catch(e){if(!e.linea)throw e;return `ERROR ${e.linea} ${e.message}`}};
const bloque=s=>`module Main where\n\njuego = [opengame|\n${s}\n|]\n\nmain = print 1\n`;
const casos=Object.fromEntries(['modelos','curso/contenido/talleres'].flatMap(d=>readdirSync(d).filter(f=>f.endsWith('.hs')).map(f=>[d+'/'+f,readFileSync(d+'/'+f,'utf8')])));
Object.assign(casos,{
 'bordes completos':bloque('   inputs : x, y ;\n   feedback : (s,\n      t) ;\n   :------:\n   inputs : (x, y) ;\n   operation : f\n      { a = 1 } ;\n   outputs : z ;\n   returns : z + 1 ;\n   :-:\n   outputs : z ;\n   returns : r ;'),
 'comentarios y comillas':bloque('   // nada ;\n   operation : dependentDecision "Ana ; // no" (const [1, 2]) ; {- uno\n dos -}\n   outputs : a ;'),
 'dos bloques en un renglón':'a = ([opengame| operation : f ; |], [opengame| operation : g ; |])\n',
 'sin punto y coma':bloque('   operation : f\n   outputs : a ;'),
 'campo desconocido':bloque('   operacion : f ;'),
 'comentario de Haskell':bloque('   operation : f ;\n   -- aquí no ;'),
 'sin operation':bloque('   inputs : x ;\n   outputs : a ;'),
 'vacío':bloque('   '),
 'demasiados separadores':bloque('   :-: :-: :-:\n   operation : f ;'),
 'borde equivocado':bloque('   outputs : x ;\n   :---:\n   operation : f ;\n   :---:\n   inputs : y ;'),
 'sin cerrar':'juego = [opengame|\n operation : f ;\n',
 'algo que no es un campo':bloque('   operation : f ;\n   hola mundo ;')
});
const mal=[];let n=0,errores=0;
for(const [k,t] of Object.entries(casos)){
 const a=pagina(t),b=haskell(t);n++;if(a.startsWith('ERROR'))errores++;
 if(a!==b)mal.push(`${k}\n--- página\n${a.slice(0,900)}\n--- Haskell\n${b.slice(0,900)}`);
 // Traducir no debe mover renglones: así GHC señala el lugar correcto.
 else if(!a.startsWith('ERROR')&&a.split('\n').length!==t.split('\n').length)mal.push(k+': cambió el número de renglones');
}
// El motor se compila junto con el modelo cuando se llama a GHC a mano. El traductor lo tiene que dejar igual.
const motor=readFileSync('motor/src/OpenGames.hs','utf8');
if(haskell(motor)!==motor)mal.push('El traductor cambia motor/src/OpenGames.hs, y así falla la orden de motor/LEEME.md');
rmSync(dir,{recursive:true});
if(mal.length){console.error(mal.join('\n\n'));process.exit(1)}
console.log(`Los dos traductores coinciden en ${n} programas, ${errores} de ellos con errores a propósito.`);
