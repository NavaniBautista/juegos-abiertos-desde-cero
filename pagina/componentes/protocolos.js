// Los protocolos: votar por la punta de una cadena, comprar tres firmas, sacar el dinero a tiempo y repartirse un veto.
import {K,n2,fase,suave,mezcla,entre,op,dice,numero,rect,sombra,cuadro,linea,forma} from './trazos.js';
import {retrato} from './dilema.js';

// ---------- Votar ----------
// Cobra 2 quien vota por el bloque que queda en la punta. Con un voto y un voto no hay punta y nadie cobra.
export const votacion=(a,b)=>a===b?[2,2]:[0,0];
const LADO=136,BLOQUES={1:[108,480],2:[292,480],3:[476,480],4:[676,320],5:[676,640]};
const liga=(a,b)=>{const [x,y]=BLOQUES[a],[u,v]=BLOQUES[b],p=[x-LADO/2-3,y],q=[u+LADO/2+20,v+(y-v)*.12],an=Math.atan2(q[1]-p[1],q[0]-p[0]),h=(k,m)=>[q[0]-k*Math.cos(an)-m*Math.sin(an),q[1]-k*Math.sin(an)+m*Math.cos(an)];return linea([p,h(12,0)],K.blanco,6)+forma([[q[0],q[1]],h(26,13),h(26,-13)],K.blanco)};
function votos({v1,v2}){
 const van=[v1,v2],n5=v1+v2,gana4=fase(1-n5,.2,.9),gana5=fase(n5-1,.2,.9),brilla={4:gana4,5:gana5};
 let s=liga(2,1)+liga(3,2)+liga(4,3)+liga(5,3);
 for(const [b,[x,y]] of Object.entries(BLOQUES)){
  const u=brilla[b]??1;s+=sombra(x-LADO/2,y-LADO/2,LADO,LADO,{dx:9,dy:11})+rect(x-LADO/2,y-LADO/2,LADO,LADO,K.blanco)+op(brilla[b]??0,rect(x-LADO/2,y-LADO/2,LADO,LADO,K.P))+(b>3&&u>0?op(u,rect(x-LADO/2-7,y-LADO/2-7,LADO+14,LADO+14,'none',{s:K.tinta,g:9})):'')+numero(x,y+26,b,{t:76});
 }
 // Cada validador se para junto al bloque por el que vota.
 van.forEach((v,i)=>{const y=mezcla(BLOQUES[4][1],BLOQUES[5][1],suave(v))+(i?70:-70),paga=2*Math.max(gana4,gana5);s+=retrato(834,y-52,118,i,'')+cuadro(944,y,'R',Math.round(paga),{l:70})});
 return s+dice(944,BLOQUES[4][1]-160,'cobra',{t:32,peso:600,color:K.blanco})+dice(BLOQUES[5][0],BLOQUES[5][1]+112,'llegó tarde',{t:32,peso:600,color:K.blanco});
}
// ---------- Comprar las firmas ----------
export const SUELDO=2,CASTIGO=.5,porFirma=d=>SUELDO+CASTIGO*d,haceFalta=b=>(b/3-SUELDO)/CASTIGO;
const miles=v=>`$${Math.round(v*10)/10} mil`;
function firmas({d,b}){
 const D=Math.round(d),B=Math.round(b/10)*10,base=738,k=3.55,h=porFirma(d)*k,alto=3*h,botin=b*k;let s='';
 for(let i=0;i<3;i++){const y=base-(i+1)*h;s+=rect(170,y+3,270,Math.max(4,h-6),K.T,{s:K.blanco,g:5})+rect(170,y+3,270,SUELDO*k,K.S)+(h>54?dice(305,y+h/2+15,'firma '+(3-i),{t:34,peso:600,color:K.blanco}):'')}
 s+=rect(560,base-botin+3,270,botin-6,K.P,{s:K.blanco,g:5})+linea([[140,base-botin],[860,base-botin]],K.blanco,5,{mas:'stroke-dasharray="18 13"'});
 const sube=(x,y,t)=>numero(x,y-18,t,{t:54,color:K.blanco});
 return s+sube(305,Math.min(base-alto,Math.abs(alto-botin)<70&&alto<botin?base-botin:1e4),miles(porFirma(D)*3))+sube(695,base-botin,miles(B))+dice(305,base+44,'las tres firmas',{t:38,peso:600,color:K.blanco})+dice(695,base+44,'el botín',{t:38,peso:600,color:K.blanco});
}
// ---------- Sacar el dinero ----------
// Quedarse deja 100(1−q) en promedio. Sacarlo todo, si cada dólar de afuera cuesta c de adentro, deja 100/c.
export const umbral=c=>1-1/c;
function salida({q,c}){
 const Q=Math.round(q/5)*5,C_=Math.round(c*2)/2,L=37,uno=100-Q,dos=100/C_;
 const cien=(x0,cuantos)=>{let s='';for(let i=0;i<100;i++){const x=x0+(i%10)*L,y=214+Math.floor(i/10)*L,u=entre(cuantos-i);s+=u>=.999?rect(x,y,L-7,L-7,K.blanco):rect(x+2,y+2,L-11,L-11,'none',{s:K.blanco,g:3.5,mas:'opacity=".62"'})+op(u,rect(x,y,(L-7)*u,L-7,K.blanco))}return s};
 const pie=(x,v,t,gana)=>numero(x,658,'$'+Math.round(v*10)/10,{t:74,color:K.blanco})+dice(x,702,t,{t:36,peso:600,color:K.blanco})+(gana?rect(x-104,724,208,56,K.tinta)+dice(x,764,'conviene',{t:38,peso:650,color:K.blanco}):'');
 return dice(257,186,'si se queda',{t:42,peso:650,color:K.blanco})+dice(743,186,'si lo saca',{t:42,peso:650,color:K.blanco})+cien(74,100-q)+cien(560,100/c)+pie(257,uno,'en promedio',uno>dos+1e-9)+pie(743,dos,'seguros',dos>uno+1e-9);
}
// ---------- El veto ----------
export const TENENCIAS=[0,2,4,6,8],COSTO=.0115,netoVeto=(mio,otro)=>(mio+otro>=10?0:-8)-COSTO*mio;
const mejorVeto=otro=>TENENCIAS.reduce((m,x)=>netoVeto(x,otro)>netoVeto(m,otro)+1e-9?x:m,0);
export const quietos=(a,b)=>netoVeto(mejorVeto(b),b)<=netoVeto(a,b)+1e-9&&netoVeto(mejorVeto(a),a)<=netoVeto(b,a)+1e-9;
function vetar({a,b}){
 const A=Math.round(a/2)*2,B=Math.round(b/2)*2,L=106,x0=244,y0=190;let s='';
 for(const [i,p] of TENENCIAS.entries())for(const [j,q] of TENENCIAS.entries()){
  const x=x0+j*L,y=y0+i*L,l=L-10,frena=p+q>=10,eq=quietos(p,q);
  s+=(frena?rect(x,y,l,l,eq?K.P:K.blanco):rect(x+3,y+3,l-6,l-6,'none',{s:eq?K.P:K.blanco,g:eq?10:5}))+numero(x+l/2,y+l/2+13,p+q+' %',{t:34,color:frena?K.tinta:K.blanco});
 }
 s+=rect(x0+b/2*L-8,y0+a/2*L-8,L+6,L+6,'none',{s:K.tinta,g:11});
 s+=TENENCIAS.map((v,i)=>numero(x0-22,y0+L*(i+.5)+5,v+' %',{t:31,color:K.blanco,ancla:'end'})+numero(x0+L*(i+.5)-5,y0-18,v+' %',{t:31,color:K.blanco})).join('');
 s+=`<text transform="translate(${x0-112} ${y0+L*2.5}) rotate(-90)" font-size="38" font-weight="600" text-anchor="middle" fill="${K.blanco}">Ana bloquea</text>`+dice(x0+L*5-10,y0-68,'Beto bloquea',{t:38,peso:600,color:K.blanco,ancla:'end'});
 const ma=mejorVeto(B),mb=mejorVeto(A),va=netoVeto(ma,B)>netoVeto(A,B)+1e-9,vb=netoVeto(mb,A)>netoVeto(B,A)+1e-9;
 return s+dice(500,768,va&&vb?`Ana pasaría a ${ma} % y Beto a ${mb} %`:va?`Ana pasaría a ${ma} %`:vb?`Beto pasaría a ${mb} %`:'Nadie quiere cambiar',{t:40,peso:650,color:K.blanco});
}

export const protocolos={
 alt:'Una cadena de bloques que se divide en dos y dos validadores que votan. Después, la pila de lo que cuestan tres firmas junto a la del botín; dos cuadrículas de cien dólares, los que quedan al esperar y los que quedan al salir, y una tabla de cinco por cinco con lo que bloquean dos personas.',
 inicio:{cadena:1,pilas:0,dolares:0,tabla:0,v1:0,v2:1,d:0,b:90,q:0,c:2,a:0,o:0},
 pasos:[
  {ms:2600,a:{v2:0},ventana:{v2:[.5,.9]}},
  {ms:3000,a:{cadena:0,pilas:1,d:40},ventana:{cadena:[0,.2],pilas:[.15,.35],d:[.45,1]}},
  {ms:3000,a:{pilas:0,dolares:1,q:40},ventana:{pilas:[0,.2],dolares:[.15,.35],q:[.45,1]}},
  {ms:3000,a:{dolares:0,tabla:1,a:4,o:6},ventana:{dolares:[0,.2],tabla:[.15,.35],a:[.45,.7],o:[.72,1]}}
 ],
 dibuja(E){return op(E.cadena,E.cadena>0?votos(E):'')+op(E.pilas,E.pilas>0?firmas(E):'')+op(E.dolares,E.dolares>0?salida(E):'')+op(E.tabla,E.tabla>0?vetar({a:E.a,b:E.o}):'')},
 cuenta(E,k){
  if(k===0){const [x]=votacion(Math.round(E.v1),Math.round(E.v2));return [`${x} y ${x}`,x?'es lo que cobran':'cobran. No hay punta']}
  if(k===1){const g=Math.round(E.b/10)*10-3*porFirma(Math.round(E.d));return E.pilas>.5?(g>0?[miles(g),'le quedan a quien ataca']:['Segura','porque atacar no deja nada']):null}
  if(k===2)return E.dolares>.5?[Math.round(100*umbral(Math.round(E.c*2)/2))+' %','es el riesgo desde el que conviene salir']:null;
  const t=Math.round(E.a/2)*2+Math.round(E.o/2)*2;return E.tabla>.5?[t+' %',t>=10?'La propuesta se frena':'La propuesta pasa']:null;
 },
 extremos:{0:[{v1:1,v2:1},{v1:1,v2:0},{v1:.5,v2:.5}],1:[{d:0},{d:100,b:150},{d:56},{d:100,b:30}],2:[{q:100,c:1},{q:0,c:5},{q:50,c:2}],3:[{a:8,o:8},{a:0,o:0},{a:2,o:2}]},
 alEncender(yo,el){
  const vs=[...el.querySelectorAll('[data-voto]')],NOMBRES=[['deposito','d',1,v=>'$'+v+' mil'],['botin','b',30,v=>'$'+v+' mil'],['quiebra','q',5,v=>v+' %'],['costo','c',.5,v=>'$'+v],['ana','a',2,v=>v+' %'],['beto','o',2,v=>v+' %']],barras=NOMBRES.map(([n])=>el.querySelector(`input[name=${n}]`));
  this.pinta=S=>{
   vs.forEach(b=>b.setAttribute('aria-pressed',String(Math.round(S[b.dataset.voto])===Number(b.dataset.por))));
   barras.forEach((b,i)=>{const [,q,p,di]=NOMBRES[i],n=Math.round(S[q]/p)*p,t=di(n);if(document.activeElement!==b&&Number(b.value)!==n)b.value=n;if(b.nextElementSibling.value!==t)b.nextElementSibling.value=t});
  };
  vs.forEach(b=>b.addEventListener('click',()=>yo.pon({[b.dataset.voto]:Number(b.dataset.por)},700)));
  barras.forEach((b,i)=>b.addEventListener('input',()=>yo.pon({[NOMBRES[i][1]]:Number(b.value)},180)));
 }
};
