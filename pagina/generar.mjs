// Lee pagina/pagina.html y escribe docs/index.html y docs/js/pagina.js. No usa la red ni paquetes.
//   $…$ y $$…$$     fórmulas, con los comandos de la presentación. $6 seguido de espacio o puntuación es un precio.
//   `código`        Haskell, con los colores de los cables
//   <enunciado tipo id titulo>   un cuadro de color: def definición, prop proposición, ope operación, res resultado, ojo advertencia
//   [[id]]          el nombre de un enunciado, con su enlace
//   <arte/>         el dibujo del muro, en su primer cuadro
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {empaca} from '../curso/empacar.mjs';
import {mates,junta,esc} from '../curso/marcado.mjs';
import {colorear,ventana} from '../curso/componentes/colores.js';
import {fondo,frente,VACIA,HABLA} from '../curso/componentes/juega.js';
import {figuras} from './componentes/figuras.js';
import {estados} from './componentes/muro.js';

process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const SITIO='https://navanibautista.github.io/juegos-abiertos-desde-cero/',REPO='https://github.com/NavaniBautista/juegos-abiertos-desde-cero',docs='../docs/';
const lee=f=>readFileSync(f,'utf8'),sello=t=>createHash('sha256').update(t).digest('hex').slice(0,8);
const llano=s=>s.replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&amp;','&').replaceAll('&nbsp;',' ');
const trazo=(n,d)=>`<svg class="icono ${n}" viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true">${d}</svg>`;
const piezas={sitio:SITIO,repo:REPO,
 luna:trazo('luna','<path d="M20 14.2A8.3 8.3 0 0 1 9.8 4 8.3 8.3 0 1 0 20 14.2z"/>'),
 sol:trazo('sol','<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.4m0 14.2v2.4M2.5 12h2.4m14.2 0h2.4M5.3 5.3 7 7m10 10 1.7 1.7m0-13.4L17 7M7 17l-1.7 1.7"/>')};

// ---------- Texto ----------
const marca=n=>`<span class="marca">${n}</span>`;
function texto(t){
 if(!/[$`❶❷❸]/.test(t))return t;
 return t.replace(/\$(\d[\d,.]*\d|\d)(?=[\s.,;:)?!]|$)/g,'\uE000$1')
  .replace(/\$\$([^$]+)\$\$/g,(_,m)=>`<div class="formula">${mates(llano(m),true)}</div>`)
  .replace(/([(¿¡«]*)\$([^$]+)\$([.,;:?!)»]*)/g,(_,a,m,b)=>junta(a,mates(llano(m)),b))
  .replace(/`([^`]+)`/g,(_,c)=>`<code>${colorear(llano(c))}</code>`)
  .replace(/([(¿¡«]*)([❶❷❸])([.,;:?!)»]*)/g,(_,a,c,b)=>junta(a,marca('❶❷❸'.indexOf(c)+1),b))
  .replaceAll('\uE000','$');
}
// ---------- Enunciados ----------
const NOMBRE={def:'Definición',prop:'Proposición'},cuentas={},nombres={};
function enunciados(s){
 return s.replace(/<enunciado ([^>]*)>([\s\S]*?)<\/enunciado>/g,(_,at,dentro)=>{
  const {tipo,id,titulo}=Object.fromEntries([...at.matchAll(/(\w+)="([^"]*)"/g)].map(m=>[m[1],m[2]])),clase=NOMBRE[tipo]||(tipo==='ope'?'Definición':'');
  if(!titulo)throw Error('Falta el título de un enunciado: '+at);
  let nombre=titulo;
  if(clase){cuentas[clase]=(cuentas[clase]||0)+1;nombre=`${clase} ${cuentas[clase]}`;if(!id)throw Error('Falta el id de '+titulo);if(nombres[id])throw Error('Enunciado repetido '+id);nombres[id]=nombre}
  const ancla=id?` id="${id}"`:'';
  if(tipo==='ope')return `<div class="cuadro ope"${ancla}><h3>${nombre}. ${titulo}</h3>${dentro}</div>`;
  if(!dentro.startsWith('<p>'))throw Error('El enunciado de '+titulo+' debe empezar con un párrafo');
  return `<div class="cuadro ${tipo}"${ancla}><p><b>${clase?`${nombre} (${titulo}).`:titulo+'.'}</b> ${dentro.slice(3)}</div>`;
 });
}
// ---------- La página ----------
let s=lee('pagina.html');
for(const [k,v] of Object.entries(piezas))s=s.replaceAll(`{{${k}}}`,v);
s=s.replace(/(<section class="(?:portada|escena)"[^>]*data-figura="(\w+)"[^>]*>)([\s\S]*?)(?=<\/section>)/g,(_,abre,n,dentro)=>{
 const f=figuras[n];if(!f)throw Error('No hay un muro que se llame '+n);
 const pasos=(dentro.match(/<div class="paso"/g)||[]).length;if(pasos&&pasos!==f.pasos.length)throw Error(`El muro ${n} tiene ${f.pasos.length} pasos y el texto ${pasos}`);
 return abre+dentro.replace('<arte/>',()=>`<svg viewBox="0 0 1000 1000"${f.lado?` preserveAspectRatio="${f.lado}"`:''} role="img" aria-label="${esc(f.alt)}">${f.defs?`<defs>${f.defs}</defs>`:''}<g class="arte">${f.dibuja(estados(f)[0])}</g></svg>`);
});
s=s.replace('<cuartos/>',()=>`<div class="sala" role="img" aria-label="Dos cuartos separados. En el del jugador 1 hay una chica de coletas turquesa. En el del jugador 2, un hombre de lentes redondos que fuma."><div class="fondo">${fondo(VACIA)}</div><div class="frente">${frente(VACIA,HABLA.usted.nombres)}</div></div>`);
s=s.replace(/<codigo en="(\d+)" titulo="([^"]+)">([\s\S]*?)<\/codigo>/g,(_,n,t,c)=>`<div class="tablilla" data-ver="${n}">${ventana(llano(c),{titulo:t})}</div>`);
s=enunciados(s);
s=s.replace(/\[\[([\w-]+)\]\]/g,(_,id)=>{if(!nombres[id])throw Error('No existe el enunciado '+id);return `<a href="#${id}">${nombres[id].replace(/^./,c=>c.toLowerCase())}</a>`});
// Se traduce el texto que está entre etiquetas. Los guiones, los dibujos y el código ya escrito se quedan como están.
s=s.split(/(<(?:script|style|pre|svg|title)\b[\s\S]*?<\/(?:script|style|pre|svg|title)>)/).map((x,i)=>i%2?x:x.split(/(<[^>]+>)/).map((y,j)=>j%2?y:texto(y)).join('')).join('');
for(const [,id] of s.matchAll(/href="#([^"]+)"/g))if(!s.includes(` id="${id}"`))throw Error('Falta #'+id);

mkdirSync(docs+'js',{recursive:true});
const guion=empaca('pagina/componentes/pagina.js');writeFileSync(docs+'js/pagina.js',guion);
s=s.replace(/(src|href)="\.\/((?:js|css)\/[\w.-]+\.(?:js|css))"/g,(_,a,f)=>f.includes('katex')?`${a}="./${f}"`:`${a}="./${f}?v=${sello(lee(docs+f))}"`);
writeFileSync(docs+'index.html',s);
console.log(`${(s.match(/<div class="paso"/g)||[]).length} pasos en ${Object.keys(figuras).length} muros, ${Object.keys(nombres).length} enunciados numerados. index.html pesa ${Math.round(s.length/1024)} KB.`);
