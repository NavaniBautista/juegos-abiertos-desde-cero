// Capítulos 5 y 6. Lentes concretos y el dilema armado.
import {C,lamina,caja,puntaDer,puntaIzq,dosPuntas,borrar,corriente,cable,texto,fuerte,letra,codigo,marco,op,fase,pulso,turno,cual,mezcla,rect,punto,valor,barra,elige,cifra,pesos,linea,entre,mover,si,no} from '../dibujo.js';
import {escena} from '../guion.js';
import {demanda,tazas,DILEMA,ACC} from './comun.js';
import {ventana} from '../colores.js';

const circ=(x,y,l='f',r=17)=>punto(x,y,r,C.caja,C.borde,2)+letra(x,y+7,l,C.tinta,21);
// ---------- 5.1 Cerrar un lado ----------
// Mientras j<1 las piezas están separadas y cada una tiene sus propios cables sueltos. Con j=1 comparten los dos.
export const puntas=escena({
 tam:[640,364,26],
 controles:[barra('y','Precio fijo <span class="tY">y</span>',0,15,1,'Y',pesos)],
 inicio:{t:0,y:6,j:0,e:0,te:0,k:.16},libre:{t:3.6,j:1,e:1,te:2.5,k:1},cartel:4,
 accion:{nombre:'Correr otra vez',clave:'t',de:0,hasta:3.6,ms:3700,sola:true},
 pasos:[
  {ms:1500,a:{t:.8}},
  {ms:3000,a:{k:1,t:3.6},ventana:{k:[0,.2]}},
  {ms:1500,a:{j:1,t:()=>0}},
  {ms:3400,a:{t:3.6}},
  {ms:3000,a:{e:1,te:2.5},ventana:{e:[0,.25],te:[.25,1]}}
 ],
 dibuja({t,y,j,e,te,k}){
  const Y=Math.round(y),r=demanda(Y),d=(1-j)*62,ex=96-d*.6,cx=392+d,a=96,b=164,hueco=(1-j)*34,medio=(ex+88+cx)/2,m1=medio-hueco,m2=medio+hueco,unidos=j>=1;
  // Estado a la izquierda, coestado a la derecha.
  const [ab,ar]=unidos?corriente(t,[
   {T:'Y',ps:[[ex+88,a],[cx,a]],a:0,b:1,v:pesos(Y)},
   {T:'R',ps:[[cx,b],[ex+66,b]],a:2,b:3,v:r,flecha:false}])
  :[[[ex+88,a],[m1,a],0,.7,'Y',1,1],[[m2,a],[cx,a],1,1.5,'Y',k,1],[[cx,b],[m2,b],2.2,2.8,'R',k,1],[[m1,b],[ex+66,b],2.9,3.4,'R',1,0]].map(([p,q,ta,tb,T,o,con])=>{const [x,z]=corriente(t,[{T,ps:[p,q],a:ta,b:tb,v:con?(T==='Y'?pesos(Y):r):undefined,flecha:T==='Y'&&q[0]===cx,tenue:.42}]);return [op(o,x),op(o,z)]}).reduce((s,x)=>[s[0]+x[0],s[1]+x[1]],['','']);
  let s=marco(ex-22,46,140,152)+puntaIzq(ex-8,64,96,64,{brillo:pulso(t,.02,.35),color:'Y'})+letra(ex+58,a+9,'y',C.Y,26);
  const brilla=unidos?pulso(t,1,1.6):pulso(t,1.5,2.15);
  s+=op(k,puntaDer(cx,58,132,144,38,{brillo:brilla,color:'R'})+cable('Y',[[cx,a],[cx+58,a],[cx+58,113]],{g:2.4,r:8})+cable('R',[[cx+58,147],[cx+58,b],[cx,b]],{g:2.4,r:8})+circ(cx+58,130));
  s+=ab+borrar(ex+66,b);
  // Las puntas de los cables sueltos.
  const suelta=(x,z,T,o)=>op(o*(1-fase(j,.82,1)),punto(x,z,5.5,C.lamina,C[T],2.6));
  s+=suelta(m1,a,'Y',1)+suelta(m1,b,'R',1)+suelta(m2,a,'Y',k)+suelta(m2,b,'R',k);
  s+=texto(ex+48,228,'estado',C.tinta,17,'middle','font-weight="650"')+texto(ex+48,249,'cerrado por la izquierda',C.grafito,14)+op(k,texto(cx+58,228,'coestado',C.tinta,17,'middle','font-weight="650"')+texto(cx+58,249,'cerrado por la derecha',C.grafito,14));
  s+=unidos?op(fase(t,.95,1.12),valor(medio,a-20,pesos(Y),'Y'))+op(fase(t,1.86,2),valor(medio,b+20,r,'R'))
   :op(fase(t,.62,.8),valor(m1-20,a-22,pesos(Y),'Y'))+op(fase(t,2.72,2.9),valor(m2+20,b+22,r,'R'));
  // Escalar: solo quedan los cables de arriba.
  const [eb,er]=corriente(te,[{T:'P',ps:[[288,268],[288,316]],a:0,b:.8,v:'p'},{T:'Q',ps:[[352,316],[352,268]],a:1.5,b:2.3,v:'q'}].map(c=>({...c,t:14})));
  s+=op(Math.max(.14,e),dosPuntas(222,316,196,58,34,{brillo:pulso(te,.8,1.5),color:'Q'})+cable('P',[[288,316],[288,345],[302,345]],{g:2.2,r:6})+cable('Q',[[338,345],[352,345],[352,316]],{g:2.2,r:6})+circ(320,345,'f',15)+eb+er+letra(266,284,'P',C.P,21)+letra(374,284,'Q',C.Q,21)+texto(434,340,'escalar',C.tinta,17,'start','font-weight="650"')+texto(434,361,'cerrado por los dos lados',C.grafito,14,'start'));
  return [lamina('',s+ar,{w:640,h:364,y:26,desc:'Un estado, un coestado y un escalar'})];
 },
 lee({y}){const Y=Math.round(y);return `El estado anuncia <b class="tY">${pesos(Y)}</b>. El coestado responde <b class="tR">${demanda(Y)}</b> ${tazas(demanda(Y))}, y el estado borra esa respuesta porque a su izquierda no hay nadie.`},
 meta:({y})=>demanda(Math.round(y))===5
});

// ---------- 5.2 La identidad ----------
const TRAS=[
 {n:'Dos cables rectos',g:y=>y,p:(y,r)=>r},
 {n:'Olvida el pago',g:y=>y,p:()=>0},
 {n:'Cobra $1 más',g:y=>y+1,p:(y,r)=>r}];
export const identidad=escena({
 tam:[640,322,28],
 controles:[elige('b','Después de 𝒜',TRAS.map(t=>t.n),'S')],
 inicio:{t:0,b:[1,0,0],mira:0,lado:0,jala:0},libre:{t:5.2,mira:1,lado:1,jala:0},cartel:2,
 accion:{nombre:'Comparar',clave:'t',de:0,hasta:5.2,ms:4400,sola:true},
 pasos:[
  {ms:2200,a:{mira:u=>u}},
  {ms:4400,a:{t:5.2}},
  {ms:1400,a:{lado:1}},
  {ms:2600,a:{jala:1}},
  {ms:4200,a:{jala:0,b:[0,1,0],t:u=>u<.2?0:5.2*(u-.2)/.8},ventana:{jala:[0,.18],b:[0,.12]}}
 ],
 dibuja({t,b,mira,lado,jala}){
  const B=TRAS[cual(b)],y1=6,z=B.g(y1),t1=demanda(z),r=B.p(y1,t1),r0=demanda(y1),a=84,c=136,wx=(1-jala)*150,A=[150,56,104,108],bx=300,D=mezcla(560,410,jala);
  const cs=[{T:'X',ps:[[52,a],[A[0],a]],a:0,b:.8,v:'$2'},{T:'Y',ps:[[A[0]+A[2],a],[bx,a]],a:1,b:1.5,v:pesos(y1),flecha:false},{T:'Y',ps:[[bx,a],[bx+wx,a]],a:1.5,b:2.1,v:pesos(y1),flecha:false},{T:'Y',ps:[[bx+wx,a],[D,a]],a:2.1,b:2.6,v:pesos(z)},
   {T:'R',ps:[[D,c],[bx+wx,c]],a:2.8,b:3.3,v:t1,flecha:false},{T:'R',ps:[[bx+wx,c],[bx,c]],a:3.3,b:3.8,v:t1,flecha:false},{T:'R',ps:[[bx,c],[A[0]+A[2],c]],a:3.8,b:4.2,v:r},{T:'S',ps:[[A[0],c],[52,c]],a:4.3,b:5,v:r}].filter(q=>q.ps[0][0]!==q.ps[1][0]);
  const [ab,ar]=corriente(t,cs);
  // Dentro del marco solo hay dos cables: primero se señala el que va y luego el que viene.
  const senda=(u,x0,x1,y,T)=>{const e=turno(mira,u,2),k=entre(mira*2-u),x=mezcla(x0,x1,k);return op(e*.38,linea([[x0,y],[x,y]],C[T],15))};
  let s=caja(...A,{letra:'A',t:48})+op(1-jala*1.02,marco(bx,50,wx,120))+senda(0,bx+4,bx+wx-4,a,'Y')+senda(1,bx+wx-4,bx+4,c,'R')+ab;
  s+=op((1-jala),TRAS.map((q,i)=>op(b[i],texto(bx+wx/2,196,q.n,C.tinta,16,'middle','font-weight="620"')+(i===1?linea([[bx+wx/2-9,c-9],[bx+wx/2+9,c+9]],C.Q,3)+linea([[bx+wx/2+9,c-9],[bx+wx/2-9,c+9]],C.Q,3):i===2?fuerte(bx+wx/2,a-12,'+1',C.Zt,17):''))).join(''));
  const fin=fase(t,4.95,5.15);
  s+=op(fase(t,2.52,2.7),valor(D+34,a,pesos(z),'Y'))+op(fin,valor(26,c,r,'S'))+valor(26,a,'$2','X')+op(fase(t,2.64,2.82),valor(D+34,c,t1,'R'));
  // Abajo, 𝒜 sola como patrón de comparación.
  const Y=264,q=(n,m)=>cable(n,m,{g:2.8});
  s+=op(Math.max(.14,lado),q('X',[[52,Y],[A[0],Y]])+q('S',[[A[0],Y+46],[52,Y+46]])+q('Y',[[A[0]+A[2],Y],[410,Y]])+q('R',[[410,Y+46],[A[0]+A[2],Y+46]])+caja(A[0],Y-24,A[2],94,{letra:'A',t:44})+valor(26,Y,'$2','X')+valor(26,Y+46,r0,'S')+valor(444,Y,pesos(y1),'Y')+valor(444,Y+46,r0,'R'));
  const igual=z===y1&&r===r0;
  s+=op(lado*fin,(igual?si(556,Y+22,15):no(556,Y+22,15))+texto(556,Y+58,igual?'hacen lo mismo':'ya no es igual',igual?C.St:C.Qt,16,'middle','font-weight="620"'));
  return [lamina('',s+ar,{w:640,h:322,y:28,desc:'Un lente seguido de otro que debería no cambiar nada'})];
 },
 lee({b}){const i=cual(b);return ['Lo que entra hacia adelante sale igual, y lo que regresa también. 𝒜 ni se entera de que hay algo conectado.','De ida no cambia nada, pero de regreso borra lo vendido. 𝒜 cree que no vendió ninguna taza.','De ida encarece la taza. Los clientes compran menos y 𝒜 lo resiente.'][i]},
 meta:({b})=>b[2]>.5
});

// ---------- 5.3 La esquina ----------
export const esquina=escena({
 tam:[560,332,22],
 controles:[elige('a','Su estrategia',ACC,'Y'),barra('r','Pago que llega <span class="tR">r</span>',-3,0,1,'R')],
 inicio:{t:0,a:[1,0],r:-1,quien:0},libre:{t:4.5,quien:1},cartel:4,
 accion:{nombre:'Correr otra vez',clave:'t',de:0,hasta:4.5,ms:3900,sola:true},
 pasos:[
  {ms:900,a:{t:.56}},
  {ms:1500,a:{t:2.1}},
  {ms:1000,a:{t:3}},
  {ms:1500,a:{t:4.5}},
  {ms:1200,a:{quien:1}}
 ],
 dibuja({t,a,r,quien}){
  const x1=216,x2=300,yt=74,ya=196,yb=260,D=474,v=Math.round(r),A=ACC[cual(a)];
  const [ab,ar]=corriente(t,[{T:'Y',ps:[[x1,yt],[x1,ya],[D,ya]],a:0,b:2,v:A,r:26},{T:'R',ps:[[D,yb],[x2,yb],[x2,yt]],a:2.2,b:4.3,v:cifra(v),r:26,halo:true}],{g:3.6});
  let s=marco(160,130,200,182)+ab+letra(x1-30,yt+18,'Y',C.Y,28)+letra(x2+30,yt+18,'R',C.R,28)+letra(D+24,ya+9,'Y',C.Y,28)+letra(D+24,yb+9,'R',C.R,28);
  s+=op(quien,texto(x1-52,yt+8,'su estrategia',C.grafito,15,'end')+texto(x1-52,yt+27,'es su acción',C.grafito,15,'end')+texto(x2+52,yt+8,'su recompensa',C.grafito,15,'start')+texto(x2+52,yt+27,'es el pago',C.grafito,15,'start')+texto(260,340,'un jugador que solo decide',C.tinta,17,'middle','font-weight="620"'));
  s+=op(fase(t,1.88,2.04),valor(424,ya-20,A,'Y'))+op(fase(t,4.22,4.4),valor(x2,yt-20,cifra(v),'R'))+valor(x1,yt-20,A,'Y');
  return [lamina('',s+ar,{w:560,h:332,y:22,desc:'Dos cables que bajan y se doblan hacia la derecha'})];
 },
 lee({a,r}){return `<code>get</code> deja pasar «${ACC[cual(a)]}» tal cual. <code>put</code> sube el pago <b class="tR">${cifra(Math.round(r))}</b> sin tocarlo.`},
 meta:({a,r})=>a[0]>.5&&Math.round(r)===-3
});

// ---------- 6.1 El dilema armado ----------
const E=(x,y)=>[36+(x+.12)*84,54+(4.2-y)*82];
const DIL='dilema = (corner #### corner)\n         >>>> funToCostate pagos';
export const ensamble=escena({
 forma:'con-codigo',tam:[[540,420],[440,300]],
 controles:[elige('a1','J<sub>1</sub>',ACC,'Y'),elige('a2','J<sub>2</sub>',ACC,'Y')],
 inicio:{t:0,a1:[0,1],a2:[1,0],j:0,u:0,c:0,f:[0,0]},libre:{t:3.7,j:1,u:1,c:1,f:[0,0]},cartel:5,ajuste:{f:[0,0]},
 accion:{nombre:'Jugar otra vez',clave:'t',de:0,hasta:3.7,ms:3700,sola:true},
 pasos:[
  {ms:1200,a:{j:1,f:[1,0]}},
  {ms:1300,a:{u:1,f:[0,1]}},
  {ms:1700,a:{t:1.5}},
  {ms:2200,a:{t:3.7}},
  {ms:1300,a:{c:1,f:[1,1]}},
  {ms:4400,a:{f:[0,0],a1:()=>[0,1],a2:()=>[0,1],t:u=>3.7*u}}
 ],
 dibuja({t,a1,a2,j,u,c,f}){
  const i=cual(a1),k=cual(a2),[p,q]=DILEMA[i][k],ux=E(4.02,0)[0],hd=(1-u)*40;
  const [ab,ar]=corriente(t,[
   {T:'Y',ps:[E(1.6,4.2),E(1.6,2.9),[ux,E(0,2.9)[1]]],a:0,b:1.5,v:ACC[i],t:15,r:20},
   {T:'Y',ps:[E(.4,4.2),E(.4,1),[ux,E(0,1)[1]]],a:0,b:1.5,v:ACC[k],t:15,r:20},
   {T:'R',ps:[[ux,E(0,2.4)[1]],E(2.4,2.4),E(2.4,4.2)],a:1.9,b:3.5,v:cifra(p),halo:true,r:20},
   {T:'R',ps:[[ux,E(0,.5)[1]],E(.95,.5),E(.95,4.2)],a:1.9,b:3.5,v:cifra(q),halo:true,r:20}]);
  const [m1x,m1y]=E(1.28,3.3),[m1X,m1Y]=E(2.8,2.08),[m2x,m2y]=E(.1,1.36),[m2X,m2Y]=E(1.26,.18),[fx,fy]=E(-.12,3.66),[fX,fY]=E(5.72,-.06),[,uy]=E(0,3.32),[,uY]=E(0,.12);
  let s=op(.22+.78*j,marco(m1x,m1y,m1X-m1x,m1Y-m1y)+marco(m2x,m2y,m2X-m2x,m2Y-m2y));
  s+=op(.12+.88*u,mover(hd,0,puntaDer(ux,uy,84,uY-uy,36,{brillo:pulso(t,1.5,2),color:'R'})+`<text transform="translate(${ux+42} ${(uy+uY)/2}) rotate(-90)" text-anchor="middle" font-size="19" fill="${C.tinta}">matriz de pagos</text>`));
  s+=op(.6+.4*j,ab);
  s+=op(c,rect(fx,fy,fX-fx,fY-fy,'none',C.tinta,2,14,'stroke-dasharray="7 5"'));
  const T=(x,l,TT)=>letra(E(x,0)[0],E(0,4.2)[1]-30,l,C[TT],23);
  const V=(x,v,TT,o)=>op(o,valor(E(x,0)[0],E(0,4.2)[1]-10,v,TT,{t:12.5}));
  s+=op(.3+.7*j,T(1.6,'a_1','Y')+T(2.4,'u_1','R')+T(.4,'a_2','Y')+T(.98,'u_2','R')+letra(E(3.3,0)[0],E(0,2.64)[1]+7,'J_1',C.grafito,21)+letra(E(2.6,0)[0],E(0,.75)[1]+7,'J_2',C.grafito,21));
  s+=V(2.42,cifra(p),'R',fase(t,3.42,3.62))+V(1,cifra(q),'R',fase(t,3.42,3.62));
  return [lamina('',s+ar,{w:540,h:420,desc:'Dos esquinas anidadas conectadas a la matriz de pagos'}),`<div>${ventana(DIL,{titulo:'Main.hs',activa:f.map((v,n)=>v>.5?n+1:0).filter(Boolean),tenue:true})}</div>`];
 },
 lee({a1,a2}){const i=cual(a1),k=cual(a2),[p,q]=DILEMA[i][k];return `Bajan las estrategias «${ACC[i]}» y «${ACC[k]}». Suben las recompensas <b class="tR">${cifra(p)}</b> y <b class="tR">${cifra(q)}</b>. Por los lados no entra ni sale nada.`},
 meta:({a1,a2})=>a1[0]>.5&&a2[1]>.5
});

// ---------- 6.2 Pelar el resultado ----------
export const pelar=escena({
 tam:[640,276,12],
 controles:[elige('k','Hasta dónde',['put …','snd (put …)','fst (snd (put …))'],'Q'),elige('a1','J<sub>1</sub>',ACC,'Y'),elige('a2','J<sub>2</sub>',ACC,'Y')],
 inicio:{sale:0,k:[1,0,0],a1:[0,1],a2:[0,1]},libre:{sale:1},cartel:1,
 pasos:[
  {ms:1500,a:{sale:1}},
  {ms:1700,a:{k:[0,1,0]}},
  {ms:1700,a:{k:[0,0,1]}},
  {ms:4200,a:{a1:u=>u<.67?[1,0]:[0,1],a2:u=>u<.34?[1,0]:u<.67?[0,1]:[1,0]}}
 ],
 dibuja({sale,k,a1,a2}){
  const i=cual(a1),j=cual(a2),[p,q]=DILEMA[i][j],n=k[1]+2*k[2],u=entre(n),v=entre(n-1),cy=176;
  const jug=`(${['Callar','Confesar'][i]}, ${['Callar','Confesar'][j]})`;
  let s=codigo(320,44,`put (${jug}, ()) ((), ()) ()`,C.tinta,17)+op(fase(sale,0,.4),cable('N',[[320,58],[320,88]],{color:C.grafito}));
  // Cajas anidadas: la de fuera es el par (s, q). La de la derecha es (pagos, ()).
  const o=fase(sale,.3,1),x0=mezcla(70,150,u),W=mezcla(500,340,u);
  let b=rect(x0,cy-66,W,132,C.lamina,C.suave,2,14,`opacity="${(1-u*.999).toFixed(3)}"`);
  b+=op(1-u,mover(-u*90,0,rect(92,cy-40,150,80,C.Ss,C.S,2.2,10)+codigo(167,cy+6,'((), ())',C.St,17)+texto(167,cy+60-2,'s',C.St,15)));
  const qx=mezcla(262,186,u),qw=290;
  b+=op(1-v,rect(mezcla(qx,qx,v),cy-46,qw,92,C.Qs,C.Q,2.2,10)+op(1-v,mover(v*90,0,codigo(qx+242,cy+6,'()',C.Qt,18))));
  const mx=mezcla(qx+16,235,v),mw=mezcla(180,170,v),mh=mezcla(60,72,v);
  b+=rect(mx,cy-mh/2,mw,mh,C.Rs,C.R,2.6,10)+fuerte(mx+mw/2,cy+8,`(${cifra(p)}, ${cifra(q)})`,C.Rt,mezcla(21,27,v));
  // Antes de correr se adivina la forma de la respuesta.
  s+=op(.16+.84*o,b);
  s+=op(o*(1-u),texto(320,272,'(lo que sale por la izquierda, las recompensas)',C.grafito,16))+op(u*(1-v),texto(320,272,'snd se queda con las recompensas y suelta lo demás',C.grafito,16))+op(v,texto(320,272,'fst suelta el () que venía de la matriz de pagos',C.grafito,16));
  return [lamina('',s,{w:640,h:276,y:12,desc:'El resultado de put como cajas anidadas'})];
 },
 lee({k,a1,a2}){const [p,q]=DILEMA[cual(a1)][cual(a2)],n=cual(k),P=`(${cifra(p)}, ${cifra(q)})`;return `Queda <b>${[`(((), ()), (${P}, ()))`,`(${P}, ())`,P][n]}</b>.${n===2?' Es la casilla de la tabla.':''}`},
 meta:({k})=>k[2]>.5
});
