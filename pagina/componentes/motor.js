// El motor profesional: revisar una propuesta en lugar de buscar entre todas, el contexto de cada pieza, su lenguaje y el azar.
import {K,n2,fase,suave,mezcla,entre,op,mover,dice,numero,signo,rect,forma,sombra,hoja,banda,cuadro,linea,pesos} from './trazos.js';
import {cadena} from './componer.js';
import {AIRE} from './lente.js';

// El tostador y la cafetería fijan sus márgenes sobre el mismo café. Once opciones cada quien, de $0 a $10.
export const OPCIONES=11;
const opciones=Array.from({length:OPCIONES},(_,i)=>i);
export const gana=(p,q)=>{const v=cadena({p,q,x:2});return [v.gp,v.gq]};
const mejor=v=>v.indexOf(Math.max(...v));
// Lo que diría el informe de una propuesta: lo que gana cada quien, su mejor desviación y lo que ganaría con ella.
export function informe(p,q){
 const uno=opciones.map(d=>gana(d,q)[0]),dos=opciones.map(d=>gana(p,d)[1]),fila=(v,yo)=>{const m=mejor(v);return {yo,gana:v[yo],mejor:v[m]>v[yo]?m:yo,seria:v[m],v}};
 return [fila(uno,p),fila(dos,q)];
}

// ---------- Los 121 perfiles ----------
function malla({busca,lupa,ver,p,q}){
 const L=mezcla(66,43,lupa),X0=512-L*OPCIONES/2,Y0=mezcla(178,132,lupa),P=Math.round(p),Q=Math.round(q),lado=L*.86,filas=informe(P,Q),tope=filas.map(f=>Math.max(1,...f.v));
 const casa=(a,b)=>[X0+L*(b+.5),Y0+L*(a+.5)],celda=(a,b,f,o,g=0)=>{const [x,y]=casa(a,b);return rect(x-lado/2,y-lado/2,lado,lado,f,{s:K.blanco,g,mas:o<1?`opacity="${n2(o)}"`:''})};
 let s=op(1-lupa,`<path d="${opciones.flatMap(a=>opciones.map(b=>{const [x,y]=casa(a,b);return `M${n2(x-lado/2)} ${n2(y-lado/2)}h${n2(lado)}v${n2(lado)}h${n2(-lado)}z`})).join('')}" fill="none" stroke="${K.blanco}" stroke-width="2.5" opacity=".4"/>`);
 for(const a of opciones)for(const b of opciones){
  const u=entre(busca*121-(a*OPCIONES+b)),cruz=a===P||b===Q,k=a===P&&b===Q?1:b===Q?filas[0].v[a]/tope[0]:filas[1].v[b]/tope[1];
  if(u>0)s+=celda(a,b,K.P,u*mezcla(1,cruz?.26+.74*Math.max(0,k):.13,lupa));
 }
 const halla=fase(busca,.96,1)*(1-lupa);if(halla>0)s+=op(halla,celda(4,4,K.P,1,8));
 if(lupa>0){
  s+=op(lupa,celda(P,Q,K.P,1,7));
  // Una flecha hacia lo que cada quien preferiría.
  const [x,y]=casa(P,Q);
  if(filas[0].mejor!==P){const [,y1]=casa(filas[0].mejor,Q),t=Math.sign(y1-y);s+=banda('',[[x,y+t*lado*.62],[x,y1+t*lado*.3]],{g:7,color:K.blanco,orilla:0,u:ver,o:entre(ver*3)})}
  if(filas[1].mejor!==Q){const [x1]=casa(P,filas[1].mejor),t=Math.sign(x1-x);s+=banda('',[[x+t*lado*.62,y],[x1+t*lado*.3,y]],{g:7,color:K.blanco,orilla:0,u:ver,o:entre(ver*3)})}
 }
 const t=L*.44;
 s+=opciones.map(i=>numero(X0-26,Y0+L*(i+.5)+t*.34,i,{t,color:K.blanco})+numero(X0+L*(i+.5),Y0-16,i,{t,color:K.blanco})).join('');
 s+=`<text transform="translate(${n2(X0-64)} ${n2(Y0+L*5.5)}) rotate(-90)" font-size="38" font-weight="600" text-anchor="middle" fill="${K.blanco}">tostador</text>`+dice(X0+L*OPCIONES,Y0-58,'cafetería',{t:38,peso:600,color:K.blanco,ancla:'end'});
 // El informe, un renglón por persona.
 if(ver>0)s+=[['Tostador',668],['Cafetería',744]].map(([n,Y],i)=>{const f=filas[i],u=fase(ver,.3*i,.3*i+.6);return op(u,dice(112,Y+13,n,{t:38,peso:600,color:K.blanco,ancla:'start'})+cuadro(384,Y,'P',pesos(f.yo),{l:60})+cuadro(500,Y,'Q',pesos(f.gana),{l:60})
  +(f.mejor===f.yo?dice(566,Y+13,'no cambia',{t:38,peso:600,color:K.blanco,ancla:'start'}):banda('',[[562,Y],[650,Y]],{g:7,color:K.blanco,orilla:0})+cuadro(706,Y,'P',pesos(f.mejor),{l:60})+cuadro(822,Y,'Q',pesos(f.seria),{l:60})))}).join('');
 return s;
}

// ---------- El contexto de una pieza ----------
const CX=[355,645],W=160,H=170,T0=612,A=662,B=732;
const picoIzq=(x,y,w,h)=>[[x,y],[x+w*.34,y-h/2],[x+w,y-h/2],[x+w,y+h/2],[x+w*.34,y+h/2]],picoDer=(x,y,w,h)=>[[x,y-h/2],[x+w*.66,y-h/2],[x+w,y],[x+w*.66,y+h/2],[x,y+h/2]];
const pico=(ps,dx=9,dy=11)=>forma(ps.map(([x,y])=>[x+dx,y+dy]),'#0d1020',{mas:'opacity=".3"'})+forma(ps,K.blanco,{s:K.tinta,g:7});
function piezas({foco,marcos}){
 const v=cadena({p:4,q:4,x:2}),cx=mezcla(CX[0],CX[1],foco),k=opciones.map(d=>gana(d,4)[0]),m=(A+B)/2,y0=140,h=250,w=344,x0=cx-w/2,paso=(w-36)/OPCIONES;
 let s='';
 s+=banda('X',[[140,A],[CX[0]-W/2-AIRE,A]])+banda('S',[[CX[0]-W/2,B],[140+AIRE,B]])+banda('Y',[[CX[0]+W/2,A],[CX[1]-W/2-AIRE,A]])+banda('R',[[CX[1]-W/2,B],[CX[0]+W/2+AIRE,B]])+banda('Z',[[CX[1]+W/2,A],[860-AIRE,A]])+banda('T',[[860,B],[CX[1]+W/2+AIRE,B]]);
 s+=[[207,A,'X',pesos(v.x)],[207,B,'S',v.s],[500,A,'Y',pesos(v.y)],[500,B,'R',v.r],[793,A,'Z',pesos(v.z)],[793,B,'T',v.t]].map(([x,y,T,q])=>cuadro(x,y,T,q,{l:58})).join('');
 s+=banda('P',[[cx-50,y0+h],[cx-50,T0-22]])+banda('Q',[[cx+50,T0],[cx+50,y0+h+AIRE]])+cuadro(cx-50,498,'P','$4',{l:72})+cuadro(cx+54,498,'Q','$36',{l:72});
 s+=pico(picoIzq(18,m,122,150))+numero(98,m+15,'$2',{t:44,color:K.Xt})+pico(picoDer(860,m,122,150))+`<text x="909" y="${m+11}" font-size="33" text-anchor="middle" fill="${K.tinta}"><tspan class="mr">29−2</tspan><tspan class="mi" fill="${K.Zt}">z</tspan></text>`;
 // La pieza que se revisa crece y lleva un marco dorado.
 s+=[0,1].map(i=>{const u=i?foco:1-foco;return mover(CX[i],T0+H/2,op(u,rect(-W/2-13,-H/2-13,W+26,H+26,K.P,{r:20}))+sombra(-W/2,-H/2,W,H,{dx:9,dy:11,r:12})+rect(-W/2,-H/2,W,H,K.blanco,{s:K.tinta,g:7,r:12})+dice(-7,38,'AB'[i],{t:116,c:'ms'}),1+.06*u)}).join('');
 // La función k que ve esa pieza: sus once opciones, con todo lo demás fijo.
 s+=hoja(x0,y0,w,h,{dx:9,dy:11})+k.map((q,d)=>{const x=x0+18+paso*(d+.5),a=q*4.1,o=d===4?1:.24;return op(o,rect(x-paso*.36,y0+h-56-a,paso*.72,a,K.Q)+rect(x-paso*.4,y0+h-46,paso*.8,paso*.8,K.P))}).join('')+linea([[x0+16,y0+h-54],[x0+w-16,y0+h-54]],K.tinta,4)+numero(x0+18+paso*4.5,y0+h-66-36*4.1,'36',{t:32,color:K.Qt})+rect(x0-16,y0-24,72,62,K.tinta);
 s+=op(1-foco,signo(x0+20,y0+20,'ε',{t:56,color:K.blanco}))+op(foco,signo(x0+20,y0+20,'ε′',{t:56,color:K.blanco}));
 // Lo que ya pasó y lo que falta, vistos desde ella.
 const marco=(a,b,n)=>rect(a,T0-44,b-a,H+88,'none',{s:K.blanco,g:6,r:18,mas:'stroke-dasharray="20 14"'})+dice((a+b)/2,T0+H+98,n,{t:42,peso:650,color:K.blanco});
 return s+op(marcos,marco(5,mezcla(156,452,foco),'historia')+marco(mezcla(548,844,foco),995,'futuro'));
}

// ---------- El lenguaje ----------
// Cada renglón de un bloque es un cable, y el cable sale de su renglón.
const TARJETA={x:24,w:656,h:80},PAGOS=806;
function tarjeta(y,nombre,sale,entra,u){
 const {x,w,h}=TARJETA,fila=(i,T,campo,valor)=>rect(x,y+i*h,194,h,K[T])+dice(x+97,y+i*h+h/2+10,campo,{t:30,c:'mt',color:K.blanco})+dice(x+214,y+i*h+h/2+10,valor,{t:29,c:'mt',ancla:'start'});
 return op(u,sombra(x,y,w,h*3,{dx:9,dy:11})+rect(x,y,w,h*3,K.blanco)+fila(0,'N','operation',`dependentDecision "${nombre}"`)+fila(1,'Y','outputs',sale)+fila(2,'R','returns',entra)+linea([[x+194,y+h],[x+w,y+h]],K.raya,2.5)+linea([[x+194,y+2*h],[x+w,y+2*h]],K.raya,2.5));
}
function bloque(u){
 const {x,w,h}=TARJETA,D=x+w,ys=[176,566],v=fase(u,.35,.7),r=fase(u,.6,1);
 let s=dice(x,130,'[opengame|',{t:42,c:'mt',color:K.blanco,ancla:'start'})+dice(x,878,'|]',{t:42,c:'mt',color:K.blanco,ancla:'start'});
 s+=ys.map((y,i)=>banda('Y',[[D,y+h*1.5],[PAGOS-AIRE,y+h*1.5]],{u:v})+banda('R',[[PAGOS,y+h*2.5],[D+AIRE,y+h*2.5]],{u:r})+op(v,cuadro(741,y+h*1.5,'Y','ab'[i],{l:58,c:'mi'}))+op(r,cuadro(741,y+h*2.5,'R','u_'+(i+1),{l:58,c:'mi'}))).join('');
 s+=pico([[PAGOS,206],[PAGOS+92,206],[PAGOS+172,491],[PAGOS+92,776],[PAGOS,776]])+signo(PAGOS+72,512,'U',{t:120})+dice(PAGOS+74,570,'pagos',{t:34,peso:600,color:K.gris});
 return s+tarjeta(ys[0],'Ana','a','fst (pagos a b)',fase(u,0,.3))+tarjeta(ys[1],'Beto','b','snd (pagos a b)',fase(u,.12,.42));
}

// ---------- Azar y creencias ----------
// Cien teléfonos usados, setenta buenos. La revisión acierta con probabilidad a. Cuántos hay de cada clase en cada dictamen.
export const reparto=a=>({bb:70*a,bm:30*(1-a),mb:70*(1-a),mm:30*a});
export const conviene=(b,m)=>Math.abs(b-m)<1e-9?'da lo mismo':b>m?'conviene comprar':'conviene pasar';
function cien({cien:u,separa,acierto}){
 const a=acierto/100,n1=70*a,n2_=30*(1-a),L=49,puesto=(lado,j)=>[(lado?552:58)+(j%8)*L+L/2,186+Math.floor(j/8)*L+L/2],junto=i=>[164+(i%10)*68+34,150+Math.floor(i/10)*68+34];
 // Quien cambia de dictamen se forma al final de su grupo, así los demás no se mueven de su lugar.
 const lugar=(lado,j)=>{const i=Math.max(0,Math.floor(j+1e-9)),f=suave(Math.max(0,j)-i),p=puesto(lado,i),q=puesto(lado,i+1);return f>0?[mezcla(p[0],q[0],f),mezcla(p[1],q[1],f)]:p};
 let s='';
 for(let i=0;i<100;i++){
  const bueno=i<70,j=i-70,izq=suave(entre(bueno?n1-i:n2_-j)),p=junto(i),A_=lugar(0,bueno?i:n1+j),B_=lugar(1,bueno?69-i:70-n1+29-j),t=fase(separa,.35*(i%10)/10,.35*(i%10)/10+.6),e=fase(u,.6*i/100,.6*i/100+.3),l=mezcla(56,40,t);
  const x=mezcla(p[0],mezcla(B_[0],A_[0],izq),t),y=mezcla(p[1],mezcla(B_[1],A_[1],izq),t);
  if(e>0)s+=op(e,bueno?rect(x-l/2,y-l/2,l,l,K.blanco):rect(x-l/2+2.5,y-l/2+2.5,l-5,l-5,'none',{s:K.blanco,g:5}));
 }
 const fin=fase(separa,.8,1),r=reparto(Math.round(acierto)/100);
 s+=op(fin,[[254,'dictamen bueno',r.bb,r.bm],[748,'dictamen malo',r.mb,r.mm]].map(([x,t,b,m])=>dice(x,158,t,{t:42,peso:650,color:K.blanco})+dice(x,706,`${Math.round(b)} de ${Math.round(b+m)} sirven`,{t:46,c:'rm',peso:700,color:K.blanco})+dice(x,760,conviene(b,m),{t:36,peso:600,color:K.blanco})).join(''));
 return s+op(fase(u,.7,1),rect(608,44,34,34,K.blanco)+dice(656,73,'sirve',{t:34,peso:600,color:K.blanco,ancla:'start'})+rect(767,46.5,29,29,'none',{s:K.blanco,g:5})+dice(812,73,'no sirve',{t:34,peso:600,color:K.blanco,ancla:'start'}));
}

export const motor={
 alt:'Una cuadrícula de 121 casillas, una por cada par de márgenes. Después solo quedan encendidos un renglón y una columna, los de la propuesta que se revisa. Luego, dos cajas conectadas con los marcos de su historia y su futuro, un bloque de código cuyos renglones son cables de colores y cien cuadros que se separan según el dictamen de una revisión.',
 inicio:{busca:0,lupa:0,ver:0,p:3,q:3,red:1,cad:0,marcos:0,foco:0,campos:0,cien:0,separa:0,acierto:80},
 pasos:[
  {ms:4200,a:{busca:u=>u}},
  {ms:2400,a:{lupa:1,ver:1},ventana:{lupa:[0,.45],ver:[.5,1]}},
  {ms:2000,a:{red:0,cad:1,marcos:1},ventana:{red:[0,.25],cad:[.2,.5],marcos:[.6,1]}},
  {ms:1700,a:{foco:1}},
  {ms:2600,a:{cad:0,marcos:0,campos:u=>u},ventana:{cad:[0,.2],marcos:[0,.1],campos:[.15,1]}},
  {ms:4600,a:{campos:0,cien:u=>u,separa:u=>u},ventana:{campos:[0,.12],cien:[.1,.45],separa:[.55,1]}}
 ],
 dibuja(E){
  const {red,cad,campos,cien:c}=E;
  return op(red,red>0?malla(E):'')+op(cad,cad>0?mover(30,24,piezas(E),.94):'')+(campos>0?op(entre(campos*4),mover(26,24,bloque(campos),.95)):'')+(c>0?op(entre(c*8),cien(E)):'');
 },
 cuenta(E,k){
  if(k===0)return [Math.min(121,Math.round(E.busca*121)),'perfiles recorridos'];
  if(k===1){const f=informe(Math.round(E.p),Math.round(E.q));return [2*OPCIONES,f.every(x=>x.mejor===x.yo)?'cuentas. Es un equilibrio':'cuentas']}
  return k===5&&E.cien>.5?[100,'teléfonos usados']:null;
 },
 extremos:{1:[{p:0,q:0},{p:10,q:10},{p:4,q:4},{p:0,q:10}],5:[{acierto:50},{acierto:100},{acierto:70},{acierto:63.3}]},
 alEncender(yo,el){
  const bs=['tostador','cafeteria','acierto'].map(n=>el.querySelector(`input[name=${n}]`)),claves=['p','q','acierto'];
  this.pinta=S=>bs.forEach((b,i)=>{const n=Math.round(S[claves[i]]);if(document.activeElement!==b&&Number(b.value)!==n)b.value=n;const t=i<2?'$'+n:n+' %';if(b.nextElementSibling.value!==t)b.nextElementSibling.value=t});
  bs.forEach((b,i)=>b.addEventListener('input',()=>yo.pon({[claves[i]]:Number(b.value)},i<2?0:450)));
 }
};
