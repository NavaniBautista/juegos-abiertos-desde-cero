// Revisa «Juega primero» sin navegador: que sea de veras un dilema del prisionero, que nadie sepa qué hará la otra
// persona, que las respuestas y las sentencias salgan a la vez, y que ningún personaje brinque de un cuadro al siguiente.
//   node pruebas/juego.mjs
import {condena,instante,relata,fondo,frente,GENTE,VACIA,LIMPIA,ABRE,DICTA,FIN} from '../componentes/juega.js';
import {cuerpo,triangulos} from '../componentes/vivos.js';
import {RITMOS} from '../componentes/dibujo.js';
const fallas=[],pide=(v,m)=>{if(!v)fallas.push(m)},cada=f=>{for(const a of [0,1])for(const b of [0,1])f(a,b)},dibujo=E=>fondo(E)+frente(E);
let cuadros=0,estrecho=1;

// La tabla. 0 es callar y 1 es confesar.
cada((a,b)=>pide(condena(0,b)-condena(1,b)===1,'confesar debe ahorrar justo un año, haga lo que haga la otra persona'));
pide(condena(0,0)<condena(1,1),'callar juntas debe ser mejor que confesar juntas');
pide(condena(1,0)===0&&condena(0,1)===3,'quien confiesa solo sale libre y a quien calla solo le tocan tres años');
cada((a,b)=>{const t=relata(a,b);pide(!/tocan 1 año|toca [02-9]|\b1 años/.test(t),'plural equivocado: '+t);pide(t.includes(a?'un año más':'un año menos'),'la comparación está al revés: '+t)});

// Se juega desde el principio y desde el final de cada ronda posible.
const finales=[VACIA];cada((a,b)=>finales.push(instante({eligio:[a,b],de:VACIA,tot:[condena(a,b),condena(b,a)]},FIN)));
for(const [i,de] of finales.entries()){
 const rondas=[];cada((a,b)=>rondas.push({a,b,r:{eligio:[a,b],de,tot:[de.tot[0]+condena(a,b),de.tot[1]+condena(b,a)]}}));
 // Hasta que contestan, el dibujo es el mismo en las cuatro rondas posibles.
 for(let t=0;t<ABRE;t+=.05)pide(new Set(rondas.map(({r})=>dibujo(instante(r,t)))).size===1,`desde el final ${i}, a los ${t.toFixed(2)} s el dibujo ya delata una respuesta`);
 for(const {a,b,r} of rondas){
  const donde=`(${a}, ${b}) desde el final ${i}`,medio=frente(instante(r,(ABRE+DICTA)/2)),fin=instante(r,FIN),s=frente(fin);
  pide((medio.match(/>Confiesa</g)||[]).length===a+b&&(medio.match(/>Calla</g)||[]).length===2-a-b,donde+': los letreros no dicen lo que se contestó');
  pide(instante(r,DICTA-.01).llega.every(u=>!u)&&!medio.includes('sale libre'),donde+': la sentencia se adelantó');
  pide((s.match(/sale libre/g)||[]).length===[condena(a,b),condena(b,a)].filter(n=>!n).length,donde+': no sale libre quien debe');
  pide(fin.tot[0]-de.tot[0]===condena(a,b)&&fin.tot[1]-de.tot[1]===condena(b,a),donde+': la cuenta de los años no cuadra');
  // Ningún gesto brinca, tampoco al empezar.
  let antes=de.poses;
  for(let t=0;t<=FIN;t+=1/120){
   const E=instante(r,t);cuadros++;
   if(/NaN|undefined|Infinity/.test(dibujo(E))){fallas.push(donde+`: dibujo roto a los ${t.toFixed(2)} s`);break}
   for(const [k,P] of E.poses.entries())for(const q in P){const tope=q==='crece'?.004:q==='gira'||q==='baja'||q==='cabeza'?1.6:.9;if(Math.abs(P[q]-antes[k][q])>tope)fallas.push(`${donde}: a los ${t.toFixed(2)} s brinca ${q} de la persona ${k+1}`)}
   antes=E.poses;
  }
  const quieto=instante(r,FIN+1);for(const [k,P] of quieto.poses.entries())for(const q in P)pide(Math.abs(P[q]-fin.poses[k][q])<.05,donde+`: al terminar, ${q} de la persona ${k+1} todavía se mueve`);
 }
}
// La malla de cada dibujo se estira, pero nunca se dobla sobre sí misma, ni con varias rondas seguidas.
for(const [k,g] of GENTE.entries()){
 const c=cuerpo(g),lados=l=>{const r=[];for(let n=0;n<triangulos.length;n+=3){const [p,q,s]=triangulos.slice(n,n+3).map(i=>[l[2*i],l[2*i+1]]);r.push((q[0]-p[0])*(s[1]-p[1])-(q[1]-p[1])*(s[0]-p[0]))}return r};
 const normal=(g.mide[0]*g.k/30)*(g.mide[1]*g.k/26),dt=1/60;let E=VACIA,vida=0;
 for(const [a,b] of [[0,0],[0,1],[1,0],[0,1],[1,1],[0,1],[0,0],[1,0],[1,0],[1,1]]){
  const r={eligio:[a,b],de:E,tot:[0,0]};
  for(let t=0;t<=FIN+.8;t+=dt*RITMOS[0]){
   E=instante(r,Math.min(t,FIN));vida+=dt;const m=Math.min(...lados(c.mueve(E.poses[k],vida,dt)))/normal;estrecho=Math.min(estrecho,m);
   if(m<.3){fallas.push(`${g.dibujo}: en (${a}, ${b}), a los ${t.toFixed(2)} s, la malla casi se dobla (${m.toFixed(2)})`);break}
  }
 }
}
pide(LIMPIA<ABRE&&ABRE<DICTA&&DICTA<FIN,'los momentos de la ronda están en desorden');
if(fallas.length){console.error([...new Set(fallas)].slice(0,30).join('\n'));process.exit(1)}
console.log(`Juega primero: ${finales.length*4} rondas y ${cuadros} cuadros. Nadie se entera antes de tiempo, y lo más que se encoge un dibujo es al ${Math.round(estrecho*100)} %.`);
