// Capítulo 4. Conectar lentes: en secuencia y en paralelo.
import {C,lamina,caja,corriente,cable,texto,fuerte,rotulo,letra,letraBorde,caligrafica,codigo,marco,marca,op,fase,pulso,turno,mezcla,copia,valor,barra,elige,pesos,linea,ancho,mover,ficha,trazo,rect} from '../dibujo.js';
import {escena} from '../guion.js';
import {demanda,seVenden} from './comun.js';
import {ventana} from '../colores.js';

const cadena=(p,p2,x)=>{const y=x+p,z=y+p2,t=demanda(z);return {p,p2,x,y,z,t,r:t,q2:p2*t,s:t,q:p*t}};
// ---------- 4.1 El diagrama de cuerdas ----------
const K=(x,y)=>[44+x*52.4,62+(6.1-y)*58];
export const cuerdas=escena({
 tam:[680,448],
 controles:[barra('p','Margen de 𝒜 <span class="tP">p</span>',0,10,1,'P',pesos),barra('p2','Margen de ℬ <span class="tP">p′</span>',0,10,1,'P',pesos),barra('x','Costo <span class="tX">x</span>',0,6,1,'X',pesos)],
 inicio:{t:0,p:4,p2:4,x:2,mitad:0,cierra:0},libre:{t:9,mitad:0,cierra:0},cartel:5,
 accion:{nombre:'Correr todo el recorrido',clave:'t',de:0,hasta:9,ms:9200},
 pasos:[
  {ms:1300,a:{mitad:1}},
  {ms:4300,a:{t:3.5,mitad:0},ventana:{mitad:[0,.2]}},
  {ms:1200,a:{t:4.4}},
  {ms:2400,a:{t:6.3}},
  {ms:1900,a:{t:7.65}},
  {ms:1900,a:{t:9}},
  {ms:1700,a:{cierra:1}}
 ],
 dibuja({t,p,p2,x,mitad,cierra}){
  const v=cadena(Math.round(p),Math.round(p2),Math.round(x));
  const [gAx,gAy]=K(2.7,4.3),[gBx,gBy]=K(8.3,4.3),[gCx,gCy]=K(5.7,2.5),[uAx,uAy]=K(3.3,.55),[uBx,uBy]=K(9.05,.55),g=33,h=20,a=66,b=75;
  const O=(x,y)=>[x,y];
  const cs=[
   {T:'X',ps:[K(0,4.3),O(gAx-g,gAy)],a:0,b:1,v:pesos(v.x)},
   {T:'P',ps:[K(2.7,6.1),O(gAx,gAy-h)],a:0,b:1,v:pesos(v.p)},
   {T:'P',ps:[K(8.3,6.1),O(gBx,gBy-h)],a:1.2,b:2.2,v:pesos(v.p2)},
   {T:'X',ps:[K(.9,4.3),K(.9,1.45),K(2.45,1.45),O(K(2.45,0)[0],uAy-h)],a:.4,b:1.6,v:pesos(v.x)},
   {T:'Y',ps:[O(gAx+g,gAy),O(gBx-g,gBy)],a:1.2,b:2.2,v:pesos(v.y)},
   {T:'Z',ps:[O(gBx+g,gBy),K(11.3,4.3)],a:2.45,b:3.35,v:pesos(v.z)},
   {T:'P',ps:[K(2.7,5.45),K(4.2,5.45),O(K(4.2,0)[0],uAy-h)],a:.4,b:1.6,v:pesos(v.p),halo:true},
   {T:'P',ps:[K(8.3,5.45),K(9.6,5.45),O(K(9.6,0)[0],uBy-h)],a:1.6,b:2.8,v:pesos(v.p2),halo:true},
   {T:'T',ps:[K(11.3,.55),O(uBx+b,uBy)],a:3.6,b:4.4,v:v.t},
   {T:'X',ps:[K(.9,2.5),O(gCx-g,gCy)],a:4.5,b:5.2,v:pesos(v.x)},
   {T:'P',ps:[K(4.2,3.3),K(5.7,3.3),O(gCx,gCy-h)],a:4.5,b:5.2,v:pesos(v.p)},
   {T:'Y',ps:[O(gCx+g,gCy),K(7.95,2.5),O(K(7.95,0)[0],uBy-h)],a:5.4,b:6.3,v:pesos(v.y)},
   {T:'R',ps:[O(uBx-b,uBy),O(uAx+a,uAy)],a:6.55,b:7.45,v:v.r},
   {T:'Q',ps:[O(K(10.2,0)[0],uBy-h),K(10.2,6.1)],a:6.55,b:7.5,v:pesos(v.q2),halo:true},
   {T:'S',ps:[O(uAx-a,uAy),K(0,.55)],a:7.75,b:8.8,v:v.s},
   {T:'Q',ps:[O(K(3.75,0)[0],uAy-h),K(3.75,6.1)],a:7.75,b:8.8,v:pesos(v.q),halo:true}].map(c=>({...c,t:15}));
  const [ab,ar]=corriente(t,cs);
  let s=caja(gAx-g,gAy-h,2*g,2*h,{nombre:'get',t:19,brillo:pulso(t,1,1.3),color:'Y'})+caja(gBx-g,gBy-h,2*g,2*h,{nombre:'get′',t:19,gris:true,brillo:pulso(t,2.2,2.5),color:'Z'})
   +caja(gCx-g,gCy-h,2*g,2*h,{nombre:'get',t:19,brillo:pulso(t,5.2,5.5),color:'Y'})+caja(uAx-a,uAy-h,2*a,2*h,{nombre:'put',t:19,brillo:pulso(t,7.65,8.05),color:'S'})+caja(uBx-b,uBy-h,2*b,2*h,{nombre:'put′',t:19,gris:true,brillo:pulso(t,6.3,6.75),color:'R'});
  s+=ab;
  for(const [x,y,T] of [[.9,4.3,'X'],[.9,2.5,'X'],[2.7,5.45,'P'],[4.2,3.3,'P'],[8.3,5.45,'P']]){const [X,Y]=K(x,y);s+=copia(X,Y,T)}
  const et=(T,l,px,py,dx,dy,val,o)=>{const [A,B]=K(px,py);return letra(A+dx,B+dy,l,C[T],24)+op(o,valor(A+dx,B+dy-31,val,T,{t:14}))};
  s+=et('X','x',0,4.3,-20,7,pesos(v.x),1)+et('S','s',0,.55,-20,7,v.s,fase(t,8.72,8.9))+et('Z','z',11.3,4.3,20,7,pesos(v.z),fase(t,3.28,3.45))+et('T','t',11.3,.55,20,7,v.t,fase(t,3.5,3.66));
  s+=et('P','p',2.7,6.1,0,-8,pesos(v.p),1)+et('Q','q',3.75,6.1,2,-8,pesos(v.q),fase(t,8.72,8.9))+et('P','p′',8.3,6.1,0,-8,pesos(v.p2),1)+et('Q','q′',10.2,6.1,2,-8,pesos(v.q2),fase(t,7.42,7.6));
  const [yx,yy]=K(6.1,4.3),[y2x,y2y]=K(6.95,2.5),[rx,ry]=K(6.05,.55);
  s+=letraBorde(yx,yy-10,'y',C.Y,22)+letraBorde(y2x+6,y2y-10,'y',C.Y,22)+letraBorde(rx,ry+24,'r',C.R,22);
  s+=marca(gCx,gCy+34,1,{o:fase(t,4.4,4.6),e:1+.25*pulso(t,4.4,5.2)})+marca(uBx+b-6,uBy+34,2,{o:fase(t,6.3,6.5),e:1+.25*pulso(t,6.3,7.1)})+marca(uAx-a+6,uAy+34,3,{o:fase(t,7.65,7.85),e:1+.25*pulso(t,7.65,8.4)});
  s+=op(mitad,linea([O(gAx+g+4,gAy),O(gBx-g-12,gBy)],C.Y,15,'none','opacity=".28"')+linea([O(uBx-b-4,uBy),O(uAx+a+12,uAy)],C.R,15,'none','opacity=".28"')+rotulo(yx,yy-38,'lo que 𝒜 entrega, ℬ lo observa',C.Yt,15)+rotulo(rx,ry-30,'lo que ℬ devuelve, 𝒜 lo recibe',C.Rt,15));
  // Desde afuera vuelve a ser un lente con seis cables.
  const m=340,n=236;
  const uno_=caja(m-95,n-75,190,150,{brillo:.7,color:'R'})+`<g>${caligrafica(m-34,n+18,'A',C.tinta,52)}${fuerte(m+2,n+14,';',C.tinta,34)}${caligrafica(m+38,n+18,'B',C.tinta,52)}</g>`
   +cable('X',[[110,n-36],[m-95,n-36]])+cable('S',[[m-95,n+36],[110,n+36]])+cable('Z',[[m+95,n-36],[570,n-36]])+cable('T',[[570,n+36],[m+95,n+36]])+cable('P',[[m-36,84],[m-36,n-75]])+cable('Q',[[m+36,n-75],[m+36,84]])
   +letra(88,n-28,'x',C.X,26)+letra(88,n+44,'s',C.S,26)+letra(592,n-28,'z',C.Z,26)+letra(592,n+44,'t',C.T,26)+codigo(m-46,70,"(p, p')",C.Pt,18,'end')+codigo(m+46,70,"(q, q')",C.Qt,18,'start');
  return [lamina('',op(1-cierra,s+ar)+op(cierra,uno_),{w:680,h:448,desc:'Diagrama de cuerdas de la composición en secuencia de dos lentes'})];
 },
 lee({p,p2,x}){const v=cadena(Math.round(p),Math.round(p2),Math.round(x));return `La taza llega al público a <b class="tZ">${pesos(v.z)}</b> y ${seVenden(v.t,'tT')}. 𝒜 gana <b class="tQ">${pesos(v.q)}</b> y ℬ gana <b class="tQ">${pesos(v.q2)}</b>.`},
 meta:({p,p2,x})=>Math.round(p)===3&&Math.round(p2)===3&&Math.round(x)===2
});

// ---------- 4.2 Renglón por renglón ----------
const SEQ="(MkLens get put) >>>> (MkLens get' put') =\n  MkLens\n    (\\(p, p') x -> get' p' (get p x))\n    (\\(p, p') x t ->\n       let (r, q') = put' p' (get p x) t\n           (s, q)  = put  p  x r\n       in  (s, (q, q')))";
export const renglon=escena({
 forma:'con-codigo',tam:[[470,330],[470,330]],
 controles:[barra('p','<span class="tP">p</span>',0,8,1,'P'),barra('p2','<span class="tP">p′</span>',0,8,1,'P')],
 inicio:{f:[0,0,0,0,0,0,0],p:4,p2:4,dep:0,t:0},libre:{f:[0,0,0,0,0,0,0],dep:0,t:6},cartel:4,ajuste:{f:[0,0,0,0,0,0,0],t:6},
 pasos:[
  {ms:1200,a:{f:[1,0,0,0,0,0,0]},ventana:{f:[0,.2]}},
  {ms:2800,a:{f:[0,0,1,0,0,0,0],t:2},ventana:{f:[0,.15]}},
  {ms:2300,a:{f:[0,0,0,1,1,0,0],t:3.6},ventana:{f:[0,.15]}},
  {ms:2000,a:{f:[0,0,0,0,0,1,0],t:5},ventana:{f:[0,.15]}},
  {ms:1400,a:{f:[0,0,0,0,0,0,1],t:6},ventana:{f:[0,.15]}},
  {ms:1300,a:{f:[0,0,0,0,1,1,0],dep:1}}
 ],
 dibuja({f,p,p2,dep,t}){
  // Cada igualdad se escribe cuando su ficha sale de la caja que la calculó.
  const v=[[.7,.95],[1.36,1.62],[2.9,3.16],[4.05,4.32],[5.2,5.7]].map(([a,b])=>fase(t,a,b));
  const c=cadena(Math.round(p),Math.round(p2),2),A=[118,34],B=[272,34],w=80,h=66;
  const [ab,ar]=corriente(t,[
   {T:'X',ps:[[40,52],[A[0],52]],a:0,b:.7,v:2},{T:'Y',ps:[[A[0]+w,52],[B[0],52]],a:.75,b:1.35,v:c.y},{T:'Z',ps:[[B[0]+w,52],[430,52]],a:1.4,b:2,v:c.z},
   {T:'T',ps:[[430,84],[B[0]+w,84]],a:2.1,b:2.7,v:c.t},{T:'R',ps:[[B[0],84],[A[0]+w,84]],a:2.9,b:3.6,v:c.r},{T:'S',ps:[[A[0],84],[40,84]],a:4.1,b:5,v:c.s}].map(q=>({...q,t:14})),{g:2.6});
  let s=caja(A[0],A[1],w,h,{letra:'A',t:34,brillo:Math.max(pulso(t,.66,.9),pulso(t,3.6,4.15)),color:t<2?'Y':'S'})+caja(B[0],B[1],w,h,{letra:'B',t:34,gris:true,brillo:Math.max(pulso(t,1.32,1.56),pulso(t,2.68,2.98)),color:t<2?'Z':'R'})+ab;
  // Cada renglón del código deja una igualdad resuelta.
  const fila=(i,y,ps)=>{let x=30,q='';for(const [z,T,tipo] of ps){if(tipo==='f'){const W=Math.max(26,ancho(z,15)+15);q+=ficha(x+W/2,y-5,z,T,{t:15,sombra:false});x+=W+5}else{q+=codigo(x,y,z,T?C[T+'t']:C.tinta,16,'start');x+=z.length*9.62+3}}return op(v[i],mover(0,(1-v[i])*10,q))};
  // Mientras no se calculan, el lugar de cada igualdad se queda marcado.
  s+=[[146,170],[182,190],[226,236],[262,220]].map(([y,W],i)=>op(1-v[i]*1.6,rect(30,y-16,W,22,C.niebla,'none',0,6))).join('');
  s+=fila(0,146,[['get p x =',''],[c.y,'Y','f'],['   de ida, 𝒜','N']]);
  s+=fila(1,182,[["get' p' "+c.y+' =',''],[c.z,'Z','f'],['   de ida, ℬ','N']]);
  s+=fila(2,226,[["put' p' "+c.y+' '+c.t+' =',''],['(',''],[c.r,'R','f'],[',',''],[c.q2,'Q','f'],[')','']]);
  s+=fila(3,262,[['put p 2 '+c.r+' =',''],['(',''],[c.s,'S','f'],[',',''],[c.q,'Q','f'],[')','']]);
  s+=op(v[4],linea([[30,282],[440,282]],C.linea,1.4))+fila(4,310,[['(',''],[c.s,'S','f'],[', (',''],[c.q,'Q','f'],[',',''],[c.q2,'Q','f'],['))','']]);
  // De la ficha r del renglón de arriba al lugar donde se usa, en el de abajo.
  const xr=30+("put' p' "+c.y+' '+c.t+' =').length*9.62+3+9.62+3+Math.max(26,ancho(c.r,15)+15)/2,xu=30+('put p 2 '.length+String(c.r).length/2)*9.62;
  s+=op(dep,cable('R',[[xr,236],[xr,244],[xu,244],[xu,250]],{g:2.6,r:4}));
  return [lamina('',s+ar,{w:470,h:330,desc:'Las igualdades que calcula cada renglón'}),`<div class="${dep>.5?'foco-r':''}">${ventana(SEQ,{titulo:'Arena.hs',activa:f.map((q,i)=>q>.5?i+1:0).filter(Boolean),tenue:true})}</div>`];
 },
 lee({p,p2}){const c=cadena(Math.round(p),Math.round(p2),2);return `Con costo 2 y <code>t</code> = ${c.t}, el lente compuesto responde <b>(${c.s}, (${c.q}, ${c.q2}))</b>.`},
 meta:({p,p2})=>demanda(2+Math.round(p)+Math.round(p2))===1
});

// ---------- 4.3 Los paréntesis se mueven ----------
export const parentesis=escena({
 tam:[600,338,12],
 controles:[elige('g','Agrupa primero',['𝒜 con ℬ','ℬ con 𝒞'],'N'),barra('p3','Tercer margen <span class="tP">p″</span>',0,6,1,'P')],
 inicio:{g:[1,0],marcos:0,pares:0,p3:3,iguales:0,t:0},libre:{marcos:1,pares:1,iguales:1,t:4},cartel:3,ajuste:{g:[1,0]},
 pasos:[
  {ms:2600,a:{t:u=>4*u}},
  {ms:2100,a:{pares:1,marcos:1,g:()=>[1,0]},ventana:{pares:[0,.6],marcos:[.5,1]}},
  {ms:1700,a:{g:[0,1]}},
  {ms:1300,a:{iguales:1}},
  {ms:3600,a:{g:u=>{const m=(1+Math.cos(2*Math.PI*u))/2;return [1-m,m]}}}
 ],
 dibuja({g,marcos,pares,p3,iguales,t}){
  const d=g[1],P=[1,2,Math.round(p3)],X=[86,254,422],w=92,y=mezcla(118,60,pares),h=70,pr=[2,3,5,5+P[2]],n=Math.max(0,29-2*pr[3]);
  const [ab,ar]=corriente(t,[[24,X[0]],[X[0]+w,X[1]],[X[1]+w,X[2]],[X[2]+w,576]].map(([a,b],i)=>({T:'XYZN'[i],ps:[[a,y+h/2],[b,y+h/2]],a:i,b:i+.9,v:pesos(pr[i])})));
  let s=['A','B','C'].map((l,i)=>caja(X[i],y,w,h,{letra:l,t:38,gris:i===1})).join('')+ab+valor(30,y+11,'$2','X')+op(fase(t,3.72,3.9),valor(572,y+11,pesos(pr[3]),'N'));
  const fx=mezcla(X[0]-18,X[1]-18,d),fw=X[1]+w-X[0]+36;
  s+=op(marcos,marco(fx,y-16,fw,h+32,{color:C.R})+marco(56,y-30,490,h+60,{color:C.tinta}));
  // Cada margen espera debajo de su caja. Después se agrupan igual que las cajas.
  const L=[184,300,416].map((x,i)=>mezcla(X[i]+w/2-13,x,pares)),yp=226,ps=['p','p′','p″'],par=fase(pares,.7,1);
  s+=ps.map((q,i)=>ficha(L[i],yp,P[i],'P',{t:17,sombra:false})+letra(L[i]+27,yp+8,q,C.P,22)).join('');
  const arco=(a,b,Y,col)=>trazo(`M${a} ${Y-8}v2a8 8 0 0 0 8 8H${b-8}a8 8 0 0 0 8-8v-2`,col,2.6);
  s+=op(par,arco(mezcla(L[0]-20,L[1]-20,d),mezcla(L[1]+44,L[2]+48,d),yp+30,C.R)+arco(L[0]-26,L[2]+54,yp+46,C.tinta));
  s+=op(par*(1-d),codigo(300,306,"((p, p'), p'')",C.tinta,18))+op(par*d,codigo(300,306,"(p, (p', p''))",C.tinta,18));
  s+=op(iguales,texto(300,336,`Los dos entregan ${pesos(pr[3])} y pagan ${P.map(q=>pesos(q*n)).join(', ')}`,C.St,16,'middle','font-weight="600"'));
  return [lamina('',s+ar,{w:600,h:338,y:12,desc:'Tres lentes en fila con dos maneras de agruparlos'})];
 },
 lee({g,p3}){const n=Math.max(0,29-2*(5+Math.round(p3)));return `${g[1]>.5?"Así lo lee Haskell cuando escribes <code>a &gt;&gt;&gt;&gt; b &gt;&gt;&gt;&gt; c</code>.":"Para obtener este hay que escribir los paréntesis: <code>(a &gt;&gt;&gt;&gt; b) &gt;&gt;&gt;&gt; c</code>."} Los pagos son <b class="tQ">${n}, ${2*n} y ${Math.round(p3)*n}</b> de las dos formas.`},
 meta:({g})=>g[1]>.5
});

// ---------- 4.4 Lado a lado ----------
export const paralelo=escena({
 tam:[640,432,-10],
 controles:[barra('p','Margen de 𝒜 <span class="tP">p</span>',0,10,1,'P',pesos),barra('p2','Margen de ℬ <span class="tP">p′</span>',0,10,1,'P',pesos)],
 inicio:{t:0,p:4,p2:3,mira:0,pares:0,solo:0},libre:{t:4.9,mira:1,pares:1,solo:0},cartel:3,
 accion:{nombre:'Correr los dos',clave:'t',de:0,hasta:4.9,ms:4700,sola:true},
 pasos:[
  {ms:2000,a:{mira:u=>u}},
  {ms:2300,a:{t:2.4}},
  {ms:2400,a:{t:4.9}},
  {ms:1400,a:{pares:1}},
  {ms:3200,a:{p:u=>4+4*Math.sin(Math.PI*u),solo:u=>Math.sin(Math.PI*u)}}
 ],
 dibuja({t,p,p2,mira,pares,solo}){
  const P=Math.round(p),Q=Math.round(p2),x=2,x2=5,y=x+P,y2=x2+Q,r=demanda(y),r2=demanda(y2,25),L=250,w=124,A=96,B=262,h=96,I=96,D=560;
  const cs=[
   {T:'X',ps:[[I,A+26],[L,A+26]],a:0,b:1,v:pesos(x)},{T:'P',ps:[[L+34,28],[L+34,A]],a:0,b:1,v:pesos(P)},
   {T:'Y',ps:[[L+w,A+26],[D,A+26]],a:1.2,b:2.2,v:pesos(y)},{T:'R',ps:[[D,A+70],[L+w,A+70]],a:2.5,b:3.4,v:r},
   {T:'S',ps:[[L,A+70],[I,A+70]],a:3.7,b:4.7,v:r},{T:'Q',ps:[[L+w-34,A],[L+w-34,28]],a:3.7,b:4.7,v:pesos(P*r)},
   {T:'X',ps:[[I,B+26],[L,B+26]],a:0,b:1,v:pesos(x2)},{T:'P',ps:[[428,28],[428,238],[L+34,238],[L+34,B]],a:0,b:1,v:pesos(Q),halo:true},
   {T:'Y',ps:[[L+w,B+26],[D,B+26]],a:1.2,b:2.2,v:pesos(y2)},{T:'R',ps:[[D,B+70],[L+w,B+70]],a:2.5,b:3.4,v:r2},
   {T:'S',ps:[[L,B+70],[I,B+70]],a:3.7,b:4.7,v:r2},{T:'Q',ps:[[L+w-34,B],[L+w-34,218],[478,218],[478,28]],a:3.7,b:4.7,v:pesos(Q*r2),halo:true}].map(c=>({...c,t:15}));
  const [ab,ar]=corriente(t,cs);
  let s=caja(L,A,w,h,{letra:'A',t:44,brillo:Math.max(pulso(t,1,1.3),pulso(t,3.4,3.8),solo*.8,turno(mira,0,2)),color:'Y'})+caja(L,B,w,h,{letra:'B',t:44,gris:true,brillo:Math.max(pulso(t,1,1.3),pulso(t,3.4,3.8),turno(mira,1,2)),color:'Y'})+ab;
  const e=(T,l,X,Y)=>letra(X,Y+8,l,C[T],23);
  s+=e('X','x',I-22,A+26)+e('S','s',I-22,A+70)+e('Y','y',D+22,A+26)+e('R','r',D+22,A+70)+e('X','x′',I-22,B+26)+e('S','s′',I-22,B+70)+e('Y','y′',D+22,B+26)+e('R','r′',D+22,B+70);
  s+=letra(L+6,44,'p',C.P,23)+letra(L+w-12,44,'q',C.Q,23)+letra(400,44,'p′',C.P,23)+letra(504,44,'q′',C.Q,23);
  const v=(T,X,Y,z,o)=>op(o,valor(X,Y,z,T,{t:13.5}));
  s+=v('Y',500,A+8,pesos(y),fase(t,2.12,2.3))+v('R',500,A+88,r,fase(t,2.42,2.6))+v('S',150,A+88,r,fase(t,4.62,4.8))+v('Y',500,B+8,pesos(y2),fase(t,2.12,2.3))+v('R',500,B+88,r2,fase(t,2.42,2.6))+v('S',150,B+88,r2,fase(t,4.62,4.8))+v('X',150,A+8,pesos(x),1)+v('X',150,B+8,pesos(x2),1);
  s+=v('P',L+34,14,pesos(P),1)+v('P',428,14,pesos(Q),1)+v('Q',L+w-34,14,pesos(P*r),fase(t,4.62,4.8))+v('Q',478,14,pesos(Q*r2),fase(t,4.62,4.8));
  s+=op(pares,marco(L-28,A-22,w+56,B+h-A+44)+codigo(74,404,"(x, x')",C.Xt,16)+codigo(172,404,"(s, s')",C.St,16)+codigo(470,404,"(y, y')",C.Yt,16)+codigo(566,404,"(r, r')",C.Rt,16)+`<g>${caligrafica(290,410,'A',C.tinta,28)}${fuerte(312,406,'×',C.tinta,20)}${caligrafica(336,410,'B',C.tinta,28)}</g>`);
  return [lamina('',s+ar,{w:640,h:432,y:-10,desc:'Dos lentes en paralelo, sin cables entre ellos'})];
 },
 lee({p,p2}){const P=Math.round(p),Q=Math.round(p2),r=demanda(2+P),r2=demanda(5+Q,25);return `𝒜 vende a <b class="tY">${pesos(2+P)}</b> y gana <b class="tQ">${pesos(P*r)}</b>. ℬ vende a <b class="tY">${pesos(5+Q)}</b> y gana <b class="tQ">${pesos(Q*r2)}</b>. Mover un margen no toca al otro lente.`},
 meta:({p,p2})=>Math.round(p)===8&&Math.round(p2)===5
});
