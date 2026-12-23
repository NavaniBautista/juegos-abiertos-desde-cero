// Corre las expresiones sugeridas en cada programa, con la solución puesta, y enseña lo que contestan.
//   node pruebas/consultas.mjs            todas
//   node pruebas/consultas.mjs subasta    solo las de esos programas
import {readFileSync,readdirSync,existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {motor} from '../haskell-web/correr.mjs';
import {celda} from '../componentes/haskell.js';
import {expande} from '../componentes/lenguaje.js';
process.chdir(fileURLToPath(new URL('../',import.meta.url)));
const lee=f=>readFileSync(f,'utf8'),pide=process.argv.slice(2),web=await motor('../docs/haskell/mhs.js','../docs/haskell/mhs.wasm');
const piezas={'Arena.hs':lee('../codigo/Arena.hs'),'Juegos.hs':lee('../codigo/Juegos.hs'),'OpenGames.hs':lee('../motor/src/OpenGames.hs')};
let n=0,mal=0,id='';
for(const f of readdirSync('contenido').filter(f=>f.endsWith('.curso')).sort((a,b)=>parseInt(a)-parseInt(b)))for(const l of lee('contenido/'+f).split('\n')){
 if(l.startsWith('$ '))id=l.slice(2).split(' | ')[0].trim();
 if(!l.startsWith('λ ')||pide.length&&!pide.includes(id))continue;
 const e=l.slice(2).trim(),sol=['../codigo/laboratorios/','../modelos/'].map(d=>d+id+'.hs').find(existsSync);
 if(!sol)continue;
 let r=await web({...piezas,...celda(expande(lee(sol)),'print ('+e+')')});
 if(r.estado!==0&&/no instance for \(Show \(?IO/.test(r.salida))r=await web({...piezas,...celda(expande(lee(sol)),e)});
 n++;if(r.estado!==0)mal++;
 console.log(`${r.estado===0?'':'FALLA '}${id}> ${e}\n${r.salida.trim().slice(0,pide.length?4000:700)}\n`);
}
console.log(`${n} expresiones, ${mal} con error.`);
process.exit(mal?1:0);
