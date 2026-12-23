// Capítulo 13. Billetes con memorias de un solo uso: qué guardan y cuánto conviene revisarlos.
import {C,lamina,caja,texto,fuerte,rotulo,letra,codigo,op,fase,cual,mezcla,entre,suave,rect,punto,linea,si,no,ficha,valor,barra,elige,cifra,pesos,veces,junta,flecha,cable,trazo,mover} from '../dibujo.js';
import {escena} from '../guion.js';
import {posturas,dos} from './subastas.js';

// ---------- 13.1 Un secreto o el otro ----------
// Cada memoria: [cerrada, se pidió el primero, se pidió el segundo]. La copia solo conoce el segundo.
const SECRETOS=[[11,12],[21,22],[31,32],[41,42]],MX=i=>66+i*142,MY=112,MW=122,MH=126;
export const revision=(copia,ms)=>{const pedidas=ms.map(cual).filter(x=>x>0);return {abiertas:pedidas.length,pasa:!copia||pedidas.every(x=>x===2)}};
const CERRADA=[1,0,0],PRIMERO=[0,1,0],SEGUNDO=[0,0,1];
export const memorias=escena({
 tam:[680,360],
 controles:[elige('tipo','El billete es',['el bueno','una copia'],'Q')],sueltos:['m1','m2','m3','m4'],
 inicio:{tipo:[1,0],m1:CERRADA,m2:CERRADA,m3:CERRADA,m4:CERRADA,todas:0,veredicto:0},libre:{todas:1,veredicto:1},cartel:4,
 pasos:[
  {ms:1200,a:{todas:0}},
  {ms:1700,a:{m1:SEGUNDO}},
  {ms:1700,a:{m1:CERRADA,todas:1}},
  {ms:1900,a:{tipo:[0,1]}},
  {ms:1900,a:{m1:SEGUNDO,m2:PRIMERO,veredicto:1},ventana:{m1:[0,.4],m2:[.3,.7],veredicto:[.75,1]}},
  {ms:2100,a:{m2:SEGUNDO,m3:SEGUNDO,veredicto:u=>u<.2?1-u*5:entre((u-.7)/.3)},ventana:{m2:[.1,.5],m3:[.35,.75]}}
 ],
 zonas:S=>[S.m1,S.m2,S.m3,S.m4].flatMap((m,i)=>[0,1].map(j=>({panel:0,x:MX(i)+6,y:MY+30+j*46,w:MW-12,h:40,nombre:`Pedir el ${j?'segundo':'primer'} secreto de la memoria ${i+1}`,puesta:m[j+1]>.5,parche:{['m'+(i+1)]:m[j+1]>.5?CERRADA:j?SEGUNDO:PRIMERO}}))),
 dibuja({tipo,m1,m2,m3,m4,todas,veredicto}){
  const f=tipo[1],ms=[m1,m2,m3,m4],copia=cual(tipo)===1,{abiertas,pasa}=revision(copia,ms);
  let s=op(entre(todas*2-1),rect(40,58,600,212,C.Ps,C.P,2.2,16)+fuerte(62,88,f>.5?'copia de un billete':'billete',C.Pt,17,'start')+texto(618,88,'cien pesos',C.Pt,15,'end'));
  for(const [i,m] of ms.entries()){
   const x=MX(i),abierta=1-m[0],falla=f>.5&&m[1]>.5;
   let c=rect(x,MY,MW,MH,C.caja,falla?C.Q:abierta>.5?C.suave:C.borde,falla?3:2,10)+texto(x+MW/2,MY+21,`memoria ${i+1}`,C.grafito,13);
   for(const j of [0,1]){
    const y=MY+30+j*46,o=m[j+1],otro=m[2-j],sabe=f>.5&&j===1,perdido=f>.5&&j===0;
    c+=rect(x+6,y,MW-12,40,o>.5?(perdido?C.Qs:C.Ss):C.niebla,o>.5?(perdido?C.Q:C.S):C.linea,o>.5?2.2:1.3,7);
    c+=op((1-Math.max(o,otro))*(perdido?.35:1),candado(x+MW/2,y+20,C.suave));
    c+=op(o,perdido?fuerte(x+MW/2,y+26,'no contesta',C.Qt,14):fuerte(x+MW/2,y+27,SECRETOS[i][j],C.St,20));
    c+=op(otro,linea([[x+20,y+20],[x+MW-20,y+20]],C.raya||C.linea,2)+texto(x+MW/2,y+25,'perdido',C.suave,13,'middle',`stroke="${C.niebla}" stroke-width="6" paint-order="stroke"`));
   }
   // La primera memoria empieza sola y en grande.
   s+=i?op(entre(todas*2-1),c):mover(mezcla(150,x,todas),mezcla(70,MY,todas),mover(-x,-MY,c),mezcla(1.6,1,todas));
  }
  s+=op(1-entre(todas*3),texto(392,138,'Guarda dos secretos.',C.tinta,18,'start')+texto(392,168,'Se puede pedir uno.',C.tinta,18,'start')+texto(392,198,'El otro se pierde.',C.tinta,18,'start'));
  s+=op(todas*f*(1-veredicto),texto(340,304,'quien copió ya leyó el segundo secreto de cada memoria',C.grafito,16));
  if(abiertas)s+=op(veredicto,(pasa&&copia?no(236,304,13):si(236,304,13))+fuerte(258,310,pasa?(copia?'La copia se coló':'El billete pasó la revisión'):'La copia quedó descubierta',pasa&&copia?C.Qt:C.St,18,'start'));
  s+=op(todas,texto(340,342,abiertas?`${abiertas===1?'Una memoria abierta':abiertas+' memorias abiertas'}. Una copia se cuela ${abiertas===1?'1 de cada 2':'1 de cada '+2**abiertas} veces.`:'Todavía no se abre ninguna memoria.',C.grafito,15));
  return [lamina('',s,{w:680,h:360,desc:'Un billete con cuatro memorias, cada una con dos secretos'})];
 },
 lee({tipo,m1,m2,m3,m4}){const c=cual(tipo)===1,{abiertas,pasa}=revision(c,[m1,m2,m3,m4]);return !abiertas?'Pulsa un secreto para pedirlo. El otro de esa memoria se pierde.':`Pediste ${abiertas===1?'un secreto':abiertas+' secretos'}. ${pasa?(c?'La copia los conocía <b>todos</b> y se coló.':'El billete bueno siempre contesta.'):'La copia no pudo contestar. <b>La atrapaste.</b>'}`},
 meta:({tipo,m1,m2,m3,m4})=>{const r=revision(cual(tipo)===1,[m1,m2,m3,m4]);return cual(tipo)===1&&r.abiertas===4&&r.pasa}
});
const candado=(x,y,c)=>rect(x-8,y-2,16,12,c,'none',0,3)+trazo(`M${x-5} ${y-2}v-4a5 5 0 0 1 10 0v4`,c,2.2);

// ---------- 13.2 Cuánto conviene revisar ----------
const SIETE=veces(7,i=>i),VALOR=100,MULTA=50,DESGASTE=2.5,VENTA=20;
export const pasaCopia=k=>.5**k,ganaCopia=k=>VALOR*pasaCopia(k)-MULTA*(1-pasaCopia(k)),ganaCobra=(k,q)=>(1-q)*VENTA-q*VALOR*pasaCopia(k)-DESGASTE*k;
export const inspeccion=escena({
 forma:'dos',tam:[[430,360],[430,360]],
 controles:[barra('k','Memorias que abre quien cobra',0,6,1,'P'),barra('q','Copias de cada 100 billetes',0,40,5,'Q')],
 inicio:{k:0,q:0,der:0,izq:0,mixto:0,aviso:0},libre:{der:1.1,izq:1.1,mixto:0,aviso:0},cartel:3,
 pasos:[
  {ms:1700,a:{der:1.1}},
  {ms:1700,a:{izq:1.1}},
  {ms:1700,a:{k:2}},
  {ms:1900,a:{q:10}},
  {ms:1700,a:{mixto:1}},
  {ms:2100,a:{mixto:0,aviso:1,q:0},ventana:{mixto:[0,.3]}}
 ],
 dibuja({k,q,der,izq,mixto,aviso}){
  const K=Math.round(k),A=SIETE.map(ganaCopia),Bq=SIETE.map(i=>ganaCobra(i,q/100));
  const conviene=A[K]>1e-9,cx=i=>54+356/7*(i+.5),e=218/170,y0=58+112*e;
  // Aquí no importa la barra más alta, sino si queda por encima de cero.
  let s=texto(230,32,'lo que gana quien intenta pasar una copia',C.grafito,15);
  for(const [i,v] of A.entries()){
   const h=Math.abs(v)*e*fase(izq,i*.04,i*.04+.5),y=v>0?y0-h:y0;
   s+=rect(cx(i)-13,y,26,h,v>0?C.Q:C.N,'none',0,4,`opacity="${v>0?1:.45}"`)+(izq>.6&&i===K?rect(cx(i)-17,y-4,34,Math.max(h,3)+8,'none',C.tinta,2,7):'')+texto(cx(i),v>0?y-9:y+h+18,dos(+v.toFixed(1)).replace(/(\.\d)0$/,'$1'),v>0?C.Qt:C.grafito,13,'middle',i===K?'font-weight="700"':'')+texto(cx(i),300,i,C.suave,13);
  }
  s+=linea([[54,y0],[410,y0]],C.suave,1.4)+texto(230,330,'memorias que abre quien cobra',C.grafito,15);
  const g={cx,y:v=>y0-v*e};
  s=op(entre(izq*4),s+op(1-mixto,fuerte(230,354,conviene?'Conviene copiar':'No conviene copiar',conviene?C.Qt:C.St,16)));
  s+=op(mixto,rect(g.cx(1)-34,g.y(A[1])-52,68,24,C.Ps,C.P,1.4,12)+fuerte(g.cx(1),g.y(A[1])-35,'1 de 3',C.Pt,13)+rect(g.cx(2)-34,g.y(0)-34,68,24,C.Ps,C.P,1.4,12)+fuerte(g.cx(2),g.y(0)-17,'2 de 3',C.Pt,13)+fuerte(230,354,'En promedio, copiar deja $0',C.tinta,16));
  const h=posturas(Bq,SIETE,{tope:22,bajo:Math.max(0,-Math.min(...Bq,0))+.01,mia:der>.6?K:-1,crece:der,B:276,A:58});
  const D=op(entre(der*4),texto(230,32,'lo que gana quien cobra',C.grafito,15)+h.s+Bq.map((v,i)=>texto(h.cx(i),v>=0?h.y(v)-9:h.y(v)+17,dos(v),C.Qt,13,'middle',i===K?'font-weight="700"':'')).join('')+texto(230,330,'memorias que abre',C.grafito,15)+op(1-aviso,texto(230,354,q<.5?'si nadie paga con copias':`si ${Math.round(q)} de cada 100 billetes son copias`,C.tinta,16))+op(aviso,fuerte(230,354,'«Aquí siempre abrimos 2»',C.Pt,17)));
  return [lamina('',s,{w:430,h:360,desc:'Ganancia de quien paga con una copia según las memorias que se abren'}),lamina('',D,{w:430,h:360,desc:'Ganancia de quien cobra según las memorias que abre'})];
 },
 lee({k,q}){const K=Math.round(k),Q=Math.round(q/5)*5,B=SIETE.map(i=>ganaCobra(i,Q/100)),m=Math.max(...B),ms=SIETE.filter(i=>Math.abs(B[i]-m)<1e-9);return `Abrir ${K} deja <b>${dos(B[K])}</b> a quien cobra y ${dos(ganaCopia(K))} a quien copia. ${ms.includes(K)?ms.length>1?`Le da lo mismo abrir ${ms.join(' o ')}.`:'A quien cobra no le convendría abrir otra cantidad.':`A quien cobra le convendría abrir ${ms.join(' o ')}.`}`},
 meta:({k,q})=>Math.round(q/5)===6&&Math.round(k)===3
});
