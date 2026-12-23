// Revisa las figuras sin navegador: que cada cuadro se pueda dibujar, que el movimiento sea natural
// (nada se rebobina, nada brinca al final de un paso) y que cada reto tenga solución.
//   node pruebas/escenas.mjs
import {catalogo} from '../componentes/catalogo.js';
import {valorEn} from '../componentes/dibujo.js';
import {trocea} from '../componentes/cose.js';
const malo=/NaN|undefined|Infinity|\[object/,fallas=[];let cuadros=0,retos=0;
const lejos=(a,b)=>Array.isArray(a)?Math.max(...a.map((x,i)=>Math.abs(x-b[i]))):Math.abs(a-b);
// Dos dibujos casi iguales: las mismas piezas, con números que apenas cambian. Lo casi transparente no cuenta.
const piezas=svg=>{const l=[];let o=[1];for(const m of svg.matchAll(/<(\/?)(\w+)([^>]*?)(\/?)>([^<]*)/g)){const [,fin,q,at,solo,t]=m;if(fin){if(q==='g')o.pop();continue}const p=/(?:^| )opacity="([\d.]+)"/.exec(at),v=o.at(-1)*(p?Number(p[1]):1);if(q==='g'){o.push(v);continue}if(v>.12)l.push((q+at.replace(/ ?opacity="[^"]*"/,'')+'|'+t).trim());void solo}return l};
const casi=(a,b)=>{const x=piezas(a),y=piezas(b);if(x.length!==y.length)return `${x.length} piezas y luego ${y.length}`;for(const [i,p] of x.entries()){const q=y[i],n=/-?\d+(?:\.\d+)?/g;if(p.replace(n,'#')!==q.replace(n,'#'))return `«${p.slice(0,90)}» y luego «${q.slice(0,90)}»`;const u=p.match(n)||[],v=q.match(n)||[];if(u.some((z,k)=>Math.abs(z-v[k])>4))return `«${p.slice(0,120)}» y luego «${q.slice(0,120)}»`}return ''};
// El remendador corta cada dibujo en piezas. Al volver a juntarlas tiene que salir lo mismo.
const entero=s=>{const v=trocea(s);return v.map(p=>p.todo).join('')===s&&v.every(p=>!p.dentro||entero(p.dentro))};
const azar=(s=>()=>(s=Math.imul(s^s>>>15,2246822519)^Math.imul(s^s>>>13,3266489917),((s^=s>>>16)>>>0)/4294967296))(20261222);
for(const [n,e] of Object.entries(catalogo)){
 const mira=(S,donde)=>{
  cuadros++;let t,d;try{d=e.dibuja(S);t=d.join('')+e.lee(S)}catch(x){fallas.push(`${n}, ${donde}: ${x.message}`);return}
  for(const p of d)if(p.startsWith('<svg')&&!entero(p))fallas.push(`${n}, ${donde}: el dibujo no se puede cortar en piezas`);
  const m=malo.exec(t);if(m)fallas.push(`${n}, ${donde}: aparece ${m[0]} cerca de «${t.slice(Math.max(0,m.index-60),m.index+30)}»`);
 };
 mira(e.base,'cartel');mira(e.reposo,'reposo');
 // En reposo se ve el primer cuadro, así que al pulsar ▶ nada retrocede.
 for(const k in e.reposo)if(lejos(e.reposo[k],e.en(0,0)[k])>1e-9)fallas.push(`${n}: en reposo ${k} no está como en el primer cuadro`);
 // El tamaño que declara la figura es el de su dibujo. De ahí salen el hueco en la página y el lugar de los botones.
 for(const [i,p] of e.dibuja(e.reposo).entries())if(p.startsWith('<svg')){const [w,h,y=0]=Array.isArray(e.tam[0])?e.tam[i]:e.tam;if(!p.includes(`viewBox="0 ${y} ${w} ${h}"`))fallas.push(`${n}: el panel ${i+1} no mide lo que dice tam`)}
 for(const [i,p] of e.dibuja(e.reposo).entries())if(p.startsWith('<svg')&&(p.match(/<(?:rect|path|circle|text)\b/g)||[]).length<2)fallas.push(`${n}: en reposo el panel ${i+1} se ve vacío`);
 const quieto=e.dibuja(e.en(0,0)).join('');
 if(e.dibuja(e.en(0,Math.min(1,350/e.pasos[0].ms))).join('')===quieto)fallas.push(`${n}: el primer paso tarda en moverse`);
 for(const [i,p] of e.pasos.entries()){
  // El último cuadro de un paso llega sin brincar a donde termina.
  const cerca=e.en(i,1-16/p.ms),fin=e.estados[i];
  for(const k in p.a){let d=0,a=e.en(i,0)[k];for(let u=1;u<=20;u++){const b=e.en(i,u/20)[k];d=Math.max(d,lejos(a,b),lejos(e.en(i,0)[k],b));a=b}if(d>1e-6&&lejos(cerca[k],fin[k])>d*.16)fallas.push(`${n}, paso ${i+1}: ${k} brinca al terminar`)}
  // El reloj de la figura no retrocede. Por debajo de cero todavía no corre ningún valor.
  const r=e.accion?.clave;if(r)for(let u=1,a=e.en(i,0)[r];u<=60;u++){const b=e.en(i,u/60)[r];if(b<a-1e-9&&a>1e-9){fallas.push(`${n}, paso ${i+1}: el reloj ${r} retrocede de ${a.toFixed(2)} a ${b.toFixed(2)}`);break}a=b}
  // Los controles caben en su barra.
  for(const c of e.controles)if(c.clase==='barra'&&(fin[c.clave]<c.min-1e-9||fin[c.clave]>c.max+1e-9))fallas.push(`${n}, paso ${i+1}: ${c.clave}=${fin[c.clave]} no cabe en su control`);
 }
 for(const i of e.pasos.keys())for(let k=0;k<=12;k++)mira(e.en(i,k/12),`paso ${i+1} al ${Math.round(k/.12)} %`);
 // Estados que se alcanzan con los controles y con lo que se pulsa en el dibujo.
 const libre={...e.base,...e.abierto},uno=(k,m)=>Array.from({length:m},(_,i)=>i===k?1:0);
 const cambia=S=>{
  const pulsables=e.zonas?e.zonas(S).map(z=>z.parche):[],c=e.controles[Math.floor(azar()*e.controles.length)];
  if(pulsables.length&&(!c||azar()<.5))return {...S,...pulsables[Math.floor(azar()*pulsables.length)]};
  if(!c)return S;
  return {...S,[c.clave]:c.clase==='barra'?valorEn(c,Math.floor(azar()*(c.cuenta+1))):uno(Math.floor(azar()*c.opciones.length),c.opciones.length)};
 };
 let S=libre;for(let k=0;k<40;k++){S=cambia(S);mira(S,'con los controles')}
 // Una figura fluida pasa de una opción a otra poco a poco: a la mitad del cambio, el dibujo casi no se mueve.
 if(e.fluida)for(const c of e.controles)if(c.clase==='elige')for(let k=0;k<c.opciones.length;k++)for(let m=0;m<c.opciones.length;m++){
  if(k===m)continue;const w=v=>uno(k,c.opciones.length).map((x,i)=>x*(1-v)+(i===m?v:0)),A=e.dibuja({...libre,[c.clave]:w(.499)}),B=e.dibuja({...libre,[c.clave]:w(.501)});
  for(const [i,p] of A.entries())if(p.startsWith('<svg')){const d=casi(p,B[i]);if(d)fallas.push(`${n}: al cambiar ${c.clave} de ${k+1} a ${m+1} hay un brinco. ${d}`)}
 }
 if(!e.meta){fallas.push(n+': no tiene reto');continue}
 retos++;
 if(e.meta(libre))fallas.push(n+': el reto ya está resuelto al empezar');
 // Primero todas las combinaciones de controles, si son pocas. Después, al azar.
 let sale=false;const cs=e.controles,total=cs.reduce((a,c)=>a*(c.clase==='barra'?c.cuenta+1:c.opciones.length),1);
 if(total<=60000&&!e.zonas&&!e.sueltos.length)for(let i=0;i<total&&!sale;i++){let r=i;const T={...libre};for(const c of cs){const m=c.clase==='barra'?c.cuenta+1:c.opciones.length;T[c.clave]=c.clase==='barra'?valorEn(c,r%m):uno(r%m,m);r=Math.floor(r/m)}sale=e.meta(T)}
 for(let v=0;v<400&&!sale;v++){S=libre;for(let k=0;k<400&&!sale;k++){S=cambia(S);sale=e.meta(S)}}
 if(!sale)fallas.push(n+': no encontré cómo resolver el reto'+(e.sueltos.length?' (tiene puntos que se arrastran: '+e.sueltos.join(', ')+')':''));
}
if(fallas.length){console.error(fallas.join('\n'));process.exit(1)}
console.log(`${Object.keys(catalogo).length} figuras, ${cuadros} cuadros y ${retos} retos con solución.`);
