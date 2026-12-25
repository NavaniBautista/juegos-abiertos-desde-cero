// La página principal.
import {figuras} from './figuras.js';
import {lector,guarda,lee} from './lector.js';

const raiz=document.documentElement,boton=document.querySelector('.tema');
const luz=()=>{const n=raiz.dataset.tema==='noche';boton.setAttribute('aria-pressed',String(n));boton.title=n?'Modo claro':'Modo noche'};
boton.addEventListener('click',()=>{const n=raiz.dataset.tema!=='noche';if(n)raiz.dataset.tema='noche';else delete raiz.dataset.tema;guarda('tema',n?'noche':'claro');luz()});luz();
lector(figuras);
