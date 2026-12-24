// Capítulo 9. El motor profesional: contextos, azar, lenguaje e informes.
import {C,lamina,caja,corriente,cable,asoma,texto,fuerte,rotulo,letra,letraBorde,codigo,op,fase,suave,cual,mezcla,entre,rect,punto,linea,si,no,ficha,valor,barra,elige,cifra,pesos,puntaDer,puntaIzq,marco,veces} from '../dibujo.js';
import {escena} from '../guion.js';
import {ventana} from '../colores.js';
import {barras} from './seleccion.js';
import {demanda} from './comun.js';

// ---------- 9.1 Revisar una pieza dentro de su contexto ----------
const cuenta=(d,o)=>d*demanda(2+d+o);
const OPC=veces(11,i=>i);
export const revisar=escena({
 forma:'dos',tam:[[470,350],[390,350]],
 controles:[elige('foco','Se revisa',['el tostador','la cafetería'],'P'),barra('p','Margen del tostador <span class="tP">p</span>',0,10,1,'P',pesos),barra('q','Margen de la cafetería <span class="tP">p′</span>',0,10,1,'P',pesos)],
 inicio:{foco:[1,0],aislado:0,t:0,bar:0,p:3,q:4,total:0},libre:{aislado:1,t:4,bar:1.1,total:1},cartel:2,
 pasos:[
  {ms:2600,a:{t:4}},
  {ms:1500,a:{aislado:1}},
  {ms:2200,a:{bar:1.1}},
  {ms:1900,a:{p:4}},
  {ms:2200,a:{foco:[0,1]}},
  {ms:1700,a:{total:1}}
 ],
 dibuja({foco,aislado,t,bar,p,q,total}){
  const P=Math.round(p),Q=Math.round(q),z=cual(foco),y0=122,h=78,A=[92,64],B=[248,64],n=demanda(2+P+Q);
  const [ab,ar]=corriente(t,[
   {T:'X',ps:[[58,y0+22],[A[0],y0+22]],a:0,b:.5,v:2},{T:'Y',ps:[[A[0]+A[1]+24,y0+22],[B[0],y0+22]],a:.6,b:1.2,v:2+P},{T:'Z',ps:[[B[0]+B[1]+24,y0+22],[384,y0+22]],a:1.3,b:1.9,v:2+P+Q},
   {T:'T',ps:[[384,y0+56],[B[0]+B[1]+24,y0+56]],a:2.1,b:2.6,v:n},{T:'R',ps:[[B[0],y0+56],[A[0]+A[1]+24,y0+56]],a:2.8,b:3.3,v:n},{T:'S',ps:[[A[0],y0+56],[58,y0+56]],a:3.5,b:4,v:n}].map(c=>({...c,t:14})));
  const w=88,on=k=>mezcla(1,mezcla(.38,1,foco[k]),aislado);
  let s=op(mezcla(1,.75,aislado),puntaIzq(14,y0+4,44,70))+texto(40,y0+44,'2',C.tinta,16)+op(mezcla(1,.75,aislado),puntaDer(384,y0-4,64,h+8,24))+ab;
  s+=op(on(0),caja(A[0],y0,w,h,{brillo:aislado*foco[0]*.9,color:'P'})+texto(A[0]+w/2,y0+h/2+5,'tostador',C.tinta,15))+op(on(1),caja(B[0],y0,w,h,{gris:true,brillo:aislado*foco[1]*.9,color:'P'})+texto(B[0]+w/2,y0+h/2+5,'cafetería',C.tinta,15));
  s+=texto(410,y0+h/2+5,'clientes',C.tinta,13);
  // Los dos marcos parten el dibujo: lo que ya pasó y lo que falta.
  const iz=[6,mezcla(76,232,foco[1])],de=[mezcla(196,352,foco[1]),462];
  s+=op(aislado,marco(iz[0],y0-20,iz[1]-iz[0],h+40)+marco(de[0],y0-20,de[1]-de[0],h+40)+fuerte((iz[0]+iz[1])/2,y0+h+42,'historia',C.Xt,16)+fuerte((de[0]+de[1])/2,y0+h+42,'futuro',C.Tt,16));
  const cx=mezcla(A[0],B[0],foco[1])+w/2;
  s+=op(aislado,cable('P',[[cx-14,54],[cx-14,y0]])+cable('Q',[[cx+14,y0],[cx+14,54]]))+op(aislado,letra(cx-34,72,z?'p′':'p',C.P,22)+letra(cx+36,72,z?'q′':'q',C.Q,22)+valor(cx-26,38,pesos(z?Q:P),'P',{t:14})+valor(cx+28,38,pesos((z?Q:P)*n),'Q',{t:14}));
  s+=op(total,texto(235,302,'Buscar entre todos los pares, 121 cuentas',C.grafito,15)+fuerte(235,326,'Revisar este par, 11 + 11 = 22 cuentas',C.tinta,16));
  // Las barras pasan poco a poco de lo que ganaría un negocio a lo que ganaría el otro.
  const k=OPC.map(d=>mezcla(cuenta(d,q),cuenta(d,p),foco[1])),mx=Math.max(...k),listo=fase(bar,.92,1.1);
  const g=barras(k,{L:50,R:380,B:270,A:62,tope:80,ancho:19,crece:bar,bien:k.map(v=>entre(1-(mx-v)*1.05)*listo),elegida:mezcla(p,q,foco[1]),foco:fase(bar,.7,1),t:14});
  const intro=op(1-entre(bar*4),op(1-aislado,codigo(195,150,'play',C.tinta,34)+texto(195,186,'corre la partida completa',C.grafito,17))+op(aislado,codigo(195,150,'evaluate',C.tinta,34)+texto(195,186,'revisa una pieza en su contexto',C.grafito,17)));
  const D=intro+op(entre(bar*4),g.s+op(foco[0],texto(215,30,'ganancia del tostador',C.grafito,15))+op(foco[1],texto(215,30,'ganancia de la cafetería',C.grafito,15))+texto(208,328,'si cambiara a',C.grafito,15,'end')+letra(216,329,z?'p′':'p',C.P,21,'start'));
  return [lamina('',s+ar,{w:470,h:350,desc:'Una pieza en revisión, con el resto del juego repartido entre su historia y su futuro'}),lamina('',D,{w:390,h:350,desc:'La ganancia de cada desviación posible'})];
 },
 lee({foco,p,q}){const P=Math.round(p),Q=Math.round(q),z=cual(foco),k=OPC.map(d=>z?cuenta(d,P):cuenta(d,Q)),mio=z?Q:P,m=k.indexOf(Math.max(...k));return k[mio]===Math.max(...k)?`Con ${pesos(mio)} gana <b>${pesos(k[mio])}</b> y no hay desviación que le convenga.`:`Con ${pesos(mio)} gana <b>${pesos(k[mio])}</b>. Le convendría cambiar a ${pesos(m)} y ganar <b>${pesos(k[m])}</b>.`},
 meta:({p,q})=>{const P=Math.round(p),Q=Math.round(q);return OPC.every(d=>cuenta(d,Q)<=cuenta(P,Q))&&OPC.every(d=>cuenta(d,P)<=cuenta(Q,P))}
});

// ---------- 9.2 Azar y creencias ----------
const reparto=a=>{const bb=70*a,bm=30*(1-a),mb=70*(1-a),mm=30*a;return {bb,bm,mb,mm}};
const esperada=(b,m)=>b+m?1000*(b-m)/(b+m):0;
// Cuántos van de cada lado. Entre dos precisiones enteras los teléfonos van en camino.
const deCada=(a,f)=>{const i=Math.floor(a+1e-9),g=x=>Math.round(f(reparto(x/100)));return mezcla(g(i),g(Math.min(100,i+1)),a-i)};
export const senal=escena({
 forma:'dos',tam:[[430,370],[430,370]],
 controles:[barra('a','La revisión acierta',50,100,1,'X',v=>v+' %')],
 inicio:{a:80,cien:0,sep:0,cuenta:0,dec:0},libre:{cien:1,sep:1,cuenta:1,dec:1},cartel:3,
 salto:({a})=>['',esperada(reparto(Math.round(a)/100).mb,reparto(Math.round(a)/100).mm)>1e-9],
 pasos:[
  {ms:2400,a:{cien:1}},
  {ms:2500,a:{sep:u=>u}},
  {ms:1500,a:{cuenta:1}},
  {ms:1600,a:{dec:1}},
  {ms:3000,a:{a:60}}
 ],
 dibuja({a,cien,sep,cuenta,dec}){
  const r=reparto(a/100),n1=deCada(a,r=>r.bb),n2=deCada(a,r=>r.bm),e1=esperada(r.bb,r.bm),e2=esperada(r.mb,r.mm),ok2=esperada(reparto(Math.round(a)/100).mb,reparto(Math.round(a)/100).mm)>1e-9;
  // Cien teléfonos. Primero en una sola cuadrícula y después separados por dictamen.
  // Quien cambia de lado se forma al final de su grupo, así los demás no se mueven de su lugar.
  const casa=i=>[95+(i%10)*26,70+Math.floor(i/10)*26],puesto=(lado,j)=>[(lado?248:36)+(j%7)*23,94+Math.floor(j/7)*24];
  const lugar=(lado,j)=>{const i=Math.max(0,Math.floor(j+1e-9)),f=suave(Math.max(0,j)-i),[x,y]=puesto(lado,i),[X,Y]=puesto(lado,i+1);return f>0?[mezcla(x,X,f),mezcla(y,Y,f)]:[x,y]};
  let A='';
  for(let i=0;i<100;i++){
   const bueno=i<70,q=i-70,izq=suave(entre(bueno?n1-i:n2-q)),[x0,y0]=casa(i),[xa,ya]=lugar(0,bueno?i:n1+q),[xb,yb]=lugar(1,bueno?69-i:70-n1+29-q),x1=mezcla(xb,xa,izq),y1=mezcla(yb,ya,izq);
   const u=fase(sep,.3*(i%10)/10+.1*Math.floor(i/10)/10,.3*(i%10)/10+.1*Math.floor(i/10)/10+.6),x=mezcla(x0,x1,u),y=mezcla(y0,y1,u),o=.28+.72*fase(cien,.55*i/100,.55*i/100+.22);
   A+=op(o,rect(x-7,y-10,14,20,bueno?C.S:C.Q,C.lamina,1,3)+(bueno?'':linea([[x-3.5,y-3.5],[x+3.5,y+3.5]],C.sobre,1.6)+linea([[x+3.5,y-3.5],[x-3.5,y+3.5]],C.sobre,1.6)));
  }
  A+=op(1-sep*2,texto(212,40,'cien teléfonos usados',C.grafito,16))+op((1-sep*2)*fase(cien,.8,1),fuerte(212,350,'70 sirven y 30 no',C.St,16))+op(sep*2-1,texto(105,46,'dictamen',C.grafito,14)+fuerte(105,68,'Bueno',C.Xt,18)+texto(317,46,'dictamen',C.grafito,14)+fuerte(317,68,'Malo',C.Xt,18)+linea([[211,40],[211,336]],C.linea,1.4));
  const m1=Math.round(n1),m2=Math.round(n2);
  A+=op(cuenta,fuerte(105,357,`${m1} de ${m1+m2} sirven`,C.St,16)+fuerte(317,357,`${70-m1} de ${100-m1-m2} sirven`,C.St,16));
  const x0=206,k=.115;
  const fila=(y,t,e,ok,b,crece=1)=>{const w=Math.abs(e)*k*crece;return texto(30,y-16,t,C.grafito,15,'start')+rect(e<0?x0-w:x0,y,Math.max(2,w),30,C.Q,'none',0,4,ok?'':'opacity=".45"')+linea([[x0,y-8],[x0,y+38]],C.suave,1.4)+op(crece*2-1,fuerte(e<0?x0-w-8:x0+w+10,y+21,pesos(Math.round(e)),C.Qt,17,e<0?'end':'start'))+op(dec,ficha(ok?74:60,y+64,ok?'comprar':'pasar','P',{t:15,sombra:false})+texto(122,y+69,b,C.grafito,14,'start'))};
  const D=texto(215,40,'lo que se espera ganar si se compra',C.grafito,16)+op(1-cuenta,op(.3+.7*fase(cien,.6,.8),fila(156,'sin revisar nada',400,true,'',fase(cien,.65,1))))+op(cuenta,fila(96,'con dictamen Bueno',e1,true,'')+fila(226,'con dictamen Malo',e2,ok2,ok2?'a pesar del dictamen':''));
  return [lamina('',A,{w:430,h:370,desc:'Cien teléfonos separados según el dictamen de la revisión'}),lamina('',D,{w:430,h:370,desc:'Ganancia esperada de comprar con cada dictamen'})];
 },
 lee({a}){const r=reparto(Math.round(a)/100),e=esperada(r.mb,r.mm),u=Math.round(100*r.bb/(r.bb+r.bm)),v=Math.round(100*r.mb/(r.mb+r.mm));return `Con dictamen Bueno sirven <b>${u} %</b> y con dictamen Malo, <b>${v} %</b>. ${e>1e-9?'Conviene comprar en los dos casos, así que la revisión no cambia nada.':Math.abs(e)<=1e-9?'Con dictamen Malo da lo mismo comprar que pasar.':'Conviene hacerle caso al dictamen.'}`},
 meta:({a})=>Math.round(a)===71
});

// ---------- 9.3 Cada renglón es una caja ----------
const CAFE=`cafe = [opengame|
  inputs    : costo ;
  feedback  : tazas ;
  :-----:
  inputs    : costo ;
  operation : dependentDecision
                "Café" (const ps) ;
  outputs   : p ;
  returns   : p * tazas ;
  :-----:
  outputs   : costo + p ;
  returns   : tazas ;
|]`;
export const idioma=escena({
 forma:'con-codigo',tam:[[450,284,42],[450,284]],
 controles:[elige('n','Enciende',['el renglón','inputs','outputs','returns','bordes'],'N')],
 inicio:{n:[0,0,0,0,0],todo:0,marco:0},libre:{todo:1,marco:1},cartel:5,
 pasos:[
  {ms:1100,a:{n:[1,0,0,0,0]}},
  {ms:1300,a:{n:[0,1,0,0,0],todo:1}},
  {ms:1300,a:{n:[0,0,1,0,0]}},
  {ms:1500,a:{n:[0,0,0,1,0]}},
  {ms:1700,a:{n:[0,0,0,0,1],marco:1}},
  {ms:1200,a:{n:[1,0,0,0,0]}}
 ],
 dibuja({n,todo,marco:m}){
  const z=Math.max(...n)>.3?cual(n):5,bx=168,by=124,w=114,h=96,b=k=>n[k],g=k=>3+2.6*b(k);
  let s=op(m,marco(92,64,266,216,{color:C.suave}));
  s+=caja(bx,by,w,h,{brillo:n[0]*.9,color:'P'})+texto(bx+w/2,by+46,'Café',C.tinta,18)+codigo(bx+w/2,by+70,'elige p',C.Pt,14);
  s+=cable('X',[[mezcla(96,30,m),by+24],[bx,by+24]],{g:g(1)+m*1.6*b(4)})+op(m,cable('S',[[92,by+72],[30,by+72]],{g:g(4)}));
  // La jugada sale y se junta con el costo para formar el precio.
  s+=cable('Y',[[bx+w,by+24],[mezcla(350,330,m),by+24]],{g:g(2)})+cable('R',[[mezcla(350,330,m),by+72],[bx+w,by+72]],{g:g(3)});
  s+=op(m,cable('Y',[[358,by+24],[424,by+24]],{g:g(4)})+cable('R',[[424,by+72],[358,by+72]],{g:g(4)}));
  s+=letraBorde(mezcla(80,18,m),by+31,'X',C.X,22)+op(m,letra(18,by+79,'S',C.S,22)+letra(436,by+31,'Y',C.Y,22)+letra(436,by+79,'R',C.R,22));
  s+=op(entre(todo*2-1),rotulo(130,by+14,'costo',C.Xt,14)+rotulo(308,by+14,'p',C.Yt,15)+rotulo(322,by+96,'p · tazas',C.Rt,14));
  s+=op(m,rotulo(392,by+8,'costo + p',C.Yt,13)+rotulo(392,by+94,'tazas',C.Rt,13)+rotulo(62,by+94,'tazas',C.St,13)+texto(225,304,'los bordes del bloque',C.grafito,15));
  return [lamina('',s,{w:450,h:284,y:42,desc:'La cafetería dibujada con los campos del lenguaje'}),ventana(CAFE,{titulo:'cafeteria.hs',activa:[[5,6,7,8,9],[5],[8],[9],[2,3,11,12],[]][z],tenue:true})];
 },
 lee({n}){return ['Un renglón es una pieza. <code>operation</code> dice qué juego va dentro de la caja.','<code>inputs</code> es lo que entra por la izquierda, lo que se observa.','<code>outputs</code> pone nombre a lo que sale por la derecha.','<code>returns</code> es lo que regresa. Puede usar cualquier nombre del bloque, aunque aparezca después.','Los campos de afuera son los cuatro cables con los que el bloque se conecta a otros.'][cual(n)]},
 meta:({n})=>cual(n)===3
});

// ---------- 9.4 Una cuenta por nombre ----------
const LADO=['águila','sol'];
export const informe=escena({
 tam:[640,350],
 controles:[elige('m1','Primera persona',LADO,'P'),elige('m2','Segunda persona',LADO,'P'),elige('mismo','Se llaman',['Ana y Beto','Ana y Ana'],'N')],
 inicio:{m1:[1,0],m2:[0,1],mismo:[1,0],volado:0,cae:0,desv:0},libre:{volado:1,cae:1,desv:1},cartel:2,
 accion:{nombre:'Repartir los pagos',clave:'cae',de:0,hasta:1,ms:1500,sola:'entera'},
 pasos:[
  {ms:1700,a:{volado:u=>u}},
  {ms:1600,a:{cae:1}},
  {ms:1300,a:{desv:1}},
  {ms:2600,a:{mismo:[0,1],desv:()=>0,cae:u=>entre((u-.42)/.58)},ventana:{mismo:[0,.38]}},
  {ms:1400,a:{desv:1}},
  {ms:1500,a:{m2:[1,0]},ventana:{m2:[0,.5]}}
 ],
 dibuja({m1,m2,mismo,volado,cae,desv}){
  const a=cual(m1),b=cual(m2),f=mismo[1],q1=a===b?1:0,q2=1-q1,X=[128,308],moneda=(x,k,i,m)=>{
   // La moneda sube, gira dos veces y media, y cae enseñando su lado. Al cambiar de lado da media vuelta.
   const u=entre((volado-.14*i)/.8),g=Math.cos(5*Math.PI*suave(u))*Math.cos(Math.PI*m[1]),e=Math.max(.04,Math.abs(g)),y=92-13*4*u*(1-u);
   return `<g transform="translate(${x} ${y.toFixed(2)}) scale(${e.toFixed(3)} 1)">${punto(0,0,30,C.Ps,C.P,3)}${u>=.9?texto(0,5,LADO[k],C.Pt,14,'middle','font-weight="650"'):fuerte(0,8,'?',C.P,24)}</g>`;
  };
  let s=texto(X[0],40,'Ana',C.tinta,18)+op(1-f,texto(X[1],40,'Beto',C.tinta,18))+op(f,texto(X[1],40,'Ana',C.Qt,18,'middle','font-weight="650"'))+moneda(X[0],a,0,m1)+moneda(X[1],b,1,m2);
  s+=op(fase(volado,.9,1),texto(218,97,a===b?'coinciden':'difieren',C.grafito,15));
  // Las cuentas. Si el nombre se repite, las dos se vuelven una.
  const cx=[mezcla(X[0],218,f),mezcla(X[1],218,f)],w=mezcla(130,190,f);
  s+=rect(cx[0]-w/2,232,w,70,C.niebla,C.suave,1.6,9)+op(1-f,rect(cx[1]-w/2,232,w,70,C.niebla,C.suave,1.6,9))+texto(cx[0],324,'cuenta de Ana',C.grafito,15)+op(1-f,texto(cx[1],324,'cuenta de Beto',C.grafito,15));
  s+=op(entre(cae*3-2),fuerte(cx[0],277,f>.5?`${q1} + ${q2} = 1`:cifra(q1),C.Qt,f>.5?24:28)+op(1-f,fuerte(cx[1],277,cifra(q2),C.Qt,28)));
  const u=entre(cae*1.5);
  s+=[q1,q2].map((q,i)=>u>0&&u<1?op(Math.min(u/.14,(1-u)/.1),ficha(mezcla(X[i],cx[i],suave(u)),mezcla(140,262,u*u*.5+u*.5),q,'Q',{t:17})):'').join('');
  // Al revisar una decisión se suma lo que esa persona gana ahí y lo que gane después. La primera se lleva también lo de la segunda.
  const ahora=[f>.5?1:q1,q2],dev=[f>.5?1:1-q1,1-q2],mal=dev[0]>ahora[0]||dev[1]>ahora[1],engana=f>.5&&!mal;
  s+=linea([[424,30],[424,326]],C.linea,1.4)+texto(530,42,'informe',C.grafito,15);
  const fila=(y,h,d)=>texto(446,y+26,`gana ${cifra(h)}`,C.grafito,15,'start')+texto(446,y+48,`si cambia, ${cifra(d)}`,C.grafito,15,'start')+(d>h?no(602,y+26,13):si(602,y+26,13));
  s+=op(asoma(desv),fuerte(446,82,'Primera decisión',C.tinta,16,'start')+fuerte(446,180,'Segunda decisión',C.tinta,16,'start'))+op(desv,fila(82,ahora[0],dev[0])+fila(180,ahora[1],dev[1])+fuerte(530,276,mal?'No es equilibrio':'Es equilibrio',mal?C.Qt:C.St,17)+(engana?texto(530,302,'y no es cierto',C.Qt,15):''));
  return [lamina('',s,{w:640,h:350,desc:'Los pagos de cada decisión caen en la cuenta de quien lleva ese nombre'})];
 },
 lee({m1,m2,mismo}){const a=cual(m1),b=cual(m2);return cual(mismo)?(a===b?'La primera decisión siempre sale limpia. A la segunda sí se le nota que quiere cambiar.':'A la primera se le sumó lo que gana la segunda, así que su cuenta da 1 juegue lo que juegue. El motor no ve que perdió.'):a===b?'Gana la primera persona. A la segunda le convendría cambiar de lado.':'Gana la segunda persona. A la primera le convendría cambiar de lado.'},
 meta:({m1,m2,mismo})=>cual(mismo)===0&&cual(m1)===cual(m2)
});
