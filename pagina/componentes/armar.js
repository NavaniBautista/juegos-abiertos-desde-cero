// El dilema armado con lentes: cada persona es una esquina, la tabla de pagos es un coestado y el juego es su conexión.
import {K,LEJOS,n2,fase,suave,mezcla,entre,op,mover,dice,signo,rect,forma,sombra,banda,corre,cuadro,losa} from './trazos.js';
import {condena} from '../../curso/componentes/juega.js';
import {cuarto,NOMBRES} from './dilema.js';

const G=10,U0=742;
// Cada persona, con sus dos cables: el de su estrategia, que baja y se dobla hacia los pagos, y el de su recompensa, que regresa.
const QUIEN=[{x:330,baja:384,sube:470,y:384,r:486},{x:58,baja:112,sube:198,y:682,r:784}],ALTO=212;
const ida=({baja,y})=>[[baja,ALTO],[baja,y],[U0-9,y]],vuelta=({sube,r})=>[[U0,r],[sube,r],[sube,ALTO+15]];
const persona=(i,anos,u,o)=>{const {x}=QUIEN[i],k=194/218;return op(o,sombra(x-6,34,206,184,{dx:9,dy:11,r:8})+rect(x-6,34,206,184,K.blanco,{s:K.tinta,g:7,r:8})+mover(x-(i?236:6)*k,40-26*k,cuarto(i,anos,u),k)+rect(x-20,16,84,62,K.tinta)+signo(x+22,60,'J_'+(i+1),{t:46,color:K.blanco}))};
const punteado=(x,y,w,h,o)=>op(o,rect(x,y,w,h,'none',{s:K.tinta,g:6,r:16,mas:'stroke-dasharray="20 14"'}));
// La tabla de pagos, cerrada por la derecha.
const pagos=(o,brillo)=>op(o,forma([[U0+12,310],[U0+148,310],[U0+232,598],[U0+148,886],[U0+12,886]],'#0d1020',{mas:'opacity=".3"'})+forma([[U0,296],[U0+136,296],[U0+220,584],[U0+136,872],[U0,872]],K.blanco,{s:K.tinta,g:8})+op(brillo,forma([[U0+14,310],[U0+126,310],[U0+204,584],[U0+126,858],[U0+14,858]],K.Rs))+signo(U0+92,612,'U',{t:150})+dice(U0+92,690,'pagos',{t:40,peso:600,color:K.gris}));

export const armar={
 alt:'Dos personas arriba, cada una con dos cables que bajan y se doblan hacia una caja de pagos cerrada por la derecha. Las decisiones llegan a la caja y los años regresan a cada persona.',
 inicio:{uno:0,solo:1,palabras:1,gente:1,mesa:0,otro:0,marcos:0,cx:506,cy:312,z:1.55,a:1,b:0,t:0,reloj:0},
 pasos:[
  {vivo:true,ms:1500,a:{uno:1}},
  {ms:1700,a:{mesa:1,otro:1,palabras:0,gente:0,cx:806,cy:592,z:1.34},ventana:{mesa:[0,.4],otro:[.3,.7],palabras:[0,.25],gente:[.1,.6]}},
  {ms:2000,a:{solo:0,marcos:1,gente:1,cx:500,cy:500,z:1},ventana:{solo:[0,.2],marcos:[.75,1],gente:[.3,.8]}},
  {ms:3400,a:{marcos:0,t:u=>u},ventana:{marcos:[0,.12],t:[.05,1]}}
 ],
 dibuja({uno,solo,palabras,gente,mesa,otro,marcos,cx,cy,z,a,b,t,reloj}){
  const j=[Math.round(a),Math.round(b)],anos=[condena(j[0],j[1]),condena(j[1],j[0])],pasa=(i,k)=>entre((t-i)/(k-i)),llego=fase(t,.86,1),puso=fase(t,.02,.1);
  let s='';
  // Primero J₂ y encima J₁. Mientras no hay tabla de pagos, los cables siguen hasta la orilla.
  for(const i of [1,0]){
   const q=QUIEN[i],o=i?otro:1,u=i?1:suave(uno),lejos=solo>0&&!i&&mesa<=0?1000+LEJOS:U0-9;if(o<=0)continue;
   const v=ida(q),w=vuelta(q);
   s+=op(o,banda('Y',lejos>U0&&u>=1?[v[0],v[1],[lejos,q.y]]:v.map(([x,y])=>[u<1?Math.min(x,900):x,y]),{g:G,u})+banda('R',lejos>U0&&u>=1?[[lejos,q.r],w[1],w[2]]:w,{g:G,de:0,u:u<1?fase(uno,.45,1):1}));
   if(t>0&&t<1)s+=corre('Y',v,pasa(.06,.42),{g:G})+corre('R',w,pasa(.5,.88),{g:G});
   if(solo>0&&!i&&uno>=1){const c=reloj%6;s+=op(solo,corre('Y',[v[0],v[1],[1100,q.y]],c/2.4,{g:G})+corre('R',[[1100,q.r],w[1],w[2]],(c-2.9)/2.4,{g:G}))}
  }
  s+=pagos(mesa,fase(t,.4,.44)*(1-fase(t,.5,.58)));
  s+=punteado(330,326,196,216,Math.max(marcos,fase(uno,.7,1)*solo*(1-mesa)))+punteado(58,624,196,216,marcos)+op(marcos,punteado(24,284,540,586,1));
  s+=persona(0,anos[0],llego,gente)+persona(1,anos[1],llego,otro*gente);
  // Los nombres de los cables, y luego lo que lleva cada uno.
  const letras=(i,o)=>{const q=QUIEN[i];return op(o,cuadro(q.baja,282,'Y','a_'+(i+1),{l:70,c:'mi'})+cuadro(q.sube,282,'R','u_'+(i+1),{l:70,c:'mi'}))};
  s+=op((1-fase(1-solo,0,.6))*gente,op(fase(uno,.3,.6),cuadro(QUIEN[0].baja,282,'Y','Y',{l:70,c:'mi'})+cuadro(QUIEN[0].sube,282,'R','R',{l:70,c:'mi'})))+letras(0,gente*fase(1-solo,.4,1))+letras(1,otro*gente*fase(1-solo,.4,1));
  // De cerca, la tabla de pagos se ve sola, con lo que recibe y lo que responde.
  s+=op((1-gente)*otro,QUIEN.map((q,i)=>cuadro(606,q.y,'Y','a_'+(i+1),{l:70,c:'mi'})+cuadro(606,q.r,'R','u_'+(i+1),{l:70,c:'mi'})).join(''));
  const rotulo=(x,y,r,ancla)=>dice(x,y,r,{t:27,peso:600,ancla});
  s+=op(palabras*fase(uno,.5,.9),rotulo(340,290,'estrategia','end')+rotulo(514,290,'recompensa','start')+rotulo(640,352,'acción','start')+rotulo(640,540,'pago','start'));
  if(t>0)s+=op(puso,[0,1].map(i=>{const q=QUIEN[i],x=i?470:612;return cuadro(x,q.y,'Y',NOMBRES[j[i]],{l:72,t:39,c:'',color:K.blanco})+op(llego,cuadro(x,q.r,'R',anos[i]?'–'+anos[i]:'0',{l:78,t:48}))}).join(''));
  return z===1&&cx===500?s:`<g transform="translate(${n2(500-cx*z)} ${n2(500-cy*z)}) scale(${n2(z*1e3)/1e3})">${s}</g>`;
 },
 extremos:{3:[{a:0,b:0},{a:0,b:1},{a:1,b:1}]},
 alEncender(yo,el){
  const bs=[...el.querySelectorAll('[data-quien]')];
  this.pinta=S=>bs.forEach(b=>b.setAttribute('aria-pressed',String(Math.round(S[b.dataset.quien])===Number(b.dataset.accion))));
  bs.forEach(b=>b.addEventListener('click',()=>{const q=b.dataset.quien,v=Number(b.dataset.accion);yo.lleva({[q]:v,t:0},{t:1},2600)}));
 }
};
