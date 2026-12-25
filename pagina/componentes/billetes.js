// Los billetes con memorias de un solo uso: qué contesta una copia y cuántas memorias hay que abrir.
import {K,fase,mezcla,entre,op,mover,dice,numero,rect,sombra} from './trazos.js';

// ---------- Un secreto o el otro ----------
// Cuatro memorias con dos secretos cada una. Al pedir uno, el otro se pierde. La copia solo conoce el segundo de cada par.
const SECRETOS=[[11,12],[21,22],[31,32],[41,42]],L=188,CX=[146,382,618,854],FILA=[214,430];
export const pasa=(copia,pide)=>!copia||pide.every(x=>x>.5);
function memorias({copia,pide,u}){
 const es=copia>.5;let s=dice(CX[0]-L/2,FILA[0]-24,'primer secreto',{t:36,peso:600,color:K.blanco,ancla:'start'})+dice(CX[0]-L/2,FILA[1]+L+48,'segundo secreto',{t:36,peso:600,color:K.blanco,ancla:'start'});
 SECRETOS.forEach((par,i)=>{const v=fase(u,.06+i*.2,.06+i*.2+.2);par.forEach((n,j)=>{
  const x=CX[i]-L/2,y=FILA[j],pedido=Math.round(pide[i])===j,sabe=!es||j===1;
  s+=op(1-v,sombra(x,y,L,L,{dx:9,dy:11})+rect(x,y,L,L,K.blanco)+numero(CX[i],y+L/2+32,'?',{t:92,color:K.gris}));
  if(v<=0)return;
  s+=op(v,pedido?sabe?mover(CX[i],y+L/2,sombra(-L/2,-L/2,L,L,{dx:9,dy:11})+rect(-L/2,-L/2,L,L,K.P)+numero(0,30,n,{t:88}),.9+.1*v):rect(x,y,L,L,K.Q,{s:K.blanco,g:8})+numero(CX[i],y+L/2+30,'no',{t:74,color:K.blanco}):rect(x+3,y+3,L-6,L-6,'none',{s:K.blanco,g:5,mas:'stroke-dasharray="18 13" opacity=".75"'}));
 })});
 const f=fase(u,.88,1),bien=pasa(es,pide);
 return s+op(f,rect(300,726,400,84,K.tinta)+dice(500,784,bien?'El billete pasa':'No pasa',{t:46,peso:680,color:K.blanco}));
}
// ---------- Cuántas abrir ----------
// Copiar no conviene cuando 2^k ≥ 1+V/M. Cada memoria duplica el marco; tiene que cubrir todos los cuadros dorados.
export const MULTA=50,bastan=v=>Math.ceil(Math.log2(1+v/MULTA)-1e-9);
const MARCO=[[1,1],[2,1],[2,2],[4,2],[4,4],[8,4],[8,8]],P=78,GX=188,GY=166;
// El lugar de cada cuadro: los primeros 2^k llenan justo el marco k.
export const lugar=i=>{let x=0,y=0;for(let b=0;b<3;b++){x|=(i>>2*b&1)<<b;y|=(i>>2*b+1&1)<<b}return [x,y]};
function cuantas({v}){
 const V=50*2**v,k=bastan(50*2**Math.round(v)),n=1+V/MULTA;let s='';
 for(let i=0;i<64;i++){const [x,y]=lugar(i),u=entre(n-i),X=GX+x*P,Y=GY+y*P;s+=rect(X+2,Y+2,P-12,P-12,'none',{s:K.blanco,g:3.5,mas:'opacity=".5"'})+(u>0?op(u,rect(X,Y,P-8,P-8,K.P)):'')}
 const [w,h]=MARCO[k];
 return s+rect(GX-10,GY-10,w*P+12,h*P+12,'none',{s:K.tinta,g:12})+rect(GX+w*P-(k?34:20),GY+h*P-14,k>3?150:136,58,K.tinta)+`<text x="${GX+w*P-(k?34:20)+(k>3?75:68)}" y="${GY+h*P+28}" font-size="40" font-weight="700" text-anchor="middle" fill="${K.blanco}"><tspan class="rm">2</tspan><tspan class="rm" font-size="26" dy="-14">${k}</tspan><tspan class="rm" dy="14"> = ${2**k}</tspan></text>`;
}

export const billetes={
 alt:'Cuatro memorias con dos secretos cada una. Al revisar un billete se pide uno de cada par, y una copia no sabe contestar el primero. Después, una cuadrícula en la que un marco se duplica con cada memoria hasta cubrir los cuadros dorados.',
 inicio:{memo:1,reja:0,copia:1,pide:[1,0,1,1],u:0,v:0},
 pasos:[
  {ms:3200,a:{u:u=>u}},
  {ms:3200,a:{memo:0,reja:1,v:1},ventana:{memo:[0,.2],reja:[.15,.35],v:[.6,1]}}
 ],
 dibuja(E){return op(E.memo,E.memo>0?memorias(E):'')+op(E.reja,E.reja>0?cuantas(E):'')},
 cuenta(E,k){
  if(k===0)return E.copia>.5?['1 de 16','copias pasa la revisión']:['Siempre','pasa un billete bueno'];
  const n=bastan(50*2**Math.round(E.v));return E.reja>.5?[n,n===1?'memoria basta':'memorias bastan']:null;
 },
 extremos:{0:[{copia:0},{pide:[1,1,1,1]},{pide:[0,0,0,0],copia:0}],1:[{v:0},{v:3},{v:5},{v:4.4}]},
 alEncender(yo,el){
  const quien=[...el.querySelectorAll('[data-copia]')],otra=el.querySelector('[data-revisar]'),valor=el.querySelector('input[name=valor]');
  this.pinta=S=>{quien.forEach(b=>b.setAttribute('aria-pressed',String(Math.round(S.copia)===Number(b.dataset.copia))));const n=Math.round(S.v),t='$'+50*2**n;if(document.activeElement!==valor&&Number(valor.value)!==n)valor.value=n;if(valor.nextElementSibling.value!==t)valor.nextElementSibling.value=t};
  const revisa=c=>yo.lleva({copia:c,pide:[0,0,0,0].map(()=>Math.random()<.5?0:1),u:0},{u:1},2200);
  quien.forEach(b=>b.addEventListener('click',()=>revisa(Number(b.dataset.copia))));otra.addEventListener('click',()=>revisa(Math.round(yo.S.copia)));
  valor.addEventListener('input',()=>yo.pon({v:Number(valor.value)},420));
 }
};
