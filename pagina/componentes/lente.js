// El lente parametrizado: seis cables y dos funciones. Primero cerrado, con los números de una cafetería, y luego abierto.
import {K,LEJOS,n2,fase,suave,mezcla,entre,op,mover,dice,numero,signo,renglon,rect,sombra,banda,corre,cuadro,copia,pesos,camino,sobre,viaje} from './trazos.js';

// La cafetería compra a x, suma su margen p y anuncia y. A ese precio se venden r tazas; pide s y gana q.
export const demanda=y=>Math.max(0,29-2*y);
export const cafe=({p,x})=>{const y=p+x,r=demanda(y);return {p,x,y,r,s:r,q:p*r}};

// La punta de una flecha se queda a esta distancia de la caja, para que su orilla no la corte.
export const AIRE=9;
// Por dónde va cada cable de una caja cerrada. l es su lado y d, la distancia entre los dos cables de un mismo lado.
export function cables({cx=500,cy=500,l=300,d=150,x0=-LEJOS,x1=1000+LEJOS,y0=-LEJOS}={}){
 const h=l/2,m=d/2,k=h+AIRE;
 return {X:[[x0,cy-m],[cx-k,cy-m]],Y:[[cx+h,cy-m],[x1,cy-m]],R:[[x1,cy+m],[cx+k,cy+m]],S:[[cx-h,cy+m],[x0,cy+m]],P:[[cx-m,y0],[cx-m,cy-k]],Q:[[cx+m,cy-h],[cx+m,y0]]};
}

const ORDEN=['S','R','X','Y','P','Q'];
// La caja cerrada y la caja abierta: lo mismo, con los cables en otro lugar.
const CIERRA={caja:[340,395,320,320],g:11,ps:cables({cy:555,l:320,d:180}),fin:{X:[92,465],S:[92,645],Y:[908,465],R:[908,645],P:[410,96],Q:[590,96]}};
const ABRE={caja:[170,212,660,606],g:9,ps:{P:[[415,-LEJOS],[415,307]],X:[[-LEJOS,380],[332,380]],Y:[[540,380],[1000+LEJOS,380]],R:[[1000+LEJOS,670],[693,670]],S:[[435,710],[-LEJOS,710]],Q:[[655,595],[655,-LEJOS]]},fin:{X:[76,380],S:[76,710],Y:[924,380],R:[924,670],P:[415,96],Q:[655,96]}};
const ADENTRO={P:[[415,262],[600,262],[600,587]],X:[[245,380],[245,635],[427,635]]};
const QUIETO={X:[238,465],S:[238,645],Y:[762,465],R:[762,645],P:[410,262],Q:[590,262]};   // donde descansa un valor junto a la caja
const PAPEL={X:'observa',Y:'actúa',R:'recibe',S:'devuelve',P:'estrategia',Q:'recompensa'},OFICIO={X:'costo',Y:'precio',R:'tazas',S:'pedido',P:'margen',Q:'ganancia'};
const LADO={X:-1,Y:-1,R:1,S:1};
const letrero=(T,[x,y],s,o,baja=110)=>o<=.004?'':op(o,T==='P'?dice(x-72,y+15,s,{t:41,peso:600,color:K.blanco,ancla:'end'}):T==='Q'?dice(x+72,y+15,s,{t:41,peso:600,color:K.blanco,ancla:'start'}):dice(entre(x,82,918),y+(LADO[T]<0?-76:baja),s,{t:41,peso:600,color:K.blanco}));
// El orden en que corre lo que va por los cables, en segundos.
const HORA={X:[0,1.5],P:[0,1.5],Y:[1.5,3],R:[3.4,4.9],S:[4.9,6.4],Q:[4.9,6.4]},VUELTA=7.4;

export const lente={
 alt:'La caja de un lente con sus seis cables de colores. Primero llegan los cables, luego pasan por ellos los números de una cafetería y al final la caja se abre y muestra las dos funciones, get y put.',
 inicio:{cab:0,arr:0,pal:0,ida:0,vuelta:0,abre:0,ramas:0,oficio:0,dentro:0,mini:0,p:4,x:2,reloj:0},
 pasos:[
  {vivo:true,ms:1500,a:{cab:1,pal:1},ventana:{cab:[0,.75],pal:[.6,1]}},
  {vivo:true,ms:1100,a:{arr:1}},
  {ms:3600,a:{ida:u=>u}},
  {ms:3900,a:{vuelta:u=>u}},
  {ms:2300,a:{ida:0,vuelta:0,abre:1,ramas:1,pal:0},ventana:{ida:[0,.12],vuelta:[0,.12],pal:[0,.15],abre:[.1,.6],ramas:[.6,1]}},
  {vivo:true,ms:900,a:{oficio:1,dentro:1}},
  {ms:1200,a:{oficio:0,dentro:0,ramas:0,abre:0,mini:1,p:4,x:2},ventana:{ramas:[0,.2],oficio:[0,.3],dentro:[0,.3],abre:[.1,.8],mini:[.2,1]}}
 ],
 dibuja(E){
  const {cab,arr,pal,ida,vuelta,abre:a,ramas,oficio,dentro,mini,reloj}=E,m=(u,v)=>mezcla(u,v,a),v=cafe({p:Math.round(E.p),x:Math.round(E.x)}),G=m(CIERRA.g,ABRE.g);
  const caja=CIERRA.caja.map((c,i)=>m(c,ABRE.caja[i])),[bx,by,bw,bh]=caja;
  const ps=T=>CIERRA.ps[T].map((q,i)=>[m(q[0],ABRE.ps[T][i][0]),m(q[1],ABRE.ps[T][i][1])]),fin=T=>[m(CIERRA.fin[T][0],ABRE.fin[T][0]),m(CIERRA.fin[T][1],ABRE.fin[T][1])];
  // En la ida solo trabajan P, X y Y. En el regreso, todos menos Y.
  const va=fase(ida,0,.06)*(1-fase(vuelta,0,.06)),vuelve=fase(vuelta,0,.06),luz=T=>1-.78*(T==='R'||T==='S'||T==='Q'?va:T==='Y'?vuelve:0);
  const nace=T=>T==='P'||T==='Q'?arr:cab;
  // Los cables crecen desde la caja hacia la orilla. Los que entran se dibujan al revés, así que empiezan en 1-u.
  const cable=T=>{const u=nace(T);if(u<=0)return '';const q=ps(T),entra='XPR'.includes(T),largo=q.map(z=>z.map(c=>entre(c,-160,1160)));return banda(T,u>=1?q:largo,{g:G,de:entra&&u<1?1-u:0,u:entra||u>=1?1:u,o:luz(T)})};
  let s='',atras=sombra(bx,by,bw,bh,{r:14})+rect(bx,by,bw,bh,K.blanco,{s:K.tinta,g:8,r:14});
  // Los valores que viajan. Salen de la letra y descansan junto a la caja. Los que la caja entrega salen de atrás de ella.
  const viajan=(T,u,o=1)=>{if(u<=0||o<=0)return '';const [x,y]=fin(T),[i,j]=QUIETO[T],entra='XPR'.includes(T),de=entra?[x,y]:T==='Y'?[600,j]:T==='S'?[400,j]:[i,460],w=viaje(u);return op(o*Math.min(1,u*6),cuadro(mezcla(de[0],i,w),mezcla(de[1],j,w),T,{X:'$2',P:'$4',Y:'$6',R:'17',S:'17',Q:'$68'}[T],{l:92}))};
  const salen=viajan('Y',entre((ida-.5)/.38),1-.7*vuelve)+viajan('S',entre((vuelta-.48)/.38))+viajan('Q',entre((vuelta-.48)/.38));
  s+=a>0?atras+ORDEN.map(cable).join(''):ORDEN.map(cable).join('')+salen+atras;
  if(ramas>0)s+=['X','P'].map(T=>banda(T,ADENTRO[T],{g:G,u:ramas})).join('')+banda('Y',ABRE.ps.Y,{g:G})+banda('Q',ABRE.ps.Q,{g:G});
  // El nombre de la caja: 𝒜, y mientras trabaja, la función que está corriendo.
  const brilla=Math.max(fase(ida,.36,.42)*(1-fase(ida,.5,.6)),fase(vuelta,.33,.39)*(1-fase(vuelta,.47,.57)));
  if(brilla>0)s+=op(brilla,rect(bx+12,by+12,bw-24,bh-24,ida>0&&vuelta<=0?K.Ys:K.Qs,{r:8}));
  const nombre=1-Math.max(va,vuelve),aA=entre(a/.5);
  s+=op(nombre,dice(mezcla(490,236,aA),mezcla(622,306,aA),'A',{t:mezcla(208,92,aA),c:'ms'}))+op(va,dice(500,583,'get',{t:126,c:'mf'}))+op(vuelve,dice(500,583,'put',{t:126,c:'mf'}));
  if(a>0){
   const o=fase(a,.55,1),dos=(x,y,w,h,fn,f)=>sombra(x,y,w,h,{dx:8,dy:9,r:10})+rect(x,y,w,h,K.blanco,{s:K.tinta,g:7,r:10})+op(1-dentro,dice(x+w/2,y+h/2+20,fn,{t:70,c:'mf'}))+op(dentro,f(x+w/2,y+h/2+16));
   s+=op(o,dos(340,315,200,130,'get',(x,y)=>renglon(x,y,[['p','mi','Pt'],[' + ','mr'],['x','mi','Xt']],{t:60}))+dos(435,595,250,150,'put',(x,y)=>renglon(x,y,[['(','mr'],['r','mi','Rt'],[', ','mr'],['p','mi','Pt'],['·','mr'],['r','mi','Rt'],[')','mr']],{t:56})));
   s+=op(entre(ramas*8),copia(415,262,'P')+copia(245,380,'X'));
  }
  // Lo que corre por los cables cuando nadie está contando nada.
  const t=reloj%VUELTA,quieto=ida<=0&&vuelta<=0&&mini<=0;
  if(quieto&&cab>=1)s+=ORDEN.map(T=>{if(nace(T)<1)return '';const [i,j]=HORA[T],q=ps(T).map(z=>z.map(c=>entre(c,-120,1120)));return corre(T,q,(t-i)/(j-i),{g:G})}).join('');
  // Las letras: el tipo de cada cable, en la orilla. Con la cafetería, en su lugar va el número.
  const vale={X:pesos(v.x),Y:pesos(v.y),R:v.r,S:v.s,P:pesos(v.p),Q:pesos(v.q)};
  s+=ORDEN.map(T=>{const u=nace(T),[x,y]=fin(T),e=fase(u,.6,1);return e<=0?'':op(luz(T),op(1-oficio,cuadro(x,y,T,T,{l:m(108,94),c:'mi',e}))+op(oficio,cuadro(x,y,T,vale[T],{l:94,e}))+letrero(T,[x,y],PAPEL[T],pal*e)+letrero(T,[x,y],OFICIO[T],oficio,95))}).join('');
  s+=viajan('X',entre(ida/.34))+viajan('P',entre(ida/.34))+viajan('R',entre(vuelta/.3));
  return mini>0?`<g transform="translate(${n2(500*(1-mezcla(1,.6,mini)))} 0) scale(${n2(mezcla(1,.6,mini)*1e3)/1e3})">${s}</g>`:s;
 },
 alEncender(yo,el){
  const [bp,bx]=['margen','costo'].map(n=>el.querySelector(`input[name=${n}]`));
  this.pinta=S=>{for(const [b,q] of [[bp,'p'],[bx,'x']]){if(document.activeElement!==b&&Number(b.value)!==S[q])b.value=S[q];const v='$'+Math.round(S[q]);if(b.nextElementSibling.value!==v)b.nextElementSibling.value=v}};
  for(const [b,q] of [[bp,'p'],[bx,'x']])b.addEventListener('input',()=>yo.pon({[q]:Number(b.value)},0));
 }
};
