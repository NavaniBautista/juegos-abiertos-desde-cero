// Capítulo 3. El lente parametrizado: seis cables, dos pasos y un tipo de datos.
import {C,lamina,caja,corriente,cable,texto,fuerte,rotulo,letra,caligrafica,codigo,marco,op,fase,pulso,turno,cual,uno,mezcla,veces,rect,copia,valor,barra,elige,pesos,linea,ancho,entre,ficha} from '../dibujo.js';
import {escena} from '../guion.js';
import {demanda,tazas} from './comun.js';
import {ventana} from '../colores.js';

const LETRAS=['X','Y','R','S','P','Q'];
const PAPEL={X:'lo que observa',Y:'lo que deja hecho',R:'pago que recibe',S:'pago que devuelve',P:'su estrategia',Q:'su recompensa'};
const LARGO={
 X:'el estado del juego <b>antes</b> de su movimiento. Entra por la izquierda, desde el pasado.',
 Y:'el estado del juego <b>después</b> de su movimiento. Sale por la derecha, hacia el futuro.',
 R:'el pago que le llega después de mover. Entra por la derecha, desde el futuro.',
 S:'el pago que manda a quienes jugaron antes. Sale por la izquierda, hacia el pasado.',
 P:'la estrategia que adopta. Entra por arriba, desde el jugador.',
 Q:'la recompensa de esa estrategia. Sale por arriba, hacia el jugador.'};
// ---------- 3.1 Seis cables ----------
const RUTA={X:[[66,206],[206,206]],Y:[[354,206],[494,206]],R:[[494,282],[354,282]],S:[[206,282],[66,282]],P:[[246,92],[246,168]],Q:[[314,168],[314,92]]};
const SITIO={X:[136,182],Y:[424,182],R:[424,312],S:[130,312],P:[232,128,'end'],Q:[328,128,'start']};
const ZONA={X:[66,186,140,40],Y:[354,186,140,40],R:[354,262,140,40],S:[66,262,140,40],P:[222,92,48,74],Q:[290,92,48,74]};
export const cables=escena({
 tam:[560,324,14],
 controles:[elige('w','Cable',LETRAS.map(T=>`<span class="t${T}">${T}</span>`))],
 inicio:{w:[0,0,0,0,0,0],visto:[0,0,0,0,0,0],jug:0,t:0},libre:{visto:[1,1,1,1,1,1],jug:1,t:0},cartel:6,ajuste:{w:[0,0,0,0,1,0],t:0},
 zonas:S=>LETRAS.map((T,i)=>{const [x,y,w,h]=ZONA[T];return {panel:0,x,y,w,h,nombre:`Cable ${T}, ${PAPEL[T]}`,puesta:S.w[i]>.5,parche:{w:uno(i,6)}}}),
 pasos:[
  ...LETRAS.map((_,i)=>({ms:1300,a:{w:uno(i,6),visto:LETRAS.map((_,j)=>j<=i?1:0),...(i===4?{jug:1}:{})}})),
  {ms:3600,a:{w:[0,0,0,0,0,0],t:u=>u}}
 ],
 dibuja({w,visto,jug,t}){
  let s=op(jug,caja(206,34,148,58,{gris:true})+texto(262,69,'jugador',C.tinta,17)+letra(322,70,'ε',C.tinta,24));
  s+=caja(206,168,148,152,{letra:'A',t:62});
  LETRAS.forEach((T,i)=>{
   const on=w[i],o=Math.max(visto[i],on),[x,y,an='middle']=SITIO[T];
   if(on>.01){const c=RUTA[T];s+=op(on*.35,linea(c,C[T],15))}
   s+=op(.14+.86*o,cable(T,RUTA[T],{g:3+on*1.6}));
   s+=op(o,rotulo(x,y,PAPEL[T],C[T+'t'],15+on,an));
  });
  const L={X:[44,214],Y:[516,214],R:[516,290],S:[44,290]};
  for(const [T,[x,y]] of Object.entries(L))s+=op(.2+.8*visto[LETRAS.indexOf(T)],letra(x,y,T,C[T],29));
  s+=op(.2+.8*visto[4],letra(228,162,'P',C.P,25))+op(.2+.8*visto[5],letra(334,162,'Q',C.Q,25));
  // El circuito completo: observa, elige, actúa y cobra.
  const [,ar]=corriente(t*5,[{T:'X',ps:RUTA.X,a:.1,b:1,v:'x'},{T:'P',ps:RUTA.P,a:.2,b:1,v:'p'},{T:'Y',ps:RUTA.Y,a:1.2,b:2.1,v:'y'},{T:'R',ps:RUTA.R,a:2.5,b:3.4,v:'r'},{T:'S',ps:RUTA.S,a:3.8,b:4.8,v:'s'},{T:'Q',ps:RUTA.Q,a:3.8,b:4.7,v:'q'}]);
  return [lamina('',s+ar,{w:560,h:324,y:14,desc:'Lente parametrizado con sus seis cables y el jugador arriba'})];
 },
 lee({w}){const i=cual(w),T=LETRAS[i];return w[i]<.5?'Elige un cable o tócalo en el dibujo.':`<b class="t${T}">${T}</b> es ${LARGO[T]}`},
 meta:({w})=>w[5]>.5
});

// ---------- 3.2 Por dentro ----------
const K=(x,y)=>[74+(x+.55)*72,56+(4.6-y)*74];
const k=(...ps)=>ps.map(([x,y])=>K(x,y));
export const interior=escena({
 tam:[600,440],
 controles:[barra('p','Margen <span class="tP">p</span>',0,12,1,'P',pesos),barra('x','Costo <span class="tX">x</span>',0,8,1,'X',pesos)],
 inicio:{t:0,p:4,x:2,corta:0},libre:{t:5.2,corta:0},cartel:3,
 accion:{nombre:'Correr los dos pasos',clave:'t',de:0,hasta:5.2,ms:5800,sola:true},
 pasos:[
  {ms:2300,a:{t:1.5}},
  {ms:1900,a:{t:2.75}},
  {ms:1400,a:{t:3.7}},
  {ms:2000,a:{t:5.2}},
  {ms:1600,a:{corta:1}}
 ],
 dibuja({t,p,x,corta}){
  const P=Math.round(p),X=Math.round(x),y=P+X,r=demanda(y),q=P*r;
  const [mx,my]=K(.2,3.95),[Mx,My]=K(4.9,0);
  const cs=[
   {T:'X',ps:k([-.55,2.4],[1.35,2.4]),a:0,b:1,v:pesos(X)},
   {T:'P',ps:k([2,4.6],[2,2.75]),a:0,b:1,v:pesos(P)},
   {T:'X',ps:k([.75,2.4],[.75,1.55],[2.3,1.55],[2.3,1]),a:.5,b:1.45,v:pesos(X),copia:1},
   {T:'P',ps:k([2,3.45],[3.15,3.45],[3.15,1]),a:.4,b:1.45,v:pesos(P),copia:1,halo:true},
   {T:'Y',ps:k([2.65,2.4],[5.65,2.4]),a:1.6,b:2.6,v:pesos(y)},
   {T:'R',ps:k([5.65,.65],[4.05,.65]),a:2.85,b:3.7,v:r},
   {T:'S',ps:k([1.95,.65],[-.55,.65]),a:3.95,b:5,v:r}];
  const firmes=cs.filter(c=>!c.copia),copias=cs.filter(c=>c.copia);
  // Sin las copias, lo único que put ya no puede calcular es la ganancia.
  const [a1,r1]=corriente(t,firmes),[a2,r2]=corriente(t,copias),[a3,r3]=corriente(t,[{T:'Q',ps:k([3.75,1],[3.75,4.6]),a:3.95,b:5,v:pesos(q),halo:true}]);
  const [gx,gy]=K(2,2.4),[ux,uy]=K(3,.65);
  let s=marco(mx,my,Mx-mx,My-my,{r:14})+caligrafica(mx+28,my+38,'A',C.suave,32);
  s+=op(1-corta*.85,a2)+a1+op(1-corta*.75,a3);
  s+=caja(gx-47,gy-26,94,52,{nombre:'get',brillo:pulso(t,1,1.5),color:'Y'})+caja(ux-76,uy-26,152,52,{nombre:'put',brillo:Math.max(pulso(t,3.7,4.15),corta*.8),color:corta>.5?'T':'Q'});
  const [cx1,cy1]=K(.75,2.4),[cx2,cy2]=K(2,3.45);
  s+=op(1-corta,copia(cx1,cy1,'X')+copia(cx2,cy2,'P'));
  const et=(T,l,px,py,dx,dy,v,o)=>{const [a,b]=K(px,py);return letra(a+dx,b+dy+8,l,C[T],26)+op(o,valor(a+dx+(dx?Math.sign(dx)*0:0),b+dy-24,v,T))};
  s+=et('X','x',-.55,2.4,-24,0,pesos(X),1)+et('S','s',-.55,.65,-24,0,r,fase(t,4.92,5.1))+et('Y','y',5.65,2.4,24,0,pesos(y),fase(t,2.52,2.7))+et('R','r',5.65,.65,24,0,r,fase(t,2.76,2.92));
  const [pa,pb]=K(2,4.6),[qa,qb]=K(3.75,4.6);
  s+=letra(pa-24,pb+16,'p',C.P,26)+valor(pa-2,pb-18,pesos(P),'P')+letra(qa+26,qb+16,'q',C.Q,26)+op(fase(t,4.92,5.1)*(1-corta*2),valor(qa,qb-18,pesos(q),'Q'))+op(corta*2-1,valor(qa,qb-18,'?','Q'));
  s+=op(corta,fuerte(ux,My+27,'put no sabe quién es p ni quién es x',C.Tt,16));
  return [lamina('',s+r2+r1+r3,{w:600,h:440,desc:'Interior de un lente. get produce y. put recibe copias de p y x junto con r'})];
 },
 lee({p,x}){const P=Math.round(p),X=Math.round(x),y=P+X,r=demanda(y);return `De ida, <code>get</code> da <b class="tY">${pesos(y)}</b>. De vuelta, con <b class="tR">${r}</b> ${tazas(r)}, <code>put</code> da el pedido <b class="tS">${r}</b> y la ganancia ${pesos(P)} × ${r} = <b class="tQ">${pesos(P*r)}</b>.`},
 meta:({p,x})=>Math.round(p)===6&&Math.round(x)===2
});

// ---------- 3.3 Una función que recibe de uno en uno ----------
const TROZOS=[['p','P'],['x','X'],['r','R']];
export const curry=escena({
 tam:[580,270,18],
 controles:[elige('k','Argumentos',['Ninguno','Uno','Dos','Tres'],'N'),barra('p','Margen <span class="tP">p</span>',0,12,1,'P'),barra('r','Tazas <span class="tR">r</span>',0,20,1,'R')],
 inicio:{k:[1,0,0,0],p:4,r:17,firma:0,parte:0},libre:{firma:1,parte:0},cartel:3,
 pasos:[
  {ms:2600,a:{firma:u=>u}},
  {ms:1500,a:{k:[0,1,0,0]}},
  {ms:1500,a:{k:[0,0,1,0]}},
  {ms:1700,a:{k:[0,0,0,1]}},
  {ms:1700,a:{parte:1}}
 ],
 dibuja({k,p,r,firma,parte}){
  const n=k[1]+2*k[2]+3*k[3],P=Math.round(p),R=Math.round(r),v=[P,2,R],t=17;
  // La firma: lo que ya se entregó se apaga.
  let x0=104,s='';
  // Primero se señalan las tres entradas, una por una, y al final el resultado.
  const raya=(x,w,T,i)=>op(turno(firma,i,4),rect(x-5,38,w+10,29,C[T+'s'],C[T],1.8,7));
  s+=['P','X','R'].map((T,i)=>raya(x0+7*10.2+i*5*10.2,10.2,T,i)).join('')+raya(x0+7*10.2+15*10.2,61.2,'S',3)+codigo(x0,58,'put ::',C.tinta,t,'start');x0+=7*10.2;
  const partes=[['p','P',0],[' -> ','',0],['x','X',1],[' -> ','',1],['r','R',2],[' -> ','',2]];
  for(const [z,T,i] of partes){const o=1-.8*entre(n-i);s+=op(o,codigo(x0,58,z,T?C[T+'t']:C.tinta,t,'start',T?'font-weight="700"':''));x0+=z.length*10.2}
  s+=codigo(x0,58,'(',C.tinta,t,'start')+codigo(x0+10.2,58,'s',C.St,t,'start','font-weight="700"')+codigo(x0+20.4,58,', ',C.tinta,t,'start')+codigo(x0+40.8,58,'q',C.Qt,t,'start','font-weight="700"')+codigo(x0+51,58,')',C.tinta,t,'start');
  // La máquina con tres huecos.
  s+=caja(120,150,262,88,{brillo:entre(n-2.3),color:'Q'})+texto(251,226,'put',C.tinta,20,'middle','class="mf"');
  TROZOS.forEach(([l,T],i)=>{
   const x=164+i*87,u=entre(n-i),y=mezcla(96,176,u);
   s+=rect(x-29,160,58,32,C.niebla,C[T],2,16,'stroke-dasharray="5 4"');
   s+=op(entre(2.2*u),ficha(x,y,(l==='r'?'':'$')+v[i],T,{t:16}))+op(1-u*1.4,letra(x,183,l,C[T],22));
  });
  // Lo que queda por entregar.
  const quedan=['espera p, x y r','espera x y r','solo espera r','ya respondió'];
  s+=quedan.map((q,i)=>op(entre(1-Math.abs(n-i)*1.6),texto(251,268,q,C.grafito,17))).join('');
  const o=entre((n-2.4)/.6),d=parte*42,wq=Math.max(28,ancho(pesos(P*R),16)+17),xs=466,xq=xs+38+wq/2;
  s+=op(o,cable('N',[[384,194],[422,194]],{color:C.grafito})+op(1-parte*.65,fuerte(xs-27,203,'(',C.tinta,26,'end')+fuerte(xq+wq/2+8,203,')',C.tinta,26,'start')+fuerte(xs+22,205,',',C.tinta,22))+ficha(xs,194-d,R,'S',{sombra:false})+ficha(xq,194+d,pesos(P*R),'Q',{sombra:false}));
  s+=op(parte,codigo(xs,194-d-24,'fst',C.St,16)+codigo(xq,194+d+34,'snd',C.Qt,16));
  return [lamina('',s,{w:580,h:270,y:18,desc:'La función put recibe sus argumentos uno por uno'})];
 },
 lee({k,p,r}){const n=cual(k),P=Math.round(p),R=Math.round(r),h=['put','put '+P,`put ${P} 2`,`put ${P} 2 ${R}`][n],t=['p -> x -> r -> (s, q)','x -> r -> (s, q)','r -> (s, q)','(s, q)'][n].replaceAll('>','&gt;');return `<code>${h}</code> es de tipo <code>${t}</code>. ${n===3?`Vale <b>(${R}, ${P*R})</b>.`:n?'Todavía es una función.':'Es la función completa.'}`},
 meta:({k})=>k[2]>.5
});

// ---------- 3.4 El tipo de datos ----------
const DEF='data ParaLens p q x s y r where\n  MkLens :: (p -> x -> y)\n         -> (p -> x -> r -> (s, q))\n         -> ParaLens p q x s y r';
const mini=(w,o)=>{
 const R={X:[[30,140],[150,140]],Y:[[290,140],[410,140]],R:[[410,212],[290,212]],S:[[150,212],[30,212]],P:[[184,28],[184,104]],Q:[[256,104],[256,28]]},L={X:[16,130],Y:[424,130],R:[424,240],S:[16,240],P:[162,44],Q:[280,44]};
 return caja(150,104,140,144,{letra:'A',t:56})+LETRAS.map((T,i)=>{const e=Math.max(w[i],o[i]);return (w[i]>.01?op(w[i]*.35,linea(R[T],C[T],15)):'')+op(.2+.8*e,cable(T,R[T],{g:3+w[i]*1.6})+letra(L[T][0],L[T][1],T.toLowerCase(),C[T],27))}).join('');
};
// Enciende por turnos n cosas y al final las apaga. Cada una le pasa la luz a la siguiente.
const recorre=(u,n)=>veces(n,i=>{const a=.02+i*.9/n,b=.02+(i+1)*.9/n;return Math.min(fase(u,a,a+.07),1-fase(u,b,b+.07))});
export const etiquetas=escena({
 forma:'con-codigo',fluida:true,tam:[[440,280],[440,280]],
 controles:[elige('w','Letra',LETRAS.map(T=>`<span class="t${T}">${T.toLowerCase()}</span>`))],
 inicio:{w:[0,0,0,0,0,0],o:[1,1,1,1,1,1],f:[0,0,0,0]},libre:{o:[1,1,1,1,1,1],f:[0,0,0,0]},cartel:0,ajuste:{w:[1,0,0,0,0,0],f:[0,0,0,0]},
 pasos:[
  {ms:3400,a:{w:u=>recorre(u,6),f:[1,0,0,0]},ventana:{f:[0,.1]}},
  {ms:1300,a:{o:[1,1,0,0,1,0],f:[0,1,0,0]}},
  {ms:1300,a:{o:[1,0,1,1,1,1],f:[0,0,1,0]}},
  {ms:1300,a:{o:[1,1,1,1,1,1],f:[0,1,1,1]}},
  {ms:3200,a:{f:[1,0,0,1],w:u=>{const [p,x,y]=recorre(u,3);return [x,y,y,x,p,p]}},ventana:{f:[0,.1]}}
 ],
 dibuja({w,o,f}){
  const foco=LETRAS.filter((_,j)=>w[j]>.5).map(T=>'foco-'+T.toLowerCase()).join(' ');
  return [lamina('',mini(w,o),{w:440,h:280,desc:'Lente con sus seis letras'}),`<div class="${foco}">${ventana(DEF,{titulo:'Arena.hs',activa:[1,2,3,4].filter(j=>f[j-1]>.5),tenue:true})}</div>`];
 },
 lee({w}){const i=cual(w);if(w[i]<.5)return 'Elige una letra para encontrarla en el dibujo y en el código.';
  const T=LETRAS[i],d={X:'Aparece en <code>get</code> y en <code>put</code>. Los dos pasos necesitan saber qué se observó.',Y:'Es lo único que entrega <code>get</code>.',R:'Solo la recibe <code>put</code>, porque llega desde el futuro.',S:'Es la primera mitad de lo que entrega <code>put</code>.',P:'Aparece en <code>get</code> y en <code>put</code>. Los dos pasos necesitan la estrategia.',Q:'Es la segunda mitad de lo que entrega <code>put</code>.'};
  return `<b class="t${T}">${T.toLowerCase()}</b> es ${LARGO[T].split('. ')[0].replace(/<\/?b>/g,'')}. ${d[T]}`},
 meta:({w})=>w[2]>.5
});

// ---------- 3.5 Lentes sin parámetros ----------
export const enfoque=escena({
 forma:'dos',tam:[[430,310],[430,310]],
 controles:[barra('e','Edad nueva <span class="tR">r</span>',10,40,1,'R')],
 inicio:{nada:0,k:0,t:0,e:21},libre:{nada:1,k:1,t:3.2},cartel:3,
 accion:{nombre:'Mirar y reemplazar',clave:'t',de:0,hasta:3.2,ms:3400,sola:true},
 pasos:[
  {ms:2400,a:{nada:u=>u}},
  {ms:1500,a:{k:1}},
  {ms:1500,a:{t:1.3}},
  {ms:2000,a:{t:3.2}},
  {ms:3600,a:{t:u=>3.2*u}}
 ],
 dibuja({nada,k,t,e}){
  const E=Math.round(e);
  // Izquierda: los cables de tipo 1 se borran.
  let a=caja(150,130,130,124,{letra:'A',t:54})+cable('X',[[40,166],[150,166]])+cable('S',[[150,218],[40,218]])+cable('Y',[[280,166],[390,166]])+cable('R',[[390,218],[280,218]]);
  a+=letra(22,174,'X',C.X,26)+letra(22,226,'S',C.S,26)+letra(408,174,'Y',C.Y,26)+letra(408,226,'R',C.R,26);
  a+=op(1-k,cable('N',[[188,62],[188,130]],{color:C.suave,guion:'6 5'})+cable('N',[[242,130],[242,62]],{color:C.suave,guion:'6 5'})+fuerte(188,52,'1',C.grafito,20)+fuerte(242,52,'1',C.grafito,20));
  // Por los cables de tipo 1 siempre pasa lo mismo.
  a+=op(1-k*3,corriente(nada*2.1,[{T:'N',ps:[[188,62],[188,130]],a:0,b:1,v:'∗',tenue:0,flecha:false},{T:'N',ps:[[242,130],[242,62]],a:1.1,b:2.1,v:'∗',tenue:0,flecha:false}],{g:.01})[1]);
  a+=op(k,texto(215,76,'Los cables de tipo 1',C.grafito,16)+texto(215,98,'no llevan información',C.grafito,16));
  // Derecha: una ficha con dos campos. El lente enfoca la edad.
  const ficha_=(x,y,edad,o,nuevo)=>op(o,rect(x,y,150,108,C.caja,nuevo?C.S:C.X,2.4,10)+texto(x+14,y+30,'nombre',C.suave,14,'start')+fuerte(x+136,y+30,'Ana',C.tinta,17,'end')+linea([[x+10,y+46],[x+140,y+46]],C.linea,1.4)+texto(x+14,y+78,'edad',C.suave,14,'start')+(edad===null?'':fuerte(x+136,y+79,edad,nuevo?C.St:C.tinta,19,'end')));
  // La flecha de get y la caja de put se dibujan cuando les toca, no antes.
  const mira=entre((t-.05)/1.05),rep=entre((t-1.6)/1.45);
  // Lo que todavía no toca se asoma apenas: se ve cuánto falta, pero no lo que va a salir.
  const asoma=o=>.14+.86*o,g1=fase(t,0,.2),g2=fase(mira,.9,1),g3=fase(t,1.35,1.6),g4=fase(rep,.6,.8);
  let b=ficha_(16,54,17,1,false)+letra(91,46,'x',C.X,24)+rect(24,106,134,48,'none',C.Y,2.6,8,'stroke-dasharray="6 5"');
  const [ya,yb]=corriente(mira,[{T:'Y',ps:[[166,126],[306,126]],a:0,b:1,v:17}]),[xa,xb]=corriente(rep,[{T:'X',ps:[[166,146],[222,146],[222,206]],a:0,b:.45,v:'ficha',t:13},{T:'R',ps:[[316,230],[250,230]],a:0,b:.45,v:E}]);
  b+=op(.5+.5*g1,ya)+op(asoma(g1),texto(236,116,'get',C.tinta,17,'middle','class="mf"')+letra(g2>0?362:330,134,'y',C.Y,24))+op(g2,valor(330,126,17,'Y',{t:16}));
  b+=op(.5+.5*g3,xa)+op(asoma(g3),caja(196,208,52,44,{nombre:'put',t:17,brillo:pulso(rep,.45,.68,.11),color:'S'})+letra(372,238,'r',C.R,24))+op(g3,valor(340,230,E,'R',{t:16}));
  b+=op(asoma(g4),cable('S',[[196,230],[168,230]],{g:3})+ficha_(16,176,null,1,true)+letra(91,302,'s',C.S,24))+op(g4,fuerte(152,255,E,C.St,19,'end'))+yb+xb;
  return [lamina('Un parámetro con un solo valor',a,{w:430,h:310}),lamina('Mirar y reemplazar',b,{w:430,h:310})];
 },
 lee({e}){const E=Math.round(e);return `<code>get</code> mira la ficha y entrega <b class="tY">17</b>. <code>put</code> recibe la ficha y <b class="tR">${E}</b>, y entrega una ficha <b class="tS">nueva</b> con esa edad. El nombre no se toca.`},
 meta:({e})=>Math.round(e)===18
});
