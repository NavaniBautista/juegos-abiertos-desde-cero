'use strict';
(()=>{
const m_curso_componentes_dibujo_js=(()=>{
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
const C={...dia};
const pintar=oscuro=>Object.assign(C,oscuro?noche:dia);
// Desde dónde se buscan los archivos del sitio. La página principal está en la raíz y el curso completo, en curso/.
const SITIO={raiz:globalThis.document?.documentElement.dataset.raiz||'./'};
// Dibuja con otra paleta y la devuelve. La portada siempre es oscura, como en el LaTeX.
function conPaleta(cambios,f){const antes={...C};Object.assign(C,noche,cambios);try{return f()}finally{Object.assign(C,antes)}}

// ---------- Números y tiempo ----------
// Velocidades de la animación. La primera es con la que empieza todo: las figuras, la portada y el juego del principio.
const RITMOS=[1.5,1,.6];
const n2=x=>Math.round(x*100)/100;
const entre=(x,a=0,b=1)=>x<a?a:x>b?b:x;
const mezcla=(a,b,t)=>a+(b-a)*t;
// Arranca y frena sin tirones: la velocidad mayor es vez y media la promedio.
const suave=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
// Contesta de inmediato y se asienta despacio. Es la curva de lo que sigue a la mano de quien explora.
const sale=t=>t<=0?0:t>=1?1:1-(1-t)**3;
// Lo que viaja por un cable toma velocidad pronto, va parejo y frena al llegar.
const viaje=t=>{
 if(t<=0)return 0;if(t>=1)return 1;
 const a=.2,b=.34,v=1/(1-a/2-b/2);
 return t<a?v*t*t/(2*a):t<=1-b?v*(t-a/2):1-v*(1-t)**2/(2*b);
};
const fase=(t,a,b)=>suave((t-a)/(b-a));
// Un destello: se enciende desde a, se queda, y se apaga despacio alrededor de b. Con k=.16, un segundo por unidad de t
// y la velocidad de inicio, enciende en 150 ms y tarda 220 en apagarse. Más rápido se siente como un parpadeo.
const pulso=(t,a,b,k=.16)=>Math.min(fase(t,a,a+1.4*k),1-fase(t,b-.6*k,b+1.5*k));
// Señala por turnos: mientras u va de 0 a 1, cada una de n cosas se enciende un momento y se apaga.
const turno=(u,i,n)=>{const a=(i+.02)/n*.86,b=a+.86/n+.14;return u<=a||u>=b?0:Math.min(suave((u-a)/(b-a)/.42),suave((b-u)/(b-a)/.42))};
const cifra=(v,n=2)=>{const r=Math.round(v*10**n)/10**n;return String(Object.is(r,-0)?0:r).replace('-','−')};
const pesos=v=>(v<0?'−$':'$')+cifra(Math.abs(v));
const veces=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const junta=(n,f)=>veces(n,f).join('');
const uno=(k,n)=>veces(n,i=>i===k?1:0);
const cual=w=>w.reduce((k,x,i)=>x>w[k]?i:k,0);
const xml=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');

// ---------- Texto ----------
const texto=(x,y,s,color=C.tinta,t=16,ancla='middle',extra='')=>`<text x="${n2(x)}" y="${n2(y)}" fill="${color}" text-anchor="${ancla}" font-size="${t}"${extra?' '+extra:''}>${xml(s)}</text>`;
const fuerte=(x,y,s,color=C.tinta,t=16,ancla='middle',extra='')=>texto(x,y,s,color,t,ancla,'font-weight="650"'+(extra?' '+extra:''));
// Encima de un cable: con borde del color del papel.
const rotulo=(x,y,s,color=C.tinta,t=15,ancla='middle')=>texto(x,y,s,color,t,ancla,`font-weight="600" stroke="${C.lamina}" stroke-width="5" stroke-linejoin="round" paint-order="stroke"`);
// Sobre la línea misma: la corta para que se lea de corrido, también entre palabras.
const enLinea=(x,y,s,color=C.tinta,t=15)=>{const w=ancho(s,t)+14;return rect(x-w/2,y-t,w,t*1.4,C.lamina)+texto(x,y,s,color,t,'middle','font-weight="600"')};
// Letra matemática. Las primas van aparte para no romper la cursiva.
function letra(x,y,s,color=C.tinta,t=23,ancla='middle',extra=''){
 const m=/^([^′_]+)(?:_(\w+))?(′*)$/.exec(s),[,b,sub,pr]=m||[,s,'',''];
 return `<text class="mi" x="${n2(x)}" y="${n2(y)}" fill="${color}" text-anchor="${ancla}" font-size="${t}"${extra?' '+extra:''}>${xml(b)}${sub?`<tspan class="mr" font-size="${n2(t*.68)}" dy="${n2(t*.2)}">${sub}</tspan>`:''}${pr?`<tspan class="mr" dx="1">${pr}</tspan>`:''}</text>`;
}
const letraBorde=(x,y,s,color,t=21,ancla='middle')=>letra(x,y,s,color,t,ancla,`stroke="${C.lamina}" stroke-width="5" stroke-linejoin="round" paint-order="stroke"`);
const caligrafica=(x,y,s,color=C.tinta,t=40)=>`<text class="ms" x="${n2(x)}" y="${n2(y)}" fill="${color}" text-anchor="middle" font-size="${t}">${s}</text>`;
const funcion=(x,y,s,color=C.tinta,t=20,ancla='middle')=>`<text class="mf" x="${n2(x)}" y="${n2(y)}" fill="${color}" text-anchor="${ancla}" font-size="${t}">${xml(s)}</text>`;
const codigo=(x,y,s,color=C.tinta,t=15,ancla='middle',extra='')=>`<text class="mt" xml:space="preserve" x="${n2(x)}" y="${n2(y)}" fill="${color}" text-anchor="${ancla}" font-size="${t}"${extra?' '+extra:''}>${xml(s)}</text>`;

// ---------- Formas ----------
const rect=(x,y,w,h,f=C.papel,s='none',g=1,r=0,extra='')=>w<=0||h<=0?'':`<rect x="${n2(x)}" y="${n2(y)}" width="${n2(w)}" height="${n2(h)}" rx="${r}" fill="${f}" stroke="${s}" stroke-width="${g}"${extra?' '+extra:''}/>`;
const punto=(x,y,r=5,f=C.tinta,s='none',g=1.5)=>r<=0?'':`<circle cx="${n2(x)}" cy="${n2(y)}" r="${n2(r)}" fill="${f}" stroke="${s}" stroke-width="${g}"/>`;
const trazo=(d,s=C.tinta,g=1.6,f='none',extra='')=>`<path d="${d}" stroke="${s}" stroke-width="${n2(g)}" stroke-linejoin="round" stroke-linecap="round" fill="${f}"${extra?' '+extra:''}/>`;
const linea=(ps,s=C.tinta,g=1.6,f='none',extra='')=>ps.length<2?'':trazo('M'+ps.map(p=>n2(p[0])+' '+n2(p[1])).join('L')+(f==='none'?'':'Z'),s,g,f,extra);
const vuelta=(ps,s,g)=>trazo('M'+ps.map(p=>n2(p[0])+' '+n2(p[1])).join('L')+'Z',s,g);
// Aunque ya se vea del todo sigue en su grupo: así, al terminar de aparecer, sus piezas no se vuelven a hacer.
const op=(o,b)=>o<=.004||!b?'':o>=.996?`<g>${b}</g>`:`<g opacity="${n2(o)}">${b}</g>`;
// Lo que todavía no toca se asoma apenas, para que se vea cuánto falta. u va de 0 a 1.
const asoma=(u,piso=.15)=>piso+(1-piso)*u;
const mover=(x,y,b,e=1,g=0)=>`<g transform="translate(${n2(x)} ${n2(y)})${e===1?'':` scale(${Math.round(e*1000)/1000})`}${g?` rotate(${n2(g)})`:''}">${b}</g>`;
const lazo=(x,y,b,e)=>`<g transform="translate(${n2(x)} ${n2(y)}) scale(${Math.round(e*1000)/1000}) translate(${n2(-x)} ${n2(-y)})">${b}</g>`;

// ---------- Caminos con esquinas redondas ----------
const memo=new Map();
function camino(ps,r=14){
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
function sobre(c,u){
 const g=entre(u)*c.largo;let i=1;while(i<c.ps.length-1&&c.l[i]<g)i++;
 const d=c.l[i]-c.l[i-1],t=d?(g-c.l[i-1])/d:0,a=c.ps[i-1],b=c.ps[i];
 return [mezcla(a[0],b[0],t),mezcla(a[1],b[1],t),Math.atan2(b[1]-a[1],b[0]-a[0])];
}
function tramo(c,u,v){
 if(v<=u)return [];
 const a=u*c.largo,b=v*c.largo,p=sobre(c,u),q=sobre(c,v);
 return [[p[0],p[1]],...c.ps.filter((_,i)=>c.l[i]>a&&c.l[i]<b),[q[0],q[1]]];
}
// Punta de flecha con la forma de TikZ (Stealth).
function punta(x,y,a,color,k=12){
 const p=(d,h)=>[x+d*Math.cos(a)-h*Math.sin(a),y+d*Math.sin(a)+h*Math.cos(a)];
 return linea([[x,y],p(-k,k*.44),p(-k*.68,0),p(-k,-k*.44)],color,.6,color);
}
// Un cable de tipo T. u es la fracción encendida; el resto queda tenue.
function cable(T,ps,{u=1,tenue=.26,g=3,r=14,flecha=true,guion='',halo=false,color}={}){
 const c=camino(ps,r),col=color||C[T],[x,y,a]=sobre(c,1),fin=Math.max(0,1-9*flecha/c.largo);
 const base=o=>op(o,linea(tramo(c,0,fin),col,g,'none',guion?`stroke-dasharray="${guion}"`:'')+op(+flecha,punta(x,y,a,col,4+g*2.8)));
 return (halo?linea(tramo(c,.03,fin-.01),C.lamina,g+7):'')+(u>=1?base(1):base(tenue)+(u>0?linea(tramo(c,0,Math.min(u,fin)),col,g):''));
}
const flecha=(x,y,X,Y,color=C.grafito,g=1.8,guion='')=>cable('N',[[x,y],[X,Y]],{color,g,guion});

// ---------- Solo lo que se mueve ----------
// Al cambiar un control el resultado aparece completo y las fichas lo recorren otra vez, sin borrarlo.
// Esa segunda vuelta va en una capa aparte: las fichas y el contorno de las cajas por las que pasan.
let soloMovil=false;
const movil=s=>s?'\u0001'+s+'\u0002':'';
const loMovil=s=>Array.from(s.matchAll(/\u0001([^\u0002]*)\u0002/g),m=>m[1]).join('');
function fichasDe(dibuja){soloMovil=true;try{return dibuja()}finally{soloMovil=false}}
const contorno=(brillo,color,forma)=>movil(brillo>.01?op(brillo,forma(color?C[color]:C.suave)):'');

// ---------- Fichas: valores que viajan ----------
const ancho=(s,t)=>[...String(s)].reduce((w,c)=>w+(/[ilj.,()'′:|!]/.test(c)?.3:/[mwMW]/.test(c)?.86:/[A-ZÑ−+=$→]/.test(c)?.68:.56),0)*t;
const clara=T=>T==='P'?'#1e2230':C.sobre;
function ficha(x,y,s,T,{t=16,e=1,sombra=true}={}){
 const w=Math.max(t*1.75,ancho(s,t)+t*1.05),h=t*1.7;
 return mover(x,y,(sombra?rect(-w/2-t*.42,-h/2-t*.42,w+t*.84,h+t*.84,C[T],'none',0,h/2+t*.42,'opacity=".18"'):'')+rect(-w/2,-h/2,w,h,C[T],C.lamina,2,h/2)+fuerte(0,t*.35,s,clara(T),t),e);
}
// Etiqueta quieta con el valor de un cable.
function valor(x,y,s,T,{t=15,o=1}={}){
 const w=ancho(s,t)+t*.95,h=t*1.55;
 return op(o,rect(x-w/2,y-h/2,w,h,C[T+'s'],C[T],1.3,h/2)+fuerte(x,y+t*.35,s,C[T+'t'],t));
}
// Una lista de cables con horario. Cada uno: {T,ps,a,b,v}. La ficha viaja entre t=a y t=b.
function corriente(t,cables,{tenue=.26,g=3}={}){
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
const copia=(x,y,T,r=5.6)=>punto(x,y,r,C[T]);
const marca=(x,y,n,{o=1,e=1}={})=>op(o,mover(x,y,punto(0,0,11,C.tinta)+fuerte(0,5,n,C.papel,14),e));

// ---------- Cajas ----------
// letra: caligráfica (𝒜). nombre: función o palabra. gris: piezas de un segundo lente.
function caja(x,y,w,h,{letra:l='',nombre='',sub='',gris=false,brillo=0,color='',t=0,r=9,guion='',f=''}={}){
 if(soloMovil)return contorno(brillo,color,c=>rect(x,y,w,h,'none',c,3,r)+rect(x-7,y-7,w+14,h+14,'none',c,1.4,r+7));
 const cx=x+w/2,cy=y+h/2,bc=C.borde;
 return (brillo>.01?op(brillo*.9,rect(x-7,y-7,w+14,h+14,color?C[color+'s']:C.niebla,color?C[color]:C.suave,1.2,r+7)):'')
  +rect(x,y,w,h,f||(gris?C.niebla:C.caja),bc,2,r,guion?`stroke-dasharray="${guion}"`:'')
  +(brillo>.01&&color?op(brillo,rect(x,y,w,h,'none',C[color],2.4,r)):'')
  +(l?caligrafica(cx,cy+(t||38)*.33-(sub?8:0),l,C.tinta,t||38):'')
  +(nombre?(/^(get|put)/.test(nombre)?funcion(cx,cy+(t||20)*.33-(sub?8:0),nombre,C.tinta,t||20):fuerte(cx,cy+(t||17)*.35-(sub?9:0),nombre,C.tinta,t||17)):'')
  +(sub?texto(cx,cy+19,sub,C.grafito,13):'');
}
const marco=(x,y,w,h,{o=1,color=C.suave,r=12,g=1.7}={})=>op(o,rect(x,y,w,h,'none',color,g,r,'stroke-dasharray="6 5"'));
// Formas en punta de la tesis de Gavranović: cerrado a la derecha, a la izquierda o por los dos lados.
function puntaDer(x,y,w,h,k,{brillo=0,color='',gris=false}={}){
 const ps=q=>[[x-q,y-q],[x+w-k+q*.4,y-q],[x+w+q*1.2,y+h/2],[x+w-k+q*.4,y+h+q],[x-q,y+h+q]];
 if(soloMovil)return contorno(brillo,color,c=>vuelta(ps(0),c,3)+vuelta(ps(7),c,1.4));
 return (brillo>.01?op(brillo*.9,linea(ps(7),color?C[color]:C.suave,1.2,color?C[color+'s']:C.niebla)):'')+linea(ps(0),C.borde,2,gris?C.niebla:C.caja);
}
function puntaIzq(x,y,w,h,{brillo=0,color=''}={}){
 const ps=q=>[[x-q*1.6,y+h/2],[x+w+q,y-q*1.2],[x+w+q,y+h+q*1.2]];
 if(soloMovil)return contorno(brillo,color,c=>vuelta(ps(0),c,3)+vuelta(ps(7),c,1.4));
 return (brillo>.01?op(brillo*.9,linea(ps(7),color?C[color]:C.suave,1.2,color?C[color+'s']:C.niebla)):'')+linea(ps(0),C.borde,2,C.caja);
}
function dosPuntas(x,y,w,h,k,{brillo=0,color=''}={}){
 const ps=q=>[[x-q*1.2,y+h/2],[x+k-q*.4,y-q],[x+w-k+q*.4,y-q],[x+w+q*1.2,y+h/2],[x+w-k+q*.4,y+h+q],[x+k-q*.4,y+h+q]];
 if(soloMovil)return contorno(brillo,color,c=>vuelta(ps(0),c,3)+vuelta(ps(7),c,1.4));
 return (brillo>.01?op(brillo*.9,linea(ps(7),color?C[color]:C.suave,1.2,color?C[color+'s']:C.niebla)):'')+linea(ps(0),C.borde,2,C.caja);
}
// Borrar un cable que llega por la derecha.
const borrar=(x,y,o=1)=>op(o,linea([[x,y-15],[x,y+15]],C.tinta,2.6)+linea([[x-7,y-9.5],[x-7,y+9.5]],C.tinta,2.6)+linea([[x-14,y-4.5],[x-14,y+4.5]],C.tinta,2.6));

// ---------- Señales ----------
const si=(x,y,r=12,o=1)=>op(o,punto(x,y,r,C.S,C.lamina,2)+trazo(`M${n2(x-r*.44)} ${n2(y+r*.02)}l${n2(r*.33)} ${n2(r*.36)} ${n2(r*.56)} ${n2(-r*.7)}`,C.sobre,r*.21));
const no=(x,y,r=12,o=1)=>op(o,punto(x,y,r,C.Q,C.lamina,2)+trazo(`M${n2(x-r*.36)} ${n2(y-r*.36)}l${n2(r*.72)} ${n2(r*.72)}m0 ${n2(-r*.72)}l${n2(-r*.72)} ${n2(r*.72)}`,C.sobre,r*.21));

// ---------- Láminas ----------
// y: la altura en la que empieza la lámina. Sirve para no dejar un hueco arriba cuando el dibujo comienza más abajo.
const lamina=(titulo,cuerpo,{w=520,h=340,y=0,desc=''}={})=>soloMovil?`<svg viewBox="0 ${y} ${w} ${h}">${loMovil(cuerpo)}</svg>`:`<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${xml([titulo,desc].filter(Boolean).join('. '))}" viewBox="0 ${y} ${w} ${h}">${titulo?fuerte(w/2,y+24,titulo,C.tinta,18):''}${cuerpo}</svg>`;
function ejes({x0,x1,y0,y1,xs,ys,m}){
 const [l,u,r,b]=m,x=v=>l+(v-x0)*(r-l)/(x1-x0),y=v=>b-(v-y0)*(b-u)/(y1-y0);
 let a='';
 for(const t of ys)a+=linea([[l,y(t)],[r,y(t)]],C.linea,1)+texto(l-10,y(t)+5,cifra(t),C.suave,14,'end');
 for(const t of xs)a+=linea([[x(t),b],[x(t),b+5]],C.suave,1)+texto(x(t),b+21,cifra(t),C.suave,14);
 a+=linea([[l,b],[r,b]],C.suave,1.3)+linea([[l,u],[l,b]],C.suave,1.3);
 return {x,y,arte:a,l,u,r,b};
}

// ---------- Controles de una escena ----------
// tipo da el color del control: mover la estrategia siempre es dorado, el estado siempre azul.
const barra=(clave,nombre,min,max,paso,tipo='N',ver=v=>cifra(v))=>({clase:'barra',clave,nombre,min,max,paso,tipo,ver,cuenta:Math.round((max-min)/paso)});
const elige=(clave,nombre,opciones,tipo='N')=>({clase:'elige',clave,nombre,opciones,tipo});
const valorEn=(p,i)=>Math.round((p.min+i*p.paso)*1e9)/1e9;
const indiceDe=(p,v)=>entre(Math.round((v-p.min)/p.paso),0,p.cuenta);

return {C,pintar,SITIO,conPaleta,RITMOS,n2,entre,mezcla,suave,sale,viaje,fase,pulso,turno,cifra,pesos,veces,junta,uno,cual,xml,texto,fuerte,rotulo,enLinea,letra,letraBorde,caligrafica,funcion,codigo,rect,punto,trazo,linea,op,asoma,mover,lazo,camino,sobre,tramo,punta,cable,flecha,fichasDe,ancho,ficha,valor,corriente,copia,marca,caja,marco,puntaDer,puntaIzq,dosPuntas,borrar,si,no,lamina,ejes,barra,elige,valorEn,indiceDe};
})();
const m_curso_componentes_guion_js=(()=>{
// Una escena es una función pura del estado: ningún cuadro depende del anterior.
// Los pasos dicen a qué estado se llega; el reproductor interpola. Así cada instante se puede imprimir y probar.
// Regla del movimiento: el tiempo nunca corre hacia atrás a la vista. Si un paso empieza en otro momento, el
// reproductor disuelve un dibujo en el otro. Por eso el valor con el que empieza una función de u es su punto de partida.
const {mezcla,entre,suave}=m_curso_componentes_dibujo_js;

const mezclar=(a,b,t)=>Array.isArray(a)?a.map((x,i)=>mezcla(x,b[i],t)):mezcla(a,b,t);
const igual=(a,b)=>Array.isArray(a)?a.every((x,i)=>Math.abs(x-b[i])<1e-6):Math.abs(a-b)<1e-6;

function escena(def){
 const {inicio,pasos,cartel=pasos.length-1,ajuste={},libre={},controles=[],sueltos=[]}=def;
 const estados=[];let ultimo=inicio;
 for(const [i,p] of pasos.entries()){
  const sig={...ultimo};
  for(const [k,v] of Object.entries(p.a)){
   if(!(k in inicio))throw Error('Estado desconocido '+k+' en el paso '+i);
   sig[k]=typeof v==='function'?v(1):v;
  }
  estados.push(sig);ultimo=sig;
 }
 for(const k of [...Object.keys(ajuste),...Object.keys(libre),...controles.map(c=>c.clave),...sueltos])if(!(k in inicio))throw Error('Falta el valor inicial de '+k);
 const antes=i=>i>0?estados[i-1]:inicio;
 // Estado en la fracción u del paso i. Cada variable puede ocupar solo una ventana del paso.
 function en(i,u){
  if(u>=1)return estados[i];
  const {a,ventana={},parejo}=pasos[i],de=antes(i),s={...de};
  for(const [k,v] of Object.entries(a)){
   const [p,q]=ventana[k]||[0,1],t=entre((u-p)/(q-p));
   s[k]=typeof v==='function'?v(t):mezclar(de[k],v,parejo||k==='t'?t:suave(t));
  }
  return s;
 }
 const tocadas=new Set([...controles.map(c=>c.clave),...sueltos]);
 const base={...estados[cartel],...ajuste};
 // Al explorar, lo que no depende de un control pasa a la vista completa.
 const abierto={};
 for(const k of Object.keys(inicio))if(!tocadas.has(k))abierto[k]=k in libre?libre[k]:base[k];
 // En reposo se ve el primer cuadro de la explicación. Así, al pulsar ▶, el movimiento sale de lo que ya está en pantalla.
 const reposo=en(0,0);
 return {controles,sueltos,asas:[],forma:'una',...def,estados,antes,en,base,abierto,reposo};
}

return {mezclar,igual,escena};
})();
const m_curso_componentes_escenas_sistemas_js=(()=>{
// Capítulo 1. Cajas, cables y tipos.
const {C,lamina,caja,corriente,cable,asoma,texto,fuerte,rotulo,marco,op,fase,pulso,turno,suave,entre,cual,mezcla,rect,punto,si,no,valor,barra,elige,cifra,flecha}=m_curso_componentes_dibujo_js;
const {escena}=m_curso_componentes_guion_js;

const sig=v=>typeof v==='number'?cifra(v):v;
// ---------- 1.1 Una caja que transforma ----------
const PROC=[['Sumar 1',n=>n+1,n=>`${sig(n)} + 1`],['Doblar',n=>2*n,n=>`2 × ${sig(n)}`],['Cambiar signo',n=>-n,n=>`−(${sig(n)})`]];
const procesos=escena({
 tam:[520,290],
 controles:[barra('n','Número que entra',-10,50,1,'Z'),elige('f','Proceso',PROC.map(p=>p[0]))],
 inicio:{t:0,n:41,f:[1,0,0],ciega:0},
 libre:{t:2.4,ciega:0},cartel:2,
 accion:{nombre:'Enviar otra vez',clave:'t',de:0,hasta:2.4,ms:2300,sola:true},
 pasos:[
  {ms:1300,a:{t:1}},
  {ms:700,a:{t:1.25}},
  {ms:1300,a:{t:2.4}},
  {ms:3000,a:{n:()=>7,t:u=>2.4*u}},
  {ms:3400,a:{n:()=>7,f:[0,1,0],t:u=>u<.2?0:2.4*(u-.2)/.8},ventana:{f:[0,.18]}},
  {ms:2200,a:{ciega:1}}
 ],
 dibuja({t,n,f,ciega}){
  const v=Math.round(n),k=cual(f),y=mezcla(136,108,ciega),s=PROC[k][1](v),dentro=pulso(t,1,1.46);
  const [ab,ar]=corriente(t,[{T:'Z',ps:[[36,y],[172,y]],a:0,b:1,v:sig(v),t:18},{T:'Z',ps:[[348,y],[484,y]],a:1.4,b:2.4,v:sig(s),t:18}]);
  let c=caja(172,y-54,176,108,{brillo:Math.max(dentro,ciega*.5),color:'Z'});
  c+=PROC.map((p,i)=>op(f[i],fuerte(260,y+mezcla(7,-6,dentro),p[0],C.tinta,21))).join('')+op(dentro,texto(260,y+24,PROC[k][2](v),C.Zt,18));
  c+=op(ciega,rect(172,y-54,176,108,C.tinta,C.borde,2,9)+fuerte(260,y+12,'?',C.papel,36));
  c+=ab+rotulo(98,y-14,'número',C.Zt,15)+rotulo(422,y-14,'número',C.Zt,15);
  c+=op(1-ciega,texto(98,y+46,sig(v),C.grafito,28))+op((1-ciega)*fase(t,2.28,2.4),texto(422,y+46,sig(s),C.grafito,28))+op(1-ciega*2,texto(260,280,'Lo que pasa adentro importa menos que los cables',C.grafito,16));
  // Por fuera solo queda la tabla de lo que entra y lo que sale.
  const ej=[-3,0,7,41];
  c+=op(ciega,ej.map((e,i)=>{const x=80+i*120;return rect(x-48,206,96,58,C.niebla,'none',0,8)+texto(x,230,'entra '+sig(e),C.grafito,15)+fuerte(x,253,'sale '+sig(PROC[k][1](e)),C.Zt,16)}).join(''));
  return [lamina('Un sistema abierto',c+ar,{w:520,h:290,desc:'Una caja con un cable de entrada y otro de salida'})];
 },
 lee({n,f}){const v=Math.round(n),k=cual(f),s=PROC[k][1](v);return `Entra <b>${sig(v)}</b> y sale <b>${sig(s)}</b>. ${v===s?'Esta vez el proceso dejó el número como estaba.':'El cable de salida no recuerda cómo se calculó.'}`},
 meta:({n,f})=>{const v=Math.round(n);return PROC[cual(f)][1](v)===v}
});

// ---------- 1.2 Conectar ----------
const CAJAS=[['Sumar 1',n=>n+1],['Doblar',n=>2*n],['Cambiar signo',n=>-n],['Sumar 0',n=>n]];
const pista=(y,i,j,n,t,{junta=1,o=1,recta=0}={})=>{
 // Sumar 0 no hace nada: su caja se vuelve un cable derecho, y al cable que llega se le va la flecha.
 const d=(1-junta)*46,xa=112-d,xb=322+d,F=CAJAS[i],G=CAJAS[j],a=F[1](n),b=G[1](a),llega=F=>F[0]==='Sumar 0'?1-recta:1;
 const [ab,ar]=corriente(t,[
  {T:'Z',ps:[[18-d*.2,y],[xa,y]],a:0,b:.9,v:sig(n),flecha:llega(F)},
  {T:'Z',ps:[[xa+126,y],[xb,y]],a:1.05,b:1.95,v:sig(a),tenue:junta>.9?.26:.12,flecha:llega(G)},
  {T:'Z',ps:[[xb+126,y],[542+d*.2,y]],a:2.1,b:3,v:sig(b)}]);
 const una=(x,F,br)=>F[0]==='Sumar 0'&&recta>.01?op(1-recta,caja(x,y-30,126,60,{nombre:F[0],brillo:br,color:'Z'}))+op(recta,cable('Z',[[x-2,y],[x+128,y]],{flecha:false})+marco(x+6,y-24,114,48)):caja(x,y-30,126,60,{nombre:F[0],t:F[0].length>9?15:17,brillo:br,color:'Z'});
 return op(o,una(xa,F,pulso(t,.9,1.1))+una(xb,G,pulso(t,1.95,2.15))+ab+valor(60-d*.35,y-22,sig(n),'Z',{t:17})+op(fase(t,2.82,3),valor(500,y-22,sig(b),'Z',{t:17}))+ar);
};
const componer=escena({
 tam:[560,246,22],
 controles:[barra('n','Número que entra',-5,40,1,'Z'),elige('f','Primera caja',CAJAS.map(c=>c[0])),elige('g','Segunda caja',CAJAS.map(c=>c[0]))],
 inicio:{t:0,n:40,f:[1,0,0,0],g:[1,0,0,0],junta:0,cierra:0,otra:0,recta:0},
 libre:{t:3,junta:1,cierra:0,otra:1,recta:1},cartel:3,
 accion:{nombre:'Enviar otra vez',clave:'t',de:0,hasta:3,ms:3000,sola:true},
 pasos:[
  {ms:1300,a:{junta:1}},
  {ms:3300,a:{t:3}},
  {ms:1900,a:{cierra:1}},
  {ms:4200,a:{cierra:0,otra:1,n:()=>3,g:[0,1,0,0],t:u=>u<.2?0:3*(u-.2)/.8},ventana:{cierra:[0,.1],otra:[.1,.2],g:[0,.1]}},
  {ms:3800,a:{f:[0,0,0,1],g:[1,0,0,0],n:()=>5,recta:1,t:u=>u<.3?0:3*(u-.3)/.7},ventana:{f:[0,.12],g:[0,.12],recta:[.12,.3]}}
 ],
 dibuja({t,n,f,g,junta,cierra,otra,recta}){
  const v=Math.round(n),i=cual(f),j=cual(g),y1=84,y2=192;
  let c=op(cierra,marco(96,y1-48,370,96,{color:C.tinta}))+pista(y1,i,j,v,t,{junta,recta});
  c+=op(cierra,fuerte(280,153,'=',C.tinta,28)+cable('Z',[[18,y2],[206,y2]])+cable('Z',[[354,y2],[542,y2]])+caja(206,y2-28,148,56,{nombre:'Sumar 2',brillo:.6,color:'Z'}));
  // La fila de abajo se asoma desde el principio, quieta. Deja su lugar mientras se ve la caja que las junta.
  c+=pista(y2,j,i,v,otra>0?t:0,{o:asoma(otra)*(1-entre(cierra*5)),recta});
  if(otra>.01){
   const a=CAJAS[j][1](CAJAS[i][1](v)),b=CAJAS[i][1](CAJAS[j][1](v)),fin=fase(t,2.86,3);
   c+=op(otra*fin,a===b?fuerte(500,132,'=',C.St,28):fuerte(500,132,'≠',C.Qt,28));
  }
  c+=op(otra*2-1,texto(280,253,'Arriba un orden, abajo el otro',C.grafito,16));
  return [lamina('',c,{w:560,h:246,y:22,desc:'Dos cajas conectadas en fila'})];
 },
 lee({n,f,g}){
  const v=Math.round(n),F=CAJAS[cual(f)],G=CAJAS[cual(g)],a=G[1](F[1](v)),b=F[1](G[1](v));
  return `${F[0]} y luego ${G[0]} da <b>${sig(a)}</b>. En el otro orden da <b>${sig(b)}</b>.`;
 },
 meta:({f,g})=>[cual(f),cual(g)].sort().join()==='1,2'
});

// ---------- 1.3 Los cables tienen tipo ----------
const F3=[
 {n:'Contar letras',de:'T',a:'Z',f:s=>s.length},
 {n:'Escribir',de:'Z',a:'T',f:v=>`«${v}»`},
 {n:'Sumar 1',de:'Z',a:'Z',f:v=>v+1},
 {n:'Gritar',de:'T',a:'T',f:s=>s.toUpperCase()+'!'}];
const nombreTipo={T:'texto',Z:'número'};
const enchufe=(x,y,T,macho,o=1)=>op(o,T==='Z'?punto(x,y,11,macho?C.Z:C.caja,C.Z,3):rect(x-10,y-10,20,20,macho?C.T:C.caja,C.T,3,3));
// El reloj empieza en −1: hasta 0 las cajas se acercan y de ahí en adelante corre el valor.
const tipos=escena({
 tam:[560,158,76],
 controles:[elige('f','Primera caja',F3.map(c=>c.n)),elige('g','Segunda caja',F3.map(c=>c.n))],
 inicio:{t:-1,f:[1,0,0,0],g:[0,0,1,0],mira:0,auto:0},
 libre:{t:3,mira:1,auto:0},cartel:1,
 accion:{nombre:'Conectar',clave:'t',de:-1,hasta:3,ms:3600,sola:'entera'},
 pasos:[
  {ms:2000,a:{mira:u=>u}},
  {ms:4200,a:{t:3}},
  {ms:2600,a:{t:u=>u<.4?-suave(u/.4):-1+suave((u-.45)/.4),g:[0,0,0,1]},ventana:{g:[.15,.4]}},
  {ms:1800,a:{auto:1}},
  {ms:4600,a:{auto:0,g:[0,1,0,0],t:u=>u<.15?-1:-1+4*(u-.15)/.85},ventana:{auto:[0,.12],g:[0,.12]}}
 ],
 dibuja({t,f,g,mira,auto}){
  const A=F3[cual(f)],B=F3[cual(g)],va=A.de==='T'?'hola':4,bien=A.a===B.de,y=128;
  // Si los tipos no coinciden, las cajas topan antes de tocarse.
  const j=suave(entre(t+1))*(bien?1:.82),d=(1-j)*22,xa=88-d,xb=330+d,m=A.f(va),z=bien?B.f(m):'',une=bien?fase(j,.8,1):0,tt=bien?t:0;
  const [ab,ar]=corriente(tt,[
   {T:A.de,ps:[[8,y],[xa-10,y]],a:0,b:.9,v:sig(va),flecha:false},
   {T:A.a,ps:[[xa+152,y],[mezcla(xa+186,xb-10,une),y]],a:1.05,b:1.95,v:sig(m),flecha:false},
   {T:B.a,ps:[[xb+142,y],[552,y]],a:2.1,b:3,v:sig(z)}],{tenue:.9});
  let c=caja(xa,y-34,142,68,{nombre:A.n,brillo:pulso(tt,.9,1.1),color:A.a})+caja(xb,y-34,142,68,{nombre:B.n,brillo:pulso(tt,1.95,2.15),color:B.a});
  const aro=(x,T,k)=>op(k,T==='Z'?punto(x,y,19,'none',C.Z,2.6):rect(x-18,y-18,36,36,'none',C.T,2.6,6));
  c+=ab+enchufe(xa,y,A.de,false)+enchufe(xa+152,y,A.a,true)+enchufe(xb,y,B.de,false)+op(une,enchufe(xb,y,B.de,true));
  c+=aro(xa,A.de,turno(mira,0,2))+aro(xa+152,A.a,turno(mira,1,2));
  c+=rotulo(xa/2-3,y-20,nombreTipo[A.de],C[A.de+'t'],15)+rotulo((xa+152+Math.max(xb,xa+216))/2+4,y-20,nombreTipo[A.a],C[A.a+'t'],15)+rotulo(xb-12,y+30,'pide '+nombreTipo[B.de],C[B.de+'t'],14,'end')+rotulo((xb+142+552)/2+2,y-20,nombreTipo[B.a],C[B.a+'t'],15);
  const dicho=bien?'Los tipos coinciden':`Sale ${nombreTipo[A.a]}, pero la otra caja pide ${nombreTipo[B.de]}`;
  c+=op(fase(t,-.3,0),(bien?si:no)(272-dicho.length*3.8,205,12)+fuerte(294,211,dicho,bien?C.St:C.Qt,17));
  c+=op(fase(tt,2.82,3),valor(520,y+38,sig(z),B.a,{t:16}))+ar;
  // El auto de las diapositivas: el tanque acepta más de lo que el motor soporta.
  const au=caja(30,y-28,92,56,{nombre:'agua'})+flecha(122,y,190,y)+caja(190,y-34,150,68,{nombre:'tanque',sub:'acepta: líquido'})+flecha(340,y,408,y)+caja(408,y-34,140,68,{nombre:'motor',sub:'pide: gasolina'})+si(156,y-22,12)+no(374,y-22,12)+fuerte(280,211,'El tanque dejó pasar algo que el motor no aguanta',C.tinta,17);
  return [lamina('',op(1-auto,c)+op(auto,au),{w:560,h:158,y:76,desc:'Dos cajas con conectores de texto y de número'})];
 },
 lee({f,g}){
  const A=F3[cual(f)],B=F3[cual(g)];
  return A.a===B.de?`Juntas forman una caja de ${nombreTipo[A.de]} a ${nombreTipo[B.a]}. Con ${A.de==='T'?'«hola»':'4'} sale <b>${sig(B.f(A.f(A.de==='T'?'hola':4)))}</b>.`:`${A.n} entrega ${nombreTipo[A.a]} y ${B.n} necesita ${nombreTipo[B.de]}. Haskell rechaza el programa antes de correrlo.`;
 },
 meta:({f,g})=>cual(f)===0&&cual(g)===1
});

return {procesos,componer,tipos};
})();
const m_curso_componentes_escenas_comun_js=(()=>{
// Piezas que comparten varias escenas: la tabla de pagos de dos por dos y la cafetería.
const {C,texto,fuerte,rect,linea,cable,op,cifra,letra,punto}=m_curso_componentes_dibujo_js;

const ACC=['calla','confiesa'];
const DILEMA=[[[-1,-1],[-3,0]],[[0,-3],[-2,-2]]];
const MULTA=[[[-1,-1],[-3,-2]],[[-2,-3],[-4,-4]]];
const demanda=(y,D=29)=>Math.max(0,D-2*y);
// Una taza, dos tazas. Se vende una, se venden dos.
const tazas=n=>n===1?'taza':'tazas';
const seVenden=(n,clase='')=>`se vende${n===1?'':'n'} <b${clase&&` class="${clase}"`}>${n}</b>`;
// ¿Le conviene a cada quien quedarse? Devuelve [bien1,bien2].
const quietos=(M,i,j)=>[M[i][j][0]>=M[1-i][j][0],M[i][j][1]>=M[i][1-j][1]];
const equilibrios=M=>[[0,0],[0,1],[1,0],[1,1]].filter(([i,j])=>quietos(M,i,j).every(Boolean));

// Un nombre que se enciende poco a poco al elegirlo.
const nombre=(x,y,s,color,w,ancla='start',t=16)=>op(.55*(1-w),texto(x,y,s,C.grafito,t,ancla))+op(w,texto(x,y,s,color,t,ancla,'font-weight="650"'));
// M: pagos. a1,a2: pesos de fila y columna. f1,f2: opacidad de las flechas de cada columna y fila.
function tabla(M,{x=112,y=70,w=146,h=92,filas=ACC,cols=ACC,a1=[0,0],a2=[0,0],f1=[0,0],f2=[0,0],raya=0,verde=0,otra=null,oOtra=0,n1='J_1',n2:nb='J_2',color='Y',t=21}={}){
 let s='';
 const cx=j=>x+w*j+w/2,cy=i=>y+h*i+h/2;
 for(let j=0;j<2;j++)s+=letra(cx(j)-38,y-15,nb,C.grafito,18)+nombre(cx(j)-22,y-15,cols[j],C[color+'t'],a2[j]);
 for(let i=0;i<2;i++)s+=letra(x-88,cy(i)+5,n1,C.grafito,18,'start')+nombre(x-66,cy(i)+5,filas[i],C[color+'t'],a1[i]);
 for(let i=0;i<2;i++)for(let j=0;j<2;j++){
  const v=a1[i]*a2[j],[p,q]=M[i][j],[b1,b2]=quietos(M,i,j),eq=b1&&b2;
  s+=rect(x+w*j+3,y+h*i+3,w-6,h-6,C.caja,C.linea,1.4,9);
  if(eq)s+=op(verde,rect(x+w*j+3,y+h*i+3,w-6,h-6,C.Ss,C.S,3,9));
  if(otra&&otra[0]===i&&otra[1]===j)s+=op(oOtra,rect(x+w*j+3,y+h*i+3,w-6,h-6,C.Ps,C.P,3,9));
  s+=op(v,rect(x+w*j+3,y+h*i+3,w-6,h-6,'none',C[color],3.2,9));
  const X=cx(j),Y=cy(i)+t*.36;
  s+=fuerte(X-24,Y,cifra(p),C.Rt,t)+texto(X,Y,',',C.grafito,t)+fuerte(X+24,Y,cifra(q),C.Rt,t);
  if(b1)s+=op(raya*Math.max(f1[j],verde),linea([[X-38,Y+7],[X-11,Y+7]],C.R,2.6));
  if(b2)s+=op(raya*Math.max(f2[i],verde),linea([[X+11,Y+7],[X+38,Y+7]],C.R,2.6));
 }
 // Flechas de desviación: hacia dónde quiere moverse cada quien.
 for(let j=0;j<2;j++){const d=M[1][j][0]-M[0][j][0];if(d&&f1[j]>.01){const X=cx(j)-w*.36,a=cy(0)+4,b=cy(1)-4;s+=op(f1[j],punto(X,d>0?a:b,4,C[color])+cable(color,d>0?[[X,a],[X,b]]:[[X,b],[X,a]],{g:3}))}}
 for(let i=0;i<2;i++){const d=M[i][1][1]-M[i][0][1];if(d&&f2[i]>.01){const Y=cy(i)-h*.32,a=cx(0)+w*.18,b=cx(1)-w*.18;s+=op(f2[i],punto(d>0?a:b,Y,4,C[color])+cable(color,d>0?[[a,Y],[b,Y]]:[[b,Y],[a,Y]],{g:3}))}}
 return s;
}
const celdas=(x,y,w,h,n=['calla','confiesa'])=>S=>[0,1,2,3].map(k=>({panel:0,x:x+w*(k%2)+3,y:y+h*(k>>1)+3,w:w-6,h:h-6,nombre:`Primera persona ${n[k>>1]}, segunda ${n[k%2]}`,puesta:S.a1[k>>1]>.5&&S.a2[k%2]>.5,parche:{a1:[1-(k>>1),k>>1],a2:[1-(k%2),k%2]}}));

return {ACC,DILEMA,MULTA,demanda,tazas,seVenden,quietos,equilibrios,nombre,tabla,celdas};
})();
const m_curso_componentes_escenas_juegos_js=(()=>{
// Capítulo 2. Del dilema en una tabla al dilema en piezas.
const {C,lamina,caja,corriente,cable,asoma,texto,fuerte,letra,letraBorde,marco,op,fase,pulso,turno,cual,mezcla,entre,rect,si,valor,barra,elige,cifra,pesos,puntaDer,flecha,veces,trazo}=m_curso_componentes_dibujo_js;
const {escena}=m_curso_componentes_guion_js;
const {tabla,celdas,DILEMA,MULTA,ACC,demanda,seVenden,quietos}=m_curso_componentes_escenas_comun_js;

// ---------- 2.1 La tabla ----------
const cual2=(M,i,j)=>{const [a,b]=quietos(M,i,j);return a&&b?'Nadie gana si cambia por su cuenta.':!a&&!b?'A las dos personas les conviene cambiar.':a?'A $J_2$ le conviene cambiar.':'A $J_1$ le conviene cambiar.'};
const Jt=n=>`J<sub>${n}</sub>`;
const comparacion=(x,titulo,otro,ops,k,o)=>{
 const m=Math.min(...ops);
 return op(o,texto(x+92,58,titulo,C.grafito,15)+texto(x+92,78,otro,C.tinta,15)+ops.map((v,i)=>{
  const Y=104+i*82;
  return rect(x,Y,184,66,k===i?C.Ys:C.caja,k===i?C.Y:C.linea,k===i?2.4:1.3,9)+texto(x+14,Y+22,ACC[i],C.tinta,15,'start')+(v?veces(v,q=>rect(x+14+q*30,Y+34,24,18,C.R,'none',0,4)).join(''):texto(x+14,Y+49,'sale libre',C.St,15,'start'))+(v===m?si(x+162,Y+22,11):'');
 }).join(''));
};
// Recorre las cuatro casillas, un cuarto del paso en cada una.
const casilla=u=>Math.min(3,Math.floor(u*4));
const dilema=escena({
 forma:'dos',tam:[[430,300],[430,300]],
 controles:[elige('a1','J<sub>1</sub>',ACC,'Y'),elige('a2','J<sub>2</sub>',ACC,'Y')],
 inicio:{a1:[1,0],a2:[1,0],f1:[0,0],f2:[0,0],verde:0,raya:0,otra:0,mira:[1,1]},
 libre:{f1:[1,1],f2:[1,1],verde:0,raya:1,otra:0,mira:[1,1]},cartel:3,ajuste:{a1:[1,0],a2:[1,0],mira:[1,1]},
 zonas:celdas(112,70,146,92),
 pasos:[
  {ms:4200,a:{mira:[.25,.25],a1:u=>casilla(u)>1?[0,1]:[1,0],a2:u=>casilla(u)%2?[0,1]:[1,0]},ventana:{mira:[0,.2]}},
  {ms:2000,a:{a1:()=>[1,0],a2:()=>[1,0],mira:[1,.12],f1:[1,0],raya:1},ventana:{f1:[.45,1]}},
  {ms:2000,a:{a2:[0,1],f1:[1,1]},ventana:{a2:[0,.35],f1:[.5,1]}},
  {ms:2600,a:{a1:u=>u<.5?[1,0]:[0,1],a2:()=>[1,0],mira:[.12,1],f2:[1,1]}},
  {ms:1800,a:{a1:[0,1],a2:[0,1],mira:[1,1],verde:1}},
  {ms:1800,a:{otra:1,f1:[.25,.25],f2:[.25,.25]}}
 ],
 dibuja({a1,a2,f1,f2,verde,raya,otra,mira}){
  const i=cual(a1),j=cual(a2),M=DILEMA;
  const A=tabla(M,{a1,a2,f1,f2,raya,verde,otra:[0,0],oOtra:otra})+op(otra,texto(258,276,'−1 para cada quien era mejor que −2',C.Pt,16));
  const B=comparacion(14,'J₁ compara',`si J₂ ${ACC[j]}`,[-M[0][j][0],-M[1][j][0]],i,mira[0])+comparacion(230,'J₂ compara',`si J₁ ${ACC[i]}`,[-M[i][0][1],-M[i][1][1]],j,mira[1]);
  return [lamina('',A,{w:430,h:300,desc:'Tabla de pagos del dilema del prisionero'}),lamina('Años de cárcel con cada opción',B,{w:430,h:300})];
 },
 lee({a1,a2}){const i=cual(a1),j=cual(a2),[p,q]=DILEMA[i][j];return `${Jt(1)} recibe <b>${cifra(p)}</b> y ${Jt(2)} recibe <b>${cifra(q)}</b>. ${cual2(DILEMA,i,j).replace(/\$J_(\d)\$/g,(_,n)=>Jt(n))}`},
 meta:({a1,a2})=>cual(a1)===1&&cual(a2)===1
});

// ---------- 2.2 La tabla crece, las piezas se repiten ----------
const mil=n=>String(n).replace(/\B(?=(\d{3})+$)/g,',');
// n crece de forma continua: los renglones nuevos de la tabla y la caja nueva asoman poco a poco.
const crece=escena({
 forma:'dos',tam:[[420,310],[420,310]],
 controles:[barra('n','Personas que juegan',2,12,1,'Y')],
 inicio:{n:2,lee:0,izq:1,der:.25},libre:{lee:1,izq:1,der:1},cartel:3,ajuste:{der:1,n:6},
 pasos:[
  {ms:1900,a:{lee:u=>u}},
  {ms:1500,a:{n:3}},
  {ms:2600,a:{n:6}},
  {ms:3000,a:{n:10}},
  {ms:1800,a:{der:1,izq:.3}}
 ],
 dibuja({n,lee,izq,der}){
  const k=Math.max(2,Math.round(n)),a=Math.max(2,Math.floor(n+1e-6)),f=Math.max(0,n-a),x=70,y=44,w=280,h=190;
  const cols=m=>2**Math.ceil(m/2),filas=m=>2**Math.floor(m/2),grueso=m=>m<6?2:m<9?1:.55,g=mezcla(grueso(a),grueso(a+1),f);
  let L=rect(x,y,w,h,C.Rs,C.R,2,k<6?6:2),viejas='',nuevas='';
  const c=cols(a),r=filas(a),C2=cols(a+1),R2=filas(a+1);
  for(let i=1;i<c;i++)viejas+=`M${(x+w*i/c).toFixed(2)} ${y}V${y+h}`;for(let i=1;i<r;i++)viejas+=`M${x} ${(y+h*i/r).toFixed(2)}H${x+w}`;
  if(f>0){if(C2>c)for(let i=1;i<C2;i+=2)nuevas+=`M${(x+w*i/C2).toFixed(2)} ${y}V${y+h}`;if(R2>r)for(let i=1;i<R2;i+=2)nuevas+=`M${x} ${(y+h*i/R2).toFixed(2)}H${x+w}`}
  L+=trazo(viejas,C.R,g)+(nuevas?op(f,trazo(nuevas,C.R,g)):'');
  L+=op(1-(n-2)*2.5,DILEMA.flat().map(([p,q],i)=>op(turno(lee,i,4)*.9,rect(x+w*(i%2)/2+5,y+h*(i>>1)/2+5,w/2-10,h/2-10,C.caja,C.R,2.6,6))+fuerte(x+w*(i%2)/2+w/4,y+h*(i>>1)/2+h/4+7,`${cifra(p)}, ${cifra(q)}`,C.Rt,19)).join(''));
  L+=fuerte(210,264,`${mil(2**k)} casillas`,C.tinta,20)+texto(210,290,`${mil(k*2**k)} números por escribir`,C.grafito,16);
  // Cada jugador es la misma caja. Lo único propio del juego es la caja de pagos.
  const alto=Math.min(34,(214-(n-1)*4)/n),paso=alto+4,y0=140-(n*paso-4)/2;
  let R=puntaDer(262,34,74,212,26);
  for(let i=0;i<Math.ceil(n-1e-6);i++){
   const Y=y0+i*paso,m=Y+alto/2,e=Math.min(1,alto/24);
   R+=op(i<a?1:f,cable('Y',[[148,m-alto*.18],[262,m-alto*.18]],{g:1+1.6*e})+cable('R',[[262,m+alto*.2],[148,m+alto*.2]],{g:1+1.6*e})+rect(76,Y,72,alto,C.caja,C.borde,1.6,Math.min(7,alto*.3))+op((alto-14)/3,letra(112,m+6,'J_'+(i+1),C.tinta,Math.min(20,alto*.72))));
  }
  R+=letra(294,147,'U',C.tinta,30)+fuerte(210,282,`${k} cajas iguales y una de pagos`,C.tinta,18);
  return [lamina('Todo en una tabla',op(.25+.75*izq,L),{w:420,h:310}),lamina('Todo en piezas',op(.2+.8*der,R),{w:420,h:310})];
 },
 lee({n}){const k=Math.round(n);return `Con ${k} personas y dos opciones cada una hay <b>${mil(2**k)}</b> finales posibles. En piezas son <b>${k+1}</b> cajas, y ${k} de ellas son la misma.`},
 meta:({n})=>Math.round(n)===10
});

// ---------- 2.3 Una caja que habla en las dos direcciones ----------
const bidireccional=escena({
 tam:[560,290,12],
 controles:[barra('x','Costo por taza <span class="tX">X</span>',0,8,1,'X',pesos),barra('D','Clientes de la zona <span class="tR">R</span>',12,40,1,'R')],
 inicio:{t:0,x:2,D:29,flujo:0,falta:0},libre:{t:4.7,flujo:1,falta:0},cartel:4,
 accion:{nombre:'Un día completo',clave:'t',de:0,hasta:4.7,ms:4700,sola:true},
 pasos:[
  {ms:1400,a:{t:1}},
  {ms:1800,a:{t:2.3}},
  {ms:1500,a:{t:3.3}},
  {ms:1900,a:{t:4.7}},
  {ms:1400,a:{flujo:1}},
  {ms:1400,a:{falta:1}}
 ],
 dibuja({t,x,D,flujo,falta}){
  const c=Math.round(x),y=c+4,r=demanda(y,Math.round(D)),a=124,b=196,X0=70,X1=490,L=208,R=352;
  const [ab,ar]=corriente(t,[
   {T:'X',ps:[[X0,a],[L,a]],a:0,b:1,v:pesos(c)},{T:'Y',ps:[[R,a],[X1,a]],a:1.25,b:2.2,v:pesos(y)},
   {T:'R',ps:[[X1,b],[R,b]],a:2.4,b:3.3,v:r},{T:'S',ps:[[L,b],[X0,b]],a:3.6,b:4.6,v:r}]);
  let s=caja(L,88,R-L,144,{brillo:Math.max(pulso(t,1,1.4),pulso(t,3.3,3.75)),color:t<2.3?'Y':'S'})+letra(280,176,'G',C.tinta,50);
  s+=ab+letra(X0-22,a+8,'X',C.X,27)+letra(X0-22,b+8,'S',C.S,27)+letra(X1+22,a+8,'Y',C.Y,27)+letra(X1+22,b+8,'R',C.R,27);
  const v=(T,q,w,x,y,k)=>op(k,valor(x,y,w,T));
  s+=v('X',0,'costo '+pesos(c),138,a-22,1)+v('Y',0,'precio '+pesos(y),422,a-22,fase(t,2.12,2.28))+v('R',0,r+(r===1?' taza':' tazas'),422,b+24,fase(t,2.35,2.5))+v('S',0,'pedido '+r,138,b+24,fase(t,4.52,4.68));
  // La flecha de arriba se va antes de que lleguen los dos cables que faltan.
  s+=op(asoma(flujo,.18)*(1-entre(falta*2.4)),flecha(150,50,410,50,C.suave)+texto(280,40,'hacia adelante',C.grafito,15))+op(asoma(flujo,.18),flecha(410,262,150,262,C.suave)+texto(280,284,'hacia atrás',C.grafito,15)+texto(70,284,'pasado',C.grafito,15)+texto(490,284,'futuro',C.grafito,15));
  s+=op(entre(falta*2-1),cable('P',[[252,22],[252,88]],{guion:'7 6'})+cable('Q',[[308,88],[308,22]],{guion:'7 6'})+fuerte(280,64,'?',C.tinta,26)+letra(228,36,'P',C.P,24)+letra(332,36,'Q',C.Q,24));
  return [lamina('',s+ar,{w:560,h:290,y:12,desc:'Una cafetería como caja con dos cables hacia adelante y dos hacia atrás'})];
 },
 lee({x,D}){const c=Math.round(x),y=c+4,r=demanda(y,Math.round(D));return `A ${pesos(y)} la taza ${seVenden(r)}. ${r?`El proveedor recibe un pedido de <b>${r}</b>.`:'El proveedor se entera porque no le piden nada.'}`},
 meta:({x,D})=>demanda(Math.round(x)+4,Math.round(D))===0
});

// ---------- 2.4 El dilema en tres piezas ----------
const LEYES=[DILEMA,MULTA];
const piezas=escena({
 tam:[600,338,16],
 controles:[elige('a1','J<sub>1</sub>',ACC,'Y'),elige('a2','J<sub>2</sub>',ACC,'Y'),elige('U','Pieza U',['La ley de siempre','Con multa por confesar'],'R')],
 inicio:{t:0,j:0,par:0,a1:[0,1],a2:[1,0],U:[1,0]},libre:{t:3.2,j:1,par:1},cartel:4,
 accion:{nombre:'Jugar otra vez',clave:'t',de:0,hasta:3.2,ms:3300,sola:true},
 pasos:[
  {ms:1500,a:{j:.25}},
  {ms:1400,a:{par:1,j:.5}},
  {ms:1200,a:{j:1}},
  {ms:1900,a:{t:1.4}},
  {ms:2000,a:{t:3.2}},
  {ms:4400,a:{U:[0,1],t:u=>u<.25?0:3.2*(u-.25)/.75},ventana:{U:[0,.25]}}
 ],
 dibuja({t,j,par,a1,a2,U}){
  const i=cual(a1),k=cual(a2),M=LEYES[cual(U)],[p,q]=M[i][k],d=(1-j)*70,bx=108-d*.2,ux=402+d*.6,w=112,h=88,y1=62,y2=192;
  const [ab,ar]=corriente(t,[
   {T:'Y',ps:[[bx+w,y1+28],[ux,y1+28]],a:0,b:1.2,v:ACC[i],t:15},{T:'Y',ps:[[bx+w,y2+28],[ux,y2+28]],a:0,b:1.2,v:ACC[k],t:15},
   {T:'R',ps:[[ux,y1+62],[bx+w,y1+62]],a:1.5,b:2.7,v:cifra(p)},{T:'R',ps:[[ux,y2+62],[bx+w,y2+62]],a:1.5,b:2.7,v:cifra(q)}]);
  const cae=fase(t,1.18,1.36);
  let s=op(par,marco(bx-24,y1-26,w+48,h*2+94))+op(par,`<g>${letra(bx+w/2-22,y2+h+52,'J_1',C.grafito,19)}${texto(bx+w/2,y2+h+51,'⊗',C.grafito,18)}${letra(bx+w/2+22,y2+h+52,'J_2',C.grafito,19)}</g>`);
  s+=caja(bx,y1,w,h,{brillo:pulso(t,2.66,2.94),color:'R'})+letra(bx+w/2,y1+54,'J_1',C.tinta,32)+caja(bx,y2,w,h,{brillo:pulso(t,2.66,2.94),color:'R'})+letra(bx+w/2,y2+54,'J_2',C.tinta,32);
  s+=puntaDer(ux,y1-12,132,h*2+66,34,{brillo:Math.max(pulso(t,1.18,1.7),U[1]*.35),color:'R'})+letra(ux+52,y1+34,'U',C.tinta,34);
  // La pieza U lleva adentro su tablita. La casilla se enciende cuando ya llegaron las dos jugadas.
  for(let a=0;a<2;a++)for(let b=0;b<2;b++){const X=ux+8+b*52,Y=y1+60+a*40,on=a===i&&b===k;s+=rect(X,Y,50,37,C.niebla,C.linea,1,5)+(on?op(cae,rect(X,Y,50,37,C.Rs,C.R,2,5)):'')+LEYES.map((L,z)=>op(U[z],texto(X+25,Y+24,L[a][b].map(v=>cifra(v)).join(','),C.Rt,16,'middle',on&&cae>.5?'font-weight="700"':''))).join('')}
  const m=(bx+w+ux)/2;
  s+=ab+letraBorde(m,y1+18,'Y_1',C.Y,20)+letraBorde(m,y1+84,'R_1',C.R,20)+letraBorde(m,y2+18,'Y_2',C.Y,20)+letraBorde(m,y2+84,'R_2',C.R,20);
  s+=op(fase(t,2.6,2.75),valor(bx+w/2,y1-10,cifra(p),'R')+valor(bx+w/2,y2-10,cifra(q),'R'));
  return [lamina('',s+ar,{w:600,h:338,y:16,desc:'Dos jugadores en paralelo conectados a la caja de pagos'})];
 },
 lee({a1,a2,U}){const M=LEYES[cual(U)],i=cual(a1),k=cual(a2),[p,q]=M[i][k];return `La pieza U regresa <b>${cifra(p)}</b> a ${Jt(1)} y <b>${cifra(q)}</b> a ${Jt(2)}. ${cual2(M,i,k).replace(/\$J_(\d)\$/g,(_,n)=>Jt(n))}`},
 meta:({a1,a2,U})=>cual(U)===1&&quietos(MULTA,cual(a1),cual(a2)).every(Boolean)
});

return {dilema,crece,bidireccional,piezas};
})();
const m_curso_componentes_colores_js=(()=>{
// Colores del código. Las variables p q x s y r z t llevan el color del cable de su tipo, igual que en el LaTeX.
const CLAVES=new Set('case class data deriving do else if import in infixl infixr infix instance let module newtype of then type where qualified hiding as'.split(' '));
const limpia=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const FICHAS=/(\{-[\s\S]*?(?:-\}|$)|--[^\n]*)|("(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])')|([A-Z][\w']*)|([a-zñáéíóú_][\wñáéíóú']*)|(\d+(?:\.\d+)?)|([^\s\w"']+|\s+|.)/gu;
// Dentro de [opengame| |] cada campo lleva el color de su cable: inputs X, feedback S, outputs Y, returns R.
const CABLES={inputs:'x',feedback:'s',outputs:'y',returns:'r',operation:'o'};
const bloque=src=>src.replace(/(\/\/[^\n]*)|(:-+:)|\b(inputs|feedback|operation|outputs|returns)(?=\s*:(?![:-]))|((?:(?!\/\/|:-+:|\b(?:inputs|feedback|operation|outputs|returns)\s*:(?![:-]))[\s\S])+)/g,(t,nota,borde,campo,resto)=>nota?`<i>${limpia(nota)}</i>`:borde?`<i>${borde}</i>`:campo?`<b class="c${CABLES[campo]}">${campo}</b>`:trozo(resto));
const colorear=src=>src.split(/(\[opengame\|[\s\S]*?(?:\|\]|$))/).map(t=>t.startsWith('[opengame|')?`<em>[opengame|</em>${bloque(t.slice(10).replace(/\|\]$/,''))}${t.endsWith('|]')?'<em>|]</em>':''}`:trozo(t)).join('');
function trozo(src){
 let s='';
 for(const [todo,nota,cadena,tipo,nombre] of src.matchAll(FICHAS)){
  const t=limpia(todo);
  if(nota)s+=`<i>${t}</i>`;
  else if(cadena)s+=`<s>${t}</s>`;
  else if(tipo)s+=`<b>${t}</b>`;
  else if(nombre)s+=CLAVES.has(todo)?`<em>${t}</em>`:/^[pqxsyrzt]('*|\d)$/.test(todo)?`<u class="k${todo[0]}">${t}</u>`:t;
  else s+=t;
 }
 return s;
}
// Ventana quieta. activa: renglones encendidos (desde 1).
function ventana(src,{titulo='Haskell',activa=[],tenue=false}={}){
 const filas=colorear(src).split('\n').map((l,i)=>`<span class="fila${activa.includes(i+1)?' activa':''}">${l||' '}</span>`).join('');
 return `<div class="ventana${tenue&&activa.length?' tenue':''}"><div class="cinta"><i></i><i></i><i></i><span>${titulo}</span></div><pre><code>${filas}</code></pre></div>`;
}

return {colorear,ventana};
})();
const m_curso_componentes_escenas_lentes_js=(()=>{
// Capítulo 3. El lente parametrizado: seis cables, dos pasos y un tipo de datos.
const {C,lamina,caja,corriente,cable,asoma,texto,fuerte,rotulo,letra,caligrafica,codigo,marco,op,fase,pulso,turno,cual,uno,mezcla,veces,rect,copia,valor,barra,elige,pesos,linea,ancho,entre,ficha}=m_curso_componentes_dibujo_js;
const {escena}=m_curso_componentes_guion_js;
const {demanda,tazas}=m_curso_componentes_escenas_comun_js;
const {ventana}=m_curso_componentes_colores_js;

const LETRAS=['X','Y','R','S','P','Q'];
const PAPEL={X:'lo que observa',Y:'lo que deja hecho',R:'pago que recibe',S:'pago que devuelve',P:'su estrategia',Q:'su recompensa'};
const LARGO={
 X:'el estado del juego <b>antes</b> de su movimiento. Entra por la izquierda, desde el pasado.',
 Y:'el estado del juego <b>después</b> de su movimiento. Sale por la derecha, hacia el futuro.',
 R:'el pago que le llega después de mover. Entra por la derecha, desde el futuro.',
 S:'el pago que manda a quienes jugaron antes. Sale por la izquierda, hacia el pasado.',
 P:'la estrategia que adopta. Entra por arriba, desde el jugador.',
 Q:'la recompensa de esa estrategia. Sale por arriba, hacia el jugador.'};
// ---------- 3.1 Seis cables ----------
const RUTA={X:[[66,206],[206,206]],Y:[[354,206],[494,206]],R:[[494,282],[354,282]],S:[[206,282],[66,282]],P:[[246,92],[246,168]],Q:[[314,168],[314,92]]};
const SITIO={X:[136,182],Y:[424,182],R:[424,312],S:[130,312],P:[232,128,'end'],Q:[328,128,'start']};
const ZONA={X:[66,186,140,40],Y:[354,186,140,40],R:[354,262,140,40],S:[66,262,140,40],P:[222,92,48,74],Q:[290,92,48,74]};
const cables=escena({
 tam:[560,324,14],
 controles:[elige('w','Cable',LETRAS.map(T=>`<span class="t${T}">${T}</span>`))],
 inicio:{w:[0,0,0,0,0,0],visto:[0,0,0,0,0,0],jug:0,t:0},libre:{visto:[1,1,1,1,1,1],jug:1,t:0},cartel:6,ajuste:{w:[0,0,0,0,1,0],t:0},
 zonas:S=>LETRAS.map((T,i)=>{const [x,y,w,h]=ZONA[T];return {panel:0,x,y,w,h,nombre:`Cable ${T}, ${PAPEL[T]}`,puesta:S.w[i]>.5,parche:{w:uno(i,6)}}}),
 pasos:[
  ...LETRAS.map((_,i)=>({ms:1300,a:{w:uno(i,6),visto:LETRAS.map((_,j)=>j<=i?1:0),...(i===4?{jug:1}:{})}})),
  {ms:3600,a:{w:[0,0,0,0,0,0],t:u=>u}}
 ],
 dibuja({w,visto,jug,t}){
  let s=op(jug,caja(206,34,148,58,{gris:true})+texto(262,69,'jugador',C.tinta,17)+letra(322,70,'ε',C.tinta,24));
  s+=caja(206,168,148,152,{letra:'A',t:62});
  LETRAS.forEach((T,i)=>{
   const on=w[i],o=Math.max(visto[i],on),[x,y,an='middle']=SITIO[T];
   if(on>.01){const c=RUTA[T];s+=op(on*.35,linea(c,C[T],15))}
   s+=op(.14+.86*o,cable(T,RUTA[T],{g:3+on*1.6}));
   s+=op(o,rotulo(x,y,PAPEL[T],C[T+'t'],15+on,an));
  });
  const L={X:[44,214],Y:[516,214],R:[516,290],S:[44,290]};
  for(const [T,[x,y]] of Object.entries(L))s+=op(.2+.8*visto[LETRAS.indexOf(T)],letra(x,y,T,C[T],29));
  s+=op(.2+.8*visto[4],letra(228,162,'P',C.P,25))+op(.2+.8*visto[5],letra(334,162,'Q',C.Q,25));
  // El circuito completo: observa, elige, actúa y cobra.
  const [,ar]=corriente(t*5,[{T:'X',ps:RUTA.X,a:.1,b:1,v:'x'},{T:'P',ps:RUTA.P,a:.2,b:1,v:'p'},{T:'Y',ps:RUTA.Y,a:1.2,b:2.1,v:'y'},{T:'R',ps:RUTA.R,a:2.5,b:3.4,v:'r'},{T:'S',ps:RUTA.S,a:3.8,b:4.8,v:'s'},{T:'Q',ps:RUTA.Q,a:3.8,b:4.7,v:'q'}]);
  return [lamina('',s+ar,{w:560,h:324,y:14,desc:'Lente parametrizado con sus seis cables y el jugador arriba'})];
 },
 lee({w}){const i=cual(w),T=LETRAS[i];return w[i]<.5?'Elige un cable o tócalo en el dibujo.':`<b class="t${T}">${T}</b> es ${LARGO[T]}`},
 meta:({w})=>w[5]>.5
});

// ---------- 3.2 Por dentro ----------
const K=(x,y)=>[74+(x+.55)*72,56+(4.6-y)*74];
const k=(...ps)=>ps.map(([x,y])=>K(x,y));
const interior=escena({
 tam:[600,440],
 controles:[barra('p','Margen <span class="tP">p</span>',0,12,1,'P',pesos),barra('x','Costo <span class="tX">x</span>',0,8,1,'X',pesos)],
 inicio:{t:0,p:4,x:2,corta:0},libre:{t:5.2,corta:0},cartel:3,
 accion:{nombre:'Correr los dos pasos',clave:'t',de:0,hasta:5.2,ms:5800,sola:true},
 pasos:[
  {ms:2300,a:{t:1.5}},
  {ms:1900,a:{t:2.75}},
  {ms:1400,a:{t:3.7}},
  {ms:2000,a:{t:5.2}},
  {ms:1600,a:{corta:1}}
 ],
 dibuja({t,p,x,corta}){
  const P=Math.round(p),X=Math.round(x),y=P+X,r=demanda(y),q=P*r;
  const [mx,my]=K(.2,3.95),[Mx,My]=K(4.9,0);
  const cs=[
   {T:'X',ps:k([-.55,2.4],[1.35,2.4]),a:0,b:1,v:pesos(X)},
   {T:'P',ps:k([2,4.6],[2,2.75]),a:0,b:1,v:pesos(P)},
   {T:'X',ps:k([.75,2.4],[.75,1.55],[2.3,1.55],[2.3,1]),a:.5,b:1.45,v:pesos(X),copia:1},
   {T:'P',ps:k([2,3.45],[3.15,3.45],[3.15,1]),a:.4,b:1.45,v:pesos(P),copia:1,halo:true},
   {T:'Y',ps:k([2.65,2.4],[5.65,2.4]),a:1.6,b:2.6,v:pesos(y)},
   {T:'R',ps:k([5.65,.65],[4.05,.65]),a:2.85,b:3.7,v:r},
   {T:'S',ps:k([1.95,.65],[-.55,.65]),a:3.95,b:5,v:r}];
  const firmes=cs.filter(c=>!c.copia),copias=cs.filter(c=>c.copia);
  // Sin las copias, lo único que put ya no puede calcular es la ganancia.
  const [a1,r1]=corriente(t,firmes),[a2,r2]=corriente(t,copias),[a3,r3]=corriente(t,[{T:'Q',ps:k([3.75,1],[3.75,4.6]),a:3.95,b:5,v:pesos(q),halo:true}]);
  const [gx,gy]=K(2,2.4),[ux,uy]=K(3,.65);
  let s=marco(mx,my,Mx-mx,My-my,{r:14})+caligrafica(mx+28,my+38,'A',C.suave,32);
  s+=op(1-corta*.85,a2)+a1+op(1-corta*.75,a3);
  s+=caja(gx-47,gy-26,94,52,{nombre:'get',brillo:pulso(t,1,1.5),color:'Y'})+caja(ux-76,uy-26,152,52,{nombre:'put',brillo:Math.max(pulso(t,3.7,4.15),corta*.8),color:corta>.5?'T':'Q'});
  const [cx1,cy1]=K(.75,2.4),[cx2,cy2]=K(2,3.45);
  s+=op(1-corta,copia(cx1,cy1,'X')+copia(cx2,cy2,'P'));
  const et=(T,l,px,py,dx,dy,v,o)=>{const [a,b]=K(px,py);return letra(a+dx,b+dy+8,l,C[T],26)+op(o,valor(a+dx+(dx?Math.sign(dx)*0:0),b+dy-24,v,T))};
  s+=et('X','x',-.55,2.4,-24,0,pesos(X),1)+et('S','s',-.55,.65,-24,0,r,fase(t,4.92,5.1))+et('Y','y',5.65,2.4,24,0,pesos(y),fase(t,2.52,2.7))+et('R','r',5.65,.65,24,0,r,fase(t,2.76,2.92));
  const [pa,pb]=K(2,4.6),[qa,qb]=K(3.75,4.6);
  s+=letra(pa-24,pb+16,'p',C.P,26)+valor(pa-2,pb-18,pesos(P),'P')+letra(qa+26,qb+16,'q',C.Q,26)+op(fase(t,4.92,5.1)*(1-corta*2),valor(qa,qb-18,pesos(q),'Q'))+op(corta*2-1,valor(qa,qb-18,'?','Q'));
  s+=op(corta,fuerte(ux,My+27,'put no sabe quién es p ni quién es x',C.Tt,16));
  return [lamina('',s+r2+r1+r3,{w:600,h:440,desc:'Interior de un lente. get produce y. put recibe copias de p y x junto con r'})];
 },
 lee({p,x}){const P=Math.round(p),X=Math.round(x),y=P+X,r=demanda(y);return `De ida, <code>get</code> da <b class="tY">${pesos(y)}</b>. De vuelta, con <b class="tR">${r}</b> ${tazas(r)}, <code>put</code> da el pedido <b class="tS">${r}</b> y la ganancia ${pesos(P)} × ${r} = <b class="tQ">${pesos(P*r)}</b>.`},
 meta:({p,x})=>Math.round(p)===6&&Math.round(x)===2
});

// ---------- 3.3 Una función que recibe de uno en uno ----------
const TROZOS=[['p','P'],['x','X'],['r','R']];
const curry=escena({
 tam:[580,270,18],
 controles:[elige('k','Argumentos',['Ninguno','Uno','Dos','Tres'],'N'),barra('p','Margen <span class="tP">p</span>',0,12,1,'P'),barra('r','Tazas <span class="tR">r</span>',0,20,1,'R')],
 inicio:{k:[1,0,0,0],p:4,r:17,firma:0,parte:0},libre:{firma:1,parte:0},cartel:3,
 pasos:[
  {ms:2600,a:{firma:u=>u}},
  {ms:1500,a:{k:[0,1,0,0]}},
  {ms:1500,a:{k:[0,0,1,0]}},
  {ms:1700,a:{k:[0,0,0,1]}},
  {ms:1700,a:{parte:1}}
 ],
 dibuja({k,p,r,firma,parte}){
  const n=k[1]+2*k[2]+3*k[3],P=Math.round(p),R=Math.round(r),v=[P,2,R],t=17;
  // La firma: lo que ya se entregó se apaga.
  let x0=104,s='';
  // Primero se señalan las tres entradas, una por una, y al final el resultado.
  const raya=(x,w,T,i)=>op(turno(firma,i,4),rect(x-5,38,w+10,29,C[T+'s'],C[T],1.8,7));
  s+=['P','X','R'].map((T,i)=>raya(x0+7*10.2+i*5*10.2,10.2,T,i)).join('')+raya(x0+7*10.2+15*10.2,61.2,'S',3)+codigo(x0,58,'put ::',C.tinta,t,'start');x0+=7*10.2;
  const partes=[['p','P',0],[' -> ','',0],['x','X',1],[' -> ','',1],['r','R',2],[' -> ','',2]];
  for(const [z,T,i] of partes){const o=1-.8*entre(n-i);s+=op(o,codigo(x0,58,z,T?C[T+'t']:C.tinta,t,'start',T?'font-weight="700"':''));x0+=z.length*10.2}
  s+=codigo(x0,58,'(',C.tinta,t,'start')+codigo(x0+10.2,58,'s',C.St,t,'start','font-weight="700"')+codigo(x0+20.4,58,', ',C.tinta,t,'start')+codigo(x0+40.8,58,'q',C.Qt,t,'start','font-weight="700"')+codigo(x0+51,58,')',C.tinta,t,'start');
  // La máquina con tres huecos.
  s+=caja(120,150,262,88,{brillo:entre(n-2.3),color:'Q'})+texto(251,226,'put',C.tinta,20,'middle','class="mf"');
  TROZOS.forEach(([l,T],i)=>{
   const x=164+i*87,u=entre(n-i),y=mezcla(96,176,u);
   s+=rect(x-29,160,58,32,C.niebla,C[T],2,16,'stroke-dasharray="5 4"');
   s+=op(entre(2.2*u),ficha(x,y,(l==='r'?'':'$')+v[i],T,{t:16}))+op(1-u*1.4,letra(x,183,l,C[T],22));
  });
  // Lo que queda por entregar.
  const quedan=['espera p, x y r','espera x y r','solo espera r','ya respondió'];
  s+=quedan.map((q,i)=>op(entre(1-Math.abs(n-i)*1.6),texto(251,268,q,C.grafito,17))).join('');
  const o=entre((n-2.4)/.6),d=parte*42,wq=Math.max(28,ancho(pesos(P*R),16)+17),xs=466,xq=xs+38+wq/2;
  s+=op(o,cable('N',[[384,194],[422,194]],{color:C.grafito})+op(1-parte*.65,fuerte(xs-27,203,'(',C.tinta,26,'end')+fuerte(xq+wq/2+8,203,')',C.tinta,26,'start')+fuerte(xs+22,205,',',C.tinta,22))+ficha(xs,194-d,R,'S',{sombra:false})+ficha(xq,194+d,pesos(P*R),'Q',{sombra:false}));
  s+=op(parte,codigo(xs,194-d-24,'fst',C.St,16)+codigo(xq,194+d+34,'snd',C.Qt,16));
  return [lamina('',s,{w:580,h:270,y:18,desc:'La función put recibe sus argumentos uno por uno'})];
 },
 lee({k,p,r}){const n=cual(k),P=Math.round(p),R=Math.round(r),h=['put','put '+P,`put ${P} 2`,`put ${P} 2 ${R}`][n],t=['p -> x -> r -> (s, q)','x -> r -> (s, q)','r -> (s, q)','(s, q)'][n].replaceAll('>','&gt;');return `<code>${h}</code> es de tipo <code>${t}</code>. ${n===3?`Vale <b>(${R}, ${P*R})</b>.`:n?'Todavía es una función.':'Es la función completa.'}`},
 meta:({k})=>k[2]>.5
});

// ---------- 3.4 El tipo de datos ----------
const DEF='data ParaLens p q x s y r where\n  MkLens :: (p -> x -> y)\n         -> (p -> x -> r -> (s, q))\n         -> ParaLens p q x s y r';
const mini=(w,o)=>{
 const R={X:[[30,140],[150,140]],Y:[[290,140],[410,140]],R:[[410,212],[290,212]],S:[[150,212],[30,212]],P:[[184,28],[184,104]],Q:[[256,104],[256,28]]},L={X:[16,130],Y:[424,130],R:[424,240],S:[16,240],P:[162,44],Q:[280,44]};
 return caja(150,104,140,144,{letra:'A',t:56})+LETRAS.map((T,i)=>{const e=Math.max(w[i],o[i]);return (w[i]>.01?op(w[i]*.35,linea(R[T],C[T],15)):'')+op(.2+.8*e,cable(T,R[T],{g:3+w[i]*1.6})+letra(L[T][0],L[T][1],T.toLowerCase(),C[T],27))}).join('');
};
// Enciende por turnos n cosas y al final las apaga. Cada una le pasa la luz a la siguiente.
const recorre=(u,n)=>veces(n,i=>{const a=.02+i*.9/n,b=.02+(i+1)*.9/n;return Math.min(fase(u,a,a+.07),1-fase(u,b,b+.07))});
const etiquetas=escena({
 forma:'con-codigo',fluida:true,tam:[[440,280],[440,280]],
 controles:[elige('w','Letra',LETRAS.map(T=>`<span class="t${T}">${T.toLowerCase()}</span>`))],
 inicio:{w:[0,0,0,0,0,0],o:[1,1,1,1,1,1],f:[0,0,0,0]},libre:{o:[1,1,1,1,1,1],f:[0,0,0,0]},cartel:0,ajuste:{w:[1,0,0,0,0,0],f:[0,0,0,0]},
 pasos:[
  {ms:3400,a:{w:u=>recorre(u,6),f:[1,0,0,0]},ventana:{f:[0,.1]}},
  {ms:1300,a:{o:[1,1,0,0,1,0],f:[0,1,0,0]}},
  {ms:1300,a:{o:[1,0,1,1,1,1],f:[0,0,1,0]}},
  {ms:1300,a:{o:[1,1,1,1,1,1],f:[0,1,1,1]}},
  {ms:3200,a:{f:[1,0,0,1],w:u=>{const [p,x,y]=recorre(u,3);return [x,y,y,x,p,p]}},ventana:{f:[0,.1]}}
 ],
 dibuja({w,o,f}){
  const foco=LETRAS.filter((_,j)=>w[j]>.5).map(T=>'foco-'+T.toLowerCase()).join(' ');
  return [lamina('',mini(w,o),{w:440,h:280,desc:'Lente con sus seis letras'}),`<div class="${foco}">${ventana(DEF,{titulo:'Arena.hs',activa:[1,2,3,4].filter(j=>f[j-1]>.5),tenue:true})}</div>`];
 },
 lee({w}){const i=cual(w);if(w[i]<.5)return 'Elige una letra para encontrarla en el dibujo y en el código.';
  const T=LETRAS[i],d={X:'Aparece en <code>get</code> y en <code>put</code>. Los dos pasos necesitan saber qué se observó.',Y:'Es lo único que entrega <code>get</code>.',R:'Solo la recibe <code>put</code>, porque llega desde el futuro.',S:'Es la primera mitad de lo que entrega <code>put</code>.',P:'Aparece en <code>get</code> y en <code>put</code>. Los dos pasos necesitan la estrategia.',Q:'Es la segunda mitad de lo que entrega <code>put</code>.'};
  return `<b class="t${T}">${T.toLowerCase()}</b> es ${LARGO[T].split('. ')[0].replace(/<\/?b>/g,'')}. ${d[T]}`},
 meta:({w})=>w[2]>.5
});

// ---------- 3.5 Lentes sin parámetros ----------
const enfoque=escena({
 forma:'dos',tam:[[430,310],[430,310]],
 controles:[barra('e','Edad nueva <span class="tR">r</span>',10,40,1,'R')],
 inicio:{nada:0,k:0,t:0,e:21},libre:{nada:1,k:1,t:3.2},cartel:3,
 accion:{nombre:'Mirar y reemplazar',clave:'t',de:0,hasta:3.2,ms:3400,sola:true},
 pasos:[
  {ms:2400,a:{nada:u=>u}},
  {ms:1500,a:{k:1}},
  {ms:1500,a:{t:1.3}},
  {ms:2000,a:{t:3.2}},
  {ms:3600,a:{t:u=>3.2*u}}
 ],
 dibuja({nada,k,t,e}){
  const E=Math.round(e);
  // Izquierda: los cables de tipo 1 se borran.
  let a=caja(150,130,130,124,{letra:'A',t:54})+cable('X',[[40,166],[150,166]])+cable('S',[[150,218],[40,218]])+cable('Y',[[280,166],[390,166]])+cable('R',[[390,218],[280,218]]);
  a+=letra(22,174,'X',C.X,26)+letra(22,226,'S',C.S,26)+letra(408,174,'Y',C.Y,26)+letra(408,226,'R',C.R,26);
  a+=op(1-k,cable('N',[[188,62],[188,130]],{color:C.suave,guion:'6 5'})+cable('N',[[242,130],[242,62]],{color:C.suave,guion:'6 5'})+fuerte(188,52,'1',C.grafito,20)+fuerte(242,52,'1',C.grafito,20));
  // Por los cables de tipo 1 siempre pasa lo mismo.
  a+=op(1-k*3,corriente(nada*2.1,[{T:'N',ps:[[188,62],[188,130]],a:0,b:1,v:'∗',tenue:0,flecha:false},{T:'N',ps:[[242,130],[242,62]],a:1.1,b:2.1,v:'∗',tenue:0,flecha:false}],{g:.01})[1]);
  a+=op(k,texto(215,76,'Los cables de tipo 1',C.grafito,16)+texto(215,98,'no llevan información',C.grafito,16));
  // Derecha: una ficha con dos campos. El lente enfoca la edad.
  const ficha_=(x,y,edad,o,nuevo)=>op(o,rect(x,y,150,108,C.caja,nuevo?C.S:C.X,2.4,10)+texto(x+14,y+30,'nombre',C.suave,14,'start')+fuerte(x+136,y+30,'Ana',C.tinta,17,'end')+linea([[x+10,y+46],[x+140,y+46]],C.linea,1.4)+texto(x+14,y+78,'edad',C.suave,14,'start')+(edad===null?'':fuerte(x+136,y+79,edad,nuevo?C.St:C.tinta,19,'end')));
  // La flecha de get y la caja de put se dibujan cuando les toca, no antes.
  const mira=entre((t-.05)/1.05),rep=entre((t-1.6)/1.45);
  // Lo que todavía no toca se asoma apenas: se ve cuánto falta, pero no lo que va a salir.
  const g1=fase(t,0,.2),g2=fase(mira,.9,1),g3=fase(t,1.35,1.6),g4=fase(rep,.6,.8);
  let b=ficha_(16,54,17,1,false)+letra(91,46,'x',C.X,24)+rect(24,106,134,48,'none',C.Y,2.6,8,'stroke-dasharray="6 5"');
  const [ya,yb]=corriente(mira,[{T:'Y',ps:[[166,126],[306,126]],a:0,b:1,v:17}]),[xa,xb]=corriente(rep,[{T:'X',ps:[[166,146],[222,146],[222,206]],a:0,b:.45,v:'ficha',t:13},{T:'R',ps:[[316,230],[250,230]],a:0,b:.45,v:E}]);
  b+=op(.5+.5*g1,ya)+op(asoma(g1),texto(236,116,'get',C.tinta,17,'middle','class="mf"')+letra(g2>0?362:330,134,'y',C.Y,24))+op(g2,valor(330,126,17,'Y',{t:16}));
  b+=op(.5+.5*g3,xa)+op(asoma(g3),caja(196,208,52,44,{nombre:'put',t:17,brillo:pulso(rep,.45,.68,.11),color:'S'})+letra(372,238,'r',C.R,24))+op(g3,valor(340,230,E,'R',{t:16}));
  b+=op(asoma(g4),cable('S',[[196,230],[168,230]],{g:3})+ficha_(16,176,null,1,true)+letra(91,302,'s',C.S,24))+op(g4,fuerte(152,255,E,C.St,19,'end'))+yb+xb;
  return [lamina('Un parámetro con un solo valor',a,{w:430,h:310}),lamina('Mirar y reemplazar',b,{w:430,h:310})];
 },
 lee({e}){const E=Math.round(e);return `<code>get</code> mira la ficha y entrega <b class="tY">17</b>. <code>put</code> recibe la ficha y <b class="tR">${E}</b>, y entrega una ficha <b class="tS">nueva</b> con esa edad. El nombre no se toca.`},
 meta:({e})=>Math.round(e)===18
});

return {cables,interior,curry,etiquetas,enfoque};
})();
const m_curso_componentes_escenas_composicion_js=(()=>{
// Capítulo 4. Conectar lentes: en secuencia y en paralelo.
const {C,lamina,caja,corriente,cable,asoma,texto,fuerte,rotulo,letra,letraBorde,caligrafica,codigo,marco,marca,op,fase,pulso,turno,mezcla,copia,valor,barra,elige,pesos,linea,ancho,mover,ficha,trazo,rect}=m_curso_componentes_dibujo_js;
const {escena}=m_curso_componentes_guion_js;
const {demanda,seVenden}=m_curso_componentes_escenas_comun_js;
const {ventana}=m_curso_componentes_colores_js;

const cadena=(p,p2,x)=>{const y=x+p,z=y+p2,t=demanda(z);return {p,p2,x,y,z,t,r:t,q2:p2*t,s:t,q:p*t}};
// ---------- 4.1 El diagrama de cuerdas ----------
const K=(x,y)=>[44+x*52.4,62+(6.1-y)*58];
const cuerdas=escena({
 tam:[680,448],
 controles:[barra('p','Margen de 𝒜 <span class="tP">p</span>',0,10,1,'P',pesos),barra('p2','Margen de ℬ <span class="tP">p′</span>',0,10,1,'P',pesos),barra('x','Costo <span class="tX">x</span>',0,6,1,'X',pesos)],
 inicio:{t:0,p:4,p2:4,x:2,mitad:0,cierra:0},libre:{t:9,mitad:0,cierra:0},cartel:5,
 accion:{nombre:'Correr todo el recorrido',clave:'t',de:0,hasta:9,ms:9200},
 pasos:[
  {ms:1300,a:{mitad:1}},
  {ms:4300,a:{t:3.5,mitad:0},ventana:{mitad:[0,.2]}},
  {ms:1200,a:{t:4.4}},
  {ms:2400,a:{t:6.3}},
  {ms:1900,a:{t:7.65}},
  {ms:1900,a:{t:9}},
  {ms:1700,a:{cierra:1}}
 ],
 dibuja({t,p,p2,x,mitad,cierra}){
  const v=cadena(Math.round(p),Math.round(p2),Math.round(x));
  const [gAx,gAy]=K(2.7,4.3),[gBx,gBy]=K(8.3,4.3),[gCx,gCy]=K(5.7,2.5),[uAx,uAy]=K(3.3,.55),[uBx,uBy]=K(9.05,.55),g=33,h=20,a=66,b=75;
  const O=(x,y)=>[x,y];
  const cs=[
   {T:'X',ps:[K(0,4.3),O(gAx-g,gAy)],a:0,b:1,v:pesos(v.x)},
   {T:'P',ps:[K(2.7,6.1),O(gAx,gAy-h)],a:0,b:1,v:pesos(v.p)},
   {T:'P',ps:[K(8.3,6.1),O(gBx,gBy-h)],a:1.2,b:2.2,v:pesos(v.p2)},
   {T:'X',ps:[K(.9,4.3),K(.9,1.45),K(2.45,1.45),O(K(2.45,0)[0],uAy-h)],a:.4,b:1.6,v:pesos(v.x)},
   {T:'Y',ps:[O(gAx+g,gAy),O(gBx-g,gBy)],a:1.2,b:2.2,v:pesos(v.y)},
   {T:'Z',ps:[O(gBx+g,gBy),K(11.3,4.3)],a:2.45,b:3.35,v:pesos(v.z)},
   {T:'P',ps:[K(2.7,5.45),K(4.2,5.45),O(K(4.2,0)[0],uAy-h)],a:.4,b:1.6,v:pesos(v.p),halo:true},
   {T:'P',ps:[K(8.3,5.45),K(9.6,5.45),O(K(9.6,0)[0],uBy-h)],a:1.6,b:2.8,v:pesos(v.p2),halo:true},
   {T:'T',ps:[K(11.3,.55),O(uBx+b,uBy)],a:3.6,b:4.4,v:v.t},
   {T:'X',ps:[K(.9,2.5),O(gCx-g,gCy)],a:4.5,b:5.2,v:pesos(v.x)},
   {T:'P',ps:[K(4.2,3.3),K(5.7,3.3),O(gCx,gCy-h)],a:4.5,b:5.2,v:pesos(v.p)},
   {T:'Y',ps:[O(gCx+g,gCy),K(7.95,2.5),O(K(7.95,0)[0],uBy-h)],a:5.4,b:6.3,v:pesos(v.y)},
   {T:'R',ps:[O(uBx-b,uBy),O(uAx+a,uAy)],a:6.55,b:7.45,v:v.r},
   {T:'Q',ps:[O(K(10.2,0)[0],uBy-h),K(10.2,6.1)],a:6.55,b:7.5,v:pesos(v.q2),halo:true},
   {T:'S',ps:[O(uAx-a,uAy),K(0,.55)],a:7.75,b:8.8,v:v.s},
   {T:'Q',ps:[O(K(3.75,0)[0],uAy-h),K(3.75,6.1)],a:7.75,b:8.8,v:pesos(v.q),halo:true}].map(c=>({...c,t:15}));
  const [ab,ar]=corriente(t,cs);
  let s=caja(gAx-g,gAy-h,2*g,2*h,{nombre:'get',t:19,brillo:pulso(t,1,1.3),color:'Y'})+caja(gBx-g,gBy-h,2*g,2*h,{nombre:'get′',t:19,gris:true,brillo:pulso(t,2.2,2.5),color:'Z'})
   +caja(gCx-g,gCy-h,2*g,2*h,{nombre:'get',t:19,brillo:pulso(t,5.2,5.5),color:'Y'})+caja(uAx-a,uAy-h,2*a,2*h,{nombre:'put',t:19,brillo:pulso(t,7.65,8.05),color:'S'})+caja(uBx-b,uBy-h,2*b,2*h,{nombre:'put′',t:19,gris:true,brillo:pulso(t,6.3,6.75),color:'R'});
  s+=ab;
  for(const [x,y,T] of [[.9,4.3,'X'],[.9,2.5,'X'],[2.7,5.45,'P'],[4.2,3.3,'P'],[8.3,5.45,'P']]){const [X,Y]=K(x,y);s+=copia(X,Y,T)}
  const et=(T,l,px,py,dx,dy,val,o)=>{const [A,B]=K(px,py);return letra(A+dx,B+dy,l,C[T],24)+op(o,valor(A+dx,B+dy-31,val,T,{t:14}))};
  s+=et('X','x',0,4.3,-20,7,pesos(v.x),1)+et('S','s',0,.55,-20,7,v.s,fase(t,8.72,8.9))+et('Z','z',11.3,4.3,20,7,pesos(v.z),fase(t,3.28,3.45))+et('T','t',11.3,.55,20,7,v.t,fase(t,3.5,3.66));
  s+=et('P','p',2.7,6.1,0,-8,pesos(v.p),1)+et('Q','q',3.75,6.1,2,-8,pesos(v.q),fase(t,8.72,8.9))+et('P','p′',8.3,6.1,0,-8,pesos(v.p2),1)+et('Q','q′',10.2,6.1,2,-8,pesos(v.q2),fase(t,7.42,7.6));
  const [yx,yy]=K(6.1,4.3),[y2x,y2y]=K(6.95,2.5),[rx,ry]=K(6.05,.55);
  s+=letraBorde(yx,yy-10,'y',C.Y,22)+letraBorde(y2x+6,y2y-10,'y',C.Y,22)+letraBorde(rx,ry+24,'r',C.R,22);
  s+=marca(gCx,gCy+34,1,{o:fase(t,4.4,4.6),e:1+.25*pulso(t,4.4,5.2)})+marca(uBx+b-6,uBy+34,2,{o:fase(t,6.3,6.5),e:1+.25*pulso(t,6.3,7.1)})+marca(uAx-a+6,uAy+34,3,{o:fase(t,7.65,7.85),e:1+.25*pulso(t,7.65,8.4)});
  s+=op(mitad,linea([O(gAx+g+4,gAy),O(gBx-g-12,gBy)],C.Y,15,'none','opacity=".28"')+linea([O(uBx-b-4,uBy),O(uAx+a+12,uAy)],C.R,15,'none','opacity=".28"')+rotulo(yx,yy-38,'lo que 𝒜 entrega, ℬ lo observa',C.Yt,15)+rotulo(rx,ry-30,'lo que ℬ devuelve, 𝒜 lo recibe',C.Rt,15));
  // Desde afuera vuelve a ser un lente con seis cables.
  const m=340,n=236;
  const uno_=caja(m-95,n-75,190,150,{brillo:.7,color:'R'})+`<g>${caligrafica(m-34,n+18,'A',C.tinta,52)}${fuerte(m+2,n+14,';',C.tinta,34)}${caligrafica(m+38,n+18,'B',C.tinta,52)}</g>`
   +cable('X',[[110,n-36],[m-95,n-36]])+cable('S',[[m-95,n+36],[110,n+36]])+cable('Z',[[m+95,n-36],[570,n-36]])+cable('T',[[570,n+36],[m+95,n+36]])+cable('P',[[m-36,84],[m-36,n-75]])+cable('Q',[[m+36,n-75],[m+36,84]])
   +letra(88,n-28,'x',C.X,26)+letra(88,n+44,'s',C.S,26)+letra(592,n-28,'z',C.Z,26)+letra(592,n+44,'t',C.T,26)+codigo(m-46,70,"(p, p')",C.Pt,18,'end')+codigo(m+46,70,"(q, q')",C.Qt,18,'start');
  return [lamina('',op(1-cierra,s+ar)+op(cierra,uno_),{w:680,h:448,desc:'Diagrama de cuerdas de la composición en secuencia de dos lentes'})];
 },
 lee({p,p2,x}){const v=cadena(Math.round(p),Math.round(p2),Math.round(x));return `La taza llega al público a <b class="tZ">${pesos(v.z)}</b> y ${seVenden(v.t,'tT')}. 𝒜 gana <b class="tQ">${pesos(v.q)}</b> y ℬ gana <b class="tQ">${pesos(v.q2)}</b>.`},
 meta:({p,p2,x})=>Math.round(p)===3&&Math.round(p2)===3&&Math.round(x)===2
});

// ---------- 4.2 Renglón por renglón ----------
const SEQ="(MkLens get put) >>>> (MkLens get' put') =\n  MkLens\n    (\\(p, p') x -> get' p' (get p x))\n    (\\(p, p') x t ->\n       let (r, q') = put' p' (get p x) t\n           (s, q)  = put  p  x r\n       in  (s, (q, q')))";
const renglon=escena({
 forma:'con-codigo',tam:[[470,330],[470,330]],
 controles:[barra('p','<span class="tP">p</span>',0,8,1,'P'),barra('p2','<span class="tP">p′</span>',0,8,1,'P')],
 inicio:{f:[0,0,0,0,0,0,0],p:4,p2:4,dep:0,t:0},libre:{f:[0,0,0,0,0,0,0],dep:0,t:6},cartel:4,ajuste:{f:[0,0,0,0,0,0,0],t:6},
 pasos:[
  {ms:1200,a:{f:[1,0,0,0,0,0,0]},ventana:{f:[0,.2]}},
  {ms:2800,a:{f:[0,0,1,0,0,0,0],t:2},ventana:{f:[0,.15]}},
  {ms:2300,a:{f:[0,0,0,1,1,0,0],t:3.6},ventana:{f:[0,.15]}},
  {ms:2000,a:{f:[0,0,0,0,0,1,0],t:5},ventana:{f:[0,.15]}},
  {ms:1400,a:{f:[0,0,0,0,0,0,1],t:6},ventana:{f:[0,.15]}},
  {ms:1300,a:{f:[0,0,0,0,1,1,0],dep:1}}
 ],
 dibuja({f,p,p2,dep,t}){
  // Cada igualdad se escribe cuando su ficha sale de la caja que la calculó.
  const v=[[.7,.95],[1.36,1.62],[2.9,3.16],[4.05,4.32],[5.2,5.7]].map(([a,b])=>fase(t,a,b));
  const c=cadena(Math.round(p),Math.round(p2),2),A=[118,34],B=[272,34],w=80,h=66;
  const [ab,ar]=corriente(t,[
   {T:'X',ps:[[40,52],[A[0],52]],a:0,b:.7,v:2},{T:'Y',ps:[[A[0]+w,52],[B[0],52]],a:.75,b:1.35,v:c.y},{T:'Z',ps:[[B[0]+w,52],[430,52]],a:1.4,b:2,v:c.z},
   {T:'T',ps:[[430,84],[B[0]+w,84]],a:2.1,b:2.7,v:c.t},{T:'R',ps:[[B[0],84],[A[0]+w,84]],a:2.9,b:3.6,v:c.r},{T:'S',ps:[[A[0],84],[40,84]],a:4.1,b:5,v:c.s}].map(q=>({...q,t:14})),{g:2.6});
  let s=caja(A[0],A[1],w,h,{letra:'A',t:34,brillo:Math.max(pulso(t,.66,.9),pulso(t,3.6,4.15)),color:t<2?'Y':'S'})+caja(B[0],B[1],w,h,{letra:'B',t:34,gris:true,brillo:Math.max(pulso(t,1.32,1.56),pulso(t,2.68,2.98)),color:t<2?'Z':'R'})+ab;
  // Cada renglón del código deja una igualdad resuelta.
  const fila=(i,y,ps)=>{let x=30,q='';for(const [z,T,tipo] of ps){if(tipo==='f'){const W=Math.max(26,ancho(z,15)+15);q+=ficha(x+W/2,y-5,z,T,{t:15,sombra:false});x+=W+5}else{q+=codigo(x,y,z,T?C[T+'t']:C.tinta,16,'start');x+=z.length*9.62+3}}return op(v[i],mover(0,(1-v[i])*10,q))};
  // Mientras no se calculan, el lugar de cada igualdad se queda marcado.
  s+=[[146,170],[182,190],[226,236],[262,220]].map(([y,W],i)=>op(1-v[i]*1.6,rect(30,y-16,W,22,C.niebla,'none',0,6))).join('');
  s+=fila(0,146,[['get p x =',''],[c.y,'Y','f'],['   de ida, 𝒜','N']]);
  s+=fila(1,182,[["get' p' "+c.y+' =',''],[c.z,'Z','f'],['   de ida, ℬ','N']]);
  s+=fila(2,226,[["put' p' "+c.y+' '+c.t+' =',''],['(',''],[c.r,'R','f'],[',',''],[c.q2,'Q','f'],[')','']]);
  s+=fila(3,262,[['put p 2 '+c.r+' =',''],['(',''],[c.s,'S','f'],[',',''],[c.q,'Q','f'],[')','']]);
  s+=op(v[4],linea([[30,282],[440,282]],C.linea,1.4))+fila(4,310,[['(',''],[c.s,'S','f'],[', (',''],[c.q,'Q','f'],[',',''],[c.q2,'Q','f'],['))','']]);
  // De la ficha r del renglón de arriba al lugar donde se usa, en el de abajo.
  const xr=30+("put' p' "+c.y+' '+c.t+' =').length*9.62+3+9.62+3+Math.max(26,ancho(c.r,15)+15)/2,xu=30+('put p 2 '.length+String(c.r).length/2)*9.62;
  s+=op(dep,cable('R',[[xr,236],[xr,244],[xu,244],[xu,250]],{g:2.6,r:4}));
  return [lamina('',s+ar,{w:470,h:330,desc:'Las igualdades que calcula cada renglón'}),`<div class="${dep>.5?'foco-r':''}">${ventana(SEQ,{titulo:'Arena.hs',activa:f.map((q,i)=>q>.5?i+1:0).filter(Boolean),tenue:true})}</div>`];
 },
 lee({p,p2}){const c=cadena(Math.round(p),Math.round(p2),2);return `Con costo 2 y <code>t</code> = ${c.t}, el lente compuesto responde <b>(${c.s}, (${c.q}, ${c.q2}))</b>.`},
 meta:({p,p2})=>demanda(2+Math.round(p)+Math.round(p2))===1
});

// ---------- 4.3 Los paréntesis se mueven ----------
const parentesis=escena({
 tam:[600,310,12],
 controles:[elige('g','Agrupa primero',['𝒜 con ℬ','ℬ con 𝒞'],'N'),barra('p3','Tercer margen <span class="tP">p″</span>',0,6,1,'P')],
 inicio:{g:[1,0],marcos:0,pares:0,p3:3,iguales:0,t:0},libre:{marcos:1,pares:1,iguales:1,t:4},cartel:3,ajuste:{g:[1,0]},
 pasos:[
  {ms:2600,a:{t:u=>4*u}},
  {ms:1500,a:{marcos:1,pares:1,g:()=>[1,0]},ventana:{marcos:[0,.7],pares:[.3,1]}},
  {ms:1700,a:{g:[0,1]}},
  {ms:1300,a:{iguales:1}},
  {ms:3600,a:{g:u=>{const m=(1+Math.cos(2*Math.PI*u))/2;return [1-m,m]}}}
 ],
 dibuja({g,marcos,pares,p3,iguales,t}){
  const d=g[1],P=[1,2,Math.round(p3)],X=[86,254,422],w=92,y=60,h=70,pr=[2,3,5,5+P[2]],n=Math.max(0,29-2*pr[3]);
  const [ab,ar]=corriente(t,[[24,X[0]],[X[0]+w,X[1]],[X[1]+w,X[2]],[X[2]+w,576]].map(([a,b],i)=>({T:'XYZN'[i],ps:[[a,y+h/2],[b,y+h/2]],a:i,b:i+.9,v:pesos(pr[i])})));
  let s=['A','B','C'].map((l,i)=>caja(X[i],y,w,h,{letra:l,t:38,gris:i===1})).join('')+ab+valor(30,y+11,'$2','X')+op(fase(t,3.72,3.9),valor(572,y+11,pesos(pr[3]),'N'));
  const fx=mezcla(X[0]-18,X[1]-18,d),fw=X[1]+w-X[0]+36;
  s+=op(marcos,marco(fx,y-16,fw,h+32,{color:C.R})+marco(56,y-30,490,h+60,{color:C.tinta}));
  // Cada margen va debajo de su caja, y se agrupan igual que las cajas. El par se asoma desde el principio.
  const L=X.map(x=>x+w/2-13),yp=196,ps=['p','p′','p″'],par=asoma(pares);
  s+=ps.map((q,i)=>ficha(L[i],yp,P[i],'P',{t:17,sombra:false})+letra(L[i]+27,yp+8,q,C.P,22)).join('');
  const arco=(a,b,Y,col)=>trazo(`M${a} ${Y-8}v2a8 8 0 0 0 8 8H${b-8}a8 8 0 0 0 8-8v-2`,col,2.6);
  s+=op(par,arco(mezcla(L[0]-20,L[1]-20,d),mezcla(L[1]+44,L[2]+48,d),yp+30,C.R)+arco(L[0]-26,L[2]+54,yp+46,C.tinta));
  s+=op(par*(1-d),codigo(300,278,"((p, p'), p'')",C.tinta,18))+op(par*d,codigo(300,278,"(p, (p', p''))",C.tinta,18));
  s+=op(iguales,texto(300,308,`Los dos entregan ${pesos(pr[3])} y pagan ${P.map(q=>pesos(q*n)).join(', ')}`,C.St,16,'middle','font-weight="600"'));
  return [lamina('',s+ar,{w:600,h:310,y:12,desc:'Tres lentes en fila con dos maneras de agruparlos'})];
 },
 lee({g,p3}){const n=Math.max(0,29-2*(5+Math.round(p3)));return `${g[1]>.5?"Así lo lee Haskell cuando escribes <code>a &gt;&gt;&gt;&gt; b &gt;&gt;&gt;&gt; c</code>.":"Para obtener este hay que escribir los paréntesis: <code>(a &gt;&gt;&gt;&gt; b) &gt;&gt;&gt;&gt; c</code>."} Los pagos son <b class="tQ">${n}, ${2*n} y ${Math.round(p3)*n}</b> de las dos formas.`},
 meta:({g})=>g[1]>.5
});

// ---------- 4.4 Lado a lado ----------
const paralelo=escena({
 tam:[640,432,-10],
 controles:[barra('p','Margen de 𝒜 <span class="tP">p</span>',0,10,1,'P',pesos),barra('p2','Margen de ℬ <span class="tP">p′</span>',0,10,1,'P',pesos)],
 inicio:{t:0,p:4,p2:3,mira:0,pares:0,solo:0},libre:{t:4.9,mira:1,pares:1,solo:0},cartel:3,
 accion:{nombre:'Correr los dos',clave:'t',de:0,hasta:4.9,ms:4700,sola:true},
 pasos:[
  {ms:2000,a:{mira:u=>u}},
  {ms:2300,a:{t:2.4}},
  {ms:2400,a:{t:4.9}},
  {ms:1400,a:{pares:1}},
  {ms:3200,a:{p:u=>4+4*Math.sin(Math.PI*u),solo:u=>Math.sin(Math.PI*u)}}
 ],
 dibuja({t,p,p2,mira,pares,solo}){
  const P=Math.round(p),Q=Math.round(p2),x=2,x2=5,y=x+P,y2=x2+Q,r=demanda(y),r2=demanda(y2,25),L=250,w=124,A=96,B=262,h=96,I=96,D=560;
  const cs=[
   {T:'X',ps:[[I,A+26],[L,A+26]],a:0,b:1,v:pesos(x)},{T:'P',ps:[[L+34,28],[L+34,A]],a:0,b:1,v:pesos(P)},
   {T:'Y',ps:[[L+w,A+26],[D,A+26]],a:1.2,b:2.2,v:pesos(y)},{T:'R',ps:[[D,A+70],[L+w,A+70]],a:2.5,b:3.4,v:r},
   {T:'S',ps:[[L,A+70],[I,A+70]],a:3.7,b:4.7,v:r},{T:'Q',ps:[[L+w-34,A],[L+w-34,28]],a:3.7,b:4.7,v:pesos(P*r)},
   {T:'X',ps:[[I,B+26],[L,B+26]],a:0,b:1,v:pesos(x2)},{T:'P',ps:[[428,28],[428,238],[L+34,238],[L+34,B]],a:0,b:1,v:pesos(Q),halo:true},
   {T:'Y',ps:[[L+w,B+26],[D,B+26]],a:1.2,b:2.2,v:pesos(y2)},{T:'R',ps:[[D,B+70],[L+w,B+70]],a:2.5,b:3.4,v:r2},
   {T:'S',ps:[[L,B+70],[I,B+70]],a:3.7,b:4.7,v:r2},{T:'Q',ps:[[L+w-34,B],[L+w-34,218],[478,218],[478,28]],a:3.7,b:4.7,v:pesos(Q*r2),halo:true}].map(c=>({...c,t:15}));
  const [ab,ar]=corriente(t,cs);
  let s=caja(L,A,w,h,{letra:'A',t:44,brillo:Math.max(pulso(t,1,1.3),pulso(t,3.4,3.8),solo*.8,turno(mira,0,2)),color:'Y'})+caja(L,B,w,h,{letra:'B',t:44,gris:true,brillo:Math.max(pulso(t,1,1.3),pulso(t,3.4,3.8),turno(mira,1,2)),color:'Y'})+ab;
  const e=(T,l,X,Y)=>letra(X,Y+8,l,C[T],23);
  s+=e('X','x',I-22,A+26)+e('S','s',I-22,A+70)+e('Y','y',D+22,A+26)+e('R','r',D+22,A+70)+e('X','x′',I-22,B+26)+e('S','s′',I-22,B+70)+e('Y','y′',D+22,B+26)+e('R','r′',D+22,B+70);
  s+=letra(L+6,44,'p',C.P,23)+letra(L+w-12,44,'q',C.Q,23)+letra(400,44,'p′',C.P,23)+letra(504,44,'q′',C.Q,23);
  const v=(T,X,Y,z,o)=>op(o,valor(X,Y,z,T,{t:13.5}));
  s+=v('Y',500,A+8,pesos(y),fase(t,2.12,2.3))+v('R',500,A+88,r,fase(t,2.42,2.6))+v('S',150,A+88,r,fase(t,4.62,4.8))+v('Y',500,B+8,pesos(y2),fase(t,2.12,2.3))+v('R',500,B+88,r2,fase(t,2.42,2.6))+v('S',150,B+88,r2,fase(t,4.62,4.8))+v('X',150,A+8,pesos(x),1)+v('X',150,B+8,pesos(x2),1);
  s+=v('P',L+34,14,pesos(P),1)+v('P',428,14,pesos(Q),1)+v('Q',L+w-34,14,pesos(P*r),fase(t,4.62,4.8))+v('Q',478,14,pesos(Q*r2),fase(t,4.62,4.8));
  s+=op(pares,marco(L-28,A-22,w+56,B+h-A+44)+codigo(74,404,"(x, x')",C.Xt,16)+codigo(172,404,"(s, s')",C.St,16)+codigo(470,404,"(y, y')",C.Yt,16)+codigo(566,404,"(r, r')",C.Rt,16)+`<g>${caligrafica(290,410,'A',C.tinta,28)}${fuerte(312,406,'×',C.tinta,20)}${caligrafica(336,410,'B',C.tinta,28)}</g>`);
  return [lamina('',s+ar,{w:640,h:432,y:-10,desc:'Dos lentes en paralelo, sin cables entre ellos'})];
 },
 lee({p,p2}){const P=Math.round(p),Q=Math.round(p2),r=demanda(2+P),r2=demanda(5+Q,25);return `𝒜 vende a <b class="tY">${pesos(2+P)}</b> y gana <b class="tQ">${pesos(P*r)}</b>. ℬ vende a <b class="tY">${pesos(5+Q)}</b> y gana <b class="tQ">${pesos(Q*r2)}</b>. Mover un margen no toca al otro lente.`},
 meta:({p,p2})=>Math.round(p)===8&&Math.round(p2)===5
});

return {cuerdas,renglon,parentesis,paralelo};
})();
const m_curso_componentes_escenas_concretos_js=(()=>{
// Capítulos 5 y 6. Lentes concretos y el dilema armado.
const {C,lamina,caja,puntaDer,puntaIzq,dosPuntas,borrar,corriente,cable,asoma,texto,fuerte,letra,codigo,marco,op,fase,pulso,turno,cual,mezcla,rect,punto,valor,barra,elige,cifra,pesos,linea,entre,mover,si,no}=m_curso_componentes_dibujo_js;
const {escena}=m_curso_componentes_guion_js;
const {demanda,tazas,DILEMA,ACC}=m_curso_componentes_escenas_comun_js;
const {ventana}=m_curso_componentes_colores_js;

const circ=(x,y,l='f',r=17)=>punto(x,y,r,C.caja,C.borde,2)+letra(x,y+7,l,C.tinta,21);
// ---------- 5.1 Cerrar un lado ----------
// Mientras j<1 las piezas están separadas y cada una tiene sus propios cables sueltos. Con j=1 comparten los dos.
const puntas=escena({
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
  s+=op(asoma(e),dosPuntas(222,316,196,58,34,{brillo:pulso(te,.8,1.5),color:'Q'})+cable('P',[[288,316],[288,345],[302,345]],{g:2.2,r:6})+cable('Q',[[338,345],[352,345],[352,316]],{g:2.2,r:6})+circ(320,345,'f',15)+eb+er+letra(266,284,'P',C.P,21)+letra(374,284,'Q',C.Q,21)+texto(434,340,'escalar',C.tinta,17,'start','font-weight="650"')+texto(434,361,'cerrado por los dos lados',C.grafito,14,'start'));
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
const identidad=escena({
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
  s+=op(asoma(lado),q('X',[[52,Y],[A[0],Y]])+q('S',[[A[0],Y+46],[52,Y+46]])+q('Y',[[A[0]+A[2],Y],[410,Y]])+q('R',[[410,Y+46],[A[0]+A[2],Y+46]])+caja(A[0],Y-24,A[2],94,{letra:'A',t:44})+valor(26,Y,'$2','X')+valor(26,Y+46,r0,'S')+valor(444,Y,pesos(y1),'Y')+valor(444,Y+46,r0,'R'));
  const igual=z===y1&&r===r0;
  s+=op(lado*fin,(igual?si(556,Y+22,15):no(556,Y+22,15))+texto(556,Y+58,igual?'hacen lo mismo':'ya no es igual',igual?C.St:C.Qt,16,'middle','font-weight="620"'));
  return [lamina('',s+ar,{w:640,h:322,y:28,desc:'Un lente seguido de otro que debería no cambiar nada'})];
 },
 lee({b}){const i=cual(b);return ['Lo que entra hacia adelante sale igual, y lo que regresa también. 𝒜 ni se entera de que hay algo conectado.','De ida no cambia nada, pero de regreso borra lo vendido. 𝒜 cree que no vendió ninguna taza.','De ida encarece la taza. Los clientes compran menos y 𝒜 lo resiente.'][i]},
 meta:({b})=>b[2]>.5
});

// ---------- 5.3 La esquina ----------
const esquina=escena({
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
const ensamble=escena({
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
  const V=(x,v,TT,o)=>op(o,valor(E(x,0)[0],E(0,4.2)[1]-10,v,TT,{t:14}));
  s+=op(.3+.7*j,T(1.6,'a_1','Y')+T(2.4,'u_1','R')+T(.4,'a_2','Y')+T(.98,'u_2','R')+letra(E(3.3,0)[0],E(0,2.64)[1]+7,'J_1',C.grafito,21)+letra(E(2.6,0)[0],E(0,.75)[1]+7,'J_2',C.grafito,21));
  s+=V(2.42,cifra(p),'R',fase(t,3.42,3.62))+V(1,cifra(q),'R',fase(t,3.42,3.62));
  return [lamina('',s+ar,{w:540,h:420,desc:'Dos esquinas anidadas conectadas a la matriz de pagos'}),`<div>${ventana(DIL,{titulo:'Main.hs',activa:f.map((v,n)=>v>.5?n+1:0).filter(Boolean),tenue:true})}</div>`];
 },
 lee({a1,a2}){const i=cual(a1),k=cual(a2),[p,q]=DILEMA[i][k];return `Bajan las estrategias «${ACC[i]}» y «${ACC[k]}». Suben las recompensas <b class="tR">${cifra(p)}</b> y <b class="tR">${cifra(q)}</b>. Por los lados no entra ni sale nada.`},
 meta:({a1,a2})=>a1[0]>.5&&a2[1]>.5
});

// ---------- 6.2 Pelar el resultado ----------
const pelar=escena({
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

return {puntas,identidad,esquina,ensamble,pelar};
})();
const m_curso_componentes_escenas_seleccion_js=(()=>{
// Capítulo 7. Quién decide y cómo: selección, reparametrización, producto de Nash y el motor completo.
const {C,lamina,caja,corriente,cable,asoma,texto,fuerte,rotulo,letra,codigo,op,fase,pulso,cual,mezcla,entre,rect,punto,linea,si,no,ficha,valor,barra,elige,cifra,pesos,dosPuntas,mover,veces,suave}=m_curso_componentes_dibujo_js;
const {escena}=m_curso_componentes_guion_js;
const {ventana}=m_curso_componentes_colores_js;
const {tabla,celdas,DILEMA,ACC,quietos,demanda}=m_curso_componentes_escenas_comun_js;

const TODOS=veces(13,i=>i);
const ganancias=(x=2)=>TODOS.map(p=>p*demanda(p+x));
const lista=ps=>ps.length?ps.map(p=>`<b>${p}</b>`).join(', ').replace(/, ([^,]*)$/,' y $1'):'';

// El marco que señala una barra. Entre dos barras se desliza, no brinca.
const aro=(e,alturas,cx,w,B,foco=1)=>{
 if(e<0||foco<=0)return '';
 const i=Math.min(alturas.length-1,Math.floor(e)),f=e-i,j=Math.min(alturas.length-1,i+1),h=mezcla(alturas[i],alturas[j],f),alto=Math.max(Math.abs(h),3);
 return op(foco,rect(mezcla(cx(i),cx(j),f)-w/2-4,(h>=0?B-alto:B)-4,w+8,alto+8,'none',C.tinta,2,7));
};
// Barras de recompensa sobre una fila de estrategias. bien: las aceptadas, en dorado.
// Antes de crecer se ve su silueta, para que la gráfica no empiece vacía.
function barras(k,{L,R,B,A,tope,ancho:w,crece=1,bien=[],sombra=null,oSombra=1,elegida=-1,foco=1,t=15}){
 const paso=(R-L)/k.length,cx=i=>L+paso*(i+.5),alto=v=>Math.max(0,v)*(B-A)/tope,hs=k.map((v,i)=>alto(v)*fase(crece,i*.045,i*.045+.42)),falta=1-fase(crece,.8,1.05);
 let s='';
 for(const y of [0,25,50,75,100].filter(y=>y<=tope))s+=linea([[L,B-alto(y)],[R,B-alto(y)]],C.linea,1)+texto(L-9,B-alto(y)+5,y?'$'+y:'0',C.suave,13,'end');
 for(const [i,v] of k.entries()){
  const h=hs[i],b=bien[i]||0;
  s+=op(falta,rect(cx(i)-w/2,B-alto(v),w,alto(v),C.Qs,'none',0,4));
  if(sombra)s+=op(oSombra,rect(cx(i)-w/2,B-alto(sombra[i]),w,alto(sombra[i]),'none',C.suave,1.2,4,'stroke-dasharray="4 4"'));
  s+=rect(cx(i)-w/2,B-h,w,h,C.Q,'none',0,4,`opacity="${(.3+.7*b).toFixed(2)}"`);
  s+=op(1-b,texto(cx(i),B+22,i,C.suave,t))+op(b,punto(cx(i),B+17,t*.86,C.P)+fuerte(cx(i),B+17+t*.35,i,'#1e2230',t));
 }
 return {s:s+aro(elegida,hs,cx,w,B,foco)+linea([[L,B],[R,B]],C.suave,1.4),cx,alto};
}

// ---------- 7.1 Tres maneras de elegir ----------
const REGLAS=[
 (k,p)=>k.every(v=>v<=k[p]),
 (k,p,u)=>k[p]>=u,
 (k,p,u)=>k[p]>=u&&!k.some((v,d)=>d<p&&v>=u)
];
const acepta=(S)=>{const k=ganancias(Math.round(S.x)),r=cual(S.regla);return TODOS.filter(p=>REGLAS[r](k,p,Math.round(S.u)))};
const seleccion=escena({
 tam:[620,372],
 controles:[elige('regla','Regla',['La más alta','Que alcance','La más barata que alcance'],'Q'),barra('u','Lo que necesita ganar <span class="tQ">u</span>',0,110,1,'Q',pesos),barra('x','Costo por taza <span class="tX">x</span>',0,8,1,'X',pesos)],
 inicio:{crece:0,raya:0,regla:[1,0,0],u:60,x:2},libre:{crece:1.1,raya:1},cartel:1,
 // Cada vez que una barra entra o sale de las aceptadas, el dibujo se disuelve en el siguiente.
 salto:S=>[acepta(S).join()],
 pasos:[
  {ms:2300,a:{crece:u=>1.1*u}},
  {ms:1500,a:{raya:1}},
  {ms:1700,a:{regla:[0,1,0]}},
  {ms:1800,a:{u:85}},
  {ms:1900,a:{regla:[0,0,1],u:50}},
  {ms:2400,a:{regla:[1,0,0],x:6}}
 ],
 dibuja({crece,raya,regla,u,x}){
  const a=Math.floor(x),f=x-a,k0=ganancias(a),k1=ganancias(Math.min(8,a+1)),k=k0.map((v,i)=>mezcla(v,k1[i],f));
  const si=new Set(acepta({regla,u,x})),bien=TODOS.map(p=>si.has(p)?raya:0);
  const G={L:66,R:604,B:300,A:52,tope:110,ancho:27},{s,alto}=barras(k,{...G,crece,bien}),mx=Math.max(...k),n=mezcla(u,mx,regla[0]),Y=mezcla(38,G.B-alto(n),raya);
  let q=s+texto(G.L-52,32,'ganancia',C.grafito,15,'start')+letra(G.L+18,33,'q',C.Q,22,'start')+texto(330,358,'margen',C.grafito,15,'end')+letra(338,359,'p',C.P,22,'start');
  q+=op(raya,linea([[G.L,Y],[G.R,Y]],C.Q,2.2,'none','stroke-dasharray="8 6"')+op(regla[0],rotulo(G.R-4,Y-10,'lo más alto, '+pesos(Math.round(mx)),C.Qt,15,'end'))+op(1-regla[0],rotulo(G.R-4,Y-10,'necesita '+pesos(Math.round(u)),C.Qt,15,'end')));
  return [lamina('',q,{w:620,h:372,desc:'La ganancia que daría cada margen y las estrategias que acepta la regla'})];
 },
 lee(S){const ps=acepta(S),q=['argmax','suficiente','barato'][cual(S.regla)];return ps.length?`<code>${q}</code> acepta ${ps.length===1?'el margen':'los márgenes'} ${lista(ps)}.`:`<code>${q}</code> no acepta ningún margen. Con ese costo no hay ninguno que alcance.`},
 meta:S=>cual(S.regla)===1&&acepta(S).length===2
});

// ---------- 7.2 Un lente encima de los cables verticales ----------
const LEYES=[(p,q)=>q,(p,q)=>q*.75,(p,q)=>p>5?q-20:q];
const K=ganancias(2),dinero=v=>Number.isInteger(+v.toFixed(2))?pesos(v):'$'+v.toFixed(2);
const reparam=escena({
 forma:'dos',tam:[[420,380],[420,380]],
 controles:[elige('ley','Lente de arriba',['Ninguno','Impuesto de 25 %','Multa si pasa de $5'],'Q'),barra('p','Margen <span class="tP">p′</span>',0,12,1,'P',pesos)],
 inicio:{foco:0,pone:0,t:0,ley:[0,0,1],p:6,ve:0},libre:{foco:0,pone:1,t:4.6,ve:1},cartel:3,ajuste:{ve:1},
 salto:({ley})=>[Math.max(...ley)>.999],
 accion:{nombre:'Correr',clave:'t',de:0,hasta:4.6,ms:3800,sola:true},
 pasos:[
  {ms:1300,a:{foco:1}},
  {ms:1400,a:{pone:1,foco:0}},
  {ms:1700,a:{t:2}},
  {ms:2300,a:{t:4.6}},
  {ms:1700,a:{ve:1,p:5}},
  {ms:1900,a:{ley:[0,1,0],p:6}}
 ],
 dibuja({foco,pone,t,ley,p,ve}){
  const e=Math.round(p),q=K[e],v=ley.reduce((s,w,i)=>s+w*LEYES[i](e,q),0),cobra=Math.max(...ley)>.999?dinero(v):pesos(Math.round(v)),z=cual(ley),dy=(1-pone)*-60;
  const bx=136,bw=148,by=248,bh=88,lx=126,lw=168,ly=106,lh=66,xp=180,xq=240,nada=ley[0];
  const [ab,ar]=corriente(t,[
   {T:'P',ps:[[xp,36],[xp,ly]],a:0,b:.9,v:pesos(e)},{T:'P',ps:[[xp,ly+lh],[xp,by]],a:1.1,b:2,v:pesos(e)},
   {T:'Q',ps:[[xq,by],[xq,ly+lh]],a:2.4,b:3.2,v:pesos(q)},{T:'Q',ps:[[xq,ly],[xq,36]],a:3.5,b:4.4,v:cobra}]);
  let s=caja(bx,by,bw,bh,{letra:'A',brillo:Math.max(pulso(t,2,2.45),foco*.8),color:foco>.01?'P':'Q'})
   +cable('X',[[54,by+26],[bx,by+26]],{g:2.4})+cable('S',[[bx,by+62],[54,by+62]],{g:2.4})+cable('Y',[[bx+bw,by+26],[366,by+26]],{g:2.4})+cable('R',[[366,by+62],[bx+bw,by+62]],{g:2.4})
   +letra(36,by+33,'X',C.X,22)+letra(36,by+69,'S',C.S,22)+letra(384,by+33,'Y',C.Y,22)+letra(384,by+69,'R',C.R,22);
  // Antes de poner el lente, los dos cables de 𝒜 llegan solos.
  s+=op(1-pone,cable('P',[[xp,150],[xp,by]],{g:3+2*foco})+cable('Q',[[xq,by],[xq,150]],{g:3+2*foco}));
  s+=op(pone,mover(0,dy,op(1-nada,caja(lx,ly,lw,lh,{nombre:['','Impuesto','Multa'][z],sub:['','de cada $4 se queda $1','−$20 si pasa de $5'][z],brillo:pulso(t,3.2,3.6),color:'Q',t:17}))+op(nada,linea([[xp,ly],[xp,ly+lh]],C.P,3)+linea([[xq,ly],[xq,ly+lh]],C.Q,3)))+ab);
  s+=letra(xp-26,by-22,'P',C.P,24)+letra(xq+26,by-22,'Q',C.Q,24)+op(pone,letra(xp-28,66,'P′',C.P,24)+letra(xq+30,66,'Q′',C.Q,24));
  s+=op(fase(t,4.32,4.5),valor(xp,22,pesos(e),'P')+valor(xq+6,22,cobra,'Q'));
  s+=op(fase(t,3.12,3.28)*(1-nada),valor(xq+74,by-28,pesos(q),'Q',{t:14}));
  // Derecha: lo que ve el jugador después de poner el lente.
  const kk=K.map((w,i)=>ley.reduce((a,l,j)=>a+l*LEYES[j](i,w),0)),kv=K.map((w,i)=>mezcla(w,kk[i],ve)),cima=v=>{const m=Math.max(...v);return v.map(w=>m-w<1e-9?1:0)},b0=cima(K),porLey=LEYES.map(f=>cima(K.map((w,i)=>f(i,w)))),b1=K.map((_,i)=>ley.reduce((a,l,j)=>a+l*porLey[j][i],0)),puesto=ve*(1-nada);
  const G={L:52,R:410,B:304,A:66,tope:88,ancho:19},b=barras(kv,{...G,bien:b0.map((w,i)=>mezcla(w,b1[i],ve)),sombra:K,oSombra:ve,elegida:p,foco:ve,t:14});
  const D=b.s+op(1-puesto,texto(210,30,'sin el lente',C.grafito,15))+op(puesto,texto(210,30,'con el lente puesto',C.grafito,15))+texto(214,362,'margen',C.grafito,15,'end')+op(1-ve,letra(222,363,'p',C.P,21,'start'))+op(ve,letra(222,363,'p′',C.P,21,'start'));
  return [lamina('',s+ar,{w:420,h:380,desc:'Un lente conectado a los cables de estrategia y recompensa'}),lamina('',D,{w:420,h:380,desc:'La recompensa de cada margen antes y después'})];
 },
 lee({ley,p}){const e=Math.round(p),z=cual(ley),k=K.map((q,i)=>LEYES[z](i,q)),m=k.indexOf(Math.max(...k));return `Con margen ${pesos(e)} la recompensa pasa de ${pesos(K[e])} a <b>${dinero(k[e])}</b>. Lo mejor sería cobrar <b>${pesos(m)}</b>.`},
 meta:({ley,p})=>{const e=Math.round(p);return cual(ley)===2&&e>6&&LEYES[2](e,K[e])>50}
});

// ---------- 7.3 Producto de Nash ----------
const JUEGOS=[
 {nombre:'Dilema',M:DILEMA,ops:ACC},
 {nombre:'Tacos o pizza',M:[[[2,1],[0,0]],[[0,0],[1,2]]],ops:['tacos','pizza']},
 {nombre:'Águila o sol',M:[[[1,-1],[-1,1]],[[-1,1],[1,-1]]],ops:['águila','sol']}
];
const NASH="nash e e' k (p, p') =\n  e  (\\d -> fst (k (d, p'))) p &&\n  e' (\\d -> snd (k (p, d))) p'";
const nash=escena({
 forma:'con-codigo',tam:[[430,276,22],[430,276]],
 controles:[elige('g','Juego',JUEGOS.map(j=>j.nombre),'R'),elige('a1','<span class="tP">p</span>',['la primera','la segunda'],'P'),elige('a2','<span class="tP">p′</span>',['la primera','la segunda'],'P')],
 inicio:{g:[1,0,0],a1:[1,0],a2:[1,0],prueba:0,f1:0,f2:0,on:[0,0,0],verde:0},libre:{prueba:1,f1:1,f2:1,on:[0,1,1],verde:0},cartel:3,
 zonas:celdas(112,70,146,92,['la primera','la segunda']),
 pasos:[
  {ms:1100,a:{prueba:1,on:[1,0,0]},ventana:{on:[0,.3]}},
  {ms:1500,a:{f1:1,on:[0,1,0]}},
  {ms:1500,a:{f1:.25,f2:1,on:[0,0,1]}},
  {ms:1900,a:{a1:[0,1],a2:[0,1],f1:1,f2:1,on:[0,1,1]}},
  {ms:2200,a:{g:[0,1,0],verde:1}},
  {ms:2600,a:{g:[0,0,1],a1:u=>u<.5?[0,1]:[1,0],a2:()=>[0,1]}}
 ],
 dibuja({g,a1,a2,prueba,f1,f2,on,verde}){
  const z=cual(g),i=cual(a1),j=cual(a2),[b1,b2]=quietos(JUEGOS[z].M,i,j);
  const T=JUEGOS.map((J,q)=>op(g[q],tabla(J.M,{a1:a1.map(v=>v*prueba),a2:a2.map(v=>v*prueba),f1:a2.map(v=>v*f1),f2:a1.map(v=>v*f2),raya:1,verde:verde*g[q],filas:J.ops,cols:J.ops,color:'P'}))).join('');
  // El veredicto de cada quien, debajo de la tabla.
  const dice=(x,n,b,o)=>op(o,(b?si:no)(x,277,11)+letra(x+20,283,n,C.grafito,18,'start')+texto(x+42,282,b?'se queda':'cambiaría',C.tinta,15,'start'));
  return [lamina('',T+dice(130,'J_1',b1,Math.max(on[1],on[2]))+dice(276,'J_2',b2,on[2]),{w:430,h:276,y:22,desc:'Tabla de pagos con la comparación de cada persona'}),ventana(NASH,{titulo:'Juegos.hs',activa:on.map((v,q)=>v>.5?q+1:0).filter(Boolean),tenue:true})];
 },
 lee({g,a1,a2}){const J=JUEGOS[cual(g)],i=cual(a1),j=cual(a2),[b1,b2]=quietos(J.M,i,j);return `<code>(${J.ops[i]}, ${J.ops[j]})</code> ${b1&&b2?'pasa las dos revisiones. Es un <b>equilibrio de Nash</b>.':b1||b2?`no pasa. La ${b1?'segunda':'primera'} persona preferiría cambiar.`:'no pasa. Las dos personas preferirían cambiar.'}`},
 meta:({g,a1,a2})=>{const M=JUEGOS[cual(g)].M,i=cual(a1),j=cual(a2);return quietos(M,i,j).every(Boolean)&&M[i][j][1]>M[i][j][0]}
});

// ---------- 7.4 El motor: una lista entra, los equilibrios salen ----------
const motor=escena({
 tam:[680,292,14],
 controles:[elige('g','Juego',JUEGOS.map(j=>j.nombre),'R')],
 inicio:{g:[1,0,0],filas:0,t:0,fn:0},libre:{filas:1,t:4,fn:1},cartel:3,
 accion:{nombre:'Probar los cuatro',clave:'t',de:0,hasta:4,ms:6400,sola:'entera'},
 pasos:[
  {ms:1200,a:{filas:1}},
  {ms:1600,a:{t:.54},parejo:1},
  {ms:1700,a:{t:1,fn:1},parejo:1,ventana:{fn:[0,.4]}},
  {ms:5200,a:{t:4},parejo:1},
  {ms:6400,a:{g:[0,1,0],t:u=>u<.12?0:4*(u-.12)/.88},ventana:{g:[0,.1]}}
 ],
 dibuja({g,filas,t,fn}){
  const z=cual(g),J=JUEGOS[z],P=[0,1,2,3].map(n=>[n>>1,n%2]),nom=([i,j])=>J.ops[i]+', '+J.ops[j],yy=n=>86+n*62,cy=179,lx=88,rx=590;
  const v=t%1,ax=226,aw=126,ex=424,ew=80;
  let s=codigo(lx,44,'estrategias',C.tinta,15)+codigo(ax+aw/2,44,'arena',C.tinta,15)+codigo(ex+ew/2,44,'acepta',C.tinta,15)+codigo(rx,44,'equilibrios',C.tinta,15);
  s+=cable('P',[[186,cy],[ax+8,cy]],{g:2.4})+cable('Q',[[ax+aw-8,cy],[ex,cy]],{g:2.4})+cable('P',[[ex+ew,cy],[ex+ew+22,cy]],{g:2.4});
  s+=op(fn,cable('Q',[[ax+aw/2,cy-44],[ax+aw/2,82],[ex+ew/2,82],[ex+ew/2,cy-44]],{g:2.4,guion:'7 6'})+rotulo((ax+aw/2+ex+ew/2)/2,77,'k, la tabla completa',C.Qt,14));
  s+=dosPuntas(ax,cy-40,aw,80,30,{brillo:pulso(v,.26,.4,.1),color:'Q'})+letra(ax+aw/2,cy+11,'G',C.tinta,34);
  s+=caja(ex,cy-40,ew,80,{brillo:pulso(v,.6,.8,.1),color:'P'})+letra(ex+ew/2,cy+12,'ε',C.tinta,38);
  // La lista de la izquierda se va tachando y la de la derecha se va llenando.
  // Cada perfil lleva su propio avance u: sale de la lista, pasa por la arena y por la selección, y se queda o se descarta.
  let salidas=0,arriba='';
  for(const [m,p] of P.entries()){
   const o=fase(filas,m*.16,m*.16+.5),[a,b]=J.M[p[0]][p[1]],bien=quietos(J.M,...p).every(Boolean),u=entre(t-m),f=nom(p),lugar=yy(salidas)+31;
   s+=op(asoma(o)*mezcla(mezcla(1,.22,fase(u,0,.12)),bien?.55:.3,fase(u,.8,1)),ficha(lx,yy(m),f,'P',{t:14,sombra:false}))+op(fase(u,.84,1),(bien?si:no)(173,yy(m),9));
   if(u>0&&u<.32){const w=suave(u/.3);arriba+=op(1-fase(u,.24,.31),ficha(mezcla(lx,ax+26,w),mezcla(yy(m),cy,w),f,'P',{t:14,e:1-.3*fase(u,.18,.31),sombra:u>.03}))}
   if(u>.36&&u<.68){const w=suave((u-.4)/.26);arriba+=op(fase(u,.36,.43)*(1-fase(u,.61,.68)),ficha(mezcla(ax+aw-6,ex+10,w),cy,`${cifra(a)}, ${cifra(b)}`,'Q',{t:14}))}
   if(u>.72&&u<1){const w=suave((u-.76)/.24);arriba+=bien?op(fase(u,.72,.8),ficha(mezcla(ex+ew,rx,w),mezcla(cy,lugar,w),f,'P',{t:14,sombra:u<.96})):op(fase(u,.72,.8)*(1-fase(u,.88,1)),no(mezcla(ex+ew+4,ex+ew+40,w),cy,13))}
   if(bien&&u>=1)s+=ficha(rx,lugar,f,'P',{t:14,sombra:false});
   if(bien)salidas++;
  }
  if(!salidas)s+=op(fase(t,3.9,4),texto(rx,cy+5,'ninguno',C.grafito,16));
  s+=texto(ax+aw/2,cy+64,'calcula los pagos',C.grafito,14)+texto(ex+ew/2,cy+64,'revisa desviaciones',C.grafito,14);
  return [lamina('',s+arriba,{w:680,h:292,y:14,desc:'Cada perfil de estrategias pasa por la arena y por la función de selección'})];
 },
 lee({g}){const J=JUEGOS[cual(g)],e=[0,1,2,3].map(n=>[n>>1,n%2]).filter(p=>quietos(J.M,...p).every(Boolean));return e.length?`De cuatro perfiles ${e.length===1?'queda uno':'quedan dos'}, ${e.map(p=>`<code>(${p.map(q=>J.ops[q]).join(', ')})</code>`).join(' y ')}.`:'De cuatro perfiles no queda ninguno. En todos hay alguien que preferiría cambiar.'},
 meta:({g})=>cual(g)===2
});

return {ganancias,aro,barras,REGLAS,seleccion,LEYES,reparam,JUEGOS,nash,motor};
})();
const m_curso_componentes_escenas_mas_js=(()=>{
// Capítulo 8. Las mismas piezas en otros juegos: observar, negociar precios, clasificar dilemas y aprender.
const {C,lamina,caja,corriente,cable,texto,fuerte,rotulo,letra,codigo,op,fase,pulso,turno,sale,cual,mezcla,entre,rect,punto,linea,si,ficha,valor,barra,elige,cifra,pesos,puntaDer,veces,junta,ejes,mover}=m_curso_componentes_dibujo_js;
const {escena}=m_curso_componentes_guion_js;
const {tabla,nombre,equilibrios,demanda,seVenden}=m_curso_componentes_escenas_comun_js;

// ---------- 8.1 La segunda persona ve antes de decidir ----------
const COMIDA=['tacos','pizza'];
const CENA=[[[2,1],[0,0]],[[0,0],[1,2]]];
// Una estrategia de la segunda persona dice qué hace si ve tacos y qué hace si ve pizza.
const PLANES=[{n:['siempre','tacos'],f:[0,0]},{n:['imitar',''],f:[0,1]},{n:['lo','contrario'],f:[1,0]},{n:['siempre','pizza'],f:[1,1]}];
const pagoPlan=(i,k)=>CENA[i][PLANES[k].f[i]];
const nashPlan=(i,k)=>pagoPlan(i,k)[0]>=pagoPlan(1-i,k)[0]&&PLANES.every((_,d)=>pagoPlan(i,d)[1]<=pagoPlan(i,k)[1]);
const creible=k=>[0,1].every(i=>pagoPlan(i,k)[1]===Math.max(...CENA[i].map(v=>v[1])));
const RX=78,RY=92,RW=88,RH=78;
const observa=escena({
 forma:'dos',tam:[[450,330],[450,330]],
 controles:[elige('a','Primera persona <span class="tP">p</span>',COMIDA,'P'),elige('k','Plan de la segunda <span class="tP">p′</span>',PLANES.map(p=>p.n.join(' ').trim()),'P')],
 inicio:{a:[1,0],k:[0,1,0,0],t:0,tab:0,eq:0,cred:0},libre:{t:5.2,tab:1,eq:1,cred:1},cartel:3,
 accion:{nombre:'Servir la cena',clave:'t',de:0,hasta:5.2,ms:5400,sola:true},
 zonas:S=>veces(8,n=>({panel:1,x:RX+RW*(n%4)+3,y:RY+RH*(n>>2)+3,w:RW-6,h:RH-6,nombre:`Primera persona ${COMIDA[n>>2]}, segunda ${PLANES[n%4].n.join(' ').trim()}`,puesta:S.a[n>>2]>.5&&S.k[n%4]>.5,parche:{a:[1-(n>>2),n>>2],k:veces(4,q=>q===n%4?1:0)}})),
 pasos:[
  {ms:2000,a:{t:1.75}},
  {ms:2300,a:{tab:1,k:u=>{const n=Math.min(4,Math.floor(u*5));return veces(4,i=>i===[0,1,2,3,1][n]?1:0)}}},
  {ms:3500,a:{t:5.2}},
  {ms:1700,a:{eq:1}},
  {ms:2300,a:{k:[0,0,0,1],a:[0,1]}},
  {ms:1800,a:{cred:1,k:[0,1,0,0],a:[1,0]}}
 ],
 dibuja({a,k,t,tab,eq,cred}){
  const i=cual(a),n=cual(k),b=PLANES[n].f[i],[q1,q2]=pagoPlan(i,n),y0=136,h=96,x1=38,x2=176,ux=332,w=84;
  const [ab,ar]=corriente(t,[
   {T:'P',ps:[[x1+26,44],[x1+26,y0]],a:0,b:.6,v:COMIDA[i]},{T:'P',ps:[[x2+26,44],[x2+26,y0]],a:1,b:1.5},
   {T:'Y',ps:[[x1+w,y0+30],[x2,y0+30]],a:.8,b:1.5,v:COMIDA[i]},
   {T:'Z',ps:[[x2+w,y0+18],[ux,y0+18]],a:1.8,b:2.5,v:COMIDA[i]},{T:'Z',ps:[[x2+w,y0+40],[ux,y0+40]],a:1.8,b:2.5,v:COMIDA[b]},
   {T:'T',ps:[[ux,y0+78],[x2+w,y0+78]],a:2.8,b:3.5,v:`${q1}, ${q2}`},
   {T:'Q',ps:[[x2+60,y0],[x2+60,44]],a:3.6,b:4.2,v:q2},{T:'R',ps:[[x2,y0+68],[x1+w,y0+68]],a:3.7,b:4.3,v:q1},
   {T:'Q',ps:[[x1+60,y0],[x1+60,44]],a:4.4,b:5,v:q1}].map(q=>({...q,t:14})));
  let s=caja(x1,y0,w,h,{brillo:Math.max(pulso(t,.6,.85),pulso(t,4.3,4.6)),color:t<3?'Y':'Q'})+letra(x1+w/2,y0+h/2+11,'J_1',C.tinta,32)
   +caja(x2,y0,w,h,{brillo:Math.max(pulso(t,1.5,2),pulso(t,3.5,3.8)),color:t<3?'Z':'Q'})+letra(x2+w/2,y0+h/2+11,'J_2',C.tinta,32)
   +puntaDer(ux,y0-4,86,h+8,30,{brillo:pulso(t,2.5,2.85),color:'T'})+letra(ux+36,y0+h/2+11,'U',C.tinta,32)+ab;
  s+=letra(x1+6,58,'p',C.P,22)+letra(x1+82,58,'q',C.Q,22)+letra(x2+4,58,'p′',C.P,22)+letra(x2+84,58,'q′',C.Q,22);
  // El plan completo se escribe encima de su cable: una respuesta para cada cosa que pueda ver.
  s+=op(tab,junta(2,v=>{const Y=262+v*28,on=v===i;return op(on?1:.5,ficha(x2-10,Y,COMIDA[v],'Y',{t:14,sombra:false})+cable('N',[[x2+24,Y],[x2+54,Y]],{g:1.8,color:C.grafito})+ficha(x2+88,Y,COMIDA[PLANES[n].f[v]],'Z',{t:14,sombra:false}))})+texto(x2-54,267,'si ve',C.grafito,15,'end')+texto(x2-54,295,'si ve',C.grafito,15,'end'));
  s+=op(fase(t,4.12,4.28),valor(x2+60,30,q2,'Q'))+op(fase(t,4.92,5.1),valor(x1+60,30,q1,'Q'));
  let D='';
  for(const [c,p] of PLANES.entries()){const X=RX+RW*(c+.5),r=(y,s)=>nombre(X,y,s,C.Pt,k[c],'middle',15);D+=p.n[1]?r(58,p.n[0])+r(77,p.n[1]):r(70,p.n[0])}
  for(let r=0;r<2;r++){
   D+=nombre(RX-14,RY+RH*(r+.5)+5,COMIDA[r],C.Pt,a[r],'end',15);
   for(let c=0;c<4;c++){
    const x=RX+RW*c+3,y=RY+RH*r+3,[u,v]=pagoPlan(r,c),N=nashPlan(r,c),K=N&&creible(c);
    D+=rect(x,y,RW-6,RH-6,C.caja,C.linea,1.4,8);
    if(N)D+=op(eq,op(1-cred*(K?0:.75),rect(x,y,RW-6,RH-6,C.Ss,C.S,2.6,8)));
    D+=op(a[r]*k[c],rect(x,y,RW-6,RH-6,'none',C.P,3.4,8));
    D+=fuerte(x+(RW-6)/2,y+(RH-6)/2+7,`${u}, ${v}`,C.Rt,19);
    if(K)D+=op(cred,si(x+RW-18,y+13,9));
   }
  }
  D+=op(eq*(1-cred),fuerte(RX+RW*2,276,'Tres equilibrios de Nash',C.St,16))+op(eq*cred,fuerte(RX+RW*2,276,'Solo este plan se cumpliría de verdad',C.St,16));
  return [lamina('',s+ar,{w:450,h:330,desc:'La segunda persona recibe la jugada de la primera y responde con su plan'}),lamina('',op(.14+.86*tab,D),{w:450,h:330,desc:'Tabla con las dos jugadas de la primera persona y los cuatro planes de la segunda'})];
 },
 lee({a,k}){const i=cual(a),n=cual(k),[u,v]=pagoPlan(i,n),N=nashPlan(i,n);return `Cenan ${COMIDA[i]} y ${COMIDA[PLANES[n].f[i]]}. Pagos <b>${u}</b> y <b>${v}</b>. ${N?(creible(n)?'Es un equilibrio, y el plan se cumpliría en los dos casos.':'Es un equilibrio, aunque el plan promete algo que no le convendría cumplir.'):'No es un equilibrio.'}`},
 meta:({a,k})=>cual(a)===1&&nashPlan(1,cual(k))
});

// ---------- 8.2 Dos márgenes sobre el mismo café ----------
const COSTO=2;
const cuentas=(p,q)=>{const z=COSTO+p+q,t=demanda(z);return {z,t,a:p*t,b:q*t}};
const mejor=o=>{let m=0;for(let d=0;d<=10;d++)if(cuentas(d,o).a>cuentas(m,o).a)m=d;return m};
const MR=veces(11,mejor);
// La mejor respuesta a un margen que se está moviendo, para que las flechas se estiren y se encojan sin saltos.
const responde=o=>{const v=entre(o,0,10),i=Math.min(9,Math.floor(v));return mezcla(MR[i],MR[i+1],v-i)};
const cadenaPrecios=escena({
 forma:'dos',tam:[[430,370],[430,370]],
 controles:[barra('p','Margen del tostador <span class="tP">p</span>',0,10,1,'P',pesos),barra('q','Margen de la cafetería <span class="tP">p′</span>',0,10,1,'P',pesos)],
 inicio:{p:3,q:3,arma:0,mover:0,ra:0,rb:0,eq:0,dueno:0},libre:{arma:1,mover:1,ra:1,rb:1,eq:1,dueno:0},cartel:3,
 pasos:[
  {ms:2800,a:{arma:u=>u}},
  {ms:1400,a:{mover:u=>u}},
  {ms:3400,a:{ra:u=>entre(u*2-1),rb:u=>entre(u*2)}},
  {ms:1700,a:{p:4,q:4,eq:1}},
  {ms:1700,a:{p:6,q:3}},
  {ms:1900,a:{p:3,q:3,dueno:1,mover:0}}
 ],
 asas:[{panel:1,tipo:'P',nombre:'Punto con los dos márgenes',donde:S=>[62+Math.max(0,Math.min(10,S.p))*33,316-Math.max(0,Math.min(10,S.q))*26],pon:(S,x,y)=>({p:entre((x-62)/33,0,10),q:entre((316-y)/26,0,10)}),tecla:(S,a,b)=>({p:entre(Math.round(S.p)+a,0,10),q:entre(Math.round(S.q)+b,0,10)})}],
 dibuja({p,q,arma,mover,ra,rb,eq,dueno}){
  const P=Math.round(p),Q=Math.round(q),R=cuentas(P,Q),e=14.4,x0=52,venden=Math.max(0,29-2*(COSTO+p+q)),ga=p*venden,gb=q*venden;
  // El precio es una barra hecha de tres pedazos que se van sumando.
  const f1=fase(arma,0,.2),f2=fase(arma,.16,.38),f3=fase(arma,.34,.56),f4=fase(arma,.5,.64),f5=entre((arma-.58)/.3),f6=fase(arma,.74,1);
  const xs=[x0,x0+COSTO*e,x0+(COSTO+p)*e,x0+(COSTO+p+q)*e],y=70,h=44,hueco=op(1-f4,rect(x0,y,(COSTO+p+q)*e,h,C.niebla,C.linea,1.2,5));
  let s=texto(x0,y-16,'precio de una taza',C.grafito,15,'start')+hueco+rect(xs[0],y,COSTO*e*f1,h,C.X,C.lamina,2,5)+rect(xs[1],y,p*e*f2,h,C.P,C.lamina,2,5)+rect(xs[2],y,q*e*f3,h,C.P,C.lamina,2,5,'opacity=".62"');
  s+=op(f1*2-1,fuerte((xs[0]+xs[1])/2,y+28,'$2',C.sobre,14))+op(Math.min(f2*2-1,(p-1)*3),fuerte((xs[1]+xs[2])/2,y+28,pesos(P),'#1e2230',14))+op(Math.min(f3*2-1,(q-1)*3),fuerte((xs[2]+xs[3])/2,y+28,pesos(Q),'#1e2230',14))+op(f4,valor(xs[3]+32,y+h/2,pesos(R.z),'Z',{t:17}));
  s+=[['X','costo',0,1],['P','tostador',66,1],['P','cafetería',154,.62]].map(([T,n,dx,o])=>rect(x0+dx,y+h+9,11,11,C[T],'none',0,3,`opacity="${o}"`)+texto(x0+dx+16,y+h+19,n,C.grafito,14,'start')).join('');
  // Las tazas vendidas, una por una.
  s+=`<text x="${x0}" y="168" fill="${C.grafito}" font-size="15">tazas vendidas <tspan fill="${C.Tt}" font-weight="650" opacity="${entre(f5*3).toFixed(2)}">${Math.round(venden)}</tspan></text>`+junta(25,i=>{const X=x0+7+(i%25)*13.4,on=op(entre(Math.min(venden,f5*26)-i),punto(X,186,5,C.T));return punto(X,186,5,C.niebla,C.linea,1)+on});
  const br=(y,n,v,o=1)=>{const w=Math.min(300,v*3.4)*f6;return texto(x0,y-9,n,C.grafito,15,'start')+rect(x0,y,300,24,C.niebla,'none',0,5)+rect(x0,y,Math.max(3*f6,w),24,C.Q,'none',0,5,`opacity="${o}"`)+op(f6*2-1,fuerte(x0+Math.max(3,w)+10,y+17.5,pesos(Math.round(v)),C.Qt,16,'start'))};
  s+=op(1-dueno,br(232,'gana el tostador',ga)+br(286,'gana la cafetería',gb,.75)+op(f6,texto(x0,340,`entre los dos, ${pesos(Math.round(ga+gb))}`,C.grafito,15,'start')))+op(dueno,br(240,'gana la dueña de los dos negocios',ga+gb)+texto(x0,300,'Es más de lo que juntan por separado',C.tinta,15,'start')+texto(x0,321,'y la taza sale más barata.',C.tinta,15,'start'));
  // Plano de estrategias.
  const X=v=>62+v*33,Y=v=>316-v*26;let D='';
  for(let i=0;i<=10;i++)D+=linea([[X(i),Y(0)],[X(i),Y(10)]],C.linea,.8)+linea([[X(0),Y(i)],[X(10),Y(i)]],C.linea,.8)+(i%2?'':texto(X(i),Y(0)+20,i,C.suave,14)+texto(X(0)-10,Y(i)+5,i,C.suave,14,'end'));
  D+=texto(X(5)-6,358,'margen del tostador',C.grafito,15)+letra(X(5)+78,359,'p',C.P,21)+texto(X(0)-34,30,'margen de la cafetería',C.grafito,15,'start')+letra(X(0)+128,31,'p′',C.P,21);
  // Las líneas de respuesta se trazan de un punto al siguiente.
  const clave=(y,n,dentro,borde,w,raya='')=>linea([[232,y-5],[264,y-5]],C.P,2.4,'none',raya)+punto(248,y-5,5.4,dentro,borde,w)+rotulo(272,y,n,C.Pt,14,'start');
  const curva=(u,lugar,dentro,borde,w,raya)=>{const v=u*10.6,n=Math.min(10,Math.floor(v)),ps=veces(n+1,lugar);if(n<10){const a=lugar(n),b=lugar(n+1),f=v-n;ps.push([mezcla(a[0],b[0],f),mezcla(a[1],b[1],f)])}return u<=0?'':linea(ps,C.P,2.4,'none',raya)+junta(11,i=>{const r=entre((v-i)*2.2+.2);return r>0?punto(...lugar(i),5.4*r,dentro,borde,w):''})};
  D+=curva(rb,i=>[X(i),Y(MR[i])],C.P,C.lamina,1.5,'')+op(rb*4,clave(18,'responde la cafetería',C.P,C.lamina,1.5));
  D+=curva(ra,i=>[X(MR[i]),Y(i)],C.lamina,C.P,2.4,'stroke-dasharray="7 5"')+op(ra*4,clave(38,'responde el tostador',C.lamina,C.P,2.4,'stroke-dasharray="7 5"'));
  D+=op(dueno,linea([[X(0),Y(6)],[X(6),Y(0)]],C.S,7,'none','opacity=".35"')+rotulo(X(.3),Y(.7),'los márgenes suman $6',C.St,14,'start'));
  D+=op(eq*(1-dueno),punto(X(4),Y(4),13,'none',C.S,3));
  const bp=responde(q),bq=responde(p),largo=sale(mover),tira=(d,ps)=>op(mover*4*entre(Math.abs(d)*2-.2),cable('P',ps,{g:3.4}));
  D+=tira((bp-p)*largo,[[X(p),Y(q)],[X(mezcla(p,bp,largo)),Y(q)]])+tira((bq-q)*largo,[[X(p),Y(q)],[X(p),Y(mezcla(q,bq,largo))]]);
  D+=op(.4+.6*f1,punto(X(p),Y(q),9,C.P,C.tinta,2.4));
  return [lamina('',s,{w:430,h:370,desc:'El precio de la taza se reparte entre costo y dos márgenes'}),lamina('',D,{w:430,h:370,desc:'Plano con el margen de cada negocio y sus mejores respuestas'})];
 },
 lee({p,q}){const P=Math.round(p),Q=Math.round(q),R=cuentas(P,Q),a=mejor(Q),b=mejor(P);return `A ${pesos(R.z)} la taza ${seVenden(R.t)}. ${a===P&&b===Q?'Nadie gana más si cambia por su cuenta.':[a===P?'':`Al tostador le convendría ${pesos(a)}.`,b===Q?'':`A la cafetería le convendría ${pesos(b)}.`].filter(Boolean).join(' ')}`},
 meta:({p,q})=>Math.round(p)===2&&Math.round(q)===mejor(2)
});

// ---------- 8.3 El vecindario del dilema ----------
const COOP=['coopera','traiciona'];
const vecino=(t,s)=>[[[2,2],[s,t]],[[t,s],[0,0]]];
const zonaDe=(t,s)=>t===2||s===0?'frontera':t>2?(s<0?'dilema':'gallina'):(s<0?'ciervo':'armonía');
const NOMBRE={dilema:'el dilema del prisionero',gallina:'el juego de la gallina',ciervo:'la caza del ciervo','armonía':'la armonía',frontera:'una frontera'};
const vecindario=escena({
 forma:'dos',tam:[[430,370],[430,370]],
 controles:[barra('t','Tentación de traicionar',0,4,1,'R',v=>cifra(v)),barra('s','Pago de quien coopera solo',-2,2,1,'R',v=>cifra(v))],
 inicio:{t:4,s:-2,guia:0,m:0,eq:0},libre:{guia:1,m:1,eq:1},cartel:2,
 // Los números de la tabla son enteros: al cambiar uno, la tabla se disuelve en la siguiente.
 salto:({t,s})=>['',Math.round(t)+','+Math.round(s)],
 pasos:[
  // Primero se mueve un pago y luego el otro.
  {ms:3800,a:{guia:u=>u,t:u=>4-1.3*Math.sin(Math.PI*entre(u/.5))**2,s:u=>-2+1.3*Math.sin(Math.PI*entre((u-.5)/.5))**2}},
  {ms:1500,a:{m:1,eq:1}},
  {ms:1900,a:{t:1,s:-2}},
  {ms:1900,a:{t:3,s:1}},
  {ms:1700,a:{t:1,s:1}}
 ],
 asas:[{panel:0,tipo:'R',nombre:'Punto del juego',donde:S=>[74+S.t*80,176-S.s*66],pon:(S,x,y)=>({t:entre((x-74)/80,0,4),s:entre((176-y)/66,-2,2)}),tecla:(S,a,b)=>({t:entre(Math.round(S.t)+a,0,4),s:entre(Math.round(S.s)+b,-2,2)})}],
 dibuja({t,s,guia,m,eq}){
  const X=v=>74+v*80,Y=v=>176-v*66,Tn=Math.round(t),Sn=Math.round(s),z=zonaDe(Tn,Sn);
  const Z=[['ciervo',0,2,-2,0,'Z'],['dilema',2,4,-2,0,'Q'],['armonía',0,2,0,2,'S'],['gallina',2,4,0,2,'P']],LEMA={ciervo:'caza del ciervo',dilema:'dilema',['armonía']:'armonía',gallina:'gallina'};
  let A='';
  for(const [n,a,b,c,d,T] of Z){const on=(a?entre(t-2):entre(2-t))*(d?entre(s):entre(-s)),R=[X(a)+2,Y(d)+2,X(b)-X(a)-4,Y(c)-Y(d)-4];A+=op(m,rect(...R,C[T+'s'],'none',0,8)+op(on,rect(...R,'none',C[T],2.4,8))+fuerte((X(a)+X(b))/2,(Y(c)+Y(d))/2+(d>0?-26:36),LEMA[n],C[T+'t'],17))}
  for(let i=0;i<=4;i++)for(let j=-2;j<=2;j++)A+=punto(X(i),Y(j),2.6,C.suave);
  A+=linea([[X(0),Y(-2)+14],[X(4),Y(-2)+14]],C.suave,1.2)+linea([[X(0)-14,Y(-2)],[X(0)-14,Y(2)]],C.suave,1.2);
  for(let i=0;i<=4;i++)A+=texto(X(i),Y(-2)+33,i,C.suave,14);for(let j=-2;j<=2;j++)A+=texto(X(0)-22,Y(j)+5,cifra(j),C.suave,14,'end');
  const g1=turno(guia,0,2),g2=turno(guia,1,2),eje=(x,y,n,g,ancla)=>op(1-g,texto(x,y,n,C.grafito,15,ancla))+op(g,texto(x,y,n,C.Rt,15,ancla,'font-weight="650"'));
  A+=eje(X(2),Y(-2)+54,'tentación de traicionar',g1,'middle')+eje(X(0)-42,24,'pago de quien coopera solo',g2,'start')+op(g1,linea([[X(0),Y(-2)+14],[X(4),Y(-2)+14]],C.R,3))+op(g2,linea([[X(0)-14,Y(-2)],[X(0)-14,Y(2)]],C.R,3));
  A+=punto(X(t),Y(s),11,C.R,C.tinta,2.4);
  const M=vecino(Tn,Sn),q=equilibrios(M);
  const B=tabla(M,{x:124,y:86,w:140,h:88,filas:COOP,cols:COOP,a1:[.0,.0],a2:[0,0],f1:[1,1],f2:[1,1],raya:0,verde:eq,color:'Y'})+op(m,fuerte(215,38,z==='frontera'?'En la frontera':NOMBRE[z][0].toUpperCase()+NOMBRE[z].slice(1),C.tinta,18))+op(eq,texto(215,300,q.length===1?'Un equilibrio':`${['','','Dos','Tres','Cuatro'][q.length]} equilibrios`,C.St,17));
  return [lamina('',A,{w:430,h:370,desc:'Plano de juegos de dos por dos según dos de sus pagos'}),lamina('',mover(0,22,B),{w:430,h:370,desc:'Tabla del juego elegido, con sus equilibrios'})];
 },
 lee({t,s}){const T=Math.round(t),S=Math.round(s),q=equilibrios(vecino(T,S)).map(([i,j])=>`(${COOP[i]}, ${COOP[j]})`),z=zonaDe(T,S);return `${z==='frontera'?'Está en una frontera.':`Es ${NOMBRE[z]}.`} ${q.length===1?'Su único equilibrio es':'Sus equilibrios son'} ${q.join(', ').replace(/\), ([^)]*\))$/,') y $1')}.`},
 meta:({t,s})=>equilibrios(vecino(Math.round(t),Math.round(s))).length===4
});

// ---------- 8.4 Los mismos cables aprenden ----------
const DATOS=[-2,-1,0,1,2].map(x=>[x,2*x+1]);
const TASAS=[.02,.1,.92];
const RONDAS=30;
// Una ronda pasa por los cinco datos y corrige después de cada uno.
const viaje=TASAS.map(eta=>{let w=-1,b=0;const v=[[w,b]];for(let n=0;n<RONDAS;n++){for(const [x,y] of DATOS){const r=w*x+b-y;w-=eta*r*x;b-=eta*r}v.push([w,b])}return v});
const fallo=([w,b])=>DATOS.reduce((s,[x,y])=>s+(w*x+b-y)**2,0);
const corto=v=>{const a=Math.abs(v),g=v<0?'−':'';return a>=1e6?g+'más de un millón':a>=1000?g+String(Math.round(a)).replace(/\B(?=(\d{3})+$)/g,','):cifra(v,a<100?2:0)};
const aprende=escena({
 forma:'dos',tam:[[450,350],[450,350]],
 controles:[barra('n','Rondas de entrenamiento',0,RONDAS,1,'P'),elige('eta','Tamaño del ajuste',['chico','mediano','grande'],'N'),elige('d','Dato que se muestra',DATOS.map(([x])=>cifra(x)),'X')],
 inicio:{n:0,eta:[0,1,0],d:[0,0,0,0,1],oficio:0,t:0},libre:{oficio:1,t:5.2},cartel:3,ajuste:{n:2},
 // Entre dos rondas los números van con dos decimales fijos, para que no bailen.
 salto:({n})=>[Number.isInteger(n)],
 accion:{nombre:'Pasar un dato',clave:'t',de:0,hasta:5.2,ms:4800,sola:true},
 pasos:[
  {ms:2600,a:{oficio:u=>u}},
  {ms:2300,a:{t:2.1}},
  {ms:2900,a:{t:5.2}},
  {ms:1600,a:{n:1}},
  {ms:3200,a:{n:20}}
 ],
 dibuja({n,eta,d,oficio,t}){
  const z=cual(eta),v=viaje[z],i=Math.min(RONDAS-1,Math.floor(n)),f=n-i,w=mezcla(v[i][0],v[i+1][0],f),b=mezcla(v[i][1],v[i+1][1],f),[x,y]=DATOS[cual(d)],yy=w*x,zz=yy+b,r=zz-y,q=r*x,num=v=>Number.isInteger(n)||Math.abs(v)>=100?corto(v):(Math.abs(v)<.005?0:v).toFixed(2).replace('-','−');
  const y0=134,h=92,x1=66,x2=200,ux=338,W=84;
  const [ab,ar]=corriente(t,[
   {T:'P',ps:[[x1+24,48],[x1+24,y0]],a:0,b:.6,v:corto(w)},{T:'X',ps:[[22,y0+28],[x1,y0+28]],a:0,b:.6,v:cifra(x)},
   {T:'Y',ps:[[x1+W,y0+28],[x2,y0+28]],a:.75,b:1.3,v:corto(yy)},{T:'P',ps:[[x2+24,48],[x2+24,y0]],a:.7,b:1.3,v:corto(b)},
   {T:'Z',ps:[[x2+W,y0+28],[ux,y0+28]],a:1.5,b:2.1,v:corto(zz)},
   {T:'T',ps:[[ux,y0+66],[x2+W,y0+66]],a:2.5,b:3.1,v:corto(r)},{T:'Q',ps:[[x2+60,y0],[x2+60,48]],a:3.3,b:4,v:corto(r)},{T:'R',ps:[[x2,y0+66],[x1+W,y0+66]],a:3.3,b:3.9,v:corto(r)},
   {T:'Q',ps:[[x1+60,y0],[x1+60,48]],a:4.2,b:5,v:corto(q)},{T:'S',ps:[[x1,y0+66],[22,y0+66]],a:4.2,b:5,v:corto(r*w)}].map(c=>({...c,t:14})));
  let s=caja(x1,y0,W,h,{brillo:Math.max(pulso(t,.6,.85),pulso(t,3.9,4.25),turno(oficio,0,3)),color:t<2.4?'Y':'Q'})+caja(x2,y0,W,h,{brillo:Math.max(pulso(t,1.3,1.6),pulso(t,3.1,3.4),turno(oficio,1,3)),color:t<2.4?'Z':'Q'})+puntaDer(ux,y0-4,80,h+8,28,{brillo:Math.max(pulso(t,2.1,2.55),turno(oficio,2,3)),color:'T'});
  s+=codigo(x1+W/2,y0+h/2+6,'lineal',C.tinta,15)+codigo(x2+W/2,y0+h/2+6,'sesgo',C.tinta,15)+codigo(ux+36,y0+h/2+6,'error',C.tinta,15)+ab;
  s+=letra(x1+4,64,'p',C.P,22)+letra(x1+82,64,'q',C.Q,22)+letra(x2+4,64,'p′',C.P,22)+letra(x2+84,64,'q′',C.Q,22);
  s+=op(fase(t,.02,.2),valor(x1+10,30,num(w),'P',{t:14}))+op(fase(t,.7,.9),valor(x2+10,30,num(b),'P',{t:14}))+op(fase(t,3.92,4.1),valor(x2+74,30,num(r),'Q',{t:14}))+op(fase(t,4.92,5.1),valor(x1+74,30,num(q),'Q',{t:14}));
  s+=op(fase(t,1.94,2.1),texto(225,272,`predijo ${num(zz)} y era ${cifra(y)}`,C.tinta,16))+op(fase(t,2.95,3.15),texto(225,296,Math.abs(r)<.005?'no hay nada que corregir':`se ${r>0?'pasó':'quedó corto'} por ${num(Math.abs(r))}`,C.grafito,16));
  // Los datos y la recta que propone el modelo.
  const g=ejes({x0:-2.5,x1:2.5,y0:-6,y1:8,xs:[-2,-1,0,1,2],ys:[-4,0,4,8],m:[54,40,420,274]});
  const cort=[];for(let j=0;j<=60;j++){const a=-2.5+j*5/60,c=w*a+b;if(c>=-6&&c<=8)cort.push([g.x(a),g.y(c)])}
  let D=g.arte+(cort.length>1?linea(cort,C.P,3.4):'')+DATOS.map(([a,c],j)=>{const e=entre(w*a+b,-6,8);return linea([[g.x(a),g.y(c)],[g.x(a),g.y(e)]],C.T,2,'none','stroke-dasharray="4 4"')+punto(g.x(a),g.y(c),j===cual(d)?8:6,C.X,C.lamina,2)}).join('');
  D+=texto(237,316,`error total ${num(fallo([w,b]))}`,C.tinta,16)+texto(237,338,`recta ${num(w)} · x ${b<0?'−':'+'} ${num(Math.abs(b))}`,C.Pt,16);
  return [lamina('',s+ar,{w:450,h:350,desc:'Dos lentes con pesos como parámetros, conectados a una caja de error'}),lamina('',D,{w:450,h:350,desc:'Cinco datos y la recta que propone el modelo'})];
 },
 lee({n,eta}){const v=viaje[cual(eta)][Math.round(n)],e=fallo(v),recta=`${corto(v[0])}x ${v[1]<0?'−':'+'} ${corto(Math.abs(v[1]))}`;return `${Math.round(n)?`Después de ${Math.round(n)} ${Math.round(n)===1?'ronda':'rondas'} la recta es`:'Antes de empezar, la recta es'} <b>${recta}</b>${recta==='2x + 1'?', la que generó los datos.':e<.01?'. Ya casi es 2x + 1, la que generó los datos.':e>200?'. El ajuste es tan grande que cada corrección empeora el error.':'. Los datos salieron de 2x + 1.'}`},
 meta:({n,eta})=>fallo(viaje[cual(eta)][Math.round(n)])>200
});

return {PLANES,pagoPlan,nashPlan,creible,observa,cuentas,mejor,cadenaPrecios,zonaDe,vecindario,DATOS,TASAS,viaje,fallo,aprende};
})();
const m_curso_componentes_escenas_profesional_js=(()=>{
// Capítulo 9. El motor profesional: contextos, azar, lenguaje e informes.
const {C,lamina,caja,corriente,cable,asoma,texto,fuerte,rotulo,letra,letraBorde,codigo,op,fase,suave,cual,mezcla,entre,rect,punto,linea,si,no,ficha,valor,barra,elige,cifra,pesos,puntaDer,puntaIzq,marco,veces}=m_curso_componentes_dibujo_js;
const {escena}=m_curso_componentes_guion_js;
const {ventana}=m_curso_componentes_colores_js;
const {barras}=m_curso_componentes_escenas_seleccion_js;
const {demanda}=m_curso_componentes_escenas_comun_js;

// ---------- 9.1 Revisar una pieza dentro de su contexto ----------
const cuenta=(d,o)=>d*demanda(2+d+o);
const OPC=veces(11,i=>i);
const revisar=escena({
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
const senal=escena({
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
const idioma=escena({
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
const informe=escena({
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

return {revisar,senal,idioma,informe};
})();
const m_curso_componentes_escenas_subastas_js=(()=>{
// Capítulo 10. Subastas: decir la verdad, poner un precio de salida y sortear un lugar.
const {C,lamina,texto,fuerte,rotulo,letra,op,fase,turno,suave,cual,mezcla,entre,rect,punto,linea,barra,elige,pesos,veces}=m_curso_componentes_dibujo_js;
const {escena}=m_curso_componentes_guion_js;
const {aro}=m_curso_componentes_escenas_seleccion_js;

const SEIS=veces(6,i=>i*20);
const dos=v=>{const a=Math.abs(+v.toFixed(2));return (v<-.004?'−$':'$')+(Number.isInteger(a)?a:a.toFixed(2))};
// Barras de ganancia esperada para cada postura posible. Las negativas cuelgan del eje.
// mia puede caer entre dos barras: el marco se desliza de una a otra. arriba escribe el valor de la barra señalada.
// bien dice cuáles son las mejores; si no viene, se calcula. rotula dice qué números se escriben cuando hay muchos.
function posturas(k,xs,{L=54,R=410,B=276,A=66,tope,mia=-1,foco=1,crece=1,color='Q',bajo=0,arriba=null,bien=null,rotula=()=>true,r=12.5}){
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
const mejores=k=>empatan(k).join('');
// Lo que hay que dejar bajo el eje para que quepan las barras que cuelgan y su número.
const cuelga=(k,tope)=>{const debe=Math.max(0,-Math.min(...k));return (debe+tope/15*entre(debe*2))*15/14};

// ---------- 10.1 La misma subasta con dos reglas ----------
const PLANES_BETO=[v=>v,v=>v/2];
const ganaAna=(regla,v,b,plan)=>SEIS.reduce((s,w)=>{const o=PLANES_BETO[plan](w),pago=regla?b:o;return s+(b>o?v-pago:b===o?(v-b)/2:0)},0)/6;
const ONCE=veces(11,i=>i*10);
// Con pesos en lugar de opciones, para que las barras pasen de una regla a la otra sin brincar.
const esperado=(regla,plan,v,d)=>{let s=0;for(const z of [0,1])for(const q of [0,1])if(regla[z]*plan[q]>1e-6)s+=regla[z]*plan[q]*ganaAna(z,v,d,q);return s};
const subasta=escena({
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
const paga=(r,a,b)=>Math.max(a,b)<r?0:Math.max(Math.min(a,b),r);
const ingreso=r=>SEIS.reduce((s,a)=>s+SEIS.reduce((t,b)=>t+paga(r,a,b),0),0)/36;
const reserva=escena({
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
const precioDe=[s=>s,s=>(s+1)/2];
const ganaSorteo=(regla,v,b)=>{let t=0;for(const o1 of TRES)for(const o2 of TRES){const m=Math.max(b,o1,o2),n=[b,o1,o2].filter(x=>x===m).length,g=b===m?1/n:0;const seg=[b,o1,o2].sort((p,q)=>q-p)[1];t+=g*(v-precioDe[regla](seg))+(1-g)*(v-1)/2}return t/9};
const esperaAna=(regla,v,d)=>{const V=v.reduce((s,w,i)=>s+w*TRES[i],0);return regla[0]*ganaSorteo(0,V,d)+regla[1]*ganaSorteo(1,V,d)};
const sorteo=escena({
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

return {dos,posturas,mejores,cuelga,PLANES_BETO,ganaAna,subasta,paga,ingreso,reserva,precioDe,ganaSorteo,sorteo};
})();
const m_curso_componentes_escenas_compromisos_js=(()=>{
// Capítulo 11. Promesas que se cumplen solas, su precio, y quién va primero en la fila.
const {C,lamina,texto,fuerte,rotulo,op,fase,pulso,turno,suave,cual,mezcla,entre,rect,punto,linea,valor,barra,elige,cifra,veces,flecha,lazo}=m_curso_componentes_dibujo_js;
const {escena}=m_curso_componentes_guion_js;
const {posturas}=m_curso_componentes_escenas_subastas_js;

// ---------- 11.1 Una promesa con dientes ----------
const compromiso=escena({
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
const conCuota=c=>c<=1?[2+c,2-c]:[1,1];
const extorsion=escena({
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
const RECIBE=[[sale(100,50),sale(150,40)],[sale(140,50),sale(100,40)]];
const VENTAJA=RECIBE[0][0]-RECIBE[1][0];
const netoFila=(a,b)=>a>b?RECIBE[0][0]-a:a<b?RECIBE[1][0]:(RECIBE[0][0]-a+RECIBE[1][0])/2;
const VEINTE=veces(21,i=>i),r2=v=>v.toFixed(2);
const netos=B=>VEINTE.map(q=>netoFila(q,B)),cimas=B=>{const k=netos(B),m=Math.max(...k);return k.map(v=>m-v<1e-9?1:0)};
// Entre dos tarifas enteras, un poco de cada una.
const alMedio=(f,v)=>{const i=Math.min(20,Math.floor(v+1e-9)),u=v-i;return u<1e-6?f(i):f(i).map((x,j)=>mezcla(x,f(i+1)[j],u))};
const fila=escena({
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

return {compromiso,conCuota,extorsion,RECIBE,VENTAJA,netoFila,fila};
})();
const m_curso_componentes_escenas_protocolos_js=(()=>{
// Capítulo 12. Votar por una cadena, comprar firmas, sacar el dinero a tiempo y repartirse un veto.
const {C,lamina,texto,fuerte,rotulo,op,fase,cual,mezcla,entre,suave,viaje,rect,punto,linea,si,valor,barra,elige,cifra,pesos,veces,cable,mover}=m_curso_componentes_dibujo_js;
const {escena}=m_curso_componentes_guion_js;
const {posturas,mejores}=m_curso_componentes_escenas_subastas_js;

// ---------- 12.1 Votar por la cadena ----------
// Cobra quien vota por el bloque que queda en la punta.
const votacion=(tarde,a,b)=>{const p=tarde?[a,b]:[4,4],n=[4,5].map(k=>p.filter(x=>x===k).length),gana=n[0]===n[1]?0:n[0]>n[1]?4:5;return {p,n,gana,cobra:p.map(x=>x===gana?2:0)}};
const validadores=escena({
 tam:[680,286,30],fluida:true,
 controles:[elige('tarde','El bloque 5',['no existe','llegó tarde'],'N'),elige('v1','Validador 1 vota por el',['4','5'],'P'),elige('v2','Validador 2 vota por el',['4','5'],'P')],
 inicio:{tarde:[1,0],v1:[1,0],v2:[1,0],nuevo:0,votos:0,paga:0},libre:{nuevo:1,votos:1,paga:1},cartel:4,
 accion:{nombre:'Repetir la votación',clave:'votos',de:0,hasta:1,ms:1900},
 pasos:[
  {ms:1600,a:{nuevo:1}},
  {ms:2000,a:{votos:u=>u}},
  {ms:1300,a:{paga:1}},
  {ms:1900,a:{tarde:[0,1]}},
  {ms:1900,a:{v2:[0,1]}},
  {ms:1900,a:{v1:[0,1]}}
 ],
 dibuja({tarde,v1,v2,nuevo,votos,paga}){
  // w: cuánto del camino hacia el bloque 5 lleva cada voto. Si el 5 no existe, todos se quedan en el 4.
  const t=tarde[1],w=[v1[1]*t,v2[1]*t],lado=62,m=lado/2,B={1:[66,165],2:[180,165],3:[294,165],4:[420,mezcla(165,92,t)],5:[420+46*(1-t),244]};
  const ya=fase(votos,.8,1),juntos=(1-w[0])*(1-w[1])+w[0]*w[1],g4=ya*fase((1-w[0])*(1-w[1]),.6,1),g5=ya*fase(w[0]*w[1],.6,1),emp=ya*fase(Math.abs(w[0]-w[1]),.6,1);
  const bloque=(k,g,gris=0)=>{const [x,y]=B[k],c=(f,q)=>rect(x-m,y-m,lado,lado,C.caja,f,q,9);return op(g,rect(x-m-6,y-m-6,lado+12,lado+12,C.Ss,'none',0,13))+c(C.borde,2)+op(gris,c(C.suave,2))+op(g,c(C.S,3))+op(1-gris,fuerte(x,y+9,k,C.tinta,26))+op(gris,fuerte(x,y+9,k,C.suave,26))};
  const une=(a,b,g)=>{const [x,y]=B[a],[X,Y]=B[b],ps=[[x-m-2,y],[X+m+5,Y+(y-Y)*.12]];return cable('N',ps,{color:C.suave,g:2.4,r:0})+op(g,cable('N',ps,{color:C.S,g:3.6,r:0}))};
  const hay=.18+.82*nuevo;
  let s=une(2,1,ya)+une(3,2,ya)+op(hay,une(4,3,g4))+op(t*nuevo,une(5,3,g5));
  for(const k of [1,2,3])s+=bloque(k,ya)+[0,1].map(i=>punto(B[k][0]-9+i*18,B[k][1]+50,6,C.P)).join('');
  s+=op(hay,bloque(4,g4,g5))+op(t*nuevo,bloque(5,g5,g4)+texto(B[5][0],B[5][1]+52,'llegó tarde',C.grafito,14))+texto(180,B[1][1]+78,'dos votos cada uno',C.grafito,14)+texto(180,62,'cada bloque apunta al anterior',C.grafito,15);
  // Los votos salen de cada validador y se quedan junto al bloque. Al cambiar de opinión van de un bloque al otro.
  const V=[[606,96],[606,236]];let votan='';
  for(const i of [0,1]){
   const [x,y]=V[i],u=viaje(entre((votos-.1*i)/.7)),X=B[4][0]+m+20+30*Math.sin(Math.PI*w[i]),Y=mezcla(B[4][1],244,w[i])+(i?13:-13)*juntos,vx=mezcla(x,X,u),vy=mezcla(y,Y,u);
   s+=op(hay,punto(x,y,25,C.Ps,C.P,2.4)+texto(x,y-35,`Validador ${i+1}`,C.tinta,15));
   votan+=op(hay,punto(vx,vy,mezcla(11,9,u),C.P,C.lamina,2)+fuerte(vx,vy+4.5,i+1,'#1e2230',12));
   s+=op(paga*(g4*(1-w[i])+g5*w[i]),valor(x,y+44,'cobra 2','Q',{t:15}))+op(paga*emp,valor(x,y+44,'cobra 0','Q',{t:15}));
  }
  s+=op(paga*emp,fuerte(420,172,'empate',C.Qt,15))+votan;
  return [lamina('',s,{w:680,h:286,y:30,desc:'Una cadena de bloques con los votos de dos validadores'})];
 },
 lee({tarde,v1,v2}){const h=cual(tarde)===1,{gana}=votacion(h,4+cual(v1),4+cual(v2));return !h?'Los dos votan por el 4 y cobran <b>2</b>. Nadie quiere cambiar su voto.':gana?`Los dos votan por el ${gana} y cobran <b>2</b>. Si uno cambiara, dejaría de cobrar.`:'Un voto para cada bloque. Ninguno gana y nadie cobra. A cualquiera le convendría votar igual que el otro.'},
 meta:({tarde,v1,v2})=>cual(tarde)===1&&cual(v1)===0&&cual(v2)===0
});

// ---------- 12.2 Comprar tres firmas ----------
const SUELDO=2,CASTIGO=.5,porFirma=d=>SUELDO+CASTIGO*d,seguro=b=>(b/3-SUELDO)/CASTIGO,miles=v=>'$'+cifra(v,1)+' mil';
const soborno=escena({
 forma:'dos',tam:[[430,350],[430,350]],
 controles:[barra('d','Depósito por firmante',0,120,4,'S',miles),barra('b','Botín',30,180,30,'Q',miles)],
 inicio:{d:40,b:90,crece:0,multa:0,suma:0,curva:0},libre:{crece:1,multa:1,suma:1,curva:1},cartel:3,
 pasos:[
  {ms:1900,a:{crece:1}},
  {ms:1900,a:{multa:1}},
  {ms:2200,a:{suma:u=>u}},
  {ms:2700,a:{curva:u=>u}},
  {ms:1700,a:{d:56}},
  {ms:2700,a:{b:150,d:96},ventana:{b:[0,.4],d:[.45,1]}}
 ],
 dibuja({d,b,crece,multa,suma,curva}){
  const e=1.3,x0=112,c=porFirma(d),w1=SUELDO*e,w2=CASTIGO*d*e*multa;let s=texto(20,30,'lo que cuesta que cada quien firme en falso',C.grafito,15,'start');
  const tira=(x,y)=>rect(x,y,w1,28,C.S)+rect(x+w1,y,w2,28,C.T);
  for(const i of [0,1,2]){
   // Una copia de cada costo baja a formar la suma.
   const y=52+i*40,v=suave(entre((suma-.13*i)/.62));
   s+=texto(x0-12,y+19,`Firmante ${i+1}`,C.tinta,15,'end')+op(.3+.7*fase(crece,.1*i,.1*i+.4),tira(x0,y));
   s+=op(fase(crece,.1*i+.2,.1*i+.7)*(1-multa*4),fuerte(x0+w1+w2+8,y+20,miles(SUELDO),C.St,15,'start'))+op(multa*2-1,fuerte(x0+w1+w2+8,y+20,miles(c),C.Tt,15,'start'));
   if(v>0){const X=x0+v*i*c*e,Y=mezcla(y,206,v);s+=op(v*8,tira(X,Y)+(i?op(v,linea([[X,Y],[X,Y+28]],C.lamina,1.8)):''))}
  }
  const t=fase(suma,.82,1);
  s+=op(t,texto(x0-12,226,'Las tres',C.tinta,15,'end')+fuerte(x0+3*c*e+8,226,miles(3*c),C.Tt,15,'start'));
  s+=texto(x0-12,274,'Botín',C.tinta,15,'end')+op(1-crece,rect(x0,254,b*e,28,C.Qs))+rect(x0,254,b*e*crece,28,C.Q)+op(crece*2-1,fuerte(x0+b*e*crece+8,274,miles(b),C.Qt,15,'start'));
  s+=rect(20,312,13,13,C.S)+texto(39,324,'sueldo que deja de ganar',C.grafito,14,'start')+rect(222,312,13,13,C.T)+texto(241,324,'depósito que pierde',C.grafito,14,'start');
  // A la derecha, el costo de las tres firmas para cualquier depósito. Las líneas se trazan y después se ve quién gana.
  const X=v=>62+v*2.85,Y=v=>284-v*1.24,q=Math.max(0,Math.min(120,seguro(b))),l1=fase(curva,0,.35),l2=fase(curva,.22,.72),zona=fase(curva,.74,1),cabe=w=>entre((w-92)/18);
  const recta=(h,f)=>linea([[X(0),Y(3*porFirma(0))],[X(120*h),Y(3*porFirma(120*h))]],f,3.4),botin=(h,f)=>linea([[62,Y(b)],[62+342*h,Y(b)]],f,3);
  let D=op(zona,rect(62,44,X(q)-62,240,C.Qs,'none',0,0,'opacity=".8"')+rect(X(q),44,404-X(q),240,C.Ss,'none',0,0,'opacity=".9"'));
  for(const v of [0,50,100,150])D+=linea([[62,Y(v)],[404,Y(v)]],C.linea,1)+texto(54,Y(v)+5,v,C.suave,13,'end');
  for(const v of [0,40,80,120])D+=texto(X(v),304,v,C.suave,13);
  D+=op(.16*(1-l1),botin(1,C.Q))+op(.16*(1-l2),recta(1,C.T))+op(l1*9,botin(l1,C.Q))+op(l2*9,recta(l2,C.T));
  D+=op(fase(curva,.66,.82),linea([[X(q),44],[X(q),284]],C.tinta,1.6,'none','stroke-dasharray="6 5"'))+op(zona,op(cabe(X(q)-62),rotulo((62+X(q))/2,38,'conviene atacar',C.Qt,14))+op(cabe(404-X(q)),rotulo((404+X(q))/2,38,'no conviene',C.St,14)));
  // Cada letrero tiene dos lugares, para no quedar sobre una línea.
  const alto=entre((b-96)/18),lejos=entre((b-38)/14);
  D+=op(fase(curva,.2,.4),op(1-lejos,rotulo(400,Y(b)-9,'botín',C.Qt,14,'end'))+op(lejos,rotulo(68,Y(b)-9,'botín',C.Qt,14,'start')))+op(fase(curva,.6,.78),op(1-alto,rotulo(X(93)-10,Y(3*porFirma(93))-18,'tres firmas',C.Tt,14,'end'))+op(alto,rotulo(X(42),Y(3*porFirma(42))+32,'tres firmas',C.Tt,14,'start')));
  D+=op(entre((120*l2-d)/8+.5)*entre(l2*9),punto(X(d),Y(3*c),8,C.T,C.lamina,2.5))+texto(233,332,'depósito de cada firmante, en miles',C.grafito,15);
  return [lamina('',s,{w:430,h:350,desc:'Lo que cuesta comprar cada firma, la suma de las tres y el botín'}),lamina('',op(.45+.55*fase(curva,0,.2),D),{w:430,h:350,desc:'Costo de las tres firmas según el depósito, comparado con el botín'})];
 },
 lee({d,b}){const D=Math.round(d/4)*4,c=3*porFirma(D),g=b-c;return `Comprar las tres firmas cuesta <b>${miles(c)}</b> y el botín es de ${miles(b)}. ${g>.01?`El ataque deja ${miles(g)}.`:g>-.01?'Atacar ya no deja nada.':'Atacar sale más caro que lo que se gana.'}`},
 meta:({d,b})=>Math.round(b)===120&&Math.round(d)===76
});

// ---------- 12.3 Sacar el dinero o esperar ----------
const ONCE=veces(11,i=>i*10);
const queda=(c,s)=>[s/c+100-s,s/c];
// En pesos: el promedio, o la cantidad segura que a Eva le daría lo mismo si le duele perder (raíz cuadrada).
const vale=(riesgo,p,c,s)=>{const [a,b]=queda(c,s);return riesgo?((1-p)*Math.sqrt(a)+p*Math.sqrt(b))**2:(1-p)*a+p*b};
const enRejilla=({s,c})=>Math.abs(s/10-Math.round(s/10))<1e-6&&Math.abs(c*2-Math.round(c*2))<1e-6;
const opciones=({p,c,riesgo})=>ONCE.map(x=>mezcla(vale(0,p/100,c,x),vale(1,p/100,c,x),riesgo[1]));
const retiro=escena({
 forma:'dos',tam:[[430,350],[430,350]],
 controles:[barra('p','Probabilidad de quiebra',0,100,5,'N',v=>cifra(v)+' %'),barra('c','Dólares de adentro por uno de afuera',1,5,.5,'Q',v=>cifra(v,1)),barra('s','Eva saca',0,100,10,'P',pesos),elige('riesgo','A Eva le importa',['el promedio','no perderlo todo'],'R')],
 inicio:{p:40,c:2,s:0,riesgo:[1,0],crece:0,bar:0},libre:{crece:1,bar:1.1},cartel:4,
 salto:S=>[enRejilla(S),mejores(opciones(S))],
 pasos:[
  {ms:2600,a:{crece:u=>u}},
  {ms:1900,a:{s:100}},
  {ms:2500,a:{bar:1.1,s:0},ventana:{s:[0,.4],bar:[.3,1]}},
  {ms:1900,a:{p:60}},
  {ms:1700,a:{s:100}},
  {ms:2300,a:{p:40,riesgo:[0,1],s:60}}
 ],
 dibuja({p,c,s,riesgo,crece,bar}){
  const e=2.05,y0=276,[a,b]=queda(c,s),fuera=s/c,sube=fase(crece,0,.5),quiebra=fase(crece,.58,.9);
  // Mientras algo se mueve se escriben enteros. Al llegar, con su decimal si lo tiene.
  const quieto=enRejilla({s,c}),$=v=>pesos(+v.toFixed(quieto?1:0));
  let g='';
  for(const [i,[x,n]] of [[134,'la plataforma paga'],[298,'la plataforma quiebra']].entries()){
   const h1=fuera*e,h2=(100-s)*e,H=h2*sube,cabe=h=>entre((h-22)/12),adentro=i?1-quiebra:1;
   g+=rect(x-54,y0-h1,108,h1,C.S)+op(1-sube,rect(x-54,y0-h1-h2,108,h2,C.Xs))+op(adentro,rect(x-54,y0-h1-H,108,H,C.X)+op(cabe(H),fuerte(x,y0-h1-H/2+6,$(100-s),C.sobre,16)));
   g+=op(cabe(h1),fuerte(x,y0-h1/2+6,$(fuera),C.sobre,16));
   if(i)g+=op(quiebra,rect(x-54,y0-h1-h2,108,h2,'none',C.Q,1.8,0,'stroke-dasharray="6 5"')+op(cabe(h2),texto(x,y0-h1-h2/2+6,`pierde ${$(100-s)}`,C.Qt,15)));
   g+=texto(x,y0+22,n,C.tinta,15)+op(i?fase(crece,.8,1):fase(crece,.4,.6),fuerte(x,y0+46,`queda ${$(i?b:a)}`,C.Qt,17));
  }
  g+=linea([[44,y0],[388,y0]],C.suave,1.4)+rect(66,20,13,13,C.S)+texto(85,32,'lo que saca',C.grafito,14,'start')+rect(196,20,13,13,C.X)+texto(215,32,'lo que deja adentro',C.grafito,14,'start');
  const k=opciones({p,c,riesgo}),foco=fase(bar,.75,1.05),G=posturas(k,ONCE,{tope:Math.max(...k,1)*1.14,mia:s/10,foco,crece:bar,L:50,R:410}),claro=w=>entre(w*3-2);
  const D=op(.35+.65*entre(bar*4),op(claro(riesgo[0]),texto(230,32,'lo que queda en promedio',C.grafito,15))+op(claro(riesgo[1]),texto(230,32,'dinero seguro que le daría lo mismo',C.grafito,15))+G.s+op(foco,k.map((v,i)=>texto(G.cx(i),G.y(v)-9,cifra(v,0),C.Qt,13)).join(''))+texto(230,334,'cuánto saca',C.grafito,15));
  return [lamina('',g,{w:430,h:350,desc:'Lo que le queda a Eva si la plataforma paga y si quiebra'}),lamina('',D,{w:430,h:350,desc:'Lo que vale para Eva cada cantidad que podría sacar'})];
 },
 lee({p,c,riesgo}){const z=cual(riesgo),P=Math.round(p/5)*5,K=Math.round(c*2)/2,k=ONCE.map(x=>vale(z,P/100,K,x)),m=Math.max(...k),i=ONCE.filter((_,j)=>Math.abs(k[j]-m)<1e-9),igual=i.length>1;return `${igual?'Con estos números le da lo mismo sacar mucho, poco o nada.':`Lo mejor es ${i[0]?`sacar ${pesos(i[0])}`:'no sacar nada'}.`} ${z?'':K===1?'Si salir no cuesta de más, conviene sacar todo ante cualquier riesgo.':`Con ese costo, conviene sacar todo si la probabilidad de quiebra pasa de <b>${cifra(100*(1-1/K),0)} %</b>.`}`.trim()},
 meta:({p,c,riesgo})=>cual(riesgo)===0&&Math.round(c*2)===8&&Math.round(p/5)===15
});

// ---------- 12.4 Quién carga con el veto ----------
const CINCO=[0,2,4,6,8],COSTO=.0115;
const netoVeto=(mio,otro)=>(mio+otro>=10?0:-8)-COSTO*mio;
const quieren=(a,b)=>[CINCO.some(x=>netoVeto(x,b)>netoVeto(a,b)+1e-9),CINCO.some(x=>netoVeto(x,a)>netoVeto(b,a)+1e-9)];
const GX=70,GY=62,GW=66,GH=48;
const veto=escena({
 forma:'dos',tam:[[430,360],[430,360]],
 controles:[barra('a','Ana bloquea',0,8,2,'P',v=>cifra(v)+' %'),barra('b','Beto bloquea',0,8,2,'P',v=>cifra(v)+' %')],
 inicio:{a:0,b:0,umbral:0,malla:0,eq:0},libre:{umbral:1,malla:1,eq:1},cartel:4,
 salto:({a,b})=>[a+b>=9.99,''],
 pasos:[
  {ms:2000,a:{umbral:u=>u}},
  {ms:2300,a:{a:4,b:6},ventana:{b:[0,.55],a:[.45,1]}},
  {ms:1700,a:{a:8,b:8}},
  {ms:1900,a:{malla:1}},
  {ms:2200,a:{eq:1,a:4,b:6}},
  {ms:2100,a:{a:0,b:0}}
 ],
 zonas:S=>CINCO.flatMap((b,i)=>CINCO.map((a,j)=>({panel:1,x:GX+j*GW,y:GY+i*GH,w:GW,h:GH,nombre:`Ana bloquea ${a} %, Beto ${b} %`,puesta:Math.round(S.a)===a&&Math.round(S.b)===b,parche:{a,b}}))),
 dibuja({a,b,umbral,malla,eq}){
  const y=v=>292-v*14,frena=a+b>=9.99,cabe=v=>entre((v-1)/.7);
  let s=rect(104,y(16),92,y(0)-y(16),C.niebla,'none',0,6)+rect(104,y(b),92,b*14,C.Z)+rect(104,y(a+b),92,a*14,C.R)+linea([[60,292],[270,292]],C.suave,1.4);
  // Si el letrero de Ana cae justo sobre el umbral, se recorre hacia arriba.
  const alto=b+a/2,sube=Math.max(0,1.1-Math.abs(alto-10));
  s+=op(cabe(a),fuerte(150,y(alto+sube)+6,`Ana ${cifra(a,0)} %`,C.sobre,15))+op(cabe(b),fuerte(150,y(b/2)+6,`Beto ${cifra(b,0)} %`,C.sobre,15));
  // El umbral se traza de lado a lado y deja escrito su número.
  const raya=h=>linea([[74,y(10)],[74+188*h,y(10)]],C.tinta,2.6,'none','stroke-dasharray="8 6"'),u=fase(umbral,0,.6);
  s+=op(.2*(1-u),raya(1))+op(u*9,raya(u))+op(.2+.8*fase(umbral,.45,.7),texto(270,y(10)+5,'10 %',C.tinta,15,'start','font-weight="650"'));
  s+=texto(150,318,'fichas bloqueadas entre los dos',C.grafito,15)+op(fase(umbral,.65,1),fuerte(150,344,frena?'La propuesta se frena':'La propuesta pasa',frena?C.St:C.Qt,17));
  let D=op(.35+.65*malla,texto(GX+2.5*GW,24,'lo que bloquea Ana',C.grafito,15)+`<g transform="translate(18 ${GY+2.5*GH}) rotate(-90)">${texto(0,0,'lo que bloquea Beto',C.grafito,15)}</g>`+CINCO.map((q,i)=>texto(GX+(i+.5)*GW,GY-12,q+' %',C.suave,14)+texto(GX-9,GY+(i+.5)*GH+5,q+' %',C.suave,14,'end')).join(''));
  for(const [i,q] of CINCO.entries())for(const [j,p] of CINCO.entries()){
   const f=p+q>=10,x=GX+j*GW,Y=GY+i*GH,[v,w]=quieren(p,q),o=fase(malla,(i+j)*.06,(i+j)*.06+.5),n=texto(x+GW/2,Y+GH/2+5,p+q+' %',f?C.St:C.grafito,15),c=(r,b)=>rect(x+2,Y+2,GW-4,GH-4,r,b,1.3,7);
   D+=op(.7*(1-o),c(C.niebla,C.linea))+op(o,(f?c(C.Ss,C.S):c(C.niebla,C.linea))+(!v&&!w?op(1-eq*2,n)+op(eq*2-1,si(x+GW/2,Y+GH/2,13)):n));
  }
  // El marco va de una combinación a otra.
  D+=op(malla,rect(GX+a/2*GW+2,GY+b/2*GH+2,GW-4,GH-4,'none',C.tinta,3,7)+rect(GX,GY+5*GH+16,14,14,C.Ss,C.S,1.2,3)+texto(GX+20,GY+5*GH+28,'se frena',C.grafito,14,'start'))+op(eq,si(GX+120,GY+5*GH+23,9)+texto(GX+135,GY+5*GH+28,'nadie quiere cambiar',C.grafito,14,'start'));
  return [lamina('',mover(50,-26,s),{w:430,h:360,desc:'Fichas bloqueadas por Ana y Beto frente al umbral de diez por ciento'}),lamina('',D,{w:430,h:360,desc:'Las veinticinco combinaciones y cuáles son equilibrio'})];
 },
 lee({a,b}){const A=Math.round(a/2)*2,B=Math.round(b/2)*2,f=A+B>=10,[u,v]=quieren(A,B),mejor=o=>{const x=CINCO.reduce((m,x)=>netoVeto(x,o)>netoVeto(m,o)+1e-9?x:m,0);return x?`bloquear ${x} %`:'no bloquear nada'};return `${f?`Entre los dos juntan ${A+B} % y la frenan.`:`Juntan ${A+B} % y no alcanza.`} ${!u&&!v?'<b>Nadie quiere cambiar.</b>':u?`A Ana le convendría ${mejor(B)}.`:`A Beto le convendría ${mejor(A)}.`}`},
 meta:({a,b})=>Math.round(a)===2&&Math.round(b)===8
});

return {votacion,validadores,SUELDO,soborno,vale,retiro,netoVeto,quieren,veto};
})();
const m_curso_componentes_escenas_billetes_js=(()=>{
// Capítulo 13. Billetes con memorias de un solo uso: qué guardan y cuánto conviene revisarlos.
const {C,lamina,texto,fuerte,op,fase,turno,cual,mezcla,entre,rect,linea,si,no,barra,elige,veces,trazo,mover}=m_curso_componentes_dibujo_js;
const {escena}=m_curso_componentes_guion_js;
const {posturas,dos,mejores,cuelga}=m_curso_componentes_escenas_subastas_js;
const {aro}=m_curso_componentes_escenas_seleccion_js;

// ---------- 13.1 Un secreto o el otro ----------
// Cada memoria: [cerrada, se pidió el primero, se pidió el segundo]. La copia solo conoce el segundo.
const SECRETOS=[[11,12],[21,22],[31,32],[41,42]],MX=i=>66+i*142,MY=112,MW=122,MH=126;
const revision=(copia,ms)=>{const pedidas=ms.map(cual).filter(x=>x>0);return {abiertas:pedidas.length,pasa:!copia||pedidas.every(x=>x===2)}};
const CERRADA=[1,0,0],PRIMERO=[0,1,0],SEGUNDO=[0,0,1];
// Una memoria que se abre entre los momentos a y b de un paso.
const abre=(a,b)=>u=>{const f=fase(u,a,b);return [1-f,0,f]};
const memorias=escena({
 tam:[680,324,36],
 controles:[elige('tipo','El billete es',['el bueno','una copia'],'Q')],sueltos:['m1','m2','m3','m4'],
 inicio:{tipo:[1,0],m1:CERRADA,m2:CERRADA,m3:CERRADA,m4:CERRADA,mira:0,todas:0,veredicto:0},libre:{mira:1,todas:1,veredicto:1},cartel:4,
 pasos:[
  {ms:2400,a:{mira:u=>u}},
  {ms:1700,a:{m1:SEGUNDO}},
  // Cada revisión empieza con un billete sin abrir. Lo perdido no vuelve.
  {ms:2300,a:{m1:()=>CERRADA,todas:1}},
  {ms:1900,a:{tipo:[0,1]}},
  {ms:3000,a:{m1:SEGUNDO,m2:PRIMERO,veredicto:1},ventana:{m1:[0,.3],m2:[.36,.66],veredicto:[.76,1]}},
  {ms:3800,a:{m1:abre(0,.2),m2:abre(.26,.46),m3:abre(.52,.72),veredicto:u=>fase(u,.82,1)}}
 ],
 zonas:S=>[S.m1,S.m2,S.m3,S.m4].flatMap((m,i)=>[0,1].map(j=>({panel:0,x:MX(i)+6,y:MY+30+j*46,w:MW-12,h:40,nombre:`Pedir el ${j?'segundo':'primer'} secreto de la memoria ${i+1}`,puesta:m[j+1]>.5,parche:{['m'+(i+1)]:m[j+1]>.5?CERRADA:j?SEGUNDO:PRIMERO}}))),
 dibuja({tipo,m1,m2,m3,m4,mira,todas,veredicto}){
  const f=tipo[1],ms=[m1,m2,m3,m4],copia=cual(tipo)===1,{abiertas,pasa}=revision(copia,ms),claro=w=>entre(w*3-2);
  let s=op(entre(todas*2-1),rect(40,58,600,212,C.Ps,C.P,2.2,16)+op(claro(1-f),fuerte(62,88,'billete',C.Pt,17,'start'))+op(claro(f),fuerte(62,88,'copia de un billete',C.Pt,17,'start'))+texto(618,88,'cien pesos',C.Pt,15,'end'));
  for(const [i,m] of ms.entries()){
   const x=MX(i),caja=(b,g)=>rect(x,MY,MW,MH,'none',b,g,10);
   let c=rect(x,MY,MW,MH,C.caja,'none',0,10)+op(m[0],caja(C.borde,2))+op(1-m[0],caja(C.suave,2))+op(f*m[1],caja(C.Q,3))+texto(x+MW/2,MY+21,`memoria ${i+1}`,C.grafito,13);
   for(const j of [0,1]){
    // De una copia solo se conoce el segundo secreto. Al primero no sabe contestar.
    const y=MY+30+j*46,o=m[j+1],otro=m[2-j],mal=j?0:f,hueco=(r,b,g)=>rect(x+6,y,MW-12,40,r,b,g,7);
    c+=hueco(C.niebla,C.linea,1.3)+op(i?0:turno(mira,j,2),hueco(C.Ps,C.P,2.2))+op(o*(1-mal),hueco(C.Ss,C.S,2.2)+op(o*2-1,fuerte(x+MW/2,y+27,SECRETOS[i][j],C.St,20)))+op(o*mal,hueco(C.Qs,C.Q,2.2)+op(o*2-1,fuerte(x+MW/2,y+26,'no contesta',C.Qt,14)));
    c+=op((1-Math.max(o,otro)*2)*mezcla(1,.35,mal),candado(x+MW/2,y+20,C.suave));
    c+=op(otro*1.6-.6,linea([[x+20,y+20],[x+MW-20,y+20]],C.linea,2)+texto(x+MW/2,y+25,'perdido',C.suave,13,'middle',`stroke="${C.niebla}" stroke-width="6" paint-order="stroke"`));
   }
   // La primera memoria empieza sola y en grande.
   s+=i?op(entre(todas*2-1),c):mover(mezcla(150,x,todas),mezcla(70,MY,todas),mover(-x,-MY,c),mezcla(1.6,1,todas));
  }
  s+=op(1-entre(todas*3),texto(392,138,'Guarda dos secretos.',C.tinta,18,'start')+texto(392,168,'Se puede pedir uno.',C.tinta,18,'start')+texto(392,198,'El otro se pierde.',C.tinta,18,'start'));
  s+=op(todas*claro(f)*claro(1-veredicto),texto(340,304,'quien copió ya leyó el segundo secreto de cada memoria',C.grafito,16));
  if(abiertas)s+=op(claro(veredicto),(pasa&&copia?no(236,304,13):si(236,304,13))+fuerte(258,310,pasa?(copia?'La copia se coló':'El billete pasó la revisión'):'La copia quedó descubierta',pasa&&copia?C.Qt:C.St,18,'start'));
  s+=op(todas*2-1,texto(340,342,abiertas?`${abiertas===1?'Una memoria abierta':abiertas+' memorias abiertas'}. Una copia se cuela ${abiertas===1?'1 de cada 2':'1 de cada '+2**abiertas} veces.`:'Todavía no se abre ninguna memoria.',C.grafito,15));
  return [lamina('',s,{w:680,h:324,y:36,desc:'Un billete con cuatro memorias, cada una con dos secretos'})];
 },
 lee({tipo,m1,m2,m3,m4}){const c=cual(tipo)===1,{abiertas,pasa}=revision(c,[m1,m2,m3,m4]);return !abiertas?'Pulsa un secreto para pedirlo. El otro de esa memoria se pierde.':`Pediste ${abiertas===1?'un secreto':abiertas+' secretos'}. ${pasa?(c?'La copia los conocía <b>todos</b> y se coló.':'El billete bueno siempre contesta.'):'La copia no pudo contestar. <b>La atrapaste.</b>'}`},
 meta:({tipo,m1,m2,m3,m4})=>{const r=revision(cual(tipo)===1,[m1,m2,m3,m4]);return cual(tipo)===1&&r.abiertas===4&&r.pasa}
});
const candado=(x,y,c)=>rect(x-8,y-2,16,12,c,'none',0,3)+trazo(`M${x-5} ${y-2}v-4a5 5 0 0 1 10 0v4`,c,2.2);

// ---------- 13.2 Cuánto conviene revisar ----------
const SIETE=veces(7,i=>i),VALOR=100,MULTA=50,DESGASTE=2.5,VENTA=20;
const pasaCopia=k=>.5**k,ganaCopia=k=>VALOR*pasaCopia(k)-MULTA*(1-pasaCopia(k)),ganaCobra=(k,q)=>(1-q)*VENTA-q*VALOR*pasaCopia(k)-DESGASTE*k;
const cobra=q=>SIETE.map(i=>ganaCobra(i,q/100));
const inspeccion=escena({
 forma:'dos',tam:[[430,360],[430,360]],
 controles:[barra('k','Memorias que abre quien cobra',0,6,1,'P'),barra('q','Copias de cada 100 billetes',0,40,5,'Q')],
 inicio:{k:0,q:0,der:0,izq:0,mixto:0,aviso:0},libre:{der:1.1,izq:1.1,mixto:0,aviso:0},cartel:3,
 salto:({k,q})=>[Math.round(k)>1,mejores(cobra(q))],
 pasos:[
  {ms:2000,a:{der:1.1}},
  {ms:2000,a:{izq:1.1}},
  {ms:1900,a:{k:2}},
  {ms:1900,a:{q:10}},
  {ms:1900,a:{mixto:1}},
  {ms:2300,a:{mixto:0,aviso:1,q:0},ventana:{mixto:[0,.35],aviso:[.5,1]}}
 ],
 dibuja({k,q,der,izq,mixto,aviso}){
  const A=SIETE.map(ganaCopia),Bq=cobra(q),conviene=ganaCopia(Math.round(k))>1e-9,claro=w=>entre(w*3-2);
  const cx=i=>54+356/7*(i+.5),e=218/170,y0=58+112*e,hs=A.map((v,i)=>v*e*fase(izq,i*.04,i*.04+.5)),falta=1-fase(izq,.8,1.05),foco=fase(izq,.75,1.05);
  // El número de la barra señalada se escribe en negritas y con centavos. Donde los demás no caben, van en pesos cerrados.
  const numero=(x,y,i,v,color,corto=v)=>{const n=entre(1-Math.abs(k-i));return op(1-n,texto(x,y,dos(corto),color,13))+op(n,texto(x,y,dos(v),color,13,'middle','font-weight="700"'))};
  // Aquí no importa la barra más alta, sino si queda por encima de cero.
  let s=texto(230,32,'lo que gana quien intenta pasar una copia',C.grafito,15);
  for(const [i,v] of A.entries()){
   const h=hs[i],b=(h,f)=>rect(cx(i)-13,h>0?y0-h:y0,26,Math.abs(h),f,'none',0,4),t=v>0?C.Q:C.N;
   s+=op(falta,b(v*e,v>0?C.Qs:C.Ns))+op(v>0?1:.45,b(h,t))+op(foco,numero(cx(i),v>0?y0-h-9:y0-h+18,i,+v.toFixed(2),v>0?C.Qt:C.grafito,v<-20?Math.round(v):v))+texto(cx(i),300,i,C.suave,13);
  }
  s+=aro(k,hs,cx,26,y0,foco*(1-mixto))+linea([[54,y0],[410,y0]],C.suave,1.4)+texto(230,330,'memorias que abre quien cobra',C.grafito,15);
  s+=op(foco*claro(1-mixto),fuerte(230,354,conviene?'Conviene copiar':'No conviene copiar',conviene?C.Qt:C.St,16));
  const vez=(i,y,t)=>rect(cx(i)-34,y,68,24,C.Ps,C.P,1.4,12)+fuerte(cx(i),y+17,t,C.Pt,13);
  s+=op(mixto,vez(1,y0-hs[1]-52,'1 de 3')+vez(2,y0-34,'2 de 3'))+op(claro(mixto),fuerte(230,354,'En promedio, copiar deja $0',C.tinta,16));
  const h=posturas(Bq,SIETE,{tope:22,bajo:cuelga(Bq,22),mia:k,foco:fase(der,.75,1.05),crece:der,B:276,A:58}),hay=entre(q/1.6);
  // El número va arriba de la barra. Si la barra cuelga, pasa abajo.
  const D=texto(230,32,'lo que gana quien cobra',C.grafito,15)+h.s+op(fase(der,.75,1.05),Bq.map((v,i)=>numero(h.cx(i),h.y(v)+mezcla(-9,17,entre(-v*4)),i,v,C.Qt)).join(''))+texto(230,330,'memorias que abre',C.grafito,15)+op(claro(1-aviso),op(1-hay*2,texto(230,354,'si nadie paga con copias',C.tinta,16))+op(hay*2-1,texto(230,354,`si ${Math.round(q)} de cada 100 billetes son copias`,C.tinta,16)))+op(claro(aviso),fuerte(230,354,'«Aquí siempre abrimos 2»',C.Pt,17));
  return [lamina('',op(.35+.65*entre(izq*4),s),{w:430,h:360,desc:'Ganancia de quien paga con una copia según las memorias que se abren'}),lamina('',op(.35+.65*entre(der*4),D),{w:430,h:360,desc:'Ganancia de quien cobra según las memorias que abre'})];
 },
 lee({k,q}){const K=Math.round(k),Q=Math.round(q/5)*5,B=SIETE.map(i=>ganaCobra(i,Q/100)),m=Math.max(...B),ms=SIETE.filter(i=>Math.abs(B[i]-m)<1e-9);return `Abrir ${K} deja <b>${dos(B[K])}</b> a quien cobra y ${dos(ganaCopia(K))} a quien copia. ${ms.includes(K)?ms.length>1?`Le da lo mismo abrir ${ms.join(' o ')}.`:'A quien cobra no le convendría abrir otra cantidad.':`A quien cobra le convendría abrir ${ms.join(' o ')}.`}`},
 meta:({k,q})=>Math.round(q/5)===6&&Math.round(k)===3
});

return {revision,memorias,pasaCopia,inspeccion};
})();
const m_curso_componentes_escenas_propio_js=(()=>{
// Capítulo 14. Un caso completo, la tanda, y el recorrido de cualquier análisis.
const {C,lamina,texto,fuerte,enLinea,op,fase,turno,cual,mezcla,entre,suave,rect,punto,linea,si,no,ficha,elige,cifra,cable}=m_curso_componentes_dibujo_js;
const {escena}=m_curso_componentes_guion_js;

// ---------- 14.1 Una tanda de tres ----------
const QUIEN=['Ana','Beto','Caro'],CONFIANZA=[250,120,0],DEBE=[200,100,0];
const ORDENES=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];
function tandaDe(o){
 const va=[0,1].map(t=>CONFIANZA[o[t]]<DEBE[t]);                       // ¿se va quien cobró en el turno t?
 return {va,recibe:[300,va[0]?200:300,300-100*va[0]-100*va[1]]};
}
const tanda=escena({
 tam:[680,392],fluida:true,
 controles:[elige('orden','Orden en que cobran',ORDENES.map(o=>o.map(i=>QUIEN[i]).join(', ')),'P')],
 inicio:{orden:[1,0,0,0,0,0],sem:0,debe:0,duele:0,fin:0},libre:{sem:3,debe:1,duele:1,fin:1},cartel:3,
 accion:{nombre:'Correr las tres semanas',clave:'sem',de:0,hasta:3,ms:4400,sola:'entera'},
 pasos:[
  {ms:2000,a:{sem:u=>u}},
  {ms:3600,a:{sem:u=>1+2*u}},
  {ms:1900,a:{sem:()=>1,debe:1}},
  {ms:2200,a:{duele:1,fin:1},ventana:{duele:[0,.6],fin:[.6,1]}},
  {ms:5400,a:{orden:[0,0,0,0,0,1],sem:u=>3*entre((u-.28)/.72)},ventana:{orden:[0,.2]}},
  {ms:5400,a:{orden:[1,0,0,0,0,0],sem:u=>3*entre((u-.28)/.72)},ventana:{orden:[0,.2]}}
 ],
 dibuja({orden,sem,debe,duele,fin}){
  const X=[124,340,556],o=ORDENES[cual(orden)],{va,recibe}=tandaDe(o),y0=104,k=.6;
  // Al cambiar el orden, cada quien camina a su nuevo lugar: unas pasan por arriba y otras por abajo.
  const [i1,i2]=ORDENES.map((_,i)=>i).sort((p,q)=>orden[q]-orden[p]).slice(0,2).sort(),w=orden[i2]/(orden[i1]+orden[i2]),nitido=fase(Math.max(...orden),.86,1);
  const x=i=>ORDENES.reduce((s,p,j)=>s+orden[j]*X[p.indexOf(i)],0),yp=i=>y0-Math.sign(ORDENES[i2].indexOf(i)-ORDENES[i1].indexOf(i))*Math.sin(Math.PI*w)*27;
  let s='';
  for(const [t,cx] of X.entries()){const v=Math.min(fase(sem-t,0,.1),t<2?1-fase(sem-t-1,0,.1):1),n=`cobra la semana ${t+1}`;s+=op(1-v,texto(cx,34,n,C.grafito,15))+op(v,fuerte(cx,34,n,C.tinta,15))+linea([[cx-96,46],[cx+96,46]],C.linea,2)+op(v,linea([[cx-96,46],[cx+96,46]],C.P,4))}
  // Cada semana llegan tres pagos, menos los de quien ya se fue. Salen de atrás de cada persona.
  for(let t=0;t<3;t++)for(let j=0;j<3;j++){
   if(j<t&&va[j])continue;
   const v=suave(entre((sem-t-.06*j)/.64));
   if(v>0&&v<1)s+=ficha(mezcla(X[j],X[t],v),y0-Math.sin(Math.PI*v)*(j===t?46:30+10*Math.abs(j-t)),'$100','R',{t:14});
  }
  for(const i of [0,1,2]){
   const t=o.indexOf(i),fuera=t<2&&va[t]?nitido*entre((sem-t-1)*4):0;
   s+=op(1-.62*fuera,punto(x(i),yp(i),31,C.Ps,C.P,2.6)+fuerte(x(i),yp(i)+6,QUIEN[i],C.tinta,17))+op(fuera,fuerte(x(i)+58,yp(i)+6,'se fue',C.Qt,15));
  }
  // Al cobrar, lo que todavía se debe contra lo que costaría irse.
  const bar=(cx,y,v,T,n,u)=>op(.28+.72*u,texto(cx-92,y-8,n,C.grafito,14,'start')+op(1-u,rect(cx-92,y,150,22,C.niebla,'none',0,4)))+op(u*5,rect(cx-92,y,Math.max(v*u*k,2),22,C[T],'none',0,4))+op(u*2-.6,fuerte(cx-92+Math.max(v*u*k,2)+8,y+17,'$'+cifra(v*u,0),C[T+'t'],15,'start'));
  // Entre un orden y otro, un poco de cada uno: las barras se estiran o se encogen mientras cada quien camina.
  const peso=f=>ORDENES.reduce((s,p,j)=>s+(orden[j]>1e-4?orden[j]*f(p):0),0),claro=w=>entre(w*3-2);
  for(const [t,cx] of X.entries()){
   const mal=t<2?peso(p=>tandaDe(p).va[t]?1:0):0,dice=(w,icono,n,color)=>op(fin*claro(w),icono(cx-80,336,12)+fuerte(cx-60,342,n,color,15,'start'));
   s+=op(nitido*(sem-t-.74)*4,fuerte(cx,164,`recibió $${recibe[t]}`,recibe[t]<300?C.Qt:C.Rt,16))+bar(cx,218,DEBE[t],'Q','al cobrar, todavía debe',debe)+bar(cx,276,peso(p=>CONFIANZA[p[t]]),'S','si se va, pierde',duele);
   s+=t===2?dice(1,si,'ya no debe nada',C.St):dice(mal,no,'le conviene irse',C.Qt)+dice(1-mal,si,'le conviene quedarse',C.St);
  }
  const falla=peso(p=>tandaDe(p).va.some(Boolean)?1:0);
  s+=op(fin*claro(falla),texto(340,380,'Con este orden, alguien cobra incompleto.',C.Qt,16))+op(fin*claro(1-falla),texto(340,380,'Con este orden, las tres reciben sus $300 completos.',C.St,16));
  return [lamina('',s,{w:680,h:392,desc:'Tres personas que ponen cien pesos por semana y cobran por turnos'})];
 },
 lee({orden}){const o=ORDENES[cual(orden)],{va,recibe}=tandaDe(o),n=o.map(i=>QUIEN[i]);return !va[0]&&!va[1]?'Las tres cumplen y cada quien recibe <b>$300</b>.':`${va[0]&&va[1]?`${n[0]} y ${n[1]} se van`:`${va[0]?n[0]:n[1]} se va`} después de cobrar. ${n[2]} recibe <b>$${recibe[2]}</b>${recibe[1]<300?` y ${n[1]}, $${recibe[1]}`:''}.`},
 meta:({orden})=>cual(orden)===1
});

// ---------- 14.2 El recorrido de un análisis ----------
const PARTES=['Pregunta','Modelo','Estrategias','Informe','Límites'],COL=['X','Y','P','S','N'];
const FICHAS=[
 [['¿En qué orden','deben cobrar?'],['tres personas','dos decisiones','todo en pesos'],['todas cumplen'],['solo aguanta','un orden de seis'],['nadie se enferma','ni es pariente']],
 [['¿Cuánto debe','pagar quien gana?'],['dos sobres','valores ocultos','todo en pesos'],['decir la verdad'],['con la segunda','postura, sí'],['nadie se pone','de acuerdo']],
 [['¿Cuántas','memorias abrir?'],['quien paga','y quien cobra','todo en pesos'],['a veces una,','a veces dos'],['quedan 10 copias','de cada 100'],['los precios','son inventados']]];
const metodo=escena({
 tam:[760,264,10],fluida:true,
 controles:[elige('caso','El recorrido de',['la tanda','la subasta','el billete'],'N')],
 inicio:{caso:[1,0,0],t:0},libre:{t:6},cartel:5,
 accion:{nombre:'Recorrerlo otra vez',clave:'t',de:0,hasta:6,ms:7000,sola:'entera'},
 pasos:[1,2,3,4,5,6].map(t=>({ms:t===5?3400:1500,a:{t}})),
 dibuja({caso,t}){
  const w=128,h=116,y=74,x=i=>14+i*151,claro=w=>entre(w*3-2);let s='';
  // Las cajas se encienden en orden: primero llega el cable y luego se abre la caja.
  const llega=[t,t-1,t-2,t-3,t-5],vuelta=fase(t-4,0,.5),ronda=entre((t-4.42)/.58);
  for(const [i,T] of ['X','Y','P','S'].entries())s+=cable(T,[[x(i)+w+2,y+h/2],[x(i+1)-3,y+h/2]],{u:fase(llega[i+1],0,.3),g:3.4,r:0});
  // Del informe se regresa al modelo, y se vuelve a pasar por las tres cajas.
  s+=cable('S',[[x(3)+w/2,y+h+4],[x(3)+w/2,y+h+54],[x(1)+w/2,y+h+54],[x(1)+w/2,y+h+6]],{u:vuelta,g:3.4,r:18,tenue:.16})+op(vuelta*4-3,enLinea((x(1)+x(3)+w)/2,y+h+59,'corregir y volver a correr',C.St,15));
  for(const [i,T] of COL.entries()){
   const o=i?fase(llega[i],.06,.85):fase(llega[0],0,.8),X=x(i);
   const caja=(b,f,c,g)=>rect(X,y,w,h,C.caja,'none',0,10)+rect(X,y,w,32,f,'none',0,10)+rect(X,y+20,w,12,f)+rect(X,y,w,h,'none',b,g,10)+fuerte(X+w/2,y+22,PARTES[i],c,15.5);
   s+=op(i>0&&i<4?turno(ronda,i-1,3):0,rect(X-7,y-7,w+14,h+14,C[T],'none',0,15,'opacity=".3"'));
   s+=op(.3,caja(C.suave,C.niebla,C.grafito,1.6))+op(o,caja(C[T],C[T+'s'],C[T+'t'],2.6)+caso.map((v,q)=>{const l=FICHAS[q][i];return op(claro(v),l.map((r,j)=>texto(X+w/2,y+58+(3-l.length)*9+j*20,r,C.tinta,14.5)).join(''))}).join(''));
  }
  s+=caso.map((v,q)=>op(claro(v),texto(380,42,['cómo se analizó la tanda','cómo se analizó la subasta','cómo se analizó el billete'][q],C.grafito,16))).join('');
  return [lamina('',s,{w:760,h:264,y:10,desc:'Cinco cajas en fila: pregunta, modelo, estrategias, informe y límites, con un regreso del informe al modelo'})];
 },
 lee({caso}){return ['La pregunta tenía seis respuestas posibles y el motor dejó una.','La pregunta era de sí o no, y la respuesta cambió con una línea de las reglas.','La respuesta no fue un número fijo, y eso llevó a otra pregunta: qué pasa si la regla se anuncia.'][cual(caso)]},
 meta:({caso})=>cual(caso)===2
});

return {ORDENES,tandaDe,tanda,metodo};
})();
const m_curso_componentes_catalogo_js=(()=>{
const {procesos,componer,tipos}=m_curso_componentes_escenas_sistemas_js;
const {dilema,crece,bidireccional,piezas}=m_curso_componentes_escenas_juegos_js;
const {cables,interior,curry,etiquetas,enfoque}=m_curso_componentes_escenas_lentes_js;
const {cuerdas,renglon,parentesis,paralelo}=m_curso_componentes_escenas_composicion_js;
const {puntas,identidad,esquina,ensamble,pelar}=m_curso_componentes_escenas_concretos_js;
const {seleccion,reparam,nash,motor}=m_curso_componentes_escenas_seleccion_js;
const {observa,cadenaPrecios,vecindario,aprende}=m_curso_componentes_escenas_mas_js;
const {revisar,senal,idioma,informe}=m_curso_componentes_escenas_profesional_js;
const {subasta,reserva,sorteo}=m_curso_componentes_escenas_subastas_js;
const {compromiso,extorsion,fila}=m_curso_componentes_escenas_compromisos_js;
const {validadores,soborno,retiro,veto}=m_curso_componentes_escenas_protocolos_js;
const {memorias,inspeccion}=m_curso_componentes_escenas_billetes_js;
const {tanda,metodo}=m_curso_componentes_escenas_propio_js;
const catalogo={procesos,componer,tipos,dilema,crece,bidireccional,piezas,cables,interior,curry,etiquetas,enfoque,cuerdas,renglon,parentesis,paralelo,puntas,identidad,esquina,ensamble,pelar,seleccion,reparam,nash,motor,observa,precios:cadenaPrecios,vecindario,aprende,revisar,senal,idioma,informe,subasta,reserva,sorteo,compromiso,extorsion,fila,validadores,soborno,retiro,veto,memorias,inspeccion,tanda,metodo};

return {catalogo};
})();
const m_curso_componentes_cose_js=(()=>{
// Pasa un dibujo al siguiente tocando solo lo que cambió. Las figuras escriben su SVG completo en cada cuadro. Aquí se
// comparan los dos textos, pieza por pieza, y el navegador nada más se entera de lo que de veras se movió.
const ETIQUETA=/<(\/?)([\w:-]+)([^>]*?)(\/?)>/g,ATRIBUTO=/([\w:-]+)="([^"]*)"/g;
const arboles=new WeakMap();
let molde=null;

// Las piezas de primer nivel de un trozo de SVG. Lo escribe dibujo.js, así que siempre viene bien formado.
function trocea(s){
 const r=[],e=new RegExp(ETIQUETA);let hondo=0,ini=0,fin=0,dentro=0,q='',at='',m;
 while((m=e.exec(s))){
  if(m[1]){if(!--hondo){fin=e.lastIndex;r.push({q,at,todo:s.slice(ini,fin),dentro:s.slice(dentro,m.index),hijos:null,nodo:null})}continue}
  if(!hondo){
   if(m.index>fin)r.push({q:'',at:'',todo:s.slice(fin,m.index),dentro:'',hijos:null,nodo:null});
   ini=m.index;q=m[2];at=m[3];dentro=e.lastIndex;
   if(m[4]){fin=dentro;r.push({q,at,todo:m[0],dentro:'',hijos:null,nodo:null});continue}
  }
  if(!m[4])hondo++;
 }
 if(fin<s.length)r.push({q:'',at:'',todo:s.slice(fin),dentro:'',hijos:null,nodo:null});
 return r;
}
const llano=s=>s.includes('&')?s.replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&quot;','"').replaceAll('&amp;','&'):s;
const hijosDe=(v,caja)=>{if(!v.hijos){v.hijos=trocea(v.dentro);let n=caja.firstChild;for(const h of v.hijos){h.nodo=n;n=n?.nextSibling}}return v.hijos};
const crea=t=>{molde??=document.createElementNS('http://www.w3.org/2000/svg','svg');molde.innerHTML=t;return molde.firstChild};
// Dos piezas se parecen si solo cambian sus números.
const firma=p=>p.firma??=p.q+p.at.replace(/[-\d.]+/g,'')+p.dentro.slice(0,360).replace(/[-\d.]+/g,'');

function atributos(nodo,antes,ahora){
 const v=new Map(Array.from(antes.matchAll(ATRIBUTO),m=>[m[1],m[2]]));
 for(const [,k,x] of ahora.matchAll(ATRIBUTO)){if(v.get(k)!==x)nodo.setAttributeNS(k.startsWith('xml:')?'http://www.w3.org/XML/1998/namespace':null,k,llano(x));v.delete(k)}
 for(const k of v.keys())nodo.removeAttribute(k);
}
function pieza(v,n){
 const nodo=n.nodo=v.nodo;
 if(v.todo===n.todo){n.hijos=v.hijos;return}
 if(!n.q){nodo.data=llano(n.todo);return}
 if(v.at!==n.at)atributos(nodo,v.at,n.at);
 if(v.dentro!==n.dentro)hermanos(nodo,v,n);else n.hijos=v.hijos;
}
// Con quién va cada pieza nueva. Si apareció o se fue alguna, se busca el acomodo en el que más piezas se parecen.
function parejas(a,b){
 if(a.length===b.length&&a.every((x,i)=>x.q===b[i].q))return b.map((_,i)=>i);
 const A=a.length,B=b.length,t=Array.from({length:A+1},()=>new Int32Array(B+1));
 const vale=(i,j)=>a[i].q!==b[j].q?0:firma(a[i])===firma(b[j])?5:1;
 for(let i=A-1;i>=0;i--)for(let j=B-1;j>=0;j--){const w=vale(i,j);t[i][j]=Math.max(t[i+1][j],t[i][j+1],w?w+t[i+1][j+1]:0)}
 const r=new Array(B).fill(-1);
 for(let i=0,j=0;i<A&&j<B;){const w=vale(i,j);if(w&&t[i][j]===w+t[i+1][j+1]){r[j++]=i++}else if(t[i][j]===t[i+1][j])i++;else j++}
 return r;
}
function hermanos(caja,v,n){
 const a=hijosDe(v,caja),b=n.hijos=trocea(n.dentro);let i=0,x=a.length,y=b.length;
 while(i<x&&i<y&&a[i].todo===b[i].todo)pieza(a[i],b[i++]);
 while(x>i&&y>i&&a[x-1].todo===b[y-1].todo)pieza(a[--x],b[--y]);
 if(i===x&&i===y)return;
 const p=a.slice(i,x),q=b.slice(i,y),con=parejas(p,q);let sigue=x<a.length?a[x].nodo:null;
 const quedan=new Set(con);
 for(const [j,h] of p.entries())if(!quedan.has(j))h.nodo.remove();
 for(let j=q.length-1;j>=0;j--){
  const h=q[j];
  if(con[j]>=0)pieza(p[con[j]],h);else caja.insertBefore(h.nodo=crea(h.todo),sigue);
  sigue=h.nodo;
 }
}
// Pone en caja el dibujo svg. antes: el texto con el que se construyó lo que ya tiene adentro, si se sabe cuál fue.
function cose(caja,svg,antes){
 const n={q:'·',at:'',todo:svg,dentro:svg,hijos:null,nodo:caja},v=arboles.get(caja)||(antes===undefined?null:{q:'·',at:'',todo:antes,dentro:antes,hijos:null,nodo:caja});
 if(v)pieza(v,n);else caja.innerHTML=svg;
 arboles.set(caja,n);
}

return {trocea,cose};
})();
const m_curso_componentes_figuras_js=(()=>{
// Reproductor de escenas: explicación por pasos, controles que siempre responden y un reto que se comprueba solo.
//
// Dos reglas para que el movimiento se sienta natural:
//   1. El tiempo de una figura solo corre hacia adelante. Para volver a empezar no se rebobina: el dibujo de antes
//      se disuelve sobre el nuevo, como un corte suave de cine.
//   2. Lo que mueve la persona contesta de inmediato y se asienta despacio.
const {RITMOS,xml,entre,suave,sale,valorEn,indiceDe,cual,uno,fichasDe}=m_curso_componentes_dibujo_js;
const {mezclar,igual}=m_curso_componentes_guion_js;
const {cose}=m_curso_componentes_cose_js;

// Abre una ventana y detiene la página de atrás. Al cerrarse la última, la página vuelve a correr.
function muestraDialogo(d){
 document.body.classList.add('con-dialogo');
 d.addEventListener('close',()=>{if(!document.querySelector('dialog[open]'))document.body.classList.remove('con-dialogo')},{once:true});
 d.showModal();
}

const quietud=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
const FUNDE=300,MANO=140;      // lo que tarda un fundido y lo que tarda el dibujo en alcanzar a un control
const enRitmo=r=>r+'×';
// Lo que un paso se queda quieto después de moverse. Va con la velocidad, pero nunca deja menos tiempo del que hace
// falta para leer su texto: unas 22 letras por segundo, contando lo que duró el movimiento.
const reposa=(letras,mueve,ritmo)=>Math.max(1700/ritmo,(900+42*letras)/ritmo,400+44*letras-mueve);
const elegida=w=>{const k=cual(w);return w[k]>.3?k:-1};
const toma=(o,claves)=>Object.fromEntries(claves.map(q=>[q,o[q]]));
// Ancho, alto y altura en la que empieza cada lámina.
const panelTam=(e,i)=>{const [w,h,y=0]=Array.isArray(e.tam[0])?e.tam[i]:e.tam;return [w,h,y]};

const mando=(nombre,p,S)=>{
 const id='mando-'+nombre+'-'+p.clave,color=`style="--c:var(--${p.tipo});--ct:var(--${p.tipo}t);--cs:var(--${p.tipo}s)`;
 if(p.clase==='barra'){
  const i=indiceDe(p,S[p.clave]);
  return `<div class="barra" ${color}"><label for="${id}">${p.nombre}</label><input id="${id}" data-clave="${p.clave}" type="range" min="0" max="${p.cuenta}" step="1" value="${i}" aria-valuetext="${xml(p.ver(S[p.clave]))}" style="--lleno:${100*i/p.cuenta}%"><output for="${id}">${xml(p.ver(S[p.clave]))}</output></div>`;
 }
 const k=elegida(S[p.clave]);
 return `<div class="elige" role="group" aria-label="${xml(p.nombre.replace(/<[^>]+>/g,''))}" ${color}"><span>${p.nombre}</span><div>${p.opciones.map((o,i)=>`<button type="button" data-clave="${p.clave}" data-i="${i}" aria-pressed="${i===k}">${o}</button>`).join('')}</div></div>`;
};

// HTML inicial: el primer cuadro de la explicación, con todo el relato escrito para quien lee sin JavaScript.
function panelInicial(nombre,e,{iconos,pregunta,relato,reto}){
 const S=e.reposo,n=relato.length;
 const arte=e.dibuja(S).map((p,i)=>{const [w,h]=panelTam(e,i);return p.startsWith('<svg')?`<div class="panel" style="--w:${w};--h:${h}"><div class="tinta" style="aspect-ratio:${w}/${h}">${p}</div></div>`:`<div class="panel texto"><div class="tinta libre">${p}</div></div>`}).join('');
 const marcas=relato.map(({titulo},i)=>`<button type="button" class="tramo" aria-label="Paso ${i+1} de ${n}. ${titulo.llano}" title="${titulo.llano}"><i></i></button>`).join('');
 const dicho=relato.map(({titulo,texto,voz})=>`<li data-voz="${xml(voz)}"><strong>${titulo.html}</strong><span>${texto}</span></li>`).join('');
 const mandos=e.controles.map(p=>mando(nombre,p,S)).join('');
 const accion=e.accion?`<button type="button" class="lanzar">${iconos.play}<span>${xml(e.accion.nombre)}</span></button>`:'';
 // Con el teléfono parado, las letras de una figura ancha quedan muy chicas.
 const gira=e.forma==='una'&&e.tam[0]>=620?'<p class="gira">Con el teléfono de lado se ve más grande.</p>':'';
 return `<div class="lab"><div class="arte ${e.forma}">${arte}</div>${gira}
<div class="guion"><div class="mando"><button type="button" class="redondo antes" aria-label="Paso anterior">${iconos.izq}</button><button type="button" class="toca" aria-label="Reproducir la explicación">${iconos.pausa}${iconos.play}${iconos.otra}</button><button type="button" class="redondo despues" aria-label="Paso siguiente">${iconos.der}</button></div>
<div class="relato"><div class="tramos" role="group" aria-label="Pasos de la explicación">${marcas}</div><ol aria-live="polite"><li class="pregunta activo"><strong>${pregunta}</strong><span>Pulsa ▶ para verlo en ${n} pasos.</span></li>${dicho}</ol></div></div>
<div class="explora"><h4>Explora</h4><div class="mandos">${mandos}${accion}<p class="lee" aria-live="off">${e.lee(S)}</p></div></div>
<div class="reto"><h4>Reto</h4><p><span class="meta">${reto.texto}</span> <span class="logro" hidden>${iconos.check}${reto.listo}</span></p></div></div>`;
}

// Copia las clases de un árbol a otro con la misma forma. Dice si se pudo.
function retoca(a,b){
 const x=a.children,y=b.children;if(x.length!==y.length)return false;
 if(!y.length)return a.textContent===b.textContent;
 for(let i=0;i<y.length;i++){if(x[i].tagName!==y[i].tagName||!retoca(x[i],y[i]))return false;if(x[i].className!==y[i].className)x[i].className=y[i].className}
 return true;
}

function montar(catalogo,almacen,{alEmpezar=()=>{}}={}){
 const visor=document.getElementById('visor'),hueco=visor.querySelector('.visor-hueco');
 const jugadores=[],molde=document.createElement('template');
 let activo=null,abierto=null,dormido=null,ritmo=RITMOS[0],habla=false,voces=[];
 const sinte=globalThis.speechSynthesis;
 const calma=()=>Boolean(quietud?.matches);

 function jugador(el){
  const nombre=el.dataset.lab,e=catalogo[nombre],{estados,pasos,controles,abierto:vista,accion,asas,zonas,meta}=e;
  const lab=el.querySelector('.lab'),n=pasos.length;
  const tintas=[...lab.querySelectorAll('.tinta')],paneles=[...lab.querySelectorAll('.panel')];
  const marcas=[...lab.querySelectorAll('.tramo')],dicho=[...lab.querySelectorAll('.relato li')];
  const boton=lab.querySelector('.toca'),antes=lab.querySelector('.antes'),despues=lab.querySelector('.despues');
  const lee=lab.querySelector('.lee'),lanza=lab.querySelector('.lanzar'),reto=lab.querySelector('.reto');
  const barras=controles.filter(p=>p.clase==='barra').map(p=>{const caja=lab.querySelector('input[data-clave="'+p.clave+'"]');return {p,caja,sale:caja.nextElementSibling,visto:null}});
  const eligen=controles.filter(p=>p.clase==='elige').map(p=>({p,botones:[...lab.querySelectorAll('button[data-clave="'+p.clave+'"]')],visto:null}));
  const vectores=Object.keys(e.reposo).filter(q=>Array.isArray(e.reposo[q]));
  let S={...e.reposo},k=-1,modo='reposo',tarea=null,cuadro=0,pendiente=0;
  // destino: a dónde va lo que movió la persona. Los controles y la lectura lo enseñan desde el primer momento.
  let destino=null,capas=[],huella=null,brinco=[],fresco=false;
  // inicial: el dibujo es todavía el que vino escrito en la página.
  const visto=tintas.map(()=>null);let leido=null,inicial=true;

  // Puntos que se arrastran y zonas que se pulsan: botones encima del dibujo.
  const agarres=asas.map(h=>{
   const b=document.createElement('button');b.type='button';b.className='asa';b.style.setProperty('--c',`var(--${h.tipo||'N'})`);
   b.setAttribute('aria-label',h.nombre+'. Arrástralo o usa las flechas del teclado');
   paneles[h.panel||0].append(b);
   const [W,H,Y]=panelTam(e,h.panel||0);let tomado=false;
   // Mientras se arrastra, el punto va pegado al dedo. Al soltarlo se acomoda en la rejilla.
   const lleva=ev=>{const r=paneles[h.panel||0].querySelector('.tinta').getBoundingClientRect();explorar(h.pon(S,(ev.clientX-r.left)/r.width*W,Y+(ev.clientY-r.top)/r.height*H),0)};
   b.addEventListener('pointerdown',ev=>{if(ev.button)return;tomado=true;b.setPointerCapture?.(ev.pointerId);b.classList.add('tomada');lleva(ev);ev.preventDefault();b.focus({preventScroll:true})});
   b.addEventListener('pointermove',ev=>{if(tomado)lleva(ev)});
   for(const t of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(t,()=>{if(!tomado)return;tomado=false;b.classList.remove('tomada');explorar(ajusta(toma(S,barras.map(q=>q.p.clave))))});
   b.addEventListener('keydown',ev=>{
    const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[ev.key];
    if(!d||ev.ctrlKey||ev.metaKey||ev.altKey)return;
    ev.preventDefault();ev.stopPropagation();explorar(ajusta(h.tecla({...S,...destino},...d)));
   });
   return {h,b};
  });
  const puestas=(zonas?zonas(S):[]).map((z,i)=>{
   const b=document.createElement('button');b.type='button';b.className='zona'+(z.w?' recta':'');
   b.addEventListener('click',()=>{const q=zonas({...S,...destino})[i];if(q.parche)explorar(q.parche,q.ms??480)});
   paneles[z.panel||0].append(b);return b;
  });
  const ajusta=p=>{const s={...p};for(const {p:q} of barras)if(q.clave in s)s[q.clave]=valorEn(q,indiceDe(q,s[q.clave]));return s};

  // Disuelve lo que está a la vista sobre lo que se va a pintar. Cada foto queda debajo de las anteriores,
  // así dos fundidos seguidos no brincan. Ir más rápido no los acorta: un fundido corto se ve como un parpadeo.
  const calmado=ms=>ms/Math.min(1,ritmo);
  function funde(ms=FUNDE,cuales=null){
   if(fresco||calma())return;fresco=true;
   for(const x of paneles){const v=x.querySelectorAll('.foto');if(v.length>3)v[v.length-1].remove()}
   for(const [i,x] of tintas.entries()){
    if(x.classList.contains('libre')||!x.firstElementChild||cuales&&!cuales.includes(i))continue;
    const f=document.createElement('div');f.className='foto';f.setAttribute('aria-hidden','true');
    f.append(x.firstElementChild.cloneNode(true));x.after(f);
    f.animate([{opacity:1},{opacity:0}],{duration:calmado(ms),easing:'ease-in-out',fill:'forwards'}).finished.then(()=>f.remove(),()=>f.remove());
   }
  }
  // Una opción distinta cambia letreros y colores de golpe. Se nota aquí y se disuelve. Las escenas con fluida:true
  // no lo necesitan, porque pasan de una opción a la otra poco a poco. Una escena puede avisar de otros cambios de
  // golpe con salto: da una clave por panel, y el panel cuya clave cambia también se disuelve.
  const lugares=()=>vectores.map(q=>{const w=S[q],i=cual(w);return w[i]>.02?i:-1}),salto=()=>e.salto?e.salto(S):[];
  const narra=()=>{const l=e.lee({...S,...destino});if(l!==leido){leido=l;lee.innerHTML=l}};
  function pinta(listo=false){
   const h=lugares(),j=salto();
   if(!listo){
    if(huella){if(!e.fluida&&h.some((x,i)=>x!==huella[i]&&x>=0&&huella[i]>=0))funde(240);else{const q=j.map((x,i)=>x!==brinco[i]?i:-1).filter(i=>i>=0);if(q.length)funde(220,q)}}
    const a=e.dibuja(S),escrito=inicial?e.dibuja(e.reposo):[];inicial=false;
    tintas.forEach((x,i)=>{
     if(a[i]===visto[i])return;visto[i]=a[i];
     // En las ventanas de código solo cambian las clases, para que el encendido sea gradual.
     if(x.classList.contains('libre')){molde.innerHTML=a[i];if(retoca(x,molde.content))return;x.innerHTML=a[i];return}
     cose(x,a[i],escrito[i]);
    });
    // Durante la explicación la lectura está oculta: no se toca hasta que haga falta.
    if(modo!=='guion')narra();
   }
   huella=h;brinco=j;fresco=false;
   for(const b of barras){
    const v=destino&&b.p.clave in destino?destino[b.p.clave]:S[b.p.clave],x=(v-b.p.min)/b.p.paso,i=indiceDe(b.p,v);
    if(b.visto!==x){
     // Durante la explicación el control se desliza en lugar de brincar de un número al siguiente.
     const suelto=Math.abs(x-i)>1e-6;b.visto=x;
     b.caja.step=suelto?'any':'1';if(Number(b.caja.value)!==(suelto?x:i))b.caja.value=String(suelto?x:i);
     b.caja.style.setProperty('--lleno',100*entre(x/b.p.cuenta)+'%');
     const t=b.p.ver(valorEn(b.p,i));if(b.sale.value!==t){b.sale.value=t;b.caja.setAttribute('aria-valuetext',t)}
    }
   }
   for(const q of eligen){const i=elegida(destino&&q.p.clave in destino?destino[q.p.clave]:S[q.p.clave]);if(q.visto!==i){q.visto=i;q.botones.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))}}
   for(const {h,b} of agarres){
    const p=h.donde(S),[W,H,Y]=panelTam(e,h.panel||0);b.hidden=!p;
    if(p){b.style.left=p[0]/W*100+'%';b.style.top=(p[1]-Y)/H*100+'%'}
   }
   if(zonas)zonas({...S,...destino}).forEach((z,i)=>{
    const b=puestas[i],[W,H,Y]=panelTam(e,z.panel||0),t=b.style;
    t.left=z.x/W*100+'%';t.top=(z.y-Y)/H*100+'%';
    if(z.w){t.width=z.w/W*100+'%';t.height=z.h/H*100+'%'}else t.width=2*z.r/W*100+'%';
    if(b.getAttribute('aria-label')!==z.nombre)b.setAttribute('aria-label',z.nombre);
    if('puesta' in z){const v=String(Boolean(z.puesta));if(b.getAttribute('aria-pressed')!==v)b.setAttribute('aria-pressed',v)}
   });
  }

  // Una tarea es una lista de tramos con duración. Solo hay una a la vez.
  function late(ahora){
   cuadro=0;if(!tarea)return;
   tarea.t+=Math.min(60,ahora-(tarea.ult??ahora));tarea.ult=ahora;
   while(tarea){
    const p=tarea.lista[tarea.i],dura=typeof p.ms==='function'?p.ms():p.ms;
    if(p.aguarda&&p.aguarda())tarea.t=Math.min(tarea.t,dura-1);
    const u=dura<=0?1:entre(tarea.t/dura);
    p.paso?.(u);
    if(u<1)break;
    tarea.t-=Math.max(0,dura);tarea.i++;
    if(tarea.i>=tarea.lista.length){const f=tarea.fin;tarea=null;f?.();break}
   }
   if(tarea&&!cuadro)cuadro=requestAnimationFrame(late);
  }
  const corre=(lista,fin)=>{cancelAnimationFrame(cuadro);tarea={lista,i:0,t:0,fin};cuadro=requestAnimationFrame(late)};
  // Detiene lo que esté corriendo. Lo que la persona ya había pedido se da por hecho.
  function alto(){
   cancelAnimationFrame(cuadro);cuadro=0;tarea=null;lanza?.classList.remove('activo');
   if(destino){S={...S,...destino};destino=null}
   for(const c of capas)c.animate([{opacity:1},{opacity:0}],{duration:140,fill:'forwards'}).finished.then(()=>c.remove(),()=>c.remove());
   capas=[];
  }
  function hacia(fin,claves,ms,curva=suave){
   let de=null;
   return {ms:calma()?0:ms,paso(u){de??=toma(S,claves);const v=curva(u),s={};for(const q of claves)s[q]=mezclar(de[q],fin[q],v);S={...S,...s};pinta()}};
  }
  const difieren=(fin,claves=Object.keys(fin))=>claves.filter(q=>!igual(S[q],fin[q]));
  // Pasa a otro momento de la figura con un fundido. Devuelve la pausa que conviene antes de seguir.
  function corta(fin){
   const falta=difieren(fin);if(!falta.length)return [];
   funde();S={...S,...toma(fin,falta)};pinta();
   return [{ms:()=>calma()?0:calmado(FUNDE*.55)}];
  }

  function muestra(i){
   dicho.forEach((x,j)=>x.classList.toggle('activo',j===i+1));
   marcas.forEach((x,j)=>{x.classList.toggle('hecho',j<i);if(j!==i)x.style.setProperty('--u',0);if(j===i)x.setAttribute('aria-current','step');else x.removeAttribute('aria-current')});
   antes.setAttribute('aria-disabled',String(i<=0));despues.setAttribute('aria-disabled',String(i===n-1));
  }
  const llena=(i,u)=>marcas[i].style.setProperty('--u',u);
  function luz(estado){
   boton.classList.toggle('fin',estado==='fin');boton.classList.toggle('tocando',estado==='si');lab.classList.toggle('andando',estado==='si');
   boton.setAttribute('aria-label',estado==='si'?'Pausar la explicación':estado==='fin'?'Repetir la explicación':'Reproducir la explicación');
  }
  function entra(i,solo){
   reclama();alto();modo='guion';k=i;lab.classList.add('en-guion');lab.classList.remove('libre');
   lee.setAttribute('aria-live','off');muestra(i);luz(solo?'si':'no');
   const b=pasos[i],letras=dicho[i+1].getAttribute('data-voz').length;
   const ms=()=>calma()?0:b.ms/ritmo,pausa=()=>reposa(letras,ms(),ritmo),lista=corta(e.en(i,0));
   let dijo=false;
   lista.push({ms,paso(u){
    if(!dijo){dijo=true;di(dicho[i+1])}
    S={...(u<1?e.en(i,u):estados[i])};pinta();llena(i,solo?u*ms()/(ms()+pausa()):u);
   }});
   if(solo)lista.push({ms:pausa,aguarda:()=>habla&&sinte?.speaking,paso:u=>llena(i,(ms()+u*pausa())/(ms()+pausa()))});
   corre(lista,()=>{llena(i,1);if(solo&&i<n-1)entra(i+1,true);else{luz(i===n-1?'fin':'no');acaba()}});
  }
  function pausa(){if(!tarea||tarea.quieta)return false;tarea.quieta=true;cancelAnimationFrame(cuadro);cuadro=0;luz('no');sinte?.cancel();return true}
  function sigue(){if(!tarea?.quieta)return;reclama();tarea.quieta=false;tarea.ult=undefined;if(modo==='guion')luz('si');cuadro=requestAnimationFrame(late)}
  function alterna(){
   if(modo==='guion'&&tarea){if(tarea.quieta)sigue();else pausa();return}
   entra(modo==='guion'&&k<n-1?k+1:modo==='libre'&&k>0&&k<n-1?k:0,true);
  }
  // Avanzar durante un movimiento lo completa. Otra pulsación pasa al paso siguiente.
  function paso(d){
   if(modo==='libre'){entra(Math.max(k,0),false);return}
   if(d>0&&k>=0&&tarea&&difieren(estados[k]).length){alto();sinte?.cancel();corta(estados[k]);llena(k,1);luz(k===n-1?'fin':'no');acaba();return}
   const a=k+d;if(a>=0&&a<n)entra(a,false);
  }
  function suelta(){
   reclama();sinte?.cancel();
   if(modo==='libre')return;
   modo='libre';lab.classList.add('libre');lab.classList.remove('en-guion');lee.setAttribute('aria-live','polite');luz('no');
   if(k>=0)llena(k,1);
  }
  const acaba=()=>{if(activo===yo)activo=null};
  // Si alguien interrumpe un paso a la mitad, los controles que iban en camino se acomodan en el lugar más cercano.
  function asienta(){
   const s={};
   for(const {p:q} of barras){const v=valorEn(q,indiceDe(q,S[q.clave]));if(v!==S[q.clave])s[q.clave]=v}
   for(const q of [...eligen.map(x=>x.p.clave),...e.sueltos])if(Array.isArray(S[q])){const w=S[q],i=cual(w),z=uno(w[i]>.3?i:-1,w.length);if(!igual(w,z))s[q]=z}
   return s;
  }
  // Lo que cambió la persona se sigue con el dibujo. Lo que aún no se había mostrado aparece con un fundido.
  function explorar(parche,ms=MANO,luego=acaba){
   suelta();alto();clearTimeout(pendiente);pendiente=setTimeout(juzga,ms+460);
   parche={...asienta(),...parche};
   corta(toma(vista,Object.keys(vista).filter(q=>!(q in parche))));
   if(!ms||calma()){S={...S,...parche};pinta();luego();return}
   destino=parche;
   corre([hacia(parche,Object.keys(parche),ms,sale)],()=>{destino=null;pinta();luego()});
   pinta();
  }
  // Al soltar un control, la vuelta empieza cuando el dibujo ya alcanzó a la mano.
  function alSoltar(f){if(tarea&&destino)tarea.fin=()=>{destino=null;pinta();f()};else f()}
  function juzga(){if(modo!=='libre'||reto.classList.contains('logrado')||!meta({...S,...destino}))return;logra();almacen.reto(nombre)}
  function logra(){reto.classList.add('logrado');reto.querySelector('.logro').hidden=false}
  // El botón de la figura: todo desde el principio. Con un parche, primero se acomoda lo que se eligió.
  function lanzar(parche){
   suelta();alto();
   parche={...asienta(),...parche};if(!Object.keys(parche).length)parche=null;
   const {clave,ms,de=0,hasta=1}=accion,lista=corta({...vista,[clave]:de});
   if(parche&&!calma()){destino=parche;pinta();lista.push(hacia(parche,Object.keys(parche),460,sale))}else if(parche)S={...S,...parche};
   lista.push({ms:calma()?0:()=>ms/ritmo,paso(u){if(destino){destino=null}S={...S,[clave]:de+(hasta-de)*u};pinta()}});
   lanza.classList.add('activo');corre(lista,()=>{lanza.classList.remove('activo');acaba();juzga()});
  }
  // Segunda vuelta: el resultado se queda a la vista y las fichas corren encima.
  function repasa(){
   alto();pinta();if(calma()){acaba();return}
   const {clave,ms,de=0,hasta=1}=accion;reclama();
   capas=tintas.map(x=>{const c=document.createElement('div');c.className='capa';c.setAttribute('aria-hidden','true');x.after(c);return c});
   corre([{ms:()=>ms/ritmo,paso(u){const f=fichasDe(()=>e.dibuja({...S,[clave]:de+(hasta-de)*u}));capas.forEach((c,i)=>{if(!tintas[i].classList.contains('libre'))cose(c,f[i])})}}],()=>{for(const c of capas)c.remove();capas=[];acaba();juzga()});
  }
  function reinicia(){suelta();alto();funde();S={...e.reposo};k=-1;modo='reposo';lab.classList.remove('libre','en-guion');muestra(-1);marcas.forEach(x=>x.style.setProperty('--u',0));luz('no');acaba();pinta()}
  function reclama(){if(activo&&activo!==yo)activo.pausa();dormido=null;alEmpezar();activo=yo}
  // En papel no hay ▶: la figura que nadie ha tocado se imprime con su cuadro más completo.
  function imprime(si){if(modo==='reposo'&&k<0){S={...(si?e.base:e.reposo)};fresco=true;pinta()}if(si)narra()}

  boton.addEventListener('click',alterna);
  antes.addEventListener('click',()=>paso(-1));despues.addEventListener('click',()=>paso(1));
  marcas.forEach((x,i)=>{
   x.addEventListener('click',()=>entra(i,false));
   x.addEventListener('keydown',ev=>{
    if(ev.ctrlKey||ev.metaKey||ev.altKey)return;
    const a={ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:n-1}[ev.key];
    if(typeof a==='number'&&a>=0&&a<n){ev.preventDefault();ev.stopPropagation();entra(a,false);marcas[a].focus({preventScroll:true})}
   });
  });
  // sola: qué pasa con el movimiento al cambiar un control. true, las fichas corren encima. 'entera', se repite todo.
  const vuelve=clave=>accion?.sola&&!calma()&&(!accion.con||accion.con.includes(clave));
  for(const b of barras){
   const {clave}=b.p,entera=()=>{b.caja.step='1'};
   b.caja.addEventListener('pointerdown',entera);b.caja.addEventListener('keydown',entera);
   b.caja.addEventListener('input',()=>{b.visto=null;explorar({[clave]:valorEn(b.p,Math.round(Number(b.caja.value)))})});
   b.caja.addEventListener('change',()=>{if(vuelve(clave))alSoltar(accion.sola==='entera'?()=>lanzar():repasa)});
  }
  for(const q of eligen)q.botones.forEach((b,i)=>b.addEventListener('click',()=>{
   const parche={[q.p.clave]:uno(i,q.p.opciones.length)};
   if(!vuelve(q.p.clave))explorar(parche,620);
   else if(accion.sola==='entera')lanzar(parche);
   else explorar(parche,460,repasa);
  }));
  lanza?.addEventListener('click',()=>lanzar());
  const yo={el,nombre,lab,pausa,sigue,alterna,paso,reinicia,pinta,logra,imprime,colorea(){inicial=false;pinta()},estado:()=>S,explorar};
  muestra(-1);pinta(true);
  return yo;
 }

 // Voz del navegador, solo si hay una en español.
 function di(li){
  if(!habla||!sinte||!voces.length)return;
  sinte.cancel();const u=new SpeechSynthesisUtterance(li.getAttribute('data-voz'));
  u.voice=voces[0];u.lang=voces[0].lang;u.rate=1+.3*(ritmo-1);sinte.speak(u);
 }
 function buscaVoces(){
  const orden=v=>/es[-_]MX/i.test(v.lang)?0:/es[-_](US|419)/i.test(v.lang)?1:2;
  voces=(sinte?.getVoices?.()||[]).filter(v=>/^es/i.test(v.lang)).sort((a,b)=>orden(a)-orden(b));
  for(const b of document.querySelectorAll('.voz'))b.hidden=!voces.length;
 }
 if(sinte){buscaVoces();sinte.addEventListener?.('voiceschanged',buscaVoces)}

 // Si la figura sale de la pantalla se detiene, y al volver sigue donde iba.
 const duerme=()=>{const j=activo;if(j?.pausa())dormido=j};
 const despierta=()=>{const j=dormido;dormido=null;j?.sigue()};
 const mira=typeof IntersectionObserver==='function'?new IntersectionObserver(es=>{
  if(!visor.open)for(const x of es){if(!x.isIntersecting&&activo?.el===x.target)duerme();else if(x.isIntersecting&&dormido?.el===x.target)despierta()}
 }):null;
 const acerca=typeof IntersectionObserver==='function'?new IntersectionObserver(es=>{for(const x of es)jugadores.find(j=>j.el===x.target).lab.classList.toggle('cerca',x.isIntersecting)},{rootMargin:'60% 0px'}):null;
 for(const el of document.querySelectorAll('[data-lab]')){
  if(!catalogo[el.dataset.lab])continue;
  const j=jugador(el);jugadores.push(j);mira?.observe(el);acerca?.observe(el);
  if(almacen.retos.has(j.nombre))j.logra();
  el.querySelector('.ampliar').addEventListener('click',()=>abrir(j));
 }
 for(const b of document.querySelectorAll('.ritmo'))b.addEventListener('click',()=>{
  ritmo=RITMOS[(RITMOS.indexOf(ritmo)+1)%RITMOS.length];
  for(const x of document.querySelectorAll('.ritmo')){x.textContent=enRitmo(ritmo);x.setAttribute('aria-label','Velocidad '+enRitmo(ritmo)+'. Cambiar')}
 });
 for(const b of document.querySelectorAll('.voz'))b.addEventListener('click',()=>{
  habla=!habla;if(!habla)sinte?.cancel();
  for(const x of document.querySelectorAll('.voz')){x.setAttribute('aria-pressed',String(habla));x.title=habla?'Silenciar la narración':'Narrar en voz alta'}
 });

 // El visor traslada la figura completa y la devuelve a su lugar.
 function abrir(j){
  if(visor.open)return;
  const vacio=document.createElement('div');vacio.className='vacio';vacio.style.height=j.lab.offsetHeight+'px';
  j.lab.replaceWith(vacio);hueco.replaceChildren(j.lab);
  visor.style.setProperty('--cap',getComputedStyle(j.el).getPropertyValue('--cap'));
  visor.querySelector('h2').textContent=j.el.getAttribute('aria-label');
  visor.querySelector('.visor-numero').textContent='Figura '+j.el.dataset.numero;
  abierto={j,vacio};muestraDialogo(visor);hueco.scrollTop=0;
 }
 function cerrar(){if(!abierto)return;const {j,vacio}=abierto;abierto=null;j.pausa();vacio.replaceWith(j.lab);hueco.replaceChildren()}
 visor.addEventListener('close',cerrar);
 visor.querySelector('.reinicia').addEventListener('click',()=>abierto?.j.reinicia());
 visor.addEventListener('keydown',ev=>{
  if(!abierto||ev.defaultPrevented||ev.ctrlKey||ev.metaKey||ev.altKey||ev.target.matches('input,textarea,a'))return;
  if(ev.key==='ArrowLeft'||ev.key==='ArrowRight'){ev.preventDefault();abierto.j.paso(ev.key==='ArrowLeft'?-1:1)}
  if(ev.key===' '&&!ev.target.matches('button')){ev.preventDefault();abierto.j.alterna()}
 });
 const pausarTodo=()=>{dormido=null;activo?.pausa()};
 document.addEventListener('visibilitychange',()=>{if(document.hidden)duerme();else despierta()});
 window.addEventListener('beforeprint',()=>{pausarTodo();if(visor.open)visor.close();jugadores.forEach(j=>j.imprime(true))});
 window.addEventListener('afterprint',()=>jugadores.forEach(j=>j.imprime(false)));
 quietud?.addEventListener('change',pausarTodo);
 return {pausarTodo,repinta:()=>jugadores.forEach(j=>j.colorea()),jugadores};
}

return {muestraDialogo,quietud,enRitmo,reposa,panelInicial,montar};
})();
const m_curso_componentes_lenguaje_js=(()=>{
// El lenguaje [opengame| … |] de Open Game Engine, traducido a Haskell común.
// Cada campo conserva su renglón, así un error del compilador se puede señalar donde se escribió.
//
//   inputs : x ; feedback : s ; operation : g ; outputs : y ; returns : r ;
//      se vuelve   line (\conocido -> x) (g) (\todo -> r)
//
// Lo «conocido» en un renglón son las variables que ya salieron. «todo» incluye también las que
// salen después, porque los pagos se calculan cuando la partida ya terminó.

class ErrorDeLenguaje extends Error{constructor(mensaje,linea){super(mensaje);this.linea=linea}}
const CAMPOS=['inputs','feedback','operation','outputs','returns','label'];

// Quita comentarios // y {- -} sin mover nada de lugar.
function limpia(t){
 let s='',i=0,cadena=false;
 while(i<t.length){
  const c=t[i],d=t[i+1];
  if(cadena){s+=c;if(c==='\\'){s+=d??'';i++}else if(c==='"')cadena=false;i++}
  else if(c==='"'){cadena=true;s+=c;i++}
  else if(c==='/'&&d==='/'){while(i<t.length&&t[i]!=='\n'){s+=' ';i++}}
  else if(c==='{'&&d==='-'){let n=0;do{if(t[i]==='{'&&t[i+1]==='-'){n++;s+='  ';i+=2}else if(t[i]==='-'&&t[i+1]==='}'){n--;s+='  ';i+=2}else{s+=t[i]==='\n'?'\n':' ';i++}}while(n&&i<t.length)}
  else{s+=c;i++}
 }
 return s;
}
// Parte por un separador que no esté dentro de paréntesis, corchetes, llaves o comillas.
function parte(t,sep){
 const piezas=[];let n=0,ini=0,cadena=false;
 for(let i=0;i<t.length;i++){
  const c=t[i];
  if(cadena){if(c==='\\')i++;else if(c==='"')cadena=false;continue}
  if(c==='"')cadena=true;
  else if('([{'.includes(c))n++;
  else if(')]}'.includes(c))n--;
  else if(c===sep&&!n){piezas.push([ini,t.slice(ini,i)]);ini=i+1}
 }
 piezas.push([ini,t.slice(ini)]);return piezas;
}
const lista=t=>{const p=parte(t,',').map(x=>x[1].trim());return p.length===1&&!p[0]?[]:p};
const tupla=xs=>xs.length===1?xs[0]:'('+xs.join(', ')+')';

function lee(cuerpo,fila0){
 const t=limpia(cuerpo),fila=i=>fila0+(t.slice(0,i).match(/\n/g)||[]).length;
 // Los separadores :---: dividen los bordes del interior.
 const zonas=[];let ini=0;
 for(const m of t.matchAll(/:-+:/g)){zonas.push([ini,t.slice(ini,m.index)]);ini=m.index+m[0].length}
 zonas.push([ini,t.slice(ini)]);
 if(zonas.length>3)throw new ErrorDeLenguaje('Un bloque lleva a lo más dos separadores :---:. Aquí hay '+(zonas.length-1)+'.',fila(zonas[3][0]));
 const campos=([desde,z])=>{
  const out=[];
  for(const [i,crudo] of parte(z,';')){
   if(!crudo.trim())continue;
   const m=/^\s*([A-Za-z_]\w*)\s*:(?![:=])/.exec(crudo),donde=desde+i+crudo.search(/\S/);
   if(!m||!CAMPOS.includes(m[1]))throw new ErrorDeLenguaje(m?`«${m[1]}» no es un campo. Los campos son inputs, feedback, operation, outputs y returns.`:/--/.test(crudo)?'Aquí adentro los comentarios empiezan con //.':`No entiendo «${crudo.trim().split('\n')[0].slice(0,40)}». Revisa si falta un punto y coma antes.`,fila(donde));
   // Un campo que se tragó al siguiente delata un punto y coma faltante.
   const resto=crudo.slice(m[0].length),k=CAMPOS.map(c=>resto.search(new RegExp('(^|\\n)\\s*'+c+'\\s*:(?!:)'))).filter(x=>x>=0);
   if(k.length)throw new ErrorDeLenguaje(`Falta un punto y coma al final de «${m[1]}».`,fila(donde));
   out.push({campo:m[1],texto:resto.replace(/\s+$/,''),fila:fila(donde+m[0].trimStart().length)});
  }
  return out;
 };
 let borde={},salida={},medio;
 const bordes=(z,a,b)=>{const o={};for(const c of campos(z)){if(c.campo!==a&&c.campo!==b)throw new ErrorDeLenguaje(`En ese borde solo van «${a}» y «${b}».`,c.fila);o[c.campo]=c}return o};
 if(zonas.length===3){borde=bordes(zonas[0],'inputs','feedback');medio=zonas[1];salida=bordes(zonas[2],'outputs','returns')}
 else if(zonas.length===2){
  const a=campos(zonas[0]);
  if(a.some(c=>c.campo==='operation')){medio=zonas[0];salida=bordes(zonas[1],'outputs','returns')}
  else{borde=bordes(zonas[0],'inputs','feedback');medio=zonas[1]}
 }else medio=zonas[0];
 const lineas=[];let l=null;
 for(const c of campos(medio)){
  const orden=CAMPOS.indexOf(c.campo);
  if(c.campo==='label')continue;
  if(!l||orden<=l.orden){l={orden:-1};lineas.push(l)}
  l[c.campo]=c;l.orden=orden;
 }
 for(const l of lineas)if(!l.operation)throw new ErrorDeLenguaje('A este renglón le falta «operation».',Object.values(l).find(x=>x?.fila)?.fila??fila0);
 if(!lineas.length)throw new ErrorDeLenguaje('El bloque está vacío. Necesita al menos una «operation».',fila0);
 return {borde,lineas,salida};
}

function escribe({borde,lineas,salida},fila0,sangria){
 const v=c=>c?lista(c.texto.replace(/\s*\n\s*/g,' ')):[],bruto=c=>{if(!c||!c.texto.trim())return '()';return lista(c.texto).length>1?'('+c.texto.trim()+')':c.texto.trim()};
 const cov=[tupla(v(borde.inputs))];for(const l of lineas)cov.push(`(${cov.at(-1)}, ${tupla(v(l.outputs))})`);
 const con=[];con[lineas.length]=`(${cov.at(-1)}, ${tupla(v(salida.returns))})`;
 for(let i=lineas.length;i>0;i--)con[i-1]=`(${con[i]}, ${tupla(v(lineas[i-1].feedback))})`;
 let s='(',f=fila0;
 const pon=(t,fila)=>{while(fila>f){s+='\n'+' '.repeat(sangria);f++}const r=t.split('\n');s+=r.map((x,i)=>i?' '.repeat(sangria)+x.trim():x).join('\n');f+=r.length-1};
 pon(`opens (\\${con[0]} -> ${bruto(borde.feedback)})`,borde.feedback?.texto.trim()?borde.feedback.fila:fila0);
 lineas.forEach((l,i)=>{
  pon(` >>> line (\\${cov[i]} -> `,l.inputs?.fila??l.operation.fila);pon(bruto(l.inputs)+')',l.inputs?.fila??f);
  pon(' (',l.operation.fila);pon(bruto(l.operation)+')',l.operation.fila);
  pon(` (\\${con[i+1]} -> `,l.returns?.texto.trim()?l.returns.fila:f);pon(bruto(l.returns)+')',f);
 });
 pon(` >>> closes (\\${cov.at(-1)} -> ${bruto(salida.outputs)}))`,salida.outputs?.fila??f);
 return [s,f];
}

// Traduce todos los bloques de un programa. El número de renglones no cambia.
// Los módulos sueltos del motor original no hacen falta: OpenGames ya trae todas las piezas.
function expande(codigo){
 codigo=codigo.replace(/^\{-# LANGUAGE [^\n]*\b(?:QuasiQuotes|TemplateHaskell|DataKinds)\b[^\n]*#-\}/gm,'').replace(/^import OpenGames\.[^\n]*/gm,'');
 let s='',i=0;
 for(;;){
  const a=codigo.indexOf('[opengame|',i);
  if(a<0)return s+codigo.slice(i);
  const b=codigo.indexOf('|]',a);
  const fila=(codigo.slice(0,a).match(/\n/g)||[]).length+1;
  if(b<0)throw new ErrorDeLenguaje('El bloque [opengame| no se cierra con |].',fila);
  const cuerpo=codigo.slice(a+10,b),total=(cuerpo.match(/\n/g)||[]).length,col=a-codigo.lastIndexOf('\n',a-1);
  const [t,f]=escribe(lee(cuerpo,fila),fila,col+1);
  s+=codigo.slice(i,a)+t+('\n'+' '.repeat(col+1)).repeat(Math.max(0,fila+total-f));
  i=b+2;
 }
}

return {expande};
})();
const m_curso_componentes_haskell_js=(()=>{
// Laboratorio de Haskell: editor con colores, compilador real en el navegador y retos que se comprueban solos.
const {SITIO}=m_curso_componentes_dibujo_js;
const {colorear}=m_curso_componentes_colores_js;
const {expande}=m_curso_componentes_lenguaje_js;

const $=(q,e=document)=>e.querySelector(q);
const limpia=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const normal=s=>s.replace(/[ \t]+$/gm,'').replace(/\n+$/,'').trim();

// ---------- El compilador ----------
const LIMITE=12000;
let modulo=null,espera=null,fuente=null;
const local=globalThis.location?.protocol==='file:';
const base=globalThis.document?new URL(SITIO.raiz+'haskell/',document.baseURI).href:'';
function carga(){
 return modulo??=(async()=>{
  if(local){
   // Sin servidor los navegadores no dejan leer archivos vecinos. Esta copia viaja como texto.
   await new Promise((bien,mal)=>{const s=document.createElement('script');s.src=base+'mhs-local.js';s.onload=bien;s.onerror=()=>mal(Error('Falta haskell/mhs-local.js'));document.head.append(s)});
   const {js,wasm}=globalThis.MHS_LOCAL,crudo=atob(wasm),bytes=new Uint8Array(crudo.length);
   for(let i=0;i<crudo.length;i++)bytes[i]=crudo.charCodeAt(i);
   fuente=js;
   return WebAssembly.compile(bytes);
  }
  const r=await fetch(base+'mhs.wasm');
  if(!r.ok)throw Error('No se pudo descargar el compilador ('+r.status+')');
  return WebAssembly.compile(await r.arrayBuffer());
 })().catch(e=>{modulo=null;throw e});
}
async function obrero(){
 const m=await carga();
 const w=local?new Worker(URL.createObjectURL(new Blob([OBRERO+'\n;var arranca=prepara;prepara=d=>{arranca(d);\n(0,eval)('+JSON.stringify(fuente)+')};'],{type:'text/javascript'}))):new Worker(base+'obrero.js');
 w.postMessage({modulo:m,guion:local?'':base+'mhs.js'});
 return w;
}
/* El programa del obrero se incrusta al construir, para la copia sin servidor. */
const OBRERO=globalThis.document?.getElementById('obrero')?.textContent||'';
// Siempre hay un obrero de reserva con el compilador ya cargado.
const calienta=()=>{espera??=obrero().catch(e=>{espera=null;throw e});return espera};
let turno=null;
async function correr(archivos,{alEscribir=()=>{}}={}){
 turno?.('otro');
 const w=await calienta();espera=null;
 return new Promise(bien=>{
  let texto='',t0=performance.now();
  const acaba=estado=>{clearTimeout(reloj);w.terminate();turno=null;setTimeout(()=>calienta().catch(()=>{}),60);bien({estado,texto,ms:performance.now()-t0})};
  const reloj=setTimeout(()=>acaba('tiempo'),LIMITE);
  turno=acaba;
  w.onmessage=({data})=>{
   if(data.texto!==undefined){texto+=data.texto;alEscribir(texto)}
   if('fin' in data)acaba(data.fin);
   if(data.fallo)acaba('fallo');
  };
  w.onerror=e=>{e.preventDefault?.();acaba('fallo')};
  w.postMessage({archivos});
 });
}
const detener=()=>turno?.('alto');

// ---------- Mensajes del compilador, en español ----------
const casos=[
 [/type mismatch\s+expected: ([\s\S]+?)\n\s+actual:\s+([^\n]+)/,(_,a,b)=>`Los tipos no coinciden. Se esperaba <code>${a.trim()}</code> y llegó <code>${b.trim()}</code>.`],
 [/undefined value: (\S+)/,(_,n)=>`No conozco el nombre <code>${n}</code>. Puede estar mal escrito o sin definir.`],
 [/undefined (?:type|type constructor|class): (\S+)/,(_,n)=>`No conozco el tipo <code>${n}</code>.`],
 [/undefined (?:constructor|pattern): (\S+)/,(_,n)=>`No conozco el constructor <code>${n}</code>.`],
 [/no instance for \(?Show \(?(.*-&gt;.*?)\)*\s*(?:\n|$)/,(_,t)=>`No se puede mostrar una función (<code>${t}</code>). Le falta algún argumento.`],
 [/no instance for \(Show (.+?)\)\s*(?:\n|$)/,(_,t)=>`Haskell no sabe cómo mostrar un valor de tipo <code>${t}</code>. Hace falta <code>deriving Show</code> en su definición.`],
 [/no instance for \(IsString (.+?)\)\s*(?:\n|$)/,(_,t)=>`Aquí hay un texto entre comillas, pero ${/^[a-z]\w*$/.test(t)?'se necesita otra cosa':`se necesita un <code>${t}</code>`}.`],
 [/no instance for \((?:Num|Fractional) (.+?)\)\s*(?:\n|$)/,(_,t)=>`Aquí hay un número, pero se necesita <code>${t}</code>.`],
 [/no instance for \((.+?)\)\s*(?:\n|$)/,(_,t)=>`Falta la instancia <code>${t}</code>.`],
 [/error: syntax/,()=>'No pude leer el programa a partir de aquí. Suele ser un paréntesis, una coma, una flecha o la sangría.'],
 [/occurs check[^\n]*: (.+)/,(_,t)=>`Un tipo tendría que contenerse a sí mismo (<code>${t}</code>). Suele faltar o sobrar un argumento.`],
 [/_ cannot be used as a variable/,()=>'Aquí queda un hueco <code>_</code> por completar.'],
 [/Module not found: (\S+)/,(_,m)=>`No encuentro el módulo <code>${m}</code>.`],
 [/(?:multiply defined|duplicate)[^\n]*?:? (\S+)/i,(_,n)=>`<code>${n}</code> está definido dos veces.`],
 [/Non-exhaustive patterns &quot;\w+\.hs&quot;,(\d+)|Non-exhaustive patterns "\w+\.hs",(\d+)/,(_,a,b)=>`Faltó un caso. Ninguna ecuación de la línea ${a||b} cubre el valor que llegó.`],
 [/uncaught exception: error: "[^"]*",\d+:\d+: ([^\n]+)/,(_,m)=>`El programa se detuvo: ${m}.`],
 [/uncaught exception: ([^\n]+)/,(_,m)=>`El programa se detuvo: ${m}.`]
];
function explica(texto,corrido=0){
 const crudo=limpia(texto),sitio=/(\w+)\.hs:(\d+):(\d+): error/.exec(texto)||/"(\w+)\.hs",(\d+):(\d+)/.exec(texto);
 let dicho='';
 for(const [r,f] of casos){const m=r.exec(crudo);if(m){dicho=f(...m);break}}
 return {dicho:dicho||'El compilador encontró un problema.',linea:sitio?Number(sitio[2])-(sitio[1]==='Celda'?1:0)-corrido:0,columna:sitio?Number(sitio[3]):0,archivo:sitio?.[1]||'',crudo};
}

// ---------- Programas completos ----------
const importa=c=>[...c.matchAll(/^import .*$/gm)].map(m=>m[0]);
// Un solo archivo, sin módulos propios, para GHC o Play Haskell.
function autonomo(codigo,motor){
 if(/^import OpenGames\b/m.test(codigo)){
  // El motor bayesiano completo y el programa, ya sin el lenguaje [opengame| |].
  const m=motor['OpenGames.hs'],c=expande(codigo),pragmas=[...m.matchAll(/^\{-# LANGUAGE [^\n]*/gm)].map(x=>x[0]).join('\n');
  const suyas=[...new Set([...importa(m),...importa(c).filter(l=>!/^import OpenGames\b/.test(l))])].join('\n');
  const cuerpo=t=>t.replace(/^\{-# LANGUAGE[^\n]*\n/gm,'').replace(/^module \w+ where\n/m,'').replace(/^import .*\n/gm,'').trim();
  return pragmas+'\nmodule Main where\n\n'+suyas+'\n\n'+cuerpo(m)+'\n\n-- ===== Tu programa =====\n'+cuerpo(c).replace(/[ \t]+$/gm,'').replace(/\n{3,}/g,'\n\n')+'\n';
 }
 // Lo que el programa oculta de un módulo con hiding se quita también de la copia.
 const ocultos=[...codigo.matchAll(/^import (?:Arena|Juegos|Lentes) hiding \((.*)\)\s*$/gm)].flatMap(m=>m[1].split(',').map(x=>x.trim().replace(/^\((.+)\)$/,'$1')));
 const literal=x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
 const oculta=s=>ocultos.reduce((t,n)=>t.split(/\n(?=\n*-- \| )/).filter(b=>!new RegExp('^\\(?'+literal(n)+'\\)? +::','m').test(b)).join('\n').replace(/^infixr 4 .*$/m,l=>{const v=l.slice(9).split(',').map(x=>x.trim()).filter(x=>x!==n);return v.length?'infixr 4 '+v.join(', '):''}),s);
 const quita=s=>oculta(s.replace(/^\{-# LANGUAGE[^\n]*\n/gm,'').replace(/^module \w+ where\n/m,'').replace(/^import (Arena|Juegos|Lentes)\b.*\n/gm,''));
 const usa=importa(codigo),piezas=[];
 const juegos=usa.some(l=>/^import Juegos\b/.test(l)),arena=juegos||usa.some(l=>/^import Arena\b/.test(l));
 const otras=usa.filter(l=>!/^import (Arena|Juegos|Lentes)\b/.test(l));
 if(arena)piezas.push(quita(motor['Arena.hs']));
 if(juegos)piezas.push(quita(motor['Juegos.hs']));
 if(usa.some(l=>/^import Lentes\b/.test(l)))piezas.push(quita(motor['Lentes.hs']));
 return '{-# LANGUAGE GADTs #-}\nmodule Main where\n'+(otras.length?'\n'+otras.join('\n')+'\n':'')+'\n'+piezas.map(p=>p.trim()+'\n\n').join('')+'-- ===== Tu programa =====\n'+codigo.replace(/^\{-# LANGUAGE[^\n]*\n/gm,'').replace(/^module \w+ where\n/m,'').replace(/^import .*\n/gm,'').trim()+'\n';
}

// Una expresión se evalúa en un módulo aparte que importa el programa.
const celda=(programa,expr)=>({
 'Celda.hs':'module Celda where\n'+programa.replace(/^module Main where\s*$/m,''),
 'Main.hs':'module Main where\n'+importa(programa).join('\n')+'\nimport Celda hiding (main)\nmain :: IO ()\nmain = '+expr+'\n'
});

// ---------- Editor ----------
function editor(caja,{alCambiar=()=>{},alCorrer=()=>{}}={}){
 const area=$('textarea',caja),tinta=$('pre code',caja),raya=$('.raya',caja);
 // Los renglones por completar llevan una franja que se mueve con el texto.
 let huecos=[],renglones=area.value.split('\n').length;
 const franjas=()=>{caja.querySelectorAll('.falta').forEach(x=>x.remove());for(const [a,b] of huecos){const d=document.createElement('div');d.className='falta';d.style.setProperty('--l',a-1);d.style.setProperty('--n',b-a+1);caja.prepend(d)}};
 const marca=h=>{huecos=h.map(x=>[...x]);renglones=area.value.split('\n').length;franjas()};
 const sigue=()=>{
  const n=area.value.split('\n').length,d=n-renglones;renglones=n;if(!d||!huecos.length)return;
  const en=area.value.slice(0,area.selectionStart).split('\n').length-Math.max(d,0);
  huecos=huecos.map(([a,b])=>en<a?[a+d,b+d]:en<=b?[a,b+d]:[a,b]).filter(([a,b])=>b>=a);franjas();
 };
 const muestra=l=>{const alto=parseFloat(getComputedStyle(area).lineHeight)||24;caja.scrollTo({top:Math.max(0,(l-1)*alto-caja.clientHeight*.38),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})};
 const pinta=()=>{tinta.innerHTML=colorear(area.value)+'\n';area.style.height='auto';area.style.height=area.scrollHeight+'px'};
 const senala=l=>{raya.hidden=!l;if(l){raya.style.setProperty('--l',l-1);const y=raya.offsetTop;if(y<caja.scrollTop||y>caja.scrollTop+caja.clientHeight-40)muestra(l)}};
 const inserta=t=>{area.setRangeText(t,area.selectionStart,area.selectionEnd,'end');area.dispatchEvent(new Event('input'))};
 area.addEventListener('input',()=>{pinta();sigue();senala(0);alCambiar(area.value)});
 area.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();alCorrer();return}
  if(e.key==='Escape'){area.blur();return}
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.key==='Tab'&&!e.shiftKey){e.preventDefault();inserta('  ')}
  if(e.key==='Enter'){
   const antes=area.value.slice(0,area.selectionStart),renglon=antes.slice(antes.lastIndexOf('\n')+1),sangria=/^\s*/.exec(renglon)[0];
   e.preventDefault();inserta('\n'+sangria+(/(\bwhere|\bdo|\bof|=|->)\s*$/.test(renglon)?'  ':''));
  }
 });
 area.addEventListener('scroll',()=>{tinta.parentElement.scrollLeft=area.scrollLeft});
 pinta();
 return {get valor(){return area.value},pon(v,h=[]){area.value=v;pinta();senala(0);marca(h)},senala,pinta,marca,muestra,area,get huecos(){return huecos}};
}

// ---------- Cada laboratorio de la página ----------
function talleres(datos,motor,almacen){
 const avisa=(t,s,c='')=>{const e=$('.estado',t);e.textContent=s;e.className='estado '+c};
 const todos=[...document.querySelectorAll('[data-taller]')].map(t=>{
  const id=t.dataset.taller,d=datos[id],guardado=almacen.codigo(id);
  const pantalla=$('.salida',t),boton=$('.correr',t),alto=$('.alto',t),consulta=$('.consulta',t),logro=$('.logro',t);
  let inicio=null,ocupado=false;
  const ed=editor($('.editor',t),{alCambiar(v){almacen.guarda(id,v===inicio?null:v)},alCorrer:()=>corre()});
  inicio=ed.valor;ed.marca(d.antes);
  if(guardado&&guardado!==inicio){ed.pon(guardado,guardado.split('\n').length===inicio.split('\n').length?d.antes:[]);avisa(t,'Se recuperó el código de la última visita.')}
  const escribe=(html,clase='')=>{pantalla.innerHTML=html;pantalla.className='salida '+clase;pantalla.hidden=false};
  const libre=s=>{ocupado=s;boton.disabled=s;alto.hidden=!s};
  function logra(nuevo){t.classList.add('logrado');logro.hidden=false;if(nuevo)almacen.taller(id)}
  if(almacen.talleres.has(id))logra(false);
  async function lanza(archivos,mira){
   if(ocupado)return null;
   libre(true);avisa(t,'Compilando…');
   const lento=setTimeout(()=>avisa(t,'Descargando el compilador de Haskell. Solo pasa la primera vez…'),900);
   let r;
   try{
    calienta().then(()=>{clearTimeout(lento);if(ocupado)avisa(t,'Compilando…')},()=>{});
    r=await correr(archivos,{alEscribir:x=>{if(!/\.hs:\d+:\d+: error/.test(x))escribe(limpia(x))}});
   }catch(e){clearTimeout(lento);libre(false);avisa(t,'');escribe('No se pudo cargar el compilador. Hace falta conexión la primera vez.','mal');return null}
   clearTimeout(lento);libre(false);
   if(r.estado==='alto'||r.estado==='otro'){avisa(t,'Detenido.');return null}
   if(r.estado==='tiempo'){avisa(t,'');escribe(limpia(r.texto)+'\n<strong>Lo detuve a los 12 segundos.</strong> Tal vez hay una recursión que nunca termina.','mal');return null}
   if(r.estado==='mucho'){avisa(t,'');escribe(limpia(r.texto.slice(0,4000))+'\n<strong>Demasiada salida.</strong> Aquí corté.','mal');return null}
   return mira(r);
  }
  function falla(r){
   const e=explica(r.texto);
   ed.senala(e.archivo&&e.archivo!=='Main'&&e.archivo!=='Celda'?0:e.linea);
   avisa(t,'');
   const corte=r.texto.search(/\n?mhs: uncaught|\w+\.hs:\d+:\d+: error/),antes=corte>0?limpia(r.texto.slice(0,corte))+'\n':'';
   escribe(antes+`<strong>${e.linea?`Línea ${e.linea}. `:''}</strong>${e.dicho}<details><summary>Mensaje original</summary>${limpia(corte>=0?r.texto.slice(corte).trim():r.texto.trim())}</details>`,'mal');
  }
  // El lenguaje [opengame| |] se traduce antes de compilar. Sus errores se explican igual que los de Haskell.
  function traduce(c){
   try{return expande(c)}catch(e){
    if(!e.linea)throw e;
    ed.senala(e.linea);avisa(t,'');escribe(`<strong>Línea ${e.linea}. </strong>${limpia(e.message)}`,'mal');return null;
   }
  }
  function corre(){
   ed.senala(0);
   const programa=traduce(ed.valor);if(programa===null)return Promise.resolve(false);
   return lanza({...motor,'Main.hs':programa},r=>{
    if(r.estado!==0){falla(r);return false}
    escribe(limpia(r.texto)||'<span class="nada">El programa terminó sin escribir nada.</span>');
    const bien=normal(r.texto)===normal(d.esperado);
    avisa(t,bien?'':`Corrió en ${(r.ms/1000).toFixed(1)} s. La salida es distinta de la que se espera.`);
    if(bien)logra(true);
    return bien;
   });
  }
  async function pregunta(expr){
   const programa=traduce(ed.valor);if(programa===null)return;
   const manda=c=>({...motor,...celda(programa,c)});
   ed.senala(0);
   await lanza(manda('print ('+expr+')'),async r=>{
    if(r.estado!==0&&/no instance for \(Show \(?IO/.test(r.texto))return lanza(manda(expr),q=>q.estado!==0?falla(q):(avisa(t,''),escribe(`<span class="pide">ghci&gt; ${colorear(expr)}</span>\n${limpia(q.texto)}`)));
    if(r.estado!==0){falla(r);return}
    avisa(t,'');escribe(`<span class="pide">ghci&gt; ${colorear(expr)}</span>\n${limpia(r.texto)}`);
   });
  }
  boton.addEventListener('click',corre);alto.addEventListener('click',detener);
  $('.hueco',t)?.addEventListener('click',()=>{
   const l=ed.huecos[0]?.[0]||d.antes[0][0],ini=ed.valor.split('\n').slice(0,l-1).join('\n').length+(l>1?1:0),fin=ed.valor.indexOf('\n',ini);
   ed.area.focus({preventScroll:true});ed.area.setSelectionRange(fin<0?ed.valor.length:fin,fin<0?ed.valor.length:fin);ed.muestra(l);
  });
  $('.otra',t).addEventListener('click',()=>{ed.pon(inicio,d.antes);almacen.guarda(id,null);pantalla.hidden=true;avisa(t,'Código inicial restablecido.')});
  $('.ver',t)?.addEventListener('click',e=>{
   if(e.currentTarget.getAttribute('aria-pressed')==='true'){ed.pon(e.currentTarget.dataset.mio,JSON.parse(e.currentTarget.dataset.huecos));e.currentTarget.setAttribute('aria-pressed','false');e.currentTarget.textContent='Ver solución'}
   else{e.currentTarget.dataset.mio=ed.valor;e.currentTarget.dataset.huecos=JSON.stringify(ed.huecos);ed.pon(d.solucion,d.despues);e.currentTarget.setAttribute('aria-pressed','true');e.currentTarget.textContent='Quitar la solución'}
  });
  $('.copia',t).addEventListener('click',async e=>{
   const b=e.currentTarget;
   try{await navigator.clipboard.writeText(ed.valor);b.textContent='Copiado'}catch{ed.area.select();b.textContent='Con Ctrl+C'}
   setTimeout(()=>{b.textContent='Copiar'},1600);
  });
  $('.baja',t).addEventListener('click',()=>{
   const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([autonomo(ed.valor,motor)],{type:'text/plain;charset=utf-8'}));a.download=d.archivo;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
  });
  consulta?.addEventListener('submit',e=>{e.preventDefault();const c=$('input',consulta).value.trim();if(c)pregunta(c)});
  for(const b of t.querySelectorAll('.prueba'))b.addEventListener('click',()=>{$('input',consulta).value=b.textContent;pregunta(b.textContent)});
  return {t,id,ed,corre,pregunta};
 });
 // El compilador se descarga cuando el primer laboratorio está por aparecer, no antes.
 if('IntersectionObserver' in globalThis&&todos.length){
  const o=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){o.disconnect();calienta().catch(()=>{})}},{rootMargin:'900px'});
  for(const {t} of todos)o.observe(t);
 }
 document.fonts?.ready.then(()=>todos.forEach(x=>x.ed.pinta()));
 return todos;
}

return {calienta,correr,detener,explica,autonomo,celda,editor,talleres};
})();
const m_curso_componentes_portada_js=(()=>{
// La portada del LaTeX, encendida: un lente con sus seis cables que hace las cuentas de una cafetería.
const {cose}=m_curso_componentes_cose_js;
const {RITMOS,C,conPaleta,corriente,caja,texto,fuerte,letra,pulso,fase,suave,mezcla,op,pesos,ancho}=m_curso_componentes_dibujo_js;

const demanda=y=>Math.max(0,29-2*y);
const cuentas=({p,x})=>{const y=p+x,r=demanda(y);return {p,x,y,r,s:r,q:p*r}};
const oscuro={lamina:'#1e2230',papel:'#1e2230',caja:'#343a4c',borde:'#ffffff',tinta:'#ffffff',grafito:'#c3c8d6',suave:'#8f96ab',niebla:'#2a3042',sobre:'#141824'};
const DURA=5.6,PAUSA=1.9;      // lo que tardan las fichas y lo que se espera antes de la siguiente vuelta, en segundos a 1×
const formas={
 ancho:{w:1200,h:404,cx:600,cy:186,m:80,x0:235,x1:965,py:34,dx:42,dy:42,l:46,f:62},
 chico:{w:420,h:500,cx:210,cy:214,m:62,x0:20,x1:400,py:58,dx:30,dy:32,l:34,f:48}
};
// La vuelta no tiene principio ni fin a la vista. Los cables siempre están encendidos, y cada número conserva
// el valor de la vuelta anterior (antes) hasta que llega la ficha con el nuevo.
function lenteVivo(forma,estado,t=DURA,antes=estado){
 return conPaleta(oscuro,()=>{
  const g=formas[forma],v=cuentas(estado),w=cuentas(antes),{cx,cy,m,dx,dy,x0,x1,py}=g,arr=cy-dy,ab=cy+dy,ch=forma==='chico',tm=ch?16:19;
  const cables=[
   {T:'X',ps:[[x0,arr],[cx-m,arr]],a:.3,b:1.25,v:pesos(v.x)},
   {T:'P',ps:[[cx-dx,py],[cx-dx,cy-m]],a:.45,b:1.25,v:pesos(v.p)},
   {T:'Y',ps:[[cx+m,arr],[x1,arr]],a:1.55,b:2.55,v:pesos(v.y)},
   {T:'R',ps:[[x1,ab],[cx+m,ab]],a:2.95,b:3.95,v:v.r},
   {T:'S',ps:[[cx-m,ab],[x0,ab]],a:4.25,b:5.2,v:v.s},
   {T:'Q',ps:[[cx+dx,cy-m],[cx+dx,py]],a:4.25,b:5.1,v:pesos(v.q)}
  ].map(c=>({...c,t:tm,tenue:1}));
  const [abajo,arriba]=corriente(t,cables,{g:ch?3:3.6});
  // Lo mismo con los números de antes y con los de ahora, uno sobre otro mientras cambia.
  const cambia=(a,viejo,nuevo)=>{const o=fase(t,a,a+.32);return viejo===nuevo||o>=1?nuevo:op(1-o,viejo)+op(o,nuevo)};
  // Nombre del cable, su papel en la cafetería y su valor. a: el momento en que cambia.
  const seña=(l,nombre,a,f,x,y,ancla)=>{
   if(ch){const dice=q=>`<text x="${x}" y="${y}" text-anchor="${ancla}" font-size="14" fill="${C.grafito}">${nombre} <tspan font-size="18" font-weight="700" fill="${C[l]}">${f(q)}</tspan></text>`;return cambia(a,dice(w),dice(v))}
   const s=ancla==='end'?-1:1,dice=q=>fuerte(x+s*(42+ancho(nombre,18)),y+8,f(q),C[l],24,ancla);
   return letra(x,y+9,l,C[l],31,ancla)+texto(x+s*32,y+7,nombre,C.grafito,18,ancla)+cambia(a,dice(w),dice(v));
  };
  const costo=q=>pesos(q.x),margen=q=>pesos(q.p),precio=q=>pesos(q.y),tazas=q=>q.r,pedido=q=>q.s,gana=q=>pesos(q.q);
  const arte=abajo
   +caja(cx-m,cy-m,2*m,2*m,{letra:'A',t:g.f,r:12,brillo:Math.max(pulso(t,1.15,1.7),pulso(t,3.85,4.4)),color:t<2.6?'Y':'Q'})
   +(ch?seña('X','costo',0,costo,x0-4,arr-23,'start')+seña('S','pedido',5.06,pedido,x0-4,ab+35,'start')+seña('Y','precio',2.42,precio,x1+4,arr-23,'end')+seña('R','tazas',2.68,tazas,x1+4,ab+35,'end')
      +seña('P','margen',0,margen,cx-dx-70,py-14,'middle')+seña('Q','ganancia',4.96,gana,cx+dx+66,py-14,'middle')
     :seña('X','costo',0,costo,x0-14,arr,'end')+seña('S','pedido',5.06,pedido,x0-14,ab,'end')+seña('Y','precio',2.42,precio,x1+14,arr,'start')+seña('R','tazas',2.68,tazas,x1+14,ab,'start')
      +seña('P','margen',0,margen,cx-dx-38,py+12,'end')+seña('Q','ganancia',4.96,gana,cx+dx+38,py+12,'start'))
   +arriba;
  // Las dos fórmulas del LaTeX con los números de la vuelta.
  const y1=ch?356:326,y2=ch?424:372,sep=ch?28:0,lado=ch?0:250;
  const junto=Ts=>Ts.flatMap((T,i)=>i?[[' × ','','mr'],[T,T,'mi']]:[[T,T,'mi']]);
  const tipos=(x,y,fn,a,b)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${ch?17:22}" fill="#fff">${[[fn,'','mf'],[' : ','','mr'],...junto(a),[' → ','','mr'],...junto(b)].map(([s,T,cl])=>`<tspan class="${cl}"${T?` fill="${C[T]}"`:''}>${s}</tspan>`).join('')}</text>`;
  const hoy=(x,y,partes)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${ch?15:17}" fill="${C.grafito}">${partes.map(([s,T])=>`<tspan${T?` fill="${C[T]}" font-weight="700"`:''}>${s}</tspan>`).join('')}</text>`;
  const suma=q=>hoy(cx-lado,ch?y1+sep:y2-10,[...(ch?[]:[['precio = ']]),[pesos(q.p),'P'],[' + '],[pesos(q.x),'X'],[' = '],[pesos(q.y),'Y']]);
  const cobro=q=>hoy(cx+lado,ch?y2+sep:y2-10,[['pide '],[q.s,'S'],[ch?' y gana ':' tazas y gana '],[pesos(q.p),'P'],[' × '],[q.r,'R'],[' = '],[pesos(q.q),'Q']]);
  const formulas=tipos(cx-lado,y1,'get',['P','X'],['Y'])+cambia(1.2,suma(w),suma(v))+tipos(cx+lado,ch?y2:y1,'put',['P','X','R'],['S','Q'])+cambia(3.9,cobro(w),cobro(v));
  return `<g>${arte}${formulas}</g>`;
 });
}
const marcoPortada=(forma,estado,t,antes)=>{const g=formas[forma];return `<svg class="lente-vivo ${forma}" viewBox="0 0 ${g.w} ${g.h}" role="img" aria-label="Un lente parametrizado que calcula la ganancia de una cafetería. Entran el costo y el margen, sale el precio, regresan las tazas vendidas y salen el pedido y la ganancia.">${lenteVivo(forma,estado,t,antes)}</svg>`};

function encender(){
 const dibujos=['ancho','chico'].map(f=>({f,el:document.querySelector('.lente-vivo.'+f)})),toca=document.querySelector('.portada .toca');
 const [bp,bx]=['portada-p','portada-x'].map(i=>document.getElementById(i));
 const calma=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)'),vueltas=[4,6,9,2,7,5],DESLIZA=.5;
 // suya: la persona ya eligió los números. una: solo falta una vuelta, porque la portada estaba en pausa.
 let S={p:Number(bp.value),x:Number(bx.value)},antes=S,t=DURA,ult=0,anda=false,req=0,suya=false,una=false,k=0,visible=true;
 const pinta=()=>{for(const {f,el} of dibujos)if(el.getClientRects().length)cose(el,lenteVivo(f,S,t,antes))};
 // El control se desliza hasta el número de la vuelta nueva.
 const pon=()=>{for(const [b,q] of [[bp,'p'],[bx,'x']]){
  const v=mezcla(antes[q],S[q],suave(t/DESLIZA)),n=Math.round(v);if(b.visto===v)continue;b.visto=v;
  b.step=n===v?'1':'any';b.value=v;b.style.setProperty('--lleno',100*(v-b.min)/(b.max-b.min)+'%');b.nextElementSibling.value='$'+n;b.setAttribute('aria-valuetext',n+' pesos');
 }};
 const luz=()=>{toca.classList.toggle('tocando',anda);toca.setAttribute('aria-label',anda?'Pausar la portada':'Animar la portada')};
 const otra=()=>{antes=S;t=0;if(!suya){k=(k+1)%vueltas.length;S={...S,p:vueltas[k]}}};
 function late(a){
  req=0;if(!anda)return;
  t+=Math.min(60,a-(ult||a))/1000*RITMOS[0];ult=a;
  if(t>=DURA+(una?0:PAUSA)){if(una){t=DURA;para()}else otra()}
  pon();pinta();if(anda)req=requestAnimationFrame(late);
 }
 const sigue=()=>{if(anda&&visible&&!req){ult=0;req=requestAnimationFrame(late)}};
 function para(){anda=una=false;cancelAnimationFrame(req);req=0;luz()}
 const anima=()=>{anda=true;una=false;if(t>=DURA)otra();luz();sigue()};
 toca.addEventListener('click',()=>anda?para():anima());
 // Los números contestan de inmediato. Al soltar el control, las fichas los recorren.
 const mueve=()=>{suya=true;antes=S={p:Math.round(bp.value),x:Math.round(bx.value)};pon();pinta()};
 const suelta=()=>{if(calma?.matches)return;if(t>=DURA)t=0;if(!anda){anda=una=true;luz()}sigue()};
 for(const b of [bp,bx]){
  for(const q of ['pointerdown','keydown'])b.addEventListener(q,()=>{suya=true;antes=S;b.step='1'});
  b.addEventListener('input',()=>{b.visto=null;mueve()});b.addEventListener('change',suelta);
 }
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(!visible){cancelAnimationFrame(req);req=0}else sigue()}).observe(document.querySelector('.portada'));
 globalThis.matchMedia?.('(max-width:44rem)').addEventListener?.('change',pinta);
 calma?.addEventListener?.('change',()=>{if(calma.matches){para();antes=S;t=DURA;pon();pinta()}});
 pon();pinta();
 // La primera vuelta usa los números que ya están a la vista.
 if(!calma?.matches)setTimeout(()=>{if(anda||suya)return;anda=true;antes=S;t=0;luz();sigue()},600);
}

return {cuentas,DURA,lenteVivo,marcoPortada,encender};
})();
const m_curso_componentes_vivos_js=(()=>{
// Los dos personajes de «Juega primero», en movimiento. No se vuelven a dibujar: cada imagen se pone sobre una malla y
// la malla se dobla un poco. Así respiran, mueven la cabeza, el pelo llega tarde a cada gesto y el humo sube ondulando.
// Si el navegador no tiene WebGL 2 o la página se abrió desde el disco, se quedan las imágenes que ya trae la página.
const {SITIO,entre}=m_curso_componentes_dibujo_js;

const COLUMNAS=30,RENGLONES=26;
const GRADO=Math.PI/180,ANCHO=COLUMNAS+1,PARTES=['cabeza','suelto','humo','hombros','pecho'];

// ---------- La malla ----------
// g dice qué imagen es, dónde se pone y cuánto se mueve cada una de sus partes (GENTE, en juega.js). Devuelve los lugares
// de sus puntos y la función que los acomoda para un gesto P. t: segundos a la vista. dt: los que pasaron desde el anterior.
function cuerpo(g){
 const {x:x0,y:y0,k,pie,suelo,cuello:[nx,ny]}=g,puntos=[],lugar=new Float32Array(2*ANCHO*(RENGLONES+1));
 for(let j=0;j<=RENGLONES;j++)for(let i=0;i<=COLUMNAS;i++){const x=i/COLUMNAS*g.mide[0],y=j/RENGLONES*g.mide[1];puntos.push({x,y,...g.partes(x,y)})}
 // Entre una parte que se mueve y otra que no, la imagen se estira. Los pesos se promedian con los de los vecinos para
 // que el cambio sea gradual: si es muy brusco, la malla se dobla sobre sí misma y se nota un corte.
 for(let v=0;v<3;v++)for(const q of PARTES){
  const de=puntos.map(p=>p[q]);
  puntos.forEach((p,n)=>{const i=n%ANCHO,j=(n-i)/ANCHO;let s=0,m=0;for(let b=Math.max(0,j-1);b<=Math.min(RENGLONES,j+1);b++)for(let a=Math.max(0,i-1);a<=Math.min(COLUMNAS,i+1);a++){s+=de[b*ANCHO+a];m++}p[q]=s/m});
 }
 // Lo suelto va atado a la cabeza con un resorte: se queda atrás, la alcanza y se pasa un poco.
 let r=null;
 function arrastra(x,y,dt){
  r??={x,y,vx:0,vy:0};const h=dt/4;
  for(let n=0;n<4;n++){r.vx+=((x-r.x)*95-r.vx*8)*h;r.vy+=((y-r.y)*95-r.vy*8)*h;r.x+=r.vx*h;r.y+=r.vy*h}
  return [entre(r.x-x,-26,26),entre(r.y-y,-20,20)];
 }
 return {lugar,mueve(P,t,dt){
  const aire=(1-Math.cos(t*g.ritmo))/2,a=(P.cabeza+g.vaiven*Math.sin(t*.8+g.ritmo))*GRADO,co=Math.cos(a)-1,se=Math.sin(a);
  const [lx,ly]=arrastra(P.x/k+P.gira+se*120,P.y/k+P.baja,dt),q=P.ladea*GRADO,cq=Math.cos(q)*P.crece,sq=Math.sin(q)*P.crece;
  for(const [i,{x,y,cabeza,suelto,humo,hombros,pecho}] of puntos.entries()){
   let dx=pecho*aire+cabeza*(co*(x-nx)-se*(y-ny)+P.gira),dy=-g.respira*aire*hombros+cabeza*(se*(x-nx)+co*(y-ny)+P.baja);
   if(suelto){dx+=suelto*(5*Math.sin(t*1.5-y*.011+x*.002)+lx);dy+=suelto*ly*.6}
   if(humo){dx+=humo*(9*Math.sin(t*2-humo*4.2)+4*Math.sin(t*3.1-humo*7)+lx*.8);dy+=humo*3*Math.cos(t*1.7-humo*3)}
   // De la imagen al cuarto, y encima el gesto de todo el cuerpo, que se apoya en el piso.
   const u=x0+k*(x+dx)-pie,v=y0+k*(y+dy)-suelo;
   lugar[2*i]=pie+P.x+u*cq-v*sq;lugar[2*i+1]=suelo+P.y+u*sq+v*cq;
  }
  return lugar;
 }};
}
// Dos triángulos por cuadrito. Los dos personajes usan los mismos.
const triangulos=[];
for(let j=0;j<RENGLONES;j++)for(let i=0;i<COLUMNAS;i++){const a=j*ANCHO+i,b=a+ANCHO;triangulos.push(a,a+1,b,a+1,b+1,b)}

// ---------- WebGL ----------
const LUGAR=`#version 300 es
in vec2 lugar;in vec2 textura;uniform vec2 escala;out vec2 u;out vec2 p;
void main(){u=textura;p=lugar;gl_Position=vec4(lugar.x*escala.x-1.,1.-lugar.y*escala.y,0.,1.);}`;
// El cuarto recorta lo que se sale, también en sus esquinas redondas.
const COLOR=`#version 300 es
precision highp float;in vec2 u;in vec2 p;uniform sampler2D dibujo;uniform vec4 cuarto;uniform float punto;out vec4 color;
void main(){vec2 d=abs(p-cuarto.xy)-cuarto.zw+9.;float s=length(max(d,0.))+min(max(d.x,d.y),0.)-9.;color=texture(dibujo,u)*clamp(.5-s/punto,0.,1.);}`;
// W y H: el tamaño del dibujo que comparten los dos cuartos. Devuelve la función que pinta un instante, o null si este
// navegador no puede. La función contesta false cuando el navegador le quitó la tarjeta gráfica a la página.
async function anima(lienzo,gente,W,H){
 const gl=lienzo.getContext('webgl2',{antialias:false});if(!gl)return null;
 const programa=gl.createProgram(),uso=n=>gl.getUniformLocation(programa,n);
 for(const [tipo,texto] of [[gl.VERTEX_SHADER,LUGAR],[gl.FRAGMENT_SHADER,COLOR]]){const s=gl.createShader(tipo);gl.shaderSource(s,texto);gl.compileShader(s);gl.attachShader(programa,s)}
 gl.linkProgram(programa);if(!gl.getProgramParameter(programa,gl.LINK_STATUS))return null;
 gl.useProgram(programa);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
 gl.uniform2f(uso('escala'),2/W,2/H);const cuarto=uso('cuarto'),punto=uso('punto');
 const orden=gl.createBuffer(),lista=(nombre,datos,modo)=>{
  const b=gl.createBuffer(),a=gl.getAttribLocation(programa,nombre);
  gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,datos,modo);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);return b;
 };
 const imagenes=await Promise.all(gente.map(async g=>{const m=new Image();m.src=SITIO.raiz+g.dibujo;await m.decode();return m}));
 const quienes=gente.map((g,n)=>{
  const c=cuerpo(g),dibujo=gl.createTexture(),arreglo=gl.createVertexArray();
  gl.bindTexture(gl.TEXTURE_2D,dibujo);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,imagenes[n]);gl.generateMipmap(gl.TEXTURE_2D);
  for(const [q,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,q,v);
  gl.bindVertexArray(arreglo);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,orden);
  lista('textura',Float32Array.from(c.lugar,(_,i)=>i%2?Math.floor(i/2/ANCHO)/RENGLONES:(i/2)%ANCHO/COLUMNAS),gl.STATIC_DRAW);
  return {...c,g,dibujo,arreglo,puntos:lista('lugar',c.lugar,gl.DYNAMIC_DRAW)};
 });
 gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(triangulos),gl.STATIC_DRAW);
 return (poses,t,dt)=>{
  if(gl.isContextLost())return false;
  const w=Math.round(lienzo.clientWidth*Math.min(2,globalThis.devicePixelRatio||1)),h=Math.round(w*H/W);if(!w)return true;
  if(lienzo.width!==w||lienzo.height!==h){lienzo.width=w;lienzo.height=h;gl.viewport(0,0,w,h)}
  gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform1f(punto,W/w);
  for(const [i,q] of quienes.entries()){
   gl.bindVertexArray(q.arreglo);gl.bindBuffer(gl.ARRAY_BUFFER,q.puntos);gl.bufferSubData(gl.ARRAY_BUFFER,0,q.mueve(poses[i],t,dt));
   gl.bindTexture(gl.TEXTURE_2D,q.dibujo);gl.uniform4f(cuarto,...q.g.recorte);
   gl.drawElements(gl.TRIANGLES,triangulos.length,gl.UNSIGNED_SHORT,0);
  }
  return true;
 };
}

return {COLUMNAS,cuerpo,triangulos,anima};
})();
const m_curso_componentes_juega_js=(()=>{
// Juega primero: el dilema del prisionero contra alguien que contesta al azar.
// Las dos personas deciden al mismo tiempo y en cuartos separados. Por eso las respuestas se destapan juntas: antes de
// ese momento el dibujo es el mismo, haya elegido lo que haya elegido cada quien. pruebas/juego.mjs lo comprueba.
const {SITIO,RITMOS,C,texto,fuerte,rect,punto,trazo,linea,op,fase,suave,mezcla,entre,veces,n2}=m_curso_componentes_dibujo_js;
const {ACC,DILEMA}=m_curso_componentes_escenas_comun_js;
const {cose}=m_curso_componentes_cose_js;
const {anima}=m_curso_componentes_vivos_js;

// Los años de quien eligió a, si la otra persona eligió b. 0 es callar y 1 es confesar. Sale de la tabla del curso.
const condena=(a,b)=>Math.abs(DILEMA[a][b][0]);
const suma=n=>n===1?'1 año':n+' años';

// ---------- Los cuartos ----------
const W=460,H=268,TECHO=26,PISO=220,ANCHO=218,VOZ=180,CUARTOS=[6,236];
const baja=(x,a,b)=>1-fase(x,a,b);
// Lo ancho del cuerpo a cada altura del dibujo, para separar lo que se mueve con la cabeza de lo que se queda.
const TORSO=[[190,20],[205,42],[216,74],[232,90],[262,94],[300,101],[350,112],[400,126],[441,142]];
const torso=y=>{const i=TORSO.findIndex(([a])=>a>=y);if(i<1)return TORSO[i<0?8:0][1];const [a,u]=TORSO[i-1],[b,v]=TORSO[i];return mezcla(u,v,(y-a)/(b-a))};
// Quién está en cada cuarto. mide: el tamaño de su imagen. x, y, k: dónde se pone y a qué escala. boca: bajo qué x sale lo
// que dice. partes: cuánto sigue cada punto de la imagen a la cabeza, al aire que entra y al resorte de lo que cuelga.
const GENTE=[
 {dibujo:'assets/tu.webp',mide:[530,440],x:-20,y:33,k:.505,pie:115,boca:115,cuello:[270,196],respira:3.4,ritmo:1.75,vaiven:.9,
  partes(x,y){
   const lado=Math.abs(x-272),t=fase(y,176,212)*baja(lado,torso(y)+2,torso(y)+30),largo=entre((y-70)/370);
   return {cabeza:(1-t)*(1-.55*fase(y,190,440)),suelto:(1-t)*fase(Math.abs(x-255),95,150)*largo**1.3,humo:0,hombros:baja(y,215,440),pecho:(x-272)*.014*Math.exp(-(((y-268)/62)**2))*t};
  }},
 {dibujo:'assets/otra-persona.webp',mide:[720,604],x:221,y:35,k:.336,pie:345,boca:384,cuello:[430,290],respira:4.6,ritmo:1.4,vaiven:.5,
  partes(x,y){
   return {cabeza:baja(y,236,304)*fase(x,284,326),suelto:0,humo:baja(x,282,312)*baja(y,352,388)*entre((384-y)/284)**1.25,hombros:baja(y,330,604),pecho:(x-400)*.01*Math.exp(-(((y-450)/100)**2))};
  }}].map((g,i)=>({...g,suelo:PISO,recorte:[CUARTOS[i]+ANCHO/2,(TECHO+PISO)/2,ANCHO/2-.75,(PISO-TECHO)/2-.75]}));

// ---------- Una ronda ----------
// Los momentos de una ronda, en segundos a 1×. Se van los letreros de antes, las dos personas lo piensan, contestan a la
// vez, y a cada una le llega su sentencia.
const LIMPIA=.32,ABRE=1.3,DICTA=2.05,FIN=3.15;
const CERROJO=.42;                       // lo que tarda la reja en llegar a su tope
const QUIETA={x:0,y:0,crece:1,ladea:0,cabeza:0,gira:0,baja:0};
const VACIA={eligio:[-1,-1],pena:[0,0],abre:0,piensa:0,llega:[0,0],voz:0,poses:[QUIETA,QUIETA],tot:[0,0],antes:[0,0],raya:1,t:0};
const rebota=u=>u<=0?0:Math.abs(Math.sin(u*Math.PI*3))*(1-u);
const tiembla=(u,n)=>u<=0||u>=1?0:Math.sin(u*Math.PI*2*n)*(1-u)**1.5;
// El gesto de una persona. Confesar es acercarse y hablar. Callar es negar con la cabeza y quedarse atrás.
// Quien sale libre da un par de saltos. A quien le toca cárcel lo sacude la reja, y se encoge según los años.
function gesto(i,j,n,de,t){
 const P={},v=fase(t,0,LIMPIA+.06);for(const q in QUIETA)P[q]=mezcla(de[q],QUIETA[q],v);
 const lado=i?-1:1,duda=fase(t,.25,.55)*(1-fase(t,ABRE-.12,ABRE+.06)),u=entre((t-ABRE)/.7),k=fase(t,ABRE,ABRE+.3);
 P.cabeza+=duda*4.2*Math.sin(t*3.4+i*1.7);P.gira+=duda*3*Math.sin(t*2.3+i);
 if(j){P.crece+=.03*k;P.baja+=7*rebota(u);P.y-=1.6*rebota(u)}
 else{P.crece-=.012*k;P.gira+=9*tiembla(u,2);P.cabeza+=2.6*tiembla(u,2)}
 if(n){const g=entre((t-DICTA-CERROJO)/.6),c=fase(t,DICTA+CERROJO,FIN-.2);P.x+=3.4*tiembla(g,3);P.y+=1.5*n*c;P.baja+=2.6*n*c;P.cabeza+=1.7*n*lado*c;P.crece-=.006*n*c}
 else{const s=entre((t-DICTA)/.85),c=fase(t,DICTA,DICTA+.5);P.y-=5.5*Math.abs(Math.sin(s*Math.PI*2))*(1-s)**.6;P.cabeza-=3*lado*c*(1-.5*s);P.y+=1.5*c;P.crece+=.012*c}
 return P;
}
// Todo lo que hace falta para dibujar el instante t. eligio: lo que contestó cada quien. de: cómo estaba el dibujo al pulsar.
function instante({eligio:[a,b],de,tot},t){
 const v=1-fase(t,0,LIMPIA),viejo=t<LIMPIA,anos=[condena(a,b),condena(b,a)];
 return {
  eligio:viejo?de.eligio:[a,b],pena:viejo?de.pena:anos,
  abre:viejo?de.abre*v:entre((t-ABRE)/.4),piensa:fase(t,LIMPIA-.06,LIMPIA+.18)*(1-fase(t,ABRE,ABRE+.14)),voz:entre((t-ABRE-.12)/.8),
  llega:anos.map((_,i)=>viejo?de.llega[i]*v:entre((t-DICTA)/(CERROJO/.62))),
  poses:[gesto(0,a,anos[0],de.poses[0],t),gesto(1,b,anos[1],de.poses[1],t)],
  ...(t<DICTA?{tot:de.tot,antes:de.antes,raya:mezcla(de.raya,1,1-v)}:{tot,antes:de.tot,raya:fase(t,DICTA,FIN-.15)}),t};
}

// ---------- El dibujo ----------
// La reja corre cada vez más rápido, topa y rebota apenas.
const corre=u=>u<.62?(u/.62)**2:1-.045*Math.sin((u-.62)/.38*Math.PI);
// Una barra por año, y la cerradura en la última. Entra por el lado del cuarto en el que no está la cara.
function reja(x,n,u){
 if(!n||u<=0)return '';
 const largo=n*24+8,X=x+(corre(u)-1)*(largo+8),fin=X+largo-14,hierro=(x,y,w,h)=>rect(x,y,w,h,C.R,C.lamina,1.6,3);
 return hierro(X-20,TECHO+16,largo+22,7)+hierro(X-20,PISO-24,largo+22,7)+veces(n,i=>hierro(X+18+i*24-4,TECHO-6,8,PISO-TECHO+12)).join('')+hierro(fin-8,134,16,24)+punto(fin,142,2.8,C.lamina)+linea([[fin,142],[fin,150]],C.lamina,2.4);
}
const crece=u=>suave(u)*(1+.14*Math.sin(Math.PI*u));   // se pasa apenas de su tamaño antes de asentarse
const letrero=(w,punta)=>`M${n2(9-w/2)} 0${punta?'H-7l7-9 7 9':''}H${n2(w/2-9)}a9 9 0 0 1 9 9v14a9 9 0 0 1-9 9H${n2(9-w/2)}a9 9 0 0 1-9-9V9a9 9 0 0 1 9-9z`;
const claro=()=>C.sobre==='#ffffff'?'#fff':C.sobre;
// Quien confiesa habla: globo lleno, con la punta hacia la boca y ondas de voz. Quien calla no dice nada: letrero hueco.
// Los dos salen a la altura del pecho, para no tapar la cara.
function respuesta(x,j,u,voz){
 if(j<0||u<=0)return '';
 const onda=q=>op(Math.sin(Math.PI*entre(voz*1.35-q*.28)),[-1,1].map(s=>trazo(`M${s*(57+q*7)} ${7-q*3}q${s*(6+q*2)} ${9+q*3} 0 ${18+q*6}`,C.Y,2.6)).join(''));
 return op(u*3,`<g transform="translate(${x} ${VOZ}) scale(${mezcla(.6,1,crece(u)).toFixed(3)})">${j?trazo(letrero(104,true),C.lamina,2.5,C.Y)+onda(0)+onda(1)+fuerte(0,22,'Confiesa',claro(),17):trazo(letrero(84),C.Y,2.5,C.caja)+fuerte(0,22,'Calla',C.Yt,17)}</g>`);
}
// Las dos lo piensan a la vez: tres puntos que suben y bajan.
const duda=(x,o,t)=>op(o,`<g transform="translate(${x} ${VOZ})">${trazo(letrero(66),C.linea,2.5,C.caja)}${veces(3,i=>punto(i*15-15,18.5-5*Math.max(0,Math.sin(t*7-i*.9)),4,C.suave)).join('')}</g>`);
// La cuenta en la pared: una raya por año, y la quinta cruza a las otras cuatro.
function rayas(x,n,antes,g){
 return veces(Math.min(n,30),i=>{
  const nuevas=Math.min(n,30)-antes,d=.4/Math.max(1,nuevas-1),u=i<antes?1:fase(g,(i-antes)*d,(i-antes)*d+.6),q=x+2+Math.floor(i/5)*35,r=i%5;
  if(u<=0)return '';
  return r<4?linea([[q+4+r*7,PISO+13],[q+4+r*7,PISO+13+15*u]],C.R,3):linea([[q-1,PISO+26],[q-1+31*u,PISO+26-11*u]],C.R,3);
 }).join('');
}
const cuelga=({x,y,k,mide:[w,h],dibujo,pie},P)=>`<g transform="translate(${n2(pie+P.x)} ${n2(PISO+P.y)}) rotate(${n2(P.ladea+P.cabeza*.35)}) scale(${n2(P.crece*1000)/1000}) translate(${-pie} ${-PISO})"><image href="${SITIO.raiz+dibujo}" x="${x}" y="${y}" width="${n2(w*k)}" height="${n2(h*k)}"/></g>`;
const recorta=(i,capa,s)=>`<clipPath id="${capa}-${i}">${rect(CUARTOS[i]+.75,TECHO+.75,ANCHO-1.5,PISO-TECHO-1.5,'#000','none',0,9.25)}</clipPath><g clip-path="url(#${capa}-${i})">${s}</g>`;
const hoja=s=>`<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${s}</svg>`;
// Detrás de los personajes: los cuartos, y la luz de la puerta que se abre para quien sale libre. Con vivos, las imágenes
// quietas están escondidas y ya no hace falta moverlas.
const fondo=(E,vivos=false)=>hoja(CUARTOS.map((x,i)=>{
 const libre=E.pena[i]===0?fase(E.llega[i],0,1):0;
 return recorta(i,'pared',rect(x,TECHO,ANCHO,PISO-TECHO,C.niebla)+op(libre,linea([[x,TECHO],[x+20+34*libre,TECHO],[x+52+66*libre,PISO],[x,PISO]],'none',0,C.Ss)+rect(x,TECHO,8*libre,PISO-TECHO,C.S))+cuelga(GENTE[i],vivos?QUIETA:E.poses[i]));
}).join(''));
// Delante: la reja, lo que contesta cada quien, su sentencia y la cuenta de los años.
const frente=(E,nombres=['Tú','La otra persona'])=>hoja(CUARTOS.map((x,i)=>{
 const n=E.pena[i],u=E.llega[i],{boca}=GENTE[i],visto=fase(u,.1,.75);
 return recorta(i,'cuarto',op(n*u*.05,rect(x,TECHO,ANCHO,PISO-TECHO,'#0b1020'))+reja(x,n,u))
  +rect(x,TECHO,ANCHO,PISO-TECHO,'none',C.linea,1.5,10)+(n?'':op(visto,rect(x,TECHO,ANCHO,PISO-TECHO,'none',C.S,3,10)))
  +duda(boca,E.piensa,E.t)+respuesta(boca,E.eligio[i],E.abre,E.voz)
  +texto(x+2,18,nombres[i],C.grafito,16,'start')+op(E.eligio[i]<0?0:visto,fuerte(x+ANCHO-2,18,n?suma(n):'sale libre',n?C.Rt:C.St,16,'end'))
  +rayas(x,E.tot[i],E.antes[i],E.raya)+texto(x+2,H-5,'En total',C.grafito,15,'start')+cuenta(x+62,E.tot[i],E.antes[i],E.raya);
}).join(''));
const cuenta=(x,n,antes,g)=>{const dice=q=>fuerte(x,H-5,suma(q),C.grafito,15,'start');return n===antes||g>=1?dice(n):op(1-g*3,dice(antes))+op(g*3-.4,dice(n))};

// ---------- El juego ----------
const anos=n=>n?suma(n):'libre';
const casilla=(a,b)=>`<td data-c="${a}${b}"><b${condena(a,b)?'':' class="libre"'}>${anos(condena(a,b)).replace(/^l/,'L')}</b><span>la otra, ${anos(condena(b,a))}</span></td>`;
const marcoJuego=i=>`<div class="juego" id="juego"><div class="sala" role="img" aria-label="Dos cuartos separados. En el tuyo hay una chica de coletas turquesa. En el de la otra persona, un hombre de lentes redondos que fuma."><div class="fondo">${fondo(VACIA)}</div><div class="frente">${frente(VACIA)}</div></div>
<div><h3>Te interrogan. ¿Qué haces?</h3><p>Les hacen la misma oferta a las dos personas, en cuartos separados. Contestan a la vez y a ciegas.</p>
<table class="oferta"><caption>Años de cárcel según lo que conteste cada quien</caption><thead><tr><td></td>${ACC.map(x=>`<th scope="col">Si la otra ${x}</th>`).join('')}</tr></thead><tbody>${['Callar','Confesar'].map((x,a)=>`<tr><th scope="row"><button type="button" class="boton" data-j="${a}">${x}</button></th>${casilla(a,0)}${casilla(a,1)}</tr>`).join('')}</tbody></table></div>
<div class="saldo"><div class="dicho" role="status"><p>Aquí la otra persona decide con un volado, así que no hay nada que adivinar. Haz varias rondas antes de seguir.</p></div><button type="button" class="linea-boton" data-otra hidden>${i.otra}Desde cero</button></div></div>`;
// Lo que pasó en una ronda, comparado con lo que habría pasado al elegir lo otro. La diferencia siempre es un año.
function relata(a,b){
 const n=condena(a,b),m=condena(1-a,b);
 return `La otra persona ${a===b?'también ':''}${b?'confesó':'calló'} y ${n?`te ${n===1?'toca':'tocan'} ${suma(n)}`:'sales libre'}. ${a?'Callando':'Confesando'} ${m===0?'saldrías libre':m===1?'te tocaría 1 año':'serían '+m}, <strong>un año ${m<n?'menos':'más'}</strong>.`;
}
// Cómo se le habla a quien juega: de tú en el curso y de usted en la página principal.
const HABLA={
 tu:{nombres:['Tú','La otra persona'],ronda:relata,inicio:'Empieza de nuevo. Prueba una regla fija y fíjate en qué pasa contra cada respuesta.',
  total:(n,mios,siempre)=>`Llevas ${n} rondas y ${suma(mios)}. ${siempre===mios?'Siempre confesaste, y en ninguna ronda te habría ido mejor callando.':`Confesando siempre llevarías ${suma(siempre)}.`}`},
 usted:{nombres:['Usted, jugador 1','Jugador 2'],inicio:'La cuenta vuelve a cero.',
  ronda(a,b){
   const n=condena(a,b),m=condena(1-a,b);
   return `El jugador 2 ${a===b?'también ':''}${b?'confesó':'calló'}. ${n?`A usted le ${n===1?'corresponde':'corresponden'} ${suma(n)}`:'Usted queda libre'}. De haber ${a?'callado':'confesado'} ${m===0?'quedaría libre':m===1?'sería 1 año':'serían '+m}, <strong>un año ${m<n?'menos':'más'}</strong>.`;
  },
  total:(n,mios,siempre)=>`En ${n} rondas acumula ${suma(mios)}. ${siempre===mios?'Siempre confesó, y en ninguna ronda habría sido mejor callar.':`Con confesar siempre serían ${siempre}.`}`}
};
// alTerminar: recibe lo que contestó cada quien al acabar una ronda.
function jugar({habla=HABLA.tu,alTerminar=()=>{}}={}){
 const el=document.getElementById('juego');if(!el)return {repinta(){}};
 const sala=el.querySelector('.sala'),capas=[...sala.children],dicho=el.querySelector('.dicho'),otra=el.querySelector('[data-otra]'),bs=[...el.querySelectorAll('[data-j]')],celdas=[...el.querySelectorAll('[data-c]')];
 const calma=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
 // ronda: lo que está pasando, y t en qué segundo va. siempre: los años que llevaría quien solo confiesa.
 let E=VACIA,ronda=null,t=0,avisa=null,n=0,siempre=0,vivos=null,lienzo=null,visible=false,vida=0,debe=0,ult=0,req=0;
 let escrito=[fondo(E),frente(E,habla.nombres)];
 const pinta=()=>{[fondo(E,Boolean(vivos)),frente(E,habla.nombres)].forEach((s,i)=>cose(capas[i],s,escrito?.[i]));escrito=null};
 const di=h=>{dicho.innerHTML=h;if(!calma?.matches)dicho.animate?.([{opacity:0},{opacity:1}],260)};
 const marca=(a,b)=>celdas.forEach(c=>{c.classList.toggle('salio',c.dataset.c===`${a}${b}`);c.classList.toggle('seria',c.dataset.c===`${1-a}${b}`)});
 // Mientras lo piensan no se puede volver a contestar, y lo que se dijo de la ronda anterior se apaga.
 const espera=a=>{dicho.classList.toggle('apagado',a>=0);bs.forEach((b,i)=>{b.setAttribute('aria-disabled',String(a>=0));b.classList.toggle('elegido',i===a)})};
 function late(a){
  req=0;const dt=Math.min(60,a-(ult||a))/1000;ult=a;vida+=dt;debe+=dt;
  if(ronda){
   t+=dt*RITMOS[0];E=ronda.en(t);pinta();
   if(avisa&&t>=ronda.avisa){avisa();avisa=null}
   if(t>=ronda.fin)ronda=null;
  }
  // En reposo basta con la mitad de los cuadros.
  if(vivos&&(ronda||debe>=.03)){if(!vivos(E.poses,vida,debe))quieta();debe=0}
  sigue();
 }
 const sigue=()=>{if(!req&&(ronda||vivos&&visible)){req=requestAnimationFrame(late)}else if(!req)ult=0};
 function empieza(r,f){
  avisa=f;t=0;ronda=r;
  if(calma?.matches){E=r.en(r.fin);ronda=null;pinta();avisa();avisa=null;return}
  sigue();
 }
 bs.forEach((boton,a)=>boton.addEventListener('click',()=>{
  if(boton.getAttribute('aria-disabled')==='true')return;
  const b=Math.random()<.5?0:1,tot=[E.tot[0]+condena(a,b),E.tot[1]+condena(b,a)],r={eligio:[a,b],de:E,tot};
  n++;siempre+=condena(1,b);espera(a);marca();
  empieza({en:t=>instante(r,t),avisa:DICTA,fin:FIN},()=>{
   espera(-1);marca(a,b);otra.hidden=false;
   di(`<p>${habla.ronda(a,b)}</p>`+(n<3?'':`<p>${habla.total(n,tot[0],siempre)}</p>`));alTerminar(a,b);
  });
 }));
 otra.addEventListener('click',()=>{
  const de=E;n=siempre=0;otra.hidden=true;espera(-1);marca();bs[0].focus({preventScroll:true});
  di(`<p>${habla.inicio}</p>`);
  // Todo se va por donde llegó.
  empieza({avisa:0,fin:.5,en(t){const v=1-fase(t,0,.5);return v<=0?VACIA:{...de,abre:de.abre*v,llega:de.llega.map(u=>u*v),antes:[0,0],raya:v,poses:de.poses.map(P=>Object.fromEntries(Object.entries(P).map(([q,x])=>[q,mezcla(QUIETA[q],x,v)])))}}},()=>{});
 });
 // Las imágenes quietas se cambian por las que se mueven cuando el juego está cerca de la pantalla.
 function quieta(){vivos=null;sala.classList.remove('viva');lienzo?.remove();lienzo=null;escrito=null;pinta()}
 async function despierta(){
  if(lienzo||calma?.matches)return;
  lienzo=document.createElement('canvas');capas[0].after(lienzo);
  const f=await anima(lienzo,GENTE,W,H).catch(()=>null);
  if(!f||!f(E.poses,vida,0)){lienzo?.remove();return}
  vivos=f;sala.classList.add('viva');pinta();sigue();
 }
 new IntersectionObserver(([x])=>{visible=x.isIntersecting;if(visible)despierta();sigue()},{rootMargin:'20% 0px'}).observe(sala);
 calma?.addEventListener?.('change',()=>{if(calma.matches){if(ronda){E=ronda.en(ronda.fin);ronda=null;avisa?.();avisa=null}quieta()}else if(visible)despierta()});
 return {repinta:pinta};
}

return {condena,GENTE,LIMPIA,VACIA,instante,reja,fondo,frente,marcoJuego,relata,HABLA,jugar};
})();
const m_curso_componentes_mapa_js=(()=>{
// Rutas de estudio y avance en el mapa.
const RUTAS=[
 {id:'todo',nombre:'De principio a fin',texto:'Todo el curso, en orden. Los capítulos 1 a 6 siguen las diapositivas y los demás son nuevos.',paradas:null},
 {id:'casos',nombre:'Quiero los casos reales',texto:'Lo indispensable del motor y después los modelos publicados, uno por uno.',paradas:['2.1','2.3','2.4','7.1','9.1','9.2','9.3','9.4','10.1','10.2','10.3','11.1','11.2','11.3','12.1','12.2','12.3','12.4','13.1','13.2','14.1','14.2']},
 {id:'codigo',nombre:'Quiero programar',texto:'Lo justo de teoría para escribir el motor y usar el profesional. Empieza con funciones y termina con tu propio análisis.',paradas:['1.1','1.2','1.3','3.2','3.3','3.4','4.1','4.2','4.4','5.1','5.3','6.1','6.2','7.1','7.3','7.4','9.1','9.3','9.4','10.1','14.2']},
 {id:'juegos',nombre:'Quiero teoría de juegos',texto:'Del dilema a las subastas y los compromisos, casi sin código.',paradas:['2.1','2.2','2.3','2.4','3.1','3.2','5.3','6.1','7.1','7.3','8.1','8.2','8.3','9.2','10.1','10.2','10.3','11.1','11.2','12.4','13.2','14.1']},
 {id:'categorias',nombre:'Ya sé categorías',texto:'La estructura: composición, identidades, producto tensorial, puntas, reparametrizaciones y contextos.',paradas:['3.1','3.2','4.1','4.3','4.4','5.1','5.2','5.3','7.2','7.3','8.4','9.1']}
];
function mapa(resueltas){
 const el=document.getElementById('mapa');if(!el)return ()=>{};
 const plano=el.querySelector('.plano'),nota=el.querySelector('.mapa-nota'),base=nota.textContent;
 const paradas=[...plano.querySelectorAll('[data-parada]')],botones=[...el.querySelectorAll('[data-ruta]')];
 for(const b of botones)b.addEventListener('click',()=>{
  const ya=b.getAttribute('aria-pressed')==='true',r=RUTAS.find(x=>x.id===b.dataset.ruta);
  botones.forEach(x=>x.setAttribute('aria-pressed',String(!ya&&x===b)));
  plano.classList.toggle('con-ruta',!ya);
  for(const p of paradas)p.classList.toggle('en-ruta',!ya&&(!r.paradas||r.paradas.includes(p.dataset.parada)));
  if(ya){nota.textContent=base;return}
  const primera=paradas.find(p=>p.classList.contains('en-ruta')&&!p.classList.contains('hecha'))||paradas.find(p=>p.classList.contains('en-ruta'));
  nota.textContent=r.texto+' ';
  const a=document.createElement('a');a.href=primera.hash;a.textContent=`Ir a ${primera.getAttribute('aria-label')}`;nota.append(a);
 });
 return ()=>paradas.forEach(p=>p.classList.toggle('hecha',resueltas.has('ej-'+p.dataset.leccion)));
}

return {RUTAS,mapa};
})();
const m_curso_componentes_curso_js=(()=>{
const {pintar}=m_curso_componentes_dibujo_js;
const {catalogo}=m_curso_componentes_catalogo_js;
const {montar,muestraDialogo}=m_curso_componentes_figuras_js;
const {talleres}=m_curso_componentes_haskell_js;
const {encender}=m_curso_componentes_portada_js;
const {jugar}=m_curso_componentes_juega_js;
const {mapa}=m_curso_componentes_mapa_js;

const id=x=>document.getElementById(x),todos=(q,e=document)=>[...e.querySelectorAll(q)];
const CLAVE='juegos-abiertos:';
const guarda=(k,v)=>{try{v===null?localStorage.removeItem(CLAVE+k):localStorage.setItem(CLAVE+k,v)}catch{}};
const lee=k=>{try{return localStorage.getItem(CLAVE+k)}catch{return null}};
const lista=k=>{try{const v=JSON.parse(lee(k));return Array.isArray(v)?v:[]}catch{return []}};
const datos=q=>JSON.parse(id(q).textContent);

const indice=id('indice'),buscar=id('buscar'),campo=id('q'),hallazgos=id('hallazgos');
const formas=todos('form.ejercicio'),temario=todos('.temario a'),arriba=todos('.capitulos a'),metas=temario.map(a=>id(a.hash.slice(1)));
const resueltas=new Set(),retos=new Set(lista('retos')),hechos=new Set(lista('talleres'));
let marca=lee('leccion')||'',ultimo='',pedido=0;

// ---------- Avance ----------
function avance(){
 id('cuenta').textContent=`${resueltas.size} de ${formas.length} ejercicios, ${retos.size} de ${todos('.reto').length} retos y ${hechos.size} de ${todos('.taller').length} programas`;
 pintaMapa?.();
}
let pintaMapa=null;
const almacen={retos,talleres:hechos,
 reto(n){retos.add(n);guarda('retos',JSON.stringify([...retos]));avance()},
 taller(n){hechos.add(n);guarda('talleres',JSON.stringify([...hechos]));avance()},
 codigo:n=>lee('codigo:'+n),guarda:(n,v)=>guarda('codigo:'+n,v)};
function anota(f,graba){
 resueltas.add(f.id);f.classList.add('resuelto');
 indice.querySelector(`[data-leccion="${f.closest('.leccion').id}"]`)?.classList.add('resuelto');
 if(graba)guarda('ejercicios',JSON.stringify([...resueltas]));
 avance();
}
function ejercicios(){
 const antes=lista('ejercicios');
 for(const f of formas){
  const dice=f.querySelector('small'),bp=f.querySelector('.pide-pista'),bs=f.querySelector('.pide-solucion'),pista=f.querySelector('.pista'),por=f.querySelector('.porque');
  const verPista=v=>{pista.hidden=!v;bp.setAttribute('aria-expanded',String(v));bp.textContent=v?'Ocultar pista':'Pista'};
  const verSol=v=>{por.hidden=!v;bs.setAttribute('aria-expanded',String(v));bs.textContent=v?'Ocultar solución':'Ver solución';if(v)verPista(false)};
  const limpia=()=>{dice.textContent='';todos('.opciones label',f).forEach(x=>x.classList.remove('bien','mal'))};
  bp.addEventListener('click',()=>{if(pista.hidden)verSol(false);verPista(pista.hidden)});
  bs.addEventListener('click',()=>verSol(por.hidden));
  f.addEventListener('change',()=>{limpia();verSol(false)});
  f.addEventListener('submit',e=>{
   e.preventDefault();limpia();
   const x=f.querySelector('input:checked');
   if(!x){dice.textContent='Elige una opción antes de comprobar.';f.querySelector('input').focus();return}
   const bien=x.value===f.dataset.respuesta;
   x.closest('label').classList.add(bien?'bien':'mal');dice.textContent=bien?'Correcto.':'Todavía no. Vuelve a intentar.';
   if(bien){anota(f,true);verSol(true)}
  });
  if(antes.includes(f.id))anota(f,false);
 }
}
// ---------- Lugar en la página ----------
function lugar(){
 pedido=0;
 const max=document.documentElement.scrollHeight-innerHeight;
 document.querySelector('.avance').style.setProperty('--v',Math.min(1,Math.max(0,scrollY/Math.max(1,max))).toFixed(4));
 const corte=Math.min(innerHeight*.3,220);let k=0;
 for(let j=1;j<metas.length;j++){if(metas[j].getBoundingClientRect().top>corte)break;k=j}
 if(max>0&&scrollY>=max-4)k=metas.length-1;
 const a=metas[k];if(ultimo===a.id)return;ultimo=a.id;
 if(a.matches('.leccion')&&marca!==ultimo){marca=ultimo;guarda('leccion',marca)}
 const cap=a.closest('.capitulo')?.id;
 for(const e of [...temario,...arriba]){
  if(e.hash.slice(1)===(e.closest('.temario')?ultimo:cap))e.setAttribute('aria-current','location');else e.removeAttribute('aria-current');
 }
}
const pide=()=>{if(!pedido)pedido=requestAnimationFrame(lugar)};
// Al pulsar un enlace, lo cercano se alcanza deslizando la página. A lo lejano se llega de un salto y solo se desliza
// el último tramo: se nota hacia dónde se fue sin recorrer todo el curso.
function lleva(hash=location.hash,foco=false,desliza=false){
 if(!hash||hash.length>90)return;
 const n=id(decodeURIComponent(hash.slice(1)));if(!n||n.closest('dialog'))return;
 for(let p=n;p;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true;
 if(foco){const h=n.matches('section')?n.querySelector('h2,h3,h4')||n:n;h.setAttribute('tabindex','-1');h.focus({preventScroll:true})}
 const va=modo=>n.id==='inicio'?scrollTo({top:0,behavior:modo}):n.scrollIntoView({block:'start',behavior:modo});
 if(desliza&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  const d=n.id==='inicio'?-scrollY:n.getBoundingClientRect().top;
  if(Math.abs(d)>innerHeight*1.4)scrollBy({top:d-Math.sign(d)*innerHeight*.4,behavior:'instant'});
  va('smooth');
 }else va('instant');
 pide();
}
// ---------- Lo que está lejos no se pinta ----------
// Cada vez que algo se mueve, el navegador repasa todo lo que tiene pintado, y este curso es muy largo. Las lecciones que
// están a más de pantalla y media se saltan, y vuelven antes de que alguien llegue a ellas. Cada una guarda su alto
// exacto, así ni la barra ni los enlaces cambian de lugar. A las cercanas no se les pone nada, porque content-visibility
// recorta lo que se sale de su columna, como el mapa y las figuras anchas.
const cercanas=new Set(),largas=metas.filter(x=>x.matches('.leccion,.mapa'));let anchoVisto=0;
const salta=(l,alto)=>{l.style.containIntrinsicSize=`auto 1px auto ${alto}px`;l.style.contentVisibility='auto'};
function aligera(){
 if(anchoVisto||!('IntersectionObserver' in window)||!globalThis.CSS?.supports?.('content-visibility','auto'))return;
 anchoVisto=innerWidth;
 const mira=new IntersectionObserver(es=>{for(const {target:l,isIntersecting:v,boundingClientRect:r} of es){if(v){cercanas.add(l);l.style.contentVisibility=''}else{cercanas.delete(l);salta(l,r.height)}}},{rootMargin:'150% 0px'});
 for(const l of largas)mira.observe(l);
}
// Con otro ancho las lecciones miden distinto: se vuelven a medir las que estaban saltadas.
function remide(){
 if(!anchoVisto||anchoVisto===innerWidth)return;
 anchoVisto=innerWidth;const lejos=largas.filter(l=>!cercanas.has(l));
 for(const l of lejos)l.style.contentVisibility='';
 const altos=lejos.map(l=>l.getBoundingClientRect().height);
 for(const [i,l] of lejos.entries())salta(l,altos[i]);
}
// ---------- Búsqueda ----------
let fichas=null,filtro='todo';
const llano=n=>{const c=n.cloneNode(true);todos('.katex-mathml,svg,.enlace-seccion,.laminas,.arte,.mandos,.guion,.reto,textarea,.editor,.consola,.acciones,.meta-salida,noscript,.ejercicio,.sigue,.herramientas',c).forEach(x=>x.remove());return c.textContent.replace(/\s+/g,' ').trim()};
const normal=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ').trim();
function junta(){
 const r=[];
 for(const n of todos('.leccion,.capitulo>header,[data-lab],.taller')){
  const lec=n.closest('.leccion'),en=lec?llano(lec.querySelector('h3')):'';
  if(n.matches('[data-lab]')){const t='Figura '+n.dataset.numero+'. '+n.getAttribute('aria-label');r.push({a:'fig-'+n.dataset.lab,t,d:en,tipo:'figuras',x:normal(t+' '+en+' '+todos('.relato li',n).map(q=>q.textContent).join(' '))});continue}
  if(n.matches('.taller')){const t=n.getAttribute('aria-label');r.push({a:n.id,t,d:en,tipo:'programas',x:normal(t+' '+llano(n.querySelector('header'))+' '+n.querySelector('textarea').value)});continue}
  if(n.matches('header')){const t=llano(n.querySelector('h2'));r.push({a:n.parentElement.id,t,d:'Capítulo',tipo:'lecciones',x:normal(n.textContent)});continue}
  r.push({a:n.id,t:en,d:'Lección',tipo:'lecciones',x:normal(llano(n)+' '+n.dataset.corto)});
 }
 return r;
}
function halla(){
 fichas??=junta();
 const t=normal(campo.value),ps=t.split(' '),v=fichas.filter(x=>(filtro==='todo'||filtro===x.tipo)&&ps.every(p=>x.x.includes(p)));
 if(t)v.sort((a,b)=>normal(b.t).includes(t)-normal(a.t).includes(t));
 id('cuantos').textContent=v.length===1?'1 resultado':v.length+' resultados';
 const f=document.createDocumentFragment();
 for(const x of v){const a=document.createElement('a'),s=document.createElement('small'),b=document.createElement('span');a.href='#'+x.a;s.textContent=x.d;b.textContent=x.t;a.append(s,b);f.append(a)}
 if(!v.length){const p=document.createElement('p');p.textContent='Nada con esas palabras. Prueba con «corner», «Nash» o «identidad».';f.append(p)}
 hallazgos.replaceChildren(f);hallazgos.scrollTop=0;
}
const filtra=t=>{filtro=t;for(const b of todos('[data-filtro]'))b.setAttribute('aria-pressed',String(b.dataset.filtro===t));halla()};
function abreBuscar(){figuras.pausarTodo();if(indice.open)indice.close();if(!buscar.open)muestraDialogo(buscar);campo.focus();campo.select();filtra(filtro)}
function abreIndice(){
 figuras.pausarTodo();
 const r=id('continuar'),n=metas.find(x=>x.id===marca&&x.matches('.leccion'));r.hidden=!n;
 if(n){r.href='#'+n.id;r.textContent='Seguir en la lección '+llano(n.querySelector('h3'))}
 muestraDialogo(indice);
 const c=indice.querySelector('[aria-current]');
 if(c){const l=indice.querySelector('.temario'),a=c.getBoundingClientRect(),b=l.getBoundingClientRect();l.scrollTop+=a.top-b.top-(b.height-a.height)/2}
}
function navegacion(){
 id('menuBtn').addEventListener('click',abreIndice);document.querySelector('[data-menu]').addEventListener('click',abreIndice);
 id('buscarBtn').addEventListener('click',abreBuscar);
 for(const d of todos('dialog')){
  d.querySelector('.cierra').addEventListener('click',()=>d.close());
  d.addEventListener('click',e=>{if(e.target!==d)return;const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()});
 }
 campo.addEventListener('input',halla);
 campo.addEventListener('keydown',e=>{
  if(e.isComposing)return;
  if(e.key==='Enter'){e.preventDefault();hallazgos.querySelector('a')?.click()}
  if(e.key==='ArrowDown'){e.preventDefault();hallazgos.querySelector('a')?.focus()}
 });
 hallazgos.addEventListener('keydown',e=>{
  if(e.key==='ArrowDown'){e.preventDefault();e.target.nextElementSibling?.focus()}
  if(e.key==='ArrowUp'){e.preventDefault();(e.target.previousElementSibling||campo).focus()}
 });
 for(const b of todos('[data-filtro]'))b.addEventListener('click',()=>filtra(b.dataset.filtro));
 document.addEventListener('keydown',e=>{if(e.key==='/'&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!e.target.matches('input,textarea,[contenteditable=true]')&&!id('visor').open){e.preventDefault();abreBuscar()}});
 document.addEventListener('click',e=>{
  const a=e.target.closest('a[href^="#"]');
  if(!a||e.defaultPrevented||e.ctrlKey||e.shiftKey||e.metaKey||e.altKey||e.button||!id(a.hash.slice(1)))return;
  e.preventDefault();const d=a.closest('dialog');if(d)d.close();
  if(location.hash!==a.hash){try{history.pushState(null,'',a.hash)}catch{location.hash=a.hash}}
  lleva(a.hash,Boolean(d)||e.detail===0,true);
 });
 addEventListener('hashchange',()=>lleva());addEventListener('popstate',()=>lleva());
 addEventListener('scroll',pide,{passive:true});addEventListener('resize',pide);
 if('ResizeObserver' in window)new ResizeObserver(pide).observe(document.body);
}
// ---------- Modo noche ----------
function tema(){
 const b=id('temaBtn'),raiz=document.documentElement;
 const aplica=primera=>{
  const n=raiz.dataset.tema==='noche';pintar(n);b.setAttribute('aria-pressed',String(n));b.title=n?'Modo claro':'Modo noche';
  if(!primera||n){figuras.repinta();juego.repinta()}
 };
 b.addEventListener('click',()=>{const n=raiz.dataset.tema!=='noche';if(n)raiz.dataset.tema='noche';else delete raiz.dataset.tema;guarda('tema',n?'noche':'claro');aplica()});
 aplica(true);
 let papel=false;
 addEventListener('beforeprint',()=>{if(raiz.dataset.tema==='noche'){papel=true;delete raiz.dataset.tema;aplica()}});
 addEventListener('afterprint',()=>{if(papel){papel=false;raiz.dataset.tema='noche';aplica()}});
}
for(const r of [...retos])if(!(r in catalogo))retos.delete(r);
const juego=jugar(),figuras=montar(catalogo,almacen);
pintaMapa=mapa(resueltas);
encender();
const programas=talleres(datos('datos-talleres'),datos('datos-motor'),almacen);
for(const t of [...hechos])if(!programas.some(p=>p.id===t))hechos.delete(t);
tema();navegacion();ejercicios();avance();
const llegada=location.hash;lleva();pide();
const enCalma=globalThis.requestIdleCallback||(f=>setTimeout(f,300));let ajuste=0;
addEventListener('resize',()=>{clearTimeout(ajuste);ajuste=setTimeout(remide,300)});
document.fonts.ready.then(()=>{enCalma(aligera);pide();if(llegada&&location.hash===llegada&&performance.getEntriesByType('navigation')[0]?.type!=='back_forward')lleva()});

return {};
})();
})();
