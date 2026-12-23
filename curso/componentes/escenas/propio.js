// Capítulo 14. Un caso completo, la tanda, y el recorrido de cualquier análisis.
import {C,lamina,caja,texto,fuerte,rotulo,letra,op,fase,cual,mezcla,entre,suave,rect,punto,linea,si,no,ficha,valor,barra,elige,cifra,pesos,veces,junta,cable} from '../dibujo.js';
import {escena} from '../guion.js';

// ---------- 14.1 Una tanda de tres ----------
const QUIEN=['Ana','Beto','Caro'],CONFIANZA=[250,120,0],DEBE=[200,100,0];
export const ORDENES=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];
export function tandaDe(o){
 const va=[0,1].map(t=>CONFIANZA[o[t]]<DEBE[t]);                       // ¿se va quien cobró en el turno t?
 return {va,recibe:[300,va[0]?200:300,300-100*va[0]-100*va[1]]};
}
export const tanda=escena({
 tam:[680,392],
 controles:[elige('orden','Orden en que cobran',ORDENES.map(o=>o.map(i=>QUIEN[i]).join(', ')),'P')],
 inicio:{orden:[1,0,0,0,0,0],sem:0,debe:0,duele:0,fin:0},libre:{sem:3,debe:1,duele:1,fin:1},cartel:3,
 accion:{nombre:'Correr las tres semanas',clave:'sem',de:0,hasta:3,ms:3600,sola:true},
 pasos:[
  {ms:1700,a:{sem:1}},
  {ms:2600,a:{sem:3}},
  {ms:1700,a:{sem:1,debe:1},ventana:{sem:[0,.2],debe:[.3,1]}},
  {ms:1900,a:{duele:1,fin:1},ventana:{duele:[0,.6],fin:[.6,1]}},
  {ms:3400,a:{orden:[0,0,0,0,0,1],sem:u=>u<.3?1-u/.3:3*(u-.3)/.7},ventana:{orden:[0,.3]}},
  {ms:3400,a:{orden:[1,0,0,0,0,0],sem:u=>u<.3?3*(1-u/.3):3*(u-.3)/.7},ventana:{orden:[0,.3]}}
 ],
 dibuja({orden,sem,debe,duele,fin}){
  const X=[124,340,556],o=ORDENES[cual(orden)],{va,recibe}=tandaDe(o),y0=104,k=.6;
  const quieto=Math.max(...orden)>.99,x=i=>ORDENES.reduce((s,p,j)=>s+orden[j]*X[p.indexOf(i)],0),yp=i=>y0-(quieto?0:Math.sin(Math.PI*Math.max(...orden))*0);
  let s='';for(const [t,cx] of X.entries())s+=texto(cx,34,['cobra la semana 1','cobra la semana 2','cobra la semana 3'][t],sem>t&&sem<=t+1?C.tinta:C.grafito,15,'middle',sem>t&&sem<=t+1?'font-weight="650"':'')+linea([[cx-96,46],[cx+96,46]],sem>t&&sem<=t+1?C.P:C.linea,sem>t&&sem<=t+1?4:2);
  // Cada semana llegan tres pagos, menos los de quien ya se fue.
  for(let t=0;t<3;t++){
   const u=entre(sem-t);if(u<=0||u>=1)continue;
   for(let j=0;j<3;j++){
    if(j<t&&va[j])continue;
    const a=X[j]+(j===t?34:0),b=X[t],v=suave(entre((u-.06*j)/.8));
    s+=ficha(mezcla(a,b,v),y0-Math.sin(Math.PI*v)*(j===t?10:34)+(j===t?0:0),'$100','R',{t:14,e:.4+.6*Math.min(1,4*(1-v)+.4)});
   }
  }
  for(const i of [0,1,2]){
   const t=o.indexOf(i),fuera=quieto&&t<2&&va[t]&&sem>t+1?Math.min(1,(sem-t-1)*3):0;
   s+=op(1-.62*fuera,punto(x(i),yp(i),31,C.Ps,C.P,2.6)+fuerte(x(i),yp(i)+6,QUIEN[i],C.tinta,17))+op(fuera,fuerte(x(i)+58,yp(i)+6,'se fue',C.Qt,15));
  }
  if(quieto)for(const [t,cx] of X.entries())s+=op(entre((sem-t-.75)*4),fuerte(cx,164,`recibió $${recibe[t]}`,recibe[t]<300?C.Qt:C.Rt,16));
  // Al cobrar, lo que todavía se debe contra lo que costaría irse.
  const bar=(cx,y,v,T,n)=>texto(cx-92,y-8,n,C.grafito,14,'start')+rect(cx-92,y,Math.max(v*k,2),22,C[T],'none',0,4)+fuerte(cx-92+Math.max(v*k,2)+8,y+17,'$'+cifra(v,0),C[T+'t'],15,'start');
  if(quieto)for(const [t,cx] of X.entries()){
   s+=op(debe,bar(cx,218,DEBE[t]*debe,'Q','al cobrar, todavía debe'))+op(duele,bar(cx,276,CONFIANZA[o[t]]*duele,'S','si se va, pierde'));
   const mal=t<2&&va[t];s+=op(fin,(mal?no(cx-80,336,12):si(cx-80,336,12))+fuerte(cx-60,342,t===2?'ya no debe nada':mal?'le conviene irse':'le conviene quedarse',mal?C.Qt:C.St,15,'start'));
  }
  if(quieto)s+=op(fin,texto(340,380,va[0]||va[1]?'Con este orden, alguien cobra incompleto.':'Con este orden, las tres reciben sus $300 completos.',va[0]||va[1]?C.Qt:C.St,16));
  return [lamina('',s,{w:680,h:392,desc:'Tres personas que ponen cien pesos por semana y cobran por turnos'})];
 },
 lee({orden}){const o=ORDENES[cual(orden)],{va,recibe}=tandaDe(o),n=o.map(i=>QUIEN[i]);return !va[0]&&!va[1]?'Las tres cumplen y cada quien recibe <b>$300</b>.':`${va[0]&&va[1]?`${n[0]} y ${n[1]} se van`:`${va[0]?n[0]:n[1]} se va`} después de cobrar. ${n[2]} recibe <b>$${recibe[2]}</b>${recibe[1]<300?` y ${n[1]}, $${recibe[1]}`:''}.`},
 meta:({orden})=>cual(orden)===1
});

// ---------- 14.2 El recorrido de un análisis ----------
const PARTES=['Pregunta','Modelo','Estrategias','Informe','Límites'],COL=['X','Y','P','S','N'];
const FICHAS=[
 [['¿En qué orden','deben cobrar?'],['tres personas','dos decisiones','todo en pesos'],['todas cumplen'],['solo aguanta','un orden de seis'],['nadie platica','con nadie']],
 [['¿Cuánto debe','pagar quien gana?'],['dos sobres','valores ocultos','todo en pesos'],['decir la verdad'],['con la segunda','postura, sí'],['nadie se pone','de acuerdo']],
 [['¿Cuántas','memorias abrir?'],['quien paga','y quien cobra','todo en pesos'],['a veces una,','a veces dos'],['quedan 10 copias','de cada 100'],['los precios','son inventados']]];
export const metodo=escena({
 tam:[760,300],
 controles:[elige('caso','El recorrido de',['la tanda','la subasta','el billete'],'N')],
 inicio:{caso:[1,0,0],t:0},libre:{t:6},cartel:5,
 accion:{nombre:'Recorrerlo otra vez',clave:'t',de:0,hasta:6,ms:5200,sola:true},
 pasos:[1,2,3,4,5,6].map(t=>({ms:t===5?1900:1300,a:{t}})),
 dibuja({caso,t}){
  const w=128,h=116,y=74,x=i=>14+i*151,q=cual(caso),nitido=entre((Math.max(...caso)-.6)*2.5);let s='';
  // Las cajas se encienden en orden. El cable verde regresa del informe al modelo.
  const enc=[entre(t),entre(t-1),entre(t-2),entre(t-3),entre(t-5)],vuelta=entre(t-4);
  for(const [i,T] of ['X','Y','P','S'].entries())s+=cable(T,[[x(i)+w+2,y+h/2],[x(i+1)-3,y+h/2]],{u:entre(enc[i+1]*2),g:3.4,r:0});
  s+=cable('S',[[x(3)+w/2,y+h+4],[x(3)+w/2,y+h+54],[x(1)+w/2,y+h+54],[x(1)+w/2,y+h+6]],{u:vuelta,g:3.4,r:18,tenue:.16})+op(entre(vuelta*3-2),rotulo((x(1)+x(3)+w)/2,y+h+59,'corregir y volver a correr',C.St,15));
  for(const i of [0,1,2,3,4]){
   const o=enc[i],T=COL[i];
   s+=op(.3+.7*o,rect(x(i),y,w,h,C.caja,o>.5?C[T]:C.suave,o>.5?2.6:1.6,10)+rect(x(i),y,w,32,o>.5?C[T+'s']:C.niebla,'none',0,10)+rect(x(i),y+20,w,12,o>.5?C[T+'s']:C.niebla)+rect(x(i),y,w,h,'none',o>.5?C[T]:C.suave,o>.5?2.6:1.6,10)+fuerte(x(i)+w/2,y+22,PARTES[i],o>.5?C[T+'t']:C.grafito,15.5));
   const l=FICHAS[q][i];s+=op(o*nitido,l.map((r,j)=>texto(x(i)+w/2,y+58+(3-l.length)*9+j*20,r,C.tinta,14.5)).join(''));
  }
  s+=texto(380,42,['cómo se analizó la tanda','cómo se analizó la subasta','cómo se analizó el billete'][q],C.grafito,16);
  return [lamina('',s,{w:760,h:300,desc:'Cinco cajas en fila: pregunta, modelo, estrategias, informe y límites, con un regreso del informe al modelo'})];
 },
 lee({caso}){return ['La pregunta tenía seis respuestas posibles y el motor dejó una.','La pregunta era de sí o no, y la respuesta cambió con una línea de las reglas.','La respuesta no fue un número fijo, y eso llevó a otra pregunta: qué pasa si la regla se anuncia.'][cual(caso)]},
 meta:({caso})=>cual(caso)===2
});
