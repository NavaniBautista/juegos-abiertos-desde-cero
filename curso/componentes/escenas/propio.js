// Capítulo 14. Un caso completo, la tanda, y el recorrido de cualquier análisis.
import {C,lamina,texto,fuerte,enLinea,op,fase,turno,cual,mezcla,entre,suave,rect,punto,linea,si,no,ficha,elige,cifra,cable} from '../dibujo.js';
import {escena} from '../guion.js';

// ---------- 14.1 Una tanda de tres ----------
const QUIEN=['Ana','Beto','Caro'],CONFIANZA=[250,120,0],DEBE=[200,100,0];
export const ORDENES=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];
export function tandaDe(o){
 const va=[0,1].map(t=>CONFIANZA[o[t]]<DEBE[t]);                       // ¿se va quien cobró en el turno t?
 return {va,recibe:[300,va[0]?200:300,300-100*va[0]-100*va[1]]};
}
export const tanda=escena({
 tam:[680,392],fluida:true,
 controles:[elige('orden','Orden en que cobran',ORDENES.map(o=>o.map(i=>QUIEN[i]).join(', ')),'P')],
 inicio:{orden:[1,0,0,0,0,0],sem:0,debe:0,duele:0,fin:0},libre:{sem:3,debe:1,duele:1,fin:1},cartel:3,
 accion:{nombre:'Correr las tres semanas',clave:'sem',de:0,hasta:3,ms:4400,sola:'entera'},
 pasos:[
  {ms:2000,a:{sem:u=>u}},
  {ms:3600,a:{sem:u=>1+2*u}},
  {ms:1900,a:{sem:()=>1,debe:1}},
  {ms:2200,a:{duele:1,fin:1},ventana:{duele:[0,.6],fin:[.6,1]}},
  {ms:5400,a:{orden:[0,0,0,0,0,1],sem:u=>3*entre((u-.28)/.72)},ventana:{orden:[0,.2]}},
  {ms:5400,a:{orden:[1,0,0,0,0,0],sem:u=>3*entre((u-.28)/.72)},ventana:{orden:[0,.2]}}
 ],
 dibuja({orden,sem,debe,duele,fin}){
  const X=[124,340,556],o=ORDENES[cual(orden)],{va,recibe}=tandaDe(o),y0=104,k=.6;
  // Al cambiar el orden, cada quien camina a su nuevo lugar: unas pasan por arriba y otras por abajo.
  const [i1,i2]=ORDENES.map((_,i)=>i).sort((p,q)=>orden[q]-orden[p]).slice(0,2).sort(),w=orden[i2]/(orden[i1]+orden[i2]),nitido=fase(Math.max(...orden),.86,1);
  const x=i=>ORDENES.reduce((s,p,j)=>s+orden[j]*X[p.indexOf(i)],0),yp=i=>y0-Math.sign(ORDENES[i2].indexOf(i)-ORDENES[i1].indexOf(i))*Math.sin(Math.PI*w)*27;
  let s='';
  for(const [t,cx] of X.entries()){const v=Math.min(fase(sem-t,0,.1),t<2?1-fase(sem-t-1,0,.1):1),n=`cobra la semana ${t+1}`;s+=op(1-v,texto(cx,34,n,C.grafito,15))+op(v,fuerte(cx,34,n,C.tinta,15))+linea([[cx-96,46],[cx+96,46]],C.linea,2)+op(v,linea([[cx-96,46],[cx+96,46]],C.P,4))}
  // Cada semana llegan tres pagos, menos los de quien ya se fue. Salen de atrás de cada persona.
  for(let t=0;t<3;t++)for(let j=0;j<3;j++){
   if(j<t&&va[j])continue;
   const v=suave(entre((sem-t-.06*j)/.64));
   if(v>0&&v<1)s+=ficha(mezcla(X[j],X[t],v),y0-Math.sin(Math.PI*v)*(j===t?46:30+10*Math.abs(j-t)),'$100','R',{t:14});
  }
  for(const i of [0,1,2]){
   const t=o.indexOf(i),fuera=t<2&&va[t]?nitido*entre((sem-t-1)*4):0;
   s+=op(1-.62*fuera,punto(x(i),yp(i),31,C.Ps,C.P,2.6)+fuerte(x(i),yp(i)+6,QUIEN[i],C.tinta,17))+op(fuera,fuerte(x(i)+58,yp(i)+6,'se fue',C.Qt,15));
  }
  // Al cobrar, lo que todavía se debe contra lo que costaría irse.
  const bar=(cx,y,v,T,n,u)=>op(.28+.72*u,texto(cx-92,y-8,n,C.grafito,14,'start')+op(1-u,rect(cx-92,y,150,22,C.niebla,'none',0,4)))+op(u*5,rect(cx-92,y,Math.max(v*u*k,2),22,C[T],'none',0,4))+op(u*2-.6,fuerte(cx-92+Math.max(v*u*k,2)+8,y+17,'$'+cifra(v*u,0),C[T+'t'],15,'start'));
  // Entre un orden y otro, un poco de cada uno: las barras se estiran o se encogen mientras cada quien camina.
  const peso=f=>ORDENES.reduce((s,p,j)=>s+(orden[j]>1e-4?orden[j]*f(p):0),0),claro=w=>entre(w*3-2);
  for(const [t,cx] of X.entries()){
   const mal=t<2?peso(p=>tandaDe(p).va[t]?1:0):0,dice=(w,icono,n,color)=>op(fin*claro(w),icono(cx-80,336,12)+fuerte(cx-60,342,n,color,15,'start'));
   s+=op(nitido*(sem-t-.74)*4,fuerte(cx,164,`recibió $${recibe[t]}`,recibe[t]<300?C.Qt:C.Rt,16))+bar(cx,218,DEBE[t],'Q','al cobrar, todavía debe',debe)+bar(cx,276,peso(p=>CONFIANZA[p[t]]),'S','si se va, pierde',duele);
   s+=t===2?dice(1,si,'ya no debe nada',C.St):dice(mal,no,'le conviene irse',C.Qt)+dice(1-mal,si,'le conviene quedarse',C.St);
  }
  const falla=peso(p=>tandaDe(p).va.some(Boolean)?1:0);
  s+=op(fin*claro(falla),texto(340,380,'Con este orden, alguien cobra incompleto.',C.Qt,16))+op(fin*claro(1-falla),texto(340,380,'Con este orden, las tres reciben sus $300 completos.',C.St,16));
  return [lamina('',s,{w:680,h:392,desc:'Tres personas que ponen cien pesos por semana y cobran por turnos'})];
 },
 lee({orden}){const o=ORDENES[cual(orden)],{va,recibe}=tandaDe(o),n=o.map(i=>QUIEN[i]);return !va[0]&&!va[1]?'Las tres cumplen y cada quien recibe <b>$300</b>.':`${va[0]&&va[1]?`${n[0]} y ${n[1]} se van`:`${va[0]?n[0]:n[1]} se va`} después de cobrar. ${n[2]} recibe <b>$${recibe[2]}</b>${recibe[1]<300?` y ${n[1]}, $${recibe[1]}`:''}.`},
 meta:({orden})=>cual(orden)===1
});

// ---------- 14.2 El recorrido de un análisis ----------
const PARTES=['Pregunta','Modelo','Estrategias','Informe','Límites'],COL=['X','Y','P','S','N'];
const FICHAS=[
 [['¿En qué orden','deben cobrar?'],['tres personas','dos decisiones','todo en pesos'],['todas cumplen'],['solo aguanta','un orden de seis'],['nadie se enferma','ni es pariente']],
 [['¿Cuánto debe','pagar quien gana?'],['dos sobres','valores ocultos','todo en pesos'],['decir la verdad'],['con la segunda','postura, sí'],['nadie se pone','de acuerdo']],
 [['¿Cuántas','memorias abrir?'],['quien paga','y quien cobra','todo en pesos'],['a veces una,','a veces dos'],['quedan 10 copias','de cada 100'],['los precios','son inventados']]];
export const metodo=escena({
 tam:[760,264,10],fluida:true,
 controles:[elige('caso','El recorrido de',['la tanda','la subasta','el billete'],'N')],
 inicio:{caso:[1,0,0],t:0},libre:{t:6},cartel:5,
 accion:{nombre:'Recorrerlo otra vez',clave:'t',de:0,hasta:6,ms:7000,sola:'entera'},
 pasos:[1,2,3,4,5,6].map(t=>({ms:t===5?3400:1500,a:{t}})),
 dibuja({caso,t}){
  const w=128,h=116,y=74,x=i=>14+i*151,claro=w=>entre(w*3-2);let s='';
  // Las cajas se encienden en orden: primero llega el cable y luego se abre la caja.
  const llega=[t,t-1,t-2,t-3,t-5],vuelta=fase(t-4,0,.5),ronda=entre((t-4.42)/.58);
  for(const [i,T] of ['X','Y','P','S'].entries())s+=cable(T,[[x(i)+w+2,y+h/2],[x(i+1)-3,y+h/2]],{u:fase(llega[i+1],0,.3),g:3.4,r:0});
  // Del informe se regresa al modelo, y se vuelve a pasar por las tres cajas.
  s+=cable('S',[[x(3)+w/2,y+h+4],[x(3)+w/2,y+h+54],[x(1)+w/2,y+h+54],[x(1)+w/2,y+h+6]],{u:vuelta,g:3.4,r:18,tenue:.16})+op(vuelta*4-3,enLinea((x(1)+x(3)+w)/2,y+h+59,'corregir y volver a correr',C.St,15));
  for(const [i,T] of COL.entries()){
   const o=i?fase(llega[i],.06,.85):fase(llega[0],0,.8),X=x(i);
   const caja=(b,f,c,g)=>rect(X,y,w,h,C.caja,'none',0,10)+rect(X,y,w,32,f,'none',0,10)+rect(X,y+20,w,12,f)+rect(X,y,w,h,'none',b,g,10)+fuerte(X+w/2,y+22,PARTES[i],c,15.5);
   s+=op(i>0&&i<4?turno(ronda,i-1,3):0,rect(X-7,y-7,w+14,h+14,C[T],'none',0,15,'opacity=".3"'));
   s+=op(.3,caja(C.suave,C.niebla,C.grafito,1.6))+op(o,caja(C[T],C[T+'s'],C[T+'t'],2.6)+caso.map((v,q)=>{const l=FICHAS[q][i];return op(claro(v),l.map((r,j)=>texto(X+w/2,y+58+(3-l.length)*9+j*20,r,C.tinta,14.5)).join(''))}).join(''));
  }
  s+=caso.map((v,q)=>op(claro(v),texto(380,42,['cómo se analizó la tanda','cómo se analizó la subasta','cómo se analizó el billete'][q],C.grafito,16))).join('');
  return [lamina('',s,{w:760,h:264,y:10,desc:'Cinco cajas en fila: pregunta, modelo, estrategias, informe y límites, con un regreso del informe al modelo'})];
 },
 lee({caso}){return ['La pregunta tenía seis respuestas posibles y el motor dejó una.','La pregunta era de sí o no, y la respuesta cambió con una línea de las reglas.','La respuesta no fue un número fijo, y eso llevó a otra pregunta: qué pasa si la regla se anuncia.'][cual(caso)]},
 meta:({caso})=>cual(caso)===2
});
