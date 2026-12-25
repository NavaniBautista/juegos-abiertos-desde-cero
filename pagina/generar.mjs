// Lee pagina/pagina.html y escribe docs/index.html y docs/js/pagina.js. No usa la red ni paquetes.
//   $…$ y $$…$$     fórmulas, con los comandos de la presentación. $6 seguido de espacio o puntuación es un precio.
//   `código`        Haskell, con los colores de los cables
//   <enunciado tipo id titulo>   un cuadro de color: def definición, prop proposición, ope operación, res resultado, ojo advertencia
//   [[id]]          el nombre de un enunciado, con su enlace
//   <arte/>         el dibujo del muro, en su primer cuadro
//   <programa id>   un programa de programas/ o de modelos/, con su editor y su consola
//   <demostraciones titulo><demostracion de c>…</demostracion>…</demostraciones>   una por proposición, con su enunciado al lado
//   <programas id titulo><caso id nombre c pruebas>…</caso>…</programas>   varios programas que se eligen con una losa
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {empaca} from '../curso/empacar.mjs';
import {mates,junta,esc} from '../curso/marcado.mjs';
import {icono,editor,consola,acciones,buscada,json} from '../curso/programa.mjs';
import {colorear,ventana} from '../curso/componentes/colores.js';
import {fondo,frente,VACIA,HABLA} from '../curso/componentes/juega.js';
import {figuras} from './componentes/figuras.js';
import {estados} from './componentes/muro.js';
import {modulos} from './modulos.mjs';

process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const SITIO='https://navanibautista.github.io/juegos-abiertos-desde-cero/',REPO='https://github.com/NavaniBautista/juegos-abiertos-desde-cero',docs='../docs/';
const lee=f=>readFileSync(f,'utf8'),sello=t=>createHash('sha256').update(t).digest('hex').slice(0,8);
const llano=s=>s.replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&amp;','&').replaceAll('&nbsp;',' ');
const piezas={sitio:SITIO,repo:REPO,luna:icono('luna'),sol:icono('sol')};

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
// Lo que dice la voz está escrito junto a cada paso, pero la página solo necesita las grabaciones.
{const mudos=[...s.matchAll(/<(?:section class="portada"|div class="paso")[^>]*>/g)].filter(m=>!/ data-voz="[^"]+"/.test(m[0]));if(mudos.length)throw Error('Falta escribir lo que dice la voz en '+mudos.length+' pasos')}
{const v=existsSync('voz.json')?JSON.parse(lee('voz.json')):{},t=[...s.matchAll(/<section class="(?:portada|escena)"[^>]*data-figura="(\w+)"[\s\S]*?<\/section>/g)].flatMap(m=>[...m[0].matchAll(/ data-voz="([^"]*)"/g)].map((x,i)=>[m[1]+'-'+i,llano(x[1])])),huella=x=>createHash('sha1').update(x).digest('hex').slice(0,10),viejas=t.filter(([k,x])=>v[k]?.[1]!==huella(x)).map(([k])=>k);
if(viejas.length)console.warn(`Falta grabar la voz de ${viejas.length} pasos: ${viejas.slice(0,8).join(', ')}. Corre pagina/herramientas/narrar.py`)}
s=s.replace(/ data-voz="[^"]*"/g,'');
for(const [k,v] of Object.entries(piezas))s=s.replaceAll(`{{${k}}}`,v);
s=s.replace(/(<section class="(?:portada|escena)"[^>]*data-figura="(\w+)"[^>]*>)([\s\S]*?)(?=<\/section>)/g,(_,abre,n,dentro)=>{
 const f=figuras[n];if(!f)throw Error('No hay un muro que se llame '+n);
 const pasos=(dentro.match(/<div class="paso"/g)||[]).length;if(pasos&&pasos!==f.pasos.length)throw Error(`El muro ${n} tiene ${f.pasos.length} pasos y el texto ${pasos}`);
 return abre+dentro.replace('<arte/>',()=>`<svg viewBox="0 0 1000 1000"${f.lado?` preserveAspectRatio="${f.lado}"`:''} role="img" aria-label="${esc(f.alt)}">${f.defs?`<defs>${f.defs}</defs>`:''}<g class="dibujo">${f.dibuja(estados(f)[0])}</g></svg>`);
});
s=s.replace('<cuartos/>',()=>`<div class="sala" role="img" aria-label="Dos cuartos separados. En el del jugador 1 hay una chica de coletas turquesa. En el del jugador 2, un hombre de lentes redondos que fuma."><div class="fondo">${fondo(VACIA)}</div><div class="frente">${frente(VACIA,HABLA.usted.nombres)}</div></div>`);
s=s.replace(/<codigo en="(\d+)" titulo="([^"]+)">([\s\S]*?)<\/codigo>/g,(_,n,t,c)=>`<div class="tablilla" data-ver="${n}">${ventana(llano(c),{titulo:t})}</div>`);
s=enunciados(s);
// ---------- Demostraciones ----------
// Cada proposición tiene la suya, y ninguna demuestra algo que no esté en la página.
s=s.replace(/<demostraciones titulo="([^"]+)">\s*(<p>[\s\S]*?<\/p>)([\s\S]*?)<\/demostraciones>/,(_,titulo,intro,dentro)=>{
 const v=[...dentro.matchAll(/<demostracion de="([\w-]+)" c="(\w)">([\s\S]*?)<\/demostracion>/g)].map(([,id,c,d])=>{const m=new RegExp(`<div class="cuadro prop" id="${id}">[\\s\\S]*?<\\/div>`).exec(s);if(!m)throw Error('No hay una proposición '+id);return {id,c,d,n:nombres[id].split(' ')[1],t:/\(([^)]+)\)/.exec(m[0])[1],enunciado:m[0].replace(` id="${id}"`,'')}});
 const faltan=[...s.matchAll(/<div class="cuadro prop" id="([\w-]+)"/g)].map(m=>m[1]).filter(id=>!v.some(x=>x.id===id));if(faltan.length)throw Error('Falta demostrar '+faltan.join(', '));
 if(v.some((x,i)=>Number(x.n)!==i+1))throw Error('Las demostraciones no van en el orden de sus proposiciones');
 return `<section class="sigue rigor parada" id="rigor"><h2>${titulo}</h2>${intro}<div class="losas" role="tablist" aria-label="Las proposiciones">${v.map((x,i)=>`<button type="button" role="tab" id="losa-${x.id}" aria-controls="prueba-${x.id}" aria-selected="${!i}"${i?' tabindex="-1"':''} style="--c:var(--m${x.c})${x.c==='P'?';--sobre:#1e2230':''}"><b>${x.n}</b> ${x.t}</button>`).join('')}</div>
${v.map((x,i)=>`<div class="prueba" role="tabpanel" id="prueba-${x.id}" aria-labelledby="losa-${x.id}"${i?' hidden':''}><div>${x.enunciado}<p><a href="#${x.id}">Ir a su figura</a></p></div><div class="texto"><p><em>Demostración.</em> ${x.d.trim().replace(/^<p>/,'')}<i class="fin" aria-label="Queda demostrado"></i></div></div>`).join('\n')}</section>`;
});
s=s.replace(/\[\[([\w-]+)\]\]/g,(_,id)=>{if(!nombres[id])throw Error('No existe el enunciado '+id);return `<a href="#${id}">${nombres[id].replace(/^./,c=>c.toLowerCase())}</a>`});
// ---------- Programas ----------
// Un comentario que cita un enunciado tiene que citar el que es: «Definición 3 (Lente parametrizado)».
const titulos=Object.fromEntries([...s.matchAll(/<b>((?:Definición|Proposición) \d+) \(([^)]+)\)\.<\/b>|<h3>(Definición \d+)\. ([^<$]+)/g)].map(m=>[m[1]||m[3],(m[2]||m[4]).trim()]));
const salidas={...JSON.parse(lee('../curso/contenido/talleres/salidas.json')),...JSON.parse(lee('programas/salidas.json'))},talleres={};let programas=0;
function programa(id,pruebas,dentro,papel=''){
 const codigo=lee([`programas/${id}.hs`,`../modelos/${id}.hs`].find(existsSync)).replace(/\n+$/,''),num=++programas,esperado=salidas[id];if(esperado===undefined)throw Error('Falta la salida de '+id+'. Corre npm run anotar');
 for(const [,cita,titulo] of codigo.matchAll(/^-- ((?:Definición|Proposición) \d+)(?: \(([^)]+)\)|\. ([^.\n]+))/gm))if(!titulos[cita]||titulo&&titulos[cita]!==titulo)throw Error(`${id}.hs cita «${cita}${titulo?` (${titulo})`:''}» y en la página es «${titulos[cita]}»`);
 const renglones=codigo.split('\n').filter(l=>l.trim()&&!/^\s*--|^\{-#|^module /.test(l)).length;
 talleres[id]={solucion:codigo,esperado,archivo:id+'.hs',antes:[],despues:[]};
 return `<section class="programa${papel?'':' parada'}" id="programa-${id}" data-taller="${id}"${papel}><div class="explica">${dentro.trim().replaceAll('{{renglones}}',renglones)}${acciones(false)}
${consola(id,pruebas?llano(pruebas).split(' // '):[])}
${buscada(esperado,false,['La salida esperada','El programa da la salida esperada.'])}</div>
${editor(codigo,num)}</section>`;
}
s=s.replace(/<programa id="([\w-]+)"(?: pruebas="([^"]*)")?>([\s\S]*?)<\/programa>/g,(_,id,pruebas,dentro)=>programa(id,pruebas,dentro));
s=s.replace(/<programas id="([\w-]+)" titulo="([^"]+)">([\s\S]*?)<\/programas>/g,(_,grupo,titulo,dentro)=>{
 const casos=[...dentro.matchAll(/<caso id="([\w-]+)" nombre="([^"]+)" c="(\w)" pruebas="([^"]*)">([\s\S]*?)<\/caso>/g)];if(!casos.length)throw Error('No hay casos en '+grupo);
 return `<section class="programas parada" id="programas-${grupo}"><div class="losas" role="tablist" aria-label="${titulo}">${casos.map(([,id,n,c],i)=>`<button type="button" role="tab" id="losa-${id}" aria-controls="programa-${id}" aria-selected="${!i}"${i?' tabindex="-1"':''} style="--c:var(--m${c})${c==='P'?';--sobre:#1e2230':''}">${n}</button>`).join('')}</div>
${casos.map(([,id,n,,p,d],i)=>programa(id,p,`<h2>${n}</h2>${d}`,` role="tabpanel" aria-labelledby="losa-${id}"${i?' hidden':''}`)).join('\n')}</section>`;
});
const motor=modulos();
s=s.replace('<datos/>',()=>`<script type="application/json" id="datos-talleres">${json(talleres)}</script>
<script type="application/json" id="datos-motor">${json(motor)}</script>
<script type="text/plain" id="obrero">${lee('../curso/componentes/obrero.js').replaceAll('</','<\\/')}</script>`);
// Se traduce el texto que está entre etiquetas. Los guiones, los dibujos y el código ya escrito se quedan como están.
s=s.split(/(<(?:script|style|pre|svg|title|textarea|button type="button" class="prueba")\b[\s\S]*?<\/(?:script|style|pre|svg|title|textarea|button)>)/).map((x,i)=>i%2?x:x.split(/(<[^>]+>)/).map((y,j)=>j%2?y:texto(y)).join('')).join('');
{const mal=/\$\$|<enunciado|<codigo/.exec(s.replace(/<(script|pre|textarea)\b[\s\S]*?<\/\1>/g,''));if(mal)throw Error('Quedó algo sin traducir. En las fórmulas, < se escribe &lt;')}
for(const [,id] of s.matchAll(/href="#([^"]+)"/g))if(!s.includes(` id="${id}"`))throw Error('Falta #'+id);

mkdirSync(docs+'js',{recursive:true});
const guion=empaca('pagina/componentes/pagina.js');writeFileSync(docs+'js/pagina.js',guion);
s=s.replace(/(src|href)="\.\/((?:js|css)\/[\w.-]+\.(?:js|css))"/g,(_,a,f)=>f.includes('katex')?`${a}="./${f}"`:`${a}="./${f}?v=${sello(lee(docs+f))}"`);
writeFileSync(docs+'index.html',s);
console.log(`${(s.match(/<div class="paso"/g)||[]).length} pasos en ${Object.keys(figuras).length} muros, ${Object.keys(nombres).length} enunciados numerados. index.html pesa ${Math.round(s.length/1024)} KB.`);
