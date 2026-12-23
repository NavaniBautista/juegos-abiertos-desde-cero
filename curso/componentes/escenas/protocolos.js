// Capítulo 12. Votar por una cadena, comprar firmas, sacar el dinero a tiempo y repartirse un veto.
import {C,lamina,texto,fuerte,rotulo,letra,op,fase,cual,mezcla,entre,suave,rect,punto,linea,si,no,ficha,valor,barra,elige,cifra,pesos,veces,junta,flecha,cable,trazo,mover} from '../dibujo.js';
import {escena} from '../guion.js';
import {posturas,dos} from './subastas.js';

// ---------- 12.1 Votar por la cadena ----------
// Cobra quien vota por el bloque que queda en la punta.
export const votacion=(tarde,a,b)=>{const p=tarde?[a,b]:[4,4],n=[4,5].map(k=>p.filter(x=>x===k).length),gana=n[0]===n[1]?0:n[0]>n[1]?4:5;return {p,n,gana,cobra:p.map(x=>x===gana?2:0)}};
export const validadores=escena({
 tam:[680,330],
 controles:[elige('tarde','El bloque 5',['no existe','llegó tarde'],'N'),elige('v1','Validador 1 vota por el',['4','5'],'P'),elige('v2','Validador 2 vota por el',['4','5'],'P')],
 inicio:{tarde:[1,0],v1:[1,0],v2:[1,0],nuevo:0,votos:0,paga:0},libre:{nuevo:1,votos:1,paga:1},cartel:4,
 accion:{nombre:'Repetir la votación',clave:'votos',de:0,hasta:1,ms:1700,sola:true},
 pasos:[
  {ms:1300,a:{nuevo:1}},
  {ms:1700,a:{votos:1}},
  {ms:1300,a:{paga:1}},
  {ms:1700,a:{tarde:[0,1]}},
  {ms:2100,a:{v2:[0,1],votos:u=>u<.2?1-u*5:(u-.2)/.8},ventana:{v2:[0,.25]}},
  {ms:2100,a:{v1:[0,1],votos:u=>u<.2?1-u*5:(u-.2)/.8},ventana:{v1:[0,.25]}}
 ],
 dibuja({tarde,v1,v2,nuevo,votos,paga}){
  const t=tarde[1],hay=cual(tarde)===1,{p,gana,cobra,n}=votacion(hay,4+cual(v1),4+cual(v2)),lado=62,B={1:[66,165],2:[180,165],3:[294,165],4:[420,mezcla(165,92,t)],5:[420,244]};
  const listo=votos>=.999&&nuevo>.9,bloque=(k,o=1,f='')=>{const [x,y]=B[k],g=listo&&(k<=3||k===gana),mal=listo&&k>3&&k!==gana;return op(o,(g?rect(x-lado/2-6,y-lado/2-6,lado+12,lado+12,C.Ss,'none',0,13):'')+rect(x-lado/2,y-lado/2,lado,lado,C.caja,g?C.S:mal&&gana?C.suave:C.borde,g?3:2,9,f)+fuerte(x,y+9,k,mal&&gana?C.suave:C.tinta,26))};
  const une=(a,b,o,g)=>{const [x,y]=B[a],[X,Y]=B[b];return op(o,cable('N',[[x-lado/2-2,y],[X+lado/2+5,Y+(y-Y)*.12]],{color:g?C.S:C.suave,g:g?3.6:2.4,r:0}))};
  let s=une(2,1,1,listo)+une(3,2,1,listo)+une(4,3,nuevo,listo&&gana===4)+une(5,3,t*nuevo,listo&&gana===5);
  for(const k of [1,2,3])s+=bloque(k)+[0,1].map(i=>punto(B[k][0]-9+i*18,B[k][1]+50,6,C.P)).join('');
  s+=bloque(4,nuevo)+bloque(5,t*nuevo)+op(t*nuevo,texto(B[5][0],B[5][1]+52,'llegó tarde',C.grafito,14))+texto(180,B[1][1]+78,'dos votos cada uno',C.grafito,14)+texto(180,62,'cada bloque apunta al anterior',C.grafito,15);
  // Los votos salen de cada validador y se quedan junto al bloque.
  const V=[[606,96],[606,236]];
  for(const i of [0,1]){
   const [x,y]=V[i],[X,Y]=B[p[i]],col=[X+lado/2+20,Y+(p[0]===p[1]?(i?13:-13):0)],u=suave(entre(votos));
   s+=op(nuevo,punto(x,y,25,C.Ps,C.P,2.4)+texto(x,y-35,`Validador ${i+1}`,C.tinta,15));
   s+=op(nuevo,punto(mezcla(x,col[0],u),mezcla(y,col[1],u),u>=1?9:11,C.P,C.lamina,2)+fuerte(mezcla(x,col[0],u),mezcla(y,col[1],u)+4.5,i+1,'#1e2230',12));
   s+=op(paga*(listo?1:0),valor(x,y+44,cobra[i]?'cobra 2':'cobra 0','Q',{t:15}));
  }
  if(listo&&!gana)s+=op(paga,fuerte(420,172,'empate',C.Qt,15));
  return [lamina('',s,{w:680,h:330,desc:'Una cadena de bloques con los votos de dos validadores'})];
 },
 lee({tarde,v1,v2}){const h=cual(tarde)===1,{gana}=votacion(h,4+cual(v1),4+cual(v2));return !h?'Los dos votan por el 4 y cobran <b>2</b>. Nadie quiere cambiar su voto.':gana?`Los dos votan por el ${gana} y cobran <b>2</b>. Si uno cambiara, dejaría de cobrar.`:'Un voto para cada bloque. Ninguno gana y nadie cobra. A cualquiera le convendría votar igual que el otro.'},
 meta:({tarde,v1,v2})=>cual(tarde)===1&&cual(v1)===0&&cual(v2)===0
});

// ---------- 12.2 Comprar tres firmas ----------
export const SUELDO=2,CASTIGO=.5,porFirma=d=>SUELDO+CASTIGO*d,seguro=b=>(b/3-SUELDO)/CASTIGO,miles=v=>'$'+cifra(v,1)+' mil';
export const soborno=escena({
 forma:'dos',tam:[[430,350],[430,350]],
 controles:[barra('d','Depósito por firmante',0,120,4,'S',miles),barra('b','Botín',30,180,30,'Q',miles)],
 inicio:{d:40,b:90,multa:0,suma:0,curva:0},libre:{multa:1,suma:1,curva:1},cartel:3,
 pasos:[
  {ms:1200,a:{multa:0}},
  {ms:1700,a:{multa:1}},
  {ms:1900,a:{suma:1}},
  {ms:1900,a:{curva:1}},
  {ms:1700,a:{d:56}},
  {ms:2300,a:{b:150,d:96},ventana:{b:[0,.4],d:[.45,1]}}
 ],
 dibuja({d,b,multa,suma,curva}){
  const e=1.3,x0=112,c=porFirma(d),caro=3*c>=b-1e-6;let s=texto(20,30,'lo que cuesta que cada quien firme en falso',C.grafito,15,'start');
  for(const i of [0,1,2]){
   const y=52+i*40,w1=SUELDO*e,w2=CASTIGO*d*e*multa,Y=mezcla(y,206,suave(suma)),X=x0+suave(suma)*i*(c*e);
   s+=texto(x0-12,y+19,`Firmante ${i+1}`,C.tinta,15,'end');
   const tira=(x,y,o)=>op(o,rect(x,y,w1,28,C.S)+rect(x+w1,y,w2,28,C.T,'none',0,0)+(suma>.02?linea([[x,y],[x,y+28]],C.lamina,1.6):''));
   s+=tira(x0,y,1)+(suma>.01?tira(X,Y,1):'')+op(multa,fuerte(x0+w1+w2+8,y+20,miles(c),C.Tt,15,'start'));
  }
  s+=op(suma,texto(x0-12,226,'Las tres',C.tinta,15,'end')+fuerte(x0+3*c*e+8,226,miles(3*c),C.Tt,15,'start'));
  s+=texto(x0-12,274,'Botín',C.tinta,15,'end')+rect(x0,254,b*e,28,C.Q)+fuerte(x0+b*e+8,274,miles(b),C.Qt,15,'start');
  s+=rect(20,312,13,13,C.S)+texto(39,324,'sueldo que deja de ganar',C.grafito,14,'start')+rect(222,312,13,13,C.T)+texto(241,324,'depósito que pierde',C.grafito,14,'start');
  // A la derecha, el costo de las tres firmas para cualquier depósito.
  const X=v=>62+v*2.85,Y=v=>284-v*1.24,q=Math.max(0,Math.min(120,seguro(b)));
  let D='';for(const v of [0,50,100,150])D+=linea([[62,Y(v)],[404,Y(v)]],C.linea,1)+texto(54,Y(v)+5,v,C.suave,13,'end');
  for(const v of [0,40,80,120])D+=texto(X(v),304,v,C.suave,13);
  D=rect(62,44,X(q)-62,240,C.Qs,'none',0,0,'opacity=".8"')+rect(X(q),44,404-X(q),240,C.Ss,'none',0,0,'opacity=".9"')+D;
  D+=linea([[62,Y(b)],[404,Y(b)]],C.Q,3)+linea([[X(0),Y(3*porFirma(0))],[X(120),Y(3*porFirma(120))]],C.T,3.4);
  D+=linea([[X(q),44],[X(q),284]],C.tinta,1.6,'none','stroke-dasharray="6 5"')+(X(q)-62>92?rotulo((62+X(q))/2,38,'conviene atacar',C.Qt,14):'')+(404-X(q)>92?rotulo((404+X(q))/2,38,'no conviene',C.St,14):'');
  // Cada letrero tiene dos lugares, para no quedar sobre una línea.
  const alto=entre((b-96)/18),lejos=entre((b-38)/14);
  D+=op(1-lejos,rotulo(400,Y(b)-9,'botín',C.Qt,14,'end'))+op(lejos,rotulo(68,Y(b)-9,'botín',C.Qt,14,'start'))+op(1-alto,rotulo(X(93)-10,Y(3*porFirma(93))-18,'tres firmas',C.Tt,14,'end'))+op(alto,rotulo(X(42),Y(3*porFirma(42))+32,'tres firmas',C.Tt,14,'start'));
  D+=punto(X(d),Y(3*c),8,C.T,C.lamina,2.5)+texto(233,332,'depósito de cada firmante, en miles',C.grafito,15);
  return [lamina('',s,{w:430,h:350,desc:'Lo que cuesta comprar cada firma, la suma de las tres y el botín'}),lamina('',op(curva,D),{w:430,h:350,desc:'Costo de las tres firmas según el depósito, comparado con el botín'})];
 },
 lee({d,b}){const D=Math.round(d/4)*4,c=3*porFirma(D),g=b-c;return `Comprar las tres firmas cuesta <b>${miles(c)}</b> y el botín es de ${miles(b)}. ${g>.01?`El ataque deja ${miles(g)}.`:g>-.01?'Atacar ya no deja nada.':'Atacar sale más caro que lo que se gana.'}`},
 meta:({d,b})=>Math.round(b)===120&&Math.round(d)===76
});

// ---------- 12.3 Sacar el dinero o esperar ----------
const ONCE=veces(11,i=>i*10);
const queda=(c,s)=>[s/c+100-s,s/c];
// En pesos: el promedio, o la cantidad segura que a Eva le daría lo mismo si le duele perder (raíz cuadrada).
export const vale=(riesgo,p,c,s)=>{const [a,b]=queda(c,s);return riesgo?((1-p)*Math.sqrt(a)+p*Math.sqrt(b))**2:(1-p)*a+p*b};
export const retiro=escena({
 forma:'dos',tam:[[430,350],[430,350]],
 controles:[barra('p','Probabilidad de quiebra',0,100,5,'N',v=>cifra(v)+' %'),barra('c','Dólares de adentro por uno de afuera',1,5,.5,'Q',v=>cifra(v,1)),barra('s','Eva saca',0,100,10,'P',pesos),elige('riesgo','A Eva le importa',['el promedio','no perderlo todo'],'R')],
 inicio:{p:40,c:2,s:0,riesgo:[1,0],bar:0},libre:{bar:1.1},cartel:4,
 pasos:[
  {ms:1200,a:{s:0}},
  {ms:1700,a:{s:100}},
  {ms:1900,a:{bar:1.1,s:0},ventana:{s:[0,.4],bar:[.3,1]}},
  {ms:1900,a:{p:60}},
  {ms:1700,a:{s:100}},
  {ms:2300,a:{p:40,riesgo:[0,1],s:60}}
 ],
 dibuja({p,c,s,riesgo,bar}){
  const e=2.05,y0=276,[a,b]=queda(c,s),fuera=s/c,z=cual(riesgo),S=Math.round(s/10)*10;
  let g=linea([[44,y0],[388,y0]],C.suave,1.4);
  for(const [i,[x,n]] of [[134,'la plataforma paga'],[298,'la plataforma quiebra']].entries()){
   const h1=fuera*e,h2=(100-s)*e;
   g+=rect(x-54,y0-h1,108,h1,C.S,'none',0,0)+(i?rect(x-54,y0-h1-h2,108,h2,'none',C.Q,1.8,0,'stroke-dasharray="6 5"'):rect(x-54,y0-h1-h2,108,h2,C.X,'none',0,0));
   if(h1>24)g+=fuerte(x,y0-h1/2+6,pesos(+fuera.toFixed(1)),C.sobre,16);
   if(h2>24)g+=i?texto(x,y0-h1-h2/2+6,`pierde ${pesos(+(100-s).toFixed(1))}`,C.Qt,15):fuerte(x,y0-h1-h2/2+6,pesos(+(100-s).toFixed(1)),C.sobre,16);
   g+=texto(x,y0+22,n,C.tinta,15)+fuerte(x,y0+46,`queda ${pesos(+(i?b:a).toFixed(1))}`,C.Qt,17);
  }
  g+=rect(66,20,13,13,C.S)+texto(85,32,'lo que saca',C.grafito,14,'start')+rect(196,20,13,13,C.X)+texto(215,32,'lo que deja adentro',C.grafito,14,'start');
  const k=ONCE.map(x=>mezcla(vale(0,p/100,c,x),vale(1,p/100,c,x),riesgo[1])),G=posturas(k,ONCE,{tope:Math.max(...k,1)*1.14,mia:bar>.6?ONCE.indexOf(S):-1,crece:bar,L:50,R:410});
  const D=op(entre(bar*4),texto(230,32,z?'dinero seguro que le daría lo mismo':'lo que queda en promedio',C.grafito,15)+G.s+k.map((v,i)=>texto(G.cx(i),G.y(v)-9,cifra(v,0),C.Qt,13)).join('')+texto(230,334,'cuánto saca',C.grafito,15));
  return [lamina('',g,{w:430,h:350,desc:'Lo que le queda a Eva si la plataforma paga y si quiebra'}),lamina('',D,{w:430,h:350,desc:'Lo que vale para Eva cada cantidad que podría sacar'})];
 },
 lee({p,c,s,riesgo}){const z=cual(riesgo),P=Math.round(p/5)*5,K=Math.round(c*2)/2,S=Math.round(s/10)*10,k=ONCE.map(x=>vale(z,P/100,K,x)),m=Math.max(...k),i=ONCE.filter((_,j)=>Math.abs(k[j]-m)<1e-9),igual=i.length>1;return `${igual?'Con estos números le da lo mismo sacar mucho, poco o nada.':`Lo mejor es ${i[0]?`sacar ${pesos(i[0])}`:'no sacar nada'}.`} ${z?'':`Con ese costo, sacar todo conviene a partir de <b>${cifra(100*(1-1/K),0)} %</b>.`}`},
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
 inicio:{a:0,b:0,malla:0,eq:0},libre:{malla:1,eq:1},cartel:4,
 pasos:[
  {ms:1200,a:{a:0}},
  {ms:1700,a:{a:4,b:6}},
  {ms:1700,a:{a:8,b:8}},
  {ms:1700,a:{malla:1}},
  {ms:1900,a:{eq:1,a:4,b:6}},
  {ms:2100,a:{a:0,b:0}}
 ],
 zonas:S=>CINCO.flatMap((b,i)=>CINCO.map((a,j)=>({panel:1,x:GX+j*GW,y:GY+i*GH,w:GW,h:GH,nombre:`Ana bloquea ${a} %, Beto ${b} %`,puesta:Math.round(S.a)===a&&Math.round(S.b)===b,parche:{a,b}}))),
 dibuja({a,b,malla,eq}){
  const y=v=>292-v*14,A=Math.round(a/2)*2,B=Math.round(b/2)*2,frena=a+b>=9.99;
  let s=linea([[60,292],[270,292]],C.suave,1.4)+rect(104,y(16),92,y(0)-y(16),C.niebla,'none',0,6)+rect(104,y(b),92,b*14,C.Z)+rect(104,y(a+b),92,a*14,C.R);
  if(a>1)s+=fuerte(150,y(b+a/2)+6,`Ana ${cifra(a,0)} %`,C.sobre,15);if(b>1)s+=fuerte(150,y(b/2)+6,`Beto ${cifra(b,0)} %`,C.sobre,15);
  s+=linea([[74,y(10)],[262,y(10)]],C.tinta,2.6,'none','stroke-dasharray="8 6"')+texto(270,y(10)+5,'10 %',C.tinta,15,'start','font-weight="650"');
  s+=texto(150,318,'fichas bloqueadas entre los dos',C.grafito,15)+fuerte(150,344,frena?'La propuesta se frena':'La propuesta pasa',frena?C.St:C.Qt,17);
  let D=texto(GX+2.5*GW,24,'lo que bloquea Ana',C.grafito,15)+`<g transform="translate(18 ${GY+2.5*GH}) rotate(-90)">${texto(0,0,'lo que bloquea Beto',C.grafito,15)}</g>`;
  for(const [i,q] of CINCO.entries()){
   D+=texto(GX+(i+.5)*GW,GY-12,q+' %',C.suave,14)+texto(GX-9,GY+(i+.5)*GH+5,q+' %',C.suave,14,'end');
   for(const [j,p] of CINCO.entries()){
    const f=p+q>=10,x=GX+j*GW,Y=GY+i*GH,[u,v]=quieren(p,q),o=fase(malla,(i+j)*.06,(i+j)*.06+.5),mia=p===A&&q===B;
    D+=op(o,rect(x+2,Y+2,GW-4,GH-4,f?C.Ss:C.niebla,mia?C.tinta:f?C.S:C.linea,mia?3:1.3,7)+(!u&&!v?op(1-eq,texto(x+GW/2,Y+GH/2+5,p+q+' %',f?C.St:C.grafito,15))+op(eq,si(x+GW/2,Y+GH/2,13)):texto(x+GW/2,Y+GH/2+5,p+q+' %',f?C.St:C.grafito,15)));
   }
  }
  D+=op(malla,rect(GX,GY+5*GH+16,14,14,C.Ss,C.S,1.2,3)+texto(GX+20,GY+5*GH+28,'se frena',C.grafito,14,'start'))+op(eq,si(GX+120,GY+5*GH+23,9)+texto(GX+135,GY+5*GH+28,'nadie quiere cambiar',C.grafito,14,'start'));
  return [lamina('',mover(50,0,s),{w:430,h:360,desc:'Fichas bloqueadas por Ana y Beto frente al umbral de diez por ciento'}),lamina('',op(Math.max(malla,.001),D),{w:430,h:360,desc:'Las veinticinco combinaciones y cuáles son equilibrio'})];
 },
 lee({a,b}){const A=Math.round(a/2)*2,B=Math.round(b/2)*2,f=A+B>=10,[u,v]=quieren(A,B),mejor=o=>CINCO.reduce((m,x)=>netoVeto(x,o)>netoVeto(m,o)+1e-9?x:m,0);return `${f?`Entre los dos juntan ${A+B} % y la frenan.`:`Juntan ${A+B} % y no alcanza.`} ${!u&&!v?'<b>Nadie quiere cambiar.</b>':u?`A Ana le convendría bloquear ${mejor(B)} %.`:`A Beto le convendría bloquear ${mejor(A)} %.`}`},
 meta:({a,b})=>Math.round(a)===2&&Math.round(b)===8
});
