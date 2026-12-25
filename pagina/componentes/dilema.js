// El dilema del prisionero: los dos cuartos, la tabla de cuatro desenlaces, la tabla que se duplica y las tres cajas.
import {K,n2,entre,mezcla,suave,fase,op,mover,dice,numero,signo,rect,forma,sombra,banda,cuadro,cifra,largo} from './trazos.js';
import {SITIO} from '../../curso/componentes/dibujo.js';
import {GENTE,HABLA,reja,condena,jugar} from '../../curso/componentes/juega.js';

export const NOMBRES=['calla','confiesa'];
// La tabla: cuatro tarjetas de lado C separadas por un pasillo. M: a qué escala van los cuartos dentro de una tarjeta.
const X0=170,Y0=198,C=336,PASO=C+72,ORILLA=13,M=(C-2*ORILLA)/448;
const TX=176,TY=190,LADO=652;                                  // la tabla de n jugadores
const CUARTO=[6,236],TECHO=26,ALTO=194,ANCHO=218;               // los dos cuartos del juego, en su dibujo de 460 por 268
export const cuartosDefs=CUARTO.map((x,i)=>`<clipPath id="cuarto-muro-${i}"><rect x="${x}" y="${TECHO}" width="${ANCHO}" height="${ALTO}" rx="8"/></clipPath>`).join('');
// Un cuarto con su persona, tantas barras como años y la puerta abierta de quien sale libre. u: qué tanto llegó la sentencia.
export function cuarto(i,anos,u=1){
 const {dibujo,x,y,k,mide:[w,h]}=GENTE[i],a=CUARTO[i];
 return `<g clip-path="url(#cuarto-muro-${i})">${rect(a,TECHO,ANCHO,ALTO,K.niebla)}${anos===0?op(u,forma([[a,TECHO],[a+54,TECHO],[a+118,TECHO+ALTO],[a,TECHO+ALTO]],K.Ss)+rect(a,TECHO,8,ALTO,K.S)):''}<image href="${SITIO.raiz+dibujo}" x="${x}" y="${y}" width="${n2(w*k)}" height="${n2(h*k)}"/>${anos>0?reja(a,anos,u):''}</g>`;
}
// El retrato de una persona, de ancho w, con su nombre en una placa.
export function retrato(cx,y,w,i,nombre=''){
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
export const MAXIMO=10;
export const anosDe=(quienes,i)=>1-quienes[i]+2*quienes.reduce((s,c,j)=>s+(j===i?0:c),0);
const TONOS=[[0,[245,240,255]],[.34,[186,158,248]],[.66,[124,58,237]],[1,[38,12,92]]];
export function tono(v){const u=entre(v),i=Math.max(0,TONOS.findIndex(([a])=>u<=a)-1),[a,p]=TONOS[i],[b,q]=TONOS[i+1]||TONOS[i],t=b>a?(u-a)/(b-a):0;return `rgb(${p.map((x,j)=>Math.round(mezcla(x,q[j],t))).join(' ')})`}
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
export const camara={x:20,y:230,ancho:960,ultima:[1,1]};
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

export const dilema={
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
