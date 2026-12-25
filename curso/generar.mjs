// Lee contenido/ y escribe docs/curso/index.html y docs/js/curso.js. No usa la red ni paquetes.
import {readFileSync,writeFileSync,readdirSync,existsSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {empaca} from './empacar.mjs';
import {formulas,fmt,esc,voz,ecuacion} from './marcado.mjs';
import {colorear,ventana} from './componentes/colores.js';
import {panelInicial,enRitmo} from './componentes/figuras.js';
import {RITMOS,SITIO} from './componentes/dibujo.js';
import {catalogo} from './componentes/catalogo.js';
import {marcoPortada,DURA} from './componentes/portada.js';
import {marcoJuego} from './componentes/juega.js';
import {RUTAS} from './componentes/mapa.js';

process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const lee=f=>readFileSync(f,'utf8'),sitio='../docs',borrador=process.argv.includes('--borrador');
SITIO.raiz='../';
export const RAIZ='https://navanibautista.github.io/juegos-abiertos-desde-cero/',DIRECCION=RAIZ+'curso/';
const REPO='https://github.com/NavaniBautista/juegos-abiertos-desde-cero';

const trazos={
 menu:'<path d="M3 6h18M3 12h18M3 18h13"/>',buscar:'<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
 ampliar:'<path d="M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6"/>',cerrar:'<path d="M5 5l14 14M5 19 19 5"/>',
 play:'<path d="M7 5v14l12-7z" fill="currentColor"/>',pausa:'<path d="M8 5v14m8-14v14" stroke-width="4"/>',otra:'<path d="M3 4v6h6M3.8 9a9 9 0 1 1 .6 7"/>',
 abajo:'<path d="m5 9 7 7 7-7"/>',izq:'<path d="m14 5-7 7 7 7"/>',der:'<path d="m10 5 7 7-7 7"/>',check:'<path d="m4 12 6 6L20 6"/>',alto:'<path d="M7 7h10v10H7z" fill="currentColor"/>',
 enlace:'<path d="M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-2 2M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2"/>',
 con:'<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4.2 4.2 0 0 1 0 6M18.3 6.3a8 8 0 0 1 0 11.4"/>',sin:'<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM16 9.5l5 5m0-5-5 5"/>',
 luna:'<path d="M20 14.2A8.3 8.3 0 0 1 9.8 4 8.3 8.3 0 1 0 20 14.2z"/>',sol:'<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.4m0 14.2v2.4M2.5 12h2.4m14.2 0h2.4M5.3 5.3 7 7m10 10 1.7 1.7m0-13.4L17 7M7 17l-1.7 1.7"/>'};
const icono=(n,clase=n)=>`<svg class="icono ${clase}" viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true">${trazos[n]}</svg>`;
const iconos=Object.fromEntries(['play','pausa','otra','izq','der','check'].map(n=>[n,icono(n)]));
const medios=`<button type="button" class="voz" aria-pressed="false" aria-label="Narración en voz alta" title="Narrar en voz alta" hidden>${icono('con')}${icono('sin')}</button><button type="button" class="ritmo" aria-label="Velocidad ${enRitmo(RITMOS[0])}. Cambiar" title="Velocidad de la animación">${enRitmo(RITMOS[0])}</button>`;
const cerrar=`<button class="cierra redondo" type="button" aria-label="Cerrar">${icono('cerrar')}</button>`;
const campos=s=>s.replace(/\s\|$/,'').split(' | ').map(x=>x.trim());
const color=T=>`style="--cap:var(--${T});--capt:var(--${T}t);--caps:var(--${T}s)"`;

// ---------- Contenido ----------
const capitulos=[],lecciones=[],talleres={},ids=new Set(['inicio','motivacion','mapa','indice','buscar','visor']);
const unico=id=>{if(ids.has(id))throw Error('Id repetido '+id);ids.add(id);return id};
const salidas=existsSync('contenido/talleres/salidas.json')?JSON.parse(lee('contenido/talleres/salidas.json')):{};
let html='',cap=null,lec=null,parte=null,partes=0,pasos=0,figuras=0,ejercicios=0;
const rotulo=t=>esc(t.replace(/`/g,''));
const permalink=(id,t)=>`<a class="enlace-seccion" href="#${id}" aria-label="Enlace a ${rotulo(t)}" title="Enlace a esta sección">${icono('enlace')}</a>`;
const diapos=s=>s.split(',').map(x=>{const [a,b]=x.trim().split('-');return `<a href="../presentacion.pdf#page=${a}" rel="noopener" target="_blank">${b?`diapositivas ${a} a ${b}`:`diapositiva ${a}`}</a>`}).join(' y ');

function figura(filas,donde){
 const [id,nombre,pie,pregunta]=campos(filas[0].slice(2));
 const e=catalogo[id];if(!e)throw Error('Falta la escena '+id);
 const relato=[];let reto=null;
 for(const f of filas.slice(1)){
  const [a,b,x]=campos(f.slice(2));if(!b||x!==undefined)throw Error('Revisa el relato de '+id+': '+f);
  if(f[0]==='-')relato.push({titulo:{html:fmt(a),llano:esc(voz(a))},texto:fmt(b),voz:voz(a+(/[?!.]$/.test(a)?' ':'. ')+b)});
  else reto={texto:fmt(a),listo:fmt(b)};
 }
 if(!reto||relato.length!==e.pasos.length)throw Error(`El relato de ${id} tiene ${relato.length} pasos y la escena ${e.pasos.length}`);
 if(!pregunta)throw Error('Falta la pregunta de '+id);
 pasos+=relato.length;figuras++;lec.figura??=id;
 const num=donde+(lec.nfig?'bcd'[lec.nfig-1]:'');lec.nfig=(lec.nfig||0)+1;
 return `<figure class="escena" data-lab="${id}" data-numero="${num}" id="${unico('fig-'+id)}" aria-label="${rotulo(nombre)}"><figcaption><strong><span>Figura ${num}</span> ${fmt(nombre)}</strong>${fmt(pie)}</figcaption><div class="herramientas">${medios}<button class="ampliar" type="button" aria-label="Ampliar la figura ${num}" aria-haspopup="dialog" title="Ampliar la figura">${icono('ampliar','')}<span>Ampliar</span></button></div>${panelInicial(id,e,{iconos,pregunta:fmt(pregunta),relato,reto})}</figure>`;
}
// Los renglones que cambian entre el código inicial y la solución, para señalarlos en el editor.
function huecos(a,b){
 const A=a.split('\n'),B=b.split('\n'),L=Array.from({length:A.length+1},()=>new Uint16Array(B.length+1));
 for(let i=A.length-1;i>=0;i--)for(let j=B.length-1;j>=0;j--)L[i][j]=A[i]===B[j]?L[i+1][j+1]+1:Math.max(L[i+1][j],L[i][j+1]);
 const ra=[],rb=[];let i=0,j=0;
 while(i<A.length||j<B.length){
  if(i<A.length&&j<B.length&&A[i]===B[j]){i++;j++;continue}
  const i0=i,j0=j;
  while((i<A.length||j<B.length)&&!(i<A.length&&j<B.length&&A[i]===B[j]))if(j>=B.length||i<A.length&&L[i+1][j]>=L[i][j+1])i++;else j++;
  if(i>i0)ra.push([i0+1,i]);if(j>j0)rb.push([j0+1,j]);
 }
 return [ra,rb];
}
function taller(filas,num){
 const [id,titulo,consigna,libre]=campos(filas[0].slice(2)),pruebas=filas.slice(1).map(f=>f.slice(2));
 const ini=`contenido/talleres/${id}.hs`,sol=[`../codigo/laboratorios/${id}.hs`,`../modelos/${id}.hs`].find(existsSync)||'';
 if(!existsSync(ini)||!existsSync(sol)){if(borrador)return '';throw Error('Falta el código del taller '+id)}
 const codigo=lee(ini).replace(/\n+$/,'\n').replace(/\n$/,''),solucion=lee(sol).replace(/^-- (?:Laboratorio|Solución)[^\n]*\n(?:--[^\n]*\n)*\n?/,'').replace(/\n+$/,'');
 const esperado=salidas[id];if(esperado===undefined&&!borrador)throw Error('Falta la salida del taller '+id+'. Corre node pruebas/haskell.mjs --anotar');
 const cid='taller-'+id,[antes,despues]=huecos(codigo,solucion),largo=codigo.split('\n').length>34;
 talleres[id]={solucion,esperado:esperado??'',archivo:id+'.hs',antes,despues};lec.taller??=id;
 return `<section class="taller" data-taller="${id}" id="${unico(cid)}" aria-label="Programa ${num}. ${rotulo(titulo)}"><header><h4><span>Programa ${num}</span> ${fmt(titulo)}</h4>${consigna.split(' // ').map(p=>`<p>${fmt(p)}</p>`).join('')}</header>
<div class="ventana"><div class="cinta"><i></i><i></i><i></i><span>Main.hs</span>${antes.length?`<button type="button" class="hueco" data-linea="${antes[0][0]}">Ir a la línea ${antes[0][0]}</button>`:''}<button type="button" class="copia">Copiar</button><button type="button" class="baja" title="Un solo archivo, con todo lo necesario para GHC">Descargar</button></div><div class="editor${largo?' largo':''}"><div class="raya" hidden></div><pre aria-hidden="true"><code>${colorear(codigo)}</code></pre><textarea aria-label="Código del programa ${num}. Con Control y Enter se corre, con Escape se sale del editor" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off" rows="${codigo.split('\n').length+1}">\n${esc(codigo)}</textarea></div></div>
<div class="ventana consola"><div class="cinta"><i></i><i></i><i></i><span>ghci</span></div><pre class="salida" role="status"></pre><form class="consulta"><label for="q-${id}">ghci&gt;</label><input id="q-${id}" type="text" spellcheck="false" autocapitalize="off" autocomplete="off" placeholder="escribe una expresión"><button type="submit" aria-label="Evaluar la expresión">${icono('der')}</button></form>${pruebas.length?`<div class="pruebas">${pruebas.map(p=>`<button type="button" class="prueba">${esc(p)}</button>`).join('')}</div>`:''}</div>
<div class="acciones"><button type="button" class="boton correr">${icono('play')}Correr</button><button type="button" class="linea-boton alto" hidden>${icono('alto')}Detener</button>${codigo===solucion?'':'<button type="button" class="linea-boton ver" aria-pressed="false">Ver solución</button>'}<button type="button" class="linea-boton otra">Restablecer</button><span class="estado" role="status"></span></div>
<details class="meta-salida"${libre==='abierta'?' open':''}><summary>${icono('abajo','baja-icono')}La salida que buscamos</summary><pre>${esc(esperado??'')}</pre></details>
<p class="logro" hidden>${icono('check')}Tu programa da la salida correcta.</p>
<noscript><details><summary>Solución</summary>${ventana(solucion,{titulo:id+'.hs'})}</details></noscript></section>`;
}
function ejercicio(s,num){
 const [q,a,b,c,r,por,pista,x]=campos(s);
 if(!pista||x!==undefined||!'012'.includes(r))throw Error('Ejercicio incompleto en '+num+': '+s);
 const id=unico('ej-'+lec.id);ejercicios++;
 return `<form class="ejercicio" id="${id}" data-respuesta="${r}"><fieldset><legend><span class="ejercicio-titulo">Ejercicio ${num}${icono('check')}</span>${fmt(q)}</legend><div class="opciones">${[a,b,c].map((t,i)=>`<label><input type="radio" value="${i}" name="op"><span>${fmt(t)}</span></label>`).join('')}</div><div class="ejercicio-botones"><button type="submit" class="boton">Comprobar</button><button class="texto-boton pide-pista" type="button" aria-expanded="false" aria-controls="p-${id}">Pista</button><button class="texto-boton pide-solucion" type="button" aria-expanded="false" aria-controls="s-${id}">Ver solución</button><small role="status"></small></div><div class="pista" id="p-${id}" hidden><b>Pista.</b> ${fmt(pista)}</div><div class="porque" id="s-${id}" hidden><b>Solución.</b> ${fmt(por)}</div></fieldset></form>`;
}
const cierraLec=()=>{if(lec){html+=`<!--fin-${lec.id}--></section>`;lec=null}};
const cierraCap=()=>{cierraLec();if(cap){html+='</section>';cap=null}};
const usa=/^(?:-|\+) /,lam=/^λ /;
for(const archivo of readdirSync('contenido').filter(x=>x.endsWith('.curso')).sort((a,b)=>parseInt(a)-parseInt(b))){
 const filas=lee('contenido/'+archivo).split('\n').map(s=>s.replace(/\s+$/,''));
 for(let i=0;i<filas.length;i++){
  const f=filas[i];if(!f.trim()||f.startsWith('//'))continue;
  const hasta=r=>{const g=[f];while(r.test(filas[i+1]||''))g.push(filas[++i]);return g};
  const s=f.slice(f.indexOf(' ')+1),num=lec?.numero||'';
  if(f.startsWith('=== ')){
   cierraCap();const [titulo,texto]=campos(s);parte={id:unico('parte-'+ ++partes),titulo};
   html+=`<header class="parte" id="${parte.id}"><h2>${fmt(titulo)}</h2><p>${fmt(texto)}</p></header>`;
  }else if(f.startsWith('# ')){
   cierraCap();const [id,n,titulo,corto,T,resumen]=campos(s);
   cap={id:unico(id),numero:n,titulo,corto,T,parte,lecciones:[]};parte=null;capitulos.push(cap);
   html+=`<section class="capitulo" id="${id}" ${color(T)}><header${n?'':' class="sin"'}>${n?`<span class="numero" aria-hidden="true">${n}</span>`:''}<div><h2>${n?`<span hidden>Capítulo ${n}. </span>`:''}${fmt(titulo)}${permalink(id,titulo)}</h2><p>${fmt(resumen)}</p></div></header>`;
  }else if(f.startsWith('## ')){
   cierraLec();const [id,titulo,corto,dia]=campos(s);
   lec={id:unico(id),titulo,corto:corto||titulo,cap:cap.id,numero:cap.numero?cap.numero+'.'+(cap.lecciones.length+1):''};cap.lecciones.push(lec);lecciones.push(lec);
   html+=`<section class="leccion" id="${id}" data-corto="${esc(voz(lec.corto))}"><h3>${lec.numero?`<span class="num">${lec.numero}</span> `:''}${fmt(titulo)}${permalink(id,titulo)}</h3>${dia?`<p class="laminas"><span>En la presentación, ${diapos(dia)}</span></p>`:''}`;
  }else if(f.startsWith('### '))html+=`<h4>${fmt(s)}</h4>`;
  else if(f.startsWith('~ '))html+=`<p class="entrada">${fmt(s)}</p>`;
  else if(f.startsWith('* '))html+=`<ul class="puntos">${hasta(/^\* /).map(x=>`<li>${fmt(x.slice(2))}</li>`).join('')}</ul>`;
  else if(f.startsWith('% '))html+=figura(hasta(usa),num);
  else if(f.startsWith('$ '))html+=taller(hasta(lam),num);
  else if(f.startsWith('? '))html+=ejercicio(s,num);
  else if(f.startsWith('= '))html+=ecuacion(s);
  else if(f.startsWith('!! ')||f.startsWith('! ')){const [a,b]=campos(s);html+=`<p class="caja${f[1]==='!'?' ojo':''}"><b>${fmt(a)}</b> ${fmt(b)}</p>`}
  else if(f.startsWith(': ')){const [a,b]=campos(s);html+=`<aside class="al-margen"><b>${fmt(a)}</b> ${fmt(b)}</aside>`}
  else if(f.startsWith('@ ')){
   const [a,b]=campos(s);html+=`<div class="definicion"><b>${fmt(a)}</b> <p>${fmt(b)}</p>`;
   while(filas[++i]!=='@/'){const g=filas[i];if(g===undefined)throw Error('Falta @/ en '+a);if(!g.trim())continue;html+=g.startsWith('= ')?ecuacion(g.slice(2)):g.startsWith('* ')?`<ul class="puntos"><li>${fmt(g.slice(2))}</li></ul>`:`<p>${fmt(g)}</p>`}
   html=html.replaceAll('</li></ul><ul class="puntos"><li>','</li><li>');html+='</div>';
  }else if(f.startsWith('> ')){
   html+=`<details class="prueba-larga"><summary>${icono('abajo','baja-icono')}${fmt(s)}</summary><ol>`;let abierto=false;
   while(filas[++i]!=='>/'){const g=filas[i];if(g===undefined)throw Error('Falta >/ en '+s);if(!g.trim())continue;
    if(g.startsWith('+ ')){html+=(abierto?'</li>':'')+`<li><b>${fmt(g.slice(2))}</b>`;abierto=true}
    else html+=g.startsWith('= ')?ecuacion(g.slice(2)):`<p>${fmt(g)}</p>`}
   html+=(abierto?'</li>':'')+'</ol></details>';
  }
  // Procedencia de un caso real: de dónde viene el modelo, qué cambia aquí y con qué se comprobó.
  else if(f.startsWith('§ '))html+=`<dl class="caso">${hasta(/^§ /).map(x=>{const [a,b]=campos(x.slice(2));return `<div><dt>${fmt(a)}</dt><dd>${fmt(b)}</dd></div>`}).join('')}</dl>`;
  else if(f.startsWith('& '))html+=`<p class="referencia">${fmt(s)}</p>`;
  else if(f.startsWith('```')){const t=f.slice(3).trim(),g=[];while(filas[++i]!=='```'){if(filas[i]===undefined)throw Error('Código sin cerrar');g.push(filas[i])}html+=`<div class="quieta">${ventana(g.join('\n'),{titulo:t||'Haskell'})}</div>`}
  else if(f.startsWith('|')){const g=hasta(/^\|/).map(x=>x.trim().slice(1,-1).split(/\s\|\s?/).map(y=>y.trim()));html+=`<div class="tabla"><table><thead><tr>${g[0].map(x=>`<th>${fmt(x)}</th>`).join('')}</tr></thead><tbody>${g.slice(1).map(r=>`<tr>${r.map(x=>`<td>${fmt(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`}
  else html+=`<p>${fmt(f)}</p>`;
 }
}
cierraCap();
const cursadas=lecciones.filter(l=>l.numero);
for(const [i,l] of lecciones.entries()){
 const a=lecciones[i-1],b=lecciones[i+1],cb=b&&capitulos.find(c=>c.id===b.cap);
 html=html.replace(`<!--fin-${l.id}-->`,l.numero?`<nav class="sigue" aria-label="Continuar desde la lección ${l.numero}">${a?`<a href="#${a.id}">${icono('izq')}Anterior ${a.numero}</a>`:`<a href="#mapa">${icono('izq')}Mapa</a>`}${l.figura?`<a href="#fig-${l.figura}">Volver a la figura</a>`:''}${b?`<a href="#${cb.lecciones[0]===b?cb.id:b.id}">Siguiente ${b.numero||esc(b.titulo)}${icono('der')}</a>`:''}</nav>`:'');
}
for(const [,id] of html.matchAll(/href="#([^"]+)"/g))if(!ids.has(id)&&!borrador)throw Error('Falta #'+id);
for(const r of RUTAS)for(const n of r.paradas||[])if(!cursadas.some(l=>l.numero===n)&&!borrador)throw Error('La ruta '+r.id+' pide la lección '+n);

// ---------- Página ----------
const mapa=`<section class="mapa" id="mapa"><h3>Mapa del curso</h3><p>Son ${cursadas.length} lecciones en ${capitulos.filter(c=>c.numero).length} capítulos. Cada una se puede leer sola. Si no sabes por dónde entrar, elige una ruta.</p><div class="rutas">${RUTAS.map(r=>`<button type="button" data-ruta="${r.id}" aria-pressed="false">${r.nombre}</button>`).join('')}</div>
<div class="plano">${capitulos.filter(c=>c.numero).map(c=>`${c.parte?`<a class="tramo-parte" href="#${c.parte.id}">${fmt(c.parte.titulo)}</a>`:''}<div class="via" ${color(c.T)}><span class="numero" aria-hidden="true">${c.numero}</span><a href="#${c.id}">${fmt(c.titulo)}</a><ol class="paradas">${c.lecciones.map(l=>`<li><a href="#${l.id}" data-parada="${l.numero}" data-leccion="${l.id}" aria-label="${l.numero}. ${rotulo(l.titulo)}"><i>${icono('check','')}</i>${fmt(l.corto)}</a></li>`).join('')}</ol></div>`).join('')}</div><p class="mapa-nota" role="status">Un círculo lleno marca una lección con el ejercicio resuelto.</p></section>`;
const intro=existsSync('contenido/intro.html')?lee('contenido/intro.html'):'';
mkdirSync(sitio+'/js',{recursive:true});mkdirSync(sitio+'/curso',{recursive:true});
const guion=empaca();writeFileSync(sitio+'/js/curso.js',guion);
const sello=t=>createHash('sha256').update(t).digest('hex').slice(0,8);
const motor={'Arena.hs':lee('../codigo/Arena.hs'),'Juegos.hs':lee('../codigo/Juegos.hs'),'OpenGames.hs':lee('../motor/src/OpenGames.hs')};
const json=o=>JSON.stringify(o).replaceAll('<','\\u003c');
const mandoP=(id,T,nombre,min,max,v)=>`<div class="barra" style="--c:var(--k${T})"><label for="${id}">${nombre}</label><input id="${id}" type="range" min="${min}" max="${max}" step="1" value="${v}" style="--lleno:${100*(v-min)/(max-min)}%"><output for="${id}">$${v}</output></div>`;
const S0={p:4,x:2};
const pagina=`<!doctype html>
<html lang="es-MX" data-raiz="../">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Juegos abiertos desde cero · Curso animado con Haskell</title>
<meta name="description" content="Curso animado de teoría de juegos composicional en español. ${cursadas.length} lecciones con figuras que se mueven y Haskell que corre en la página, de una caja que suma uno a los modelos con los que se revisan subastas y protocolos.">
<meta name="theme-color" content="#1e2230">
<meta property="og:title" content="Juegos abiertos desde cero">
<meta property="og:description" content="${cursadas.length} lecciones con figuras animadas y Haskell que corre en el navegador. Del dilema del prisionero a subastas, sobornos y protocolos de verdad.">
<meta property="og:type" content="website"><meta property="og:locale" content="es_MX"><meta property="og:url" content="${DIRECCION}">
<meta property="og:image" content="${RAIZ}assets/portada.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="Un lente parametrizado con sus seis cables de colores y el título Juegos abiertos desde cero">
<meta name="twitter:card" content="summary_large_image">
<link rel="canonical" href="${DIRECCION}">
<link rel="icon" href="../assets/simbolo.svg" type="image/svg+xml">
<link rel="preload" href="../css/fonts/lmroman12-bold.otf" as="font" type="font/otf" crossorigin>
<link rel="preload" href="../css/fonts/figtree.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="../css/katex.min.css">
<link rel="stylesheet" href="../css/curso.css?v=${sello(lee(sitio+'/css/curso.css'))}">
<script>try{const t=localStorage.getItem('juegos-abiertos:tema');if(t==='noche'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.dataset.tema='noche'}catch{}</script>
<script defer src="../js/curso.js?v=${sello(guion)}"></script>
<noscript><style>.alta button,.herramientas,.mando,.tramos,.pregunta,.rutas,.mapa-nota,.barra,.elige,.lanzar,.reto,.taller .ventana,.taller .acciones,.ejercicio-botones,.juego,.mandos-portada{display:none!important}.relato ol{gap:.8rem}.relato li:not(.pregunta){grid-area:auto;visibility:visible;opacity:1}.guion{grid-template-columns:1fr}.taller{grid-template-columns:1fr}.taller noscript .ventana{display:block!important}.porque[hidden]{display:block!important}</style></noscript>
</head>
<body id="inicio">
<a class="salta" href="#motivacion">Saltar al contenido</a>
<header class="alta"><nav aria-label="Navegación principal">
<button type="button" id="menuBtn" aria-haspopup="dialog" aria-controls="indice">${icono('menu')} Índice</button>
<div class="capitulos">${capitulos.filter(c=>c.numero).map(c=>`<a href="#${c.id}" ${color(c.T)} aria-label="${c.numero}. ${rotulo(c.corto)}"><b>${c.numero}</b><span>${c.corto}</span></a>`).join('')}</div>
<a href="#inicio" class="nombre-corto">Juegos abiertos</a>
<div class="fin"><button id="buscarBtn" type="button" aria-label="Buscar en el curso" aria-haspopup="dialog" aria-controls="buscar">${icono('buscar','')}<span>Buscar</span><kbd>/</kbd></button><button id="temaBtn" type="button" aria-label="Modo noche" aria-pressed="false" title="Modo noche">${icono('luna')}${icono('sol')}</button></div>
</nav><div class="avance"></div></header>
<main>
<div class="portada">${marcoPortada('ancho',S0,DURA)}${marcoPortada('chico',S0,DURA)}
<div class="mandos-portada"><button class="toca" type="button" aria-label="Animar la portada">${iconos.pausa}${iconos.play}</button>${mandoP('portada-p','P','Margen por taza',0,12,S0.p)}${mandoP('portada-x','X','Costo por taza',0,8,S0.x)}</div></div>
<header class="titulo"><h1>Juegos abiertos<br>desde cero</h1><div class="cinta-colores"></div>
<p class="subtitulo">Teoría de juegos que se arma por piezas, animada y programada en Haskell</p>
<p class="firma">Un curso de <b>NeoCats</b>, a partir de su presentación y del <a href="https://cybercat.institute/2024/04/22/open-games-bootcamp-i/" rel="noopener">bootcamp de Daniele Palombi</a> en el CyberCat Institute. La segunda mitad usa el lenguaje de Open Game Engine y modelos publicados por ese instituto y por 20squares.</p>
<div class="entradas"><a class="boton" href="#motivacion">Empezar</a><a class="linea-boton" href="#mapa">Ver el mapa</a><a class="linea-boton" href="../">El recorrido, paso a paso</a><a class="linea-boton" href="../presentacion.pdf">Las 43 diapositivas</a></div></header>
<article id="curso"><section id="motivacion" class="intro">${formulas(intro.replace('<!--juego-->',marcoJuego(iconos)),'$$').replace(/`([^`]+)`/g,(_,m)=>`<code>${colorear(m)}</code>`)}</section>
${mapa}
${html}</article></main>
<footer class="pie"><a href="#inicio">Volver al inicio</a><button type="button" data-menu>Índice del curso</button><a href="${REPO}" rel="noopener">Código en GitHub</a></footer><div class="cinta-final"></div>
<dialog id="indice" aria-labelledby="t-indice"><div class="dialogo-alto"><h2 id="t-indice">Índice del curso</h2>${cerrar}</div>
<a class="retoma" id="continuar" hidden></a><nav class="temario" aria-label="Temario"><a href="#inicio">Portada</a><a href="#motivacion">Juega primero</a><a href="#mapa">Mapa del curso</a>
${capitulos.map(c=>`${c.parte?`<a class="nombre-parte" href="#${c.parte.id}">${fmt(c.parte.titulo)}</a>`:''}<div ${color(c.T)}><a class="nombre" href="#${c.id}">${c.numero?c.numero+'. ':''}${fmt(c.titulo)}</a>${c.lecciones.map(l=>`<a data-leccion="${l.id}" href="#${l.id}"><span>${l.numero}</span>${fmt(l.titulo)}${icono('check')}</a>`).join('')}</div>`).join('')}
</nav><div class="dialogo-pie"><span id="cuenta"></span></div></dialog>
<dialog id="buscar" aria-labelledby="t-buscar"><div class="dialogo-alto"><h2 id="t-buscar">Buscar en el curso</h2>${cerrar}</div>
<div class="campo">${icono('buscar','')}<input id="q" type="search" autocomplete="off" spellcheck="false" placeholder="Un tema, una palabra o una función, por ejemplo corner" aria-label="Tema, palabra o función"></div>
<div class="filtros" role="group" aria-label="Tipo de resultado">${[['todo','Todo'],['lecciones','Lecciones'],['figuras','Figuras'],['programas','Programas']].map(([t,n])=>`<button type="button" aria-pressed="${t==='todo'}" data-filtro="${t}">${n}</button>`).join('')}</div>
<div id="cuantos" role="status"></div><div id="hallazgos"></div></dialog>
<dialog id="visor" aria-labelledby="t-visor"><div class="dialogo-alto visor-alto"><div><div class="visor-numero"></div><h2 id="t-visor">Figura</h2></div>${medios}<button class="redondo reinicia" type="button" aria-label="Restablecer la figura" title="Restablecer la figura">${icono('otra','')}</button>${cerrar}</div><div class="visor-hueco"></div></dialog>
<script type="application/json" id="datos-talleres">${json(talleres)}</script>
<script type="application/json" id="datos-motor">${json(motor)}</script>
<script type="text/plain" id="obrero">${lee('componentes/obrero.js').replaceAll('</','<\\/')}</script>
<noscript><p>Para mover las figuras y correr el código, activa JavaScript. El texto y las soluciones se pueden leer sin él.</p></noscript>
</body></html>`;
writeFileSync(sitio+'/curso/index.html',pagina);
writeFileSync(sitio+'/haskell/obrero.js',lee('componentes/obrero.js'));
console.log(`${cursadas.length} lecciones, ${figuras} figuras con ${pasos} pasos, ${Object.keys(talleres).length} programas, ${ejercicios} ejercicios. curso/index.html pesa ${Math.round(pagina.length/1024)} KB.`);
