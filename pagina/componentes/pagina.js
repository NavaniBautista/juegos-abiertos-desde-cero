// La página principal.
import {figuras} from './figuras.js';
import {lector,guarda,lee} from './lector.js';
import {voz} from './voz.js';
import {talleres} from '../../curso/componentes/haskell.js';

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
