// Capítulo 1. Cajas, cables y tipos.
import {C,lamina,caja,corriente,cable,texto,fuerte,rotulo,codigo,marco,op,fase,pulso,cual,uno,mezcla,rect,punto,si,no,valor,barra,elige,cifra,ancho,mover,flecha} from '../dibujo.js';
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
  {ms:1500,a:{t:1}},
  {ms:1100,a:{t:1.4}},
  {ms:1400,a:{t:2.4}},
  {ms:3000,a:{n:()=>7,t:u=>2.4*u}},
  {ms:3400,a:{n:()=>7,f:[0,1,0],t:u=>u<.2?0:2.4*(u-.2)/.8},ventana:{f:[0,.18]}},
  {ms:2200,a:{ciega:1}}
 ],
 dibuja({t,n,f,ciega}){
  const v=Math.round(n),k=cual(f),y=mezcla(136,108,ciega),s=PROC[k][1](v),dentro=pulso(t,.98,1.46);
  const [ab,ar]=corriente(t,[{T:'Z',ps:[[36,y],[172,y]],a:0,b:1,v:sig(v),t:18},{T:'Z',ps:[[348,y],[484,y]],a:1.4,b:2.4,v:sig(s),t:18}]);
  const o1=1,o2=fase(t,2.3,2.4);
  let c=caja(172,y-54,176,108,{brillo:Math.max(dentro,ciega*.5),color:'Z',f:ciega>.5?C.tinta:''});
  c+=op(1-ciega,PROC.map((p,i)=>op(f[i],fuerte(260,y+(dentro>.05?-6:7),p[0],C.tinta,21))).join('')+op(dentro,texto(260,y+24,PROC[k][2](v),C.Zt,18)));
  c+=op(ciega,fuerte(260,y+12,'?',C.papel,36));
  c+=ab+rotulo(98,y-14,'número',C.Zt,15)+rotulo(422,y-14,'número',C.Zt,15);
  c+=op((1-ciega)*o1,texto(98,y+46,sig(v),C.grafito,28))+op((1-ciega)*o2,texto(422,y+46,sig(s),C.grafito,28));
  // Por fuera solo queda la tabla de lo que entra y lo que sale.
  const ej=[-3,0,7,41];
  c+=op(ciega,ej.map((e,i)=>{const x=80+i*120;return rect(x-48,206,96,58,C.niebla,'none',0,8)+texto(x,230,'entra '+sig(e),C.grafito,15)+fuerte(x,253,'sale '+sig(PROC[k][1](e)),C.Zt,16)}).join(''));
  return [lamina('Un sistema abierto',c,{w:520,h:290,pie:ciega>.05?'':'Lo que pasa adentro importa menos que los cables'})];
 },
 lee({n,f}){const v=Math.round(n),k=cual(f),s=PROC[k][1](v);return `Entra <b>${sig(v)}</b> y sale <b>${sig(s)}</b>. ${v===s?'Esta vez el proceso dejó el número como estaba.':'El cable de salida no recuerda cómo se calculó.'}`},
 meta:({n,f})=>{const v=Math.round(n);return PROC[cual(f)][1](v)===v}
});

// ---------- 1.2 Conectar ----------
const CAJAS=[['Sumar 1',n=>n+1],['Doblar',n=>2*n],['Cambiar signo',n=>-n],['Sumar 0',n=>n]];
const pista=(y,i,j,n,t,{junta=1,o=1,recta=0}={})=>{
 const d=(1-junta)*46,xa=112-d,xb=322+d,F=CAJAS[i],G=CAJAS[j],a=F[1](n),b=G[1](a);
 const [ab,ar]=corriente(t,[
  {T:'Z',ps:[[18-d*.2,y],[xa,y]],a:0,b:.9,v:sig(n)},
  {T:'Z',ps:[[xa+126,y],[xb,y]],a:1.05,b:1.95,v:sig(a),tenue:junta>.9?.26:.12},
  {T:'Z',ps:[[xb+126,y],[542+d*.2,y]],a:2.1,b:3,v:sig(b)}]);
 const una=(x,F,br)=>F[0]==='Sumar 0'&&recta>.01?op(1-recta,caja(x,y-30,126,60,{nombre:F[0],brillo:br,color:'Z'}))+op(recta,cable('Z',[[x-2,y],[x+128,y]],{flecha:false})+marco(x+6,y-24,114,48)):caja(x,y-30,126,60,{nombre:F[0],t:F[0].length>9?15:17,brillo:br,color:'Z'});
 return op(o,una(xa,F,pulso(t,.85,1.1))+una(xb,G,pulso(t,1.9,2.15))+ab+op(fase(t,2.95,3),valor(500,y-22,sig(b),'Z',{t:17}))+ar);
};
export const componer=escena({
 tam:[560,322],
 controles:[barra('n','Número que entra',-5,20,1,'Z'),elige('f','Primera caja',CAJAS.map(c=>c[0])),elige('g','Segunda caja',CAJAS.map(c=>c[0]))],
 inicio:{t:0,n:40,f:[1,0,0,0],g:[1,0,0,0],junta:0,cierra:0,otra:0,recta:0},
 libre:{t:3,junta:1,cierra:0,otra:1,recta:1},cartel:3,
 accion:{nombre:'Enviar otra vez',clave:'t',de:0,hasta:3,ms:3000,sola:true},
 pasos:[
  {ms:1300,a:{junta:1}},
  {ms:3300,a:{t:3}},
  {ms:1900,a:{cierra:1}},
  {ms:4200,a:{cierra:0,otra:1,n:()=>3,g:[0,1,0,0],t:u=>u<.2?0:3*(u-.2)/.8},ventana:{cierra:[0,.15],otra:[.05,.2],g:[0,.15]}},
  {ms:3800,a:{f:[0,0,0,1],g:[1,0,0,0],n:()=>5,recta:1,t:u=>u<.3?0:3*(u-.3)/.7},ventana:{f:[0,.12],g:[0,.12],recta:[.12,.3]}}
 ],
 dibuja({t,n,f,g,junta,cierra,otra,recta}){
  const v=Math.round(n),i=cual(f),j=cual(g),y1=92,y2=236;
  let c=op(cierra,marco(96,y1-48,370,96,{color:C.tinta}))+pista(y1,i,j,v,t,{junta,recta});
  c+=op(cierra,fuerte(280,172,'=',C.tinta,28)+cable('Z',[[18,y2],[206,y2]])+cable('Z',[[354,y2],[542,y2]])+caja(206,y2-34,148,68,{nombre:'Sumar 2',brillo:.6,color:'Z'}));
  if(otra>.01){
   const a=CAJAS[j][1](CAJAS[i][1](v)),b=CAJAS[i][1](CAJAS[j][1](v)),fin=fase(t,2.95,3);
   c+=pista(y2,j,i,v,t,{o:otra,recta})+op(otra*fin,a===b?fuerte(500,170,'=',C.St,28):fuerte(500,170,'≠',C.Qt,28));
  }
  return [lamina('Primero una, luego la otra',c,{w:560,h:322,pie:otra>.5?'Arriba un orden, abajo el otro':''})];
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
export const tipos=escena({
 tam:[560,290],
 controles:[elige('f','Primera caja',F3.map(c=>c.n)),elige('g','Segunda caja',F3.map(c=>c.n))],
 inicio:{t:0,f:[1,0,0,0],g:[0,0,1,0],junta:0,auto:0},
 libre:{t:3,junta:1,auto:0},cartel:1,
 accion:{nombre:'Conectar',clave:'junta',de:0,hasta:1,ms:900},
 pasos:[
  {ms:900,a:{junta:.12}},
  {ms:4200,a:{junta:1,t:u=>u<.25?0:3*(u-.25)/.75},ventana:{junta:[0,.25]}},
  {ms:2600,a:{t:()=>0,g:[0,0,0,1],junta:u=>u<.35?1-u/.35:u<.7?(u-.35)/.35:1},ventana:{g:[.1,.35]}},
  {ms:2600,a:{auto:1}},
  {ms:4200,a:{auto:0,g:[0,1,0,0],junta:u=>u<.18?0:Math.min(1,(u-.18)/.15),t:u=>u<.36?0:3*(u-.36)/.64},ventana:{auto:[0,.12],g:[0,.15]}}
 ],
 dibuja({t,f,g,junta,auto}){
  const A=F3[cual(f)],B=F3[cual(g)],va=A.de==='T'?'hola':4,bien=A.a===B.de,y=128;
  const tope=bien?1:.82,j=Math.min(junta,tope),d=(1-j)*44,xa=88-d,xb=330+d,m=A.f(va),z=bien?B.f(m):'';
  const tt=bien&&junta>=1?t:0;
  const [ab,ar]=corriente(tt,[
   {T:A.de,ps:[[8,y],[xa-10,y]],a:0,b:.9,v:sig(va),flecha:false},
   {T:A.a,ps:[[xa+152,y],[bien&&j>=1?xb:xa+186,y]],a:1.05,b:1.95,v:sig(m),flecha:false},
   {T:B.a,ps:[[xb+142,y],[552,y]],a:2.1,b:3,v:sig(z)}],{tenue:.9});
  let c=caja(xa,y-34,142,68,{nombre:A.n,brillo:pulso(tt,.85,1.1),color:A.a})+caja(xb,y-34,142,68,{nombre:B.n,brillo:pulso(tt,1.9,2.15),color:B.a});
  c+=ab+enchufe(xa,y,A.de,false)+enchufe(xa+152,y,A.a,true)+(j<1||!bien?enchufe(xb,y,B.de,false):'');
  c+=rotulo(Math.max(34,xa-48),y-20,nombreTipo[A.de],C[A.de+'t'],15)+rotulo((xa+152+Math.max(xb,xa+216))/2+4,y-20,nombreTipo[A.a],C[A.a+'t'],15)+rotulo(xb-8,y+30,'pide '+nombreTipo[B.de],C[B.de+'t'],14,'end')+rotulo(522,y-20,nombreTipo[B.a],C[B.a+'t'],15);
  const juicio=fase(junta,.7,1);
  c+=op(juicio,bien?si(280,206,16):no(280,206,16))+op(juicio,fuerte(280,248,bien?'Los tipos coinciden':`Sale ${nombreTipo[A.a]}, pero la otra caja pide ${nombreTipo[B.de]}`,bien?C.St:C.Qt,17));
  c+=op(fase(tt,2.95,3),valor(520,y+38,sig(z),B.a,{t:16}));
  // El auto de las diapositivas: el tanque acepta más de lo que el motor soporta.
  const au=caja(30,y-28,92,56,{nombre:'agua'})+flecha(122,y,190,y)+caja(190,y-34,150,68,{nombre:'tanque',sub:'acepta: líquido'})+flecha(340,y,408,y)+caja(408,y-34,140,68,{nombre:'motor',sub:'pide: gasolina'})+si(156,y-22,12)+no(374,y-22,12)+fuerte(280,232,'El tanque dejó pasar algo que el motor no aguanta',C.tinta,17);
  return [lamina('',op(1-auto,c)+op(auto,au),{w:560,h:290,desc:'Dos cajas con conectores de texto y de número'})];
 },
 lee({f,g}){
  const A=F3[cual(f)],B=F3[cual(g)];
  return A.a===B.de?`Juntas forman una caja de ${nombreTipo[A.de]} a ${nombreTipo[B.a]}. Con ${A.de==='T'?'«hola»':'4'} sale <b>${sig(B.f(A.f(A.de==='T'?'hola':4)))}</b>.`:`${A.n} entrega ${nombreTipo[A.a]} y ${B.n} necesita ${nombreTipo[B.de]}. Haskell rechaza el programa antes de correrlo.`;
 },
 meta:({f,g})=>cual(f)===0&&cual(g)===1
});
