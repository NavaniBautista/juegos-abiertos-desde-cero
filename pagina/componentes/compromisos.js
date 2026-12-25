// Los compromisos: una promesa que se cumple sola, lo que se puede cobrar por ella y cuánto vale ir primero.
import {K,n2,fase,suave,mezcla,entre,op,mover,dice,numero,rect,forma,hoja,sombra,linea,punto} from './trazos.js';
import {casilla} from './elegir.js';
import {retrato} from './dilema.js';

// ---------- La promesa ----------
// Tres situaciones: sin promesa, con una promesa que se cumple sola y con una que Ana puede romper.
export const PAGOS=[[[2,2],[0,3]],[[3,0],[1,1]]];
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
export const conCuota=c=>c<=1?[2+c,2-c]:[1,1];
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
export const RECIBE=[[sale(100,50),sale(150,40)],[sale(140,50),sale(100,40)]],VENTAJA=RECIBE[0][0]-RECIBE[1][0];
// Lo que le queda a Ana si las tarifas son a y b. Pasa primero quien paga más, y un empate se decide con un volado.
export const netoFila=(a,b)=>a>b?RECIBE[0][0]-a:a<b?RECIBE[1][0]:(RECIBE[0][0]-a+RECIBE[1][0])/2;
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

export const compromisos={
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
