// Los trazos de los muros. Todo devuelve texto SVG y se dibuja en un cuadro de 1000 por 1000, centrado en su muro.
// Lo que se sale de ese cuadro sigue hasta la orilla. Regla de la página: el color de un cable es su tipo.
import {n2,xml,entre,mezcla,suave,fase,op,mover,camino,sobre,tramo,ancho} from '../../curso/componentes/dibujo.js';
export {n2,xml,entre,mezcla,suave,fase,op,mover,camino,sobre,tramo,ancho};
export {viaje,sale,pulso,veces,junta,cifra,pesos,uno,cual} from '../../curso/componentes/dibujo.js';

// Los colores de los cables, tomados del LaTeX. En los muros son los mismos de día y de noche.
export const K={tinta:'#1e2230',blanco:'#ffffff',gris:'#4b5563',suave:'#8b93a7',niebla:'#eef0f4',raya:'#ccd1db',
 P:'#eba300',Q:'#e0201b',X:'#0052cc',S:'#00a33a',Y:'#e6178a',R:'#7c3aed',Z:'#0891b2',T:'#ea580c',N:'#1e2230',
 Pt:'#8a5a00',Qt:'#c4140f',Xt:'#0047b3',St:'#00762a',Yt:'#bd0b6e',Rt:'#6526d9',Zt:'#066a85',Tt:'#b03f04',
 Ps:'#fff2cc',Qs:'#fde5e4',Xs:'#e2ecfc',Ss:'#dcf4e4',Ys:'#fde4f1',Rs:'#eee6fe',Zs:'#d9f2f8',Ts:'#fee9da'};
export const LEJOS=2600;                               // más allá de cualquier orilla
export const encima=T=>T==='P'?K.tinta:K.blanco;       // la letra que se lee sobre ese color
const SOMBRA='#0d1020';

// ---------- Texto ----------
// c: rm letra del LaTeX, mi letra matemática, ms caligráfica, mf función, mt código. Sin clase, la del texto.
export const dice=(x,y,s,{t=40,c='',color=K.tinta,ancla='middle',peso='',mas=''}={})=>`<text${c?` class="${c}"`:''} x="${n2(x)}" y="${n2(y)}" font-size="${n2(t)}" fill="${color}" text-anchor="${ancla}"${peso?` font-weight="${peso}"`:''}${mas?' '+mas:''}>${xml(s)}</text>`;
export const numero=(x,y,s,o={})=>dice(x,y,s,{c:'rm',peso:700,t:56,...o});
// Una letra matemática, con su subíndice o sus primas aparte para no torcerlos: P, y_1, p′.
export function signo(x,y,s,{t=52,color=K.tinta,ancla='middle'}={}){
 const [,b,sub,pr]=/^([^′_]+)(?:_(\w+))?(′*)$/.exec(s)||[,s,'',''];
 return `<text class="mi" x="${n2(x)}" y="${n2(y)}" font-size="${n2(t)}" fill="${color}" text-anchor="${ancla}">${xml(b)}${sub?`<tspan class="mr" font-size="${n2(t*.66)}" dy="${n2(t*.2)}">${sub}</tspan>`:''}${pr?`<tspan class="mr" dx="2">${pr}</tspan>`:''}</text>`;
}
// Varias letras de distinto tipo en un renglón: [['get','mf'],['P','mi','P'],[' × ','mr']].
export const renglon=(x,y,partes,{t=46,color=K.tinta,ancla='middle'}={})=>`<text x="${n2(x)}" y="${n2(y)}" font-size="${n2(t)}" fill="${color}" text-anchor="${ancla}" xml:space="preserve">${partes.map(([s,c='',T=''])=>`<tspan${c?` class="${c}"`:''}${T?` fill="${K[T]||T}"`:''}>${xml(s)}</tspan>`).join('')}</text>`;

// ---------- Formas ----------
export const rect=(x,y,w,h,f=K.blanco,{s='none',g=0,r=0,mas=''}={})=>w<=0||h<=0?'':`<rect x="${n2(x)}" y="${n2(y)}" width="${n2(w)}" height="${n2(h)}"${r?` rx="${n2(r)}"`:''} fill="${f}"${g?` stroke="${s}" stroke-width="${n2(g)}"`:''}${mas?' '+mas:''}/>`;
export const punto=(x,y,r,f=K.tinta,{s='none',g=0}={})=>r<=0?'':`<circle cx="${n2(x)}" cy="${n2(y)}" r="${n2(r)}" fill="${f}"${g?` stroke="${s}" stroke-width="${n2(g)}"`:''}/>`;
export const trazo=(d,s,g,{f='none',mas=''}={})=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${n2(g)}" stroke-linejoin="round"${mas?' '+mas:''}/>`;
const d=ps=>'M'+ps.map(p=>n2(p[0])+' '+n2(p[1])).join('L');
export const linea=(ps,s,g,mas={})=>ps.length<2?'':trazo(d(ps),s,g,mas);
export const forma=(ps,f,{s='none',g=0,mas=''}={})=>`<path d="${d(ps)}Z" fill="${f}"${g?` stroke="${s}" stroke-width="${n2(g)}" stroke-linejoin="round"`:''}${mas?' '+mas:''}/>`;
export const sombra=(x,y,w,h,{dx=13,dy=15,r=0,o=.3}={})=>rect(x+dx,y+dy,w,h,SOMBRA,{r,mas:`opacity="${o}"`});
// Una hoja blanca sobre el muro.
export const hoja=(x,y,w,h,{f=K.blanco,r=0,dx=13,dy=15}={})=>w<=0||h<=0?'':sombra(x,y,w,h,{dx,dy,r})+rect(x,y,w,h,f,{r});

// ---------- Cables ----------
// Un cable es una línea de color con orilla blanca, así se lee sobre cualquier muro y se nota cuál pasa por encima.
// de y u: el tramo que se ve, de 0 a 1. punta: de qué tamaño es la flecha. r: qué tan redonda es la vuelta.
export const GRUESO=10;
const filo=(x,y,a,b,k)=>{const p=(u,h)=>[x+u*Math.cos(a)-h*Math.sin(a),y+u*Math.sin(a)+h*Math.cos(a)];return [p(0,0),p(-k,b),p(-k,-b)]};
export function banda(T,ps,{g=GRUESO,de=0,u=1,punta=1,r=46,orilla=2+g*.13,color,o=1}={}){
 if(u<=de||o<=.004)return '';
 const c=camino(ps,r),L=c.largo,k=punta?Math.min((8+g*2.1)*punta,(u-de)*L):0,b=k*.54,col=color||K[T],w=orilla;
 const cuerpo=tramo(c,de,Math.max(de+1e-4,u-k*.8/L)),[x,y,a]=sobre(c,u),dx=Math.cos(a),dy=Math.sin(a);
 // La orilla de la punta es la misma punta, más grande: así sus esquinas quedan filosas.
 const s=(w?linea(cuerpo,K.blanco,g+2*w)+(k?forma(filo(x+dx*w*1.6,y+dy*w*1.6,a,b+w*2.1,k+w*2.6),K.blanco):''):'')+linea(cuerpo,col,g)+(k?forma(filo(x,y,a,b,k),col):'');
 return op(o,s);
}
// Lo que viaja por un cable es un cuadro de su mismo color. u: qué tanto ha avanzado.
export function corre(T,ps,u,{g=GRUESO,r=46,color}={}){
 if(u<=0||u>=1)return '';
 const [x,y]=sobre(camino(ps,r),suave(u)),l=14+g*1.5;
 return op(Math.min(1,u/.08,(1-u)/.08),rect(x-l/2,y-l/2,l,l,color||K[T],{s:K.blanco,g:5}));
}
export const copia=(x,y,T,{r=11,o=1}={})=>op(o,punto(x,y,r,K[T],{s:K.blanco,g:5}));

// ---------- Cuadros de colores ----------
// El valor que va por un cable. Con letras largas el cuadro se ensancha.
export const largo=(s,t)=>[...String(s)].reduce((w,c)=>w+(/[.,'′: ]/.test(c)?.3:/[−+=]/.test(c)?.78:/[(){}]/.test(c)?.42:/[a-záéíóú]/.test(c)?.52:.575),0)*t;
export function cuadro(x,y,T,s,{l=96,t=l*.52,e=1,o=1,c='rm',f,color}={}){
 if(e<=.01||o<=.004)return '';
 const w=Math.max(l,largo(s,t)+l*.42);
 return op(o,mover(x,y,sombra(-w/2,-l/2,w,l,{dx:7,dy:9})+rect(-w/2,-l/2,w,l,f||K[T],{s:K.blanco,g:l*.055})+(c==='mi'?signo(0,t*.31,s,{t:t*1.16,color:color||encima(T)}):dice(0,t*.35,s,{t,c,peso:c==='rm'?700:'',color:color||encima(T)})),e));
}

// El mismo cuadro antes y después de que pase algo por su cable: primero lleva una letra y luego un valor. v va de 0 a 1.
export function losa(x,y,T,letra,vale,v,{l=82,o=1,e=1,color}={}){
 if(v<=0)return cuadro(x,y,T,letra,{l,o,e,c:'mi',color});if(v>=1)return cuadro(x,y,T,vale,{l,o,e,color});
 const w=mezcla(l,Math.max(l,largo(vale,l*.52)+l*.42),v),t=l*.52,tinta=color||encima(T);
 return op(o,mover(x,y,sombra(-w/2,-l/2,w,l,{dx:7,dy:9})+rect(-w/2,-l/2,w,l,K[T],{s:K.blanco,g:l*.055})+op(1-v*2,signo(0,t*.31,letra,{t:t*1.16,color:tinta}))+op(v*2-1,dice(0,t*.35,vale,{t,c:'rm',peso:700,color:tinta})),e*(1+.14*Math.sin(Math.PI*v))));
}

// ---------- Cajas ----------
// La caja de un lente. letra: su nombre caligráfico. fn: el nombre de una función.
export function caja(x,y,w,h,{letra='',fn='',nombre='',t,g=7,r=14,f=K.blanco,dx=13,dy=15,color=K.tinta,mas='',sin=false}={}){
 const cx=x+w/2,cy=y+h/2,k=t||Math.min(w,h)*(letra?.62:.4);
 return (sin?'':sombra(x,y,w,h,{dx,dy,r}))+rect(x,y,w,h,f,{s:K.tinta,g,r})
  +(letra?dice(cx-k*.06,cy+k*.33,letra,{t:k,c:'ms',color}):'')+(fn?dice(cx,cy+k*.33,fn,{t:k,c:'mf',color}):'')+(nombre?numero(cx,cy+k*.35,nombre,{t:k,color}):'')+mas;
}
