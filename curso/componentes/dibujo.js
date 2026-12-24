// Biblioteca de dibujo. Todo devuelve texto SVG, así la misma función sirve al construir la página y al animarla.
// Regla del curso: el color de un cable es su tipo. Las letras P Q X S Y R Z T son los colores del LaTeX.

const dia={papel:'#ffffff',lamina:'#fbfbfd',tinta:'#1e2230',grafito:'#4b5563',suave:'#6b7280',linea:'#d1d5db',niebla:'#f3f4f6',caja:'#ffffff',borde:'#1e2230',sobre:'#ffffff',
 P:'#eba300',Q:'#e0201b',X:'#0052cc',S:'#00a33a',Y:'#e6178a',R:'#7c3aed',Z:'#0891b2',T:'#ea580c',N:'#5b6472',
 Pt:'#8a5a00',Qt:'#c4140f',Xt:'#0047b3',St:'#00762a',Yt:'#bd0b6e',Rt:'#6526d9',Zt:'#066a85',Tt:'#b03f04',Nt:'#374151',
 Ps:'#fff2cc',Qs:'#fde5e4',Xs:'#e2ecfc',Ss:'#dcf4e4',Ys:'#fde4f1',Rs:'#eee6fe',Zs:'#d9f2f8',Ts:'#fee9da',Ns:'#eef0f3'};
const noche={papel:'#12141c',lamina:'#171a25',tinta:'#eef0f6',grafito:'#b4bac8',suave:'#969db0',linea:'#3a4054',niebla:'#222737',caja:'#1f2433',borde:'#d9deea',sobre:'#12141c',
 P:'#ffc53d',Q:'#ff6b6b',X:'#60a5fa',S:'#4ade80',Y:'#f472b6',R:'#c4a1ff',Z:'#22d3ee',T:'#fb923c',N:'#a3abbd',
 Pt:'#ffcf5c',Qt:'#ff8f8f',Xt:'#82b8fc',St:'#6ee79a',Yt:'#f78fc6',Rt:'#d0b4ff',Zt:'#5fe0f2',Tt:'#fda55f',Nt:'#c3c9d6',
 Ps:'#40340f',Qs:'#47201f',Xs:'#192f4f',Ss:'#143a24',Ys:'#451f35',Rs:'#33264f',Zs:'#0f3a44',Ts:'#452a13',Ns:'#262c3c'};
export const C={...dia};
export const pintar=oscuro=>Object.assign(C,oscuro?noche:dia);
// Dibuja con otra paleta y la devuelve. La portada siempre es oscura, como en el LaTeX.
export function conPaleta(cambios,f){const antes={...C};Object.assign(C,noche,cambios);try{return f()}finally{Object.assign(C,antes)}}
export const TIPOS=['X','Y','R','S','P','Q','Z','T'];

// ---------- Números y tiempo ----------
// Velocidades de la animación. La primera es con la que empieza todo: las figuras, la portada y el juego del principio.
export const RITMOS=[1.5,1,.6];
export const n2=x=>Math.round(x*100)/100;
export const entre=(x,a=0,b=1)=>x<a?a:x>b?b:x;
export const mezcla=(a,b,t)=>a+(b-a)*t;
// Arranca y frena sin tirones: la velocidad mayor es vez y media la promedio.
export const suave=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
// Contesta de inmediato y se asienta despacio. Es la curva de lo que sigue a la mano de quien explora.
export const sale=t=>t<=0?0:t>=1?1:1-(1-t)**3;
// Lo que viaja por un cable toma velocidad pronto, va parejo y frena al llegar.
export const viaje=t=>{
 if(t<=0)return 0;if(t>=1)return 1;
 const a=.2,b=.34,v=1/(1-a/2-b/2);
 return t<a?v*t*t/(2*a):t<=1-b?v*(t-a/2):1-v*(1-t)**2/(2*b);
};
export const fase=(t,a,b)=>suave((t-a)/(b-a));
// Un destello: se enciende desde a, se queda, y se apaga despacio alrededor de b. Con k=.16, un segundo por unidad de t
// y la velocidad de inicio, enciende en 150 ms y tarda 220 en apagarse. Más rápido se siente como un parpadeo.
export const pulso=(t,a,b,k=.16)=>Math.min(fase(t,a,a+1.4*k),1-fase(t,b-.6*k,b+1.5*k));
// Señala por turnos: mientras u va de 0 a 1, cada una de n cosas se enciende un momento y se apaga.
export const turno=(u,i,n)=>{const a=(i+.02)/n*.86,b=a+.86/n+.14;return u<=a||u>=b?0:Math.min(suave((u-a)/(b-a)/.42),suave((b-u)/(b-a)/.42))};
export const cifra=(v,n=2)=>{const r=Math.round(v*10**n)/10**n;return String(Object.is(r,-0)?0:r).replace('-','−')};
export const pesos=v=>(v<0?'−$':'$')+cifra(Math.abs(v));
export const veces=(n,f)=>Array.from({length:n},(_,i)=>f(i));
export const junta=(n,f)=>veces(n,f).join('');
export const uno=(k,n)=>veces(n,i=>i===k?1:0);
export const cual=w=>w.reduce((k,x,i)=>x>w[k]?i:k,0);
export const xml=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');

// ---------- Texto ----------
export const texto=(x,y,s,color=C.tinta,t=16,ancla='middle',extra='')=>`<text x="${n2(x)}" y="${n2(y)}" fill="${color}" text-anchor="${ancla}" font-size="${t}"${extra?' '+extra:''}>${xml(s)}</text>`;
export const fuerte=(x,y,s,color=C.tinta,t=16,ancla='middle',extra='')=>texto(x,y,s,color,t,ancla,'font-weight="650"'+(extra?' '+extra:''));
// Encima de un cable: con borde del color del papel.
export const rotulo=(x,y,s,color=C.tinta,t=15,ancla='middle')=>texto(x,y,s,color,t,ancla,`font-weight="600" stroke="${C.lamina}" stroke-width="5" stroke-linejoin="round" paint-order="stroke"`);
// Sobre la línea misma: la corta para que se lea de corrido, también entre palabras.
export const enLinea=(x,y,s,color=C.tinta,t=15)=>{const w=ancho(s,t)+14;return rect(x-w/2,y-t,w,t*1.4,C.lamina)+texto(x,y,s,color,t,'middle','font-weight="600"')};
// Letra matemática. Las primas van aparte para no romper la cursiva.
export function letra(x,y,s,color=C.tinta,t=23,ancla='middle',extra=''){
 const m=/^([^′_]+)(?:_(\w+))?(′*)$/.exec(s),[,b,sub,pr]=m||[,s,'',''];
 return `<text class="mi" x="${n2(x)}" y="${n2(y)}" fill="${color}" text-anchor="${ancla}" font-size="${t}"${extra?' '+extra:''}>${xml(b)}${sub?`<tspan class="mr" font-size="${n2(t*.68)}" dy="${n2(t*.2)}">${sub}</tspan>`:''}${pr?`<tspan class="mr" dx="1">${pr}</tspan>`:''}</text>`;
}
export const letraBorde=(x,y,s,color,t=21,ancla='middle')=>letra(x,y,s,color,t,ancla,`stroke="${C.lamina}" stroke-width="5" stroke-linejoin="round" paint-order="stroke"`);
export const caligrafica=(x,y,s,color=C.tinta,t=40)=>`<text class="ms" x="${n2(x)}" y="${n2(y)}" fill="${color}" text-anchor="middle" font-size="${t}">${s}</text>`;
export const funcion=(x,y,s,color=C.tinta,t=20,ancla='middle')=>`<text class="mf" x="${n2(x)}" y="${n2(y)}" fill="${color}" text-anchor="${ancla}" font-size="${t}">${xml(s)}</text>`;
export const codigo=(x,y,s,color=C.tinta,t=15,ancla='middle',extra='')=>`<text class="mt" xml:space="preserve" x="${n2(x)}" y="${n2(y)}" fill="${color}" text-anchor="${ancla}" font-size="${t}"${extra?' '+extra:''}>${xml(s)}</text>`;

// ---------- Formas ----------
export const rect=(x,y,w,h,f=C.papel,s='none',g=1,r=0,extra='')=>w<=0||h<=0?'':`<rect x="${n2(x)}" y="${n2(y)}" width="${n2(w)}" height="${n2(h)}" rx="${r}" fill="${f}" stroke="${s}" stroke-width="${g}"${extra?' '+extra:''}/>`;
export const punto=(x,y,r=5,f=C.tinta,s='none',g=1.5)=>r<=0?'':`<circle cx="${n2(x)}" cy="${n2(y)}" r="${n2(r)}" fill="${f}" stroke="${s}" stroke-width="${g}"/>`;
export const trazo=(d,s=C.tinta,g=1.6,f='none',extra='')=>`<path d="${d}" stroke="${s}" stroke-width="${n2(g)}" stroke-linejoin="round" stroke-linecap="round" fill="${f}"${extra?' '+extra:''}/>`;
export const linea=(ps,s=C.tinta,g=1.6,f='none',extra='')=>ps.length<2?'':trazo('M'+ps.map(p=>n2(p[0])+' '+n2(p[1])).join('L')+(f==='none'?'':'Z'),s,g,f,extra);
const vuelta=(ps,s,g)=>trazo('M'+ps.map(p=>n2(p[0])+' '+n2(p[1])).join('L')+'Z',s,g);
// Aunque ya se vea del todo sigue en su grupo: así, al terminar de aparecer, sus piezas no se vuelven a hacer.
export const op=(o,b)=>o<=.004||!b?'':o>=.996?`<g>${b}</g>`:`<g opacity="${n2(o)}">${b}</g>`;
// Lo que todavía no toca se asoma apenas, para que se vea cuánto falta. u va de 0 a 1.
export const asoma=(u,piso=.15)=>piso+(1-piso)*u;
export const mover=(x,y,b,e=1,g=0)=>`<g transform="translate(${n2(x)} ${n2(y)})${e===1?'':` scale(${Math.round(e*1000)/1000})`}${g?` rotate(${n2(g)})`:''}">${b}</g>`;
export const lazo=(x,y,b,e)=>`<g transform="translate(${n2(x)} ${n2(y)}) scale(${Math.round(e*1000)/1000}) translate(${n2(-x)} ${n2(-y)})">${b}</g>`;

// ---------- Caminos con esquinas redondas ----------
const memo=new Map();
export function camino(ps,r=14){
 const k=r+'|'+ps.join(';');let v=memo.get(k);if(v)return v;
 const out=[ps[0]];
 for(let i=1;i<ps.length-1;i++){
  const a=ps[i-1],b=ps[i],c=ps[i+1],u=Math.hypot(b[0]-a[0],b[1]-a[1])||1,w=Math.hypot(c[0]-b[0],c[1]-b[1])||1,q=Math.min(r,u/2,w/2);
  const p=[b[0]+(a[0]-b[0])*q/u,b[1]+(a[1]-b[1])*q/u],z=[b[0]+(c[0]-b[0])*q/w,b[1]+(c[1]-b[1])*q/w];
  for(let j=0;j<=7;j++){const t=j/7,s=1-t;out.push([s*s*p[0]+2*s*t*b[0]+t*t*z[0],s*s*p[1]+2*s*t*b[1]+t*t*z[1]])}
 }
 out.push(ps.at(-1));
 const l=[0];for(let i=1;i<out.length;i++)l[i]=l[i-1]+Math.hypot(out[i][0]-out[i-1][0],out[i][1]-out[i-1][1]);
 v={ps:out,l,largo:l.at(-1)};
 if(memo.size>900)memo.clear();
 memo.set(k,v);return v;
}
export function sobre(c,u){
 const g=entre(u)*c.largo;let i=1;while(i<c.ps.length-1&&c.l[i]<g)i++;
 const d=c.l[i]-c.l[i-1],t=d?(g-c.l[i-1])/d:0,a=c.ps[i-1],b=c.ps[i];
 return [mezcla(a[0],b[0],t),mezcla(a[1],b[1],t),Math.atan2(b[1]-a[1],b[0]-a[0])];
}
export function tramo(c,u,v){
 if(v<=u)return [];
 const a=u*c.largo,b=v*c.largo,p=sobre(c,u),q=sobre(c,v);
 return [[p[0],p[1]],...c.ps.filter((_,i)=>c.l[i]>a&&c.l[i]<b),[q[0],q[1]]];
}
// Punta de flecha con la forma de TikZ (Stealth).
export function punta(x,y,a,color,k=12){
 const p=(d,h)=>[x+d*Math.cos(a)-h*Math.sin(a),y+d*Math.sin(a)+h*Math.cos(a)];
 return linea([[x,y],p(-k,k*.44),p(-k*.68,0),p(-k,-k*.44)],color,.6,color);
}
// Un cable de tipo T. u es la fracción encendida; el resto queda tenue.
export function cable(T,ps,{u=1,tenue=.26,g=3,r=14,flecha=true,guion='',halo=false,color}={}){
 const c=camino(ps,r),col=color||C[T],[x,y,a]=sobre(c,1),fin=flecha?Math.max(0,1-9/c.largo):1;
 const base=o=>op(o,linea(tramo(c,0,fin),col,g,'none',guion?`stroke-dasharray="${guion}"`:'')+(flecha?punta(x,y,a,col,4+g*2.8):''));
 return (halo?linea(tramo(c,.03,fin-.01),C.lamina,g+7):'')+(u>=1?base(1):base(tenue)+(u>0?linea(tramo(c,0,Math.min(u,fin)),col,g):''));
}
export const flecha=(x,y,X,Y,color=C.grafito,g=1.8,guion='')=>cable('N',[[x,y],[X,Y]],{color,g,guion});

// ---------- Solo lo que se mueve ----------
// Al cambiar un control el resultado aparece completo y las fichas lo recorren otra vez, sin borrarlo.
// Esa segunda vuelta va en una capa aparte: las fichas y el contorno de las cajas por las que pasan.
let soloMovil=false;
const movil=s=>s?'\u0001'+s+'\u0002':'';
const loMovil=s=>Array.from(s.matchAll(/\u0001([^\u0002]*)\u0002/g),m=>m[1]).join('');
export function fichasDe(dibuja){soloMovil=true;try{return dibuja()}finally{soloMovil=false}}
const contorno=(brillo,color,forma)=>movil(brillo>.01?op(brillo,forma(color?C[color]:C.suave)):'');

// ---------- Fichas: valores que viajan ----------
export const ancho=(s,t)=>[...String(s)].reduce((w,c)=>w+(/[ilj.,()'′:|!]/.test(c)?.3:/[mwMW]/.test(c)?.86:/[A-ZÑ−+=$→]/.test(c)?.68:.56),0)*t;
const clara=T=>T==='P'?'#1e2230':C.sobre;
export function ficha(x,y,s,T,{t=16,e=1,sombra=true}={}){
 const w=Math.max(t*1.75,ancho(s,t)+t*1.05),h=t*1.7;
 return mover(x,y,(sombra?rect(-w/2-t*.42,-h/2-t*.42,w+t*.84,h+t*.84,C[T],'none',0,h/2+t*.42,'opacity=".18"'):'')+rect(-w/2,-h/2,w,h,C[T],C.lamina,2,h/2)+fuerte(0,t*.35,s,clara(T),t),e);
}
// Etiqueta quieta con el valor de un cable.
export function valor(x,y,s,T,{t=15,o=1}={}){
 const w=ancho(s,t)+t*.95,h=t*1.55;
 return op(o,rect(x-w/2,y-h/2,w,h,C[T+'s'],C[T],1.3,h/2)+fuerte(x,y+t*.35,s,C[T+'t'],t));
}
// Una lista de cables con horario. Cada uno: {T,ps,a,b,v}. La ficha viaja entre t=a y t=b.
export function corriente(t,cables,{tenue=.26,g=3}={}){
 let abajo='',arriba='';
 for(const c of cables){
  if(!c)continue;
  const u=c.a===undefined?1:entre((t-c.a)/(c.b-c.a)),e=viaje(u),k=camino(c.ps,c.r??14);
  if(!soloMovil)abajo+=cable(c.T,c.ps,{u:e,tenue:c.tenue??tenue,g:c.g??g,r:c.r??14,flecha:c.flecha??true,halo:c.halo,guion:c.guion});
  if(u>0&&u<1&&c.v!==undefined){
   // La ficha asoma al salir y se mete al llegar. Nunca aparece ni desaparece de golpe.
   const [x,y]=sobre(k,e),cola=Math.min(.3,70/k.largo),viva=suave(Math.min(u/.18,(1-u)/.19));
   arriba+=op(.34*viva,linea(tramo(k,Math.max(0,e-cola),e),C[c.T],(c.g??g)+7))+op(viva,ficha(x,y,c.v,c.T,{e:.7+.3*viva,t:c.t??16}));
  }
 }
 return [abajo,soloMovil?movil(arriba):arriba];
}
export const copia=(x,y,T,r=5.6)=>punto(x,y,r,C[T]);
export const marca=(x,y,n,{o=1,e=1}={})=>op(o,mover(x,y,punto(0,0,11,C.tinta)+fuerte(0,5,n,C.papel,14),e));

// ---------- Cajas ----------
// letra: caligráfica (𝒜). nombre: función o palabra. gris: piezas de un segundo lente.
export function caja(x,y,w,h,{letra:l='',nombre='',sub='',gris=false,brillo=0,color='',t=0,r=9,guion='',f=''}={}){
 if(soloMovil)return contorno(brillo,color,c=>rect(x,y,w,h,'none',c,3,r)+rect(x-7,y-7,w+14,h+14,'none',c,1.4,r+7));
 const cx=x+w/2,cy=y+h/2,bc=C.borde;
 return (brillo>.01?op(brillo*.9,rect(x-7,y-7,w+14,h+14,color?C[color+'s']:C.niebla,color?C[color]:C.suave,1.2,r+7)):'')
  +rect(x,y,w,h,f||(gris?C.niebla:C.caja),bc,2,r,guion?`stroke-dasharray="${guion}"`:'')
  +(brillo>.01&&color?op(brillo,rect(x,y,w,h,'none',C[color],2.4,r)):'')
  +(l?caligrafica(cx,cy+(t||38)*.33-(sub?8:0),l,C.tinta,t||38):'')
  +(nombre?(/^(get|put)/.test(nombre)?funcion(cx,cy+(t||20)*.33-(sub?8:0),nombre,C.tinta,t||20):fuerte(cx,cy+(t||17)*.35-(sub?9:0),nombre,C.tinta,t||17)):'')
  +(sub?texto(cx,cy+19,sub,C.grafito,13):'');
}
export const marco=(x,y,w,h,{o=1,color=C.suave,r=12,g=1.7}={})=>op(o,rect(x,y,w,h,'none',color,g,r,'stroke-dasharray="6 5"'));
// Formas en punta de la tesis de Gavranović: cerrado a la derecha, a la izquierda o por los dos lados.
export function puntaDer(x,y,w,h,k,{brillo=0,color='',gris=false}={}){
 const ps=q=>[[x-q,y-q],[x+w-k+q*.4,y-q],[x+w+q*1.2,y+h/2],[x+w-k+q*.4,y+h+q],[x-q,y+h+q]];
 if(soloMovil)return contorno(brillo,color,c=>vuelta(ps(0),c,3)+vuelta(ps(7),c,1.4));
 return (brillo>.01?op(brillo*.9,linea(ps(7),color?C[color]:C.suave,1.2,color?C[color+'s']:C.niebla)):'')+linea(ps(0),C.borde,2,gris?C.niebla:C.caja);
}
export function puntaIzq(x,y,w,h,{brillo=0,color=''}={}){
 const ps=q=>[[x-q*1.6,y+h/2],[x+w+q,y-q*1.2],[x+w+q,y+h+q*1.2]];
 if(soloMovil)return contorno(brillo,color,c=>vuelta(ps(0),c,3)+vuelta(ps(7),c,1.4));
 return (brillo>.01?op(brillo*.9,linea(ps(7),color?C[color]:C.suave,1.2,color?C[color+'s']:C.niebla)):'')+linea(ps(0),C.borde,2,C.caja);
}
export function dosPuntas(x,y,w,h,k,{brillo=0,color=''}={}){
 const ps=q=>[[x-q*1.2,y+h/2],[x+k-q*.4,y-q],[x+w-k+q*.4,y-q],[x+w+q*1.2,y+h/2],[x+w-k+q*.4,y+h+q],[x+k-q*.4,y+h+q]];
 if(soloMovil)return contorno(brillo,color,c=>vuelta(ps(0),c,3)+vuelta(ps(7),c,1.4));
 return (brillo>.01?op(brillo*.9,linea(ps(7),color?C[color]:C.suave,1.2,color?C[color+'s']:C.niebla)):'')+linea(ps(0),C.borde,2,C.caja);
}
// Borrar un cable que llega por la derecha.
export const borrar=(x,y,o=1)=>op(o,linea([[x,y-15],[x,y+15]],C.tinta,2.6)+linea([[x-7,y-9.5],[x-7,y+9.5]],C.tinta,2.6)+linea([[x-14,y-4.5],[x-14,y+4.5]],C.tinta,2.6));

// ---------- Señales ----------
export const si=(x,y,r=12,o=1)=>op(o,punto(x,y,r,C.S,C.lamina,2)+trazo(`M${n2(x-r*.44)} ${n2(y+r*.02)}l${n2(r*.33)} ${n2(r*.36)} ${n2(r*.56)} ${n2(-r*.7)}`,C.sobre,r*.21));
export const no=(x,y,r=12,o=1)=>op(o,punto(x,y,r,C.Q,C.lamina,2)+trazo(`M${n2(x-r*.36)} ${n2(y-r*.36)}l${n2(r*.72)} ${n2(r*.72)}m0 ${n2(-r*.72)}l${n2(-r*.72)} ${n2(r*.72)}`,C.sobre,r*.21));
export const llave=(x,X,y,h=7,color=C.suave)=>trazo(`M${n2(x)} ${n2(y)}v${h}H${n2((x+X)/2)}v${h}v${-h}H${n2(X)}v${-h}`,color,1.5);

// ---------- Láminas ----------
// y: la altura en la que empieza la lámina. Sirve para no dejar un hueco arriba cuando el dibujo comienza más abajo.
export const lamina=(titulo,cuerpo,{w=520,h=340,y=0,desc=''}={})=>soloMovil?`<svg viewBox="0 ${y} ${w} ${h}">${loMovil(cuerpo)}</svg>`:`<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${xml([titulo,desc].filter(Boolean).join('. '))}" viewBox="0 ${y} ${w} ${h}">${titulo?fuerte(w/2,y+24,titulo,C.tinta,18):''}${cuerpo}</svg>`;
export function ejes({x0=0,x1=1,y0=0,y1=1,xs=[],ys=[],m=[56,48,470,280],nx='',ny='',fx=cifra,fy=cifra,rejilla=true}={}){
 const [l,u,r,b]=m,x=v=>l+(v-x0)*(r-l)/(x1-x0),y=v=>b-(v-y0)*(b-u)/(y1-y0);
 let a='';
 for(const t of ys)a+=(rejilla?linea([[l,y(t)],[r,y(t)]],C.linea,1):'')+texto(l-10,y(t)+5,fy(t),C.suave,14,'end');
 for(const t of xs)a+=linea([[x(t),b],[x(t),b+5]],C.suave,1)+texto(x(t),b+21,fx(t),C.suave,14);
 a+=linea([[l,b],[r,b]],C.suave,1.3)+linea([[l,u],[l,b]],C.suave,1.3);
 if(nx)a+=texto((l+r)/2,b+42,nx,C.grafito,15);
 if(ny)a+=texto(l-44,u-14,ny,C.grafito,15,'start');
 return {x,y,arte:a,l,u,r,b};
}

// ---------- Controles de una escena ----------
// tipo da el color del control: mover la estrategia siempre es dorado, el estado siempre azul.
export const barra=(clave,nombre,min,max,paso,tipo='N',ver=v=>cifra(v))=>({clase:'barra',clave,nombre,min,max,paso,tipo,ver,cuenta:Math.round((max-min)/paso)});
export const elige=(clave,nombre,opciones,tipo='N')=>({clase:'elige',clave,nombre,opciones,tipo});
export const valorEn=(p,i)=>Math.round((p.min+i*p.paso)*1e9)/1e9;
export const indiceDe=(p,v)=>entre(Math.round((v-p.min)/p.paso),0,p.cuenta);
