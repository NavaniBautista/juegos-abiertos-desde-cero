// Juega primero: el dilema del prisionero contra alguien que contesta al azar.
// Las dos personas deciden al mismo tiempo y en cuartos separados. Por eso las respuestas se destapan juntas: antes de
// ese momento el dibujo es el mismo, haya elegido lo que haya elegido cada quien. pruebas/juego.mjs lo comprueba.
import {SITIO,RITMOS,C,texto,fuerte,rect,punto,trazo,linea,op,fase,suave,mezcla,entre,veces,n2} from './dibujo.js';
import {ACC,DILEMA} from './escenas/comun.js';
import {cose} from './cose.js';
import {anima} from './vivos.js';

// Los años de quien eligió a, si la otra persona eligió b. 0 es callar y 1 es confesar. Sale de la tabla del curso.
export const condena=(a,b)=>Math.abs(DILEMA[a][b][0]);
const suma=n=>n===1?'1 año':n+' años';

// ---------- Los cuartos ----------
const W=460,H=268,TECHO=26,PISO=220,ANCHO=218,VOZ=180,CUARTOS=[6,236];
const baja=(x,a,b)=>1-fase(x,a,b);
// Lo ancho del cuerpo a cada altura del dibujo, para separar lo que se mueve con la cabeza de lo que se queda.
const TORSO=[[190,20],[205,42],[216,74],[232,90],[262,94],[300,101],[350,112],[400,126],[441,142]];
const torso=y=>{const i=TORSO.findIndex(([a])=>a>=y);if(i<1)return TORSO[i<0?8:0][1];const [a,u]=TORSO[i-1],[b,v]=TORSO[i];return mezcla(u,v,(y-a)/(b-a))};
// Quién está en cada cuarto. mide: el tamaño de su imagen. x, y, k: dónde se pone y a qué escala. boca: bajo qué x sale lo
// que dice. partes: cuánto sigue cada punto de la imagen a la cabeza, al aire que entra y al resorte de lo que cuelga.
export const GENTE=[
 {dibujo:'assets/tu.webp',mide:[530,440],x:-20,y:33,k:.505,pie:115,boca:115,cuello:[270,196],respira:3.4,ritmo:1.75,vaiven:.9,
  partes(x,y){
   const lado=Math.abs(x-272),t=fase(y,176,212)*baja(lado,torso(y)+2,torso(y)+30),largo=entre((y-70)/370);
   return {cabeza:(1-t)*(1-.55*fase(y,190,440)),suelto:(1-t)*fase(Math.abs(x-255),95,150)*largo**1.3,humo:0,hombros:baja(y,215,440),pecho:(x-272)*.014*Math.exp(-(((y-268)/62)**2))*t};
  }},
 {dibujo:'assets/otra-persona.webp',mide:[720,604],x:221,y:35,k:.336,pie:345,boca:384,cuello:[430,290],respira:4.6,ritmo:1.4,vaiven:.5,
  partes(x,y){
   return {cabeza:baja(y,236,304)*fase(x,284,326),suelto:0,humo:baja(x,282,312)*baja(y,352,388)*entre((384-y)/284)**1.25,hombros:baja(y,330,604),pecho:(x-400)*.01*Math.exp(-(((y-450)/100)**2))};
  }}].map((g,i)=>({...g,suelo:PISO,recorte:[CUARTOS[i]+ANCHO/2,(TECHO+PISO)/2,ANCHO/2-.75,(PISO-TECHO)/2-.75]}));

// ---------- Una ronda ----------
// Los momentos de una ronda, en segundos a 1×. Se van los letreros de antes, las dos personas lo piensan, contestan a la
// vez, y a cada una le llega su sentencia.
export const LIMPIA=.32,ABRE=1.3,DICTA=2.05,FIN=3.15;
const CERROJO=.42;                       // lo que tarda la reja en llegar a su tope
const QUIETA={x:0,y:0,crece:1,ladea:0,cabeza:0,gira:0,baja:0};
export const VACIA={eligio:[-1,-1],pena:[0,0],abre:0,piensa:0,llega:[0,0],voz:0,poses:[QUIETA,QUIETA],tot:[0,0],antes:[0,0],raya:1,t:0};
const rebota=u=>u<=0?0:Math.abs(Math.sin(u*Math.PI*3))*(1-u);
const tiembla=(u,n)=>u<=0||u>=1?0:Math.sin(u*Math.PI*2*n)*(1-u)**1.5;
// El gesto de una persona. Confesar es acercarse y hablar. Callar es negar con la cabeza y quedarse atrás.
// Quien sale libre da un par de saltos. A quien le toca cárcel lo sacude la reja, y se encoge según los años.
function gesto(i,j,n,de,t){
 const P={},v=fase(t,0,LIMPIA+.06);for(const q in QUIETA)P[q]=mezcla(de[q],QUIETA[q],v);
 const lado=i?-1:1,duda=fase(t,.25,.55)*(1-fase(t,ABRE-.12,ABRE+.06)),u=entre((t-ABRE)/.7),k=fase(t,ABRE,ABRE+.3);
 P.cabeza+=duda*4.2*Math.sin(t*3.4+i*1.7);P.gira+=duda*3*Math.sin(t*2.3+i);
 if(j){P.crece+=.03*k;P.baja+=7*rebota(u);P.y-=1.6*rebota(u)}
 else{P.crece-=.012*k;P.gira+=9*tiembla(u,2);P.cabeza+=2.6*tiembla(u,2)}
 if(n){const g=entre((t-DICTA-CERROJO)/.6),c=fase(t,DICTA+CERROJO,FIN-.2);P.x+=3.4*tiembla(g,3);P.y+=1.5*n*c;P.baja+=2.6*n*c;P.cabeza+=1.7*n*lado*c;P.crece-=.006*n*c}
 else{const s=entre((t-DICTA)/.85),c=fase(t,DICTA,DICTA+.5);P.y-=5.5*Math.abs(Math.sin(s*Math.PI*2))*(1-s)**.6;P.cabeza-=3*lado*c*(1-.5*s);P.y+=1.5*c;P.crece+=.012*c}
 return P;
}
// Todo lo que hace falta para dibujar el instante t. eligio: lo que contestó cada quien. de: cómo estaba el dibujo al pulsar.
export function instante({eligio:[a,b],de,tot},t){
 const v=1-fase(t,0,LIMPIA),viejo=t<LIMPIA,anos=[condena(a,b),condena(b,a)];
 return {
  eligio:viejo?de.eligio:[a,b],pena:viejo?de.pena:anos,
  abre:viejo?de.abre*v:entre((t-ABRE)/.4),piensa:fase(t,LIMPIA-.06,LIMPIA+.18)*(1-fase(t,ABRE,ABRE+.14)),voz:entre((t-ABRE-.12)/.8),
  llega:anos.map((_,i)=>viejo?de.llega[i]*v:entre((t-DICTA)/(CERROJO/.62))),
  poses:[gesto(0,a,anos[0],de.poses[0],t),gesto(1,b,anos[1],de.poses[1],t)],
  ...(t<DICTA?{tot:de.tot,antes:de.antes,raya:mezcla(de.raya,1,1-v)}:{tot,antes:de.tot,raya:fase(t,DICTA,FIN-.15)}),t};
}

// ---------- El dibujo ----------
// La reja corre cada vez más rápido, topa y rebota apenas.
const corre=u=>u<.62?(u/.62)**2:1-.045*Math.sin((u-.62)/.38*Math.PI);
// Una barra por año, y la cerradura en la última. Entra por el lado del cuarto en el que no está la cara.
export function reja(x,n,u){
 if(!n||u<=0)return '';
 const largo=n*24+8,X=x+(corre(u)-1)*(largo+8),fin=X+largo-14,hierro=(x,y,w,h)=>rect(x,y,w,h,C.R,C.lamina,1.6,3);
 return hierro(X-20,TECHO+16,largo+22,7)+hierro(X-20,PISO-24,largo+22,7)+veces(n,i=>hierro(X+18+i*24-4,TECHO-6,8,PISO-TECHO+12)).join('')+hierro(fin-8,134,16,24)+punto(fin,142,2.8,C.lamina)+linea([[fin,142],[fin,150]],C.lamina,2.4);
}
const crece=u=>suave(u)*(1+.14*Math.sin(Math.PI*u));   // se pasa apenas de su tamaño antes de asentarse
const letrero=(w,punta)=>`M${n2(9-w/2)} 0${punta?'H-7l7-9 7 9':''}H${n2(w/2-9)}a9 9 0 0 1 9 9v14a9 9 0 0 1-9 9H${n2(9-w/2)}a9 9 0 0 1-9-9V9a9 9 0 0 1 9-9z`;
const claro=()=>C.sobre==='#ffffff'?'#fff':C.sobre;
// Quien confiesa habla: globo lleno, con la punta hacia la boca y ondas de voz. Quien calla no dice nada: letrero hueco.
// Los dos salen a la altura del pecho, para no tapar la cara.
function respuesta(x,j,u,voz){
 if(j<0||u<=0)return '';
 const onda=q=>op(Math.sin(Math.PI*entre(voz*1.35-q*.28)),[-1,1].map(s=>trazo(`M${s*(57+q*7)} ${7-q*3}q${s*(6+q*2)} ${9+q*3} 0 ${18+q*6}`,C.Y,2.6)).join(''));
 return op(u*3,`<g transform="translate(${x} ${VOZ}) scale(${mezcla(.6,1,crece(u)).toFixed(3)})">${j?trazo(letrero(104,true),C.lamina,2.5,C.Y)+onda(0)+onda(1)+fuerte(0,22,'Confiesa',claro(),17):trazo(letrero(84),C.Y,2.5,C.caja)+fuerte(0,22,'Calla',C.Yt,17)}</g>`);
}
// Las dos lo piensan a la vez: tres puntos que suben y bajan.
const duda=(x,o,t)=>op(o,`<g transform="translate(${x} ${VOZ})">${trazo(letrero(66),C.linea,2.5,C.caja)}${veces(3,i=>punto(i*15-15,18.5-5*Math.max(0,Math.sin(t*7-i*.9)),4,C.suave)).join('')}</g>`);
// La cuenta en la pared: una raya por año, y la quinta cruza a las otras cuatro.
function rayas(x,n,antes,g){
 return veces(Math.min(n,30),i=>{
  const nuevas=Math.min(n,30)-antes,d=.4/Math.max(1,nuevas-1),u=i<antes?1:fase(g,(i-antes)*d,(i-antes)*d+.6),q=x+2+Math.floor(i/5)*35,r=i%5;
  if(u<=0)return '';
  return r<4?linea([[q+4+r*7,PISO+13],[q+4+r*7,PISO+13+15*u]],C.R,3):linea([[q-1,PISO+26],[q-1+31*u,PISO+26-11*u]],C.R,3);
 }).join('');
}
const cuelga=({x,y,k,mide:[w,h],dibujo,pie},P)=>`<g transform="translate(${n2(pie+P.x)} ${n2(PISO+P.y)}) rotate(${n2(P.ladea+P.cabeza*.35)}) scale(${n2(P.crece*1000)/1000}) translate(${-pie} ${-PISO})"><image href="${SITIO.raiz+dibujo}" x="${x}" y="${y}" width="${n2(w*k)}" height="${n2(h*k)}"/></g>`;
const recorta=(i,capa,s)=>`<clipPath id="${capa}-${i}">${rect(CUARTOS[i]+.75,TECHO+.75,ANCHO-1.5,PISO-TECHO-1.5,'#000','none',0,9.25)}</clipPath><g clip-path="url(#${capa}-${i})">${s}</g>`;
const hoja=s=>`<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${s}</svg>`;
// Detrás de los personajes: los cuartos, y la luz de la puerta que se abre para quien sale libre. Con vivos, las imágenes
// quietas están escondidas y ya no hace falta moverlas.
export const fondo=(E,vivos=false)=>hoja(CUARTOS.map((x,i)=>{
 const libre=E.pena[i]===0?fase(E.llega[i],0,1):0;
 return recorta(i,'pared',rect(x,TECHO,ANCHO,PISO-TECHO,C.niebla)+op(libre,linea([[x,TECHO],[x+20+34*libre,TECHO],[x+52+66*libre,PISO],[x,PISO]],'none',0,C.Ss)+rect(x,TECHO,8*libre,PISO-TECHO,C.S))+cuelga(GENTE[i],vivos?QUIETA:E.poses[i]));
}).join(''));
// Delante: la reja, lo que contesta cada quien, su sentencia y la cuenta de los años.
export const frente=(E,nombres=['Tú','La otra persona'])=>hoja(CUARTOS.map((x,i)=>{
 const n=E.pena[i],u=E.llega[i],{boca}=GENTE[i],visto=fase(u,.1,.75);
 return recorta(i,'cuarto',op(n*u*.05,rect(x,TECHO,ANCHO,PISO-TECHO,'#0b1020'))+reja(x,n,u))
  +rect(x,TECHO,ANCHO,PISO-TECHO,'none',C.linea,1.5,10)+(n?'':op(visto,rect(x,TECHO,ANCHO,PISO-TECHO,'none',C.S,3,10)))
  +duda(boca,E.piensa,E.t)+respuesta(boca,E.eligio[i],E.abre,E.voz)
  +texto(x+2,18,nombres[i],C.grafito,16,'start')+op(E.eligio[i]<0?0:visto,fuerte(x+ANCHO-2,18,n?suma(n):'sale libre',n?C.Rt:C.St,16,'end'))
  +rayas(x,E.tot[i],E.antes[i],E.raya)+texto(x+2,H-5,'En total',C.grafito,15,'start')+cuenta(x+62,E.tot[i],E.antes[i],E.raya);
}).join(''));
const cuenta=(x,n,antes,g)=>{const dice=q=>fuerte(x,H-5,suma(q),C.grafito,15,'start');return n===antes||g>=1?dice(n):op(1-g*3,dice(antes))+op(g*3-.4,dice(n))};

// ---------- El juego ----------
const anos=n=>n?suma(n):'libre';
const casilla=(a,b)=>`<td data-c="${a}${b}"><b${condena(a,b)?'':' class="libre"'}>${anos(condena(a,b)).replace(/^l/,'L')}</b><span>la otra, ${anos(condena(b,a))}</span></td>`;
export const marcoJuego=i=>`<div class="juego" id="juego"><div class="sala" role="img" aria-label="Dos cuartos separados. En el tuyo hay una chica de coletas turquesa. En el de la otra persona, un hombre de lentes redondos que fuma."><div class="fondo">${fondo(VACIA)}</div><div class="frente">${frente(VACIA)}</div></div>
<div><h3>Te interrogan. ¿Qué haces?</h3><p>Les hacen la misma oferta a las dos personas, en cuartos separados. Contestan a la vez y a ciegas.</p>
<table class="oferta"><caption>Años de cárcel según lo que conteste cada quien</caption><thead><tr><td></td>${ACC.map(x=>`<th scope="col">Si la otra ${x}</th>`).join('')}</tr></thead><tbody>${['Callar','Confesar'].map((x,a)=>`<tr><th scope="row"><button type="button" class="boton" data-j="${a}">${x}</button></th>${casilla(a,0)}${casilla(a,1)}</tr>`).join('')}</tbody></table></div>
<div class="saldo"><div class="dicho" role="status"><p>Aquí la otra persona decide con un volado, así que no hay nada que adivinar. Haz varias rondas antes de seguir.</p></div><button type="button" class="linea-boton" data-otra hidden>${i.otra}Desde cero</button></div></div>`;
// Lo que pasó en una ronda, comparado con lo que habría pasado al elegir lo otro. La diferencia siempre es un año.
export function relata(a,b){
 const n=condena(a,b),m=condena(1-a,b);
 return `La otra persona ${a===b?'también ':''}${b?'confesó':'calló'} y ${n?`te ${n===1?'toca':'tocan'} ${suma(n)}`:'sales libre'}. ${a?'Callando':'Confesando'} ${m===0?'saldrías libre':m===1?'te tocaría 1 año':'serían '+m}, <strong>un año ${m<n?'menos':'más'}</strong>.`;
}
// Cómo se le habla a quien juega: de tú en el curso y de usted en la página principal.
export const HABLA={
 tu:{nombres:['Tú','La otra persona'],ronda:relata,inicio:'Empieza de nuevo. Prueba una regla fija y fíjate en qué pasa contra cada respuesta.',
  total:(n,mios,siempre)=>`Llevas ${n} rondas y ${suma(mios)}. ${siempre===mios?'Siempre confesaste, y en ninguna ronda te habría ido mejor callando.':`Confesando siempre llevarías ${suma(siempre)}.`}`},
 usted:{nombres:['Usted, jugador 1','Jugador 2'],inicio:'La cuenta vuelve a cero.',
  ronda(a,b){
   const n=condena(a,b),m=condena(1-a,b);
   return `El jugador 2 ${a===b?'también ':''}${b?'confesó':'calló'}. ${n?`A usted le ${n===1?'corresponde':'corresponden'} ${suma(n)}`:'Usted queda libre'}. De haber ${a?'callado':'confesado'} ${m===0?'quedaría libre':m===1?'sería 1 año':'serían '+m}, <strong>un año ${m<n?'menos':'más'}</strong>.`;
  },
  total:(n,mios,siempre)=>`En ${n} rondas acumula ${suma(mios)}. ${siempre===mios?'Siempre confesó, y en ninguna ronda habría sido mejor callar.':`Con confesar siempre serían ${siempre}.`}`}
};
// alTerminar: recibe lo que contestó cada quien al acabar una ronda.
export function jugar({habla=HABLA.tu,alTerminar=()=>{}}={}){
 const el=document.getElementById('juego');if(!el)return {repinta(){}};
 const sala=el.querySelector('.sala'),capas=[...sala.children],dicho=el.querySelector('.dicho'),otra=el.querySelector('[data-otra]'),bs=[...el.querySelectorAll('[data-j]')],celdas=[...el.querySelectorAll('[data-c]')];
 const calma=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
 // ronda: lo que está pasando, y t en qué segundo va. siempre: los años que llevaría quien solo confiesa.
 let E=VACIA,ronda=null,t=0,avisa=null,n=0,siempre=0,vivos=null,lienzo=null,visible=false,vida=0,debe=0,ult=0,req=0;
 let escrito=[fondo(E),frente(E,habla.nombres)];
 const pinta=()=>{[fondo(E,Boolean(vivos)),frente(E,habla.nombres)].forEach((s,i)=>cose(capas[i],s,escrito?.[i]));escrito=null};
 const di=h=>{dicho.innerHTML=h;if(!calma?.matches)dicho.animate?.([{opacity:0},{opacity:1}],260)};
 const marca=(a,b)=>celdas.forEach(c=>{c.classList.toggle('salio',c.dataset.c===`${a}${b}`);c.classList.toggle('seria',c.dataset.c===`${1-a}${b}`)});
 // Mientras lo piensan no se puede volver a contestar, y lo que se dijo de la ronda anterior se apaga.
 const espera=a=>{dicho.classList.toggle('apagado',a>=0);bs.forEach((b,i)=>{b.setAttribute('aria-disabled',String(a>=0));b.classList.toggle('elegido',i===a)})};
 function late(a){
  req=0;const dt=Math.min(60,a-(ult||a))/1000;ult=a;vida+=dt;debe+=dt;
  if(ronda){
   t+=dt*RITMOS[0];E=ronda.en(t);pinta();
   if(avisa&&t>=ronda.avisa){avisa();avisa=null}
   if(t>=ronda.fin)ronda=null;
  }
  // En reposo basta con la mitad de los cuadros.
  if(vivos&&(ronda||debe>=.03)){if(!vivos(E.poses,vida,debe))quieta();debe=0}
  sigue();
 }
 const sigue=()=>{if(!req&&(ronda||vivos&&visible)){req=requestAnimationFrame(late)}else if(!req)ult=0};
 function empieza(r,f){
  avisa=f;t=0;ronda=r;
  if(calma?.matches){E=r.en(r.fin);ronda=null;pinta();avisa();avisa=null;return}
  sigue();
 }
 bs.forEach((boton,a)=>boton.addEventListener('click',()=>{
  if(boton.getAttribute('aria-disabled')==='true')return;
  const b=Math.random()<.5?0:1,tot=[E.tot[0]+condena(a,b),E.tot[1]+condena(b,a)],r={eligio:[a,b],de:E,tot};
  n++;siempre+=condena(1,b);espera(a);marca();
  empieza({en:t=>instante(r,t),avisa:DICTA,fin:FIN},()=>{
   espera(-1);marca(a,b);otra.hidden=false;
   di(`<p>${habla.ronda(a,b)}</p>`+(n<3?'':`<p>${habla.total(n,tot[0],siempre)}</p>`));alTerminar(a,b);
  });
 }));
 otra.addEventListener('click',()=>{
  const de=E;n=siempre=0;otra.hidden=true;espera(-1);marca();bs[0].focus({preventScroll:true});
  di(`<p>${habla.inicio}</p>`);
  // Todo se va por donde llegó.
  empieza({avisa:0,fin:.5,en(t){const v=1-fase(t,0,.5);return v<=0?VACIA:{...de,abre:de.abre*v,llega:de.llega.map(u=>u*v),antes:[0,0],raya:v,poses:de.poses.map(P=>Object.fromEntries(Object.entries(P).map(([q,x])=>[q,mezcla(QUIETA[q],x,v)])))}}},()=>{});
 });
 // Las imágenes quietas se cambian por las que se mueven cuando el juego está cerca de la pantalla.
 function quieta(){vivos=null;sala.classList.remove('viva');lienzo?.remove();lienzo=null;escrito=null;pinta()}
 async function despierta(){
  if(lienzo||calma?.matches)return;
  lienzo=document.createElement('canvas');capas[0].after(lienzo);
  const f=await anima(lienzo,GENTE,W,H).catch(()=>null);
  if(!f||!f(E.poses,vida,0)){lienzo?.remove();return}
  vivos=f;sala.classList.add('viva');pinta();sigue();
 }
 new IntersectionObserver(([x])=>{visible=x.isIntersecting;if(visible)despierta();sigue()},{rootMargin:'20% 0px'}).observe(sala);
 calma?.addEventListener?.('change',()=>{if(calma.matches){if(ronda){E=ronda.en(ronda.fin);ronda=null;avisa?.();avisa=null}quieta()}else if(visible)despierta()});
 return {repinta:pinta};
}
