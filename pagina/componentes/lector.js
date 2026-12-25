// La lectura: enciende cada muro, le dice en qué paso va quien lee y lleva de un paso a otro.
import {enciende,calma} from './muro.js';

const $=(q,e=document)=>e.querySelector(q),$$=(q,e=document)=>[...e.querySelectorAll(q)];
const CLAVE='juegos-abiertos:';
export const guarda=(k,v)=>{try{v===null?localStorage.removeItem(CLAVE+k):localStorage.setItem(CLAVE+k,v)}catch{}};
export const lee=k=>{try{return localStorage.getItem(CLAVE+k)}catch{return null}};
// En el teléfono el muro va arriba y el texto debajo.
export const angosto=()=>matchMedia('(max-width:899px) and (max-aspect-ratio:1/1)').matches;

export function lector(figuras){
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
