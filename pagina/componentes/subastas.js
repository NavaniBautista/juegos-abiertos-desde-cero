// Las subastas: cuánto conviene ofrecer, el precio de salida y un lugar que se sortea.
import {K,n2,fase,suave,mezcla,entre,op,mover,dice,numero,rect,hoja,cuadro,linea,pesos} from './trazos.js';
import {dinero} from './elegir.js';

// ---------- Las cuentas ----------
const SEIS=[0,20,40,60,80,100],ONCE=Array.from({length:11},(_,i)=>i*10),SIETE=ONCE.slice(0,7),VALE=60;
// Lo que Ana gana en promedio si el objeto vale v para ella y ofrece b. Con la segunda postura Beto ofrece lo que vale para él;
// con la primera, la mitad. Los empates se deciden con un volado.
export const ganaAna=(primera,v,b)=>SEIS.reduce((s,w)=>{const o=primera?w/2:w,pago=primera?b:o;return s+(b>o?v-pago:b===o?(v-b)/2:0)},0)/6;
export const paga=(r,a,b)=>Math.max(a,b)<r?0:Math.max(Math.min(a,b),r);
export const ingreso=r=>SEIS.reduce((s,a)=>s+SEIS.reduce((t,b)=>t+paga(r,a,b),0),0)/36;
// Dos lugares y tres personas: uno se subasta y el otro se sortea por $1 entre quienes perdieron. Las otras dos dicen la verdad.
const TRES=[20,30,60];
export const precio=(corregido,s)=>corregido?(s+1)/2:s;
export const ganaSorteo=(corregido,v,b)=>{let t=0;for(const x of TRES)for(const y of TRES){const m=Math.max(b,x,y),n=[b,x,y].filter(z=>z===m).length,g=b===m?1/n:0,seg=[b,x,y].sort((p,q)=>q-p)[1];t+=g*(v-precio(corregido,seg))+(1-g)*(v-1)/2}return t/9};
export const cimas=v=>{const m=Math.max(...v);return v.map(x=>m-x<1e-9)};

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

export const subastas={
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
