// Capítulo 13. Billetes con memorias de un solo uso: qué guardan y cuánto conviene revisarlos.
import {C,lamina,texto,fuerte,op,fase,turno,cual,mezcla,entre,rect,linea,si,no,barra,elige,veces,trazo,mover} from '../dibujo.js';
import {escena} from '../guion.js';
import {posturas,dos,mejores,cuelga} from './subastas.js';
import {aro} from './seleccion.js';

// ---------- 13.1 Un secreto o el otro ----------
// Cada memoria: [cerrada, se pidió el primero, se pidió el segundo]. La copia solo conoce el segundo.
const SECRETOS=[[11,12],[21,22],[31,32],[41,42]],MX=i=>66+i*142,MY=112,MW=122,MH=126;
export const revision=(copia,ms)=>{const pedidas=ms.map(cual).filter(x=>x>0);return {abiertas:pedidas.length,pasa:!copia||pedidas.every(x=>x===2)}};
const CERRADA=[1,0,0],PRIMERO=[0,1,0],SEGUNDO=[0,0,1];
// Una memoria que se abre entre los momentos a y b de un paso.
const abre=(a,b)=>u=>{const f=fase(u,a,b);return [1-f,0,f]};
export const memorias=escena({
 tam:[680,324,36],
 controles:[elige('tipo','El billete es',['el bueno','una copia'],'Q')],sueltos:['m1','m2','m3','m4'],
 inicio:{tipo:[1,0],m1:CERRADA,m2:CERRADA,m3:CERRADA,m4:CERRADA,mira:0,todas:0,veredicto:0},libre:{mira:1,todas:1,veredicto:1},cartel:4,
 pasos:[
  {ms:2400,a:{mira:u=>u}},
  {ms:1700,a:{m1:SEGUNDO}},
  // Cada revisión empieza con un billete sin abrir. Lo perdido no vuelve.
  {ms:2300,a:{m1:()=>CERRADA,todas:1}},
  {ms:1900,a:{tipo:[0,1]}},
  {ms:3000,a:{m1:SEGUNDO,m2:PRIMERO,veredicto:1},ventana:{m1:[0,.3],m2:[.36,.66],veredicto:[.76,1]}},
  {ms:3800,a:{m1:abre(0,.2),m2:abre(.26,.46),m3:abre(.52,.72),veredicto:u=>fase(u,.82,1)}}
 ],
 zonas:S=>[S.m1,S.m2,S.m3,S.m4].flatMap((m,i)=>[0,1].map(j=>({panel:0,x:MX(i)+6,y:MY+30+j*46,w:MW-12,h:40,nombre:`Pedir el ${j?'segundo':'primer'} secreto de la memoria ${i+1}`,puesta:m[j+1]>.5,parche:{['m'+(i+1)]:m[j+1]>.5?CERRADA:j?SEGUNDO:PRIMERO}}))),
 dibuja({tipo,m1,m2,m3,m4,mira,todas,veredicto}){
  const f=tipo[1],ms=[m1,m2,m3,m4],copia=cual(tipo)===1,{abiertas,pasa}=revision(copia,ms),claro=w=>entre(w*3-2);
  let s=op(entre(todas*2-1),rect(40,58,600,212,C.Ps,C.P,2.2,16)+op(claro(1-f),fuerte(62,88,'billete',C.Pt,17,'start'))+op(claro(f),fuerte(62,88,'copia de un billete',C.Pt,17,'start'))+texto(618,88,'cien pesos',C.Pt,15,'end'));
  for(const [i,m] of ms.entries()){
   const x=MX(i),caja=(b,g)=>rect(x,MY,MW,MH,'none',b,g,10);
   let c=rect(x,MY,MW,MH,C.caja,'none',0,10)+op(m[0],caja(C.borde,2))+op(1-m[0],caja(C.suave,2))+op(f*m[1],caja(C.Q,3))+texto(x+MW/2,MY+21,`memoria ${i+1}`,C.grafito,13);
   for(const j of [0,1]){
    // De una copia solo se conoce el segundo secreto. Al primero no sabe contestar.
    const y=MY+30+j*46,o=m[j+1],otro=m[2-j],mal=j?0:f,hueco=(r,b,g)=>rect(x+6,y,MW-12,40,r,b,g,7);
    c+=hueco(C.niebla,C.linea,1.3)+op(i?0:turno(mira,j,2),hueco(C.Ps,C.P,2.2))+op(o*(1-mal),hueco(C.Ss,C.S,2.2)+op(o*2-1,fuerte(x+MW/2,y+27,SECRETOS[i][j],C.St,20)))+op(o*mal,hueco(C.Qs,C.Q,2.2)+op(o*2-1,fuerte(x+MW/2,y+26,'no contesta',C.Qt,14)));
    c+=op((1-Math.max(o,otro)*2)*mezcla(1,.35,mal),candado(x+MW/2,y+20,C.suave));
    c+=op(otro*1.6-.6,linea([[x+20,y+20],[x+MW-20,y+20]],C.linea,2)+texto(x+MW/2,y+25,'perdido',C.suave,13,'middle',`stroke="${C.niebla}" stroke-width="6" paint-order="stroke"`));
   }
   // La primera memoria empieza sola y en grande.
   s+=i?op(entre(todas*2-1),c):mover(mezcla(150,x,todas),mezcla(70,MY,todas),mover(-x,-MY,c),mezcla(1.6,1,todas));
  }
  s+=op(1-entre(todas*3),texto(392,138,'Guarda dos secretos.',C.tinta,18,'start')+texto(392,168,'Se puede pedir uno.',C.tinta,18,'start')+texto(392,198,'El otro se pierde.',C.tinta,18,'start'));
  s+=op(todas*claro(f)*claro(1-veredicto),texto(340,304,'quien copió ya leyó el segundo secreto de cada memoria',C.grafito,16));
  if(abiertas)s+=op(claro(veredicto),(pasa&&copia?no(236,304,13):si(236,304,13))+fuerte(258,310,pasa?(copia?'La copia se coló':'El billete pasó la revisión'):'La copia quedó descubierta',pasa&&copia?C.Qt:C.St,18,'start'));
  s+=op(todas*2-1,texto(340,342,abiertas?`${abiertas===1?'Una memoria abierta':abiertas+' memorias abiertas'}. Una copia se cuela ${abiertas===1?'1 de cada 2':'1 de cada '+2**abiertas} veces.`:'Todavía no se abre ninguna memoria.',C.grafito,15));
  return [lamina('',s,{w:680,h:324,y:36,desc:'Un billete con cuatro memorias, cada una con dos secretos'})];
 },
 lee({tipo,m1,m2,m3,m4}){const c=cual(tipo)===1,{abiertas,pasa}=revision(c,[m1,m2,m3,m4]);return !abiertas?'Pulsa un secreto para pedirlo. El otro de esa memoria se pierde.':`Pediste ${abiertas===1?'un secreto':abiertas+' secretos'}. ${pasa?(c?'La copia los conocía <b>todos</b> y se coló.':'El billete bueno siempre contesta.'):'La copia no pudo contestar. <b>La atrapaste.</b>'}`},
 meta:({tipo,m1,m2,m3,m4})=>{const r=revision(cual(tipo)===1,[m1,m2,m3,m4]);return cual(tipo)===1&&r.abiertas===4&&r.pasa}
});
const candado=(x,y,c)=>rect(x-8,y-2,16,12,c,'none',0,3)+trazo(`M${x-5} ${y-2}v-4a5 5 0 0 1 10 0v4`,c,2.2);

// ---------- 13.2 Cuánto conviene revisar ----------
const SIETE=veces(7,i=>i),VALOR=100,MULTA=50,DESGASTE=2.5,VENTA=20;
export const pasaCopia=k=>.5**k,ganaCopia=k=>VALOR*pasaCopia(k)-MULTA*(1-pasaCopia(k)),ganaCobra=(k,q)=>(1-q)*VENTA-q*VALOR*pasaCopia(k)-DESGASTE*k;
const cobra=q=>SIETE.map(i=>ganaCobra(i,q/100));
export const inspeccion=escena({
 forma:'dos',tam:[[430,360],[430,360]],
 controles:[barra('k','Memorias que abre quien cobra',0,6,1,'P'),barra('q','Copias de cada 100 billetes',0,40,5,'Q')],
 inicio:{k:0,q:0,der:0,izq:0,mixto:0,aviso:0},libre:{der:1.1,izq:1.1,mixto:0,aviso:0},cartel:3,
 salto:({k,q})=>[Math.round(k)>1,mejores(cobra(q))],
 pasos:[
  {ms:2000,a:{der:1.1}},
  {ms:2000,a:{izq:1.1}},
  {ms:1900,a:{k:2}},
  {ms:1900,a:{q:10}},
  {ms:1900,a:{mixto:1}},
  {ms:2300,a:{mixto:0,aviso:1,q:0},ventana:{mixto:[0,.35],aviso:[.5,1]}}
 ],
 dibuja({k,q,der,izq,mixto,aviso}){
  const A=SIETE.map(ganaCopia),Bq=cobra(q),conviene=ganaCopia(Math.round(k))>1e-9,claro=w=>entre(w*3-2);
  const cx=i=>54+356/7*(i+.5),e=218/170,y0=58+112*e,hs=A.map((v,i)=>v*e*fase(izq,i*.04,i*.04+.5)),falta=1-fase(izq,.8,1.05),foco=fase(izq,.75,1.05);
  // El número de la barra señalada se escribe en negritas y con centavos. Donde los demás no caben, van en pesos cerrados.
  const numero=(x,y,i,v,color,corto=v)=>{const n=entre(1-Math.abs(k-i));return op(1-n,texto(x,y,dos(corto),color,13))+op(n,texto(x,y,dos(v),color,13,'middle','font-weight="700"'))};
  // Aquí no importa la barra más alta, sino si queda por encima de cero.
  let s=texto(230,32,'lo que gana quien intenta pasar una copia',C.grafito,15);
  for(const [i,v] of A.entries()){
   const h=hs[i],b=(h,f)=>rect(cx(i)-13,h>0?y0-h:y0,26,Math.abs(h),f,'none',0,4),t=v>0?C.Q:C.N;
   s+=op(falta,b(v*e,v>0?C.Qs:C.Ns))+op(v>0?1:.45,b(h,t))+op(foco,numero(cx(i),v>0?y0-h-9:y0-h+18,i,+v.toFixed(2),v>0?C.Qt:C.grafito,v<-20?Math.round(v):v))+texto(cx(i),300,i,C.suave,13);
  }
  s+=aro(k,hs,cx,26,y0,foco*(1-mixto))+linea([[54,y0],[410,y0]],C.suave,1.4)+texto(230,330,'memorias que abre quien cobra',C.grafito,15);
  s+=op(foco*claro(1-mixto),fuerte(230,354,conviene?'Conviene copiar':'No conviene copiar',conviene?C.Qt:C.St,16));
  const vez=(i,y,t)=>rect(cx(i)-34,y,68,24,C.Ps,C.P,1.4,12)+fuerte(cx(i),y+17,t,C.Pt,13);
  s+=op(mixto,vez(1,y0-hs[1]-52,'1 de 3')+vez(2,y0-34,'2 de 3'))+op(claro(mixto),fuerte(230,354,'En promedio, copiar deja $0',C.tinta,16));
  const h=posturas(Bq,SIETE,{tope:22,bajo:cuelga(Bq,22),mia:k,foco:fase(der,.75,1.05),crece:der,B:276,A:58}),hay=entre(q/1.6);
  // El número va arriba de la barra. Si la barra cuelga, pasa abajo.
  const D=texto(230,32,'lo que gana quien cobra',C.grafito,15)+h.s+op(fase(der,.75,1.05),Bq.map((v,i)=>numero(h.cx(i),h.y(v)+mezcla(-9,17,entre(-v*4)),i,v,C.Qt)).join(''))+texto(230,330,'memorias que abre',C.grafito,15)+op(claro(1-aviso),op(1-hay*2,texto(230,354,'si nadie paga con copias',C.tinta,16))+op(hay*2-1,texto(230,354,`si ${Math.round(q)} de cada 100 billetes son copias`,C.tinta,16)))+op(claro(aviso),fuerte(230,354,'«Aquí siempre abrimos 2»',C.Pt,17));
  return [lamina('',op(.35+.65*entre(izq*4),s),{w:430,h:360,desc:'Ganancia de quien paga con una copia según las memorias que se abren'}),lamina('',op(.35+.65*entre(der*4),D),{w:430,h:360,desc:'Ganancia de quien cobra según las memorias que abre'})];
 },
 lee({k,q}){const K=Math.round(k),Q=Math.round(q/5)*5,B=SIETE.map(i=>ganaCobra(i,Q/100)),m=Math.max(...B),ms=SIETE.filter(i=>Math.abs(B[i]-m)<1e-9);return `Abrir ${K} deja <b>${dos(B[K])}</b> a quien cobra y ${dos(ganaCopia(K))} a quien copia. ${ms.includes(K)?ms.length>1?`Le da lo mismo abrir ${ms.join(' o ')}.`:'A quien cobra no le convendría abrir otra cantidad.':`A quien cobra le convendría abrir ${ms.join(' o ')}.`}`},
 meta:({k,q})=>Math.round(q/5)===6&&Math.round(k)===3
});
