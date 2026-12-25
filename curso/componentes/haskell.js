// Laboratorio de Haskell: editor con colores, compilador real en el navegador y retos que se comprueban solos.
import {SITIO} from './dibujo.js';
import {colorear} from './colores.js';
import {expande} from './lenguaje.js';

const $=(q,e=document)=>e.querySelector(q);
const limpia=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const normal=s=>s.replace(/[ \t]+$/gm,'').replace(/\n+$/,'').trim();

// ---------- El compilador ----------
const LIMITE=12000;
let modulo=null,espera=null,fuente=null;
const local=globalThis.location?.protocol==='file:';
const base=globalThis.document?new URL(SITIO.raiz+'haskell/',document.baseURI).href:'';
function carga(){
 return modulo??=(async()=>{
  if(local){
   // Sin servidor los navegadores no dejan leer archivos vecinos. Esta copia viaja como texto.
   await new Promise((bien,mal)=>{const s=document.createElement('script');s.src=base+'mhs-local.js';s.onload=bien;s.onerror=()=>mal(Error('Falta haskell/mhs-local.js'));document.head.append(s)});
   const {js,wasm}=globalThis.MHS_LOCAL,crudo=atob(wasm),bytes=new Uint8Array(crudo.length);
   for(let i=0;i<crudo.length;i++)bytes[i]=crudo.charCodeAt(i);
   fuente=js;
   return WebAssembly.compile(bytes);
  }
  const r=await fetch(base+'mhs.wasm');
  if(!r.ok)throw Error('No se pudo descargar el compilador ('+r.status+')');
  return WebAssembly.compile(await r.arrayBuffer());
 })().catch(e=>{modulo=null;throw e});
}
async function obrero(){
 const m=await carga();
 const w=local?new Worker(URL.createObjectURL(new Blob([OBRERO+'\n;var arranca=prepara;prepara=d=>{arranca(d);\n(0,eval)('+JSON.stringify(fuente)+')};'],{type:'text/javascript'}))):new Worker(base+'obrero.js');
 w.postMessage({modulo:m,guion:local?'':base+'mhs.js'});
 return w;
}
/* El programa del obrero se incrusta al construir, para la copia sin servidor. */
const OBRERO=globalThis.document?.getElementById('obrero')?.textContent||'';
// Siempre hay un obrero de reserva con el compilador ya cargado.
export const calienta=()=>{espera??=obrero().catch(e=>{espera=null;throw e});return espera};
let turno=null;
export async function correr(archivos,{alEscribir=()=>{}}={}){
 turno?.('otro');
 const w=await calienta();espera=null;
 return new Promise(bien=>{
  let texto='',t0=performance.now();
  const acaba=estado=>{clearTimeout(reloj);w.terminate();turno=null;setTimeout(()=>calienta().catch(()=>{}),60);bien({estado,texto,ms:performance.now()-t0})};
  const reloj=setTimeout(()=>acaba('tiempo'),LIMITE);
  turno=acaba;
  w.onmessage=({data})=>{
   if(data.texto!==undefined){texto+=data.texto;alEscribir(texto)}
   if('fin' in data)acaba(data.fin);
   if(data.fallo)acaba('fallo');
  };
  w.onerror=e=>{e.preventDefault?.();acaba('fallo')};
  w.postMessage({archivos});
 });
}
export const detener=()=>turno?.('alto');

// ---------- Mensajes del compilador, en español ----------
const casos=[
 [/type mismatch\s+expected: ([\s\S]+?)\n\s+actual:\s+([^\n]+)/,(_,a,b)=>`Los tipos no coinciden. Se esperaba <code>${a.trim()}</code> y llegó <code>${b.trim()}</code>.`],
 [/undefined value: (\S+)/,(_,n)=>`No conozco el nombre <code>${n}</code>. Puede estar mal escrito o sin definir.`],
 [/undefined (?:type|type constructor|class): (\S+)/,(_,n)=>`No conozco el tipo <code>${n}</code>.`],
 [/undefined (?:constructor|pattern): (\S+)/,(_,n)=>`No conozco el constructor <code>${n}</code>.`],
 [/no instance for \(?Show \(?(.*-&gt;.*?)\)*\s*(?:\n|$)/,(_,t)=>`No se puede mostrar una función (<code>${t}</code>). Le falta algún argumento.`],
 [/no instance for \(Show (.+?)\)\s*(?:\n|$)/,(_,t)=>`Haskell no sabe cómo mostrar un valor de tipo <code>${t}</code>. Hace falta <code>deriving Show</code> en su definición.`],
 [/no instance for \(IsString (.+?)\)\s*(?:\n|$)/,(_,t)=>`Aquí hay un texto entre comillas, pero ${/^[a-z]\w*$/.test(t)?'se necesita otra cosa':`se necesita un <code>${t}</code>`}.`],
 [/no instance for \((?:Num|Fractional) (.+?)\)\s*(?:\n|$)/,(_,t)=>`Aquí hay un número, pero se necesita <code>${t}</code>.`],
 [/no instance for \((.+?)\)\s*(?:\n|$)/,(_,t)=>`Falta la instancia <code>${t}</code>.`],
 [/error: syntax/,()=>'No pude leer el programa a partir de aquí. Suele ser un paréntesis, una coma, una flecha o la sangría.'],
 [/occurs check[^\n]*: (.+)/,(_,t)=>`Un tipo tendría que contenerse a sí mismo (<code>${t}</code>). Suele faltar o sobrar un argumento.`],
 [/_ cannot be used as a variable/,()=>'Aquí queda un hueco <code>_</code> por completar.'],
 [/Module not found: (\S+)/,(_,m)=>`No encuentro el módulo <code>${m}</code>.`],
 [/(?:multiply defined|duplicate)[^\n]*?:? (\S+)/i,(_,n)=>`<code>${n}</code> está definido dos veces.`],
 [/Non-exhaustive patterns &quot;\w+\.hs&quot;,(\d+)|Non-exhaustive patterns "\w+\.hs",(\d+)/,(_,a,b)=>`Faltó un caso. Ninguna ecuación de la línea ${a||b} cubre el valor que llegó.`],
 [/uncaught exception: error: "[^"]*",\d+:\d+: ([^\n]+)/,(_,m)=>`El programa se detuvo: ${m}.`],
 [/uncaught exception: ([^\n]+)/,(_,m)=>`El programa se detuvo: ${m}.`]
];
export function explica(texto,corrido=0){
 const crudo=limpia(texto),sitio=/(\w+)\.hs:(\d+):(\d+): error/.exec(texto)||/"(\w+)\.hs",(\d+):(\d+)/.exec(texto);
 let dicho='';
 for(const [r,f] of casos){const m=r.exec(crudo);if(m){dicho=f(...m);break}}
 return {dicho:dicho||'El compilador encontró un problema.',linea:sitio?Number(sitio[2])-(sitio[1]==='Celda'?1:0)-corrido:0,columna:sitio?Number(sitio[3]):0,archivo:sitio?.[1]||'',crudo};
}

// ---------- Programas completos ----------
const importa=c=>[...c.matchAll(/^import .*$/gm)].map(m=>m[0]);
// Un solo archivo, sin módulos propios, para GHC o Play Haskell.
export function autonomo(codigo,motor){
 if(/^import OpenGames\b/m.test(codigo)){
  // El motor bayesiano completo y el programa, ya sin el lenguaje [opengame| |].
  const m=motor['OpenGames.hs'],c=expande(codigo),pragmas=[...m.matchAll(/^\{-# LANGUAGE [^\n]*/gm)].map(x=>x[0]).join('\n');
  const suyas=[...new Set([...importa(m),...importa(c).filter(l=>!/^import OpenGames\b/.test(l))])].join('\n');
  const cuerpo=t=>t.replace(/^\{-# LANGUAGE[^\n]*\n/gm,'').replace(/^module \w+ where\n/m,'').replace(/^import .*\n/gm,'').trim();
  return pragmas+'\nmodule Main where\n\n'+suyas+'\n\n'+cuerpo(m)+'\n\n-- ===== Tu programa =====\n'+cuerpo(c).replace(/[ \t]+$/gm,'').replace(/\n{3,}/g,'\n\n')+'\n';
 }
 // Lo que el programa oculta de un módulo con hiding se quita también de la copia.
 const ocultos=[...codigo.matchAll(/^import (?:Arena|Juegos|Lentes) hiding \((.*)\)\s*$/gm)].flatMap(m=>m[1].split(',').map(x=>x.trim().replace(/^\((.+)\)$/,'$1')));
 const literal=x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
 const oculta=s=>ocultos.reduce((t,n)=>t.split(/\n(?=\n*-- \| )/).filter(b=>!new RegExp('^\\(?'+literal(n)+'\\)? +::','m').test(b)).join('\n').replace(/^infixr 4 .*$/m,l=>{const v=l.slice(9).split(',').map(x=>x.trim()).filter(x=>x!==n);return v.length?'infixr 4 '+v.join(', '):''}),s);
 const quita=s=>oculta(s.replace(/^\{-# LANGUAGE[^\n]*\n/gm,'').replace(/^module \w+ where\n/m,'').replace(/^import (Arena|Juegos|Lentes)\b.*\n/gm,''));
 const usa=importa(codigo),piezas=[];
 const juegos=usa.some(l=>/^import Juegos\b/.test(l)),arena=juegos||usa.some(l=>/^import Arena\b/.test(l));
 const otras=usa.filter(l=>!/^import (Arena|Juegos|Lentes)\b/.test(l));
 if(arena)piezas.push(quita(motor['Arena.hs']));
 if(juegos)piezas.push(quita(motor['Juegos.hs']));
 if(usa.some(l=>/^import Lentes\b/.test(l)))piezas.push(quita(motor['Lentes.hs']));
 return '{-# LANGUAGE GADTs #-}\nmodule Main where\n'+(otras.length?'\n'+otras.join('\n')+'\n':'')+'\n'+piezas.map(p=>p.trim()+'\n\n').join('')+'-- ===== Tu programa =====\n'+codigo.replace(/^\{-# LANGUAGE[^\n]*\n/gm,'').replace(/^module \w+ where\n/m,'').replace(/^import .*\n/gm,'').trim()+'\n';
}

// Una expresión se evalúa en un módulo aparte que importa el programa.
export const celda=(programa,expr)=>({
 'Celda.hs':'module Celda where\n'+programa.replace(/^module Main where\s*$/m,''),
 'Main.hs':'module Main where\n'+importa(programa).join('\n')+'\nimport Celda hiding (main)\nmain :: IO ()\nmain = '+expr+'\n'
});

// ---------- Editor ----------
export function editor(caja,{alCambiar=()=>{},alCorrer=()=>{}}={}){
 const area=$('textarea',caja),tinta=$('pre code',caja),raya=$('.raya',caja);
 // Los renglones por completar llevan una franja que se mueve con el texto.
 let huecos=[],renglones=area.value.split('\n').length;
 const franjas=()=>{caja.querySelectorAll('.falta').forEach(x=>x.remove());for(const [a,b] of huecos){const d=document.createElement('div');d.className='falta';d.style.setProperty('--l',a-1);d.style.setProperty('--n',b-a+1);caja.prepend(d)}};
 const marca=h=>{huecos=h.map(x=>[...x]);renglones=area.value.split('\n').length;franjas()};
 const sigue=()=>{
  const n=area.value.split('\n').length,d=n-renglones;renglones=n;if(!d||!huecos.length)return;
  const en=area.value.slice(0,area.selectionStart).split('\n').length-Math.max(d,0);
  huecos=huecos.map(([a,b])=>en<a?[a+d,b+d]:en<=b?[a,b+d]:[a,b]).filter(([a,b])=>b>=a);franjas();
 };
 const muestra=l=>{const alto=parseFloat(getComputedStyle(area).lineHeight)||24;caja.scrollTo({top:Math.max(0,(l-1)*alto-caja.clientHeight*.38),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})};
 const pinta=()=>{tinta.innerHTML=colorear(area.value)+'\n';area.style.height='auto';area.style.height=area.scrollHeight+'px'};
 const senala=l=>{raya.hidden=!l;if(l){raya.style.setProperty('--l',l-1);const y=raya.offsetTop;if(y<caja.scrollTop||y>caja.scrollTop+caja.clientHeight-40)muestra(l)}};
 const inserta=t=>{area.setRangeText(t,area.selectionStart,area.selectionEnd,'end');area.dispatchEvent(new Event('input'))};
 area.addEventListener('input',()=>{pinta();sigue();senala(0);alCambiar(area.value)});
 area.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();alCorrer();return}
  if(e.key==='Escape'){area.blur();return}
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.key==='Tab'&&!e.shiftKey){e.preventDefault();inserta('  ')}
  if(e.key==='Enter'){
   const antes=area.value.slice(0,area.selectionStart),renglon=antes.slice(antes.lastIndexOf('\n')+1),sangria=/^\s*/.exec(renglon)[0];
   e.preventDefault();inserta('\n'+sangria+(/(\bwhere|\bdo|\bof|=|->)\s*$/.test(renglon)?'  ':''));
  }
 });
 area.addEventListener('scroll',()=>{tinta.parentElement.scrollLeft=area.scrollLeft});
 pinta();
 return {get valor(){return area.value},pon(v,h=[]){area.value=v;pinta();senala(0);marca(h)},senala,pinta,marca,muestra,area,get huecos(){return huecos}};
}

// ---------- Cada laboratorio de la página ----------
export function talleres(datos,motor,almacen){
 const avisa=(t,s,c='')=>{const e=$('.estado',t);e.textContent=s;e.className='estado '+c};
 const todos=[...document.querySelectorAll('[data-taller]')].map(t=>{
  const id=t.dataset.taller,d=datos[id],guardado=almacen.codigo(id);
  const pantalla=$('.salida',t),boton=$('.correr',t),alto=$('.alto',t),consulta=$('.consulta',t),logro=$('.logro',t);
  let inicio=null,ocupado=false;
  const ed=editor($('.editor',t),{alCambiar(v){almacen.guarda(id,v===inicio?null:v)},alCorrer:()=>corre()});
  inicio=ed.valor;ed.marca(d.antes);
  if(guardado&&guardado!==inicio){ed.pon(guardado,guardado.split('\n').length===inicio.split('\n').length?d.antes:[]);avisa(t,'Se recuperó el código de la última visita.')}
  const escribe=(html,clase='')=>{pantalla.innerHTML=html;pantalla.className='salida '+clase;pantalla.hidden=false};
  const libre=s=>{ocupado=s;boton.disabled=s;alto.hidden=!s};
  function logra(nuevo){t.classList.add('logrado');logro.hidden=false;if(nuevo)almacen.taller(id)}
  if(almacen.talleres.has(id))logra(false);
  async function lanza(archivos,mira){
   if(ocupado)return null;
   libre(true);avisa(t,'Compilando…');
   const lento=setTimeout(()=>avisa(t,'Descargando el compilador de Haskell. Solo pasa la primera vez…'),900);
   let r;
   try{
    calienta().then(()=>{clearTimeout(lento);if(ocupado)avisa(t,'Compilando…')},()=>{});
    r=await correr(archivos,{alEscribir:x=>{if(!/\.hs:\d+:\d+: error/.test(x))escribe(limpia(x))}});
   }catch(e){clearTimeout(lento);libre(false);avisa(t,'');escribe('No se pudo cargar el compilador. Hace falta conexión la primera vez.','mal');return null}
   clearTimeout(lento);libre(false);
   if(r.estado==='alto'||r.estado==='otro'){avisa(t,'Detenido.');return null}
   if(r.estado==='tiempo'){avisa(t,'');escribe(limpia(r.texto)+'\n<strong>Lo detuve a los 12 segundos.</strong> Tal vez hay una recursión que nunca termina.','mal');return null}
   if(r.estado==='mucho'){avisa(t,'');escribe(limpia(r.texto.slice(0,4000))+'\n<strong>Demasiada salida.</strong> Aquí corté.','mal');return null}
   return mira(r);
  }
  function falla(r){
   const e=explica(r.texto);
   ed.senala(e.archivo&&e.archivo!=='Main'&&e.archivo!=='Celda'?0:e.linea);
   avisa(t,'');
   const corte=r.texto.search(/\n?mhs: uncaught|\w+\.hs:\d+:\d+: error/),antes=corte>0?limpia(r.texto.slice(0,corte))+'\n':'';
   escribe(antes+`<strong>${e.linea?`Línea ${e.linea}. `:''}</strong>${e.dicho}<details><summary>Mensaje original</summary>${limpia(corte>=0?r.texto.slice(corte).trim():r.texto.trim())}</details>`,'mal');
  }
  // El lenguaje [opengame| |] se traduce antes de compilar. Sus errores se explican igual que los de Haskell.
  function traduce(c){
   try{return expande(c)}catch(e){
    if(!e.linea)throw e;
    ed.senala(e.linea);avisa(t,'');escribe(`<strong>Línea ${e.linea}. </strong>${limpia(e.message)}`,'mal');return null;
   }
  }
  function corre(){
   ed.senala(0);
   const programa=traduce(ed.valor);if(programa===null)return Promise.resolve(false);
   return lanza({...motor,'Main.hs':programa},r=>{
    if(r.estado!==0){falla(r);return false}
    escribe(limpia(r.texto)||'<span class="nada">El programa terminó sin escribir nada.</span>');
    const bien=normal(r.texto)===normal(d.esperado);
    avisa(t,bien?'':`Corrió en ${(r.ms/1000).toFixed(1)} s. La salida es distinta de la que se espera.`);
    if(bien)logra(true);
    return bien;
   });
  }
  async function pregunta(expr){
   const programa=traduce(ed.valor);if(programa===null)return;
   const manda=c=>({...motor,...celda(programa,c)});
   ed.senala(0);
   await lanza(manda('print ('+expr+')'),async r=>{
    if(r.estado!==0&&/no instance for \(Show \(?IO/.test(r.texto))return lanza(manda(expr),q=>q.estado!==0?falla(q):(avisa(t,''),escribe(`<span class="pide">ghci&gt; ${colorear(expr)}</span>\n${limpia(q.texto)}`)));
    if(r.estado!==0){falla(r);return}
    avisa(t,'');escribe(`<span class="pide">ghci&gt; ${colorear(expr)}</span>\n${limpia(r.texto)}`);
   });
  }
  boton.addEventListener('click',corre);alto.addEventListener('click',detener);
  $('.hueco',t)?.addEventListener('click',()=>{
   const l=ed.huecos[0]?.[0]||d.antes[0][0],ini=ed.valor.split('\n').slice(0,l-1).join('\n').length+(l>1?1:0),fin=ed.valor.indexOf('\n',ini);
   ed.area.focus({preventScroll:true});ed.area.setSelectionRange(fin<0?ed.valor.length:fin,fin<0?ed.valor.length:fin);ed.muestra(l);
  });
  $('.otra',t).addEventListener('click',()=>{ed.pon(inicio,d.antes);almacen.guarda(id,null);pantalla.hidden=true;avisa(t,'Código inicial restablecido.')});
  $('.ver',t)?.addEventListener('click',e=>{
   if(e.currentTarget.getAttribute('aria-pressed')==='true'){ed.pon(e.currentTarget.dataset.mio,JSON.parse(e.currentTarget.dataset.huecos));e.currentTarget.setAttribute('aria-pressed','false');e.currentTarget.textContent='Ver solución'}
   else{e.currentTarget.dataset.mio=ed.valor;e.currentTarget.dataset.huecos=JSON.stringify(ed.huecos);ed.pon(d.solucion,d.despues);e.currentTarget.setAttribute('aria-pressed','true');e.currentTarget.textContent='Quitar la solución'}
  });
  $('.copia',t).addEventListener('click',async e=>{
   const b=e.currentTarget;
   try{await navigator.clipboard.writeText(ed.valor);b.textContent='Copiado'}catch{ed.area.select();b.textContent='Con Ctrl+C'}
   setTimeout(()=>{b.textContent='Copiar'},1600);
  });
  $('.baja',t).addEventListener('click',()=>{
   const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([autonomo(ed.valor,motor)],{type:'text/plain;charset=utf-8'}));a.download=d.archivo;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
  });
  consulta?.addEventListener('submit',e=>{e.preventDefault();const c=$('input',consulta).value.trim();if(c)pregunta(c)});
  for(const b of t.querySelectorAll('.prueba'))b.addEventListener('click',()=>{$('input',consulta).value=b.textContent;pregunta(b.textContent)});
  return {t,id,ed,corre,pregunta};
 });
 // El compilador se descarga cuando el primer laboratorio está por aparecer, no antes.
 if('IntersectionObserver' in globalThis&&todos.length){
  const o=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){o.disconnect();calienta().catch(()=>{})}},{rootMargin:'900px'});
  for(const {t} of todos)o.observe(t);
 }
 document.fonts?.ready.then(()=>todos.forEach(x=>x.ed.pinta()));
 return todos;
}
