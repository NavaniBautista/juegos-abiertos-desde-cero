// Corre los modelos en el Open Game Engine original y anota lo que dice en pruebas/veredictos.txt.
//   node pruebas/original/anotar.mjs              anota
//   node pruebas/original/anotar.mjs --comparar   solo dice si algo cambió
// Necesita git, GHC y las bibliotecas comonad, extra, hashable y mtl. En Debian y Ubuntu:
//   apt install ghc libghc-comonad-dev libghc-extra-dev libghc-hashable-dev libghc-mtl-dev
import {readFileSync,writeFileSync,readdirSync,existsSync,mkdirSync} from 'node:fs';
import {spawnSync,execFileSync} from 'node:child_process';
import {homedir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('../../',import.meta.url)));
const FUENTES={
 'open-game-engine':['https://github.com/CyberCat-Institute/open-game-engine','d3e933e'],
 hashmap:['https://github.com/foxik/hashmap','6e58c57']};
const taller=process.env.JUEGOS_TRABAJO||join(homedir(),'.cache/juegos-abiertos');mkdirSync(taller,{recursive:true});
const git=(...a)=>execFileSync('git',a,{stdio:'inherit'});
for(const [n,[url,punto]] of Object.entries(FUENTES)){const d=join(taller,n);if(existsSync(d))continue;git('clone','--quiet',url,d);git('-C',d,'-c','advice.detachedHead=false','checkout','--quiet',punto)}
const motor=join(taller,'open-game-engine'),hashmap=join(taller,'hashmap'),env={...process.env,LANG:'C.UTF-8'};
// Lo que imprime el motor original por cada decisión que alguien querría cambiar.
const DESVIO=/Player: (.*)\nOptimal Move: (.*)\nCurrent Strategy: (.*)\nOptimal Payoff: (.*)\nCurrent Payoff: (.*)\nObservable State: (.*)/g;
const lineas=['# Lo que dice Open Game Engine (versión '+FUENTES['open-game-engine'][1]+') de cada modelo.','# Lo escribe pruebas/original/anotar.mjs. Cada desvío: quién | qué ve | cuánto gana | cuánto ganaría.','# Las diferencias menores que 0.000000001 son redondeo y no se cuentan.'];
for(const f of readdirSync('modelos').filter(f=>f.endsWith('.hs')).sort()){
 const id=f.slice(0,-3),codigo=readFileSync('modelos/'+f,'utf8');
 if(!codigo.includes('generateIsEq'))continue;
 const dir=join(taller,'salida');mkdirSync(dir,{recursive:true});
 const fuente=join(dir,id+'.hs'),exe=join(dir,id);
 writeFileSync(fuente,codigo.replaceAll('generateIsEq','veredicto')+'\nveredicto d = putStrLn "@@" >> generateIsEq d\n');
 const c=spawnSync('ghc',['-v0','-w','-cpp','-O1','-XFlexibleContexts','-outputdir',join(dir,'obj'),'-i'+[join('pruebas/original/puente'),join(motor,'src'),hashmap].join(':'),'-I'+join(hashmap,'include'),'-main-is','Main','-o',exe,fuente],{encoding:'utf8',env});
 if(c.status!==0){console.error(`${id} no compila con el motor original\n${c.stderr}`);process.exit(1)}
 const r=spawnSync(exe,{encoding:'utf8',env});if(r.status!==0){console.error(id+': '+r.stderr);process.exit(1)}
 lineas.push('',id);
 for(const parte of r.stdout.split('@@\n').slice(1)){
  const vistos=[];
  for(const [,quien,,,mejor,ahora,ve] of parte.matchAll(DESVIO)){
   if(Number(mejor)-Number(ahora)<1e-9)continue;
   const l=`  ${quien} | ${ve==='()'?'':ve} | ${+Number(ahora).toFixed(6)} | ${+Number(mejor).toFixed(6)}`;if(!vistos.includes(l))vistos.push(l);
  }
  lineas.push(vistos.length?'no':'equilibrio',...vistos);
 }
 console.log(id);
}
const nuevo=lineas.join('\n')+'\n',archivo='pruebas/veredictos.txt';
if(process.argv.includes('--comparar')){const igual=existsSync(archivo)&&readFileSync(archivo,'utf8')===nuevo;console.log(igual?'Nada cambió.':'Los veredictos cambiaron. Corre este programa sin --comparar para anotarlos.');process.exit(igual?0:1)}
writeFileSync(archivo,nuevo);console.log('Anotado en '+archivo);
