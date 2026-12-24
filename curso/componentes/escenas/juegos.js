// Capítulo 2. Del dilema en una tabla al dilema en piezas.
import {C,lamina,caja,corriente,cable,asoma,texto,fuerte,letra,letraBorde,marco,op,fase,pulso,turno,cual,mezcla,entre,rect,si,valor,barra,elige,cifra,pesos,puntaDer,flecha,veces,trazo} from '../dibujo.js';
import {escena} from '../guion.js';
import {tabla,celdas,DILEMA,MULTA,ACC,demanda,seVenden,quietos} from './comun.js';

// ---------- 2.1 La tabla ----------
const cual2=(M,i,j)=>{const [a,b]=quietos(M,i,j);return a&&b?'Nadie gana si cambia por su cuenta.':!a&&!b?'A las dos personas les conviene cambiar.':a?'A $J_2$ le conviene cambiar.':'A $J_1$ le conviene cambiar.'};
const Jt=n=>`J<sub>${n}</sub>`;
const comparacion=(x,titulo,otro,ops,k,o)=>{
 const m=Math.min(...ops);
 return op(o,texto(x+92,58,titulo,C.grafito,15)+texto(x+92,78,otro,C.tinta,15)+ops.map((v,i)=>{
  const Y=104+i*82;
  return rect(x,Y,184,66,k===i?C.Ys:C.caja,k===i?C.Y:C.linea,k===i?2.4:1.3,9)+texto(x+14,Y+22,ACC[i],C.tinta,15,'start')+(v?veces(v,q=>rect(x+14+q*30,Y+34,24,18,C.R,'none',0,4)).join(''):texto(x+14,Y+49,'sale libre',C.St,15,'start'))+(v===m?si(x+162,Y+22,11):'');
 }).join(''));
};
// Recorre las cuatro casillas, un cuarto del paso en cada una.
const casilla=u=>Math.min(3,Math.floor(u*4));
export const dilema=escena({
 forma:'dos',tam:[[430,300],[430,300]],
 controles:[elige('a1','J<sub>1</sub>',ACC,'Y'),elige('a2','J<sub>2</sub>',ACC,'Y')],
 inicio:{a1:[1,0],a2:[1,0],f1:[0,0],f2:[0,0],verde:0,raya:0,otra:0,mira:[1,1]},
 libre:{f1:[1,1],f2:[1,1],verde:0,raya:1,otra:0,mira:[1,1]},cartel:3,ajuste:{a1:[1,0],a2:[1,0],mira:[1,1]},
 zonas:celdas(112,70,146,92),
 pasos:[
  {ms:4200,a:{mira:[.25,.25],a1:u=>casilla(u)>1?[0,1]:[1,0],a2:u=>casilla(u)%2?[0,1]:[1,0]},ventana:{mira:[0,.2]}},
  {ms:2000,a:{a1:()=>[1,0],a2:()=>[1,0],mira:[1,.12],f1:[1,0],raya:1},ventana:{f1:[.45,1]}},
  {ms:2000,a:{a2:[0,1],f1:[1,1]},ventana:{a2:[0,.35],f1:[.5,1]}},
  {ms:2600,a:{a1:u=>u<.5?[1,0]:[0,1],a2:()=>[1,0],mira:[.12,1],f2:[1,1]}},
  {ms:1800,a:{a1:[0,1],a2:[0,1],mira:[1,1],verde:1}},
  {ms:1800,a:{otra:1,f1:[.25,.25],f2:[.25,.25]}}
 ],
 dibuja({a1,a2,f1,f2,verde,raya,otra,mira}){
  const i=cual(a1),j=cual(a2),M=DILEMA;
  const A=tabla(M,{a1,a2,f1,f2,raya,verde,otra:[0,0],oOtra:otra})+op(otra,texto(258,276,'−1 para cada quien era mejor que −2',C.Pt,16));
  const B=comparacion(14,'J₁ compara',`si J₂ ${ACC[j]}`,[-M[0][j][0],-M[1][j][0]],i,mira[0])+comparacion(230,'J₂ compara',`si J₁ ${ACC[i]}`,[-M[i][0][1],-M[i][1][1]],j,mira[1]);
  return [lamina('',A,{w:430,h:300,desc:'Tabla de pagos del dilema del prisionero'}),lamina('Años de cárcel con cada opción',B,{w:430,h:300})];
 },
 lee({a1,a2}){const i=cual(a1),j=cual(a2),[p,q]=DILEMA[i][j];return `${Jt(1)} recibe <b>${cifra(p)}</b> y ${Jt(2)} recibe <b>${cifra(q)}</b>. ${cual2(DILEMA,i,j).replace(/\$J_(\d)\$/g,(_,n)=>Jt(n))}`},
 meta:({a1,a2})=>cual(a1)===1&&cual(a2)===1
});

// ---------- 2.2 La tabla crece, las piezas se repiten ----------
const mil=n=>String(n).replace(/\B(?=(\d{3})+$)/g,',');
// n crece de forma continua: los renglones nuevos de la tabla y la caja nueva asoman poco a poco.
export const crece=escena({
 forma:'dos',tam:[[420,310],[420,310]],
 controles:[barra('n','Personas que juegan',2,12,1,'Y')],
 inicio:{n:2,lee:0,izq:1,der:.25},libre:{lee:1,izq:1,der:1},cartel:3,ajuste:{der:1,n:6},
 pasos:[
  {ms:1900,a:{lee:u=>u}},
  {ms:1500,a:{n:3}},
  {ms:2600,a:{n:6}},
  {ms:3000,a:{n:10}},
  {ms:1800,a:{der:1,izq:.3}}
 ],
 dibuja({n,lee,izq,der}){
  const k=Math.max(2,Math.round(n)),a=Math.max(2,Math.floor(n+1e-6)),f=Math.max(0,n-a),x=70,y=44,w=280,h=190;
  const cols=m=>2**Math.ceil(m/2),filas=m=>2**Math.floor(m/2),grueso=m=>m<6?2:m<9?1:.55,g=mezcla(grueso(a),grueso(a+1),f);
  let L=rect(x,y,w,h,C.Rs,C.R,2,k<6?6:2),viejas='',nuevas='';
  const c=cols(a),r=filas(a),C2=cols(a+1),R2=filas(a+1);
  for(let i=1;i<c;i++)viejas+=`M${(x+w*i/c).toFixed(2)} ${y}V${y+h}`;for(let i=1;i<r;i++)viejas+=`M${x} ${(y+h*i/r).toFixed(2)}H${x+w}`;
  if(f>0){if(C2>c)for(let i=1;i<C2;i+=2)nuevas+=`M${(x+w*i/C2).toFixed(2)} ${y}V${y+h}`;if(R2>r)for(let i=1;i<R2;i+=2)nuevas+=`M${x} ${(y+h*i/R2).toFixed(2)}H${x+w}`}
  L+=trazo(viejas,C.R,g)+(nuevas?op(f,trazo(nuevas,C.R,g)):'');
  L+=op(1-(n-2)*2.5,DILEMA.flat().map(([p,q],i)=>op(turno(lee,i,4)*.9,rect(x+w*(i%2)/2+5,y+h*(i>>1)/2+5,w/2-10,h/2-10,C.caja,C.R,2.6,6))+fuerte(x+w*(i%2)/2+w/4,y+h*(i>>1)/2+h/4+7,`${cifra(p)}, ${cifra(q)}`,C.Rt,19)).join(''));
  L+=fuerte(210,264,`${mil(2**k)} casillas`,C.tinta,20)+texto(210,290,`${mil(k*2**k)} números por escribir`,C.grafito,16);
  // Cada jugador es la misma caja. Lo único propio del juego es la caja de pagos.
  const alto=Math.min(34,(214-(n-1)*4)/n),paso=alto+4,y0=140-(n*paso-4)/2;
  let R=puntaDer(262,34,74,212,26);
  for(let i=0;i<Math.ceil(n-1e-6);i++){
   const Y=y0+i*paso,m=Y+alto/2,e=Math.min(1,alto/24);
   R+=op(i<a?1:f,cable('Y',[[148,m-alto*.18],[262,m-alto*.18]],{g:1+1.6*e})+cable('R',[[262,m+alto*.2],[148,m+alto*.2]],{g:1+1.6*e})+rect(76,Y,72,alto,C.caja,C.borde,1.6,Math.min(7,alto*.3))+op((alto-14)/3,letra(112,m+6,'J_'+(i+1),C.tinta,Math.min(20,alto*.72))));
  }
  R+=letra(294,147,'U',C.tinta,30)+fuerte(210,282,`${k} cajas iguales y una de pagos`,C.tinta,18);
  return [lamina('Todo en una tabla',op(.25+.75*izq,L),{w:420,h:310}),lamina('Todo en piezas',op(.2+.8*der,R),{w:420,h:310})];
 },
 lee({n}){const k=Math.round(n);return `Con ${k} personas y dos opciones cada una hay <b>${mil(2**k)}</b> finales posibles. En piezas son <b>${k+1}</b> cajas, y ${k} de ellas son la misma.`},
 meta:({n})=>Math.round(n)===10
});

// ---------- 2.3 Una caja que habla en las dos direcciones ----------
export const bidireccional=escena({
 tam:[560,290,12],
 controles:[barra('x','Costo por taza <span class="tX">X</span>',0,8,1,'X',pesos),barra('D','Clientes de la zona <span class="tR">R</span>',12,40,1,'R')],
 inicio:{t:0,x:2,D:29,flujo:0,falta:0},libre:{t:4.7,flujo:1,falta:0},cartel:4,
 accion:{nombre:'Un día completo',clave:'t',de:0,hasta:4.7,ms:4700,sola:true},
 pasos:[
  {ms:1400,a:{t:1}},
  {ms:1800,a:{t:2.3}},
  {ms:1500,a:{t:3.3}},
  {ms:1900,a:{t:4.7}},
  {ms:1400,a:{flujo:1}},
  {ms:1400,a:{falta:1}}
 ],
 dibuja({t,x,D,flujo,falta}){
  const c=Math.round(x),y=c+4,r=demanda(y,Math.round(D)),a=124,b=196,X0=70,X1=490,L=208,R=352;
  const [ab,ar]=corriente(t,[
   {T:'X',ps:[[X0,a],[L,a]],a:0,b:1,v:pesos(c)},{T:'Y',ps:[[R,a],[X1,a]],a:1.25,b:2.2,v:pesos(y)},
   {T:'R',ps:[[X1,b],[R,b]],a:2.4,b:3.3,v:r},{T:'S',ps:[[L,b],[X0,b]],a:3.6,b:4.6,v:r}]);
  let s=caja(L,88,R-L,144,{brillo:Math.max(pulso(t,1,1.4),pulso(t,3.3,3.75)),color:t<2.3?'Y':'S'})+letra(280,176,'G',C.tinta,50);
  s+=ab+letra(X0-22,a+8,'X',C.X,27)+letra(X0-22,b+8,'S',C.S,27)+letra(X1+22,a+8,'Y',C.Y,27)+letra(X1+22,b+8,'R',C.R,27);
  const v=(T,q,w,x,y,k)=>op(k,valor(x,y,w,T));
  s+=v('X',0,'costo '+pesos(c),138,a-22,1)+v('Y',0,'precio '+pesos(y),422,a-22,fase(t,2.12,2.28))+v('R',0,r+(r===1?' taza':' tazas'),422,b+24,fase(t,2.35,2.5))+v('S',0,'pedido '+r,138,b+24,fase(t,4.52,4.68));
  // La flecha de arriba se va antes de que lleguen los dos cables que faltan.
  s+=op(asoma(flujo,.18)*(1-entre(falta*2.4)),flecha(150,50,410,50,C.suave)+texto(280,40,'hacia adelante',C.grafito,15))+op(asoma(flujo,.18),flecha(410,262,150,262,C.suave)+texto(280,284,'hacia atrás',C.grafito,15)+texto(70,284,'pasado',C.grafito,15)+texto(490,284,'futuro',C.grafito,15));
  s+=op(entre(falta*2-1),cable('P',[[252,22],[252,88]],{guion:'7 6'})+cable('Q',[[308,88],[308,22]],{guion:'7 6'})+fuerte(280,64,'?',C.tinta,26)+letra(228,36,'P',C.P,24)+letra(332,36,'Q',C.Q,24));
  return [lamina('',s+ar,{w:560,h:290,y:12,desc:'Una cafetería como caja con dos cables hacia adelante y dos hacia atrás'})];
 },
 lee({x,D}){const c=Math.round(x),y=c+4,r=demanda(y,Math.round(D));return `A ${pesos(y)} la taza ${seVenden(r)}. ${r?`El proveedor recibe un pedido de <b>${r}</b>.`:'El proveedor se entera porque no le piden nada.'}`},
 meta:({x,D})=>demanda(Math.round(x)+4,Math.round(D))===0
});

// ---------- 2.4 El dilema en tres piezas ----------
const LEYES=[DILEMA,MULTA];
export const piezas=escena({
 tam:[600,338,16],
 controles:[elige('a1','J<sub>1</sub>',ACC,'Y'),elige('a2','J<sub>2</sub>',ACC,'Y'),elige('U','Pieza U',['La ley de siempre','Con multa por confesar'],'R')],
 inicio:{t:0,j:0,par:0,a1:[0,1],a2:[1,0],U:[1,0]},libre:{t:3.2,j:1,par:1},cartel:4,
 accion:{nombre:'Jugar otra vez',clave:'t',de:0,hasta:3.2,ms:3300,sola:true},
 pasos:[
  {ms:1500,a:{j:.25}},
  {ms:1400,a:{par:1,j:.5}},
  {ms:1200,a:{j:1}},
  {ms:1900,a:{t:1.4}},
  {ms:2000,a:{t:3.2}},
  {ms:4400,a:{U:[0,1],t:u=>u<.25?0:3.2*(u-.25)/.75},ventana:{U:[0,.25]}}
 ],
 dibuja({t,j,par,a1,a2,U}){
  const i=cual(a1),k=cual(a2),M=LEYES[cual(U)],[p,q]=M[i][k],d=(1-j)*70,bx=108-d*.2,ux=402+d*.6,w=112,h=88,y1=62,y2=192;
  const [ab,ar]=corriente(t,[
   {T:'Y',ps:[[bx+w,y1+28],[ux,y1+28]],a:0,b:1.2,v:ACC[i],t:15},{T:'Y',ps:[[bx+w,y2+28],[ux,y2+28]],a:0,b:1.2,v:ACC[k],t:15},
   {T:'R',ps:[[ux,y1+62],[bx+w,y1+62]],a:1.5,b:2.7,v:cifra(p)},{T:'R',ps:[[ux,y2+62],[bx+w,y2+62]],a:1.5,b:2.7,v:cifra(q)}]);
  const cae=fase(t,1.18,1.36);
  let s=op(par,marco(bx-24,y1-26,w+48,h*2+94))+op(par,`<g>${letra(bx+w/2-22,y2+h+52,'J_1',C.grafito,19)}${texto(bx+w/2,y2+h+51,'⊗',C.grafito,18)}${letra(bx+w/2+22,y2+h+52,'J_2',C.grafito,19)}</g>`);
  s+=caja(bx,y1,w,h,{brillo:pulso(t,2.66,2.94),color:'R'})+letra(bx+w/2,y1+54,'J_1',C.tinta,32)+caja(bx,y2,w,h,{brillo:pulso(t,2.66,2.94),color:'R'})+letra(bx+w/2,y2+54,'J_2',C.tinta,32);
  s+=puntaDer(ux,y1-12,132,h*2+66,34,{brillo:Math.max(pulso(t,1.18,1.7),U[1]*.35),color:'R'})+letra(ux+52,y1+34,'U',C.tinta,34);
  // La pieza U lleva adentro su tablita. La casilla se enciende cuando ya llegaron las dos jugadas.
  for(let a=0;a<2;a++)for(let b=0;b<2;b++){const X=ux+12+b*47,Y=y1+64+a*36,on=a===i&&b===k;s+=rect(X,Y,45,33,C.niebla,C.linea,1,5)+(on?op(cae,rect(X,Y,45,33,C.Rs,C.R,2,5)):'')+LEYES.map((L,z)=>op(U[z],texto(X+22.5,Y+22,L[a][b].map(v=>cifra(v)).join(','),C.Rt,13,'middle',on&&cae>.5?'font-weight="700"':''))).join('')}
  const m=(bx+w+ux)/2;
  s+=ab+letraBorde(m,y1+18,'Y_1',C.Y,20)+letraBorde(m,y1+84,'R_1',C.R,20)+letraBorde(m,y2+18,'Y_2',C.Y,20)+letraBorde(m,y2+84,'R_2',C.R,20);
  s+=op(fase(t,2.6,2.75),valor(bx+w/2,y1-10,cifra(p),'R')+valor(bx+w/2,y2-10,cifra(q),'R'));
  return [lamina('',s+ar,{w:600,h:338,y:16,desc:'Dos jugadores en paralelo conectados a la caja de pagos'})];
 },
 lee({a1,a2,U}){const M=LEYES[cual(U)],i=cual(a1),k=cual(a2),[p,q]=M[i][k];return `La pieza U regresa <b>${cifra(p)}</b> a ${Jt(1)} y <b>${cifra(q)}</b> a ${Jt(2)}. ${cual2(M,i,k).replace(/\$J_(\d)\$/g,(_,n)=>Jt(n))}`},
 meta:({a1,a2,U})=>cual(U)===1&&quietos(MULTA,cual(a1),cual(a2)).every(Boolean)
});
