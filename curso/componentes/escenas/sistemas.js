// Capítulo 1. Cajas, cables y tipos.
import {C,lamina,caja,corriente,cable,asoma,texto,fuerte,rotulo,marco,op,fase,pulso,turno,suave,entre,cual,mezcla,rect,punto,si,no,valor,barra,elige,cifra,flecha} from '../dibujo.js';
import {escena} from '../guion.js';

const sig=v=>typeof v==='number'?cifra(v):v;
// ---------- 1.1 Una caja que transforma ----------
const PROC=[['Sumar 1',n=>n+1,n=>`${sig(n)} + 1`],['Doblar',n=>2*n,n=>`2 × ${sig(n)}`],['Cambiar signo',n=>-n,n=>`−(${sig(n)})`]];
export const procesos=escena({
 tam:[520,290],
 controles:[barra('n','Número que entra',-10,50,1,'Z'),elige('f','Proceso',PROC.map(p=>p[0]))],
 inicio:{t:0,n:41,f:[1,0,0],ciega:0},
 libre:{t:2.4,ciega:0},cartel:2,
 accion:{nombre:'Enviar otra vez',clave:'t',de:0,hasta:2.4,ms:2300,sola:true},
 pasos:[
  {ms:1300,a:{t:1}},
  {ms:700,a:{t:1.25}},
  {ms:1300,a:{t:2.4}},
  {ms:3000,a:{n:()=>7,t:u=>2.4*u}},
  {ms:3400,a:{n:()=>7,f:[0,1,0],t:u=>u<.2?0:2.4*(u-.2)/.8},ventana:{f:[0,.18]}},
  {ms:2200,a:{ciega:1}}
 ],
 dibuja({t,n,f,ciega}){
  const v=Math.round(n),k=cual(f),y=mezcla(136,108,ciega),s=PROC[k][1](v),dentro=pulso(t,1,1.46);
  const [ab,ar]=corriente(t,[{T:'Z',ps:[[36,y],[172,y]],a:0,b:1,v:sig(v),t:18},{T:'Z',ps:[[348,y],[484,y]],a:1.4,b:2.4,v:sig(s),t:18}]);
  let c=caja(172,y-54,176,108,{brillo:Math.max(dentro,ciega*.5),color:'Z'});
  c+=PROC.map((p,i)=>op(f[i],fuerte(260,y+mezcla(7,-6,dentro),p[0],C.tinta,21))).join('')+op(dentro,texto(260,y+24,PROC[k][2](v),C.Zt,18));
  c+=op(ciega,rect(172,y-54,176,108,C.tinta,C.borde,2,9)+fuerte(260,y+12,'?',C.papel,36));
  c+=ab+rotulo(98,y-14,'número',C.Zt,15)+rotulo(422,y-14,'número',C.Zt,15);
  c+=op(1-ciega,texto(98,y+46,sig(v),C.grafito,28))+op((1-ciega)*fase(t,2.28,2.4),texto(422,y+46,sig(s),C.grafito,28))+op(1-ciega*2,texto(260,280,'Lo que pasa adentro importa menos que los cables',C.grafito,16));
  // Por fuera solo queda la tabla de lo que entra y lo que sale.
  const ej=[-3,0,7,41];
  c+=op(ciega,ej.map((e,i)=>{const x=80+i*120;return rect(x-48,206,96,58,C.niebla,'none',0,8)+texto(x,230,'entra '+sig(e),C.grafito,15)+fuerte(x,253,'sale '+sig(PROC[k][1](e)),C.Zt,16)}).join(''));
  return [lamina('Un sistema abierto',c+ar,{w:520,h:290,desc:'Una caja con un cable de entrada y otro de salida'})];
 },
 lee({n,f}){const v=Math.round(n),k=cual(f),s=PROC[k][1](v);return `Entra <b>${sig(v)}</b> y sale <b>${sig(s)}</b>. ${v===s?'Esta vez el proceso dejó el número como estaba.':'El cable de salida no recuerda cómo se calculó.'}`},
 meta:({n,f})=>{const v=Math.round(n);return PROC[cual(f)][1](v)===v}
});

// ---------- 1.2 Conectar ----------
const CAJAS=[['Sumar 1',n=>n+1],['Doblar',n=>2*n],['Cambiar signo',n=>-n],['Sumar 0',n=>n]];
const pista=(y,i,j,n,t,{junta=1,o=1,recta=0}={})=>{
 // Sumar 0 no hace nada: su caja se vuelve un cable derecho, y al cable que llega se le va la flecha.
 const d=(1-junta)*46,xa=112-d,xb=322+d,F=CAJAS[i],G=CAJAS[j],a=F[1](n),b=G[1](a),llega=F=>F[0]==='Sumar 0'?1-recta:1;
 const [ab,ar]=corriente(t,[
  {T:'Z',ps:[[18-d*.2,y],[xa,y]],a:0,b:.9,v:sig(n),flecha:llega(F)},
  {T:'Z',ps:[[xa+126,y],[xb,y]],a:1.05,b:1.95,v:sig(a),tenue:junta>.9?.26:.12,flecha:llega(G)},
  {T:'Z',ps:[[xb+126,y],[542+d*.2,y]],a:2.1,b:3,v:sig(b)}]);
 const una=(x,F,br)=>F[0]==='Sumar 0'&&recta>.01?op(1-recta,caja(x,y-30,126,60,{nombre:F[0],brillo:br,color:'Z'}))+op(recta,cable('Z',[[x-2,y],[x+128,y]],{flecha:false})+marco(x+6,y-24,114,48)):caja(x,y-30,126,60,{nombre:F[0],t:F[0].length>9?15:17,brillo:br,color:'Z'});
 return op(o,una(xa,F,pulso(t,.9,1.1))+una(xb,G,pulso(t,1.95,2.15))+ab+valor(60-d*.35,y-22,sig(n),'Z',{t:17})+op(fase(t,2.82,3),valor(500,y-22,sig(b),'Z',{t:17}))+ar);
};
export const componer=escena({
 tam:[560,246,22],
 controles:[barra('n','Número que entra',-5,40,1,'Z'),elige('f','Primera caja',CAJAS.map(c=>c[0])),elige('g','Segunda caja',CAJAS.map(c=>c[0]))],
 inicio:{t:0,n:40,f:[1,0,0,0],g:[1,0,0,0],junta:0,cierra:0,otra:0,recta:0},
 libre:{t:3,junta:1,cierra:0,otra:1,recta:1},cartel:3,
 accion:{nombre:'Enviar otra vez',clave:'t',de:0,hasta:3,ms:3000,sola:true},
 pasos:[
  {ms:1300,a:{junta:1}},
  {ms:3300,a:{t:3}},
  {ms:1900,a:{cierra:1}},
  {ms:4200,a:{cierra:0,otra:1,n:()=>3,g:[0,1,0,0],t:u=>u<.2?0:3*(u-.2)/.8},ventana:{cierra:[0,.1],otra:[.1,.2],g:[0,.1]}},
  {ms:3800,a:{f:[0,0,0,1],g:[1,0,0,0],n:()=>5,recta:1,t:u=>u<.3?0:3*(u-.3)/.7},ventana:{f:[0,.12],g:[0,.12],recta:[.12,.3]}}
 ],
 dibuja({t,n,f,g,junta,cierra,otra,recta}){
  const v=Math.round(n),i=cual(f),j=cual(g),y1=84,y2=192;
  let c=op(cierra,marco(96,y1-48,370,96,{color:C.tinta}))+pista(y1,i,j,v,t,{junta,recta});
  c+=op(cierra,fuerte(280,153,'=',C.tinta,28)+cable('Z',[[18,y2],[206,y2]])+cable('Z',[[354,y2],[542,y2]])+caja(206,y2-28,148,56,{nombre:'Sumar 2',brillo:.6,color:'Z'}));
  // La fila de abajo se asoma desde el principio, quieta. Deja su lugar mientras se ve la caja que las junta.
  c+=pista(y2,j,i,v,otra>0?t:0,{o:asoma(otra)*(1-entre(cierra*5)),recta});
  if(otra>.01){
   const a=CAJAS[j][1](CAJAS[i][1](v)),b=CAJAS[i][1](CAJAS[j][1](v)),fin=fase(t,2.86,3);
   c+=op(otra*fin,a===b?fuerte(500,132,'=',C.St,28):fuerte(500,132,'≠',C.Qt,28));
  }
  c+=op(otra*2-1,texto(280,253,'Arriba un orden, abajo el otro',C.grafito,16));
  return [lamina('',c,{w:560,h:246,y:22,desc:'Dos cajas conectadas en fila'})];
 },
 lee({n,f,g}){
  const v=Math.round(n),F=CAJAS[cual(f)],G=CAJAS[cual(g)],a=G[1](F[1](v)),b=F[1](G[1](v));
  return `${F[0]} y luego ${G[0]} da <b>${sig(a)}</b>. En el otro orden da <b>${sig(b)}</b>.`;
 },
 meta:({f,g})=>[cual(f),cual(g)].sort().join()==='1,2'
});

// ---------- 1.3 Los cables tienen tipo ----------
const F3=[
 {n:'Contar letras',de:'T',a:'Z',f:s=>s.length},
 {n:'Escribir',de:'Z',a:'T',f:v=>`«${v}»`},
 {n:'Sumar 1',de:'Z',a:'Z',f:v=>v+1},
 {n:'Gritar',de:'T',a:'T',f:s=>s.toUpperCase()+'!'}];
const nombreTipo={T:'texto',Z:'número'};
const enchufe=(x,y,T,macho,o=1)=>op(o,T==='Z'?punto(x,y,11,macho?C.Z:C.caja,C.Z,3):rect(x-10,y-10,20,20,macho?C.T:C.caja,C.T,3,3));
// El reloj empieza en −1: hasta 0 las cajas se acercan y de ahí en adelante corre el valor.
export const tipos=escena({
 tam:[560,158,76],
 controles:[elige('f','Primera caja',F3.map(c=>c.n)),elige('g','Segunda caja',F3.map(c=>c.n))],
 inicio:{t:-1,f:[1,0,0,0],g:[0,0,1,0],mira:0,auto:0},
 libre:{t:3,mira:1,auto:0},cartel:1,
 accion:{nombre:'Conectar',clave:'t',de:-1,hasta:3,ms:3600,sola:'entera'},
 pasos:[
  {ms:2000,a:{mira:u=>u}},
  {ms:4200,a:{t:3}},
  {ms:2600,a:{t:u=>u<.4?-suave(u/.4):-1+suave((u-.45)/.4),g:[0,0,0,1]},ventana:{g:[.15,.4]}},
  {ms:1800,a:{auto:1}},
  {ms:4600,a:{auto:0,g:[0,1,0,0],t:u=>u<.15?-1:-1+4*(u-.15)/.85},ventana:{auto:[0,.12],g:[0,.12]}}
 ],
 dibuja({t,f,g,mira,auto}){
  const A=F3[cual(f)],B=F3[cual(g)],va=A.de==='T'?'hola':4,bien=A.a===B.de,y=128;
  // Si los tipos no coinciden, las cajas topan antes de tocarse.
  const j=suave(entre(t+1))*(bien?1:.82),d=(1-j)*22,xa=88-d,xb=330+d,m=A.f(va),z=bien?B.f(m):'',une=bien?fase(j,.8,1):0,tt=bien?t:0;
  const [ab,ar]=corriente(tt,[
   {T:A.de,ps:[[8,y],[xa-10,y]],a:0,b:.9,v:sig(va),flecha:false},
   {T:A.a,ps:[[xa+152,y],[mezcla(xa+186,xb-10,une),y]],a:1.05,b:1.95,v:sig(m),flecha:false},
   {T:B.a,ps:[[xb+142,y],[552,y]],a:2.1,b:3,v:sig(z)}],{tenue:.9});
  let c=caja(xa,y-34,142,68,{nombre:A.n,brillo:pulso(tt,.9,1.1),color:A.a})+caja(xb,y-34,142,68,{nombre:B.n,brillo:pulso(tt,1.95,2.15),color:B.a});
  const aro=(x,T,k)=>op(k,T==='Z'?punto(x,y,19,'none',C.Z,2.6):rect(x-18,y-18,36,36,'none',C.T,2.6,6));
  c+=ab+enchufe(xa,y,A.de,false)+enchufe(xa+152,y,A.a,true)+enchufe(xb,y,B.de,false)+op(une,enchufe(xb,y,B.de,true));
  c+=aro(xa,A.de,turno(mira,0,2))+aro(xa+152,A.a,turno(mira,1,2));
  c+=rotulo(xa/2-3,y-20,nombreTipo[A.de],C[A.de+'t'],15)+rotulo((xa+152+Math.max(xb,xa+216))/2+4,y-20,nombreTipo[A.a],C[A.a+'t'],15)+rotulo(xb-12,y+30,'pide '+nombreTipo[B.de],C[B.de+'t'],14,'end')+rotulo((xb+142+552)/2+2,y-20,nombreTipo[B.a],C[B.a+'t'],15);
  const dicho=bien?'Los tipos coinciden':`Sale ${nombreTipo[A.a]}, pero la otra caja pide ${nombreTipo[B.de]}`;
  c+=op(fase(t,-.3,0),(bien?si:no)(272-dicho.length*3.8,205,12)+fuerte(294,211,dicho,bien?C.St:C.Qt,17));
  c+=op(fase(tt,2.82,3),valor(520,y+38,sig(z),B.a,{t:16}))+ar;
  // El auto de las diapositivas: el tanque acepta más de lo que el motor soporta.
  const au=caja(30,y-28,92,56,{nombre:'agua'})+flecha(122,y,190,y)+caja(190,y-34,150,68,{nombre:'tanque',sub:'acepta: líquido'})+flecha(340,y,408,y)+caja(408,y-34,140,68,{nombre:'motor',sub:'pide: gasolina'})+si(156,y-22,12)+no(374,y-22,12)+fuerte(280,211,'El tanque dejó pasar algo que el motor no aguanta',C.tinta,17);
  return [lamina('',op(1-auto,c)+op(auto,au),{w:560,h:158,y:76,desc:'Dos cajas con conectores de texto y de número'})];
 },
 lee({f,g}){
  const A=F3[cual(f)],B=F3[cual(g)];
  return A.a===B.de?`Juntas forman una caja de ${nombreTipo[A.de]} a ${nombreTipo[B.a]}. Con ${A.de==='T'?'«hola»':'4'} sale <b>${sig(B.f(A.f(A.de==='T'?'hola':4)))}</b>.`:`${A.n} entrega ${nombreTipo[A.a]} y ${B.n} necesita ${nombreTipo[B.de]}. Haskell rechaza el programa antes de correrlo.`;
 },
 meta:({f,g})=>cual(f)===0&&cual(g)===1
});
