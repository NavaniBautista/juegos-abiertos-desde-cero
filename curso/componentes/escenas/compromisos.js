// Capítulo 11. Promesas que se cumplen solas, su precio, y quién va primero en la fila.
import {C,lamina,texto,fuerte,rotulo,op,fase,pulso,turno,suave,cual,mezcla,entre,rect,punto,linea,valor,barra,elige,cifra,veces,flecha,lazo} from '../dibujo.js';
import {escena} from '../guion.js';
import {posturas} from './subastas.js';

// ---------- 11.1 Una promesa con dientes ----------
export const compromiso=escena({
 tam:[680,360],fluida:true,
 controles:[elige('b','Beto',['coopera','traiciona'],'P'),elige('rompe','La promesa de Ana',['se cumple sola','se puede romper'],'N')],
 inicio:{abajo:0,arriba:0,beto:0,ana:0,b:[1,0],rompe:[1,0]},libre:{abajo:1,arriba:1,beto:1,ana:1},cartel:3,
 pasos:[
  {ms:2200,a:{abajo:u=>u}},
  {ms:3200,a:{arriba:u=>u}},
  {ms:1700,a:{beto:1}},
  {ms:1900,a:{ana:u=>u}},
  // Primero se ve qué haría Ana, y después lo que hace Beto al saberlo.
  {ms:4000,a:{rompe:[0,1],b:[0,1]},ventana:{rompe:[0,.4],b:[.66,1]}}
 ],
 dibuja({abajo,arriba,beto,ana,b,rompe}){
  const r=rompe[1],c=b[0],nodo=(x,y,n)=>punto(x,y,25,C.Ps,C.P,2.4)+texto(x,y+5,n,C.tinta,15);
  const hoja=(x,y,p,q,w=0,ve=0)=>rect(x,y-19,92,38,C.caja,C.linea,1.4,8)+op(ve,rect(x,y-19,92,38,'none',C.Y,2.6,8))+op(w,rect(x,y-19,92,38,C.Ss,C.S,2.6,8))+fuerte(x+46,y+6,`${p}, ${q}`,C.Rt,18);
  // El camino amarillo avanza desde quien decide. w es cuánto lleva recorrido.
  const rama=(x,y,X,Y,w,ve=0)=>linea([[x,y],[X,Y]],C.suave,2)+op(ve,linea([[x,y],[X,Y]],C.Y,3.4))+op(w*6,linea([[x,y],[mezcla(x,X,w),mezcla(y,Y,w)]],C.P,4));
  const dice=(x,y,t)=>rotulo(x,y,t,C.grafito,14),claro=w=>entre(w*3-2);
  const p1=beto*c,p2=beto*(1-c),q1=entre(p1*2.5),q2=entre(p1*2.5-1),q3=entre(p1*5-4),ya=fase(abajo,.72,1),e1=turno(arriba,0,2),e2=turno(arriba,1,2);
  let s='';
  // Abajo, el dilema de siempre.
  s+=op(.18+.82*fase(abajo,0,.35),rama(74,188,238,262,fase(abajo,.3,.8)*(1-fase(ana,0,.5)))+op(fase(arriba,0,.3),dice(156,245,'no promete'))+texto(330,204,'el dilema de siempre',C.grafito,15)+[[2,2],[0,3],[3,0],[1,1]].map(([p,q],i)=>{const x=250+(i%2)*84,y=218+(i>>1)*48;return rect(x,y,80,44,C.caja,C.linea,1.4,7)+(i===3?op(ya,rect(x,y,80,44,C.Ss,C.S,2.6,7)):'')+fuerte(x+40,y+28,`${p}, ${q}`,C.Rt,17)}).join('')+op(ya,texto(434,264,'las dos personas traicionan',C.grafito,14,'start')+texto(434,284,'y ganan 1 cada una',C.grafito,14,'start')));
  // Arriba, el juego con promesa. Si se puede romper, la rama de cooperar se abre y Ana decide otra vez.
  const m=[424,mezcla(59,56,r)],f=[mezcla(470,548,r),mezcla(52,30,r)],g=[mezcla(470,548,r),mezcla(128,140,r)];
  let t=rama(74,164,238,96,fase(ana,.4,1))+dice(156,121,'promete')+texto(128,62,'«Voy a hacer lo mismo que tú»',C.Yt,15);
  t+=rama(286,96,...g,entre(p2*1.25),e2)+dice((286+g[0])/2,(96+g[1])/2+mezcla(19,17,r),'traiciona')+hoja(g[0]+4,g[1],1,1,entre(p2*5-4),e2);
  t+=rama(...m,...f,q2*entre(1-2*r),e1)+hoja(f[0]+4,f[1],2,2,q3*entre(1-3*r),e1);
  t+=op(r,rama(448,64,548,88,q2*entre(2*r-1))+dice(498,94,'rompe')+dice(498,30,'cumple')+hoja(552,88,3,0,q3*entre(6*r-5)));
  t+=rama(286,80,...m,q1,e1)+dice(mezcla(378,342,r),mezcla(57,61,r),'coopera')+(r>.01?lazo(...m,nodo(...m,'Ana'),Math.max(.01,r)):'')+nodo(262,88,'Beto');
  s+=op(.18+.82*fase(arriba,0,.22),t)+nodo(50,176,'Ana');
  const fin=(w,q,color)=>op(claro(w),fuerte(340,346,q,color,16));
  s+=fin(ana*(1-r)*c,'Con la promesa gana 2. Sin ella, 1.',C.St)+fin(ana*(1-r)*(1-c),'Traicionar le deja 1 a Beto. Cooperar le daría 2.',C.Qt)+fin(r*c,'Ana rompería la promesa y Beto se quedaría sin nada.',C.Qt)+fin(r*(1-c),'Beto sabe que Ana la rompería y ya no coopera.',C.Qt);
  return [lamina('',s,{w:680,h:360,desc:'Árbol con la rama en que Ana promete y la rama del dilema de siempre'})];
 },
 lee({b,rompe}){const c=cual(b)===0;return cual(rompe)?(c?'Si Beto coopera, a Ana le conviene romper la promesa. Gana 3 y él nada.':'Beto no le cree y los dos ganan 1. La promesa no sirvió.'):(c?'La promesa responde cooperando. Los dos ganan <b>2</b>.':'La promesa responde traicionando. Los dos ganan <b>1</b>, menos de lo que Beto tendría si cooperara.')},
 meta:({b,rompe})=>cual(rompe)===1&&cual(b)===0
});

// ---------- 11.2 El precio de la promesa ----------
export const conCuota=c=>c<=1?[2+c,2-c]:[1,1];
export const extorsion=escena({
 tam:[660,334,26],
 controles:[barra('c','Cuota que pide Ana',0,3,.5,'P',v=>cifra(v,1))],
 inicio:{c:0,crece:0,curva:0,piso:0},libre:{crece:1,curva:1,piso:1},cartel:3,
 pasos:[
  {ms:1900,a:{crece:1}},
  {ms:1800,a:{c:.5}},
  {ms:1900,a:{piso:1}},
  {ms:1700,a:{c:1}},
  {ms:3000,a:{c:1.5,curva:1},ventana:{c:[0,.55],curva:[.45,1]}}
 ],
 dibuja({c,crece,curva,piso}){
  const Y=v=>300-v*72,X=v=>330+v*98;
  // Pasando de 1, Beto se niega y lo que gana Ana se cae.
  const cae=suave(entre((c-1)/.16)),a=c<=1?2+c:mezcla(3,1,cae),b=c<=1?2-c:1;
  const col=(x,n,v)=>op(1-crece,rect(x-34,Y(v),68,300-Y(v),C.Qs,'none',0,6))+rect(x-34,Y(v*crece),68,300-Y(v*crece),C.Q,'none',0,6,'opacity=".85"')+op(crece*2-1,fuerte(x,Y(v*crece)-11,cifra(v,1),C.Qt,20))+texto(x,324,n,C.tinta,16);
  let s=col(88,'Ana',a)+col(210,'Beto',b)+linea([[40,300],[262,300]],C.suave,1.4);
  s+=op(piso*2,linea([[166,Y(1)],[mezcla(166,300,piso),Y(1)]],C.tinta,2.2,'none','stroke-dasharray="6 5"'))+op(piso*2-1,texto(250,Y(1)-22,'sin',C.tinta,14,'start')+texto(250,Y(1)-7,'promesa',C.tinta,14,'start'));
  s+=op(entre(c*5)*(1-cae),flecha(174,Y(b)-34,126,Y(b)-34,C.P,3)+rotulo(150,Y(b)-44,'paga '+cifra(c,1),C.Pt,14));
  // La gráfica completa: hasta dónde aguanta Beto.
  for(const v of [0,1,2,3])s+=linea([[X(0),Y(v)],[X(3),Y(v)]],C.linea,1)+texto(X(0)-9,Y(v)+5,v,C.suave,13,'end')+texto(X(v),322,v,C.suave,13);
  s+=op(piso,rect(X(0),Y(3)-14,98,300-Y(3)+14,C.Ss,'none',0,0,'opacity=".75"')+rotulo(X(.5),Y(3)-24,'Beto acepta',C.St,14))+op(curva*2-1,rotulo(X(2.1),Y(3)-24,'Beto se niega',C.Qt,14));
  const hasta=Math.max(3*curva,c),u=Math.min(1,hasta),salto=entre((hasta-1)*6);
  s+=op(salto,linea([[X(1),Y(3)],[X(1),Y(1)]],C.R,2,'none','stroke-dasharray="3 6"'));
  s+=linea([[X(0),Y(2)],[X(u),Y(2+u)]],C.R,3.2)+(hasta>1?linea([[X(1),Y(1)],[X(hasta),Y(1)]],C.R,3.2):'')+linea([[X(0),Y(2)],[X(u),Y(2-u)],...(hasta>1?[[X(hasta),Y(1)]]:[])],C.Z,3.2,'none','stroke-dasharray="8 5"');
  s+=texto(X(.08),Y(2.45)-6,'Ana',C.Rt,15,'start','font-weight="650"')+texto(X(.08),Y(1.42)+6,'Beto',C.Zt,15,'start','font-weight="650"');
  s+=op(.4+.6*crece,punto(X(c),Y(a),7,C.R,C.lamina,2)+punto(X(c),Y(b),7,C.Z,C.lamina,2))+texto(X(1.5),346,'cuota que pide Ana',C.grafito,15);
  return [lamina('',s,{w:660,h:334,y:26,desc:'Lo que gana cada persona según la cuota'})];
 },
 lee({c}){const V=Math.round(c*2)/2,[a,b]=conCuota(V);return V<=1?`Beto paga ${cifra(V,1)} y Ana coopera. Ella gana <b>${cifra(a,1)}</b> y él <b>${cifra(b,1)}</b>.${V===1?' A Beto le da lo mismo que jugar sin promesa.':''}`:`Beto ganaría ${cifra(2-V,1)} si pagara, menos que el 1 que tiene sin promesa. Se niega y los dos ganan <b>1</b>.`},
 meta:({c})=>Math.round(c*2)/2===.5
});

// ---------- 11.3 Quién va primero ----------
const K=10000,sale=(x,d)=>K/x-K/(x+d);
export const RECIBE=[[sale(100,50),sale(150,40)],[sale(140,50),sale(100,40)]];
export const VENTAJA=RECIBE[0][0]-RECIBE[1][0];
export const netoFila=(a,b)=>a>b?RECIBE[0][0]-a:a<b?RECIBE[1][0]:(RECIBE[0][0]-a+RECIBE[1][0])/2;
const VEINTE=veces(21,i=>i),r2=v=>v.toFixed(2);
const netos=B=>VEINTE.map(q=>netoFila(q,B)),cimas=B=>{const k=netos(B),m=Math.max(...k);return k.map(v=>m-v<1e-9?1:0)};
// Entre dos tarifas enteras, un poco de cada una.
const alMedio=(f,v)=>{const i=Math.min(20,Math.floor(v+1e-9)),u=v-i;return u<1e-6?f(i):f(i).map((x,j)=>mezcla(x,f(i+1)[j],u))};
export const fila=escena({
 forma:'dos',tam:[[430,370],[430,370]],
 controles:[elige('turno','Va primero',['Ana, con 50','Beto, con 40'],'X'),barra('a','Tarifa de Ana',0,20,1,'P'),barra('b','Tarifa de Beto',0,20,1,'P')],
 // llena cuenta los números que ya se escribieron en la tabla de la derecha.
 inicio:{turno:[1,0],traza:0,t:0,llena:0,a:0,b:0,bar:0},libre:{traza:1,t:2,llena:5,bar:1.1},cartel:4,
 accion:{nombre:'Repetir los cambios',clave:'t',de:0,hasta:2,ms:3200,sola:'entera',con:['turno']},
 pasos:[
  {ms:2600,a:{traza:u=>u}},
  {ms:2100,a:{t:1,llena:1},ventana:{t:[0,.85],llena:[.75,1]}},
  {ms:2100,a:{t:2,llena:2},ventana:{t:[0,.85],llena:[.75,1]}},
  {ms:4600,a:{turno:[0,1],t:u=>2*entre((u-.05)/.76),llena:u=>2+fase(u,.36,.46)+fase(u,.74,.84)+fase(u,.87,1)},ventana:{turno:[0,.05]}},
  {ms:2100,a:{b:5,bar:1.1}},
  {ms:2300,a:{a:13,b:13}}
 ],
 dibuja({turno:quien,traza,t,llena,a,b,bar}){
  const z=cual(quien),[d1,d2]=z?[40,50]:[50,40],n1=z?'Beto':'Ana',n2=z?'Ana':'Beto',X=x=>52+(x-60)*2.35,Y=y=>296-(y-40)*2.9;
  const curva=(p,q)=>veces(43,i=>{const x=mezcla(p,q,i/42);return [X(x),Y(K/x)]});
  const guia=pulso(traza,0,.56,.08),g=fase(traza,0,.3),v=fase(traza,.35,1);
  let s=linea([[52,296],[410,296]],C.suave,1.4)+linea([[52,296],[52,52]],C.suave,1.4)+texto(232,346,'fichas azules en el fondo',C.grafito,15)+texto(56,40,'fichas rojas en el fondo',C.grafito,15,'start');
  s+=op(.28*(1-v),linea(curva(82,208),C.N,2.6))+op(v*9,linea(curva(82,mezcla(82,208,v)),C.N,2.6))+op(.28+.72*fase(traza,.75,1),rotulo(X(97)+12,Y(104)-20,'azules × rojas = 10,000',C.grafito,14,'start'));
  for(const v of [100,150,200])s+=texto(X(v),314,v,C.suave,13);for(const v of [50,75,100])s+=texto(44,Y(v)+5,v,C.suave,13,'end');
  // Primero, cuántas fichas hay de cada color.
  s+=op(guia,linea([[X(100),Y(100)],[X(100),mezcla(Y(100),296,g)]],C.X,3)+linea([[X(100),Y(100)],[mezcla(X(100),52,g),Y(100)]],C.Q,3)+rect(X(100)-14,302,28,16,C.lamina)+fuerte(X(100),315,100,C.Xt,15)+rect(14,Y(100)-9,31,18,C.lamina)+fuerte(45,Y(100)+5.5,100,C.Qt,15,'end'));
  // Cada cambio recorre la curva. Lo que baja es lo que recibe quien cambia.
  const tr=(x0,d,u,T,n)=>{if(u<=0)return '';const x=x0+d*u,rec=K/x0-K/x;return linea(curva(x0,x),C[T],5)+linea([[X(x0),Y(K/x0)],[X(x0),Y(K/x)]],C[T],2.4,'none','stroke-dasharray="4 4"')+linea([[X(x0),Y(K/x)],[X(x),Y(K/x)]],C.suave,1.4,'none','stroke-dasharray="4 4"')+op(entre(u*3-2),(x0>100?valor(X(x)+30,(Y(K/x0)+Y(K/x))/2-4,r2(rec),T,{t:14}):valor(X(x0)-44,(Y(K/x0)+Y(K/x))/2,r2(rec),T,{t:14}))+texto((X(x0)+X(x))/2,Y(K/x)+19,`${n} pone ${d}`,C[T+'t'],14))};
  const u1=suave(entre(t)),u2=suave(entre(t-1)),donde=100+d1*u1+d2*u2;
  s+=tr(100,d1,u1,'Y',n1)+tr(100+d1,d2,u2,'Z',n2)+punto(X(donde),Y(K/donde),7,C.tinta);
  const h=posturas(alMedio(netos,b),VEINTE,{L:50,R:414,B:284,A:80,tope:33.4,mia:a,foco:fase(bar,.75,1.05),crece:bar,bien:alMedio(cimas,b),rotula:i=>i%5===0,r:9.4});
  const D=op(entre(bar*5-.9),texto(232,36,`lo que recibe Ana si Beto ofrece ${Math.round(b)}`,C.grafito,15)+h.s+texto(232,338,'tarifa de Ana',C.grafito,15));
  // La tabla se llena conforme cada quien recibe sus fichas.
  const dato=(i,v,x,y)=>{const w=entre(llena-i);return op(1-w*2,texto(x,y,'—',C.suave,16))+op(w*2-1,fuerte(x,y,v,C.tinta,17))};
  const E=op((.4+.6*entre(llena))*(1-entre(bar*5)),texto(215,96,'recibe cada quien',C.grafito,15)+texto(250,134,'Ana',C.grafito,15)+texto(350,134,'Beto',C.grafito,15)+texto(64,172,'si va primero',C.grafito,15,'start')+texto(64,210,'si va después',C.grafito,15,'start')+dato(0,r2(RECIBE[0][0]),250,172)+dato(1,r2(RECIBE[0][1]),350,210)+dato(2,r2(RECIBE[1][1]),350,172)+dato(3,r2(RECIBE[1][0]),250,210)+op(llena-4,linea([[64,226],[390,226]],C.linea,1.4)+fuerte(215,256,`Ir primero vale ${r2(VENTAJA)} para cualquiera`,C.Pt,16)));
  return [lamina('',s,{w:430,h:370,desc:'Dos cambios seguidos sobre la curva de producto constante'}),lamina('',E+D,{w:430,h:370,desc:'Lo que recibe Ana según la tarifa que ofrezca'})];
 },
 lee({turno,a,b}){const A=Math.round(a),B=Math.round(b),k=VEINTE.map(q=>netoFila(q,B)),h=VEINTE.map(q=>netoFila(q,A)),okA=Math.abs(k[A]-Math.max(...k))<1e-9,okB=Math.abs(h[B]-Math.max(...h))<1e-9;return `Con tarifas de ${A} y ${B}, ${A===B?'el turno se decide con un volado':`pasa primero ${A>B?'Ana':'Beto'}`}. ${okA&&okB?'Ninguna de las dos personas quiere cambiar su tarifa.':okA?'A Beto le convendría otra tarifa.':`A Ana le convendría ofrecer ${k.indexOf(Math.max(...k))}.`}`},
 meta:({a,b})=>{const A=Math.round(a),B=Math.round(b);return A===14&&B===14}
});
