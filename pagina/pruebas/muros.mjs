// Revisa los muros sin navegador. Dibuja cada paso cuadro por cuadro, también los brincos de un paso a cualquier otro, y
// repite las cuentas que la página da por ciertas.
//   node pagina/pruebas/muros.mjs
import {figuras} from '../componentes/figuras.js';
import {estados,en} from '../componentes/muro.js';
import {trocea} from '../../curso/componentes/cose.js';
import {condena} from '../../curso/componentes/juega.js';
import {cafe} from '../componentes/lente.js';
import {anosDe} from '../componentes/dilema.js';

const fallas=new Set(),pide=(v,m)=>{if(!v)fallas.add(m)};
let cuadros=0,pasos=0;
// Cada etiqueta que se abre se cierra, y ningún número se rompió.
function sano(s,donde){
 cuadros++;
 const mal=/NaN|undefined|Infinity|\[object/.exec(s);if(mal){fallas.add(`${donde}: aparece ${mal[0]} en …${s.slice(Math.max(0,mal.index-90),mal.index+20)}`);return}
 let hondo=0;for(const [,c,q,,f] of s.matchAll(/<(\/?)([\w:-]+)([^>]*?)(\/?)>/g))if(!f)hondo+=c?-1:1;
 pide(hondo===0,`${donde}: quedan ${hondo} etiquetas sin cerrar`);
 if(cuadros%9===0)pide(trocea(s).map(p=>p.todo).join('')===s,`${donde}: el dibujo no se puede partir en piezas`);
}
for(const [nombre,f] of Object.entries(figuras)){
 const fin=estados(f),mezcla=(a,b,t)=>Object.fromEntries(Object.keys(a).map(q=>[q,Array.isArray(a[q])?a[q].map((x,i)=>x+(b[q][i]-x)*t):a[q]+(b[q]-a[q])*t]));
 pide(f.alt?.length>40,nombre+': falta describir la figura');
 for(const [k,p] of f.pasos.entries()){
  pasos++;const de=k?fin[k-1]:f.inicio,n=Math.max(12,Math.round((p.ms??900)/40));
  for(let i=0;i<=n;i++){const S={...en(p,de,i/n),...('reloj' in f.inicio?{reloj:i*.21}:{})};sano(f.dibuja(S),`${nombre}, paso ${k+1}, al ${Math.round(100*i/n)} %`);f.cuenta?.(S,k)}
  for(const [j,o] of fin.entries())for(const t of [.13,.5,.87])sano(f.dibuja(mezcla(fin[k],o,t)),`${nombre}, del paso ${k+1} al ${j+1}`);
 }
 // Los controles, en sus extremos y a la mitad.
 for(const [k,ajustes] of Object.entries(f.extremos||{}))for(const a of ajustes)sano(f.dibuja({...fin[k],...a}),`${nombre}, paso ${Number(k)+1} con ${JSON.stringify(a)}`);
}

// ---------- Las cuentas ----------
const v=cafe({p:4,x:2});pide(v.y===6&&v.r===17&&v.s===17&&v.q===68,'la cafetería: con costo 2 y margen 4 deben salir 6, 17, 17 y 68');
const gana=Array.from({length:13},(_,p)=>cafe({p,x:2}).q);pide(Math.max(...gana)===78&&gana.filter(q=>q===78).length===1&&gana[6]===78,'el margen que más deja es solo 6, con 78');
// El dilema de dos personas es un caso de la regla para n, y su único equilibrio es que todas confiesen. Ahí suman más años que nunca.
for(const a of [0,1])for(const b of [0,1])pide(anosDe([a,b],0)===condena(a,b)&&anosDe([a,b],1)===condena(b,a),`la regla de n personas no da la tabla de dos en (${a}, ${b})`);
for(let n=2;n<=10;n++){
 let equilibrios=[],tope=-1,cuantas=0;
 for(let m=0;m<2**n;m++){
  const q=Array.from({length:n},(_,i)=>m>>i&1),suma=q.reduce((s,_,i)=>s+anosDe(q,i),0),c=q.reduce((s,x)=>s+x,0);
  pide(suma===n+c*(2*n-3),`la suma de los años con ${n} personas no depende solo de cuántas confiesan`);
  if(suma>tope){tope=suma;cuantas=1}else if(suma===tope)cuantas++;
  if(q.every((x,i)=>{const o=[...q];o[i]=1-x;return anosDe(o,i)>=anosDe(q,i)}))equilibrios.push({c,suma});
 }
 pide(equilibrios.length===1&&equilibrios[0].c===n,`con ${n} personas el único equilibrio debe ser que todas confiesen`);
 pide(cuantas===1&&equilibrios[0]?.suma===tope,`con ${n} personas la casilla más oscura debe ser la del equilibrio`);
}
if(fallas.size){console.error([...fallas].slice(0,30).join('\n'));process.exit(1)}
console.log(`Muros: ${Object.keys(figuras).length} figuras, ${pasos} pasos y ${cuadros} cuadros sin errores. Las cuentas cuadran.`);
