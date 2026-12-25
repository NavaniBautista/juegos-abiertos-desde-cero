// La voz. Cuenta la página y pasa sola de un paso al siguiente. Si alguien se adelanta o regresa mientras suena, lo sigue.
// Cada grabación está en voz/<figura>-<paso>.mp3 y su texto, en el atributo data-voz de pagina.html.
import {SITIO} from '../../curso/componentes/dibujo.js';

export function voz(lector){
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
