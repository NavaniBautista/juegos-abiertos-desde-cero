// La página principal.
import {figuras} from './figuras.js';
import {lector,guarda,lee} from './lector.js';
import {talleres} from '../../curso/componentes/haskell.js';

const raiz=document.documentElement,boton=document.querySelector('.tema');
const luz=()=>{const n=raiz.dataset.tema==='noche';boton.setAttribute('aria-pressed',String(n));boton.title=n?'Modo claro':'Modo noche'};
boton.addEventListener('click',()=>{const n=raiz.dataset.tema!=='noche';if(n)raiz.dataset.tema='noche';else delete raiz.dataset.tema;guarda('tema',n?'noche':'claro');luz()});luz();
lector(figuras);

// Los programas guardan lo que se escribe en ellos en el mismo lugar que el curso.
const datos=q=>JSON.parse(document.getElementById(q).textContent),hechos=new Set((()=>{try{return JSON.parse(lee('talleres'))||[]}catch{return []}})());
talleres(datos('datos-talleres'),datos('datos-motor'),{talleres:hechos,taller(n){hechos.add(n);guarda('talleres',JSON.stringify([...hechos]))},codigo:n=>lee('codigo:'+n),guarda:(n,v)=>guarda('codigo:'+n,v)});
