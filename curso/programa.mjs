// Las piezas de un programa que corre en la página: el editor, la consola y los botones. Las usan el curso y la página principal.
import {esc} from './marcado.mjs';
import {colorear} from './componentes/colores.js';

const trazos={
 menu:'<path d="M3 6h18M3 12h18M3 18h13"/>',buscar:'<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
 ampliar:'<path d="M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6"/>',cerrar:'<path d="M5 5l14 14M5 19 19 5"/>',
 play:'<path d="M7 5v14l12-7z" fill="currentColor"/>',pausa:'<path d="M8 5v14m8-14v14" stroke-width="4"/>',otra:'<path d="M3 4v6h6M3.8 9a9 9 0 1 1 .6 7"/>',
 abajo:'<path d="m5 9 7 7 7-7"/>',izq:'<path d="m14 5-7 7 7 7"/>',der:'<path d="m10 5 7 7-7 7"/>',check:'<path d="m4 12 6 6L20 6"/>',alto:'<path d="M7 7h10v10H7z" fill="currentColor"/>',
 enlace:'<path d="M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-2 2M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2"/>',
 con:'<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4.2 4.2 0 0 1 0 6M18.3 6.3a8 8 0 0 1 0 11.4"/>',sin:'<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM16 9.5l5 5m0-5-5 5"/>',
 luna:'<path d="M20 14.2A8.3 8.3 0 0 1 9.8 4 8.3 8.3 0 1 0 20 14.2z"/>',sol:'<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.4m0 14.2v2.4M2.5 12h2.4m14.2 0h2.4M5.3 5.3 7 7m10 10 1.7 1.7m0-13.4L17 7M7 17l-1.7 1.7"/>'};
export const icono=(n,clase=n)=>`<svg class="icono ${clase}" viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true">${trazos[n]}</svg>`;

// Los renglones que cambian entre el código inicial y la solución, para señalarlos en el editor.
export function huecos(a,b){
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
// Lo que hay entre la primera línea del archivo y el código que se enseña: la nota de quién lo escribió se quita.
export const limpio=s=>s.replace(/^-- (?:Laboratorio|Solución)[^\n]*\n(?:--[^\n]*\n)*\n?/,'').replace(/\n+$/,'');

const cinta=t=>`<div class="cinta"><i></i><i></i><i></i><span>${t}</span>`;
export const editor=(codigo,num,antes=[],largo=codigo.split('\n').length>34)=>`<div class="ventana">${cinta('Main.hs')}${antes.length?`<button type="button" class="hueco" data-linea="${antes[0][0]}">Ir a la línea ${antes[0][0]}</button>`:''}<button type="button" class="copia">Copiar</button><button type="button" class="baja" title="Un solo archivo, con todo lo necesario para GHC">Descargar</button></div><div class="editor${largo?' largo':''}"><div class="raya" hidden></div><pre aria-hidden="true"><code>${colorear(codigo)}</code></pre><textarea aria-label="Código del programa ${num}. Con Control y Enter se corre, con Escape se sale del editor" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off" rows="${codigo.split('\n').length+1}">\n${esc(codigo)}</textarea></div></div>`;
export const consola=(id,pruebas=[])=>`<div class="ventana consola">${cinta('ghci')}</div><pre class="salida" role="status"></pre><form class="consulta"><label for="q-${id}">ghci&gt;</label><input id="q-${id}" type="text" spellcheck="false" autocapitalize="off" autocomplete="off" placeholder="una expresión de Haskell"><button type="submit" aria-label="Evaluar la expresión">${icono('der')}</button></form>${pruebas.length?`<div class="pruebas">${pruebas.map(p=>`<button type="button" class="prueba">${esc(p)}</button>`).join('')}</div>`:''}</div>`;
export const acciones=conSolucion=>`<div class="acciones"><button type="button" class="boton correr">${icono('play')}Correr</button><button type="button" class="linea-boton alto" hidden>${icono('alto')}Detener</button>${conSolucion?'<button type="button" class="linea-boton ver" aria-pressed="false">Ver solución</button>':''}<button type="button" class="linea-boton otra">Restablecer</button><span class="estado" role="status"></span></div>`;
export const buscada=(esperado,abierta,[que,bien]=['La salida que buscamos','Tu programa da la salida correcta.'])=>`<details class="meta-salida"${abierta?' open':''}><summary>${icono('abajo','baja-icono')}${que}</summary><pre>${esc(esperado)}</pre></details>
<p class="logro" hidden>${icono('check')}${bien}</p>`;
// Los módulos que un programa puede importar, y lo que la página necesita para correrlos.
export const json=o=>JSON.stringify(o).replaceAll('<','\\u003c');
