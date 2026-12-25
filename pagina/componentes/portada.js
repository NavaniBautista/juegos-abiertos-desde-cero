// La portada: un lente del tamaño de la pantalla que hace las cuentas de una cafetería. La persona mueve el margen.
import {K,op,fase,entre,dice,banda,corre,cuadro,caja,pesos,uno} from './trazos.js';
import {cables,cafe} from './lente.js';

export const MARGENES=13;                               // de $0 a $12
const CY=560,L=350,D=184,C=cables({cy:CY,l:L,d:D}),G=12,A=CY-D/2,B=CY+D/2,I=500-D/2,J=500+D/2;
const sitio={X:[96,A],S:[96,B],Y:[904,A],R:[904,B],P:[I,150],Q:[J,150]};
const papel={X:['costo',96,A-92],S:['pedido',96,B+116],Y:['precio',904,A-92],R:['tazas',904,B+116],P:['margen',I-84,165],Q:['ganancia',J+94,165]};
// Una vuelta dura 6 segundos: bajan el margen y el costo, sale el precio, vuelven las tazas, salen el pedido y la ganancia.
const HORA={P:[.2,1.5],X:[.2,1.5],Y:[1.5,2.8],R:[3,4.3],S:[4.3,5.6],Q:[4.3,5.6]},VUELTA=7;
export const portada={
 lado:'xMaxYMid meet',                                 // pegado a la derecha, para que la hoja del título no lo tape
 alt:'Una caja cuadrada con seis cables de colores que llegan hasta las orillas de la pantalla. Entran el costo y el margen, sale el precio, regresan las tazas vendidas y salen el pedido y la ganancia.',
 inicio:{p:4,x:2,reloj:0},
 pasos:[{vivo:true}],
 dibuja({p,x,reloj}){
  const v=cafe({p:Math.round(p),x}),t=reloj%VUELTA,vale={X:pesos(v.x),S:v.s,Y:pesos(v.y),R:v.r,P:pesos(v.p),Q:pesos(v.q)};
  const luz=Math.max(entre(1-Math.abs(t-1.5)/.35),entre(1-Math.abs(t-4.3)/.35));
  return ['S','X','Y','R','P','Q'].map(T=>banda(T,C[T],{g:G})).join('')
   +['S','X','Y','R','P','Q'].map(T=>{const [a,b]=HORA[T],ps=C[T],corto=T==='X'?[[-240,ps[0][1]],ps[1]]:T==='S'?[ps[0],[-240,ps[1][1]]]:T==='Y'?[ps[0],[1240,ps[1][1]]]:T==='R'?[[1240,ps[0][1]],ps[1]]:T==='P'?[[ps[0][0],-60],ps[1]]:[ps[0],[ps[1][0],-60]];return corre(T,corto,(t-a)/(b-a),{g:G})}).join('')
   +caja(500-L/2,CY-L/2,L,L,{letra:'A',t:230,g:7+5*luz})
   +Object.entries(sitio).map(([T,[a,b]])=>cuadro(a,b,T,vale[T],{l:126})).join('')
   +Object.entries(papel).map(([T,[s,a,b]])=>dice(a,b,s,{t:43,color:K.blanco,peso:600,ancla:T==='P'?'end':T==='Q'?'start':'middle'})).join('');
 },
 // Cada margen que se prueba deja su barra. Así se va dibujando la función que más adelante se llama k.
 alEncender(yo,el){
  const perilla=el.querySelector('input[name=margen]'),curva=el.querySelector('.curva'),lectura=el.querySelector('.lectura'),x=yo.S.x;
  const gana=Array.from({length:MARGENES},(_,p)=>cafe({p,x}).q),tope=Math.max(...gana),barras=gana.map((q,i)=>{const b=document.createElement('i');b.style.cssText=`--i:${i};--q:${Math.max(.03,q/tope)}`;curva.append(b);return b}),letrero=curva.appendChild(document.createElement('b'));
  const pon=(p,habla)=>{
   barras.forEach((b,i)=>{b.classList.toggle('aqui',i===p);if(i===p)b.classList.add('visto')});
   letrero.style.cssText=`--i:${p};--q:${gana[p]/tope}`;letrero.textContent=pesos(gana[p]);
   if(!habla)return;
   const v=cafe({p,x});lectura.innerHTML=`Con margen de ${pesos(p)} la taza cuesta ${pesos(v.y)}, se venden ${v.r} y se ganan <b>${pesos(v.q)}</b>.${gana[p]===tope?' Ningún otro margen deja más.':''}`;
  };
  perilla.addEventListener('input',()=>{const p=Number(perilla.value);yo.pon({p},0);pon(p,true)});pon(Number(perilla.value));
 }
};
