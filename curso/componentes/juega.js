// Juega primero: el dilema del prisionero contra alguien que decide al azar.
// Después de cada ronda se compara con lo que habría pasado al elegir lo otro. Esa diferencia siempre es un año.
import {C,texto,fuerte,rect,punto,trazo,op,fase,suave,mezcla,veces,n2} from './dibujo.js';
import {cose} from './figuras.js';
const PAGO=[[-1,-3],[0,-2]];           // PAGO[mía][suya], en años negativos
const anos=n=>n===1?'1 año':n===0?'libre':n+' años',suma=n=>n===1?'1 año':n+' años';
// Los dos cuartos van de TECHO a PISO. Abajo quedan las barras y la cuenta de los años.
const TECHO=26,PISO=220,VOZ=180;
// Quién está en cada cuarto. El cuarto recorta lo que no cabe del dibujo, y boca dice bajo qué x sale el globo.
const GENTE=[
 {cuarto:6,boca:115,dibujo:'./assets/tu.webp',x:-20,y:30,w:270.3,h:224.4},
 {cuarto:236,boca:386,dibujo:'./assets/otra-persona.webp',x:221,y:31.6,w:246.5,h:206.8}];
const cuarto=({cuarto:x})=>rect(x,TECHO,218,PISO-TECHO,C.niebla,C.linea,1.5,10);
const persona=({cuarto:x,dibujo,...d},i)=>`<clipPath id="cuarto-${i}">${rect(x+.75,TECHO+.75,216.5,PISO-TECHO-1.5,'#000','none',0,9.25)}</clipPath><image href="${dibujo}" x="${d.x}" y="${d.y}" width="${d.w}" height="${d.h}" clip-path="url(#cuarto-${i})"/>`;
// Los globos salen a la altura del pecho, con la punta hacia la boca, para no tapar la cara.
const ANCHO=104,nube=(w,borde,relleno)=>trazo(`M${n2(9-w/2)} 0H-7l7-9 7 9H${n2(w/2-9)}a9 9 0 0 1 9 9v14a9 9 0 0 1-9 9H${n2(9-w/2)}a9 9 0 0 1-9-9V9a9 9 0 0 1 9-9z`,borde,2.5,relleno);
const dice=j=>fuerte(0,22,j===0?'Calla':'Confiesa',C.sobre==='#ffffff'?'#fff':C.sobre,17);
const crece=u=>u>=1?1:suave(u)*(1+.14*Math.sin(Math.PI*u));   // se pasa apenas de su tamaño antes de asentarse
const globo=(x,y,j,u)=>j<0||u<=0?'':`<g transform="translate(${x} ${y}) scale(${crece(u).toFixed(3)})">${nube(ANCHO,C.lamina,C.Y)}${dice(j)}</g>`;
// La otra persona lo piensa: tres puntos que suben y bajan. Al contestar, ese mismo globo se ensancha, toma color y habla.
function contesta(x,y,j,u,piensa,t){
 if(piensa<=0||u>=1)return globo(x,y,j,u);
 const w=mezcla(66,ANCHO,crece(u)),puntos=veces(3,i=>punto(i*15-15,18.5-5*Math.max(0,Math.sin(t*9-i*.9)),4,C.suave)).join('');
 return op(piensa,`<g transform="translate(${x} ${y})">${nube(w,C.linea,C.caja)}${op(u*2.5,nube(w,C.lamina,C.Y))}${op(1-u*3,puntos)}${op(u*2-.8,dice(j))}</g>`);
}
// Una barra por año. Las de esta ronda crecen una tras otra.
const barras=(x,n,antes,g,ancla)=>veces(Math.min(n,18),i=>{const d=.4/Math.max(1,Math.min(n,18)-antes-1),h=16*(i<antes?1:fase(g,(i-antes)*d,(i-antes)*d+.6));return rect(ancla==='i'?x+i*9:x-6-i*9,PISO+27-h,6,h,C.R,'none',0,2)}).join('');
// mia y suya: las respuestas de esta ronda, y cuánto se ve de cada globo. viejo: lo que se dijo en la anterior.
// tot: los años que llevan; antes: los que llevaban; g: cuánto han crecido las barras nuevas.
export function sala({mia=-1,suya=-1,u=0,w=0,viejo=[-1,-1],v=0,piensa=0,t=0,tot=[0,0],antes=tot,g=1}={}){
 const cuenta=(x,i,ancla)=>tot[i]===antes[i]||g>=1?texto(x,PISO+41,suma(tot[i]),C.Rt,14,ancla):op(1-g*3,texto(x,PISO+41,suma(antes[i]),C.Rt,14,ancla))+op(g*3-1,texto(x,PISO+41,suma(tot[i]),C.Rt,14,ancla));
 const [tu,otra]=GENTE;
 return `<svg viewBox="0 0 460 264" role="img" aria-label="Dos cuartos separados. En el tuyo hay una chica de coletas turquesa. En el de la otra persona, un hombre de lentes redondos que fuma.">${GENTE.map(cuarto).join('')}${texto(115,17,'Tú',C.grafito,15)}${texto(345,17,'La otra persona',C.grafito,15)}${GENTE.map(persona).join('')}${op(v,globo(tu.boca,VOZ,viejo[0],1)+globo(otra.boca,VOZ,viejo[1],1))}${globo(tu.boca,VOZ,mia,u)}${contesta(otra.boca,VOZ,suya,w,piensa,t)}${barras(8,tot[0],antes[0],g,'i')}${barras(452,tot[1],antes[1],g,'d')}${cuenta(8,0,'start')}${cuenta(452,1,'end')}</svg>`;
}
export const marcoJuego=i=>`<div class="juego" id="juego"><div class="sala">${sala()}</div><div><h3>Te interrogan. ¿Qué haces?</h3><div class="dicho" role="status"><p>A cada quien le hacen la misma oferta, en cuartos separados. Si los dos callan, un año de cárcel para cada uno. Si solo uno confiesa, sale libre y el otro pasa tres años adentro. Si los dos confiesan, dos años cada uno.</p></div><div class="jugadas"><button type="button" class="boton" data-j="0">Callar</button><button type="button" class="boton" data-j="1">Confesar</button><button type="button" class="linea-boton" data-otra hidden>${i.otra}Desde cero</button></div></div></div>`;
export function jugar(){
 const el=document.getElementById('juego');if(!el)return {repinta(){}};
 const sala_=el.querySelector('.sala'),dicho=el.querySelector('.dicho'),otra=el.querySelector('[data-otra]'),bs=[...el.querySelectorAll('[data-j]')];
 let E={tot:[0,0]},n=0,contra=[0,0],req=0;
 // Solo se cambia lo que se mueve. Así los dos dibujos se quedan puestos y no parpadean.
 const molde=document.createElement('template'),pinta=()=>{molde.innerHTML=sala(E);cose(sala_.firstElementChild,molde.content.firstElementChild)};
 const calma=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
 // Lo que se lee cambia con un fundido corto. El hueco del texto no se encoge, para que los botones no se muevan.
 const di=h=>{dicho.style.minHeight=dicho.offsetHeight+'px';dicho.innerHTML=h;if(!calma?.matches)dicho.animate?.([{opacity:0},{opacity:1}],260)};
 addEventListener('resize',()=>{dicho.style.minHeight=''});
 function ronda(m){
  const s=Math.random()<.5?0:1,mio=-PAGO[m][s],suyo=-PAGO[s][m],si=-PAGO[1-m][s],previo=E,tot=[E.tot[0]+mio,E.tot[1]+suyo];
  n++;contra[0]+=mio;contra[1]+=-PAGO[1][s];
  cancelAnimationFrame(req);const foco=document.activeElement;bs.forEach(b=>b.disabled=true);
  const cuenta=()=>{
   bs.forEach(b=>b.disabled=false);otra.hidden=false;if(bs.includes(foco)&&!bs.includes(document.activeElement)&&document.activeElement!==otra)foco.focus({preventScroll:true});
   const cuanto=mio===0?'Sales libre':`Te tocan ${anos(mio)}`,dif=mio-si;
   di(`<p>${s?'La otra persona confesó':'La otra persona calló'}. ${cuanto}. Con la otra opción te habría ido <strong>un año ${dif>0?'mejor':'peor'}</strong>.</p>`+(n>=3?`<p>Llevas ${n} rondas y ${suma(tot[0])}. ${contra[0]===contra[1]?'Confesar siempre fue lo que más te convenía contra lo que hizo la otra persona.':`Confesando siempre llevarías ${contra[1]===1?'1':contra[1]}.`} Aun así, si las dos personas razonan igual, terminan con dos años cada una en vez de uno.</p>`:''));
  };
  if(calma?.matches){E={mia:m,suya:s,u:1,w:1,tot};pinta();cuenta();return}
  // Se van los globos de antes, respondes, la otra persona lo piensa y contesta, y se suman los años.
  let ult=0,t=0,dijo=false;const viejo=[previo.mia??-1,previo.suya??-1],g0=previo.g??1;
  (function late(a){
   t+=Math.min(60,a-(ult||a))/1000;ult=a;
   const llega=t>=1.4,g=fase(t,1.4,2.1);
   E={mia:m,suya:s,u:fase(t,.12,.46),w:Math.min(1,Math.max(0,(t-1.05)/.35)),viejo,v:1-fase(t,0,.18),piensa:fase(t,.3,.46),t,...(llega?{tot,antes:previo.tot,g}:{tot:previo.tot,antes:previo.antes??previo.tot,g:mezcla(g0,1,fase(t,0,.2))})};
   pinta();
   if(llega&&!dijo){dijo=true;cuenta()}
   if(g<1)req=requestAnimationFrame(late);else E={mia:m,suya:s,u:1,w:1,tot};
  })(performance.now());
 }
 bs.forEach(b=>b.addEventListener('click',()=>ronda(Number(b.dataset.j))));
 otra.addEventListener('click',()=>{
  cancelAnimationFrame(req);const {mia=-1,suya=-1,tot}=E;n=0;contra=[0,0];otra.hidden=true;bs[0].focus({preventScroll:true});
  di('<p>Empieza de nuevo. Prueba una regla fija y fíjate en qué pasa contra cada respuesta.</p>');
  if(calma?.matches){E={tot:[0,0]};pinta();return}
  let ult=0,t=0;
  (function late(a){t+=Math.min(60,a-(ult||a))/1000;ult=a;const u=fase(t,0,.4);E=u<1?{viejo:[mia,suya],v:1-u,tot,antes:[0,0],g:1-u}:{tot:[0,0]};pinta();if(u<1)req=requestAnimationFrame(late)})(performance.now());
 });
 return {repinta:pinta};
}
