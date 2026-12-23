// Capítulo 7. Quién decide y cómo: selección, reparametrización, producto de Nash y el motor completo.
import {C,lamina,caja,corriente,cable,texto,fuerte,rotulo,letra,codigo,op,fase,pulso,cual,mezcla,entre,rect,punto,linea,si,no,ficha,valor,barra,elige,cifra,pesos,dosPuntas,mover,veces,suave} from '../dibujo.js';
import {escena} from '../guion.js';
import {ventana} from '../colores.js';
import {tabla,celdas,DILEMA,ACC,quietos,demanda} from './comun.js';

const TODOS=veces(13,i=>i);
export const ganancias=(x=2)=>TODOS.map(p=>p*demanda(p+x));
const lista=ps=>ps.length?ps.map(p=>`<b>${p}</b>`).join(', ').replace(/, ([^,]*)$/,' y $1'):'';

// El marco que señala una barra. Entre dos barras se desliza, no brinca.
export const aro=(e,alturas,cx,w,B,foco=1)=>{
 if(e<0||foco<=0)return '';
 const i=Math.min(alturas.length-1,Math.floor(e)),f=e-i,j=Math.min(alturas.length-1,i+1),h=mezcla(alturas[i],alturas[j],f),alto=Math.max(Math.abs(h),3);
 return op(foco,rect(mezcla(cx(i),cx(j),f)-w/2-4,(h>=0?B-alto:B)-4,w+8,alto+8,'none',C.tinta,2,7));
};
// Barras de recompensa sobre una fila de estrategias. bien: las aceptadas, en dorado.
// Antes de crecer se ve su silueta, para que la gráfica no empiece vacía.
export function barras(k,{L,R,B,A,tope,ancho:w,crece=1,bien=[],sombra=null,elegida=-1,foco=1,t=15}){
 const paso=(R-L)/k.length,cx=i=>L+paso*(i+.5),alto=v=>Math.max(0,v)*(B-A)/tope,hs=k.map((v,i)=>alto(v)*fase(crece,i*.045,i*.045+.42)),falta=1-fase(crece,.8,1.05);
 let s='';
 for(const y of [0,25,50,75,100].filter(y=>y<=tope))s+=linea([[L,B-alto(y)],[R,B-alto(y)]],C.linea,1)+texto(L-9,B-alto(y)+5,y?'$'+y:'0',C.suave,13,'end');
 for(const [i,v] of k.entries()){
  const h=hs[i],b=bien[i]||0;
  s+=op(falta,rect(cx(i)-w/2,B-alto(v),w,alto(v),C.Qs,'none',0,4));
  if(sombra)s+=rect(cx(i)-w/2,B-alto(sombra[i]),w,alto(sombra[i]),'none',C.suave,1.2,4,'stroke-dasharray="4 4"');
  s+=rect(cx(i)-w/2,B-h,w,h,C.Q,'none',0,4,`opacity="${(.3+.7*b).toFixed(2)}"`);
  s+=op(1-b,texto(cx(i),B+22,i,C.suave,t))+op(b,punto(cx(i),B+17,t*.86,C.P)+fuerte(cx(i),B+17+t*.35,i,'#1e2230',t));
 }
 return {s:s+aro(elegida,hs,cx,w,B,foco)+linea([[L,B],[R,B]],C.suave,1.4),cx,alto};
}

// ---------- 7.1 Tres maneras de elegir ----------
export const REGLAS=[
 (k,p)=>k.every(v=>v<=k[p]),
 (k,p,u)=>k[p]>=u,
 (k,p,u)=>k[p]>=u&&!k.some((v,d)=>d<p&&v>=u)
];
// Las mismas reglas con grados, para que una barra se encienda o se apague poco a poco mientras algo se mueve.
// En los números enteros valen 0 o 1 y coinciden con las de arriba.
const alcanza=(k,p,u)=>entre(k[p]-u+1);
const GRADOS=[
 (k,p)=>entre(1-(Math.max(...k)-k[p])*1.05),
 alcanza,
 (k,p,u)=>{let g=alcanza(k,p,u);for(let d=0;d<p;d++)g*=1-alcanza(k,d,u);return g}
];
const acepta=(S)=>{const k=ganancias(Math.round(S.x)),r=cual(S.regla);return TODOS.filter(p=>REGLAS[r](k,p,Math.round(S.u)))};
export const seleccion=escena({
 tam:[620,372],
 controles:[elige('regla','Regla',['La más alta','Que alcance','La más barata que alcance'],'Q'),barra('u','Lo que necesita ganar <span class="tQ">u</span>',0,110,1,'Q',pesos),barra('x','Costo por taza <span class="tX">x</span>',0,8,1,'X',pesos)],
 inicio:{crece:0,raya:0,regla:[1,0,0],u:60,x:2},libre:{crece:1.1,raya:1},cartel:1,
 pasos:[
  {ms:2300,a:{crece:1.1}},
  {ms:1500,a:{raya:1}},
  {ms:1700,a:{regla:[0,1,0]}},
  {ms:1800,a:{u:85}},
  {ms:1900,a:{regla:[0,0,1],u:50}},
  {ms:2400,a:{regla:[1,0,0],x:6}}
 ],
 dibuja({crece,raya,regla,u,x}){
  const a=Math.floor(x),f=x-a,k0=ganancias(a),k1=ganancias(Math.min(8,a+1)),k=k0.map((v,i)=>mezcla(v,k1[i],f));
  const bien=TODOS.map(p=>GRADOS.reduce((s,r,i)=>s+(regla[i]>.001?regla[i]*r(k,p,u):0),0)*raya);
  const G={L:66,R:604,B:300,A:52,tope:110,ancho:27},{s,alto}=barras(k,{...G,crece,bien}),mx=Math.max(...k),n=mezcla(u,mx,regla[0]),Y=mezcla(38,G.B-alto(n),raya);
  let q=s+texto(G.L-52,32,'ganancia',C.grafito,15,'start')+letra(G.L+18,33,'q',C.Q,22,'start')+texto(330,358,'margen',C.grafito,15,'end')+letra(338,359,'p',C.P,22,'start');
  q+=op(raya,linea([[G.L,Y],[G.R,Y]],C.Q,2.2,'none','stroke-dasharray="8 6"')+op(regla[0],rotulo(G.R-4,Y-10,'lo más alto, '+pesos(Math.round(mx)),C.Qt,15,'end'))+op(1-regla[0],rotulo(G.R-4,Y-10,'necesita '+pesos(Math.round(u)),C.Qt,15,'end')));
  return [lamina('',q,{w:620,h:372,desc:'La ganancia que daría cada margen y las estrategias que acepta la regla'})];
 },
 lee(S){const ps=acepta(S),q=['argmax','suficiente','barato'][cual(S.regla)];return ps.length?`<code>${q}</code> acepta ${ps.length===1?'el margen':'los márgenes'} ${lista(ps)}.`:`<code>${q}</code> no acepta ningún margen. Con ese costo no hay ninguno que alcance.`},
 meta:S=>cual(S.regla)===1&&acepta(S).length===2
});

// ---------- 7.2 Un lente encima de los cables verticales ----------
export const LEYES=[(p,q)=>q,(p,q)=>q*.75,(p,q)=>p>5?q-20:q];
const K=ganancias(2),dinero=v=>Number.isInteger(+v.toFixed(2))?pesos(v):'$'+v.toFixed(2);
export const reparam=escena({
 forma:'dos',tam:[[420,380],[420,380]],
 controles:[elige('ley','Lente de arriba',['Ninguno','Impuesto de 25 %','Multa si pasa de $5'],'Q'),barra('p','Margen <span class="tP">p′</span>',0,12,1,'P',pesos)],
 inicio:{foco:0,pone:0,t:0,ley:[0,0,1],p:6,ve:0},libre:{foco:0,pone:1,t:4.6,ve:1},cartel:3,ajuste:{ve:1},
 accion:{nombre:'Correr',clave:'t',de:0,hasta:4.6,ms:3800,sola:true},
 pasos:[
  {ms:1300,a:{foco:1}},
  {ms:1400,a:{pone:1,foco:0}},
  {ms:1700,a:{t:2}},
  {ms:2300,a:{t:4.6}},
  {ms:1700,a:{ve:1,p:5}},
  {ms:1900,a:{ley:[0,1,0],p:6}}
 ],
 dibuja({foco,pone,t,ley,p,ve}){
  const e=Math.round(p),q=K[e],v=ley.reduce((s,w,i)=>s+w*LEYES[i](e,q),0),z=cual(ley),dy=(1-pone)*-60;
  const bx=136,bw=148,by=248,bh=88,lx=126,lw=168,ly=106,lh=66,xp=180,xq=240,nada=ley[0];
  const [ab,ar]=corriente(t,[
   {T:'P',ps:[[xp,36],[xp,ly]],a:0,b:.9,v:pesos(e)},{T:'P',ps:[[xp,ly+lh],[xp,by]],a:1.1,b:2,v:pesos(e)},
   {T:'Q',ps:[[xq,by],[xq,ly+lh]],a:2.4,b:3.2,v:pesos(q)},{T:'Q',ps:[[xq,ly],[xq,36]],a:3.5,b:4.4,v:dinero(v)}]);
  let s=caja(bx,by,bw,bh,{letra:'A',brillo:Math.max(pulso(t,2,2.45,.16),foco*.8),color:foco>.01?'P':'Q'})
   +cable('X',[[54,by+26],[bx,by+26]],{g:2.4})+cable('S',[[bx,by+62],[54,by+62]],{g:2.4})+cable('Y',[[bx+bw,by+26],[366,by+26]],{g:2.4})+cable('R',[[366,by+62],[bx+bw,by+62]],{g:2.4})
   +letra(36,by+33,'X',C.X,22)+letra(36,by+69,'S',C.S,22)+letra(384,by+33,'Y',C.Y,22)+letra(384,by+69,'R',C.R,22);
  // Antes de poner el lente, los dos cables de 𝒜 llegan solos.
  s+=op(1-pone,cable('P',[[xp,150],[xp,by]],{g:3+2*foco})+cable('Q',[[xq,by],[xq,150]],{g:3+2*foco}));
  s+=op(pone,mover(0,dy,op(1-nada,caja(lx,ly,lw,lh,{nombre:['','Impuesto','Multa'][z],sub:['','de cada $4 se queda $1','−$20 si pasa de $5'][z],brillo:pulso(t,3.2,3.6,.14),color:'Q',t:17}))+op(nada,linea([[xp,ly],[xp,ly+lh]],C.P,3)+linea([[xq,ly],[xq,ly+lh]],C.Q,3)))+ab);
  s+=letra(xp-26,by-22,'P',C.P,24)+letra(xq+26,by-22,'Q',C.Q,24)+op(pone,letra(xp-28,66,'P′',C.P,24)+letra(xq+30,66,'Q′',C.Q,24));
  s+=op(fase(t,4.32,4.5),valor(xp,22,pesos(e),'P')+valor(xq+6,22,dinero(v),'Q'));
  s+=op(fase(t,3.12,3.28)*(1-nada),valor(xq+74,by-28,pesos(q),'Q',{t:14}));
  // Derecha: lo que ve el jugador después de poner el lente.
  const kk=K.map((w,i)=>ley.reduce((a,l,j)=>a+l*LEYES[j](i,w),0)),kv=K.map((w,i)=>mezcla(w,kk[i],ve)),mejor=v=>{const m=Math.max(...v);return v.map(w=>entre(1-(m-w)*1.05))},b0=mejor(K),b1=mejor(kk),puesto=ve*(1-nada);
  const G={L:52,R:410,B:304,A:66,tope:88,ancho:19},b=barras(kv,{...G,bien:b0.map((w,i)=>mezcla(w,b1[i],ve)),sombra:ve>.02?K:null,elegida:p,foco:ve,t:14});
  const D=b.s+op(1-puesto,texto(210,30,'sin el lente',C.grafito,15))+op(puesto,texto(210,30,'con el lente puesto',C.grafito,15))+texto(214,362,'margen',C.grafito,15,'end')+op(1-ve,letra(222,363,'p',C.P,21,'start'))+op(ve,letra(222,363,'p′',C.P,21,'start'));
  return [lamina('',s+ar,{w:420,h:380,desc:'Un lente conectado a los cables de estrategia y recompensa'}),lamina('',D,{w:420,h:380,desc:'La recompensa de cada margen antes y después'})];
 },
 lee({ley,p}){const e=Math.round(p),z=cual(ley),k=K.map((q,i)=>LEYES[z](i,q)),m=k.indexOf(Math.max(...k));return `Con margen ${pesos(e)} la recompensa pasa de ${pesos(K[e])} a <b>${dinero(k[e])}</b>. Lo mejor sería cobrar <b>${pesos(m)}</b>.`},
 meta:({ley,p})=>{const e=Math.round(p);return cual(ley)===2&&e>6&&LEYES[2](e,K[e])>50}
});

// ---------- 7.3 Producto de Nash ----------
export const JUEGOS=[
 {nombre:'Dilema',M:DILEMA,ops:ACC},
 {nombre:'Tacos o pizza',M:[[[2,1],[0,0]],[[0,0],[1,2]]],ops:['tacos','pizza']},
 {nombre:'Águila o sol',M:[[[1,-1],[-1,1]],[[-1,1],[1,-1]]],ops:['águila','sol']}
];
const NASH="nash e e' k (p, p') =\n  e  (\\d -> fst (k (d, p'))) p &&\n  e' (\\d -> snd (k (p, d))) p'";
export const nash=escena({
 forma:'con-codigo',tam:[[430,300],[430,300]],
 controles:[elige('g','Juego',JUEGOS.map(j=>j.nombre),'R'),elige('a1','<span class="tP">p</span>',['la primera','la segunda'],'P'),elige('a2','<span class="tP">p′</span>',['la primera','la segunda'],'P')],
 inicio:{g:[1,0,0],a1:[1,0],a2:[1,0],prueba:0,f1:0,f2:0,on:[0,0,0],verde:0},libre:{prueba:1,f1:1,f2:1,on:[0,1,1],verde:0},cartel:3,
 zonas:celdas(112,70,146,92,['la primera','la segunda']),
 pasos:[
  {ms:1100,a:{prueba:1,on:[1,0,0]},ventana:{on:[0,.3]}},
  {ms:1500,a:{f1:1,on:[0,1,0]}},
  {ms:1500,a:{f1:.25,f2:1,on:[0,0,1]}},
  {ms:1900,a:{a1:[0,1],a2:[0,1],f1:1,f2:1,on:[0,1,1]}},
  {ms:2200,a:{g:[0,1,0],verde:1}},
  {ms:2600,a:{g:[0,0,1],a1:u=>u<.5?[0,1]:[1,0],a2:()=>[0,1]}}
 ],
 dibuja({g,a1,a2,prueba,f1,f2,on,verde}){
  const z=cual(g),i=cual(a1),j=cual(a2),[b1,b2]=quietos(JUEGOS[z].M,i,j);
  const T=JUEGOS.map((J,q)=>op(g[q],tabla(J.M,{a1:a1.map(v=>v*prueba),a2:a2.map(v=>v*prueba),f1:a2.map(v=>v*f1),f2:a1.map(v=>v*f2),raya:1,verde:verde*g[q],filas:J.ops,cols:J.ops,color:'P'}))).join('');
  // El veredicto de cada quien, debajo de la tabla.
  const dice=(x,n,b,o)=>op(o,(b?si:no)(x,277,11)+letra(x+20,283,n,C.grafito,18,'start')+texto(x+42,282,b?'se queda':'cambiaría',C.tinta,15,'start'));
  return [lamina('',T+dice(130,'J_1',b1,Math.max(on[1],on[2]))+dice(276,'J_2',b2,on[2]),{w:430,h:300,desc:'Tabla de pagos con la comparación de cada persona'}),ventana(NASH,{titulo:'Juegos.hs',activa:on.map((v,q)=>v>.5?q+1:0).filter(Boolean),tenue:true})];
 },
 lee({g,a1,a2}){const J=JUEGOS[cual(g)],i=cual(a1),j=cual(a2),[b1,b2]=quietos(J.M,i,j);return `<code>(${J.ops[i]}, ${J.ops[j]})</code> ${b1&&b2?'pasa las dos revisiones. Es un <b>equilibrio de Nash</b>.':b1||b2?`no pasa. La ${b1?'segunda':'primera'} persona preferiría cambiar.`:'no pasa. Las dos personas preferirían cambiar.'}`},
 meta:({g,a1,a2})=>{const M=JUEGOS[cual(g)].M,i=cual(a1),j=cual(a2);return quietos(M,i,j).every(Boolean)&&M[i][j][1]>M[i][j][0]}
});

// ---------- 7.4 El motor: una lista entra, los equilibrios salen ----------
export const motor=escena({
 tam:[680,330],
 controles:[elige('g','Juego',JUEGOS.map(j=>j.nombre),'R')],
 inicio:{g:[1,0,0],filas:0,t:0,fn:0},libre:{filas:1,t:4,fn:1},cartel:3,
 accion:{nombre:'Probar los cuatro',clave:'t',de:0,hasta:4,ms:6400,sola:'entera'},
 pasos:[
  {ms:1200,a:{filas:1}},
  {ms:1600,a:{t:.54},parejo:1},
  {ms:1700,a:{t:1,fn:1},parejo:1,ventana:{fn:[0,.4]}},
  {ms:5200,a:{t:4},parejo:1},
  {ms:6400,a:{g:[0,1,0],t:u=>u<.12?0:4*(u-.12)/.88},ventana:{g:[0,.1]}}
 ],
 dibuja({g,filas,t,fn}){
  const z=cual(g),J=JUEGOS[z],P=[0,1,2,3].map(n=>[n>>1,n%2]),nom=([i,j])=>J.ops[i]+', '+J.ops[j],yy=n=>86+n*62,cy=179,lx=88,rx=590;
  const v=t%1,ax=226,aw=126,ex=424,ew=80;
  let s=codigo(lx,44,'estrategias',C.tinta,15)+codigo(ax+aw/2,44,'arena',C.tinta,15)+codigo(ex+ew/2,44,'acepta',C.tinta,15)+codigo(rx,44,'equilibrios',C.tinta,15);
  s+=cable('P',[[186,cy],[ax+8,cy]],{g:2.4})+cable('Q',[[ax+aw-8,cy],[ex,cy]],{g:2.4})+cable('P',[[ex+ew,cy],[ex+ew+22,cy]],{g:2.4});
  s+=op(fn,cable('Q',[[ax+aw/2,cy-44],[ax+aw/2,82],[ex+ew/2,82],[ex+ew/2,cy-44]],{g:2.4,guion:'7 6'})+rotulo((ax+aw/2+ex+ew/2)/2,77,'k, la tabla completa',C.Qt,14));
  s+=dosPuntas(ax,cy-40,aw,80,30,{brillo:pulso(v,.26,.46,.06),color:'Q'})+letra(ax+aw/2,cy+11,'G',C.tinta,34);
  s+=caja(ex,cy-40,ew,80,{brillo:pulso(v,.6,.82,.06),color:'P'})+letra(ex+ew/2,cy+12,'ε',C.tinta,38);
  // La lista de la izquierda se va tachando y la de la derecha se va llenando.
  // Cada perfil lleva su propio avance u: sale de la lista, pasa por la arena y por la selección, y se queda o se descarta.
  let salidas=0,arriba='';
  for(const [m,p] of P.entries()){
   const o=fase(filas,m*.16,m*.16+.5),[a,b]=J.M[p[0]][p[1]],bien=quietos(J.M,...p).every(Boolean),u=entre(t-m),f=nom(p),lugar=yy(salidas)+31;
   s+=op(o*mezcla(mezcla(1,.22,fase(u,0,.12)),bien?.55:.3,fase(u,.8,1)),ficha(lx,yy(m),f,'P',{t:14,sombra:false}))+op(fase(u,.84,1),(bien?si:no)(173,yy(m),9));
   if(u>0&&u<.32){const w=suave(u/.3);arriba+=op(1-fase(u,.24,.31),ficha(mezcla(lx,ax+26,w),mezcla(yy(m),cy,w),f,'P',{t:14,e:1-.3*fase(u,.18,.31),sombra:u>.03}))}
   if(u>.36&&u<.68){const w=suave((u-.4)/.26);arriba+=op(fase(u,.36,.43)*(1-fase(u,.61,.68)),ficha(mezcla(ax+aw-6,ex+10,w),cy,`${cifra(a)}, ${cifra(b)}`,'Q',{t:14}))}
   if(u>.72&&u<1){const w=suave((u-.76)/.24);arriba+=bien?op(fase(u,.72,.8),ficha(mezcla(ex+ew,rx,w),mezcla(cy,lugar,w),f,'P',{t:14,sombra:u<.96})):op(fase(u,.72,.8)*(1-fase(u,.88,1)),no(mezcla(ex+ew+4,ex+ew+40,w),cy,13))}
   if(bien&&u>=1)s+=ficha(rx,lugar,f,'P',{t:14,sombra:false});
   if(bien)salidas++;
  }
  if(!salidas)s+=op(fase(t,3.9,4),texto(rx,cy+5,'ninguno',C.grafito,16));
  s+=texto(ax+aw/2,cy+64,'calcula los pagos',C.grafito,14)+texto(ex+ew/2,cy+64,'revisa desviaciones',C.grafito,14);
  return [lamina('',s+arriba,{w:680,h:330,desc:'Cada perfil de estrategias pasa por la arena y por la función de selección'})];
 },
 lee({g}){const J=JUEGOS[cual(g)],e=[0,1,2,3].map(n=>[n>>1,n%2]).filter(p=>quietos(J.M,...p).every(Boolean));return e.length?`De cuatro perfiles ${e.length===1?'queda uno':'quedan dos'}, ${e.map(p=>`<code>(${p.map(q=>J.ops[q]).join(', ')})</code>`).join(' y ')}.`:'De cuatro perfiles no queda ninguno. En todos hay alguien que preferiría cambiar.'},
 meta:({g})=>cual(g)===2
});
