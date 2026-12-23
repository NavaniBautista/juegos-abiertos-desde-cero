// Capítulo 11. Promesas que se cumplen solas, su precio, y quién va primero en la fila.
import {C,lamina,caja,texto,fuerte,rotulo,letra,codigo,op,fase,pulso,cual,mezcla,entre,rect,punto,linea,si,no,ficha,valor,barra,elige,cifra,pesos,veces,junta,flecha,cable,marco,ancho} from '../dibujo.js';
import {escena} from '../guion.js';

// ---------- 11.1 Una promesa con dientes ----------
export const compromiso=escena({
 tam:[680,360],
 controles:[elige('b','Beto',['coopera','traiciona'],'P'),elige('rompe','La promesa de Ana',['se cumple sola','se puede romper'],'N')],
 inicio:{abajo:0,arriba:0,beto:0,ana:0,b:[1,0],rompe:[1,0]},libre:{abajo:1,arriba:1,beto:1,ana:1},cartel:3,
 pasos:[
  {ms:1600,a:{abajo:1}},
  {ms:1700,a:{arriba:1}},
  {ms:1700,a:{beto:1}},
  {ms:1500,a:{ana:1}},
  {ms:2300,a:{rompe:[0,1],b:[0,1]}}
 ],
 dibuja({abajo,arriba,beto,ana,b,rompe}){
  const r=rompe[1],coopera=cual(b)===0,nodo=(x,y,n,T='P')=>punto(x,y,25,C[T+'s'],C[T],2.4)+texto(x,y+5,n,C.tinta,15),hoja=(x,y,p,q,o=1,on=0)=>op(o,rect(x,y-19,92,38,on?C.Ss:C.caja,on?C.S:C.linea,on?2.6:1.4,8)+fuerte(x+46,y+6,`${p}, ${q}`,C.Rt,18));
  const rama=(x,y,X,Y,on,t,dy=-9)=>linea([[x,y],[X,Y]],on?C.P:C.suave,on?4:2)+(t?rotulo((x+X)/2,(y+Y)/2+dy,t,C.grafito,14):'');
  const vale=r<.5?ana>.5:0;
  let s='';
  // Arriba, el juego con promesa. Abajo, el dilema de siempre.
  s+=op(Math.max(arriba,.001),rama(74,164,238,96,vale,'promete')+nodo(262,88,'Beto')+texto(262,40,'«Voy a hacer lo mismo que tú»',C.Yt,15));
  s+=op(arriba,op(1-r,rama(286,80,470,52,beto&&coopera,'coopera')+hoja(474,52,2,2,1,beto*coopera)+rama(286,96,470,128,beto&&!coopera,'traiciona',19)+hoja(474,128,1,1,1,beto*!coopera)));
  s+=op(r,rama(286,80,398,60,coopera,'coopera')+nodo(424,56,'Ana')+rama(448,48,548,30,0,'cumple')+hoja(552,30,2,2)+rama(448,64,548,88,coopera,'rompe',18)+hoja(552,88,3,0,1,coopera)+rama(286,96,548,140,!coopera,'traiciona',17)+hoja(552,140,1,1,1,!coopera));
  s+=op(abajo,rama(74,188,238,262,ana>.5&&r>.5,arriba>.4?'no promete':'',20)+texto(330,204,'el dilema de siempre',C.grafito,15)+[[2,2],[0,3],[3,0],[1,1]].map(([p,q],i)=>{const x=250+(i%2)*84,y=218+(i>>1)*48,on=i===3;return rect(x,y,80,44,on?C.Ss:C.caja,on?C.S:C.linea,on?2.6:1.4,7)+fuerte(x+40,y+28,`${p}, ${q}`,C.Rt,17)}).join('')+texto(434,264,'las dos personas traicionan',C.grafito,14,'start')+texto(434,284,'y ganan 1 cada una',C.grafito,14,'start'));
  s+=op(Math.max(arriba,abajo),nodo(50,176,'Ana'));
  s+=op(ana*(1-r)*(beto>.5?1:0),fuerte(340,346,coopera?'Con la promesa gana 2. Sin ella, 1.':'Traicionar le deja 1 a Beto. Cooperar le daría 2.',coopera?C.St:C.Qt,16))+op(r,fuerte(340,346,coopera?'Ana rompería la promesa y Beto se quedaría sin nada.':'Beto sabe que Ana la rompería y ya no coopera.',C.Qt,16));
  return [lamina('',s,{w:680,h:360,desc:'Árbol con la rama en que Ana promete y la rama del dilema de siempre'})];
 },
 lee({b,rompe}){const c=cual(b)===0;return cual(rompe)?(c?'Si Beto coopera, a Ana le conviene romper la promesa. Gana 3 y él nada.':'Beto no le cree y los dos ganan 1. La promesa no sirvió.'):(c?'La promesa responde cooperando. Los dos ganan <b>2</b>.':'La promesa responde traicionando. Los dos ganan <b>1</b>, menos de lo que Beto tendría si cooperara.')},
 meta:({b,rompe})=>cual(rompe)===1&&cual(b)===0
});

// ---------- 11.2 El precio de la promesa ----------
export const conCuota=c=>c<=1?[2+c,2-c]:[1,1];
export const extorsion=escena({
 tam:[660,360],
 controles:[barra('c','Cuota que pide Ana',0,3,.5,'P',v=>cifra(v,1))],
 inicio:{c:0,curva:0,piso:0},libre:{curva:1,piso:1},cartel:3,
 pasos:[
  {ms:1200,a:{c:0}},
  {ms:1700,a:{c:.5}},
  {ms:1700,a:{piso:1}},
  {ms:1700,a:{c:1,curva:.34}},
  {ms:1900,a:{c:1.5,curva:1}}
 ],
 dibuja({c,curva,piso}){
  const V=Math.round(c*2)/2,[a,b]=conCuota(V),Y=v=>300-v*72,X=v=>330+v*98;
  // Dos columnas con lo que gana cada quien.
  const col=(x,n,v,T)=>rect(x-34,Y(v),68,300-Y(v),C[T],'none',0,6,'opacity=".85"')+fuerte(x,Y(v)-11,cifra(v,1),C.Qt,20)+texto(x,324,n,C.tinta,16);
  const ac=c<=1.001,va=ac?2+c:mezcla(3,1,entre((c-1)*4)),vb=ac?2-c:1;
  let s=linea([[40,300],[262,300]],C.suave,1.4)+col(98,'Ana',+va.toFixed(2),'Q')+col(206,'Beto',+vb.toFixed(2),'Q');
  s+=op(piso,linea([[150,Y(1)],[262,Y(1)]],C.tinta,2.2,'none','stroke-dasharray="6 5"')+rotulo(206,Y(1)+22,'sin promesa',C.tinta,13));
  if(ac&&c>.05)s+=flecha(172,Y(2-c)-34,134,Y(2-c)-34,C.P,3)+rotulo(153,Y(2-c)-44,'paga '+cifra(c,1),C.Pt,14);
  // La gráfica completa: hasta dónde aguanta Beto.
  for(const v of [0,1,2,3])s+=linea([[X(0),Y(v)],[X(3),Y(v)]],C.linea,1)+texto(X(0)-9,Y(v)+5,v,C.suave,13,'end')+texto(X(v),322,v,C.suave,13);
  s+=rect(X(0),Y(3)-14,98,300-Y(3)+14,C.Ss,'none',0,0,`opacity="${.75*piso}"`)+op(piso,rotulo(X(.5),Y(3)-24,'Beto acepta',C.St,14)+op(curva,rotulo(X(2.1),Y(3)-24,'Beto se niega',C.Qt,14)));
  const hasta=3*Math.max(curva,c/3,.001),pt=f=>{const o=[];for(let i=0;i<=60;i++){const v=i*.05;if(v>hasta+.001)break;o.push([X(v),Y(f(v))])}return o};
  s+=linea(pt(v=>v<=1?2+v:1),C.R,3.2)+linea(pt(v=>v<=1?2-v:1),C.Z,3.2,'none','stroke-dasharray="8 5"')+texto(X(.08),Y(2.45)-6,'Ana',C.Rt,15,'start','font-weight="650"')+texto(X(.08),Y(1.42)+6,'Beto',C.Zt,15,'start','font-weight="650"');
  s+=punto(X(c),Y(a),7,C.R,C.lamina,2)+punto(X(c),Y(b),7,C.Z,C.lamina,2)+texto(X(1.5),346,'cuota que pide Ana',C.grafito,15);
  return [lamina('',s,{w:660,h:360,desc:'Lo que gana cada persona según la cuota'})];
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
export const fila=escena({
 forma:'dos',tam:[[430,370],[430,370]],
 controles:[elige('turno','Va primero',['Ana, con 50','Beto, con 40'],'X'),barra('a','Tarifa de Ana',0,20,1,'P'),barra('b','Tarifa de Beto',0,20,1,'P')],
 inicio:{turno:[1,0],t:0,a:0,b:0,bar:0},libre:{t:2,bar:1.1},cartel:4,
 accion:{nombre:'Repetir los cambios',clave:'t',de:0,hasta:2,ms:3200,sola:true},
 pasos:[
  {ms:1200,a:{t:0}},
  {ms:1700,a:{t:1}},
  {ms:1700,a:{t:2}},
  {ms:3000,a:{turno:[0,1],t:u=>u<.2?2*(1-u/.2)*0:2*(u-.2)/.8},ventana:{turno:[0,.2]}},
  {ms:1900,a:{b:5,bar:1.1}},
  {ms:2300,a:{a:13,b:13}}
 ],
 dibuja({turno,t,a,b,bar}){
  const z=cual(turno),[d1,d2]=z?[40,50]:[50,40],n1=z?'Beto':'Ana',n2=z?'Ana':'Beto',X=x=>52+(x-60)*2.35,Y=y=>296-(y-40)*2.9;
  const cur=[];for(let x=82;x<=208;x+=3)cur.push([X(x),Y(K/x)]);
  let s=linea([[52,296],[410,296]],C.suave,1.4)+linea([[52,296],[52,52]],C.suave,1.4)+texto(232,346,'fichas azules en el fondo',C.grafito,15)+texto(56,40,'fichas rojas en el fondo',C.grafito,15,'start')+linea(cur,C.N,2.6)+rotulo(X(97)+44,Y(104)-20,'x · y = 10 000',C.grafito,14);
  for(const v of [100,150,200])s+=texto(X(v),314,v,C.suave,13);for(const v of [50,75,100])s+=texto(44,Y(v)+5,v,C.suave,13,'end');
  // Cada cambio recorre la curva. Lo que baja es lo que recibe quien cambia.
  const tr=(x0,d,u,T,n)=>{if(u<=0)return '';const x=x0+d*u,p=[];for(let i=0;i<=20;i++){const q=x0+(x-x0)*i/20;p.push([X(q),Y(K/q)])}const rec=K/x0-K/x;return linea(p,C[T],5)+linea([[X(x0),Y(K/x0)],[X(x0),Y(K/x)]],C[T],2.4,'none','stroke-dasharray="4 4"')+linea([[X(x0),Y(K/x)],[X(x),Y(K/x)]],C.suave,1.4,'none','stroke-dasharray="4 4"')+op(entre(u*3-2),(x0>100?valor(X(x)+30,(Y(K/x0)+Y(K/x))/2-4,r2(rec),T,{t:14}):valor(X(x0)-44,(Y(K/x0)+Y(K/x))/2,r2(rec),T,{t:14}))+texto((X(x0)+X(x))/2,Y(K/x)+19,`${n} pone ${d}`,C[T+'t'],14))};
  s+=tr(100,d1,entre(t),'Y',n1)+tr(100+d1,d2,entre(t-1),'Z',n2)+punto(X(100+d1*entre(t)+d2*entre(t-1)),Y(K/(100+d1*entre(t)+d2*entre(t-1))),7,C.tinta);
  const A=Math.round(a),B=Math.round(b),k=VEINTE.map(q=>netoFila(q,B)),mx=Math.max(...k),g=barras(k,{A,mx,bar});
  function barras(k,{A,mx,bar}){const L=50,R=414,B0=284,al=v=>v*6.1,p=(R-L)/21;return VEINTE.map(i=>{const h=al(k[i])*fase(bar,i*.02,i*.02+.5),x=L+p*(i+.5),m=Math.abs(k[i]-mx)<1e-9;return rect(x-6,B0-h,12,h,C.Q,'none',0,3,`opacity="${m?1:.32}"`)+(i===A?rect(x-9.5,B0-h-3.5,19,h+7,'none',C.tinta,2,6):'')+(m?punto(x,B0+17,11,C.P)+fuerte(x,B0+21.5,i,'#1e2230',12):i%5===0?texto(x,B0+22,i,C.suave,13):'')}).join('')+linea([[L,B0],[R,B0]],C.suave,1.4)}
  const D=op(entre(bar*4),texto(232,36,`lo que recibe Ana si Beto ofrece ${B}`,C.grafito,15)+g+texto(232,338,'tarifa de Ana',C.grafito,15));
  const E=op(1-entre(bar*4),op(entre(t-1),texto(215,96,'recibe cada quien',C.grafito,15)+[['','Ana','Beto'],['si va primero',r2(RECIBE[0][0]),r2(RECIBE[1][1])],['si va después',r2(RECIBE[1][0]),r2(RECIBE[0][1])]].map((f,i)=>f.map((x,j)=>i&&j?fuerte([0,250,350][j],134+i*38,x,C.tinta,17):texto([64,250,350][j],134+i*38,x,C.grafito,15,j?'middle':'start')).join('')).join('')+op(turno[1],linea([[64,226],[390,226]],C.linea,1.4)+fuerte(215,256,`Ir primero vale ${r2(VENTAJA)} para cualquiera`,C.Pt,16))));
  return [lamina('',s,{w:430,h:370,desc:'Dos cambios seguidos sobre la curva de producto constante'}),lamina('',D+E,{w:430,h:370,desc:'Lo que recibe Ana según la tarifa que ofrezca'})];
 },
 lee({turno,a,b}){const A=Math.round(a),B=Math.round(b),k=VEINTE.map(q=>netoFila(q,B)),h=VEINTE.map(q=>netoFila(q,A)),okA=Math.abs(k[A]-Math.max(...k))<1e-9,okB=Math.abs(h[B]-Math.max(...h))<1e-9;return `Con tarifas de ${A} y ${B}, ${A===B?'el turno se decide con un volado':`pasa primero ${A>B?'Ana':'Beto'}`}. ${okA&&okB?'Ninguna de las dos personas quiere cambiar su tarifa.':okA?'A Beto le convendría otra tarifa.':`A Ana le convendría ofrecer ${k.indexOf(Math.max(...k))}.`}`},
 meta:({a,b})=>{const A=Math.round(a),B=Math.round(b);return A===14&&B===14}
});
