// Un muro es un dibujo que depende de un estado. Cada paso de la lectura dice a qué estado se llega y en cuánto tiempo.
// Reglas del movimiento: al avanzar un paso se ve completo; al regresar o al brincar varios, el dibujo pasa directo a
// donde debe estar. Nada se rebobina.
import {entre,mezcla,suave} from './trazos.js';
import {cose} from '../../curso/componentes/cose.js';

export const calma=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
const mezclar=(a,b,t)=>Array.isArray(a)?a.map((x,i)=>mezcla(x,b[i],t)):mezcla(a,b,t);
const llega=v=>typeof v==='function'?v(1):v;

// El estado al terminar cada paso. inicio es el de antes del primero.
export function estados({inicio,pasos}){
 const r=[];let s=inicio;
 for(const [i,{a={}}] of pasos.entries()){
  s={...s};for(const [q,v] of Object.entries(a)){if(!(q in inicio))throw Error(`El paso ${i+1} cambia «${q}», que no está en el estado inicial`);s[q]=llega(v)}
  r.push(s);
 }
 return r;
}
// El estado a la fracción u de un paso que empezó en «de». Cada cosa puede ocupar solo una ventana del paso.
export function en({a={},ventana={}},de,u){
 const s={...de};
 for(const [q,v] of Object.entries(a)){const [i,j]=ventana[q]||[0,1],t=entre((u-i)/(j-i));s[q]=typeof v==='function'?v(t):mezclar(de[q],v,suave(t))}
 return s;
}

// Enciende el muro de una sección. Devuelve lo que la página necesita para manejarlo.
export function enciende(el,def){
 const muro=el.querySelector('.muro'),mando=el.querySelector('.muro>.mando');
 const arte=el.querySelector('.muro .dibujo'),cuenta=el.querySelector('.cuenta'),mandos=[...el.querySelectorAll('.muro [data-en]')],tablillas=[...el.querySelectorAll('.muro [data-ver]')],fin=estados(def);
 let k=0,S=fin[0],marcha=null,req=0,ult=0,visible=false,estrenado=false,escrito=def.dibuja(fin[0]),leido='';
 const vivo=()=>visible&&!calma?.matches&&Boolean(def.pasos[k].vivo);
 function pinta(){
  if(arte){cose(arte,def.dibuja(S),escrito);escrito=undefined}
  if(cuenta&&def.cuenta){const c=def.cuenta(S,k),h=c?`<b>${c[0]}</b> <span>${c[1]}</span>`:'';cuenta.hidden=!c;if(h!==leido){leido=h;cuenta.innerHTML=h}}
  def.pinta?.(S,k);
 }
 function late(a){
  req=0;const dt=Math.min(60,a-(ult||a));ult=a;
  if(marcha){
   marcha.t+=dt;const u=marcha.ms<=0?1:entre(marcha.t/marcha.ms);
   S={...S,...marcha.en(u)};if(u>=1){const f=marcha.fin;marcha=null;f?.()}
  }
  if('reloj' in S&&vivo())S={...S,reloj:S.reloj+dt/1000};
  pinta();sigue();
 }
 const sigue=()=>{if(!req&&(marcha||vivo()))req=requestAnimationFrame(late);else if(!req)ult=0};
 const corre=(ms,f,fin)=>{marcha={ms:calma?.matches?0:ms,t:0,en:f,fin};sigue()};
 const enseña=()=>{const va=x=>x.split(' ').includes(String(k));for(const m of mandos)m.hidden=!va(m.dataset.en);for(const m of tablillas)m.classList.toggle('ve',va(m.dataset.ver))};
 // Lo que ocupan las perillas en el paso que más ocupa. Con eso el dibujo se encoge lo justo para que nada quede debajo.
 let medido='';
 function mide(){
  const como=muro.clientWidth+'x'+muro.clientHeight;if(!mando||como===medido||!muro.clientWidth)return;medido=como;
  const van=new Set(mandos.flatMap(m=>m.dataset.en.split(' ')));let alto=0;
  for(const j of van){for(const m of mandos)m.hidden=!m.dataset.en.split(' ').includes(j);alto=Math.max(alto,mando.offsetHeight)}
  enseña();muro.style.setProperty('--pie',`calc(${alto}px + var(--u)*22)`);
 }
 function anda(i,de){const p=def.pasos[i],a=p.a||{},claves=Object.keys(fin[i]);
  // Lo que este paso no cambia también se lleva a su lugar, por si alguien lo movió o venía de otro paso.
  corre(p.ms??900,u=>{const s=en(p,de,u),t=suave(Math.min(1,u*(p.ms??900)/600));for(const q of claves)if(!(q in a)&&q!=='reloj')s[q]=mezclar(de[q],fin[i][q],t);delete s.reloj;return s},p.luego)}
 function paso(n,golpe){
  if(n===k&&!golpe)return;
  const adelante=n===k+1;k=n;enseña();def.alPasar?.(k);
  if(golpe){marcha=null;S={...fin[k],...('reloj' in S?{reloj:S.reloj}:{})};pinta();return}
  if(adelante)anda(k,S);else pon(fin[k],520);
 }
 // Lo que mueve la persona, o un regreso: todo va directo a su lugar.
 function pon(parche,ms=160,luego){const de=S,q=Object.keys(parche).filter(x=>x!=='reloj');corre(ms,u=>Object.fromEntries(q.map(x=>[x,mezclar(de[x],parche[x],suave(u))])),luego);if(calma?.matches)late(performance.now())}
 // Pone algo de golpe y de ahí corre parejo hasta su final. Es lo que hace un botón que vuelve a jugar.
 const lleva=(ya,parche,ms)=>{S={...S,...ya};const de=S;corre(ms,u=>Object.fromEntries(Object.keys(parche).map(x=>[x,mezclar(de[x],parche[x],u)])))};
 function mira(v){
  visible=v;if(v&&!estrenado){estrenado=true;if(k===0&&def.pasos[0].a&&!calma?.matches){S={...def.inicio};anda(0,S)}}
  sigue();
 }
 const yo={el,paso,pon,lleva,mira,pinta,mide:otra=>{if(otra)medido='';mide()},repite:()=>{const i=k;S={...S,...(i?fin[i-1]:def.inicio),...('reloj' in S?{reloj:S.reloj}:{})};anda(i,S)},get S(){return S},get k(){return k}};
 enseña();def.alEncender?.(yo,el);pinta();mide();
 return yo;
}
