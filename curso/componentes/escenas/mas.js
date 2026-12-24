// Capítulo 8. Las mismas piezas en otros juegos: observar, negociar precios, clasificar dilemas y aprender.
import {C,lamina,caja,corriente,cable,texto,fuerte,rotulo,letra,codigo,op,fase,pulso,turno,sale,cual,mezcla,entre,rect,punto,linea,si,ficha,valor,barra,elige,cifra,pesos,puntaDer,veces,junta,ejes,mover} from '../dibujo.js';
import {escena} from '../guion.js';
import {tabla,nombre,equilibrios,demanda,seVenden} from './comun.js';

// ---------- 8.1 La segunda persona ve antes de decidir ----------
const COMIDA=['tacos','pizza'];
const CENA=[[[2,1],[0,0]],[[0,0],[1,2]]];
// Una estrategia de la segunda persona dice qué hace si ve tacos y qué hace si ve pizza.
export const PLANES=[{n:['siempre','tacos'],f:[0,0]},{n:['imitar',''],f:[0,1]},{n:['lo','contrario'],f:[1,0]},{n:['siempre','pizza'],f:[1,1]}];
export const pagoPlan=(i,k)=>CENA[i][PLANES[k].f[i]];
export const nashPlan=(i,k)=>pagoPlan(i,k)[0]>=pagoPlan(1-i,k)[0]&&PLANES.every((_,d)=>pagoPlan(i,d)[1]<=pagoPlan(i,k)[1]);
export const creible=k=>[0,1].every(i=>pagoPlan(i,k)[1]===Math.max(...CENA[i].map(v=>v[1])));
const RX=78,RY=92,RW=88,RH=78;
export const observa=escena({
 forma:'dos',tam:[[450,330],[450,330]],
 controles:[elige('a','Primera persona <span class="tP">p</span>',COMIDA,'P'),elige('k','Plan de la segunda <span class="tP">p′</span>',PLANES.map(p=>p.n.join(' ').trim()),'P')],
 inicio:{a:[1,0],k:[0,1,0,0],t:0,tab:0,eq:0,cred:0},libre:{t:5.2,tab:1,eq:1,cred:1},cartel:3,
 accion:{nombre:'Servir la cena',clave:'t',de:0,hasta:5.2,ms:5400,sola:true},
 zonas:S=>veces(8,n=>({panel:1,x:RX+RW*(n%4)+3,y:RY+RH*(n>>2)+3,w:RW-6,h:RH-6,nombre:`Primera persona ${COMIDA[n>>2]}, segunda ${PLANES[n%4].n.join(' ').trim()}`,puesta:S.a[n>>2]>.5&&S.k[n%4]>.5,parche:{a:[1-(n>>2),n>>2],k:veces(4,q=>q===n%4?1:0)}})),
 pasos:[
  {ms:2000,a:{t:1.75}},
  {ms:2300,a:{tab:1,k:u=>{const n=Math.min(4,Math.floor(u*5));return veces(4,i=>i===[0,1,2,3,1][n]?1:0)}}},
  {ms:3500,a:{t:5.2}},
  {ms:1700,a:{eq:1}},
  {ms:2300,a:{k:[0,0,0,1],a:[0,1]}},
  {ms:1800,a:{cred:1,k:[0,1,0,0],a:[1,0]}}
 ],
 dibuja({a,k,t,tab,eq,cred}){
  const i=cual(a),n=cual(k),b=PLANES[n].f[i],[q1,q2]=pagoPlan(i,n),y0=136,h=96,x1=38,x2=176,ux=332,w=84;
  const [ab,ar]=corriente(t,[
   {T:'P',ps:[[x1+26,44],[x1+26,y0]],a:0,b:.6,v:COMIDA[i]},{T:'P',ps:[[x2+26,44],[x2+26,y0]],a:1,b:1.5},
   {T:'Y',ps:[[x1+w,y0+30],[x2,y0+30]],a:.8,b:1.5,v:COMIDA[i]},
   {T:'Z',ps:[[x2+w,y0+18],[ux,y0+18]],a:1.8,b:2.5,v:COMIDA[i]},{T:'Z',ps:[[x2+w,y0+40],[ux,y0+40]],a:1.8,b:2.5,v:COMIDA[b]},
   {T:'T',ps:[[ux,y0+78],[x2+w,y0+78]],a:2.8,b:3.5,v:`${q1}, ${q2}`},
   {T:'Q',ps:[[x2+60,y0],[x2+60,44]],a:3.6,b:4.2,v:q2},{T:'R',ps:[[x2,y0+68],[x1+w,y0+68]],a:3.7,b:4.3,v:q1},
   {T:'Q',ps:[[x1+60,y0],[x1+60,44]],a:4.4,b:5,v:q1}].map(q=>({...q,t:14})));
  let s=caja(x1,y0,w,h,{brillo:Math.max(pulso(t,.6,.85),pulso(t,4.3,4.6)),color:t<3?'Y':'Q'})+letra(x1+w/2,y0+h/2+11,'J_1',C.tinta,32)
   +caja(x2,y0,w,h,{brillo:Math.max(pulso(t,1.5,2),pulso(t,3.5,3.8)),color:t<3?'Z':'Q'})+letra(x2+w/2,y0+h/2+11,'J_2',C.tinta,32)
   +puntaDer(ux,y0-4,86,h+8,30,{brillo:pulso(t,2.5,2.85),color:'T'})+letra(ux+36,y0+h/2+11,'U',C.tinta,32)+ab;
  s+=letra(x1+6,58,'p',C.P,22)+letra(x1+82,58,'q',C.Q,22)+letra(x2+4,58,'p′',C.P,22)+letra(x2+84,58,'q′',C.Q,22);
  // El plan completo se escribe encima de su cable: una respuesta para cada cosa que pueda ver.
  s+=op(tab,junta(2,v=>{const Y=262+v*28,on=v===i;return op(on?1:.5,ficha(x2-10,Y,COMIDA[v],'Y',{t:14,sombra:false})+cable('N',[[x2+24,Y],[x2+54,Y]],{g:1.8,color:C.grafito})+ficha(x2+88,Y,COMIDA[PLANES[n].f[v]],'Z',{t:14,sombra:false}))})+texto(x2-54,267,'si ve',C.grafito,15,'end')+texto(x2-54,295,'si ve',C.grafito,15,'end'));
  s+=op(fase(t,4.12,4.28),valor(x2+60,30,q2,'Q'))+op(fase(t,4.92,5.1),valor(x1+60,30,q1,'Q'));
  let D='';
  for(const [c,p] of PLANES.entries()){const X=RX+RW*(c+.5),r=(y,s)=>nombre(X,y,s,C.Pt,k[c],'middle',15);D+=p.n[1]?r(58,p.n[0])+r(77,p.n[1]):r(70,p.n[0])}
  for(let r=0;r<2;r++){
   D+=nombre(RX-14,RY+RH*(r+.5)+5,COMIDA[r],C.Pt,a[r],'end',15);
   for(let c=0;c<4;c++){
    const x=RX+RW*c+3,y=RY+RH*r+3,[u,v]=pagoPlan(r,c),N=nashPlan(r,c),K=N&&creible(c);
    D+=rect(x,y,RW-6,RH-6,C.caja,C.linea,1.4,8);
    if(N)D+=op(eq,op(1-cred*(K?0:.75),rect(x,y,RW-6,RH-6,C.Ss,C.S,2.6,8)));
    D+=op(a[r]*k[c],rect(x,y,RW-6,RH-6,'none',C.P,3.4,8));
    D+=fuerte(x+(RW-6)/2,y+(RH-6)/2+7,`${u}, ${v}`,C.Rt,19);
    if(K)D+=op(cred,si(x+RW-18,y+13,9));
   }
  }
  D+=op(eq*(1-cred),fuerte(RX+RW*2,276,'Tres equilibrios de Nash',C.St,16))+op(eq*cred,fuerte(RX+RW*2,276,'Solo este plan se cumpliría de verdad',C.St,16));
  return [lamina('',s+ar,{w:450,h:330,desc:'La segunda persona recibe la jugada de la primera y responde con su plan'}),lamina('',op(.14+.86*tab,D),{w:450,h:330,desc:'Tabla con las dos jugadas de la primera persona y los cuatro planes de la segunda'})];
 },
 lee({a,k}){const i=cual(a),n=cual(k),[u,v]=pagoPlan(i,n),N=nashPlan(i,n);return `Cenan ${COMIDA[i]} y ${COMIDA[PLANES[n].f[i]]}. Pagos <b>${u}</b> y <b>${v}</b>. ${N?(creible(n)?'Es un equilibrio, y el plan se cumpliría en los dos casos.':'Es un equilibrio, aunque el plan promete algo que no le convendría cumplir.'):'No es un equilibrio.'}`},
 meta:({a,k})=>cual(a)===1&&nashPlan(1,cual(k))
});

// ---------- 8.2 Dos márgenes sobre el mismo café ----------
const COSTO=2;
export const cuentas=(p,q)=>{const z=COSTO+p+q,t=demanda(z);return {z,t,a:p*t,b:q*t}};
export const mejor=o=>{let m=0;for(let d=0;d<=10;d++)if(cuentas(d,o).a>cuentas(m,o).a)m=d;return m};
const MR=veces(11,mejor);
// La mejor respuesta a un margen que se está moviendo, para que las flechas se estiren y se encojan sin saltos.
const responde=o=>{const v=entre(o,0,10),i=Math.min(9,Math.floor(v));return mezcla(MR[i],MR[i+1],v-i)};
export const cadenaPrecios=escena({
 forma:'dos',tam:[[430,370],[430,370]],
 controles:[barra('p','Margen del tostador <span class="tP">p</span>',0,10,1,'P',pesos),barra('q','Margen de la cafetería <span class="tP">p′</span>',0,10,1,'P',pesos)],
 inicio:{p:3,q:3,arma:0,mover:0,ra:0,rb:0,eq:0,dueno:0},libre:{arma:1,mover:1,ra:1,rb:1,eq:1,dueno:0},cartel:3,
 pasos:[
  {ms:2800,a:{arma:u=>u}},
  {ms:1400,a:{mover:u=>u}},
  {ms:3400,a:{ra:u=>entre(u*2-1),rb:u=>entre(u*2)}},
  {ms:1700,a:{p:4,q:4,eq:1}},
  {ms:1700,a:{p:6,q:3}},
  {ms:1900,a:{p:3,q:3,dueno:1,mover:0}}
 ],
 asas:[{panel:1,tipo:'P',nombre:'Punto con los dos márgenes',donde:S=>[62+Math.max(0,Math.min(10,S.p))*33,316-Math.max(0,Math.min(10,S.q))*26],pon:(S,x,y)=>({p:entre((x-62)/33,0,10),q:entre((316-y)/26,0,10)}),tecla:(S,a,b)=>({p:entre(Math.round(S.p)+a,0,10),q:entre(Math.round(S.q)+b,0,10)})}],
 dibuja({p,q,arma,mover,ra,rb,eq,dueno}){
  const P=Math.round(p),Q=Math.round(q),R=cuentas(P,Q),e=14.4,x0=52,venden=Math.max(0,29-2*(COSTO+p+q)),ga=p*venden,gb=q*venden;
  // El precio es una barra hecha de tres pedazos que se van sumando.
  const f1=fase(arma,0,.2),f2=fase(arma,.16,.38),f3=fase(arma,.34,.56),f4=fase(arma,.5,.64),f5=entre((arma-.58)/.3),f6=fase(arma,.74,1);
  const xs=[x0,x0+COSTO*e,x0+(COSTO+p)*e,x0+(COSTO+p+q)*e],y=70,h=44,hueco=op(1-f4,rect(x0,y,(COSTO+p+q)*e,h,C.niebla,C.linea,1.2,5));
  let s=texto(x0,y-16,'precio de una taza',C.grafito,15,'start')+hueco+rect(xs[0],y,COSTO*e*f1,h,C.X,C.lamina,2,5)+rect(xs[1],y,p*e*f2,h,C.P,C.lamina,2,5)+rect(xs[2],y,q*e*f3,h,C.P,C.lamina,2,5,'opacity=".62"');
  s+=op(f1*2-1,fuerte((xs[0]+xs[1])/2,y+28,'$2',C.sobre,14))+op(Math.min(f2*2-1,(p-1)*3),fuerte((xs[1]+xs[2])/2,y+28,pesos(P),'#1e2230',14))+op(Math.min(f3*2-1,(q-1)*3),fuerte((xs[2]+xs[3])/2,y+28,pesos(Q),'#1e2230',14))+op(f4,valor(xs[3]+32,y+h/2,pesos(R.z),'Z',{t:17}));
  s+=[['X','costo',0,1],['P','tostador',66,1],['P','cafetería',154,.62]].map(([T,n,dx,o])=>rect(x0+dx,y+h+9,11,11,C[T],'none',0,3,`opacity="${o}"`)+texto(x0+dx+16,y+h+19,n,C.grafito,14,'start')).join('');
  // Las tazas vendidas, una por una.
  s+=`<text x="${x0}" y="168" fill="${C.grafito}" font-size="15">tazas vendidas <tspan fill="${C.Tt}" font-weight="650" opacity="${entre(f5*3).toFixed(2)}">${Math.round(venden)}</tspan></text>`+junta(25,i=>{const X=x0+7+(i%25)*13.4,on=op(entre(Math.min(venden,f5*26)-i),punto(X,186,5,C.T));return punto(X,186,5,C.niebla,C.linea,1)+on});
  const br=(y,n,v,o=1)=>{const w=Math.min(300,v*3.4)*f6;return texto(x0,y-9,n,C.grafito,15,'start')+rect(x0,y,300,24,C.niebla,'none',0,5)+rect(x0,y,Math.max(3*f6,w),24,C.Q,'none',0,5,`opacity="${o}"`)+op(f6*2-1,fuerte(x0+Math.max(3,w)+10,y+17.5,pesos(Math.round(v)),C.Qt,16,'start'))};
  s+=op(1-dueno,br(232,'gana el tostador',ga)+br(286,'gana la cafetería',gb,.75)+op(f6,texto(x0,340,`entre los dos, ${pesos(Math.round(ga+gb))}`,C.grafito,15,'start')))+op(dueno,br(240,'gana la dueña de los dos negocios',ga+gb)+texto(x0,300,'Es más de lo que juntan por separado',C.tinta,15,'start')+texto(x0,321,'y la taza sale más barata.',C.tinta,15,'start'));
  // Plano de estrategias.
  const X=v=>62+v*33,Y=v=>316-v*26;let D='';
  for(let i=0;i<=10;i++)D+=linea([[X(i),Y(0)],[X(i),Y(10)]],C.linea,.8)+linea([[X(0),Y(i)],[X(10),Y(i)]],C.linea,.8)+(i%2?'':texto(X(i),Y(0)+20,i,C.suave,14)+texto(X(0)-10,Y(i)+5,i,C.suave,14,'end'));
  D+=texto(X(5)-6,358,'margen del tostador',C.grafito,15)+letra(X(5)+78,359,'p',C.P,21)+texto(X(0)-34,30,'margen de la cafetería',C.grafito,15,'start')+letra(X(0)+128,31,'p′',C.P,21);
  // Las líneas de respuesta se trazan de un punto al siguiente.
  const clave=(y,n,dentro,borde,w,raya='')=>linea([[232,y-5],[264,y-5]],C.P,2.4,'none',raya)+punto(248,y-5,5.4,dentro,borde,w)+rotulo(272,y,n,C.Pt,14,'start');
  const curva=(u,lugar,dentro,borde,w,raya)=>{const v=u*10.6,n=Math.min(10,Math.floor(v)),ps=veces(n+1,lugar);if(n<10){const a=lugar(n),b=lugar(n+1),f=v-n;ps.push([mezcla(a[0],b[0],f),mezcla(a[1],b[1],f)])}return u<=0?'':linea(ps,C.P,2.4,'none',raya)+junta(11,i=>{const r=entre((v-i)*2.2+.2);return r>0?punto(...lugar(i),5.4*r,dentro,borde,w):''})};
  D+=curva(rb,i=>[X(i),Y(MR[i])],C.P,C.lamina,1.5,'')+op(rb*4,clave(18,'responde la cafetería',C.P,C.lamina,1.5));
  D+=curva(ra,i=>[X(MR[i]),Y(i)],C.lamina,C.P,2.4,'stroke-dasharray="7 5"')+op(ra*4,clave(38,'responde el tostador',C.lamina,C.P,2.4,'stroke-dasharray="7 5"'));
  D+=op(dueno,linea([[X(0),Y(6)],[X(6),Y(0)]],C.S,7,'none','opacity=".35"')+rotulo(X(.3),Y(.7),'los márgenes suman $6',C.St,14,'start'));
  D+=op(eq*(1-dueno),punto(X(4),Y(4),13,'none',C.S,3));
  const bp=responde(q),bq=responde(p),largo=sale(mover),tira=(d,ps)=>op(mover*4*entre(Math.abs(d)*2-.2),cable('P',ps,{g:3.4}));
  D+=tira((bp-p)*largo,[[X(p),Y(q)],[X(mezcla(p,bp,largo)),Y(q)]])+tira((bq-q)*largo,[[X(p),Y(q)],[X(p),Y(mezcla(q,bq,largo))]]);
  D+=op(.4+.6*f1,punto(X(p),Y(q),9,C.P,C.tinta,2.4));
  return [lamina('',s,{w:430,h:370,desc:'El precio de la taza se reparte entre costo y dos márgenes'}),lamina('',D,{w:430,h:370,desc:'Plano con el margen de cada negocio y sus mejores respuestas'})];
 },
 lee({p,q}){const P=Math.round(p),Q=Math.round(q),R=cuentas(P,Q),a=mejor(Q),b=mejor(P);return `A ${pesos(R.z)} la taza ${seVenden(R.t)}. ${a===P&&b===Q?'Nadie gana más si cambia por su cuenta.':[a===P?'':`Al tostador le convendría ${pesos(a)}.`,b===Q?'':`A la cafetería le convendría ${pesos(b)}.`].filter(Boolean).join(' ')}`},
 meta:({p,q})=>Math.round(p)===2&&Math.round(q)===mejor(2)
});

// ---------- 8.3 El vecindario del dilema ----------
const COOP=['coopera','traiciona'];
const vecino=(t,s)=>[[[2,2],[s,t]],[[t,s],[0,0]]];
export const zonaDe=(t,s)=>t===2||s===0?'frontera':t>2?(s<0?'dilema':'gallina'):(s<0?'ciervo':'armonía');
const NOMBRE={dilema:'el dilema del prisionero',gallina:'el juego de la gallina',ciervo:'la caza del ciervo','armonía':'la armonía',frontera:'una frontera'};
export const vecindario=escena({
 forma:'dos',tam:[[430,370],[430,370]],
 controles:[barra('t','Tentación de traicionar',0,4,1,'R',v=>cifra(v)),barra('s','Pago de quien coopera solo',-2,2,1,'R',v=>cifra(v))],
 inicio:{t:4,s:-2,guia:0,m:0,eq:0},libre:{guia:1,m:1,eq:1},cartel:2,
 // Los números de la tabla son enteros: al cambiar uno, la tabla se disuelve en la siguiente.
 salto:({t,s})=>['',Math.round(t)+','+Math.round(s)],
 pasos:[
  // Primero se mueve un pago y luego el otro.
  {ms:3800,a:{guia:u=>u,t:u=>4-1.3*Math.sin(Math.PI*entre(u/.5))**2,s:u=>-2+1.3*Math.sin(Math.PI*entre((u-.5)/.5))**2}},
  {ms:1500,a:{m:1,eq:1}},
  {ms:1900,a:{t:1,s:-2}},
  {ms:1900,a:{t:3,s:1}},
  {ms:1700,a:{t:1,s:1}}
 ],
 asas:[{panel:0,tipo:'R',nombre:'Punto del juego',donde:S=>[74+S.t*80,176-S.s*66],pon:(S,x,y)=>({t:entre((x-74)/80,0,4),s:entre((176-y)/66,-2,2)}),tecla:(S,a,b)=>({t:entre(Math.round(S.t)+a,0,4),s:entre(Math.round(S.s)+b,-2,2)})}],
 dibuja({t,s,guia,m,eq}){
  const X=v=>74+v*80,Y=v=>176-v*66,Tn=Math.round(t),Sn=Math.round(s),z=zonaDe(Tn,Sn);
  const Z=[['ciervo',0,2,-2,0,'Z'],['dilema',2,4,-2,0,'Q'],['armonía',0,2,0,2,'S'],['gallina',2,4,0,2,'P']],LEMA={ciervo:'caza del ciervo',dilema:'dilema',['armonía']:'armonía',gallina:'gallina'};
  let A='';
  for(const [n,a,b,c,d,T] of Z){const on=(a?entre(t-2):entre(2-t))*(d?entre(s):entre(-s)),R=[X(a)+2,Y(d)+2,X(b)-X(a)-4,Y(c)-Y(d)-4];A+=op(m,rect(...R,C[T+'s'],'none',0,8)+op(on,rect(...R,'none',C[T],2.4,8))+fuerte((X(a)+X(b))/2,(Y(c)+Y(d))/2+(d>0?-26:36),LEMA[n],C[T+'t'],17))}
  for(let i=0;i<=4;i++)for(let j=-2;j<=2;j++)A+=punto(X(i),Y(j),2.6,C.suave);
  A+=linea([[X(0),Y(-2)+14],[X(4),Y(-2)+14]],C.suave,1.2)+linea([[X(0)-14,Y(-2)],[X(0)-14,Y(2)]],C.suave,1.2);
  for(let i=0;i<=4;i++)A+=texto(X(i),Y(-2)+33,i,C.suave,14);for(let j=-2;j<=2;j++)A+=texto(X(0)-22,Y(j)+5,cifra(j),C.suave,14,'end');
  const g1=turno(guia,0,2),g2=turno(guia,1,2),eje=(x,y,n,g,ancla)=>op(1-g,texto(x,y,n,C.grafito,15,ancla))+op(g,texto(x,y,n,C.Rt,15,ancla,'font-weight="650"'));
  A+=eje(X(2),Y(-2)+54,'tentación de traicionar',g1,'middle')+eje(X(0)-42,24,'pago de quien coopera solo',g2,'start')+op(g1,linea([[X(0),Y(-2)+14],[X(4),Y(-2)+14]],C.R,3))+op(g2,linea([[X(0)-14,Y(-2)],[X(0)-14,Y(2)]],C.R,3));
  A+=punto(X(t),Y(s),11,C.R,C.tinta,2.4);
  const M=vecino(Tn,Sn),q=equilibrios(M);
  const B=tabla(M,{x:124,y:86,w:140,h:88,filas:COOP,cols:COOP,a1:[.0,.0],a2:[0,0],f1:[1,1],f2:[1,1],raya:0,verde:eq,color:'Y'})+op(m,fuerte(215,38,z==='frontera'?'En la frontera':NOMBRE[z][0].toUpperCase()+NOMBRE[z].slice(1),C.tinta,18))+op(eq,texto(215,300,q.length===1?'Un equilibrio':`${['','','Dos','Tres','Cuatro'][q.length]} equilibrios`,C.St,17));
  return [lamina('',A,{w:430,h:370,desc:'Plano de juegos de dos por dos según dos de sus pagos'}),lamina('',mover(0,22,B),{w:430,h:370,desc:'Tabla del juego elegido, con sus equilibrios'})];
 },
 lee({t,s}){const T=Math.round(t),S=Math.round(s),q=equilibrios(vecino(T,S)).map(([i,j])=>`(${COOP[i]}, ${COOP[j]})`),z=zonaDe(T,S);return `${z==='frontera'?'Está en una frontera.':`Es ${NOMBRE[z]}.`} ${q.length===1?'Su único equilibrio es':'Sus equilibrios son'} ${q.join(', ').replace(/\), ([^)]*\))$/,') y $1')}.`},
 meta:({t,s})=>equilibrios(vecino(Math.round(t),Math.round(s))).length===4
});

// ---------- 8.4 Los mismos cables aprenden ----------
export const DATOS=[-2,-1,0,1,2].map(x=>[x,2*x+1]);
export const TASAS=[.02,.1,.92];
const RONDAS=30;
// Una ronda pasa por los cinco datos y corrige después de cada uno.
export const viaje=TASAS.map(eta=>{let w=-1,b=0;const v=[[w,b]];for(let n=0;n<RONDAS;n++){for(const [x,y] of DATOS){const r=w*x+b-y;w-=eta*r*x;b-=eta*r}v.push([w,b])}return v});
export const fallo=([w,b])=>DATOS.reduce((s,[x,y])=>s+(w*x+b-y)**2,0);
const corto=v=>{const a=Math.abs(v),g=v<0?'−':'';return a>=1e6?g+'más de un millón':a>=1000?g+String(Math.round(a)).replace(/\B(?=(\d{3})+$)/g,','):cifra(v,a<100?2:0)};
export const aprende=escena({
 forma:'dos',tam:[[450,350],[450,350]],
 controles:[barra('n','Rondas de entrenamiento',0,RONDAS,1,'P'),elige('eta','Tamaño del ajuste',['chico','mediano','grande'],'N'),elige('d','Dato que se muestra',DATOS.map(([x])=>cifra(x)),'X')],
 inicio:{n:0,eta:[0,1,0],d:[0,0,0,0,1],oficio:0,t:0},libre:{oficio:1,t:5.2},cartel:3,ajuste:{n:2},
 // Entre dos rondas los números van con dos decimales fijos, para que no bailen.
 salto:({n})=>[Number.isInteger(n)],
 accion:{nombre:'Pasar un dato',clave:'t',de:0,hasta:5.2,ms:4800,sola:true},
 pasos:[
  {ms:2600,a:{oficio:u=>u}},
  {ms:2300,a:{t:2.1}},
  {ms:2900,a:{t:5.2}},
  {ms:1600,a:{n:1}},
  {ms:3200,a:{n:20}}
 ],
 dibuja({n,eta,d,oficio,t}){
  const z=cual(eta),v=viaje[z],i=Math.min(RONDAS-1,Math.floor(n)),f=n-i,w=mezcla(v[i][0],v[i+1][0],f),b=mezcla(v[i][1],v[i+1][1],f),[x,y]=DATOS[cual(d)],yy=w*x,zz=yy+b,r=zz-y,q=r*x,num=v=>Number.isInteger(n)||Math.abs(v)>=100?corto(v):(Math.abs(v)<.005?0:v).toFixed(2).replace('-','−');
  const y0=134,h=92,x1=66,x2=200,ux=338,W=84;
  const [ab,ar]=corriente(t,[
   {T:'P',ps:[[x1+24,48],[x1+24,y0]],a:0,b:.6,v:corto(w)},{T:'X',ps:[[22,y0+28],[x1,y0+28]],a:0,b:.6,v:cifra(x)},
   {T:'Y',ps:[[x1+W,y0+28],[x2,y0+28]],a:.75,b:1.3,v:corto(yy)},{T:'P',ps:[[x2+24,48],[x2+24,y0]],a:.7,b:1.3,v:corto(b)},
   {T:'Z',ps:[[x2+W,y0+28],[ux,y0+28]],a:1.5,b:2.1,v:corto(zz)},
   {T:'T',ps:[[ux,y0+66],[x2+W,y0+66]],a:2.5,b:3.1,v:corto(r)},{T:'Q',ps:[[x2+60,y0],[x2+60,48]],a:3.3,b:4,v:corto(r)},{T:'R',ps:[[x2,y0+66],[x1+W,y0+66]],a:3.3,b:3.9,v:corto(r)},
   {T:'Q',ps:[[x1+60,y0],[x1+60,48]],a:4.2,b:5,v:corto(q)},{T:'S',ps:[[x1,y0+66],[22,y0+66]],a:4.2,b:5,v:corto(r*w)}].map(c=>({...c,t:14})));
  let s=caja(x1,y0,W,h,{brillo:Math.max(pulso(t,.6,.85),pulso(t,3.9,4.25),turno(oficio,0,3)),color:t<2.4?'Y':'Q'})+caja(x2,y0,W,h,{brillo:Math.max(pulso(t,1.3,1.6),pulso(t,3.1,3.4),turno(oficio,1,3)),color:t<2.4?'Z':'Q'})+puntaDer(ux,y0-4,80,h+8,28,{brillo:Math.max(pulso(t,2.1,2.55),turno(oficio,2,3)),color:'T'});
  s+=codigo(x1+W/2,y0+h/2+6,'lineal',C.tinta,15)+codigo(x2+W/2,y0+h/2+6,'sesgo',C.tinta,15)+codigo(ux+36,y0+h/2+6,'error',C.tinta,15)+ab;
  s+=letra(x1+4,64,'p',C.P,22)+letra(x1+82,64,'q',C.Q,22)+letra(x2+4,64,'p′',C.P,22)+letra(x2+84,64,'q′',C.Q,22);
  s+=op(fase(t,.02,.2),valor(x1+10,30,num(w),'P',{t:14}))+op(fase(t,.7,.9),valor(x2+10,30,num(b),'P',{t:14}))+op(fase(t,3.92,4.1),valor(x2+74,30,num(r),'Q',{t:14}))+op(fase(t,4.92,5.1),valor(x1+74,30,num(q),'Q',{t:14}));
  s+=op(fase(t,1.94,2.1),texto(225,272,`predijo ${num(zz)} y era ${cifra(y)}`,C.tinta,16))+op(fase(t,2.95,3.15),texto(225,296,Math.abs(r)<.005?'no hay nada que corregir':`se ${r>0?'pasó':'quedó corto'} por ${num(Math.abs(r))}`,C.grafito,16));
  // Los datos y la recta que propone el modelo.
  const g=ejes({x0:-2.5,x1:2.5,y0:-6,y1:8,xs:[-2,-1,0,1,2],ys:[-4,0,4,8],m:[54,40,420,274]});
  const cort=[];for(let j=0;j<=60;j++){const a=-2.5+j*5/60,c=w*a+b;if(c>=-6&&c<=8)cort.push([g.x(a),g.y(c)])}
  let D=g.arte+(cort.length>1?linea(cort,C.P,3.4):'')+DATOS.map(([a,c],j)=>{const e=entre(w*a+b,-6,8);return linea([[g.x(a),g.y(c)],[g.x(a),g.y(e)]],C.T,2,'none','stroke-dasharray="4 4"')+punto(g.x(a),g.y(c),j===cual(d)?8:6,C.X,C.lamina,2)}).join('');
  D+=texto(237,316,`error total ${num(fallo([w,b]))}`,C.tinta,16)+texto(237,338,`recta ${num(w)} · x ${b<0?'−':'+'} ${num(Math.abs(b))}`,C.Pt,16);
  return [lamina('',s+ar,{w:450,h:350,desc:'Dos lentes con pesos como parámetros, conectados a una caja de error'}),lamina('',D,{w:450,h:350,desc:'Cinco datos y la recta que propone el modelo'})];
 },
 lee({n,eta}){const v=viaje[cual(eta)][Math.round(n)],e=fallo(v),recta=`${corto(v[0])}x ${v[1]<0?'−':'+'} ${corto(Math.abs(v[1]))}`;return `${Math.round(n)?`Después de ${Math.round(n)} ${Math.round(n)===1?'ronda':'rondas'} la recta es`:'Antes de empezar, la recta es'} <b>${recta}</b>${recta==='2x + 1'?', la que generó los datos.':e<.01?'. Ya casi es 2x + 1, la que generó los datos.':e>200?'. El ajuste es tan grande que cada corrección empeora el error.':'. Los datos salieron de 2x + 1.'}`},
 meta:({n,eta})=>fallo(viaje[cual(eta)][Math.round(n)])>200
});
