// Capítulo 12. Votar por una cadena, comprar firmas, sacar el dinero a tiempo y repartirse un veto.
import {C,lamina,texto,fuerte,rotulo,op,fase,cual,mezcla,entre,suave,viaje,rect,punto,linea,si,valor,barra,elige,cifra,pesos,veces,cable,mover} from '../dibujo.js';
import {escena} from '../guion.js';
import {posturas,mejores} from './subastas.js';

// ---------- 12.1 Votar por la cadena ----------
// Cobra quien vota por el bloque que queda en la punta.
export const votacion=(tarde,a,b)=>{const p=tarde?[a,b]:[4,4],n=[4,5].map(k=>p.filter(x=>x===k).length),gana=n[0]===n[1]?0:n[0]>n[1]?4:5;return {p,n,gana,cobra:p.map(x=>x===gana?2:0)}};
export const validadores=escena({
 tam:[680,286,30],fluida:true,
 controles:[elige('tarde','El bloque 5',['no existe','llegó tarde'],'N'),elige('v1','Validador 1 vota por el',['4','5'],'P'),elige('v2','Validador 2 vota por el',['4','5'],'P')],
 inicio:{tarde:[1,0],v1:[1,0],v2:[1,0],nuevo:0,votos:0,paga:0},libre:{nuevo:1,votos:1,paga:1},cartel:4,
 accion:{nombre:'Repetir la votación',clave:'votos',de:0,hasta:1,ms:1900},
 pasos:[
  {ms:1600,a:{nuevo:1}},
  {ms:2000,a:{votos:u=>u}},
  {ms:1300,a:{paga:1}},
  {ms:1900,a:{tarde:[0,1]}},
  {ms:1900,a:{v2:[0,1]}},
  {ms:1900,a:{v1:[0,1]}}
 ],
 dibuja({tarde,v1,v2,nuevo,votos,paga}){
  // w: cuánto del camino hacia el bloque 5 lleva cada voto. Si el 5 no existe, todos se quedan en el 4.
  const t=tarde[1],w=[v1[1]*t,v2[1]*t],lado=62,m=lado/2,B={1:[66,165],2:[180,165],3:[294,165],4:[420,mezcla(165,92,t)],5:[420+46*(1-t),244]};
  const ya=fase(votos,.8,1),juntos=(1-w[0])*(1-w[1])+w[0]*w[1],g4=ya*fase((1-w[0])*(1-w[1]),.6,1),g5=ya*fase(w[0]*w[1],.6,1),emp=ya*fase(Math.abs(w[0]-w[1]),.6,1);
  const bloque=(k,g,gris=0)=>{const [x,y]=B[k],c=(f,q)=>rect(x-m,y-m,lado,lado,C.caja,f,q,9);return op(g,rect(x-m-6,y-m-6,lado+12,lado+12,C.Ss,'none',0,13))+c(C.borde,2)+op(gris,c(C.suave,2))+op(g,c(C.S,3))+op(1-gris,fuerte(x,y+9,k,C.tinta,26))+op(gris,fuerte(x,y+9,k,C.suave,26))};
  const une=(a,b,g)=>{const [x,y]=B[a],[X,Y]=B[b],ps=[[x-m-2,y],[X+m+5,Y+(y-Y)*.12]];return cable('N',ps,{color:C.suave,g:2.4,r:0})+op(g,cable('N',ps,{color:C.S,g:3.6,r:0}))};
  const hay=.18+.82*nuevo;
  let s=une(2,1,ya)+une(3,2,ya)+op(hay,une(4,3,g4))+op(t*nuevo,une(5,3,g5));
  for(const k of [1,2,3])s+=bloque(k,ya)+[0,1].map(i=>punto(B[k][0]-9+i*18,B[k][1]+50,6,C.P)).join('');
  s+=op(hay,bloque(4,g4,g5))+op(t*nuevo,bloque(5,g5,g4)+texto(B[5][0],B[5][1]+52,'llegó tarde',C.grafito,14))+texto(180,B[1][1]+78,'dos votos cada uno',C.grafito,14)+texto(180,62,'cada bloque apunta al anterior',C.grafito,15);
  // Los votos salen de cada validador y se quedan junto al bloque. Al cambiar de opinión van de un bloque al otro.
  const V=[[606,96],[606,236]];let votan='';
  for(const i of [0,1]){
   const [x,y]=V[i],u=viaje(entre((votos-.1*i)/.7)),X=B[4][0]+m+20+30*Math.sin(Math.PI*w[i]),Y=mezcla(B[4][1],244,w[i])+(i?13:-13)*juntos,vx=mezcla(x,X,u),vy=mezcla(y,Y,u);
   s+=op(hay,punto(x,y,25,C.Ps,C.P,2.4)+texto(x,y-35,`Validador ${i+1}`,C.tinta,15));
   votan+=op(hay,punto(vx,vy,mezcla(11,9,u),C.P,C.lamina,2)+fuerte(vx,vy+4.5,i+1,'#1e2230',12));
   s+=op(paga*(g4*(1-w[i])+g5*w[i]),valor(x,y+44,'cobra 2','Q',{t:15}))+op(paga*emp,valor(x,y+44,'cobra 0','Q',{t:15}));
  }
  s+=op(paga*emp,fuerte(420,172,'empate',C.Qt,15))+votan;
  return [lamina('',s,{w:680,h:286,y:30,desc:'Una cadena de bloques con los votos de dos validadores'})];
 },
 lee({tarde,v1,v2}){const h=cual(tarde)===1,{gana}=votacion(h,4+cual(v1),4+cual(v2));return !h?'Los dos votan por el 4 y cobran <b>2</b>. Nadie quiere cambiar su voto.':gana?`Los dos votan por el ${gana} y cobran <b>2</b>. Si uno cambiara, dejaría de cobrar.`:'Un voto para cada bloque. Ninguno gana y nadie cobra. A cualquiera le convendría votar igual que el otro.'},
 meta:({tarde,v1,v2})=>cual(tarde)===1&&cual(v1)===0&&cual(v2)===0
});

// ---------- 12.2 Comprar tres firmas ----------
export const SUELDO=2,CASTIGO=.5,porFirma=d=>SUELDO+CASTIGO*d,seguro=b=>(b/3-SUELDO)/CASTIGO,miles=v=>'$'+cifra(v,1)+' mil';
export const soborno=escena({
 forma:'dos',tam:[[430,350],[430,350]],
 controles:[barra('d','Depósito por firmante',0,120,4,'S',miles),barra('b','Botín',30,180,30,'Q',miles)],
 inicio:{d:40,b:90,crece:0,multa:0,suma:0,curva:0},libre:{crece:1,multa:1,suma:1,curva:1},cartel:3,
 pasos:[
  {ms:1900,a:{crece:1}},
  {ms:1900,a:{multa:1}},
  {ms:2200,a:{suma:u=>u}},
  {ms:2700,a:{curva:u=>u}},
  {ms:1700,a:{d:56}},
  {ms:2700,a:{b:150,d:96},ventana:{b:[0,.4],d:[.45,1]}}
 ],
 dibuja({d,b,crece,multa,suma,curva}){
  const e=1.3,x0=112,c=porFirma(d),w1=SUELDO*e,w2=CASTIGO*d*e*multa;let s=texto(20,30,'lo que cuesta que cada quien firme en falso',C.grafito,15,'start');
  const tira=(x,y)=>rect(x,y,w1,28,C.S)+rect(x+w1,y,w2,28,C.T);
  for(const i of [0,1,2]){
   // Una copia de cada costo baja a formar la suma.
   const y=52+i*40,v=suave(entre((suma-.13*i)/.62));
   s+=texto(x0-12,y+19,`Firmante ${i+1}`,C.tinta,15,'end')+op(.3+.7*fase(crece,.1*i,.1*i+.4),tira(x0,y));
   s+=op(fase(crece,.1*i+.2,.1*i+.7)*(1-multa*4),fuerte(x0+w1+w2+8,y+20,miles(SUELDO),C.St,15,'start'))+op(multa*2-1,fuerte(x0+w1+w2+8,y+20,miles(c),C.Tt,15,'start'));
   if(v>0){const X=x0+v*i*c*e,Y=mezcla(y,206,v);s+=op(v*8,tira(X,Y)+(i?op(v,linea([[X,Y],[X,Y+28]],C.lamina,1.8)):''))}
  }
  const t=fase(suma,.82,1);
  s+=op(t,texto(x0-12,226,'Las tres',C.tinta,15,'end')+fuerte(x0+3*c*e+8,226,miles(3*c),C.Tt,15,'start'));
  s+=texto(x0-12,274,'Botín',C.tinta,15,'end')+op(1-crece,rect(x0,254,b*e,28,C.Qs))+rect(x0,254,b*e*crece,28,C.Q)+op(crece*2-1,fuerte(x0+b*e*crece+8,274,miles(b),C.Qt,15,'start'));
  s+=rect(20,312,13,13,C.S)+texto(39,324,'sueldo que deja de ganar',C.grafito,14,'start')+rect(222,312,13,13,C.T)+texto(241,324,'depósito que pierde',C.grafito,14,'start');
  // A la derecha, el costo de las tres firmas para cualquier depósito. Las líneas se trazan y después se ve quién gana.
  const X=v=>62+v*2.85,Y=v=>284-v*1.24,q=Math.max(0,Math.min(120,seguro(b))),l1=fase(curva,0,.35),l2=fase(curva,.22,.72),zona=fase(curva,.74,1),cabe=w=>entre((w-92)/18);
  const recta=(h,f)=>linea([[X(0),Y(3*porFirma(0))],[X(120*h),Y(3*porFirma(120*h))]],f,3.4),botin=(h,f)=>linea([[62,Y(b)],[62+342*h,Y(b)]],f,3);
  let D=op(zona,rect(62,44,X(q)-62,240,C.Qs,'none',0,0,'opacity=".8"')+rect(X(q),44,404-X(q),240,C.Ss,'none',0,0,'opacity=".9"'));
  for(const v of [0,50,100,150])D+=linea([[62,Y(v)],[404,Y(v)]],C.linea,1)+texto(54,Y(v)+5,v,C.suave,13,'end');
  for(const v of [0,40,80,120])D+=texto(X(v),304,v,C.suave,13);
  D+=op(.16*(1-l1),botin(1,C.Q))+op(.16*(1-l2),recta(1,C.T))+op(l1*9,botin(l1,C.Q))+op(l2*9,recta(l2,C.T));
  D+=op(fase(curva,.66,.82),linea([[X(q),44],[X(q),284]],C.tinta,1.6,'none','stroke-dasharray="6 5"'))+op(zona,op(cabe(X(q)-62),rotulo((62+X(q))/2,38,'conviene atacar',C.Qt,14))+op(cabe(404-X(q)),rotulo((404+X(q))/2,38,'no conviene',C.St,14)));
  // Cada letrero tiene dos lugares, para no quedar sobre una línea.
  const alto=entre((b-96)/18),lejos=entre((b-38)/14);
  D+=op(fase(curva,.2,.4),op(1-lejos,rotulo(400,Y(b)-9,'botín',C.Qt,14,'end'))+op(lejos,rotulo(68,Y(b)-9,'botín',C.Qt,14,'start')))+op(fase(curva,.6,.78),op(1-alto,rotulo(X(93)-10,Y(3*porFirma(93))-18,'tres firmas',C.Tt,14,'end'))+op(alto,rotulo(X(42),Y(3*porFirma(42))+32,'tres firmas',C.Tt,14,'start')));
  D+=op(entre((120*l2-d)/8+.5)*entre(l2*9),punto(X(d),Y(3*c),8,C.T,C.lamina,2.5))+texto(233,332,'depósito de cada firmante, en miles',C.grafito,15);
  return [lamina('',s,{w:430,h:350,desc:'Lo que cuesta comprar cada firma, la suma de las tres y el botín'}),lamina('',op(.45+.55*fase(curva,0,.2),D),{w:430,h:350,desc:'Costo de las tres firmas según el depósito, comparado con el botín'})];
 },
 lee({d,b}){const D=Math.round(d/4)*4,c=3*porFirma(D),g=b-c;return `Comprar las tres firmas cuesta <b>${miles(c)}</b> y el botín es de ${miles(b)}. ${g>.01?`El ataque deja ${miles(g)}.`:g>-.01?'Atacar ya no deja nada.':'Atacar sale más caro que lo que se gana.'}`},
 meta:({d,b})=>Math.round(b)===120&&Math.round(d)===76
});

// ---------- 12.3 Sacar el dinero o esperar ----------
const ONCE=veces(11,i=>i*10);
const queda=(c,s)=>[s/c+100-s,s/c];
// En pesos: el promedio, o la cantidad segura que a Eva le daría lo mismo si le duele perder (raíz cuadrada).
export const vale=(riesgo,p,c,s)=>{const [a,b]=queda(c,s);return riesgo?((1-p)*Math.sqrt(a)+p*Math.sqrt(b))**2:(1-p)*a+p*b};
const enRejilla=({s,c})=>Math.abs(s/10-Math.round(s/10))<1e-6&&Math.abs(c*2-Math.round(c*2))<1e-6;
const opciones=({p,c,riesgo})=>ONCE.map(x=>mezcla(vale(0,p/100,c,x),vale(1,p/100,c,x),riesgo[1]));
export const retiro=escena({
 forma:'dos',tam:[[430,350],[430,350]],
 controles:[barra('p','Probabilidad de quiebra',0,100,5,'N',v=>cifra(v)+' %'),barra('c','Dólares de adentro por uno de afuera',1,5,.5,'Q',v=>cifra(v,1)),barra('s','Eva saca',0,100,10,'P',pesos),elige('riesgo','A Eva le importa',['el promedio','no perderlo todo'],'R')],
 inicio:{p:40,c:2,s:0,riesgo:[1,0],crece:0,bar:0},libre:{crece:1,bar:1.1},cartel:4,
 salto:S=>[enRejilla(S),mejores(opciones(S))],
 pasos:[
  {ms:2600,a:{crece:u=>u}},
  {ms:1900,a:{s:100}},
  {ms:2500,a:{bar:1.1,s:0},ventana:{s:[0,.4],bar:[.3,1]}},
  {ms:1900,a:{p:60}},
  {ms:1700,a:{s:100}},
  {ms:2300,a:{p:40,riesgo:[0,1],s:60}}
 ],
 dibuja({p,c,s,riesgo,crece,bar}){
  const e=2.05,y0=276,[a,b]=queda(c,s),fuera=s/c,sube=fase(crece,0,.5),quiebra=fase(crece,.58,.9);
  // Mientras algo se mueve se escriben enteros. Al llegar, con su decimal si lo tiene.
  const quieto=enRejilla({s,c}),$=v=>pesos(+v.toFixed(quieto?1:0));
  let g='';
  for(const [i,[x,n]] of [[134,'la plataforma paga'],[298,'la plataforma quiebra']].entries()){
   const h1=fuera*e,h2=(100-s)*e,H=h2*sube,cabe=h=>entre((h-22)/12),adentro=i?1-quiebra:1;
   g+=rect(x-54,y0-h1,108,h1,C.S)+op(1-sube,rect(x-54,y0-h1-h2,108,h2,C.Xs))+op(adentro,rect(x-54,y0-h1-H,108,H,C.X)+op(cabe(H),fuerte(x,y0-h1-H/2+6,$(100-s),C.sobre,16)));
   g+=op(cabe(h1),fuerte(x,y0-h1/2+6,$(fuera),C.sobre,16));
   if(i)g+=op(quiebra,rect(x-54,y0-h1-h2,108,h2,'none',C.Q,1.8,0,'stroke-dasharray="6 5"')+op(cabe(h2),texto(x,y0-h1-h2/2+6,`pierde ${$(100-s)}`,C.Qt,15)));
   g+=texto(x,y0+22,n,C.tinta,15)+op(i?fase(crece,.8,1):fase(crece,.4,.6),fuerte(x,y0+46,`queda ${$(i?b:a)}`,C.Qt,17));
  }
  g+=linea([[44,y0],[388,y0]],C.suave,1.4)+rect(66,20,13,13,C.S)+texto(85,32,'lo que saca',C.grafito,14,'start')+rect(196,20,13,13,C.X)+texto(215,32,'lo que deja adentro',C.grafito,14,'start');
  const k=opciones({p,c,riesgo}),foco=fase(bar,.75,1.05),G=posturas(k,ONCE,{tope:Math.max(...k,1)*1.14,mia:s/10,foco,crece:bar,L:50,R:410}),claro=w=>entre(w*3-2);
  const D=op(.35+.65*entre(bar*4),op(claro(riesgo[0]),texto(230,32,'lo que queda en promedio',C.grafito,15))+op(claro(riesgo[1]),texto(230,32,'dinero seguro que le daría lo mismo',C.grafito,15))+G.s+op(foco,k.map((v,i)=>texto(G.cx(i),G.y(v)-9,cifra(v,0),C.Qt,13)).join(''))+texto(230,334,'cuánto saca',C.grafito,15));
  return [lamina('',g,{w:430,h:350,desc:'Lo que le queda a Eva si la plataforma paga y si quiebra'}),lamina('',D,{w:430,h:350,desc:'Lo que vale para Eva cada cantidad que podría sacar'})];
 },
 lee({p,c,riesgo}){const z=cual(riesgo),P=Math.round(p/5)*5,K=Math.round(c*2)/2,k=ONCE.map(x=>vale(z,P/100,K,x)),m=Math.max(...k),i=ONCE.filter((_,j)=>Math.abs(k[j]-m)<1e-9),igual=i.length>1;return `${igual?'Con estos números le da lo mismo sacar mucho, poco o nada.':`Lo mejor es ${i[0]?`sacar ${pesos(i[0])}`:'no sacar nada'}.`} ${z?'':K===1?'Si salir no cuesta de más, conviene sacar todo ante cualquier riesgo.':`Con ese costo, conviene sacar todo si la probabilidad de quiebra pasa de <b>${cifra(100*(1-1/K),0)} %</b>.`}`.trim()},
 meta:({p,c,riesgo})=>cual(riesgo)===0&&Math.round(c*2)===8&&Math.round(p/5)===15
});

// ---------- 12.4 Quién carga con el veto ----------
const CINCO=[0,2,4,6,8],COSTO=.0115;
export const netoVeto=(mio,otro)=>(mio+otro>=10?0:-8)-COSTO*mio;
export const quieren=(a,b)=>[CINCO.some(x=>netoVeto(x,b)>netoVeto(a,b)+1e-9),CINCO.some(x=>netoVeto(x,a)>netoVeto(b,a)+1e-9)];
const GX=70,GY=62,GW=66,GH=48;
export const veto=escena({
 forma:'dos',tam:[[430,360],[430,360]],
 controles:[barra('a','Ana bloquea',0,8,2,'P',v=>cifra(v)+' %'),barra('b','Beto bloquea',0,8,2,'P',v=>cifra(v)+' %')],
 inicio:{a:0,b:0,umbral:0,malla:0,eq:0},libre:{umbral:1,malla:1,eq:1},cartel:4,
 salto:({a,b})=>[a+b>=9.99,''],
 pasos:[
  {ms:2000,a:{umbral:u=>u}},
  {ms:2300,a:{a:4,b:6},ventana:{b:[0,.55],a:[.45,1]}},
  {ms:1700,a:{a:8,b:8}},
  {ms:1900,a:{malla:1}},
  {ms:2200,a:{eq:1,a:4,b:6}},
  {ms:2100,a:{a:0,b:0}}
 ],
 zonas:S=>CINCO.flatMap((b,i)=>CINCO.map((a,j)=>({panel:1,x:GX+j*GW,y:GY+i*GH,w:GW,h:GH,nombre:`Ana bloquea ${a} %, Beto ${b} %`,puesta:Math.round(S.a)===a&&Math.round(S.b)===b,parche:{a,b}}))),
 dibuja({a,b,umbral,malla,eq}){
  const y=v=>292-v*14,frena=a+b>=9.99,cabe=v=>entre((v-1)/.7);
  let s=rect(104,y(16),92,y(0)-y(16),C.niebla,'none',0,6)+rect(104,y(b),92,b*14,C.Z)+rect(104,y(a+b),92,a*14,C.R)+linea([[60,292],[270,292]],C.suave,1.4);
  // Si el letrero de Ana cae justo sobre el umbral, se recorre hacia arriba.
  const alto=b+a/2,sube=Math.max(0,1.1-Math.abs(alto-10));
  s+=op(cabe(a),fuerte(150,y(alto+sube)+6,`Ana ${cifra(a,0)} %`,C.sobre,15))+op(cabe(b),fuerte(150,y(b/2)+6,`Beto ${cifra(b,0)} %`,C.sobre,15));
  // El umbral se traza de lado a lado y deja escrito su número.
  const raya=h=>linea([[74,y(10)],[74+188*h,y(10)]],C.tinta,2.6,'none','stroke-dasharray="8 6"'),u=fase(umbral,0,.6);
  s+=op(.2*(1-u),raya(1))+op(u*9,raya(u))+op(.2+.8*fase(umbral,.45,.7),texto(270,y(10)+5,'10 %',C.tinta,15,'start','font-weight="650"'));
  s+=texto(150,318,'fichas bloqueadas entre los dos',C.grafito,15)+op(fase(umbral,.65,1),fuerte(150,344,frena?'La propuesta se frena':'La propuesta pasa',frena?C.St:C.Qt,17));
  let D=op(.35+.65*malla,texto(GX+2.5*GW,24,'lo que bloquea Ana',C.grafito,15)+`<g transform="translate(18 ${GY+2.5*GH}) rotate(-90)">${texto(0,0,'lo que bloquea Beto',C.grafito,15)}</g>`+CINCO.map((q,i)=>texto(GX+(i+.5)*GW,GY-12,q+' %',C.suave,14)+texto(GX-9,GY+(i+.5)*GH+5,q+' %',C.suave,14,'end')).join(''));
  for(const [i,q] of CINCO.entries())for(const [j,p] of CINCO.entries()){
   const f=p+q>=10,x=GX+j*GW,Y=GY+i*GH,[v,w]=quieren(p,q),o=fase(malla,(i+j)*.06,(i+j)*.06+.5),n=texto(x+GW/2,Y+GH/2+5,p+q+' %',f?C.St:C.grafito,15),c=(r,b)=>rect(x+2,Y+2,GW-4,GH-4,r,b,1.3,7);
   D+=op(.7*(1-o),c(C.niebla,C.linea))+op(o,(f?c(C.Ss,C.S):c(C.niebla,C.linea))+(!v&&!w?op(1-eq*2,n)+op(eq*2-1,si(x+GW/2,Y+GH/2,13)):n));
  }
  // El marco va de una combinación a otra.
  D+=op(malla,rect(GX+a/2*GW+2,GY+b/2*GH+2,GW-4,GH-4,'none',C.tinta,3,7)+rect(GX,GY+5*GH+16,14,14,C.Ss,C.S,1.2,3)+texto(GX+20,GY+5*GH+28,'se frena',C.grafito,14,'start'))+op(eq,si(GX+120,GY+5*GH+23,9)+texto(GX+135,GY+5*GH+28,'nadie quiere cambiar',C.grafito,14,'start'));
  return [lamina('',mover(50,-26,s),{w:430,h:360,desc:'Fichas bloqueadas por Ana y Beto frente al umbral de diez por ciento'}),lamina('',D,{w:430,h:360,desc:'Las veinticinco combinaciones y cuáles son equilibrio'})];
 },
 lee({a,b}){const A=Math.round(a/2)*2,B=Math.round(b/2)*2,f=A+B>=10,[u,v]=quieren(A,B),mejor=o=>{const x=CINCO.reduce((m,x)=>netoVeto(x,o)>netoVeto(m,o)+1e-9?x:m,0);return x?`bloquear ${x} %`:'no bloquear nada'};return `${f?`Entre los dos juntan ${A+B} % y la frenan.`:`Juntan ${A+B} % y no alcanza.`} ${!u&&!v?'<b>Nadie quiere cambiar.</b>':u?`A Ana le convendría ${mejor(B)}.`:`A Beto le convendría ${mejor(A)}.`}`},
 meta:({a,b})=>Math.round(a)===2&&Math.round(b)===8
});
