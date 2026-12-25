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
const m_pagina_componentes_trazos_js=(()=>{
// Los trazos de los muros. Todo devuelve texto SVG y se dibuja en un cuadro de 1000 por 1000, centrado en su muro.
// Lo que se sale de ese cuadro sigue hasta la orilla. Regla de la página: el color de un cable es su tipo.
const {n2,xml,entre,mezcla,suave,fase,op,mover,camino,sobre,tramo,ancho}=m_curso_componentes_dibujo_js;

const {viaje,sale,pulso,veces,junta,cifra,pesos,uno,cual}=m_curso_componentes_dibujo_js;

// Los colores de los cables, tomados del LaTeX. En los muros son los mismos de día y de noche.
const K={tinta:'#1e2230',blanco:'#ffffff',gris:'#4b5563',suave:'#8b93a7',niebla:'#eef0f4',raya:'#ccd1db',
 P:'#eba300',Q:'#e0201b',X:'#0052cc',S:'#00a33a',Y:'#e6178a',R:'#7c3aed',Z:'#0891b2',T:'#ea580c',N:'#1e2230',
 Pt:'#8a5a00',Qt:'#c4140f',Xt:'#0047b3',St:'#00762a',Yt:'#bd0b6e',Rt:'#6526d9',Zt:'#066a85',Tt:'#b03f04',
 Ps:'#fff2cc',Qs:'#fde5e4',Xs:'#e2ecfc',Ss:'#dcf4e4',Ys:'#fde4f1',Rs:'#eee6fe',Zs:'#d9f2f8',Ts:'#fee9da'};
const LEJOS=2600;                               // más allá de cualquier orilla
const encima=T=>T==='P'?K.tinta:K.blanco;       // la letra que se lee sobre ese color
const SOMBRA='#0d1020';

// ---------- Texto ----------
// c: rm letra del LaTeX, mi letra matemática, ms caligráfica, mf función, mt código. Sin clase, la del texto.
const dice=(x,y,s,{t=40,c='',color=K.tinta,ancla='middle',peso='',mas=''}={})=>`<text${c?` class="${c}"`:''} x="${n2(x)}" y="${n2(y)}" font-size="${n2(t)}" fill="${color}" text-anchor="${ancla}"${peso?` font-weight="${peso}"`:''}${mas?' '+mas:''}>${xml(s)}</text>`;
const numero=(x,y,s,o={})=>dice(x,y,s,{c:'rm',peso:700,t:56,...o});
// Una letra matemática, con su subíndice o sus primas aparte para no torcerlos: P, y_1, p′.
function signo(x,y,s,{t=52,color=K.tinta,ancla='middle'}={}){
 const [,b,sub,pr]=/^([^′_]+)(?:_(\w+))?(′*)$/.exec(s)||[,s,'',''];
 return `<text class="mi" x="${n2(x)}" y="${n2(y)}" font-size="${n2(t)}" fill="${color}" text-anchor="${ancla}">${xml(b)}${sub?`<tspan class="mr" font-size="${n2(t*.66)}" dy="${n2(t*.2)}">${sub}</tspan>`:''}${pr?`<tspan class="mr" dx="2">${pr}</tspan>`:''}</text>`;
}
// Varias letras de distinto tipo en un renglón: [['get','mf'],['P','mi','P'],[' × ','mr']].
const renglon=(x,y,partes,{t=46,color=K.tinta,ancla='middle'}={})=>`<text x="${n2(x)}" y="${n2(y)}" font-size="${n2(t)}" fill="${color}" text-anchor="${ancla}" xml:space="preserve">${partes.map(([s,c='',T=''])=>`<tspan${c?` class="${c}"`:''}${T?` fill="${K[T]||T}"`:''}>${xml(s)}</tspan>`).join('')}</text>`;

// ---------- Formas ----------
const rect=(x,y,w,h,f=K.blanco,{s='none',g=0,r=0,mas=''}={})=>w<=0||h<=0?'':`<rect x="${n2(x)}" y="${n2(y)}" width="${n2(w)}" height="${n2(h)}"${r?` rx="${n2(r)}"`:''} fill="${f}"${g?` stroke="${s}" stroke-width="${n2(g)}"`:''}${mas?' '+mas:''}/>`;
const punto=(x,y,r,f=K.tinta,{s='none',g=0}={})=>r<=0?'':`<circle cx="${n2(x)}" cy="${n2(y)}" r="${n2(r)}" fill="${f}"${g?` stroke="${s}" stroke-width="${n2(g)}"`:''}/>`;
const trazo=(d,s,g,{f='none',mas=''}={})=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${n2(g)}" stroke-linejoin="round"${mas?' '+mas:''}/>`;
const d=ps=>'M'+ps.map(p=>n2(p[0])+' '+n2(p[1])).join('L');
const linea=(ps,s,g,mas={})=>ps.length<2?'':trazo(d(ps),s,g,mas);
const forma=(ps,f,{s='none',g=0,mas=''}={})=>`<path d="${d(ps)}Z" fill="${f}"${g?` stroke="${s}" stroke-width="${n2(g)}" stroke-linejoin="round"`:''}${mas?' '+mas:''}/>`;
const sombra=(x,y,w,h,{dx=13,dy=15,r=0,o=.3}={})=>rect(x+dx,y+dy,w,h,SOMBRA,{r,mas:`opacity="${o}"`});
// Una hoja blanca sobre el muro.
const hoja=(x,y,w,h,{f=K.blanco,r=0,dx=13,dy=15}={})=>w<=0||h<=0?'':sombra(x,y,w,h,{dx,dy,r})+rect(x,y,w,h,f,{r});

// ---------- Cables ----------
// Un cable es una línea de color con orilla blanca, así se lee sobre cualquier muro y se nota cuál pasa por encima.
// de y u: el tramo que se ve, de 0 a 1. punta: de qué tamaño es la flecha. r: qué tan redonda es la vuelta.
const GRUESO=10;
const filo=(x,y,a,b,k)=>{const p=(u,h)=>[x+u*Math.cos(a)-h*Math.sin(a),y+u*Math.sin(a)+h*Math.cos(a)];return [p(0,0),p(-k,b),p(-k,-b)]};
function banda(T,ps,{g=GRUESO,de=0,u=1,punta=1,r=46,orilla=2+g*.13,color,o=1}={}){
 if(u<=de||o<=.004)return '';
 const c=camino(ps,r),L=c.largo,k=punta?Math.min((8+g*2.1)*punta,(u-de)*L):0,b=k*.54,col=color||K[T],w=orilla;
 const cuerpo=tramo(c,de,Math.max(de+1e-4,u-k*.8/L)),[x,y,a]=sobre(c,u),dx=Math.cos(a),dy=Math.sin(a);
 // La orilla de la punta es la misma punta, más grande: así sus esquinas quedan filosas.
 const s=(w?linea(cuerpo,K.blanco,g+2*w)+(k?forma(filo(x+dx*w*1.6,y+dy*w*1.6,a,b+w*2.1,k+w*2.6),K.blanco):''):'')+linea(cuerpo,col,g)+(k?forma(filo(x,y,a,b,k),col):'');
 return op(o,s);
}
// Lo que viaja por un cable es un cuadro de su mismo color. u: qué tanto ha avanzado.
function corre(T,ps,u,{g=GRUESO,r=46,color}={}){
 if(u<=0||u>=1)return '';
 const [x,y]=sobre(camino(ps,r),suave(u)),l=14+g*1.5;
 return op(Math.min(1,u/.08,(1-u)/.08),rect(x-l/2,y-l/2,l,l,color||K[T],{s:K.blanco,g:5}));
}
const copia=(x,y,T,{r=11,o=1}={})=>op(o,punto(x,y,r,K[T],{s:K.blanco,g:5}));

// ---------- Cuadros de colores ----------
// El valor que va por un cable. Con letras largas el cuadro se ensancha.
const largo=(s,t)=>[...String(s)].reduce((w,c)=>w+(/[.,'′: ]/.test(c)?.3:/[−+=]/.test(c)?.78:/[(){}]/.test(c)?.42:/[a-záéíóú]/.test(c)?.52:.575),0)*t;
function cuadro(x,y,T,s,{l=96,t=l*.52,e=1,o=1,c='rm',f,color}={}){
 if(e<=.01||o<=.004)return '';
 const w=Math.max(l,largo(s,t)+l*.42);
 return op(o,mover(x,y,sombra(-w/2,-l/2,w,l,{dx:7,dy:9})+rect(-w/2,-l/2,w,l,f||K[T],{s:K.blanco,g:l*.055})+(c==='mi'?signo(0,t*.31,s,{t:t*1.16,color:color||encima(T)}):dice(0,t*.35,s,{t,c,peso:c==='rm'?700:'',color:color||encima(T)})),e));
}

// El mismo cuadro antes y después de que pase algo por su cable: primero lleva una letra y luego un valor. v va de 0 a 1.
function losa(x,y,T,letra,vale,v,{l=82,o=1,e=1,color}={}){
 if(v<=0)return cuadro(x,y,T,letra,{l,o,e,c:'mi',color});if(v>=1)return cuadro(x,y,T,vale,{l,o,e,color});
 const w=mezcla(l,Math.max(l,largo(vale,l*.52)+l*.42),v),t=l*.52,tinta=color||encima(T);
 return op(o,mover(x,y,sombra(-w/2,-l/2,w,l,{dx:7,dy:9})+rect(-w/2,-l/2,w,l,K[T],{s:K.blanco,g:l*.055})+op(1-v*2,signo(0,t*.31,letra,{t:t*1.16,color:tinta}))+op(v*2-1,dice(0,t*.35,vale,{t,c:'rm',peso:700,color:tinta})),e*(1+.14*Math.sin(Math.PI*v))));
}

// ---------- Cajas ----------
// La caja de un lente. letra: su nombre caligráfico. fn: el nombre de una función.
function caja(x,y,w,h,{letra='',fn='',nombre='',t,g=7,r=14,f=K.blanco,dx=13,dy=15,color=K.tinta,mas='',sin=false}={}){
 const cx=x+w/2,cy=y+h/2,k=t||Math.min(w,h)*(letra?.62:.4);
 return (sin?'':sombra(x,y,w,h,{dx,dy,r}))+rect(x,y,w,h,f,{s:K.tinta,g,r})
  +(letra?dice(cx-k*.06,cy+k*.33,letra,{t:k,c:'ms',color}):'')+(fn?dice(cx,cy+k*.33,fn,{t:k,c:'mf',color}):'')+(nombre?numero(cx,cy+k*.35,nombre,{t:k,color}):'')+mas;
}

return {K,LEJOS,encima,dice,numero,signo,renglon,rect,punto,trazo,linea,forma,sombra,hoja,GRUESO,banda,corre,copia,largo,cuadro,losa,caja,n2,xml,entre,mezcla,suave,fase,op,mover,camino,sobre,tramo,ancho,viaje,sale,pulso,veces,junta,cifra,pesos,uno,cual};
})();
const m_pagina_componentes_lente_js=(()=>{
// El lente parametrizado: seis cables y dos funciones. Primero cerrado, con los números de una cafetería, y luego abierto.
const {K,LEJOS,n2,fase,suave,mezcla,entre,op,mover,dice,numero,signo,renglon,rect,sombra,banda,corre,cuadro,copia,pesos,camino,sobre,viaje}=m_pagina_componentes_trazos_js;

// La cafetería compra a x, suma su margen p y anuncia y. A ese precio se venden r tazas; pide s y gana q.
const demanda=y=>Math.max(0,29-2*y);
const cafe=({p,x})=>{const y=p+x,r=demanda(y);return {p,x,y,r,s:r,q:p*r}};

// La punta de una flecha se queda a esta distancia de la caja, para que su orilla no la corte.
const AIRE=9;
// Por dónde va cada cable de una caja cerrada. l es su lado y d, la distancia entre los dos cables de un mismo lado.
function cables({cx=500,cy=500,l=300,d=150,x0=-LEJOS,x1=1000+LEJOS,y0=-LEJOS}={}){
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

const lente={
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

return {demanda,cafe,AIRE,cables,lente};
})();
const m_pagina_componentes_portada_js=(()=>{
// La portada: un lente del tamaño de la pantalla que hace las cuentas de una cafetería. La persona mueve el margen.
const {K,op,fase,entre,dice,banda,corre,cuadro,caja,pesos,uno}=m_pagina_componentes_trazos_js;
const {cables,cafe}=m_pagina_componentes_lente_js;

const MARGENES=13;                               // de $0 a $12
const CY=560,L=350,D=184,C=cables({cy:CY,l:L,d:D}),G=12,A=CY-D/2,B=CY+D/2,I=500-D/2,J=500+D/2;
const sitio={X:[96,A],S:[96,B],Y:[904,A],R:[904,B],P:[I,150],Q:[J,150]};
const papel={X:['costo',96,A-92],S:['pedido',96,B+116],Y:['precio',904,A-92],R:['tazas',904,B+116],P:['margen',I-84,165],Q:['ganancia',J+94,165]};
// Una vuelta dura 6 segundos: bajan el margen y el costo, sale el precio, vuelven las tazas, salen el pedido y la ganancia.
const HORA={P:[.2,1.5],X:[.2,1.5],Y:[1.5,2.8],R:[3,4.3],S:[4.3,5.6],Q:[4.3,5.6]},VUELTA=7;
const portada={
 alt:'Una caja cuadrada con seis cables de colores que llegan hasta las orillas de la pantalla. Entran el costo y el margen, sale el precio, regresan las tazas vendidas y salen el pedido y la ganancia.',
 inicio:{p:4,x:2,reloj:0},
 pasos:[{vivo:true}],
 dibuja({p,x,reloj}){
  const v=cafe({p:Math.round(p),x}),t=reloj%VUELTA,vale={X:pesos(v.x),S:v.s,Y:pesos(v.y),R:v.r,P:pesos(v.p),Q:pesos(v.q)};
  const luz=Math.max(entre(1-Math.abs(t-1.5)/.35),entre(1-Math.abs(t-4.3)/.35));
  return ['S','X','Y','R','P','Q'].map(T=>banda(T,C[T],{g:G})).join('')
   +['S','X','Y','R','P','Q'].map(T=>{const [a,b]=HORA[T],ps=C[T],corto=T==='X'?[[-240,ps[0][1]],ps[1]]:T==='S'?[ps[0],[-240,ps[1][1]]]:T==='Y'?[ps[0],[1240,ps[1][1]]]:T==='R'?[[1240,ps[0][1]],ps[1]]:T==='P'?[[ps[0][0],-60],ps[1]]:[ps[0],[ps[1][0],-60]];return corre(T,corto,(t-a)/(b-a),{g:G})}).join('')
   +caja(500-L/2,CY-L/2,L,L,{letra:'A',t:230,g:7+5*luz})
   +Object.entries(sitio).map(([T,[a,b]])=>cuadro(a,b,T,vale[T],{l:126})).join('')
   +Object.entries(papel).map(([T,[s,a,b]])=>dice(a,b,s,{t:43,color:K.blanco,peso:600,ancla:T==='P'?'end':T==='Q'?'start':'middle'})).join('');
 },
 // Cada margen que se prueba deja su barra. Así se va dibujando la función que más adelante se llama k.
 alEncender(yo,el){
  const perilla=el.querySelector('input[name=margen]'),curva=el.querySelector('.curva'),lectura=el.querySelector('.lectura'),x=yo.S.x;
  const gana=Array.from({length:MARGENES},(_,p)=>cafe({p,x}).q),tope=Math.max(...gana),barras=gana.map((q,i)=>{const b=document.createElement('i');b.style.cssText=`--i:${i};--q:${Math.max(.03,q/tope)}`;curva.append(b);return b}),letrero=curva.appendChild(document.createElement('b'));
  const pon=(p,habla)=>{
   barras.forEach((b,i)=>{b.classList.toggle('aqui',i===p);if(i===p)b.classList.add('visto')});
   letrero.style.cssText=`--i:${p};--q:${gana[p]/tope}`;letrero.textContent=pesos(gana[p]);
   if(!habla)return;
   const v=cafe({p,x});lectura.innerHTML=`Con margen de ${pesos(p)} la taza cuesta ${pesos(v.y)}, se venden ${v.r} y se ganan <b>${pesos(v.q)}</b>.${gana[p]===tope?' Ningún otro margen deja más.':''}`;
  };
  perilla.addEventListener('input',()=>{const p=Number(perilla.value);yo.pon({p},0);pon(p,true)});pon(Number(perilla.value));
 }
};

return {MARGENES,portada};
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
const m_pagina_componentes_dilema_js=(()=>{
// El dilema del prisionero: los dos cuartos, la tabla de cuatro desenlaces, la tabla que se duplica y las tres cajas.
const {K,n2,entre,mezcla,suave,fase,op,mover,dice,numero,signo,rect,forma,sombra,banda,cuadro,cifra,largo}=m_pagina_componentes_trazos_js;
const {SITIO}=m_curso_componentes_dibujo_js;
const {GENTE,HABLA,reja,condena,jugar}=m_curso_componentes_juega_js;

const NOMBRES=['calla','confiesa'];
// La tabla: cuatro tarjetas de lado C separadas por un pasillo. M: a qué escala van los cuartos dentro de una tarjeta.
const X0=170,Y0=198,C=336,PASO=C+72,ORILLA=13,M=(C-2*ORILLA)/448;
const TX=176,TY=190,LADO=652;                                  // la tabla de n jugadores
const CUARTO=[6,236],TECHO=26,ALTO=194,ANCHO=218;               // los dos cuartos del juego, en su dibujo de 460 por 268
const cuartosDefs=CUARTO.map((x,i)=>`<clipPath id="cuarto-muro-${i}"><rect x="${x}" y="${TECHO}" width="${ANCHO}" height="${ALTO}" rx="8"/></clipPath>`).join('');
// Un cuarto con su persona, tantas barras como años y la puerta abierta de quien sale libre. u: qué tanto llegó la sentencia.
function cuarto(i,anos,u=1){
 const {dibujo,x,y,k,mide:[w,h]}=GENTE[i],a=CUARTO[i];
 return `<g clip-path="url(#cuarto-muro-${i})">${rect(a,TECHO,ANCHO,ALTO,K.niebla)}${anos===0?op(u,forma([[a,TECHO],[a+54,TECHO],[a+118,TECHO+ALTO],[a,TECHO+ALTO]],K.Ss)+rect(a,TECHO,8,ALTO,K.S)):''}<image href="${SITIO.raiz+dibujo}" x="${x}" y="${y}" width="${n2(w*k)}" height="${n2(h*k)}"/>${anos>0?reja(a,anos,u):''}</g>`;
}
// El retrato de una persona, de ancho w, con su nombre en una placa.
function retrato(cx,y,w,i,nombre=''){
 const k=w/ANCHO,h=ALTO*k,x=cx-w/2,a=largo(nombre,34)+30;
 return sombra(x-4,y-4,w+8,h+8,{dx:9,dy:11})+mover(x-CUARTO[i]*k,y-TECHO*k,cuarto(i,null,0),k)+rect(x,y,w,h,'none',{s:K.tinta,g:7})+(nombre?rect(x-10,y-16,a,50,K.tinta)+dice(x-10+a/2,y+21,nombre,{t:34,peso:650,color:K.blanco}):'');
}
// Los pagos son años perdidos, por eso van en negativo.
const pago=(a,b)=>condena(a,b)?'–'+condena(a,b):'0';
// o: cuánto se notan los números. lisa: cuánto se ha vuelto un cuadro de color, igual a los de la tabla grande.
const tarjeta=(a,b,o,lisa)=>`<g transform="translate(${n2(mezcla(X0+b*PASO,TX+(b+.04)*LADO/2,lisa))} ${n2(mezcla(Y0+a*PASO,TY+(a+.04)*LADO/2,lisa))})">${op(1-lisa,sombra(0,0,C,C,{dx:10,dy:12}))}${rect(0,0,mezcla(C,.46*LADO,lisa),mezcla(C,.46*LADO,lisa),lisa>0?tono((a+b)/2*lisa):K.blanco)}${op(1-lisa*2,mover(ORILLA-6*M,ORILLA-TECHO*M,cuarto(0,condena(a,b))+cuarto(1,condena(b,a)),M))}`
 +op(o*(1-lisa*2),numero(ORILLA+ANCHO*M/2,C-58,pago(a,b),{t:98,color:K.R})+numero(ORILLA+(230+ANCHO/2)*M-6,C-58,pago(b,a),{t:98,color:K.R}))+'</g>';

// ---------- La tabla de n jugadores ----------
// En el dilema de n personas, cada confesión le quita un año a quien confiesa y les suma dos a las demás. Si c confiesan,
// entre todas suman n+c(2n-3) años. El color de una casilla depende solo de c: mientras más confiesan, más oscura.
const MAXIMO=10;
const anosDe=(quienes,i)=>1-quienes[i]+2*quienes.reduce((s,c,j)=>s+(j===i?0:c),0);
const TONOS=[[0,[245,240,255]],[.34,[186,158,248]],[.66,[124,58,237]],[1,[38,12,92]]];
function tono(v){const u=entre(v),i=Math.max(0,TONOS.findIndex(([a])=>u<=a)-1),[a,p]=TONOS[i],[b,q]=TONOS[i+1]||TONOS[i],t=b>a?(u-a)/(b-a):0;return `rgb(${p.map((x,j)=>Math.round(mezcla(x,q[j],t))).join(' ')})`}
const unos=n=>{let c=0;while(n){c+=n&1;n>>=1}return c};
// Cada jugador nuevo agrega una copia de toda la tabla, un tono más oscura. Los impares la duplican a lo ancho y los pares, a lo alto.
const capa=(x0,y0,w,h)=>{const g={};for(let y=y0;y<y0+h;y++)for(let x=x0;x<x0+w;x++){const c=unos(x)+unos(y);(g[c]??=[]).push(`M${x+.04} ${y+.04}h.92v.92h-.92z`)}return Object.entries(g).map(([c,d])=>[Number(c),d.join('')])};
const CAPAS=[{de:2,piezas:capa(0,0,2,2)}];
for(let i=3;i<=MAXIMO;i++){const w=2**Math.ceil(i/2),h=2**Math.floor(i/2),x=i%2===1;CAPAS.push({de:i,x,bisagra:(x?w:h)/2,piezas:x?capa(w/2,0,w/2,h):capa(0,h/2,w,h/2)})}
const medida=n=>{const k=Math.floor(n+1e-9),u=suave(entre(n-k)),impar=k%2===0;return [2**Math.ceil(k/2)*(impar?2**u:1),2**Math.floor(k/2)*(impar?1:2**u),k,u]};
function tabla(n){
 const [W,H,k,u]=medida(n),e=LADO/Math.max(W,H),ox=TX+(LADO-W*e)/2,oy=TY+(LADO-H*e)/2,z=x=>Math.round(x*1e3)/1e3,g=Math.max(.07,5/e);
 const s=CAPAS.map(c=>{
  const v=c.de<=k?1:c.de===k+1?u:0;if(v<=0)return '';
  const t=v<1?` transform="${c.x?`translate(${c.bisagra} 0) scale(${z(v)} 1) translate(${-c.bisagra} 0)`:`translate(0 ${c.bisagra}) scale(1 ${z(v)}) translate(0 ${-c.bisagra})`}"`:'';
  return `<g${t}>${c.piezas.map(([q,d])=>`<path d="${d}" fill="${tono(q/Math.max(2,n))}"/>`).join('')}</g>`;
 }).join('');
 // El equilibrio vive en la última esquina: la casilla en la que todos confiesan.
 return `<g transform="translate(${n2(ox)} ${n2(oy)}) scale(${z(e)})">${s}${n<=2.02?'':rect(W-.96-g/2,H-.96-g/2,.92+g,.92+g,'none',{s:K.blanco,g:g*1.5})}</g>`;
}

// Lo que gana quien cambia solo: una flecha en el pasillo, con el año que se quita.
const flecha=(x,y,baja,u)=>u<=0?'':op(entre(u*2),mover(x,y,`<g${baja?' transform="rotate(90)"':''}>${forma([[-56,-27],[6,-27],[6,-47],[56,0],[6,47],[6,27],[-56,27]],K.R,{s:K.blanco,g:7})}</g>`+numero(baja?0:-14,baja?2:13,'+1',{t:38,color:K.blanco}),.5+.5*suave(u)));
const rotulos=o=>op(o,[0,1].map(j=>`<text x="${n2(X0+PASO*j+C/2)}" y="${Y0-34}" font-size="42" text-anchor="middle" fill="${K.tinta}"><tspan class="mi" font-size="50">J</tspan><tspan class="mr" font-size="32" dy="9">2</tspan><tspan dy="-9" dx="10" font-weight="600">${NOMBRES[j]}</tspan></text>`
 +`<text transform="translate(${X0-38} ${n2(Y0+PASO*j+C/2)}) rotate(-90)" font-size="42" text-anchor="middle" fill="${K.tinta}"><tspan class="mi" font-size="50">J</tspan><tspan class="mr" font-size="32" dy="9">1</tspan><tspan dy="-9" dx="10" font-weight="600">${NOMBRES[j]}</tspan></text>`).join(''));

// Desde qué lugar se aleja la cámara: el juego del primer paso, en las unidades del muro. ultima: el desenlace más reciente.
const camara={x:20,y:230,ancho:960,ultima:[1,1]};
function zoom(c){
 if(c>=1)return '';
 const {x,y,ancho,ultima:[a,b]}=camara,z0=ancho/460/M,wx=X0+b*PASO+ORILLA-6*M,wy=Y0+a*PASO+ORILLA-TECHO*M;
 const fx=(x-wx*z0)/(1-z0),fy=(y-wy*z0)/(1-z0),z=z0**(1-c);
 return ` transform="translate(${n2(fx*(1-z))} ${n2(fy*(1-z))}) scale(${n2(z*1e4)/1e4})"`;
}
function cajas(u){
 const e=fase(u,0,.45),v=fase(u,.35,.8),w=fase(u,.6,1),x=mezcla(-420,66,e),L=262,Y=[178,560];
 return [0,1].map(i=>banda('Y',[[x+L,Y[i]+66],[641,Y[i]+66]],{g:11,u:v})+banda('R',[[650,Y[i]+196],[x+L+9,Y[i]+196]],{g:11,u:w})
   +sombra(x,Y[i],L,L,{r:14})+rect(x,Y[i],L,L,K.niebla,{r:14})+`<svg x="${n2(x+5)}" y="${Y[i]+5}" width="${L-10}" height="${L-10}" viewBox="${CUARTO[i]+(i?26:0)} ${TECHO} 194 194" preserveAspectRatio="xMidYMid slice"><image href="${SITIO.raiz+GENTE[i].dibujo}" x="${GENTE[i].x}" y="${GENTE[i].y}" width="${n2(GENTE[i].mide[0]*GENTE[i].k)}" height="${n2(GENTE[i].mide[1]*GENTE[i].k)}"/></svg>`+rect(x,Y[i],L,L,'none',{s:K.tinta,g:8,r:14})
   +rect(x-14,Y[i]-20,98,74,K.tinta)+signo(x+35,Y[i]+32,'J_'+(i+1),{t:54,color:K.blanco})
   +op(fase(v,.7,1),cuadro(490,Y[i]+66,'Y','Y_'+(i+1),{l:88,c:'mi'}))+op(fase(w,.7,1),cuadro(490,Y[i]+196,'R','R_'+(i+1),{l:88,c:'mi'}))).join('')
  +mover(790,500,forma([[-140+13,-332+15],[62+13,-332+15],[170+13,15],[62+13,332+15],[-140+13,332+15]],'#0d1020',{mas:'opacity=".3"'})+forma([[-140,-332],[62,-332],[170,0],[62,332],[-140,332]],K.blanco,{s:K.tinta,g:8})+signo(-6,20,'U',{t:170})+dice(-6,104,'pagos',{t:44,peso:600,color:K.gris}),Math.max(.001,e));
}

const dilema={
 alt:'Los cuartos de dos personas interrogadas. Luego, la tabla con los cuatro desenlaces y sus pagos; la tabla que se duplica con cada jugador; y el mismo juego como tres cajas conectadas, una por jugador y una de pagos.',
 defs:cuartosDefs,
 inicio:{cuartos:1,cam:0,flechas:0,nash:0,mejor:0,lisa:0,n:2,cajas:0},
 pasos:[
  {},
  {ms:1500,a:{cuartos:0,cam:1},ventana:{cuartos:[0,.14],cam:[.06,1]}},
  {ms:3400,a:{flechas:1,nash:1,mejor:1},ventana:{flechas:[0,.55],nash:[.55,.75],mejor:[.8,1]}},
  {ms:6800,a:{flechas:0,nash:0,mejor:0,lisa:1,n:u=>2+8*u},ventana:{flechas:[0,.04],nash:[0,.04],mejor:[0,.04],lisa:[.02,.12],n:[.13,1]}},
  {ms:1900,a:{cajas:1}}
 ],
 dibuja({cuartos,cam,flechas,nash,mejor,lisa,n,cajas:c}){
  if(cuartos>=1)return '';
  let s='';
  if(c<1){
   const u=suave(c*1.4),t=lisa<1?`<g${zoom(cam)}>${[0,1].map(a=>[0,1].map(b=>tarjeta(a,b,fase(cam,.2,.6),lisa)).join('')).join('')}</g>`:tabla(n);
   // Al aparecer las cajas, toda la tabla se guarda en la de los pagos.
   s+=c>0?`<g transform="translate(${n2(765*u)} ${n2(470*u)}) scale(${n2((1-.94*u)*1e3)/1e3})">${op(1-fase(c,.35,.6),t)}</g>`:t;
  }
  s+=rotulos(fase(cam,.7,1)*(1-lisa*2)*(c<=0?1:0));
  if(mejor>0)s+=op(mejor,rect(X0-10,Y0-10,C+20,C+20,'none',{s:K.tinta,g:8,mas:'stroke-dasharray="24 16"'}));
  if(nash>0)s+=op(nash,rect(X0+PASO-9,Y0+PASO-9,C+18,C+18,'none',{s:K.tinta,g:19})+rect(X0+PASO+C/2-124,Y0+PASO+C-4,248,62,K.tinta)+dice(X0+PASO+C/2,Y0+PASO+C+41,'equilibrio',{t:43,peso:650,color:K.blanco}));
  if(flechas>0){const u=q=>entre(flechas*4-q),g=C+(PASO-C)/2;s+=[0,1].map(b=>flecha(X0+b*PASO+ORILLA+ANCHO*M/2,Y0+g,true,u(b))).join('')+[0,1].map(a=>flecha(X0+g,Y0+a*PASO+C-92,false,u(2+a))).join('')}
  if(c>0)s+=cajas(c);
  return s;
 },
 cuenta({n,cajas:c,nash},k){
  if(k===0)return null;
  if(k===4)return c>.5?[3,'cajas en lugar de una tabla']:null;
  if(k===3){const v=2**Math.floor(n+.5);return [cifra(v).replace(/(\d)(\d{3})$/,'$1 $2'),'casillas, una por desenlace']}
  return k===2?[1,'equilibrio de Nash']:[4,'desenlaces'];
 },
 alEncender(yo,el){
  const juego=el.querySelector('.juego'),sala=juego.querySelector('.sala'),arte=el.querySelector('.muro .dibujo'),barra=el.querySelector('input[name=jugadores]');
  jugar({habla:HABLA.usted,alTerminar:(a,b)=>{camara.ultima=[a,b]}});
  this.alPasar=k=>{
   if(k===1){const m=arte.getScreenCTM()?.inverse(),r=sala.getBoundingClientRect();if(m&&r.width){camara.x=r.left*m.a+m.e;camara.y=r.top*m.d+m.f;camara.ancho=r.width*m.a}}
  };
  this.pinta=S=>{juego.style.opacity=S.cuartos;juego.style.visibility=S.cuartos>0?'':'hidden';if(document.activeElement!==barra&&Math.abs(barra.value-S.n)>.01)barra.value=S.n;const v=Math.round(S.n);barra.nextElementSibling.value=v};
  barra.addEventListener('input',()=>yo.pon({n:Number(barra.value)},90));
  barra.addEventListener('change',()=>{barra.value=Math.round(barra.value);yo.pon({n:Number(barra.value)},260)});
 }
};

return {NOMBRES,cuartosDefs,cuarto,retrato,MAXIMO,anosDe,tono,camara,dilema};
})();
const m_pagina_componentes_componer_js=(()=>{
// Componer lentes: uno después del otro, uno junto al otro y tres en fila.
const {K,LEJOS,n2,fase,mezcla,entre,op,mover,dice,rect,forma,sombra,banda,corre,cuadro,losa,punto,pesos,encima}=m_pagina_componentes_trazos_js;
const {demanda,AIRE}=m_pagina_componentes_lente_js;

// Un tostador le vende a una cafetería. Cada quien suma su margen, y las tazas y los pedidos van de regreso.
const cadena=({p,q,x})=>{const y=x+p,z=y+q,t=demanda(z);return {p,q,x,y,z,t,r:t,s:t,gp:p*t,gq:q*t}};

const A=528,B=650,G=10;                                     // las dos alturas de la fila de cajas y el grueso de sus cables
const sello=(x,y,n,o)=>op(o,mover(x,y,punto(0,0,27,K.tinta,{s:K.blanco,g:6})+dice(0,13,n,{t:36,peso:700,color:K.blanco}),.6+.4*o));
const caja=(x,y,w,h,letra,{t=140,fn='',f=0,brillo=0,o=1,dx=.06}={})=>op(o,sombra(x,y,w,h,{dx:10,dy:12,r:12})+rect(x,y,w,h,K.blanco,{s:K.tinta,g:7,r:12})
 +op(brillo,rect(x+10,y+10,w-20,h-20,K.Rs,{r:7}))+op(1-f,dice(x+w/2-t*dx,y+h/2+t*.33,letra,{t,c:'ms'}))+op(f,dice(x+w/2,y+h/2+24,fn,{t:76,c:'mf'})));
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

const componer={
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

return {cadena,componer};
})();
const m_pagina_componentes_armar_js=(()=>{
// El dilema armado con lentes: cada persona es una esquina, la tabla de pagos es un coestado y el juego es su conexión.
const {K,LEJOS,n2,fase,suave,mezcla,entre,op,mover,dice,signo,rect,forma,sombra,banda,corre,cuadro,losa}=m_pagina_componentes_trazos_js;
const {condena}=m_curso_componentes_juega_js;
const {cuarto,NOMBRES}=m_pagina_componentes_dilema_js;

const G=10,U0=742;
// Cada persona, con sus dos cables: el de su estrategia, que baja y se dobla hacia los pagos, y el de su recompensa, que regresa.
const QUIEN=[{x:330,baja:384,sube:470,y:384,r:486},{x:58,baja:112,sube:198,y:682,r:784}],ALTO=212;
const ida=({baja,y})=>[[baja,ALTO],[baja,y],[U0-9,y]],vuelta=({sube,r})=>[[U0,r],[sube,r],[sube,ALTO+15]];
const persona=(i,anos,u,o)=>{const {x}=QUIEN[i],k=194/218;return op(o,sombra(x-6,34,206,184,{dx:9,dy:11,r:8})+rect(x-6,34,206,184,K.blanco,{s:K.tinta,g:7,r:8})+mover(x-(i?236:6)*k,40-26*k,cuarto(i,anos,u),k)+rect(x-20,16,84,62,K.tinta)+signo(x+22,60,'J_'+(i+1),{t:46,color:K.blanco}))};
const punteado=(x,y,w,h,o)=>op(o,rect(x,y,w,h,'none',{s:K.tinta,g:6,r:16,mas:'stroke-dasharray="20 14"'}));
// La tabla de pagos, cerrada por la derecha.
const pagos=(o,brillo)=>op(o,forma([[U0+12,310],[U0+148,310],[U0+232,598],[U0+148,886],[U0+12,886]],'#0d1020',{mas:'opacity=".3"'})+forma([[U0,296],[U0+136,296],[U0+220,584],[U0+136,872],[U0,872]],K.blanco,{s:K.tinta,g:8})+op(brillo,forma([[U0+14,310],[U0+126,310],[U0+204,584],[U0+126,858],[U0+14,858]],K.Rs))+signo(U0+92,612,'U',{t:150})+dice(U0+92,690,'pagos',{t:40,peso:600,color:K.gris}));

const armar={
 alt:'Dos personas arriba, cada una con dos cables que bajan y se doblan hacia una caja de pagos cerrada por la derecha. Las decisiones llegan a la caja y los años regresan a cada persona.',
 inicio:{uno:0,solo:1,palabras:1,gente:1,mesa:0,otro:0,marcos:0,cx:506,cy:312,z:1.55,a:1,b:0,t:0,reloj:0},
 pasos:[
  {vivo:true,ms:1500,a:{uno:1}},
  {ms:1700,a:{mesa:1,otro:1,palabras:0,gente:0,cx:806,cy:592,z:1.34},ventana:{mesa:[0,.4],otro:[.3,.7],palabras:[0,.25],gente:[.1,.6]}},
  {ms:2000,a:{solo:0,marcos:1,gente:1,cx:500,cy:500,z:1},ventana:{solo:[0,.2],marcos:[.75,1],gente:[.3,.8]}},
  {ms:3400,a:{marcos:0,t:u=>u},ventana:{marcos:[0,.12],t:[.05,1]}}
 ],
 dibuja({uno,solo,palabras,gente,mesa,otro,marcos,cx,cy,z,a,b,t,reloj}){
  const j=[Math.round(a),Math.round(b)],anos=[condena(j[0],j[1]),condena(j[1],j[0])],pasa=(i,k)=>entre((t-i)/(k-i)),llego=fase(t,.86,1),puso=fase(t,.02,.1);
  let s='';
  // Primero J₂ y encima J₁. Mientras no hay tabla de pagos, los cables siguen hasta la orilla.
  for(const i of [1,0]){
   const q=QUIEN[i],o=i?otro:1,u=i?1:suave(uno),lejos=solo>0&&!i&&mesa<=0?1000+LEJOS:U0-9;if(o<=0)continue;
   const v=ida(q),w=vuelta(q);
   s+=op(o,banda('Y',lejos>U0&&u>=1?[v[0],v[1],[lejos,q.y]]:v.map(([x,y])=>[u<1?Math.min(x,900):x,y]),{g:G,u})+banda('R',lejos>U0&&u>=1?[[lejos,q.r],w[1],w[2]]:w,{g:G,de:0,u:u<1?fase(uno,.45,1):1}));
   if(t>0&&t<1)s+=corre('Y',v,pasa(.06,.42),{g:G})+corre('R',w,pasa(.5,.88),{g:G});
   if(solo>0&&!i&&uno>=1){const c=reloj%6;s+=op(solo,corre('Y',[v[0],v[1],[1100,q.y]],c/2.4,{g:G})+corre('R',[[1100,q.r],w[1],w[2]],(c-2.9)/2.4,{g:G}))}
  }
  s+=pagos(mesa,fase(t,.4,.44)*(1-fase(t,.5,.58)));
  s+=punteado(330,326,196,216,Math.max(marcos,fase(uno,.7,1)*solo*(1-mesa)))+punteado(58,624,196,216,marcos)+op(marcos,punteado(24,284,540,586,1));
  s+=persona(0,anos[0],llego,gente)+persona(1,anos[1],llego,otro*gente);
  // Los nombres de los cables, y luego lo que lleva cada uno.
  const letras=(i,o)=>{const q=QUIEN[i];return op(o,cuadro(q.baja,282,'Y','a_'+(i+1),{l:70,c:'mi'})+cuadro(q.sube,282,'R','u_'+(i+1),{l:70,c:'mi'}))};
  s+=op((1-fase(1-solo,0,.6))*gente,op(fase(uno,.3,.6),cuadro(QUIEN[0].baja,282,'Y','Y',{l:70,c:'mi'})+cuadro(QUIEN[0].sube,282,'R','R',{l:70,c:'mi'})))+letras(0,gente*fase(1-solo,.4,1))+letras(1,otro*gente*fase(1-solo,.4,1));
  // De cerca, la tabla de pagos se ve sola, con lo que recibe y lo que responde.
  s+=op((1-gente)*otro,QUIEN.map((q,i)=>cuadro(606,q.y,'Y','a_'+(i+1),{l:70,c:'mi'})+cuadro(606,q.r,'R','u_'+(i+1),{l:70,c:'mi'})).join(''));
  const rotulo=(x,y,r,ancla)=>dice(x,y,r,{t:27,peso:600,ancla});
  s+=op(palabras*fase(uno,.5,.9),rotulo(340,290,'estrategia','end')+rotulo(514,290,'recompensa','start')+rotulo(640,352,'acción','start')+rotulo(640,540,'pago','start'));
  if(t>0)s+=op(puso,[0,1].map(i=>{const q=QUIEN[i],x=i?470:612;return cuadro(x,q.y,'Y',NOMBRES[j[i]],{l:72,t:39,c:'',color:K.blanco})+op(llego,cuadro(x,q.r,'R',anos[i]?'–'+anos[i]:'0',{l:78,t:48}))}).join(''));
  return z===1&&cx===500?s:`<g transform="translate(${n2(500-cx*z)} ${n2(500-cy*z)}) scale(${n2(z*1e3)/1e3})">${s}</g>`;
 },
 extremos:{3:[{a:0,b:0},{a:0,b:1},{a:1,b:1}]},
 alEncender(yo,el){
  const bs=[...el.querySelectorAll('[data-quien]')];
  this.pinta=S=>bs.forEach(b=>b.setAttribute('aria-pressed',String(Math.round(S[b.dataset.quien])===Number(b.dataset.accion))));
  bs.forEach(b=>b.addEventListener('click',()=>{const q=b.dataset.quien,v=Number(b.dataset.accion);yo.lleva({[q]:v,t:0},{t:1},2600)}));
 }
};

return {armar};
})();
const m_pagina_componentes_elegir_js=(()=>{
// Elegir: la función k que ve quien decide, las reglas con las que se elige, el juego abierto y lo que pasa cuando son dos.
const {K,n2,fase,suave,mezcla,entre,op,mover,dice,numero,signo,renglon,rect,sombra,hoja,banda,cuadro,linea,pesos}=m_pagina_componentes_trazos_js;
const {cafe,AIRE}=m_pagina_componentes_lente_js;
const {condena}=m_curso_componentes_juega_js;

// ---------- La función k ----------
// Con el costo y los clientes fijos, la cafetería se reduce a una ganancia por cada margen.
const MARGENES=13,GANA=Array.from({length:MARGENES},(_,p)=>cafe({p,x:2}).q);
// Dos maneras de cambiar la recompensa antes de que llegue a quien decide.
const multa=(q,p)=>p>5?q-20:q,impuesto=q=>q*.75;
const dinero=v=>Number.isInteger(v)?pesos(v):(v<0?'−$':'$')+Math.abs(v).toFixed(2);
const TOPE=90;                                                // hasta cuántos pesos caben en la hoja
const HOJA={maquina:[60,46,880,440],cerca:[50,118,900,728],puente:[60,40,880,362],juego:[60,60,880,880]},YO=[372,118,256,207];
const mez=(a,b,u)=>a.map((x,i)=>mezcla(x,b[i],u));
const columna=(R,p)=>R[0]+26+(R[2]-52)/MARGENES*(p+.5);

function grafica(R,E,letras=1){
 const [x,y,w,h]=R,paso=(w-52)/MARGENES,base=y+h-82,esc=(h-150)/TOPE,g=paso*.74,l=mezcla(46,52,entre((h-440)/288)),t=mezcla(27,36,entre((h-362)/366)),solo=Math.max(E.puente,E.multa,E.imp);
 let s='';
 if(E.luz>0)s+=op(E.luz,rect(columna(R,E.p)-paso/2,y+14,paso,h-14,K.Ps));
 GANA.forEach((q,p)=>{
  const u=fase(E.visto,p,p+.85),v=mezcla(mezcla(q,multa(q,p),E.multa),impuesto(q),E.imp),cabe=fase(v-E.alto,-.9,0),luz=1-.8*E.filtro*(1-cabe),X=columna(R,p),a=Math.max(0,v*esc*u),b=q*esc*u;
  if(b-a>1)s+=rect(X-g/2,base-b,g,b-a,K.Qs)+linea([[X-g/2,base-a],[X-g/2,base-b],[X+g/2,base-b],[X+g/2,base-a]],K.Q,2.5,{mas:'stroke-dasharray="7 6"'});
  s+=op(luz,rect(X-g/2,base-a,g,a,K.Q)+(letras>0?op(letras*entre(u*2-1)*(1-solo*(1-cabe)),numero(X,base-Math.max(a,b)-12,solo>.5?dinero(v):q,{t:solo>.5?34:t,color:K.Qt})):''));
  s+=op(luz,mover(X,y+h-43,rect(-l/2,-l/2,l,l,K.P,{s:K.tinta,g:6*E.filtro*cabe})+op(letras,numero(0,l*.24,p,{t:l*.62}))));
 });
 s+=linea([[x+18,base],[x+w-18,base]],K.tinta,4);
 if(letras>0)s+=op(letras,renglon(x+w-30,y+58,[['k','mi'],[' : ','mr'],['P','mi','Pt'],[' → ','mr'],['Q','mi','Qt']],{t:46,ancla:'end'}));
 if(E.lin>0){const Y=base-E.alto*esc,v=dinero(Math.round(E.alto*2)/2),an=v.length*20+30;s+=op(E.lin,linea([[x+18,Y],[x+w-18,Y]],K.tinta,6)+op(letras,rect(x+18,Y-52,an,52,K.tinta)+numero(x+18+an/2,Y-13,v,{t:38,color:K.blanco})))}
 return s;
}

// ---------- La caja que hace las cuentas ----------
const MAQUINA={top:660,w:216,h:178},PUENTE={top:716,w:196,h:124},ABIERTO={top:590,w:240,h:240};
function maquina(E,R,abre,yo){
 const {cerca,puente:u,p}=E,cx=mezcla(columna(R,p),500,abre),m=(a,b,c)=>mezcla(mezcla(a,b,u),c,abre),w=m(MAQUINA.w,PUENTE.w,ABIERTO.w),h=m(MAQUINA.h,PUENTE.h,ABIERTO.h),top=m(MAQUINA.top,PUENTE.top,ABIERTO.top)+300*cerca*(1-abre)*(1-u),o=1-entre(cerca*2.2)*(1-abre)*(1-u);
 if(o<=0)return '';
 const y0=mezcla(R[1]+R[3],yo[1]+yo[3],abre),i=cx-54,j=cx+54,q=Math.round(E.p),gana=GANA[q],t=(h<150?h*.86:h*.66),alto=entre((h-150)/28)*(1-abre);
 let s='';
 // En el juego abierto la caja recupera sus cuatro cables de los lados.
 if(abre>0){const a=top+h*.29,b=top+h*.71,x=cx-w/2,z=cx+w/2,c=T=>[T,abre];s+=op(fase(abre,.5,1),banda('X',[[60,a],[x-AIRE,a]])+banda('S',[[x,b],[60+AIRE,b]])+banda('Y',[[z,a],[940-AIRE,a]])+banda('R',[[940,b],[z+AIRE,b]])+cuadro(140,a,'X','X',{l:80,c:'mi'})+cuadro(140,b,'S','S',{l:80,c:'mi'})+cuadro(860,a,'Y','Y',{l:80,c:'mi'})+cuadro(860,b,'R','R',{l:80,c:'mi'}))}
 s+=banda('P',[[i,y0],[i,top-AIRE]])+banda('Q',[[j,top],[j,y0+AIRE]]);
 const l=84-8*u,medio=mezcla((y0+top)/2,PUENTE.top-60,u*(1-abre)),v=n=>op(1-abre,cuadro(i,medio,'P',pesos(n),{l})+cuadro(j,medio,'Q',pesos(gana),{l}))+op(abre,cuadro(i,medio,'P','P',{l:84,c:'mi'})+cuadro(j,medio,'Q','Q',{l:84,c:'mi'}));
 s+=v(q)+sombra(cx-w/2,top,w,h,{dx:10,dy:12,r:12})+rect(cx-w/2,top,w,h,K.blanco,{s:K.tinta,g:7,r:12})+dice(cx-t*.06,top+h/2+t*.33-30*alto,'A',{t,c:'ms'});
 // Lo que ya está fijo se queda adentro: el costo y la respuesta de los clientes.
 if(alto>0)s+=op(alto,cuadro(cx-58,top+h-40,'X','$2',{l:44,t:26})+`<g>${rect(cx-22,top+h-62,106,44,K.R)}<text x="${n2(cx+31)}" y="${n2(top+h-31)}" font-size="28" text-anchor="middle" fill="${K.blanco}"><tspan class="mr">29−2</tspan><tspan class="mi">y</tspan></text></g>`);
 // El lente que se pone encima de los dos cables de arriba.
 if(u>0){
  const Y=506,H=88,W=330,o=u*(1-abre),neta=E.multa>.5?multa(gana,q):E.imp>.5?impuesto(gana):gana;
  s+=op(o,cuadro(i,452,'P',pesos(q),{l:70})+cuadro(j+8,452,'Q',dinero(neta),{l:70})+sombra(cx-W/2,Y,W,H,{dx:9,dy:10,r:10})+rect(cx-W/2,Y,W,H,K.blanco,{s:K.tinta,g:7,r:10})
   +op(1-E.multa-E.imp,dice(cx,Y+58,'sin cambios',{t:40,peso:600}))+op(E.multa,renglon(cx,Y+58,[['−$20',''],[' si ',''],['p','mi','Pt'],[' > 5','mr']],{t:42}))+op(E.imp,dice(cx,Y+58,'−25 %',{t:44,peso:600})));
 }
 return op(o,s);
}

// ---------- Dos personas ----------
// Los pagos de tres juegos. La primera acción es el renglón y la segunda, la columna.
const JUEGOS=[
 {acciones:['calla','confiesa'],pagos:(a,b)=>[-condena(a,b),-condena(b,a)]},
 {acciones:['tacos','pizza'],pagos:(a,b)=>a===b?(a?[1,2]:[2,1]):[0,0]},
 {acciones:['águila','sol'],pagos:(a,b)=>a===b?[1,0]:[0,1]}];
// Lo que acepta cada quien con argmax cuando la otra persona no se mueve, y los pares que aceptan las dos.
const acepta=({pagos},a,b)=>[pagos(a,b)[0]>=pagos(1-a,b)[0],pagos(a,b)[1]>=pagos(a,1-b)[1]];
const equilibrios=j=>[[0,0],[0,1],[1,0],[1,1]].filter(([a,b])=>acepta(j,a,b).every(Boolean));
// Una casilla con los pagos de las dos personas. p y q: qué tanto se ha pintado la mitad de cada una. El dorado crece desde la
// casilla con la que se compara. ambos: la aceptan las dos.
function casilla(x,y,C,a,b,[u,v],p,q,ambos){
 const m=C/2,pago=v=>v<0?'–'+-v:String(v),t=C*.36;
 return op(ambos,rect(x-15,y-15,C+30,C+30,K.tinta))+sombra(x,y,C,C,{dx:9,dy:11,o:ambos>0?0:.3})+rect(x,y,C,C,K.blanco)
  +rect(x,a?y:y+C*(1-p),m,C*p,K.P)+rect(b?x+m:x+m+m*(1-q),y,m*q,C,K.P)+linea([[x+m,y+22],[x+m,y+C-22]],K.tinta,4)
  +numero(x+m/2,y+m+t*.35,pago(u),{t,color:p>.5?K.tinta:K.R})+numero(x+m*1.5,y+m+t*.35,pago(v),{t,color:q>.5?K.tinta:K.R})
  +op(ambos,rect(x+m-112,y+C-14,224,54,K.tinta)+dice(x+m,y+C+25,'equilibrio',{t:39,peso:650,color:K.blanco}));
}
const X0=232,Y0=184,C=272,PASO=322;
function mesa({juego,rev},o){
 const J=JUEGOS[Math.round(juego)];let s='';
 // Primero revisa quien elige el renglón, una columna a la vez. Luego, quien elige la columna, un renglón a la vez.
 const uno=b=>fase(rev,b*.2,b*.2+.2),dos=a=>fase(rev,.42+a*.2,.62+a*.2),fin=fase(rev,.86,1);
 for(const a of [0,1])for(const b of [0,1]){
  const [si,no]=acepta(J,a,b);s+=casilla(X0+b*PASO,Y0+a*PASO,C,a,b,J.pagos(a,b),si?uno(b):0,no?dos(a):0,si&&no?fin:0);
 }
 const J_=(i,n)=>`<tspan class="mi" font-size="50">J</tspan><tspan class="mr" font-size="32" dy="9">${i}</tspan><tspan dy="-9" dx="10" font-weight="600">${n}</tspan>`;
 s+=[0,1].map(i=>`<text x="${X0+PASO*i+C/2}" y="${Y0-36}" font-size="42" text-anchor="middle" fill="${K.blanco}">${J_(2,J.acciones[i])}</text><text transform="translate(${X0-46} ${Y0+PASO*i+C/2}) rotate(-90)" font-size="42" text-anchor="middle" fill="${K.blanco}">${J_(1,J.acciones[i])}</text>`).join('');
 return op(o,s);
}

const elegir={
 alt:'Una hoja con trece barras rojas, la ganancia de cada margen, y debajo la caja de la cafetería que las calcula. Una línea baja hasta la barra más alta. Después, la hoja se vuelve la persona que decide, conectada al lente, y al final aparece la tabla de dos personas con lo que acepta cada una.',
 inicio:{p:0,visto:0,luz:1,cerca:0,lin:0,alto:90,filtro:0,abre:0,puente:0,multa:0,imp:0,mesa:0,juego:0,rev:0},
 pasos:[
  {ms:7200,a:{p:u=>u<.84?u/.84*12:mezcla(12,4,suave((u-.88)/.12)),visto:u=>13*entre(u/.84)}},
  {ms:2600,a:{p:6,luz:0,cerca:1,lin:1,alto:78,filtro:1},ventana:{p:[0,.3],luz:[0,.2],cerca:[0,.35],lin:[.3,.4],alto:[.4,.8],filtro:[.8,1]}},
  {ms:1000,a:{alto:60}},
  {ms:1700,a:{abre:1,alto:78}},
  {ms:5000,a:{abre:0,cerca:0,puente:1,multa:1,alto:75,p:5,luz:1},ventana:{abre:[0,.24],cerca:[0,.24],puente:[.03,.3],luz:[.26,.32],multa:[.36,.46],alto:[.68,.8],p:[.82,.96]}},
  {ms:4200,a:{mesa:1,rev:u=>u,luz:0,lin:0},ventana:{mesa:[0,.2],rev:[.22,1]}},
  {ms:700,a:{}}
 ],
 dibuja(E){
  const {cerca,puente,abre,mesa:m}=E;let s='';
  if(m<1){
   const R=mez(mez(HOJA.maquina,HOJA.cerca,cerca),HOJA.puente,puente),a=suave(abre),yo=mez(R,YO,a),z=yo[2]/R[2];
   const hojas=mez(R,HOJA.juego,a);
   let t=hoja(...hojas);
   // El juego abierto es el lente de abajo con quien elige encima.
   if(abre>0)t+=op(fase(abre,.6,1),rect(300,84,400,790,'none',{s:K.tinta,g:6,r:20,mas:'stroke-dasharray="22 15"'})+dice(772,168,'G',{t:104,c:'ms'}));
   t+=maquina(E,R,a,yo);
   t+=a<=0?grafica(R,E):op(fase(abre,.3,.8),sombra(yo[0],yo[1],yo[2],yo[3],{dx:10,dy:12}))+`<g transform="translate(${n2(yo[0]-R[0]*z)} ${n2(yo[1]-R[1]*yo[3]/R[3])}) scale(${n2(z*1e4)/1e4} ${n2(yo[3]/R[3]*1e4)/1e4})">${rect(...R,K.blanco)}${grafica(R,{...E,lin:E.lin},1-entre(abre*2.5))}</g>`+op(a,rect(...yo,'none',{s:K.tinta,g:7}))+op(fase(abre,.6,1),rect(yo[0]-16,yo[1]-26,72,66,K.tinta)+signo(yo[0]+20,yo[1]+20,'ε',{t:58,color:K.blanco}));
   s+=op(1-entre(m*2.4),t);
  }
  if(m>.4)s+=mesa(E,entre((m-.4)/.6));
  return s;
 },
 cuenta(E,k){
  if(k===1||k===2){const n=GANA.filter(q=>q>=Math.round(E.alto)).length;return E.cerca>.9?[n,n===1?'margen aceptado':'márgenes aceptados']:null}
  if(k===6||k===5&&E.rev>.86){const n=equilibrios(JUEGOS[Math.round(E.juego)]).length;return [n,n===1?'equilibrio':'equilibrios']}
  return null;
 },
 extremos:{0:[{p:0},{p:12}],2:[{alto:30},{alto:90},{alto:78}],4:[{multa:0,imp:0,alto:78,p:6},{multa:0,imp:1,alto:58.5,p:6}],6:[{juego:1},{juego:2},{juego:2,rev:.5}]},
 alEncender(yo,el){
  const [margen,minimo]=['margen','minimo'].map(n=>el.querySelector(`input[name=${n}]`)),reglas=[...el.querySelectorAll('[data-regla]')],juegos=[...el.querySelectorAll('[data-juego]')];
  this.pinta=(S,k)=>{
   for(const [b,v] of [[margen,S.p],[minimo,S.alto]]){const n=Math.round(v);if(document.activeElement!==b&&Number(b.value)!==n)b.value=n;const t='$'+n;if(b.nextElementSibling.value!==t)b.nextElementSibling.value=t}
   const cual=S.multa>.5?1:S.imp>.5?2:0;reglas.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===cual)));
   juegos.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===Math.round(S.juego))));
  };
  margen.addEventListener('input',()=>yo.pon({p:Number(margen.value),visto:13},0));
  minimo.addEventListener('input',()=>yo.pon({alto:Number(minimo.value)},0));
  const REGLAS=[{multa:0,imp:0,alto:78,p:6},{multa:1,imp:0,alto:75,p:5},{multa:0,imp:1,alto:58.5,p:6}];
  reglas.forEach((b,i)=>b.addEventListener('click',()=>yo.pon(REGLAS[i],900)));
  juegos.forEach((b,i)=>b.addEventListener('click',()=>yo.lleva({juego:i,rev:0},{rev:1},2600)));
 }
};

return {MARGENES,multa,dinero,JUEGOS,acepta,equilibrios,casilla,elegir};
})();
const m_pagina_componentes_motor_js=(()=>{
// El motor profesional: revisar una propuesta en lugar de buscar entre todas, el contexto de cada pieza, su lenguaje y el azar.
const {K,n2,fase,suave,mezcla,entre,op,mover,dice,numero,signo,rect,forma,sombra,hoja,banda,cuadro,linea,pesos}=m_pagina_componentes_trazos_js;
const {cadena}=m_pagina_componentes_componer_js;
const {AIRE}=m_pagina_componentes_lente_js;

// El tostador y la cafetería fijan sus márgenes sobre el mismo café. Once opciones cada quien, de $0 a $10.
const OPCIONES=11;
const opciones=Array.from({length:OPCIONES},(_,i)=>i);
const gana=(p,q)=>{const v=cadena({p,q,x:2});return [v.gp,v.gq]};
const mejor=v=>v.indexOf(Math.max(...v));
// Lo que diría el informe de una propuesta: lo que gana cada quien, su mejor desviación y lo que ganaría con ella.
function informe(p,q){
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
const reparto=a=>({bb:70*a,bm:30*(1-a),mb:70*(1-a),mm:30*a});
const conviene=(b,m)=>Math.abs(b-m)<1e-9?'da lo mismo':b>m?'conviene comprar':'conviene pasar';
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

const motor={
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

return {OPCIONES,gana,informe,reparto,conviene,motor};
})();
const m_pagina_componentes_subastas_js=(()=>{
// Las subastas: cuánto conviene ofrecer, el precio de salida y un lugar que se sortea.
const {K,n2,fase,suave,mezcla,entre,op,mover,dice,numero,rect,hoja,cuadro,linea,pesos}=m_pagina_componentes_trazos_js;
const {dinero}=m_pagina_componentes_elegir_js;

// ---------- Las cuentas ----------
const SEIS=[0,20,40,60,80,100],ONCE=Array.from({length:11},(_,i)=>i*10),SIETE=ONCE.slice(0,7),VALE=60;
// Lo que Ana gana en promedio si el objeto vale v para ella y ofrece b. Con la segunda postura Beto ofrece lo que vale para él;
// con la primera, la mitad. Los empates se deciden con un volado.
const ganaAna=(primera,v,b)=>SEIS.reduce((s,w)=>{const o=primera?w/2:w,pago=primera?b:o;return s+(b>o?v-pago:b===o?(v-b)/2:0)},0)/6;
const paga=(r,a,b)=>Math.max(a,b)<r?0:Math.max(Math.min(a,b),r);
const ingreso=r=>SEIS.reduce((s,a)=>s+SEIS.reduce((t,b)=>t+paga(r,a,b),0),0)/36;
// Dos lugares y tres personas: uno se subasta y el otro se sortea por $1 entre quienes perdieron. Las otras dos dicen la verdad.
const TRES=[20,30,60];
const precio=(corregido,s)=>corregido?(s+1)/2:s;
const ganaSorteo=(corregido,v,b)=>{let t=0;for(const x of TRES)for(const y of TRES){const m=Math.max(b,x,y),n=[b,x,y].filter(z=>z===m).length,g=b===m?1/n:0,seg=[b,x,y].sort((p,q)=>q-p)[1];t+=g*(v-precio(corregido,seg))+(1-g)*(v-1)/2}return t/9};
const cimas=v=>{const m=Math.max(...v);return v.map(x=>m-x<1e-9)};

// ---------- Seis casos ----------
const Y=p=>756-5.2*p,X=i=>232+i*122;
function seis({b}){
 const B=Math.round(b/10)*10;
 let s=hoja(50,132,900,716)+dice(76,814,'Beto',{t:32,peso:600,ancla:'start'});
 SEIS.forEach((o,i)=>{
  const x=X(i),gana=B>o,igual=B===o,y0=Y(Math.max(o,VALE)),h=Math.abs(o-VALE)*5.2,bien=o<VALE;
  if((gana||igual)&&h>0)s+=op(gana?1:.4,rect(x-44,y0,88,h,bien?K.S:K.Q)+numero(x,y0+h/2+13,(bien?'':'−')+Math.abs(o-VALE)/(gana?1:2),{t:38,color:K.blanco}));
  s+=op(gana||igual?1:.35,rect(x-52,Y(o)-5,104,10,K.tinta)+cuadro(x,802,'N',pesos(o),{l:54}));
 });
 s+=linea([[74,Y(VALE)],[926,Y(VALE)]],K.X,5,{mas:'stroke-dasharray="16 11"'})+dice(922,Y(VALE)-14,'para Ana vale $60',{t:32,peso:600,color:K.Xt,ancla:'end'});
 return s+linea([[74,Y(b)],[926,Y(b)]],K.P,9)+cuadro(124,Y(b),'P',pesos(B),{l:62});
}
// ---------- Las barras de cada postura ----------
// La función k de una persona que subasta: una barra por postura, y las mejores encendidas. Las negativas cuelgan del eje.
function posturas(xs,v,base,esc,{bien,t=30}){
 const paso=836/xs.length;let s=hoja(50,132,900,716);
 xs.forEach((q,i)=>{
  const x=82+paso*(i+.5),a=v[i]*esc,g=Math.min(paso*.76,86),luz=.24+.76*bien[i];
  s+=op(luz,rect(x-g/2,a>0?base-a:base,g,Math.abs(a),K.Q)+cuadro(x,802,'P',q,{l:mezcla(48,58,(11-xs.length)/4)}))+op(.45+.55*bien[i],numero(x,a>=0?base-a-13:base-a+t+4,(Math.round(v[i]*10)/10+'').replace('-','−'),{t:t+6*bien[i],color:K.Qt}));
 });
 return s+linea([[72,base],[928,base]],K.tinta,4);
}
const pesa=v=>cimas(v).map(Number),mitad=(a,b,u)=>a.map((x,i)=>mezcla(x,b[i],u));
// ---------- Treinta y seis ventas ----------
function mosaico({salida}){
 const r=Math.round(salida/20)*20,L=101,x0=230,y0=196;let s='';
 for(const [i,a] of SEIS.entries())for(const [j,b] of SEIS.entries()){
  const x=x0+j*L,y=y0+i*L,p=paga(r,a,b),hay=Math.max(a,b)>=r,sube=hay&&Math.min(a,b)<r;
  s+=hay?rect(x,y,L-9,L-9,sube?K.Y:K.P)+numero(x+(L-9)/2,y+(L-9)/2+13,pesos(p),{t:36,color:sube?K.blanco:K.tinta}):rect(x+3,y+3,L-15,L-15,'none',{s:K.blanco,g:5});
 }
 s+=SEIS.map((v,i)=>numero(x0-22,y0+L*(i+.5)+6,pesos(v),{t:31,color:K.blanco,ancla:'end'})+numero(x0+L*(i+.5)-4,y0-18,pesos(v),{t:31,color:K.blanco})).join('');
 return s+`<text transform="translate(${x0-116} ${n2(y0+L*3)}) rotate(-90)" font-size="36" font-weight="600" text-anchor="middle" fill="${K.blanco}">vale para Ana</text>`+dice(x0+L*6-9,y0-64,'vale para Beto',{t:36,peso:600,color:K.blanco,ancla:'end'});
}

const subastas={
 alt:'Seis casos, uno por cada valor que el objeto puede tener para Beto, con lo que Ana gana o pierde en cada uno. Después, una barra por cada postura posible; treinta y seis cuadros con el pago de cada venta, y las barras de una subasta con un lugar sorteado.',
 inicio:{casos:1,curva:0,cuadros:0,lugares:0,b:0,primera:0,salida:0,corregido:0},
 pasos:[
  {ms:3200,a:{b:60},ventana:{b:[.12,1]}},
  {ms:1300,a:{casos:0,curva:1},ventana:{casos:[0,.4],curva:[.3,1]}},
  {ms:3600,a:{curva:0,cuadros:1,salida:60},ventana:{curva:[0,.15],cuadros:[.12,.35],salida:[.5,1]}},
  {ms:1300,a:{cuadros:0,lugares:1},ventana:{cuadros:[0,.4],lugares:[.3,1]}}
 ],
 dibuja(E){
  const {casos,curva,cuadros,lugares,primera:u,corregido:w}=E;let s='';
  if(casos>0)s+=op(casos,seis(E));
  if(curva>0){const a=ONCE.map(d=>ganaAna(0,VALE,d)),b=ONCE.map(d=>ganaAna(1,VALE,d));s+=op(curva,posturas(ONCE,mitad(a,b,u),mezcla(740,372,u),mezcla(26,8.6,u)*(.2+.8*curva),{bien:mitad(pesa(a),pesa(b),u),t:28}))}
  if(cuadros>0)s+=op(cuadros,mosaico(E));
  if(lugares>0){const a=SIETE.map(d=>ganaSorteo(0,VALE,d)),b=SIETE.map(d=>ganaSorteo(1,VALE,d));s+=op(lugares,posturas(SIETE,mitad(a,b,w),740,14.6*(.2+.8*lugares),{bien:mitad(pesa(a),pesa(b),w),t:36}))}
  return s;
 },
 cuenta(E,k){
  if(k===0)return [dinero(ganaAna(0,VALE,Math.round(E.b/10)*10)),'gana Ana en promedio'];
  if(k===1)return E.curva>.6?(E.primera>.5?['$30','es la mejor postura']:['$60','está entre las mejores']):null;
  if(k===2)return E.cuadros>.6?[dinero(Math.round(ingreso(Math.round(E.salida/20)*20)*100)/100),'por venta, en promedio']:null;
  return E.lugares>.6?(E.corregido>.5?['$60','está entre las mejores']:['$40','o $50 es lo mejor']):null;
 },
 extremos:{0:[{b:0},{b:100},{b:40}],1:[{primera:1},{primera:.5}],2:[{salida:0},{salida:100}],3:[{corregido:1}]},
 alEncender(yo,el){
  const [postura,salida]=['postura','salida'].map(n=>el.querySelector(`input[name=${n}]`)),reglas=[...el.querySelectorAll('[data-primera]')],precios=[...el.querySelectorAll('[data-corregido]')];
  this.pinta=S=>{
   for(const [b,v,p] of [[postura,S.b,10],[salida,S.salida,20]]){const n=Math.round(v/p)*p;if(document.activeElement!==b&&Number(b.value)!==n)b.value=n;const t='$'+n;if(b.nextElementSibling.value!==t)b.nextElementSibling.value=t}
   reglas.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===Math.round(S.primera))));precios.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===Math.round(S.corregido))));
  };
  postura.addEventListener('input',()=>yo.pon({b:Number(postura.value)},120));salida.addEventListener('input',()=>yo.pon({salida:Number(salida.value)},0));
  reglas.forEach((b,i)=>b.addEventListener('click',()=>yo.pon({primera:i},800)));precios.forEach((b,i)=>b.addEventListener('click',()=>yo.pon({corregido:i},800)));
 }
};

return {ganaAna,paga,ingreso,precio,ganaSorteo,cimas,subastas};
})();
const m_pagina_componentes_compromisos_js=(()=>{
// Los compromisos: una promesa que se cumple sola, lo que se puede cobrar por ella y cuánto vale ir primero.
const {K,n2,fase,suave,mezcla,entre,op,mover,dice,numero,rect,forma,hoja,sombra,linea,punto}=m_pagina_componentes_trazos_js;
const {casilla}=m_pagina_componentes_elegir_js;
const {retrato}=m_pagina_componentes_dilema_js;

// ---------- La promesa ----------
// Tres situaciones: sin promesa, con una promesa que se cumple sola y con una que Ana puede romper.
const PAGOS=[[[2,2],[0,3]],[[3,0],[1,1]]];
const QUEDAN=[[[1,1],[1,1]],[[1,0],[0,1]],[[1,0],[1,1]]];                         // las casillas que todavía pueden ocurrir
const ANA=[[[0,0],[1,1]],[[1,0],[0,0]],[[0,0],[1,1]]],BETO=[[[0,1],[0,1]],[[1,0],[0,0]],[[0,0],[0,1]]],FIN=[[0,1],[1,0],[0,1]];
const X0=232,Y0=184,C=272,PASO=322,MEDIO=C+(PASO-C)/2;
const dardo=(x,y,ang,o)=>op(o,mover(x,y,`<g transform="rotate(${ang})">${forma([[-46,-20],[8,-20],[8,-38],[50,0],[8,38],[8,20],[-46,20]],K.tinta,{s:K.blanco,g:7})}</g>`,.6+.4*o));
function promesa({modo:w}){
 const pesa=f=>w.reduce((s,v,i)=>s+v*f(i),0);let s='';
 for(const a of [0,1])for(const b of [0,1]){
  const x=X0+b*PASO,y=Y0+a*PASO,hay=pesa(i=>QUEDAN[i][a][b]);
  if(hay<1)s+=op(1-hay,rect(x+3,y+3,C-6,C-6,'none',{s:K.blanco,g:6,mas:'stroke-dasharray="22 15"'}));
  s+=op(hay,mover(x+C/2,y+C/2,casilla(-C/2,-C/2,C,a,b,PAGOS[a][b],pesa(i=>ANA[i][a][b]),pesa(i=>BETO[i][a][b]),a===b?pesa(i=>FIN[i][a]):0),.86+.14*hay));
 }
 const v=X0+C/4,h=Y0+C*.27;
 s+=dardo(v,Y0+MEDIO,90,w[0]+w[2])+dardo(v+PASO,Y0+MEDIO,90,w[0])+dardo(X0+MEDIO,h,0,w[0])+dardo(X0+MEDIO,h+PASO,0,w[0]+w[2])+dardo(X0+MEDIO+16,Y0+MEDIO+18,-135,w[1]);
 s+=['coopera','traiciona'].map((n,i)=>dice(X0+PASO*i+C/2,Y0-34,'Beto '+n,{t:38,peso:600,color:K.blanco})+op(1-.6*w[1],`<text transform="translate(${X0-40} ${Y0+PASO*i+C/2}) rotate(-90)" font-size="38" font-weight="600" text-anchor="middle" fill="${K.blanco}">Ana ${n}</text>`)).join('');
 return s+op(w[1]+w[2],rect(662,26,304,66,K.tinta)+dice(814,70,'espejo b = b',{t:34,c:'mt',color:K.blanco})+op(w[2],linea([[676,60],[952,60]],K.Y,7)));
}
// ---------- La cuota ----------
// Beto paga mientras le quede al menos el punto que tendría sin promesa. Si le piden más, se niega y la promesa traiciona.
const conCuota=c=>c<=1?[2+c,2-c]:[1,1];
const ALTO=172,PISO=826;
function cuota({c}){
 const niega=fase(c,1.02,1.4),torre=(x,i)=>{
  const vale=mezcla(conCuota(Math.min(c,1))[i],1,niega),propio=i?vale:Math.min(vale,2),extra=vale-propio;let s='';
  for(let j=0;j<Math.ceil(propio-1e-6);j++){const h=Math.min(1,propio-j)*ALTO;s+=rect(x-120,PISO-j*ALTO-h+4,240,h-8,K.R,{s:K.blanco,g:6})}
  if(extra>.03)s+=rect(x-120,PISO-2*ALTO-extra*ALTO+4,240,extra*ALTO-8,K.P,{s:K.blanco,g:6});
  if(vale<2-.03)s+=rect(x-117,PISO-2*ALTO+6,234,(2-vale)*ALTO-10,'none',{s:K.blanco,g:5,mas:'stroke-dasharray="17 12"'});
  return s+numero(x,PISO-ALTO/2+32,Math.round(vale*100)/100,{t:92,color:K.blanco})+(extra>.3?dice(x,PISO-2*ALTO-extra*ALTO/2+14,'la cuota',{t:38,peso:650}):'');
 };
 return retrato(264,118,150,0,'Ana')+retrato(736,118,150,1,'Beto')+torre(264,0)+torre(736,1)+linea([[70,PISO-ALTO],[930,PISO-ALTO]],K.blanco,6,{mas:'stroke-dasharray="20 14"'})+dice(500,PISO-ALTO-18,'sin promesa',{t:34,peso:600,color:K.blanco});
}
// ---------- El turno ----------
// Un fondo con 100 fichas de cada color que mantiene fijo su producto. Ana entrega 50 azules y Beto 40.
const FIJO=1e4,sale=(x,d)=>FIJO/x-FIJO/(x+d);
const RECIBE=[[sale(100,50),sale(150,40)],[sale(140,50),sale(100,40)]],VENTAJA=RECIBE[0][0]-RECIBE[1][0];
// Lo que le queda a Ana si las tarifas son a y b. Pasa primero quien paga más, y un empate se decide con un volado.
const netoFila=(a,b)=>a>b?RECIBE[0][0]-a:a<b?RECIBE[1][0]:(RECIBE[0][0]-a+RECIBE[1][0])/2;
const FX=v=>150+(v-88)*6.6,FY=v=>748-(v-46)*8.7;
const curva=(p,q)=>Array.from({length:41},(_,i)=>{const x=mezcla(p,q,i/40);return [FX(x),FY(FIJO/x)]});
function fila({turno,t}){
 const beto=turno>.5,[d1,d2]=beto?[40,50]:[50,40],T=beto?['Z','P']:['P','Z'],n=beto?['Beto','Ana']:['Ana','Beto'],u=[suave(entre(t)),suave(entre(t-1))],aqui=100+d1*u[0]+d2*u[1];
 let s=hoja(50,132,900,716)+linea([[130,196],[130,776],[912,776]],K.tinta,5)+dice(908,824,'fichas azules en el fondo',{t:32,peso:600,color:K.Xt,ancla:'end'})+dice(206,190,'fichas rojas en el fondo',{t:32,peso:600,color:K.Qt,ancla:'start'});
 s+=linea(curva(91,205),K.tinta,5);
 [[100,d1],[100+d1,d2]].forEach(([x0,d],i)=>{
  if(u[i]<=0)return;const x=x0+d*u[i],y0=FY(FIJO/x0),y1=FY(FIJO/x),f=fase(u[i],.55,1),r=FIJO/x0-FIJO/x;
  s+=linea(curva(x0,x),K[T[i]],12)+linea([[FX(x0),y0],[FX(x)+34,y0]],K[T[i]],3,{mas:'stroke-dasharray="10 8"'})+op(f,rect(FX(x)+18,y0,96,y1-y0,K[T[i]])+dice(FX(x)+66,(y0+y1)/2-8,n[i],{t:31,peso:650,color:T[i]==='P'?K.tinta:K.blanco})+numero(FX(x)+66,(y0+y1)/2+30,r.toFixed(2),{t:34,color:T[i]==='P'?K.tinta:K.blanco}));
 });
 return s+punto(FX(aqui),FY(FIJO/aqui),17,K.tinta,{s:K.blanco,g:6});
}

const compromisos={
 alt:'La tabla de un dilema en la que una promesa borra dos casillas, así que las dos personas cooperan. Luego, dos torres de cuadros morados que muestran lo que gana cada quien según la cuota, y una curva sobre la que se mueven dos intercambios.',
 inicio:{tabla:1,torres:0,plano:0,modo:[1,0,0],c:0,turno:0,t:0},
 pasos:[
  {ms:3600,a:{modo:[0,1,0]},ventana:{modo:[.5,.85]}},
  {ms:3000,a:{tabla:0,torres:1,c:1},ventana:{tabla:[0,.2],torres:[.16,.4],c:[.55,1]}},
  {ms:4200,a:{torres:0,plano:1,t:u=>2*u},ventana:{torres:[0,.14],plano:[.1,.26],t:[.3,1]}}
 ],
 dibuja(E){return op(E.tabla,E.tabla>0?promesa(E):'')+op(E.torres,E.torres>0?cuota(E):'')+op(E.plano,E.plano>0?fila(E):'')},
 cuenta(E,k){
  if(k===0)return [E.modo[1]>.5?'2 y 2':'1 y 1','es lo que ganan'];
  if(k===1){const c=Math.round(E.c*2)/2;return E.torres>.5?[String(c),c>1?'de cuota. Beto se niega':'de cuota. Beto paga']:null}
  return E.t>1.9?[VENTAJA.toFixed(2),'más recibe quien va primero']:null;
 },
 extremos:{0:[{modo:[1,0,0]},{modo:[0,0,1]}],1:[{c:0},{c:.5},{c:1.5},{c:3}],2:[{turno:1},{turno:1,t:1}]},
 alEncender(yo,el){
  const modos=[...el.querySelectorAll('[data-modo]')],turnos=[...el.querySelectorAll('[data-turno]')],barra=el.querySelector('input[name=cuota]');
  this.pinta=S=>{
   const m=S.modo.indexOf(Math.max(...S.modo));modos.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===m)));turnos.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===Math.round(S.turno))));
   const c=Math.round(S.c*2)/2;if(document.activeElement!==barra&&Number(barra.value)!==c)barra.value=c;if(barra.nextElementSibling.value!==String(c))barra.nextElementSibling.value=c;
  };
  modos.forEach((b,i)=>b.addEventListener('click',()=>yo.pon({modo:[0,1,2].map(j=>j===i?1:0)},800)));
  turnos.forEach((b,i)=>b.addEventListener('click',()=>yo.lleva({turno:i,t:0},{t:2},2800)));
  barra.addEventListener('input',()=>yo.pon({c:Number(barra.value)},260));
 }
};

return {PAGOS,conCuota,RECIBE,netoFila,compromisos};
})();
const m_pagina_componentes_protocolos_js=(()=>{
// Los protocolos: votar por la punta de una cadena, comprar tres firmas, sacar el dinero a tiempo y repartirse un veto.
const {K,n2,fase,suave,mezcla,entre,op,dice,numero,rect,sombra,cuadro,linea,forma}=m_pagina_componentes_trazos_js;
const {retrato}=m_pagina_componentes_dilema_js;

// ---------- Votar ----------
// Cobra 2 quien vota por el bloque que queda en la punta. Con un voto y un voto no hay punta y nadie cobra.
const votacion=(a,b)=>a===b?[2,2]:[0,0];
const LADO=136,BLOQUES={1:[108,480],2:[292,480],3:[476,480],4:[676,320],5:[676,640]};
const liga=(a,b)=>{const [x,y]=BLOQUES[a],[u,v]=BLOQUES[b],p=[x-LADO/2-3,y],q=[u+LADO/2+20,v+(y-v)*.12],an=Math.atan2(q[1]-p[1],q[0]-p[0]),h=(k,m)=>[q[0]-k*Math.cos(an)-m*Math.sin(an),q[1]-k*Math.sin(an)+m*Math.cos(an)];return linea([p,h(12,0)],K.blanco,6)+forma([[q[0],q[1]],h(26,13),h(26,-13)],K.blanco)};
function votos({v1,v2}){
 const van=[v1,v2],n5=v1+v2,gana4=fase(1-n5,.2,.9),gana5=fase(n5-1,.2,.9),brilla={4:gana4,5:gana5};
 let s=liga(2,1)+liga(3,2)+liga(4,3)+liga(5,3);
 for(const [b,[x,y]] of Object.entries(BLOQUES)){
  const u=brilla[b]??1;s+=sombra(x-LADO/2,y-LADO/2,LADO,LADO,{dx:9,dy:11})+rect(x-LADO/2,y-LADO/2,LADO,LADO,K.blanco)+op(brilla[b]??0,rect(x-LADO/2,y-LADO/2,LADO,LADO,K.P))+(b>3&&u>0?op(u,rect(x-LADO/2-7,y-LADO/2-7,LADO+14,LADO+14,'none',{s:K.tinta,g:9})):'')+numero(x,y+26,b,{t:76});
 }
 // Cada validador se para junto al bloque por el que vota.
 van.forEach((v,i)=>{const y=mezcla(BLOQUES[4][1],BLOQUES[5][1],suave(v))+(i?70:-70),paga=2*Math.max(gana4,gana5);s+=retrato(834,y-52,118,i,'')+cuadro(944,y,'R',Math.round(paga),{l:70})});
 return s+dice(944,BLOQUES[4][1]-160,'cobra',{t:32,peso:600,color:K.blanco})+dice(BLOQUES[5][0],BLOQUES[5][1]+112,'llegó tarde',{t:32,peso:600,color:K.blanco});
}
// ---------- Comprar las firmas ----------
const SUELDO=2,CASTIGO=.5,porFirma=d=>SUELDO+CASTIGO*d,haceFalta=b=>(b/3-SUELDO)/CASTIGO;
const miles=v=>`$${Math.round(v*10)/10} mil`;
function firmas({d,b}){
 const D=Math.round(d),B=Math.round(b/10)*10,base=738,k=3.55,h=porFirma(d)*k,alto=3*h,botin=b*k;let s='';
 for(let i=0;i<3;i++){const y=base-(i+1)*h;s+=rect(170,y+3,270,Math.max(4,h-6),K.T,{s:K.blanco,g:5})+rect(170,y+3,270,SUELDO*k,K.S)+(h>54?dice(305,y+h/2+15,'firma '+(3-i),{t:34,peso:600,color:K.blanco}):'')}
 s+=rect(560,base-botin+3,270,botin-6,K.P,{s:K.blanco,g:5})+linea([[140,base-botin],[860,base-botin]],K.blanco,5,{mas:'stroke-dasharray="18 13"'});
 const sube=(x,y,t)=>numero(x,y-18,t,{t:54,color:K.blanco});
 return s+sube(305,Math.min(base-alto,Math.abs(alto-botin)<70&&alto<botin?base-botin:1e4),miles(porFirma(D)*3))+sube(695,base-botin,miles(B))+dice(305,base+44,'las tres firmas',{t:38,peso:600,color:K.blanco})+dice(695,base+44,'el botín',{t:38,peso:600,color:K.blanco});
}
// ---------- Sacar el dinero ----------
// Quedarse deja 100(1−q) en promedio. Sacarlo todo, si cada dólar de afuera cuesta c de adentro, deja 100/c.
const umbral=c=>1-1/c;
function salida({q,c}){
 const Q=Math.round(q/5)*5,C_=Math.round(c*2)/2,L=37,uno=100-Q,dos=100/C_;
 const cien=(x0,cuantos)=>{let s='';for(let i=0;i<100;i++){const x=x0+(i%10)*L,y=214+Math.floor(i/10)*L,u=entre(cuantos-i);s+=u>=.999?rect(x,y,L-7,L-7,K.blanco):rect(x+2,y+2,L-11,L-11,'none',{s:K.blanco,g:3.5,mas:'opacity=".62"'})+op(u,rect(x,y,(L-7)*u,L-7,K.blanco))}return s};
 const pie=(x,v,t,gana)=>numero(x,658,'$'+Math.round(v*10)/10,{t:74,color:K.blanco})+dice(x,702,t,{t:36,peso:600,color:K.blanco})+(gana?rect(x-104,724,208,56,K.tinta)+dice(x,764,'conviene',{t:38,peso:650,color:K.blanco}):'');
 return dice(257,186,'si se queda',{t:42,peso:650,color:K.blanco})+dice(743,186,'si lo saca',{t:42,peso:650,color:K.blanco})+cien(74,100-q)+cien(560,100/c)+pie(257,uno,'en promedio',uno>dos+1e-9)+pie(743,dos,'seguros',dos>uno+1e-9);
}
// ---------- El veto ----------
const TENENCIAS=[0,2,4,6,8],COSTO=.0115,netoVeto=(mio,otro)=>(mio+otro>=10?0:-8)-COSTO*mio;
const mejorVeto=otro=>TENENCIAS.reduce((m,x)=>netoVeto(x,otro)>netoVeto(m,otro)+1e-9?x:m,0);
const quietos=(a,b)=>netoVeto(mejorVeto(b),b)<=netoVeto(a,b)+1e-9&&netoVeto(mejorVeto(a),a)<=netoVeto(b,a)+1e-9;
function vetar({a,b}){
 const A=Math.round(a/2)*2,B=Math.round(b/2)*2,L=106,x0=244,y0=190;let s='';
 for(const [i,p] of TENENCIAS.entries())for(const [j,q] of TENENCIAS.entries()){
  const x=x0+j*L,y=y0+i*L,l=L-10,frena=p+q>=10,eq=quietos(p,q);
  s+=(frena?rect(x,y,l,l,eq?K.P:K.blanco):rect(x+3,y+3,l-6,l-6,'none',{s:eq?K.P:K.blanco,g:eq?10:5}))+numero(x+l/2,y+l/2+13,p+q+' %',{t:34,color:frena?K.tinta:K.blanco});
 }
 s+=rect(x0+b/2*L-8,y0+a/2*L-8,L+6,L+6,'none',{s:K.tinta,g:11});
 s+=TENENCIAS.map((v,i)=>numero(x0-22,y0+L*(i+.5)+5,v+' %',{t:31,color:K.blanco,ancla:'end'})+numero(x0+L*(i+.5)-5,y0-18,v+' %',{t:31,color:K.blanco})).join('');
 s+=`<text transform="translate(${x0-112} ${y0+L*2.5}) rotate(-90)" font-size="38" font-weight="600" text-anchor="middle" fill="${K.blanco}">Ana bloquea</text>`+dice(x0+L*5-10,y0-68,'Beto bloquea',{t:38,peso:600,color:K.blanco,ancla:'end'});
 const ma=mejorVeto(B),mb=mejorVeto(A),va=netoVeto(ma,B)>netoVeto(A,B)+1e-9,vb=netoVeto(mb,A)>netoVeto(B,A)+1e-9;
 return s+dice(500,768,va&&vb?`Ana pasaría a ${ma} % y Beto a ${mb} %`:va?`Ana pasaría a ${ma} %`:vb?`Beto pasaría a ${mb} %`:'Nadie quiere cambiar',{t:40,peso:650,color:K.blanco});
}

const protocolos={
 alt:'Una cadena de bloques que se divide en dos y dos validadores que votan. Después, la pila de lo que cuestan tres firmas junto a la del botín; dos cuadrículas de cien dólares, los que quedan al esperar y los que quedan al salir, y una tabla de cinco por cinco con lo que bloquean dos personas.',
 inicio:{cadena:1,pilas:0,dolares:0,tabla:0,v1:0,v2:1,d:0,b:90,q:0,c:2,a:0,o:0},
 pasos:[
  {ms:2600,a:{v2:0},ventana:{v2:[.5,.9]}},
  {ms:3000,a:{cadena:0,pilas:1,d:40},ventana:{cadena:[0,.2],pilas:[.15,.35],d:[.45,1]}},
  {ms:3000,a:{pilas:0,dolares:1,q:40},ventana:{pilas:[0,.2],dolares:[.15,.35],q:[.45,1]}},
  {ms:3000,a:{dolares:0,tabla:1,a:4,o:6},ventana:{dolares:[0,.2],tabla:[.15,.35],a:[.45,.7],o:[.72,1]}}
 ],
 dibuja(E){return op(E.cadena,E.cadena>0?votos(E):'')+op(E.pilas,E.pilas>0?firmas(E):'')+op(E.dolares,E.dolares>0?salida(E):'')+op(E.tabla,E.tabla>0?vetar({a:E.a,b:E.o}):'')},
 cuenta(E,k){
  if(k===0){const [x]=votacion(Math.round(E.v1),Math.round(E.v2));return [`${x} y ${x}`,x?'es lo que cobran':'cobran. No hay punta']}
  if(k===1){const g=Math.round(E.b/10)*10-3*porFirma(Math.round(E.d));return E.pilas>.5?(g>0?[miles(g),'le quedan a quien ataca']:['Segura','porque atacar no deja nada']):null}
  if(k===2)return E.dolares>.5?[Math.round(100*umbral(Math.round(E.c*2)/2))+' %','es el riesgo desde el que conviene salir']:null;
  const t=Math.round(E.a/2)*2+Math.round(E.o/2)*2;return E.tabla>.5?[t+' %',t>=10?'La propuesta se frena':'La propuesta pasa']:null;
 },
 extremos:{0:[{v1:1,v2:1},{v1:1,v2:0},{v1:.5,v2:.5}],1:[{d:0},{d:100,b:150},{d:56},{d:100,b:30}],2:[{q:100,c:1},{q:0,c:5},{q:50,c:2}],3:[{a:8,o:8},{a:0,o:0},{a:2,o:2}]},
 alEncender(yo,el){
  const vs=[...el.querySelectorAll('[data-voto]')],NOMBRES=[['deposito','d',1,v=>'$'+v+' mil'],['botin','b',30,v=>'$'+v+' mil'],['quiebra','q',5,v=>v+' %'],['costo','c',.5,v=>'$'+v],['ana','a',2,v=>v+' %'],['beto','o',2,v=>v+' %']],barras=NOMBRES.map(([n])=>el.querySelector(`input[name=${n}]`));
  this.pinta=S=>{
   vs.forEach(b=>b.setAttribute('aria-pressed',String(Math.round(S[b.dataset.voto])===Number(b.dataset.por))));
   barras.forEach((b,i)=>{const [,q,p,di]=NOMBRES[i],n=Math.round(S[q]/p)*p,t=di(n);if(document.activeElement!==b&&Number(b.value)!==n)b.value=n;if(b.nextElementSibling.value!==t)b.nextElementSibling.value=t});
  };
  vs.forEach(b=>b.addEventListener('click',()=>yo.pon({[b.dataset.voto]:Number(b.dataset.por)},700)));
  barras.forEach((b,i)=>b.addEventListener('input',()=>yo.pon({[NOMBRES[i][1]]:Number(b.value)},180)));
 }
};

return {votacion,SUELDO,umbral,TENENCIAS,quietos,protocolos};
})();
const m_pagina_componentes_billetes_js=(()=>{
// Los billetes con memorias de un solo uso: qué contesta una copia y cuántas memorias hay que abrir.
const {K,fase,mezcla,entre,op,mover,dice,numero,rect,sombra}=m_pagina_componentes_trazos_js;

// ---------- Un secreto o el otro ----------
// Cuatro memorias con dos secretos cada una. Al pedir uno, el otro se pierde. La copia solo conoce el segundo de cada par.
const SECRETOS=[[11,12],[21,22],[31,32],[41,42]],L=188,CX=[146,382,618,854],FILA=[214,430];
const pasa=(copia,pide)=>!copia||pide.every(x=>x>.5);
function memorias({copia,pide,u}){
 const es=copia>.5;let s=dice(CX[0]-L/2,FILA[0]-24,'primer secreto',{t:36,peso:600,color:K.blanco,ancla:'start'})+dice(CX[0]-L/2,FILA[1]+L+48,'segundo secreto',{t:36,peso:600,color:K.blanco,ancla:'start'});
 SECRETOS.forEach((par,i)=>{const v=fase(u,.06+i*.2,.06+i*.2+.2);par.forEach((n,j)=>{
  const x=CX[i]-L/2,y=FILA[j],pedido=Math.round(pide[i])===j,sabe=!es||j===1;
  s+=op(1-v,sombra(x,y,L,L,{dx:9,dy:11})+rect(x,y,L,L,K.blanco)+numero(CX[i],y+L/2+32,'?',{t:92,color:K.gris}));
  if(v<=0)return;
  s+=op(v,pedido?sabe?mover(CX[i],y+L/2,sombra(-L/2,-L/2,L,L,{dx:9,dy:11})+rect(-L/2,-L/2,L,L,K.P)+numero(0,30,n,{t:88}),.9+.1*v):rect(x,y,L,L,K.Q,{s:K.blanco,g:8})+numero(CX[i],y+L/2+30,'no',{t:74,color:K.blanco}):rect(x+3,y+3,L-6,L-6,'none',{s:K.blanco,g:5,mas:'stroke-dasharray="18 13" opacity=".75"'}));
 })});
 const f=fase(u,.88,1),bien=pasa(es,pide);
 return s+op(f,rect(300,726,400,84,K.tinta)+dice(500,784,bien?'El billete pasa':'No pasa',{t:46,peso:680,color:K.blanco}));
}
// ---------- Cuántas abrir ----------
// Copiar no conviene cuando 2^k ≥ 1+V/M. Cada memoria duplica el marco; tiene que cubrir todos los cuadros dorados.
const MULTA=50,bastan=v=>Math.ceil(Math.log2(1+v/MULTA)-1e-9);
const MARCO=[[1,1],[2,1],[2,2],[4,2],[4,4],[8,4],[8,8]],P=78,GX=188,GY=166;
// El lugar de cada cuadro: los primeros 2^k llenan justo el marco k.
const lugar=i=>{let x=0,y=0;for(let b=0;b<3;b++){x|=(i>>2*b&1)<<b;y|=(i>>2*b+1&1)<<b}return [x,y]};
function cuantas({v}){
 const V=50*2**v,k=bastan(50*2**Math.round(v)),n=1+V/MULTA;let s='';
 for(let i=0;i<64;i++){const [x,y]=lugar(i),u=entre(n-i),X=GX+x*P,Y=GY+y*P;s+=rect(X+2,Y+2,P-12,P-12,'none',{s:K.blanco,g:3.5,mas:'opacity=".5"'})+(u>0?op(u,rect(X,Y,P-8,P-8,K.P)):'')}
 const [w,h]=MARCO[k];
 return s+rect(GX-10,GY-10,w*P+12,h*P+12,'none',{s:K.tinta,g:12})+rect(GX+w*P-(k?34:20),GY+h*P-14,k>3?150:136,58,K.tinta)+`<text x="${GX+w*P-(k?34:20)+(k>3?75:68)}" y="${GY+h*P+28}" font-size="40" font-weight="700" text-anchor="middle" fill="${K.blanco}"><tspan class="rm">2</tspan><tspan class="rm" font-size="26" dy="-14">${k}</tspan><tspan class="rm" dy="14"> = ${2**k}</tspan></text>`;
}

const billetes={
 alt:'Cuatro memorias con dos secretos cada una. Al revisar un billete se pide uno de cada par, y una copia no sabe contestar el primero. Después, una cuadrícula en la que un marco se duplica con cada memoria hasta cubrir los cuadros dorados.',
 inicio:{memo:1,reja:0,copia:1,pide:[1,0,1,1],u:0,v:0},
 pasos:[
  {ms:3200,a:{u:u=>u}},
  {ms:3200,a:{memo:0,reja:1,v:1},ventana:{memo:[0,.2],reja:[.15,.35],v:[.6,1]}}
 ],
 dibuja(E){return op(E.memo,E.memo>0?memorias(E):'')+op(E.reja,E.reja>0?cuantas(E):'')},
 cuenta(E,k){
  if(k===0)return E.copia>.5?['1 de 16','copias pasa la revisión']:['Siempre','pasa un billete bueno'];
  const n=bastan(50*2**Math.round(E.v));return E.reja>.5?[n,n===1?'memoria basta':'memorias bastan']:null;
 },
 extremos:{0:[{copia:0},{pide:[1,1,1,1]},{pide:[0,0,0,0],copia:0}],1:[{v:0},{v:3},{v:5},{v:4.4}]},
 alEncender(yo,el){
  const quien=[...el.querySelectorAll('[data-copia]')],otra=el.querySelector('[data-revisar]'),valor=el.querySelector('input[name=valor]');
  this.pinta=S=>{quien.forEach(b=>b.setAttribute('aria-pressed',String(Math.round(S.copia)===Number(b.dataset.copia))));const n=Math.round(S.v),t='$'+50*2**n;if(document.activeElement!==valor&&Number(valor.value)!==n)valor.value=n;if(valor.nextElementSibling.value!==t)valor.nextElementSibling.value=t};
  const revisa=c=>yo.lleva({copia:c,pide:[0,0,0,0].map(()=>Math.random()<.5?0:1),u:0},{u:1},2200);
  quien.forEach(b=>b.addEventListener('click',()=>revisa(Number(b.dataset.copia))));otra.addEventListener('click',()=>revisa(Math.round(yo.S.copia)));
  valor.addEventListener('input',()=>yo.pon({v:Number(valor.value)},420));
 }
};

return {pasa,MULTA,lugar,billetes};
})();
const m_pagina_componentes_tanda_js=(()=>{
// Una tanda de tres personas, y el recorrido de cualquier análisis.
const {K,fase,mezcla,entre,op,dice,numero,rect,sombra,forma,cuadro}=m_pagina_componentes_trazos_js;

// ---------- La tanda ----------
const QUIEN=['Ana','Beto','Caro'],CONFIANZA=[250,120,0],ORDENES=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];
// Quien cobra en el turno t todavía debe 200, 100 o nada. Se va si la confianza que perdería vale menos.
function tandaDe(o){const va=[0,1].map(t=>CONFIANZA[o[t]]<200-100*t);return {va,recibe:[300,va[0]?200:300,300-100*va[0]-100*va[1]]}}
const COL=[336,470,604],REN=[232,428,624],L=122;
function semanas({orden,sem,juicio}){
 const o=ORDENES[Math.round(orden)],{va,recibe}=tandaDe(o);let s=dice(153,REN[0]-26,'semana',{t:32,peso:600,color:K.blanco})+['1','2','3'].map((n,w)=>dice(COL[w],REN[0]-26,n,{t:36,c:'rm',peso:700,color:K.blanco})).join('')+op(juicio,dice(752,REN[0]-26,'debe',{t:32,peso:600,color:K.blanco})+dice(890,REN[0]-26,'perdería',{t:32,peso:600,color:K.blanco}));
 o.forEach((q,t)=>{
  const y=REN[t],m=y+L/2,fuera=t<2&&va[t];
  s+=sombra(50,y,206,L,{dx:9,dy:11})+rect(50,y,206,L,K.blanco)+dice(153,m+16,QUIEN[q],{t:50,peso:680});
  for(const w of [0,1,2]){
   const u=fase(sem,w,w+.7),x=COL[w]-L/2;if(u<=0){s+=rect(x+3,y+3,L-6,L-6,'none',{s:K.blanco,g:4,mas:'opacity=".5"'});continue}
   s+=op(u,w===t?rect(x-5,y-5,L+10,L+10,K.P,{s:K.blanco,g:6})+numero(COL[w],m+16,'$'+recibe[t],{t:46}):fuera&&w>t?rect(x+3,y+3,L-6,L-6,'none',{s:K.tinta,g:6,mas:'stroke-dasharray="16 11"'})+dice(COL[w],m+11,'nada',{t:32,peso:650,color:K.tinta}):rect(x,y,L,L,K.S)+numero(COL[w],m+13,'$100',{t:37,color:K.blanco}));
  }
  s+=op(juicio,cuadro(752,m-24,'Q','$'+(200-100*t),{l:62})+cuadro(898,m-24,'X','$'+CONFIANZA[q],{l:62})+dice(825,m+52,fuera?'se va':'cumple',{t:38,peso:700,color:fuera?K.tinta:K.blanco}));
 });
 return s;
}
// ---------- El recorrido ----------
const PARTES=[['X','Pregunta','una sola, con respuesta clara'],['Y','Modelo','quién decide, qué sabe y qué gana'],['P','Estrategias','lo que se espera y lo que se teme'],['S','Informe','quién querría cambiar, y a qué'],['N','Límites','lo que se dejó fuera']];
const recorrido=u=>PARTES.map(([T,n,d],i)=>{const y=96+i*166,v=fase(u,i*.16,i*.16+.3);return op(v,sombra(70,y,140,140,{dx:9,dy:11})+rect(70,y,140,140,K[T],{s:K.blanco,g:7})+numero(140,y+94,i+1,{t:76,color:T==='P'?K.tinta:K.blanco})+dice(246,y+62,n,{t:54,c:'rm',peso:700,color:K.blanco,ancla:'start'})+dice(248,y+112,d,{t:35,peso:560,color:K.blanco,ancla:'start'}))}).join('')
 // Del informe casi siempre se regresa al modelo.
 +op(fase(u,.86,1),`<path d="M856 ${96+3*166+70}h54V${96+166+70}h-44" fill="none" stroke="${K.blanco}" stroke-width="8"/>`+forma([[846,96+166+70],[874,96+166+53],[874,96+166+87]],K.blanco));

const tanda={
 alt:'Tres renglones, uno por persona, con lo que pone, lo que recibe y lo que debe en cada una de las tres semanas de una tanda. Después, las cinco partes de un análisis: pregunta, modelo, estrategias, informe y límites.',
 inicio:{reparto:1,camino:0,orden:0,sem:0,juicio:0},
 pasos:[
  {ms:4400,a:{sem:u=>3*entre(u/.75),juicio:1},ventana:{juicio:[.82,1]}},
  {ms:3000,a:{reparto:0,camino:u=>u},ventana:{reparto:[0,.2],camino:[.12,1]}}
 ],
 dibuja(E){return op(E.reparto,E.reparto>0?semanas(E):'')+(E.camino>0?recorrido(E.camino):'')},
 cuenta(E,k){if(k||E.juicio<.5)return null;const {va}=tandaDe(ORDENES[Math.round(E.orden)]);return va.some(Boolean)?['No aguanta','este orden']:['Aguanta','este orden']},
 extremos:{0:ORDENES.map((_,orden)=>({orden}))},
 alEncender(yo,el){
  const bs=[...el.querySelectorAll('[data-orden]')];
  this.pinta=S=>bs.forEach(b=>b.setAttribute('aria-pressed',String(Math.round(S.orden)===Number(b.dataset.orden))));
  bs.forEach(b=>b.addEventListener('click',()=>yo.lleva({orden:Number(b.dataset.orden),sem:0,juicio:0},{sem:3.6,juicio:1},2600)));
 }
};

return {QUIEN,tandaDe,tanda};
})();
const m_pagina_componentes_figuras_js=(()=>{
// Los muros de la página, por nombre. El generador los usa para dejar escrito el primer cuadro de cada uno.
const {portada}=m_pagina_componentes_portada_js;
const {dilema}=m_pagina_componentes_dilema_js;
const {lente}=m_pagina_componentes_lente_js;
const {componer}=m_pagina_componentes_componer_js;
const {armar}=m_pagina_componentes_armar_js;
const {elegir}=m_pagina_componentes_elegir_js;
const {motor}=m_pagina_componentes_motor_js;
const {subastas}=m_pagina_componentes_subastas_js;
const {compromisos}=m_pagina_componentes_compromisos_js;
const {protocolos}=m_pagina_componentes_protocolos_js;
const {billetes}=m_pagina_componentes_billetes_js;
const {tanda}=m_pagina_componentes_tanda_js;
const figuras={portada,dilema,lente,componer,armar,elegir,motor,subastas,compromisos,protocolos,billetes,tanda};

return {figuras};
})();
const m_pagina_componentes_muro_js=(()=>{
// Un muro es un dibujo que depende de un estado. Cada paso de la lectura dice a qué estado se llega y en cuánto tiempo.
// Reglas del movimiento: al avanzar un paso se ve completo; al regresar o al brincar varios, el dibujo pasa directo a
// donde debe estar. Nada se rebobina.
const {entre,mezcla,suave}=m_pagina_componentes_trazos_js;
const {cose}=m_curso_componentes_cose_js;

const calma=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
const mezclar=(a,b,t)=>Array.isArray(a)?a.map((x,i)=>mezcla(x,b[i],t)):mezcla(a,b,t);
const llega=v=>typeof v==='function'?v(1):v;

// El estado al terminar cada paso. inicio es el de antes del primero.
function estados({inicio,pasos}){
 const r=[];let s=inicio;
 for(const [i,{a={}}] of pasos.entries()){
  s={...s};for(const [q,v] of Object.entries(a)){if(!(q in inicio))throw Error(`El paso ${i+1} cambia «${q}», que no está en el estado inicial`);s[q]=llega(v)}
  r.push(s);
 }
 return r;
}
// El estado a la fracción u de un paso que empezó en «de». Cada cosa puede ocupar solo una ventana del paso.
function en({a={},ventana={}},de,u){
 const s={...de};
 for(const [q,v] of Object.entries(a)){const [i,j]=ventana[q]||[0,1],t=entre((u-i)/(j-i));s[q]=typeof v==='function'?v(t):mezclar(de[q],v,suave(t))}
 return s;
}

// Enciende el muro de una sección. Devuelve lo que la página necesita para manejarlo.
function enciende(el,def){
 const muro=el.querySelector('.muro'),mando=el.querySelector('.muro>.mando');
 const arte=el.querySelector('.muro .dibujo'),cuenta=el.querySelector('.cuenta'),mandos=[...el.querySelectorAll('.muro [data-en]')],tablillas=[...el.querySelectorAll('.muro [data-ver]')],fin=estados(def);
 let k=0,S=fin[0],marcha=null,req=0,ult=0,visible=false,estrenado=false,escrito=def.dibuja(fin[0]),leido='';
 const vivo=()=>visible&&!calma?.matches&&Boolean(def.pasos[k].vivo);
 function pinta(){
  if(arte){cose(arte,def.dibuja(S),escrito);escrito=undefined}
  if(cuenta&&def.cuenta){const c=def.cuenta(S,k),h=c?`<b>${c[0]}</b> <span>${c[1]}</span>`:'';cuenta.hidden=!c;if(h!==leido){leido=h;cuenta.innerHTML=h}}
  def.pinta?.(S,k);
 }
 function late(a){
  req=0;const dt=Math.min(60,a-(ult||a));ult=a;
  if(marcha){
   marcha.t+=dt;const u=marcha.ms<=0?1:entre(marcha.t/marcha.ms);
   S={...S,...marcha.en(u)};if(u>=1){const f=marcha.fin;marcha=null;f?.()}
  }
  if('reloj' in S&&vivo())S={...S,reloj:S.reloj+dt/1000};
  pinta();sigue();
 }
 const sigue=()=>{if(!req&&(marcha||vivo()))req=requestAnimationFrame(late);else if(!req)ult=0};
 const corre=(ms,f,fin)=>{marcha={ms:calma?.matches?0:ms,t:0,en:f,fin};sigue()};
 const enseña=()=>{const va=x=>x.split(' ').includes(String(k));for(const m of mandos)m.hidden=!va(m.dataset.en);for(const m of tablillas)m.classList.toggle('ve',va(m.dataset.ver))};
 // Lo que ocupan las perillas en el paso que más ocupa. Con eso el dibujo se encoge lo justo para que nada quede debajo.
 let medido='';
 function mide(){
  const como=muro.clientWidth+'x'+muro.clientHeight;if(!mando||como===medido||!muro.clientWidth)return;medido=como;
  const van=new Set(mandos.flatMap(m=>m.dataset.en.split(' ')));let alto=0;
  for(const j of van){for(const m of mandos)m.hidden=!m.dataset.en.split(' ').includes(j);alto=Math.max(alto,mando.offsetHeight)}
  enseña();muro.style.setProperty('--pie',`calc(${alto}px + var(--u)*22)`);
 }
 function anda(i,de){const p=def.pasos[i],a=p.a||{},claves=Object.keys(fin[i]);
  // Lo que este paso no cambia también se lleva a su lugar, por si alguien lo movió o venía de otro paso.
  corre(p.ms??900,u=>{const s=en(p,de,u),t=suave(Math.min(1,u*(p.ms??900)/600));for(const q of claves)if(!(q in a)&&q!=='reloj')s[q]=mezclar(de[q],fin[i][q],t);delete s.reloj;return s},p.luego)}
 function paso(n,golpe){
  if(n===k&&!golpe)return;
  const adelante=n===k+1;k=n;enseña();def.alPasar?.(k);
  if(golpe){marcha=null;S={...fin[k],...('reloj' in S?{reloj:S.reloj}:{})};pinta();return}
  if(adelante)anda(k,S);else pon(fin[k],520);
 }
 // Lo que mueve la persona, o un regreso: todo va directo a su lugar.
 function pon(parche,ms=160,luego){const de=S,q=Object.keys(parche).filter(x=>x!=='reloj');corre(ms,u=>Object.fromEntries(q.map(x=>[x,mezclar(de[x],parche[x],suave(u))])),luego);if(calma?.matches)late(performance.now())}
 // Pone algo de golpe y de ahí corre parejo hasta su final. Es lo que hace un botón que vuelve a jugar.
 const lleva=(ya,parche,ms)=>{S={...S,...ya};const de=S;corre(ms,u=>Object.fromEntries(Object.keys(parche).map(x=>[x,mezclar(de[x],parche[x],u)])))};
 function mira(v){
  visible=v;if(v&&!estrenado){estrenado=true;if(k===0&&def.pasos[0].a&&!calma?.matches){S={...def.inicio};anda(0,S)}}
  sigue();
 }
 const yo={el,paso,pon,lleva,mira,pinta,mide:otra=>{if(otra)medido='';mide()},repite:()=>{const i=k;S={...S,...(i?fin[i-1]:def.inicio),...('reloj' in S?{reloj:S.reloj}:{})};anda(i,S)},get S(){return S},get k(){return k}};
 enseña();def.alEncender?.(yo,el);pinta();mide();
 return yo;
}

return {calma,estados,en,enciende};
})();
const m_pagina_componentes_lector_js=(()=>{
// La lectura: enciende cada muro, le dice en qué paso va quien lee y lleva de un paso a otro.
const {enciende,calma}=m_pagina_componentes_muro_js;

const $=(q,e=document)=>e.querySelector(q),$$=(q,e=document)=>[...e.querySelectorAll(q)];
const CLAVE='juegos-abiertos:';
const guarda=(k,v)=>{try{v===null?localStorage.removeItem(CLAVE+k):localStorage.setItem(CLAVE+k,v)}catch{}};
const lee=k=>{try{return localStorage.getItem(CLAVE+k)}catch{return null}};
// En el teléfono el muro va arriba y el texto debajo.
const angosto=()=>matchMedia('(max-width:899px) and (max-aspect-ratio:1/1)').matches;

function lector(figuras){
 const escenas=[];
 for(const s of $$('[data-figura]')){
  const def=figuras[s.dataset.figura];if(!def)continue;
  let muro;try{muro=enciende(s,def)}catch(e){console.error('El muro '+s.dataset.figura+' no arrancó.',e);continue}
  escenas.push({muro,suyos:$$('.paso',s),cual:0});
 }
 const vigia=new IntersectionObserver(es=>{for(const {target,isIntersecting,intersectionRatio} of es)escenas.find(e=>(e.muro.el.querySelector('.muro')||e.muro.el)===target)?.muro.mira(isIntersecting&&intersectionRatio>.25)},{threshold:[0,.25,.3]});
 for(const {muro} of escenas)vigia.observe(muro.el.querySelector('.muro')||muro.el);

 // El paso vigente es el que está más cerca del centro de la lectura.
 // Es la mitad del hueco donde se lee: en el teléfono, lo que queda debajo del muro.
 const centro=()=>{const e=angosto()&&escenas.find(x=>x.suyos.length),y=$('.cabecera').offsetHeight+(e?$('.muro',e.muro.el).offsetHeight:0);return y+(innerHeight-y)*.48},lejos=(p,y)=>{const r=p.getBoundingClientRect();return y<r.top?r.top-y:y>r.bottom?y-r.bottom:0};
 const cerca=(v,y)=>v.reduce((m,p,i)=>{const d=lejos(p,y);return d<m[0]?[d,i]:m},[1e9,0])[1];
 const pasos=$$('.portada,.paso'),paradas=$$('.portada,.paso,.parada'),secciones=$$('.cabecera nav a').map(a=>({a,el:document.getElementById(a.hash.slice(1))})).filter(s=>s.el);
 let pedido=0,antes=null;const yo={actual:null,paradas,ve,cada:[]};
 function mira(){
  pedido=0;const y=centro();
  for(const e of escenas)if(e.suyos.length){const k=cerca(e.suyos,y);if(k!==e.cual){e.cual=k;e.muro.paso(k)}}
  const p=pasos[cerca(pasos,y)];if(p!==yo.actual){yo.actual=p;for(const f of yo.cada)f(p)}
  let aqui=null;for(const s of secciones)if(s.el.getBoundingClientRect().top<innerHeight*.5)aqui=s;
  for(const s of secciones)if(s===aqui)s.a.setAttribute('aria-current','true');else s.a.removeAttribute('aria-current');
  if(aqui&&aqui!==antes){antes=aqui;const n=aqui.a.parentElement;n.scrollTo({left:aqui.a.offsetLeft-n.offsetLeft-n.clientWidth/2+aqui.a.offsetWidth/2,behavior:'smooth'})}
 }
 const modo=()=>calma?.matches?'auto':'smooth';
 // Lleva la lectura a un paso y lo deja a la vista, sin que lo tape su muro.
 function ve(p,golpe){
  if(p.matches('.portada'))return scrollTo({top:0,behavior:modo()});
  const r=p.getBoundingClientRect(),barra=$('.cabecera').offsetHeight,techo=angosto()&&p.matches('.paso')?barra+$('.muro',p.closest('.escena')).offsetHeight:barra,hueco=innerHeight-techo;
  scrollTo({top:scrollY+r.top-techo-Math.max(0,(hueco-r.height)/2),behavior:golpe||Math.abs(r.top)>innerHeight*3?'instant':modo()});
 }
 // Un enlace a un paso, o a un enunciado, lo deja a la vista completo. El navegador lo escondería debajo de su muro.
 const destino=h=>{try{return h.length>1?document.getElementById(decodeURIComponent(h.slice(1)))?.closest('.paso'):null}catch{return null}};
 document.addEventListener('click',e=>{const a=e.target.closest?.('a[href^="#"]'),p=a&&!e.defaultPrevented&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey?destino(a.hash):null;if(p){e.preventDefault();history.pushState(null,'',a.hash);ve(p)}});
 {const p=destino(location.hash);if(p)addEventListener('load',()=>requestAnimationFrame(()=>ve(p,true)))}
 const pide=()=>{if(!pedido)pedido=requestAnimationFrame(mira)};
 addEventListener('scroll',pide,{passive:true});addEventListener('resize',()=>{for(const e of escenas)e.muro.mide();pide()});mira();
 // Las letras llegan después y cambian lo que miden las perillas.
 document.fonts?.ready.then(()=>{for(const e of escenas)e.muro.mide(true)});
 // Con las flechas ← y → se avanza de paso en paso, para dar la clase desde el pizarrón.
 addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||!['ArrowRight','ArrowLeft'].includes(e.key)||e.defaultPrevented||/INPUT|SELECT|TEXTAREA/.test(document.activeElement?.tagName))return;
  const i=cerca(paradas,centro())+(e.key==='ArrowRight'?1:-1);if(paradas[i]){e.preventDefault();ve(paradas[i])}
 });
 yo.escenas=Object.fromEntries(escenas.map(e=>[e.muro.el.dataset.figura,e.muro]));
 return yo;
}

return {guarda,lee,angosto,lector};
})();
const m_pagina_componentes_voz_js=(()=>{
// La voz. Cuenta la página y pasa sola de un paso al siguiente. Si alguien se adelanta o regresa mientras suena, lo sigue.
// Cada grabación está en voz/<figura>-<paso>.mp3 y su texto, en el atributo data-voz de pagina.html.
const {SITIO}=m_curso_componentes_dibujo_js;

function voz(lector){
 const boton=document.querySelector('.oir');if(!boton||typeof Audio!=='function')return;
 const pasos=[],clave=new Map();
 for(const s of document.querySelectorAll('[data-figura]'))(s.matches('.portada')?[s]:[...s.querySelectorAll('.paso')]).forEach((p,i)=>{pasos.push(p);clave.set(p,s.dataset.figura+'-'+i)});
 const a=new Audio(),letrero=boton.querySelector('span');a.preload='auto';let suena=false,cual=null,reloj=0;
 const pinta=()=>{boton.setAttribute('aria-pressed',String(suena));boton.setAttribute('aria-label',suena?'Pausar la voz':'Escuchar la explicación');letrero.textContent=suena?'Pausar':'Escuchar'};
 const calla=()=>{suena=false;clearTimeout(reloj);a.pause();pinta()};
 const di=p=>{clearTimeout(reloj);cual=p;a.src=SITIO.raiz+'voz/'+clave.get(p)+'.mp3';a.play().catch(e=>{if(e.name!=='AbortError')calla()})};
 // Donde hay algo que mover se espera un poco más antes de seguir.
 a.addEventListener('ended',()=>{clearTimeout(reloj);if(!suena)return;const s=pasos[pasos.indexOf(cual)+1];if(!s)return calla();reloj=setTimeout(()=>{lector.ve(s);di(s)},'juega' in cual.dataset?6000:900)});
 a.addEventListener('error',()=>{if(suena&&a.src)calla()});
 lector.cada.push(p=>{if(!suena||p===cual)return;clearTimeout(reloj);reloj=setTimeout(()=>{if(suena&&lector.actual!==cual)di(lector.actual)},500)});
 boton.addEventListener('click',()=>{
  if(suena)return calla();
  suena=true;pinta();const p=clave.has(lector.actual)?lector.actual:pasos[0];
  if(p===cual&&a.currentTime&&!a.ended)a.play();else{lector.ve(p);di(p)}
 });
 boton.hidden=false;pinta();
}

return {voz};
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
const m_pagina_componentes_pagina_js=(()=>{
// La página principal.
const {figuras}=m_pagina_componentes_figuras_js;
const {lector,guarda,lee}=m_pagina_componentes_lector_js;
const {voz}=m_pagina_componentes_voz_js;
const {talleres}=m_curso_componentes_haskell_js;

const raiz=document.documentElement,boton=document.querySelector('.tema');
const luz=()=>{const n=raiz.dataset.tema==='noche';boton.setAttribute('aria-pressed',String(n));boton.title=n?'Modo claro':'Modo noche'};
boton.addEventListener('click',()=>{const n=raiz.dataset.tema!=='noche';if(n)raiz.dataset.tema='noche';else delete raiz.dataset.tema;guarda('tema',n?'noche':'claro');luz()});luz();
voz(lector(figuras));

// Los programas guardan lo que se escribe en ellos en el mismo lugar que el curso.
const datos=q=>JSON.parse(document.getElementById(q).textContent),hechos=new Set((()=>{try{return JSON.parse(lee('talleres'))||[]}catch{return []}})());
const programas=talleres(datos('datos-talleres'),datos('datos-motor'),{talleres:hechos,taller(n){hechos.add(n);guarda('talleres',JSON.stringify([...hechos]))},codigo:n=>lee('codigo:'+n),guarda:(n,v)=>guarda('codigo:'+n,v)});
// Donde hay varios programas o demostraciones, una losa trae cada uno. Un editor escondido no sabe cuánto mide, así que se vuelve a pintar.
for(const g of document.querySelectorAll('.programas,.rigor')){
 const losas=[...g.querySelectorAll('[role=tab]')];
 const elige=(l,foco)=>{for(const x of losas){const si=x===l,panel=document.getElementById(x.getAttribute('aria-controls'));x.setAttribute('aria-selected',String(si));x.tabIndex=si?0:-1;panel.hidden=!si;if(si)programas.find(p=>p.t===panel)?.ed.pinta()}if(foco)l.focus()};
 losas.forEach((l,i)=>{l.addEventListener('click',()=>elige(l));l.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){e.preventDefault();elige(losas[(i+d+losas.length)%losas.length],true)}})});
}

return {};
})();
})();
