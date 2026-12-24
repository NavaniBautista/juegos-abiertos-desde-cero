// Capítulo 10. Subastas: decir la verdad, poner un precio de salida y sortear un lugar.
import {C,lamina,texto,fuerte,rotulo,letra,op,fase,turno,suave,cual,mezcla,entre,rect,punto,linea,barra,elige,pesos,veces} from '../dibujo.js';
import {escena} from '../guion.js';
import {aro} from './seleccion.js';

const SEIS=veces(6,i=>i*20);
export const dos=v=>{const a=Math.abs(+v.toFixed(2));return (v<-.004?'−$':'$')+(Number.isInteger(a)?a:a.toFixed(2))};
// Barras de ganancia esperada para cada postura posible. Las negativas cuelgan del eje.
// mia puede caer entre dos barras: el marco se desliza de una a otra. arriba escribe el valor de la barra señalada.
// bien dice cuáles son las mejores; si no viene, se calcula. rotula dice qué números se escriben cuando hay muchos.
export function posturas(k,xs,{L=54,R=410,B=276,A=66,tope,mia=-1,foco=1,crece=1,color='Q',bajo=0,arriba=null,bien=null,rotula=()=>true,r=12.5}){
 const paso=(R-L)/k.length,cx=i=>L+paso*(i+.5),e=(B-A)/(tope+bajo),y0=B-bajo*e,cima=bien||empatan(k),w=Math.min(26,paso*.68),listo=fase(crece,.9,1.1),falta=1-fase(crece,.8,1.05);
 const d=Math.min(.04,.4/k.length),hs=k.map((v,i)=>v*e*fase(crece,i*d,i*d+.5)),cae=(i,h,f)=>rect(cx(i)-w/2,h>=0?y0-h:y0,w,Math.abs(h),f,'none',0,4);let s='';
 for(const [i,v] of k.entries()){
  const b=cima[i]*listo;
  s+=op(falta,cae(i,v*e,C[color+'s']))+op(.34+.66*b,cae(i,hs[i],C[color]));
  s+=op(rotula(i)?1-b:0,texto(cx(i),B+24,xs[i],C.suave,13))+op(b,punto(cx(i),B+19,r,C.P)+fuerte(cx(i),B+19+r*.4,xs[i],'#1e2230',r));
 }
 const i=Math.max(0,Math.min(k.length-1,Math.floor(mia))),j=Math.min(k.length-1,i+1),f=Math.max(0,mia-i),X=mezcla(cx(i),cx(j),f),Y=y0-Math.max(0,mezcla(hs[i],hs[j],f));
 return {s:s+linea([[L,y0],[R,y0]],C.suave,1.4)+aro(mia,hs,cx,w,y0,foco)+(arriba?op(foco,rotulo(X,Y-12,arriba(k[Math.round(mia)]),C[color+'t'],15)):''),cx,y:v=>y0-v*e};
}
// Las posturas que empatan en lo más alto. Cuando cambian, el panel se disuelve en el siguiente.
const empatan=k=>{const m=Math.max(...k);return k.map(v=>m-v<1e-6?1:0)};
export const mejores=k=>empatan(k).join('');
// Lo que hay que dejar bajo el eje para que quepan las barras que cuelgan y su número.
export const cuelga=(k,tope)=>{const debe=Math.max(0,-Math.min(...k));return (debe+tope/15*entre(debe*2))*15/14};

// ---------- 10.1 La misma subasta con dos reglas ----------
export const PLANES_BETO=[v=>v,v=>v/2];
export const ganaAna=(regla,v,b,plan)=>SEIS.reduce((s,w)=>{const o=PLANES_BETO[plan](w),pago=regla?b:o;return s+(b>o?v-pago:b===o?(v-b)/2:0)},0)/6;
const ONCE=veces(11,i=>i*10);
// Con pesos en lugar de opciones, para que las barras pasen de una regla a la otra sin brincar.
const esperado=(regla,plan,v,d)=>{let s=0;for(const z of [0,1])for(const q of [0,1])if(regla[z]*plan[q]>1e-6)s+=regla[z]*plan[q]*ganaAna(z,v,d,q);return s};
export const subasta=escena({
 forma:'dos',tam:[[430,360],[430,360]],
 controles:[elige('regla','Quien gana paga',['la segunda postura','la suya'],'R'),elige('plan','Beto',['ofrece lo que vale','ofrece la mitad'],'P'),barra('v','Para Ana vale <span class="tX">x</span>',0,100,20,'X',pesos),barra('b','Postura de Ana <span class="tP">p</span>',0,100,10,'P',pesos)],
 inicio:{regla:[1,0],plan:[1,0],v:60,b:60,casos:0,linea:0,gan:0,bar:0},libre:{casos:1,linea:1,gan:1,bar:1.1},cartel:2,
 salto:({regla,plan,v})=>['',mejores(ONCE.map(d=>esperado(regla,plan,v,d)))],
 pasos:[
  {ms:3000,a:{casos:u=>u}},
  {ms:1900,a:{linea:1,gan:1},ventana:{linea:[0,.4],gan:[.4,1]}},
  {ms:1700,a:{bar:1.1}},
  {ms:1700,a:{b:20}},
  {ms:2100,a:{b:100}},
  {ms:2100,a:{b:60,regla:[0,1]}},
  {ms:2100,a:{b:30,plan:[0,1]}}
 ],
 dibuja({regla,plan,v,b,casos,linea:l,gan,bar}){
  const y=m=>286-m*2.1,X=i=>86+i*56;
  let s='';for(const m of [0,50,100])s+=linea([[54,y(m)],[398,y(m)]],C.linea,1)+texto(46,y(m)+5,m?'$'+m:'0',C.suave,13,'end');
  // Seis casos igual de probables, uno por cada valor que Beto podría tener.
  for(const [i,w] of SEIS.entries()){
   const o=mezcla(w,w/2,plan[1]),g=entre((b-o)/8+.5),pago=mezcla(o,b,regla[1]),h=v-pago,col=f=>rect(X(i)-19,y(100)-8,38,y(0)-y(100)+8,f,'none',0,6),ve=turno(casos,i,6);
   s+=op(.75*l,col(C.niebla)+op(g*2,col(C.Ps)))+op(ve,col(C.Ns));
   s+=op(gan*g,rect(X(i)-9,Math.min(y(v),y(pago)),18,Math.abs(y(v)-y(pago)),h>0?C.S:C.Q,'none',0,3));
   s+=linea([[X(i)-15,y(o)],[X(i)+15,y(o)]],C.N,3.4+2*ve)+op(1-ve,texto(X(i),310,'$'+w,C.suave,13))+op(ve,texto(X(i),310,'$'+w,C.Nt,14,'middle','font-weight="700"'));
  }
  // Cada letrero va donde no hay barras. Si Ana ofrece de menos, su postura se escribe a la derecha, donde pierde.
  // Si ofrece de más, lo que vale baja un renglón, porque lo que paga de más queda encima.
  const menos=entre((v-b)/10),debajo=suave(entre((b-v)/10)*entre(v/20)),su=(x,a)=>rotulo(x,y(b)-8,'su postura',C.Pt,14,a);
  s+=linea([[54,y(v)],[398,y(v)]],C.X,2.4,'none','stroke-dasharray="7 5"')+rotulo(396,y(v)+mezcla(-8,18,debajo),'para Ana vale',C.Xt,14,'end')+op(l,linea([[54,y(b)],[54+344*l,y(b)]],C.P,3.4)+op(1-menos,su(58,'start'))+op(menos,su(396,'end')));
  s+=op(plan[0],texto(226,334,'valor de Beto; él ofrece justo eso',C.grafito,15))+op(plan[1],texto(226,334,'valor de Beto; él ofrece la mitad',C.grafito,15))+linea([[70,38],[100,38]],C.N,3.4)+texto(108,43,'postura de Beto',C.grafito,14,'start');
  const k=ONCE.map(d=>esperado(regla,plan,v,d)),tope=Math.max(12,...k)*1.08,bajo=Math.max(0,-Math.min(...k))*1.05,g=posturas(k,ONCE,{tope,bajo,mia:b/10,foco:fase(bar,.75,1.05),crece:bar,arriba:dos});
  const D=op(.35+.65*entre(bar*4),texto(230,36,'ganancia esperada de cada postura',C.grafito,15)+g.s+texto(222,334,'postura de Ana',C.grafito,15)+letra(286,335,'p',C.P,21));
  return [lamina('',s,{w:430,h:360,desc:'Seis casos posibles, con la postura de Beto y lo que gana Ana en cada uno'}),lamina('',D,{w:430,h:360,desc:'Ganancia esperada de Ana según su postura'})];
 },
 lee({regla,plan,v,b}){const z=cual(regla),q=cual(plan),V=Math.round(v/20)*20,B=Math.round(b/10)*10,k=ONCE.map(d=>ganaAna(z,V,d,q)),m=Math.max(...k),i=ONCE.indexOf(B),ms=ONCE.filter((_,j)=>Math.abs(k[j]-m)<1e-9);return `Con ${pesos(B)} espera ganar <b>${dos(k[i])}</b>. ${Math.abs(k[i]-m)<1e-9?`Ninguna postura le da más.${!z&&ms.length>1?' Hay empates, y decir la verdad está entre ellos.':''}`:`Lo mejor sería ${pesos(ms.includes(V)?V:ms[0])}, que le da ${dos(m)}.`}`},
 meta:({regla,plan,v,b})=>cual(regla)===1&&cual(plan)===1&&Math.round(v)===100&&Math.round(b)===50
});

// ---------- 10.2 Precio de salida ----------
export const paga=(r,a,b)=>Math.max(a,b)<r?0:Math.max(Math.min(a,b),r);
export const ingreso=r=>SEIS.reduce((s,a)=>s+SEIS.reduce((t,b)=>t+paga(r,a,b),0),0)/36;
export const reserva=escena({
 forma:'dos',tam:[[430,370],[430,370]],
 controles:[barra('r','Precio de salida <span class="tP">p</span>',0,100,20,'P',pesos)],
 inicio:{r:0,ver:0,bar:0},libre:{ver:1,bar:1.1},cartel:3,
 pasos:[
  {ms:1700,a:{ver:1}},
  {ms:1500,a:{bar:1.1}},
  {ms:1700,a:{r:40}},
  {ms:1700,a:{r:60}},
  {ms:1700,a:{r:80}}
 ],
 dibuja({r,ver,bar}){
  // Entre dos precios de salida, cada cuadro se disuelve del uno al otro.
  const i0=Math.min(5,Math.floor(r/20+1e-9)),f=suave(r/20-i0),x=i=>84+i*52,y=j=>52+j*44;let s='';
  const cuadro=(R,i,j)=>{const a=SEIS[i],b=SEIS[j],p=paga(R,a,b),nadie=Math.max(a,b)<R,sal=!nadie&&Math.min(a,b)<R&&R>0;return rect(x(i),y(j),48,40,nadie?C.niebla:sal?C.Ps:C.Rs,nadie?C.linea:sal?C.P:C.R,1.4,6)+(nadie?texto(x(i)+24,y(j)+26,'—',C.suave,16):fuerte(x(i)+24,y(j)+26,p,sal?C.Pt:C.Rt,15))};
  for(const [i,a] of SEIS.entries()){
   s+=texto(x(i)+24,42,'$'+a,C.suave,13)+texto(74,y(i)+27,'$'+a,C.suave,13,'end');
   for(const j of SEIS.keys()){
    const o=fase(ver,(i+j)*.05,(i+j)*.05+.4),a=cuadro(20*i0,i,j),b=f>0?cuadro(20*i0+20,i,j):a;
    s+=(o<1?op(.8,rect(x(i),y(j),48,40,C.niebla,C.linea,1,6)):'')+op(o,a+(b===a?'':op(f,b)));
   }
  }
  s+=texto(240,20,'lo que vale para Ana',C.grafito,14)+`<g transform="translate(24 184) rotate(-90)">${texto(0,0,'lo que vale para Beto',C.grafito,14)}</g>`;
  s+=rect(84,334,14,14,C.Rs,C.R,1.2,3)+texto(104,346,'segunda postura',C.grafito,14,'start')+rect(224,334,14,14,C.Ps,C.P,1.2,3)+texto(244,346,'de salida',C.grafito,14,'start')+rect(322,334,14,14,C.niebla,C.linea,1.2,3)+texto(342,346,'no vende',C.grafito,14,'start');
  const k=SEIS.map(ingreso),foco=fase(bar,.75,1.05),g=posturas(k,SEIS,{tope:54,mia:r/20,foco,crece:bar,L:60,R:400});
  const D=op(.35+.65*entre(bar*4),texto(230,36,'ingreso promedio de la vendedora',C.grafito,15)+g.s+op(foco,k.map((v,i)=>{const n=entre(1-Math.abs(r/20-i));return op(1-n,texto(g.cx(i),g.y(v)-10,dos(v),C.Qt,13.5))+op(n,texto(g.cx(i),g.y(v)-10,dos(v),C.Qt,13.5,'middle','font-weight="700"'))}).join(''))+texto(230,334,'precio de salida',C.grafito,15));
  return [lamina('',s,{w:430,h:370,desc:'Treinta y seis combinaciones de valores y lo que se paga en cada una'}),lamina('',D,{w:430,h:370,desc:'Ingreso promedio según el precio de salida'})];
 },
 lee({r}){const R=Math.round(r/20)*20,n=SEIS.reduce((s,a)=>s+SEIS.filter(b=>Math.max(a,b)<R).length,0);return `Con salida de ${pesos(R)} recibe en promedio <b>${dos(ingreso(R))}</b>. ${n?`En ${n} de 36 casos se queda sin vender.`:'Siempre vende.'}`},
 meta:({r})=>Math.round(r/20)===5
});

// ---------- 10.3 Un lugar por subasta y otro por sorteo ----------
const TRES=[20,30,60],SIETE=veces(7,i=>i*10);
export const precioDe=[s=>s,s=>(s+1)/2];
export const ganaSorteo=(regla,v,b)=>{let t=0;for(const o1 of TRES)for(const o2 of TRES){const m=Math.max(b,o1,o2),n=[b,o1,o2].filter(x=>x===m).length,g=b===m?1/n:0;const seg=[b,o1,o2].sort((p,q)=>q-p)[1];t+=g*(v-precioDe[regla](seg))+(1-g)*(v-1)/2}return t/9};
const esperaAna=(regla,v,d)=>{const V=v.reduce((s,w,i)=>s+w*TRES[i],0);return regla[0]*ganaSorteo(0,V,d)+regla[1]*ganaSorteo(1,V,d)};
export const sorteo=escena({
 forma:'dos',tam:[[430,360],[430,360]],
 controles:[elige('regla','Quien gana la subasta paga',['la segunda postura','el precio corregido'],'R'),elige('v','Para Ana vale',TRES.map(pesos),'X'),barra('b','Postura de Ana <span class="tP">p</span>',0,60,10,'P',pesos)],
 inicio:{regla:[1,0],v:[0,0,1],b:60,alza:0,t:0,bar:0},libre:{alza:1,t:2,bar:1.1},cartel:3,
 salto:({regla,v,b})=>[Math.round(b/10),mejores(SIETE.map(d=>esperaAna(regla,v,d)))],
 pasos:[
  {ms:1900,a:{alza:1}},
  {ms:1500,a:{t:1}},
  {ms:1500,a:{t:2}},
  {ms:1900,a:{bar:1.1}},
  {ms:1700,a:{b:50}},
  {ms:2200,a:{regla:[0,1],b:60}}
 ],
 dibuja({regla,v,b,alza,t,bar}){
  const z=cual(regla),V=TRES[cual(v)],B=Math.round(b/10)*10,ps=[B,60,30],n=['Ana','Beto','Caro'],xs=[90,215,340],y=m=>214-m*2.5;
  const m=Math.max(...ps),emp=ps.filter(x=>x===m).length>1,gan=ps.indexOf(m),seg=[...ps].sort((p,q)=>q-p)[1],pago=precioDe[z](seg);
  let s=texto(215,28,'una ronda posible',C.grafito,15)+linea([[40,214],[390,214]],C.suave,1.4);
  for(let i=0;i<3;i++){
   const p=i?ps[i]:b,w=i===gan||emp&&ps[i]===m?fase(t,.2,.9):0,a=fase(alza,i*.2,i*.2+.6),h=214-y(p);
   s+=op(1-a,rect(xs[i]-24,y(p),48,h,C.Ps,'none',0,5))+op(.42+.58*w,rect(xs[i]-24,214-h*a,48,h*a,C.P,'none',0,5))+op(a*2-1,fuerte(xs[i],214-h*a-9,pesos(ps[i]),C.Pt,15))+texto(xs[i],234,n[i],C.tinta,16);
  }
  s+=op(.16+.84*t,rect(40,250,170,84,C.Rs,C.R,1.6,9)+fuerte(125,273,'Lugar subastado',C.Rt,15)+texto(125,295,emp?'volado entre las más altas':`gana ${n[gan]}`,C.tinta,14)+texto(125,317,`paga ${dos(pago)}`,C.tinta,14));
  s+=op(.16+.84*entre(t-1),rect(220,250,170,84,C.Zs,C.Z,1.6,9)+fuerte(305,273,'Lugar sorteado',C.Zt,15)+texto(305,295,'entre quienes perdieron',C.tinta,14)+texto(305,317,'paga $1',C.tinta,14));
  // Ofrecer de más puede salir caro: hay barras que cuelgan, y llevan su número abajo.
  const k=SIETE.map(d=>esperaAna(regla,v,d)),foco=fase(bar,.75,1.05),tope=Math.max(...k)*1.12,g=posturas(k,SIETE,{tope,bajo:cuelga(k,tope),mia:b/10,foco,crece:bar,L:50,R:410});
  const D=op(.35+.65*entre(bar*4),texto(230,36,`ganancia esperada de Ana si vale ${pesos(V)}`,C.grafito,15)+g.s+op(foco,k.map((q,i)=>texto(g.cx(i),g.y(q)+mezcla(-10,16,entre(-q*4)),dos(q),C.Qt,13)).join(''))+texto(222,334,'postura de Ana',C.grafito,15)+letra(286,335,'p',C.P,21));
  return [lamina('',s,{w:430,h:360,desc:'Tres posturas, un lugar por subasta y otro por sorteo'}),lamina('',D,{w:430,h:360,desc:'Ganancia esperada de cada postura'})];
 },
 lee({regla,v,b}){const z=cual(regla),V=TRES[cual(v)],k=SIETE.map(d=>ganaSorteo(z,V,d)),m=Math.max(...k),B=Math.round(b/10),ms=SIETE.filter((_,i)=>Math.abs(k[i]-m)<1e-9);return `Ofrecer ${pesos(B*10)} le deja <b>${dos(k[B])}</b> en promedio. ${ms.includes(V)?'Lo mejor es ofrecer lo que de verdad vale.':ms.includes(B*10)?`Ninguna postura le deja más, aunque de verdad vale ${pesos(V)}.`:`Le conviene más ofrecer ${pesos(ms[0])} y ganar ${dos(m)}.`}`},
 meta:({regla,v,b})=>cual(regla)===0&&cual(v)===1&&(()=>{const k=SIETE.map(d=>ganaSorteo(0,30,d));return Math.abs(k[Math.round(b/10)]-Math.max(...k))<1e-9})()
});
