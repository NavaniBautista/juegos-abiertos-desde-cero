// El lenguaje [opengame| … |] de Open Game Engine, traducido a Haskell común.
// Cada campo conserva su renglón, así un error del compilador se puede señalar donde se escribió.
//
//   inputs : x ; feedback : s ; operation : g ; outputs : y ; returns : r ;
//      se vuelve   line (\conocido -> x) (g) (\todo -> r)
//
// Lo «conocido» en un renglón son las variables que ya salieron. «todo» incluye también las que
// salen después, porque los pagos se calculan cuando la partida ya terminó.

export class ErrorDeLenguaje extends Error{constructor(mensaje,linea){super(mensaje);this.linea=linea}}
const CAMPOS=['inputs','feedback','operation','outputs','returns','label'];

// Quita comentarios // y {- -} sin mover nada de lugar.
function limpia(t){
 let s='',i=0,cadena=false;
 while(i<t.length){
  const c=t[i],d=t[i+1];
  if(cadena){s+=c;if(c==='\\'){s+=d??'';i++}else if(c==='"')cadena=false;i++}
  else if(c==='"'){cadena=true;s+=c;i++}
  else if(c==='/'&&d==='/'){while(i<t.length&&t[i]!=='\n'){s+=' ';i++}}
  else if(c==='{'&&d==='-'){let n=0;do{if(t[i]==='{'&&t[i+1]==='-'){n++;s+='  ';i+=2}else if(t[i]==='-'&&t[i+1]==='}'){n--;s+='  ';i+=2}else{s+=t[i]==='\n'?'\n':' ';i++}}while(n&&i<t.length)}
  else{s+=c;i++}
 }
 return s;
}
// Parte por un separador que no esté dentro de paréntesis, corchetes, llaves o comillas.
function parte(t,sep){
 const piezas=[];let n=0,ini=0,cadena=false;
 for(let i=0;i<t.length;i++){
  const c=t[i];
  if(cadena){if(c==='\\')i++;else if(c==='"')cadena=false;continue}
  if(c==='"')cadena=true;
  else if('([{'.includes(c))n++;
  else if(')]}'.includes(c))n--;
  else if(c===sep&&!n){piezas.push([ini,t.slice(ini,i)]);ini=i+1}
 }
 piezas.push([ini,t.slice(ini)]);return piezas;
}
const lista=t=>{const p=parte(t,',').map(x=>x[1].trim());return p.length===1&&!p[0]?[]:p};
const tupla=xs=>xs.length===1?xs[0]:'('+xs.join(', ')+')';

function lee(cuerpo,fila0){
 const t=limpia(cuerpo),fila=i=>fila0+(t.slice(0,i).match(/\n/g)||[]).length;
 // Los separadores :---: dividen los bordes del interior.
 const zonas=[];let ini=0;
 for(const m of t.matchAll(/:-+:/g)){zonas.push([ini,t.slice(ini,m.index)]);ini=m.index+m[0].length}
 zonas.push([ini,t.slice(ini)]);
 if(zonas.length>3)throw new ErrorDeLenguaje('Un bloque lleva a lo más dos separadores :---:. Aquí hay '+(zonas.length-1)+'.',fila(zonas[3][0]));
 const campos=([desde,z])=>{
  const out=[];
  for(const [i,crudo] of parte(z,';')){
   if(!crudo.trim())continue;
   const m=/^\s*([A-Za-z_]\w*)\s*:(?![:=])/.exec(crudo),donde=desde+i+crudo.search(/\S/);
   if(!m||!CAMPOS.includes(m[1]))throw new ErrorDeLenguaje(m?`«${m[1]}» no es un campo. Los campos son inputs, feedback, operation, outputs y returns.`:/--/.test(crudo)?'Aquí adentro los comentarios empiezan con //.':`No entiendo «${crudo.trim().split('\n')[0].slice(0,40)}». Revisa si falta un punto y coma antes.`,fila(donde));
   // Un campo que se tragó al siguiente delata un punto y coma faltante.
   const resto=crudo.slice(m[0].length),k=CAMPOS.map(c=>resto.search(new RegExp('(^|\\n)\\s*'+c+'\\s*:(?!:)'))).filter(x=>x>=0);
   if(k.length)throw new ErrorDeLenguaje(`Falta un punto y coma al final de «${m[1]}».`,fila(donde));
   out.push({campo:m[1],texto:resto.replace(/\s+$/,''),fila:fila(donde+m[0].trimStart().length)});
  }
  return out;
 };
 let borde={},salida={},medio;
 const bordes=(z,a,b)=>{const o={};for(const c of campos(z)){if(c.campo!==a&&c.campo!==b)throw new ErrorDeLenguaje(`En ese borde solo van «${a}» y «${b}».`,c.fila);o[c.campo]=c}return o};
 if(zonas.length===3){borde=bordes(zonas[0],'inputs','feedback');medio=zonas[1];salida=bordes(zonas[2],'outputs','returns')}
 else if(zonas.length===2){
  const a=campos(zonas[0]);
  if(a.some(c=>c.campo==='operation')){medio=zonas[0];salida=bordes(zonas[1],'outputs','returns')}
  else{borde=bordes(zonas[0],'inputs','feedback');medio=zonas[1]}
 }else medio=zonas[0];
 const lineas=[];let l=null;
 for(const c of campos(medio)){
  const orden=CAMPOS.indexOf(c.campo);
  if(c.campo==='label')continue;
  if(!l||orden<=l.orden){l={orden:-1};lineas.push(l)}
  l[c.campo]=c;l.orden=orden;
 }
 for(const l of lineas)if(!l.operation)throw new ErrorDeLenguaje('A este renglón le falta «operation».',Object.values(l).find(x=>x?.fila)?.fila??fila0);
 if(!lineas.length)throw new ErrorDeLenguaje('El bloque está vacío. Necesita al menos una «operation».',fila0);
 return {borde,lineas,salida};
}

function escribe({borde,lineas,salida},fila0,sangria){
 const v=c=>c?lista(c.texto.replace(/\s*\n\s*/g,' ')):[],bruto=c=>{if(!c||!c.texto.trim())return '()';return lista(c.texto).length>1?'('+c.texto.trim()+')':c.texto.trim()};
 const cov=[tupla(v(borde.inputs))];for(const l of lineas)cov.push(`(${cov.at(-1)}, ${tupla(v(l.outputs))})`);
 const con=[];con[lineas.length]=`(${cov.at(-1)}, ${tupla(v(salida.returns))})`;
 for(let i=lineas.length;i>0;i--)con[i-1]=`(${con[i]}, ${tupla(v(lineas[i-1].feedback))})`;
 let s='(',f=fila0;
 const pon=(t,fila)=>{while(fila>f){s+='\n'+' '.repeat(sangria);f++}const r=t.split('\n');s+=r.map((x,i)=>i?' '.repeat(sangria)+x.trim():x).join('\n');f+=r.length-1};
 pon(`opens (\\${con[0]} -> ${bruto(borde.feedback)})`,borde.feedback?.texto.trim()?borde.feedback.fila:fila0);
 lineas.forEach((l,i)=>{
  pon(` >>> line (\\${cov[i]} -> `,l.inputs?.fila??l.operation.fila);pon(bruto(l.inputs)+')',l.inputs?.fila??f);
  pon(' (',l.operation.fila);pon(bruto(l.operation)+')',l.operation.fila);
  pon(` (\\${con[i+1]} -> `,l.returns?.texto.trim()?l.returns.fila:f);pon(bruto(l.returns)+')',f);
 });
 pon(` >>> closes (\\${cov.at(-1)} -> ${bruto(salida.outputs)}))`,salida.outputs?.fila??f);
 return [s,f];
}

// Traduce todos los bloques de un programa. El número de renglones no cambia.
// Los módulos sueltos del motor original no hacen falta: OpenGames ya trae todas las piezas.
export function expande(codigo){
 codigo=codigo.replace(/^\{-# LANGUAGE [^\n]*\b(?:QuasiQuotes|TemplateHaskell|DataKinds)\b[^\n]*#-\}/gm,'').replace(/^import OpenGames\.[^\n]*/gm,'');
 let s='',i=0;
 for(;;){
  const a=codigo.indexOf('[opengame|',i);
  if(a<0)return s+codigo.slice(i);
  const b=codigo.indexOf('|]',a);
  const fila=(codigo.slice(0,a).match(/\n/g)||[]).length+1;
  if(b<0)throw new ErrorDeLenguaje('El bloque [opengame| no se cierra con |].',fila);
  const cuerpo=codigo.slice(a+10,b),total=(cuerpo.match(/\n/g)||[]).length,col=a-codigo.lastIndexOf('\n',a-1);
  const [t,f]=escribe(lee(cuerpo,fila),fila,col+1);
  s+=codigo.slice(i,a)+t+('\n'+' '.repeat(col+1)).repeat(Math.max(0,fila+total-f));
  i=b+2;
 }
}
