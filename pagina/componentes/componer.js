// Componer lentes: uno después del otro, uno junto al otro y tres en fila.
import {K,LEJOS,n2,fase,mezcla,entre,op,mover,dice,rect,forma,sombra,banda,corre,cuadro,losa,punto,pesos,encima} from './trazos.js';
import {demanda,AIRE} from './lente.js';

// Un tostador le vende a una cafetería. Cada quien suma su margen, y las tazas y los pedidos van de regreso.
export const cadena=({p,q,x})=>{const y=x+p,z=y+q,t=demanda(z);return {p,q,x,y,z,t,r:t,s:t,gp:p*t,gq:q*t}};

const A=528,B=650,G=10;                                     // las dos alturas de la fila de cajas y el grueso de sus cables
const sello=(x,y,n,o)=>op(o,mover(x,y,punto(0,0,27,K.tinta,{s:K.blanco,g:6})+dice(0,13,n,{t:36,peso:700,color:K.blanco}),.6+.4*o));
const caja=(x,y,w,h,letra,{t=140,fn='',f=0,brillo=0,o=1,dx=.06}={})=>op(o,sombra(x,y,w,h,{dx:10,dy:12,r:12})+rect(x,y,w,h,K.blanco,{s:K.tinta,g:7,r:12})
 +op(brillo,rect(x+10,y+10,w-20,h-20,K.Rs,{r:7}))+op(1-f*2,dice(x+w/2-t*dx,y+h/2+t*.33,letra,{t,c:'ms'}))+op(f*2-1,dice(x+w/2,y+h/2+24,fn,{t:76,c:'mf'})));
const marco=(x,y,w,h,o,{g=7,r=18,punteado=true}={})=>op(o,rect(x,y,w,h,'none',{s:K.blanco,g,r,mas:punteado?'stroke-dasharray="22 15"':''}));

// ---------- Uno después del otro ----------
function serie({junta:j,ida,vuelta,sellos,cierra:c},E){
 const v=cadena({p:Math.round(E.p),q:Math.round(E.q),x:2}),m=(a,b)=>mezcla(a,b,c),off=58*(1-j);
 // Al cerrar, las dos cajas se alejan hasta caber en una sola, y sus cables de arriba quedan de dos en dos.
 const ax=m(160-off,350),bx=m(610+off,540),L=m(230,110),y0=m(474,500),a=m(A,475),b=m(B,655),g=m(G,11);
 const px=[m(222-off,398),m(326-off,578)],qx=[m(672+off,422),m(776+off,602)],gv=G,techo=m(474,405)-AIRE;
 const izq=m(ax,340)-AIRE,der=m(bx+L,660)+AIRE,pasa=(u,i,k)=>entre((u-i)/(k-i));
 const I=ida*6.2,V=vuelta*8.4;     // el reloj de cada viaje, en segundos
 let s='';
 s+=banda('X',[[-LEJOS,a],[izq,a]],{g})+banda('S',[[izq,b],[-LEJOS,b]],{g})+banda('Z',[[der,a],[1000+LEJOS,a]],{g})+banda('T',[[1000+LEJOS,b],[der,b]],{g});
 // Ya juntas, las dos estrategias llegan con una sola flecha.
 const sola=fase(c,.6,.9),pico=1-fase(c,.45,.75),hasta=techo-26*sola;
 s+=banda('P',[[px[0],-LEJOS],[px[0],hasta]],{g:gv,punta:pico})+banda('Q',[[px[1],techo],[px[1],-LEJOS]],{g:gv,punta:0})+banda('P',[[qx[0],-LEJOS],[qx[0],hasta]],{g:gv,punta:pico})+banda('Q',[[qx[1],techo],[qx[1],-LEJOS]],{g:gv,punta:0});
 if(sola>0)s+=op(sola,forma([[410,techo+6],[364,techo-46],[456,techo-46]],K.blanco)+forma([[410,techo],[373,techo-41],[447,techo-41]],K.P));
 const dentro=1-fase(c,.35,.75);
 if(dentro>0)s+=op(dentro,banda('Y',[[ax+L,m(A,530)],[m(500-off,500),m(A,530)]],{g:m(G,6),punta:0})+banda('Y',[[m(500+off,500),m(A,530)],[bx-AIRE,m(A,530)]],{g:m(G,6)})+banda('R',[[bx,m(B,580)],[m(500+off,500),m(B,580)]],{g:m(G,6),punta:0})+banda('R',[[m(500-off,500),m(B,580)],[ax+L+AIRE,m(B,580)]],{g:m(G,6)}));
 if(ida>0&&ida<1||vuelta>0&&vuelta<1){
  s+=corre('X',[[62,a],[izq,a]],pasa(I,.1,1.3))+corre('P',[[px[0],110],[px[0],techo]],pasa(I,.1,1.3))+corre('Y',[[ax+L,a],[bx,a]],pasa(I,2,3.2))+corre('P',[[qx[0],110],[qx[0],techo]],pasa(I,2,3.2))+corre('Z',[[der,a],[938,a]],pasa(I,4,5.2));
  s+=corre('T',[[938,b],[der,b]],pasa(V,.1,1.3))+corre('Y',[[ax+L,a],[bx,a]],pasa(V,1.5,2.7))+corre('R',[[bx,b],[ax+L,b]],pasa(V,3.9,5.1))+corre('Q',[[qx[1],techo],[qx[1],110]],pasa(V,3.9,5.1))+corre('S',[[izq,b],[62,b]],pasa(V,6.3,7.5))+corre('Q',[[px[1],techo],[px[1],110]],pasa(V,6.3,7.5));
 }
 // La caja compuesta aparece alrededor de las dos y se queda con sus nombres.
 const w=fase(c,.05,.5),X0=m(112,340),X1=m(888,660),Y0=m(430,405),Y1=m(748,725),brillaA=Math.max(fase(I,1.3,1.5)*(1-fase(I,2,2.5)),fase(V,1.3,1.5)*(1-fase(V,1.9,2.3)),fase(V,5.1,5.3)*(1-fase(V,6.1,6.6))),brillaB=Math.max(fase(I,3.2,3.4)*(1-fase(I,3.9,4.4)),fase(V,2.7,2.9)*(1-fase(V,3.7,4.2)));
 if(w>0)s+=op(w,sombra(X0,Y0,X1-X0,Y1-Y0,{r:14})+rect(X0,Y0,X1-X0,Y1-Y0,K.blanco,{s:K.tinta,g:8,r:14}));
 const fa=ida>=1&&vuelta<=0?0:Math.max(fase(I,.9,1.2)*(1-fase(I,2,2.5)),fase(V,1,1.3)*(1-fase(V,1.9,2.3)),fase(V,4.8,5.1)*(1-fase(V,6.4,6.9))),fb=Math.max(fase(I,2.8,3.1)*(1-fase(I,4,4.5)),fase(V,2.5,2.8)*(1-fase(V,3.9,4.4)));
 const o=1-fase(c,.5,.85),opc=t=>({t:m(152,78),brillo:t==='A'?brillaA:brillaB,f:t==='A'?fa:fb,o});
 s+=caja(ax,y0,L,L,'A',{...opc('A'),fn:V>4?'put':'get'})+caja(bx,y0,L,L,'B',{...opc('B'),fn:V>0?'put':'get'});
 if(c>0){const u=fase(c,.6,1);s+=op(u,dice(412,607,'A',{t:122,c:'ms'})+dice(500,600,';',{t:104,c:'rm',peso:700})+dice(576,607,'B',{t:122,c:'ms'}))}
 // Las letras y sus valores.
 const oy=1-fase(c,.3,.6),sep=48*(1-j),par=fase(c,.55,.95),et=(v1,k)=>fase(v1,k,k+.35);
 s+=losa(62,a,'X','X','$2',et(I,.05),{l:m(82,96)})+losa(62,b,'S','S',v.s,et(V,7.5),{l:m(82,96)})+losa(938,a,'Z','Z',pesos(v.z),et(I,5.2),{l:m(82,96)})+losa(938,b,'T','T',v.t,et(V,.05),{l:m(82,96)});
 if(oy>0)s+=op(oy,(sep>1?losa(500-off-24,A,'Y','Y','',0)+losa(500+off+24,A,'Y','Y','',0)+losa(500-off-24,B,'R','R','',0)+losa(500+off+24,B,'R','R','',0):losa(500,A,'Y','Y',pesos(v.y),et(I,3.2))+losa(500,B,'R','R',v.r,et(V,5.1))));
 const arriba=(x,T,l,vale,q)=>losa(x,110,T,l,vale,q,{l:82,o:1-entre(par*4)});
 s+=arriba(px[0],'P','P',pesos(v.p),et(I,.05))+arriba(px[1],'Q','Q',pesos(v.gp),et(V,7.5))+arriba(qx[0],'P','P′',pesos(v.q),et(I,.05))+arriba(qx[1],'Q','Q′',pesos(v.gq),et(V,5.1));
 if(par>0)s+=op(entre(par*4),[['P',410],['Q',590]].map(([T,x])=>sombra(x-86,62,172,96,{dx:7,dy:9})+rect(x-86,62,172,96,K[T],{s:K.blanco,g:6})+`<text x="${x}" y="126" font-size="50" text-anchor="middle" fill="${encima(T)}"><tspan class="mi">${T}</tspan><tspan class="mr" dx="7">×</tspan><tspan class="mi" dx="7">${T}</tspan><tspan class="mr" dx="2">′</tspan></text>`).join(''));
 if(sellos>0&&c<=0)s+=sello(500,A-74,1,fase(V,1.4,1.8)*sellos)+sello(bx+L-4,y0+4,2,fase(V,2.7,3.1)*sellos)+sello(ax+4,y0+4,3,fase(V,5,5.4)*sellos);
 return s;
}

// ---------- Uno junto al otro ----------
// 𝒜 queda arriba a la izquierda y ℬ abajo a la derecha, así los cables de arriba de ℬ bajan sin tocar a 𝒜.
function paralelo(u){
 const g=G,a=[250,296,190],b=[560,622,190],h=(q,k)=>q[1]+q[2]*(k?.72:.28),v=(q,k)=>q[0]+q[2]*(k?.74:.26);
 let s='';const una=(q,pr)=>banda('X',[[-LEJOS,h(q,0)],[q[0]-AIRE,h(q,0)]],{g})+banda('S',[[q[0],h(q,1)],[-LEJOS,h(q,1)]],{g})+banda('Y',[[q[0]+q[2],h(q,0)],[1000+LEJOS,h(q,0)]],{g})+banda('R',[[1000+LEJOS,h(q,1)],[q[0]+q[2]+AIRE,h(q,1)]],{g});
 const altos=q=>banda('P',[[v(q,0),-LEJOS],[v(q,0),q[1]-AIRE]],{g})+banda('Q',[[v(q,1),q[1]],[v(q,1),-LEJOS]],{g});
 s+=una(b)+una(a)+altos(a)+altos(b)+marco(150,232,690,646,1)+caja(...[a[0],a[1],a[2],a[2]],'A',{t:128})+caja(...[b[0],b[1],b[2],b[2]],'B',{t:128});
 const t=(q,pr)=>cuadro(62,h(q,0),'X','X'+pr,{l:78,c:'mi'})+cuadro(62,h(q,1),'S','S'+pr,{l:78,c:'mi'})+cuadro(938,h(q,0),'Y','Y'+pr,{l:78,c:'mi'})+cuadro(938,h(q,1),'R','R'+pr,{l:78,c:'mi'})+cuadro(v(q,0),104,'P','P'+pr,{l:78,c:'mi'})+cuadro(v(q,1),104,'Q','Q'+pr,{l:78,c:'mi'});
 return op(u,s+t(a,'')+t(b,'′'));
}

// ---------- Tres en fila ----------
// lado: 0 agrupa las dos primeras y 1, las dos últimas.
function tres(u,lado){
 const L=170,xs=[110,415,720],y0=500,g=G,a=y0+52,b=y0+120,v=(x,k)=>x+(k?126:50);
 let s=banda('X',[[-LEJOS,a],[xs[0]-AIRE,a]],{g})+banda('S',[[xs[0],b],[-LEJOS,b]],{g})+banda('X',[[xs[2]+L,a],[1000+LEJOS,a]],{g,color:K.tinta})+banda('S',[[1000+LEJOS,b],[xs[2]+L+AIRE,b]],{g,color:K.gris});
 for(const i of [0,1])s+=banda(i?'Z':'Y',[[xs[i]+L,a],[xs[i+1]-AIRE,a]],{g})+banda(i?'T':'R',[[xs[i+1],b],[xs[i]+L+AIRE,b]],{g});
 for(const x of xs)s+=banda('P',[[v(x,0),-LEJOS],[v(x,0),y0-AIRE]],{g})+banda('Q',[[v(x,1),y0],[v(x,1),-LEJOS]],{g});
 // El par que se arma primero: abajo es un marco y arriba, el paréntesis que junta sus estrategias.
 const x0=mezcla(xs[0]-32,xs[1]-32,lado),x1=mezcla(xs[1]+L+32,xs[2]+L+32,lado),y1=y0-46;
 s+=rect(x0,y1,x1-x0,L+92,'#ffffff',{r:20,mas:'opacity=".22"'})+marco(x0,y1,x1-x0,L+92,1);
 xs.forEach((x,i)=>{s+=caja(x,y0,L,L,'ABC'[i],{t:116})});
 xs.forEach((x,i)=>{s+=cuadro(v(x,0),128,'P','p'+'′'.repeat(i),{l:88,c:'mi'})});
 const p0=mezcla(v(xs[0],0),v(xs[1],0),lado)-72,p1=mezcla(v(xs[1],0),v(xs[2],0),lado)+122;
 s+=op(1,`<path d="M${n2(p0+14)} 62C${n2(p0-16)} 96 ${n2(p0-16)} 160 ${n2(p0+14)} 194M${n2(p1-14)} 62C${n2(p1+16)} 96 ${n2(p1+16)} 160 ${n2(p1-14)} 194" fill="none" stroke="${K.blanco}" stroke-width="11" stroke-linecap="round"/>`);
 return op(u,s);
}

export const componer={
 alt:'Dos lentes, 𝒜 y ℬ, conectados por dos cables. La información pasa de izquierda a derecha y los pagos, de derecha a izquierda. Luego las dos cajas se cierran en una sola, se ponen una junto a otra y se agrupan de tres en tres.',
 inicio:{junta:0,ida:0,vuelta:0,sellos:0,cierra:0,modo:0,lado:0,p:3,q:3},
 pasos:[
  {ms:1500,a:{junta:1},ventana:{junta:[.3,1]}},
  {ms:6200,a:{ida:u=>u}},
  {ms:8400,a:{vuelta:u=>u,sellos:1},ventana:{sellos:[0,.01]}},
  {ms:2400,a:{ida:0,vuelta:0,sellos:0,cierra:1},ventana:{ida:[0,.1],vuelta:[0,.1],sellos:[0,.08],cierra:[.08,1]}},
  {ms:1300,a:{modo:1}},
  {ms:3600,a:{modo:2,lado:1},ventana:{modo:[0,.3],lado:[.55,.9]}}
 ],
 dibuja(E){
  const {modo:m,lado}=E;let s='';
  if(m<.5)s+=op(1-m*2,serie(E,E));
  if(m>.5&&m<1.5)s+=paralelo(1-Math.abs(m-1)*2);
  if(m>1.5)s+=tres((m-1.5)*2,lado);
  return s;
 },
 alEncender(yo,el){
  const bs=[...el.querySelectorAll('[data-lado]')];
  this.pinta=S=>bs.forEach((b,i)=>b.setAttribute('aria-pressed',String(Math.round(S.lado)===i)));
  bs.forEach((b,i)=>b.addEventListener('click',()=>yo.pon({lado:i},600)));
 }
};
