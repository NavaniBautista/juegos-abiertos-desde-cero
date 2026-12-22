// Juega primero: el dilema del prisionero contra alguien que decide al azar.
// Después de cada ronda se compara con lo que habría pasado al elegir lo otro. Esa diferencia siempre es un año.
import {C,texto,fuerte,rect,punto,trazo,op,linea,fase,suave} from './dibujo.js';
const PAGO=[[-1,-3],[0,-2]];           // PAGO[mía][suya], en años negativos
const DICE=['callar','confesar'];
const anos=n=>n===1?'1 año':n===0?'libre':n+' años';
const persona=(x,y,o=1)=>op(o,punto(x,y-34,15,C.tinta)+trazo(`M${x-27} ${y+22}v-8a20 20 0 0 1 20-20h14a20 20 0 0 1 20 20v8z`,C.tinta,1,C.tinta));
function globo(x,y,j,u){
 if(j<0||u<=0)return '';
 const w=112,e=suave(u);
 return `<g transform="translate(${x} ${y}) scale(${e.toFixed(3)})">${rect(-w/2,-34,w,34,C.Y,'none',0,9)}${trazo('M-7 0l7 9 7-9z',C.Y,1,C.Y)}${fuerte(0,-11,j===0?'Calla':'Confiesa',C.sobre==='#ffffff'?'#fff':C.sobre,17)}</g>`;
}
const barras=(x,n,ancla)=>{let s='';for(let i=0;i<Math.min(n,18);i++)s+=rect(ancla==='i'?x+i*9:x-6-i*9,214,6,16,C.R,'none',0,2);return s};
export function sala({mia=-1,suya=-1,u=0,tot=[0,0],w=0}={}){
 return `<svg viewBox="0 0 460 246" role="img" aria-label="Dos prisioneros en cuartos separados">${rect(6,26,218,166,C.niebla,C.linea,1.5,10)}${rect(236,26,218,166,C.niebla,C.linea,1.5,10)}${texto(115,17,'Tú',C.grafito,15)}${texto(345,17,'La otra persona',C.grafito,15)}${persona(115,168)}${persona(345,168)}${globo(115,102,mia,u)}${suya>=0&&u<1?texto(345,96,'…',C.suave,30):''}${globo(345,102,suya,w)}${barras(8,tot[0],'i')}${barras(452,tot[1],'d')}${texto(8,244,anos(tot[0])==='libre'?'0 años':anos(tot[0]),C.Rt,14,'start')}${texto(452,244,anos(tot[1])==='libre'?'0 años':anos(tot[1]),C.Rt,14,'end')}</svg>`;
}
export const marcoJuego=i=>`<div class="juego" id="juego"><div class="sala">${sala()}</div><div><h3>Te interrogan. ¿Qué haces?</h3><div class="dicho" role="status"><p>A cada quien le hacen la misma oferta, en cuartos separados. Si los dos callan, un año de cárcel para cada uno. Si solo uno confiesa, sale libre y el otro pasa tres años adentro. Si los dos confiesan, dos años cada uno.</p></div><div class="jugadas"><button type="button" class="boton" data-j="0">Callar</button><button type="button" class="boton" data-j="1">Confesar</button><button type="button" class="linea-boton" data-otra hidden>${i.otra}Desde cero</button></div></div></div>`;
export function jugar(){
 const el=document.getElementById('juego');if(!el)return {repinta(){}};
 const sala_=el.querySelector('.sala'),dicho=el.querySelector('.dicho'),otra=el.querySelector('[data-otra]'),bs=[...el.querySelectorAll('[data-j]')];
 let E={tot:[0,0]},n=0,contra=[0,0],req=0;
 const pinta=()=>{sala_.innerHTML=sala(E)};
 const quieto=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 function ronda(m){
  const s=Math.random()<.5?0:1,mio=-PAGO[m][s],suyo=-PAGO[s][m],antes=E.tot,si=-PAGO[1-m][s];
  n++;contra[0]+=mio;contra[1]+=-PAGO[1][s];
  cancelAnimationFrame(req);bs.forEach(b=>b.disabled=true);
  const t0=performance.now();
  const fin=()=>{
   E={mia:m,suya:s,u:1,w:1,tot:[antes[0]+mio,antes[1]+suyo]};pinta();bs.forEach(b=>b.disabled=false);otra.hidden=false;
   const cuanto=mio===0?'Sales libre':`Te tocan ${anos(mio)}`,dif=mio-si;
   dicho.innerHTML=`<p>${s?'La otra persona confesó':'La otra persona calló'}. ${cuanto}. Con la otra opción te habría ido <strong>un año ${dif>0?'mejor':'peor'}</strong>.</p>`+(n>=3?`<p>Llevas ${n} rondas y ${E.tot[0]===1?'1 año':E.tot[0]+' años'}. ${contra[0]===contra[1]?'Confesar siempre fue lo que más te convenía contra lo que hizo la otra persona.':`Confesando siempre llevarías ${contra[1]===1?'1':contra[1]}.`} Aun así, si las dos personas razonan igual, terminan con dos años cada una en vez de uno.</p>`:'');
  };
  if(quieto){fin();return}
  (function late(a){const t=(a-t0)/1000;E={mia:m,suya:s,u:fase(t,0,.35),w:fase(t,.75,1.1),tot:antes};pinta();if(t<1.25)req=requestAnimationFrame(late);else fin()})(t0);
 }
 bs.forEach(b=>b.addEventListener('click',()=>ronda(Number(b.dataset.j))));
 otra.addEventListener('click',()=>{E={tot:[0,0]};n=0;contra=[0,0];otra.hidden=true;dicho.innerHTML='<p>Empieza de nuevo. Prueba una regla fija y fíjate en qué pasa contra cada respuesta.</p>';pinta()});
 return {repinta:pinta};
}
