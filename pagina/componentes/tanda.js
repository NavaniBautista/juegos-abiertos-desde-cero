// Una tanda de tres personas, y el recorrido de cualquier análisis.
import {K,fase,mezcla,entre,op,dice,numero,rect,sombra,forma,cuadro} from './trazos.js';

// ---------- La tanda ----------
export const QUIEN=['Ana','Beto','Caro'],CONFIANZA=[250,120,0],ORDENES=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];
// Quien cobra en el turno t todavía debe 200, 100 o nada. Se va si la confianza que perdería vale menos.
export function tandaDe(o){const va=[0,1].map(t=>CONFIANZA[o[t]]<200-100*t);return {va,recibe:[300,va[0]?200:300,300-100*va[0]-100*va[1]]}}
const COL=[336,470,604],REN=[232,428,624],L=122;
function semanas({orden,sem,juicio}){
 const o=ORDENES[Math.round(orden)],{va,recibe}=tandaDe(o);let s=dice(153,REN[0]-26,'semana',{t:32,peso:600,color:K.blanco})+['1','2','3'].map((n,w)=>dice(COL[w],REN[0]-26,n,{t:36,c:'rm',peso:700,color:K.blanco})).join('')+op(juicio,dice(752,REN[0]-26,'debe',{t:32,peso:600,color:K.blanco})+dice(890,REN[0]-26,'perdería',{t:32,peso:600,color:K.blanco}));
 o.forEach((q,t)=>{
  const y=REN[t],m=y+L/2,fuera=t<2&&va[t];
  s+=sombra(50,y,206,L,{dx:9,dy:11})+rect(50,y,206,L,K.blanco)+dice(153,m+16,QUIEN[q],{t:50,peso:680});
  for(const w of [0,1,2]){
   const u=fase(sem,w,w+.7),x=COL[w]-L/2;if(u<=0){s+=rect(x+3,y+3,L-6,L-6,'none',{s:K.blanco,g:4,mas:'opacity=".5"'});continue}
   s+=op(u,w===t?rect(x-5,y-5,L+10,L+10,K.P,{s:K.blanco,g:6})+numero(COL[w],m+16,'$'+recibe[t],{t:46}):fuera&&w>t?rect(x+3,y+3,L-6,L-6,'none',{s:K.tinta,g:6,mas:'stroke-dasharray="16 11"'})+dice(COL[w],m+11,'nada',{t:32,peso:650,color:K.tinta}):rect(x,y,L,L,K.S)+numero(COL[w],m+13,'$100',{t:37,color:K.blanco}));
  }
  s+=op(juicio,cuadro(752,m-24,'Q','$'+(200-100*t),{l:62})+cuadro(898,m-24,'X','$'+CONFIANZA[q],{l:62})+dice(825,m+52,fuera?'se va':'cumple',{t:38,peso:700,color:fuera?K.tinta:K.blanco}));
 });
 return s;
}
// ---------- El recorrido ----------
const PARTES=[['X','Pregunta','una sola, con respuesta clara'],['Y','Modelo','quién decide, qué sabe y qué gana'],['P','Estrategias','lo que se espera y lo que se teme'],['S','Informe','quién querría cambiar, y a qué'],['N','Límites','lo que se dejó fuera']];
const recorrido=u=>PARTES.map(([T,n,d],i)=>{const y=96+i*166,v=fase(u,i*.16,i*.16+.3);return op(v,sombra(70,y,140,140,{dx:9,dy:11})+rect(70,y,140,140,K[T],{s:K.blanco,g:7})+numero(140,y+94,i+1,{t:76,color:T==='P'?K.tinta:K.blanco})+dice(246,y+62,n,{t:54,c:'rm',peso:700,color:K.blanco,ancla:'start'})+dice(248,y+112,d,{t:35,peso:560,color:K.blanco,ancla:'start'}))}).join('')
 // Del informe casi siempre se regresa al modelo.
 +op(fase(u,.86,1),`<path d="M856 ${96+3*166+70}h54V${96+166+70}h-44" fill="none" stroke="${K.blanco}" stroke-width="8"/>`+forma([[846,96+166+70],[874,96+166+53],[874,96+166+87]],K.blanco));

export const tanda={
 alt:'Tres renglones, uno por persona, con lo que pone, lo que recibe y lo que debe en cada una de las tres semanas de una tanda. Después, las cinco partes de un análisis: pregunta, modelo, estrategias, informe y límites.',
 inicio:{reparto:1,camino:0,orden:0,sem:0,juicio:0},
 pasos:[
  {ms:4400,a:{sem:u=>3*entre(u/.75),juicio:1},ventana:{juicio:[.82,1]}},
  {ms:3000,a:{reparto:0,camino:u=>u},ventana:{reparto:[0,.2],camino:[.12,1]}}
 ],
 dibuja(E){return op(E.reparto,E.reparto>0?semanas(E):'')+(E.camino>0?recorrido(E.camino):'')},
 cuenta(E,k){if(k||E.juicio<.5)return null;const {va}=tandaDe(ORDENES[Math.round(E.orden)]);return va.some(Boolean)?['No aguanta','este orden']:['Aguanta','este orden']},
 extremos:{0:ORDENES.map((_,orden)=>({orden}))},
 alEncender(yo,el){
  const bs=[...el.querySelectorAll('[data-orden]')];
  this.pinta=S=>bs.forEach(b=>b.setAttribute('aria-pressed',String(Math.round(S.orden)===Number(b.dataset.orden))));
  bs.forEach(b=>b.addEventListener('click',()=>yo.lleva({orden:Number(b.dataset.orden),sem:0,juicio:0},{sem:3.6,juicio:1},2600)));
 }
};
