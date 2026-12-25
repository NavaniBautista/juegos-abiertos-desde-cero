// Revisa los muros sin navegador. Dibuja cada paso cuadro por cuadro, también los brincos de un paso a cualquier otro, y
// repite las cuentas que la página da por ciertas.
//   node pagina/pruebas/muros.mjs
import {figuras} from '../componentes/figuras.js';
import {estados,en} from '../componentes/muro.js';
import {trocea} from '../../curso/componentes/cose.js';
import {condena} from '../../curso/componentes/juega.js';
import {cafe} from '../componentes/lente.js';
import {anosDe} from '../componentes/dilema.js';
import {GANA,multa,impuesto,JUEGOS,equilibrios} from '../componentes/elegir.js';
import {informe,reparto,conviene,OPCIONES} from '../componentes/motor.js';
import * as sub from '../componentes/subastas.js';
import * as com from '../componentes/compromisos.js';
import * as pro from '../componentes/protocolos.js';
import * as bil from '../componentes/billetes.js';
import * as tan from '../componentes/tanda.js';
import * as cSub from '../../curso/componentes/escenas/subastas.js';
import * as cCom from '../../curso/componentes/escenas/compromisos.js';
import * as cPro from '../../curso/componentes/escenas/protocolos.js';
import * as cBil from '../../curso/componentes/escenas/billetes.js';
import * as cPropio from '../../curso/componentes/escenas/propio.js';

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
// Elegir: la barra más alta, las que alcanzan una línea, la multa, el impuesto y los tres juegos.
const mejores=v=>v.flatMap((q,p)=>q===Math.max(...v)?[p]:[]).join();
pide(GANA.every((q,p)=>q===p*(25-2*p)),'k(p) debe ser p(25−2p)');
pide(GANA.filter(q=>q>=60).length===6&&!GANA.some(q=>q>78),'con $60 se aceptan seis márgenes y por encima de $78, ninguno');
pide(mejores(GANA.map(multa))==='5'&&mejores(GANA.map(impuesto))==='6','con la multa conviene 5 y con el impuesto sigue conviniendo 6');
pide(JUEGOS.map(j=>equilibrios(j).length).join()==='1,2,0'&&equilibrios(JUEGOS[0]).join()==='1,1','los tres juegos deben tener 1, 2 y 0 equilibrios');
// El motor: un solo equilibrio entre 121 perfiles, lo que dice el informe de la propuesta inicial y los cien teléfonos.
const pares=[];for(let p=0;p<OPCIONES;p++)for(let q=0;q<OPCIONES;q++)if(informe(p,q).every(f=>f.mejor===f.yo))pares.push([p,q].join());
pide(pares.join(' ')==='4,4','el único equilibrio de la cadena debe ser (4, 4)');
pide(informe(3,3).every(f=>f.gana===39&&f.mejor===5&&f.seria===45),'con $3 y $3 cada quien gana 39 y con 5 ganaría 45');
pide(11**10===25937424601,'11 a la 10');
{const r=reparto(.8),n=x=>Math.round(x);pide([r.bb,r.bm,r.mb,r.mm].map(n).join()==='56,6,14,24','con 80 % los teléfonos se reparten 56, 6, 14 y 24')}
pide([.8,.7,.6].map(a=>conviene(reparto(a).mb,reparto(a).mm)).join()==='conviene pasar,da lo mismo,conviene comprar','la decisión con dictamen malo cambia en 70 %');
// Los casos dan los mismos números que el curso, donde ya se comparan con el motor.
const igual=(a,b,m)=>pide(JSON.stringify(a)===JSON.stringify(b),m+': aquí '+JSON.stringify(a).slice(0,90)+' y en el curso '+JSON.stringify(b).slice(0,90)),dieces=Array.from({length:11},(_,i)=>i*10),de=(v,f)=>v.map(f);
igual(de(dieces,b=>sub.ganaAna(0,60,b)),de(dieces,b=>cSub.ganaAna(0,60,b,0)),'segundo precio');igual(de(dieces,b=>sub.ganaAna(1,60,b)),de(dieces,b=>cSub.ganaAna(1,60,b,1)),'primer precio');
igual(de([0,20,40,60,80,100],sub.ingreso),de([0,20,40,60,80,100],cSub.ingreso),'precio de salida');pide(sub.ingreso(60).toFixed(2)==='47.78'&&sub.ingreso(0).toFixed(2)==='30.56','el precio de salida debe subir el promedio de 30.56 a 47.78');
for(const z of [0,1])igual(de(dieces.slice(0,7),b=>sub.ganaSorteo(z,60,b)),de(dieces.slice(0,7),b=>cSub.ganaSorteo(z,60,b)),'el lugar sorteado');
pide(sub.cimas(de(dieces,b=>sub.ganaAna(0,60,b)))[6]&&sub.cimas(de(dieces,b=>sub.ganaAna(1,60,b))).indexOf(true)===3&&!sub.cimas(de(dieces.slice(0,7),b=>sub.ganaSorteo(0,60,b)))[6]&&sub.cimas(de(dieces.slice(0,7),b=>sub.ganaSorteo(1,60,b)))[6],'dónde conviene decir la verdad');
igual(de([0,.5,1,1.5,3],com.conCuota),de([0,.5,1,1.5,3],cCom.conCuota),'la cuota');igual([com.RECIBE,com.VENTAJA],[cCom.RECIBE,cCom.VENTAJA],'la fila');
{const t=Array.from({length:21},(_,i)=>i),quieta=x=>t.every(q=>com.netoFila(q,x)<=com.netoFila(x,x)+1e-9);igual(t.filter(quieta),[13,14],'las tarifas iguales en que nadie cambia')}
igual(de([0,40,56,100],pro.porFirma),de([0,40,56,100],cPro.porFirma),'lo que cuesta una firma');pide(Math.abs(pro.haceFalta(90)-56)<1e-9,'con un botín de 90 el depósito debe ser de 56');pide(pro.umbral(2)===.5&&pro.umbral(4)===.75,'el umbral del retiro');
igual(pro.TENENCIAS.flatMap(a=>pro.TENENCIAS.filter(b=>pro.quietos(a,b)).map(b=>[a,b])),pro.TENENCIAS.flatMap(a=>pro.TENENCIAS.filter(b=>!cPro.quieren(a,b).some(Boolean)).map(b=>[a,b])),'los equilibrios del veto');pide(pro.TENENCIAS.flatMap(a=>pro.TENENCIAS.filter(b=>pro.quietos(a,b))).length===5,'el veto debe tener cinco equilibrios');
igual(de([0,1,2,3,4,5],i=>bil.bastan(50*2**i)),[1,2,3,4,5,6],'cada vez que el valor se duplica hace falta una memoria más');for(const i of [0,1,2,3])pide((cBil.ganaCopia(i)<=0)===(i>=bil.bastan(100)),'con '+i+' memorias');
for(let k=0;k<=6;k++){const m=Array.from({length:2**k},(_,i)=>bil.lugar(i)),w=Math.max(...m.map(p=>p[0]))+1,h=Math.max(...m.map(p=>p[1]))+1;pide(w*h===2**k,'el marco '+k+' no queda lleno')}
igual(de(tan.ORDENES,tan.tandaDe),de(cPropio.ORDENES,cPropio.tandaDe),'la tanda');
if(fallas.size){console.error([...fallas].slice(0,30).join('\n'));process.exit(1)}
console.log(`Muros: ${Object.keys(figuras).length} figuras, ${pasos} pasos y ${cuadros} cuadros sin errores. Las cuentas cuadran.`);
