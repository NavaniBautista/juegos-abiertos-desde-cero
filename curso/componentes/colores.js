// Colores del código. Las variables p q x s y r z t llevan el color del cable de su tipo, igual que en el LaTeX.
const CLAVES=new Set('case class data deriving do else if import in infixl infixr infix instance let module newtype of then type where qualified hiding as'.split(' '));
const limpia=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const FICHAS=/(\{-[\s\S]*?(?:-\}|$)|--[^\n]*)|("(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])')|([A-Z][\w']*)|([a-zñáéíóú_][\wñáéíóú']*)|(\d+(?:\.\d+)?)|([^\s\w"']+|\s+|.)/gu;
// Dentro de [opengame| |] cada campo lleva el color de su cable: inputs X, feedback S, outputs Y, returns R.
const CABLES={inputs:'x',feedback:'s',outputs:'y',returns:'r',operation:'o'};
const bloque=src=>src.replace(/(\/\/[^\n]*)|(:-+:)|\b(inputs|feedback|operation|outputs|returns)(?=\s*:(?![:-]))|((?:(?!\/\/|:-+:|\b(?:inputs|feedback|operation|outputs|returns)\s*:(?![:-]))[\s\S])+)/g,(t,nota,borde,campo,resto)=>nota?`<i>${limpia(nota)}</i>`:borde?`<i>${borde}</i>`:campo?`<b class="c${CABLES[campo]}">${campo}</b>`:trozo(resto));
export const colorear=src=>src.split(/(\[opengame\|[\s\S]*?(?:\|\]|$))/).map(t=>t.startsWith('[opengame|')?`<em>[opengame|</em>${bloque(t.slice(10).replace(/\|\]$/,''))}${t.endsWith('|]')?'<em>|]</em>':''}`:trozo(t)).join('');
function trozo(src){
 let s='';
 for(const [todo,nota,cadena,tipo,nombre] of src.matchAll(FICHAS)){
  const t=limpia(todo);
  if(nota)s+=`<i>${t}</i>`;
  else if(cadena)s+=`<s>${t}</s>`;
  else if(tipo)s+=`<b>${t}</b>`;
  else if(nombre)s+=CLAVES.has(todo)?`<em>${t}</em>`:/^[pqxsyrzt]('*|\d)$/.test(todo)?`<u class="k${todo[0]}">${t}</u>`:t;
  else s+=t;
 }
 return s;
}
// Ventana quieta. activa: renglones encendidos (desde 1). notas: {renglón: texto al margen}.
export function ventana(src,{titulo='Haskell',activa=[],tenue=false,notas={}}={}){
 const filas=colorear(src).split('\n').map((l,i)=>`<span class="fila${activa.includes(i+1)?' activa':''}">${l||' '}${notas[i+1]?`<small>${notas[i+1]}</small>`:''}</span>`).join('');
 return `<div class="ventana${tenue&&activa.length?' tenue':''}"><div class="cinta"><i></i><i></i><i></i><span>${titulo}</span></div><pre><code>${filas}</code></pre></div>`;
}
