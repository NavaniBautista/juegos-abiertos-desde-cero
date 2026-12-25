// Texto sencillo a HTML. Las fórmulas usan los mismos comandos que el LaTeX de la presentación.
import katex from './herramientas/katex.mjs';
import {colorear} from './componentes/colores.js';

export const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const c=(t,b)=>`\\htmlClass{t${t}}{${b}}`;
const macros={'\\fget':'\\mathsf{get}','\\fput':'\\mathsf{put}','\\sym':'\\mathsf{sym}','\\idm':'\\mathsf{id}','\\uno':'\\mathbf{1}','\\seq':'\\mathbin{;}','\\argmax':'\\operatorname*{arg\\,max}',
 '\\lens':'\\begin{pmatrix}#1\\\\#2\\end{pmatrix}','\\slens':'\\bigl(\\begin{smallmatrix}#1\\\\#2\\end{smallmatrix}\\bigr)',
 '\\cA':'\\mathscr{A}','\\cD':'\\mathscr{D}','\\cB':'\\mathscr{B}','\\cC':'\\mathscr{C}','\\cF':'\\mathscr{F}','\\cE':'\\mathscr{E}','\\cG':'\\mathscr{G}','\\cH':'\\mathscr{H}','\\cS':'\\mathscr{S}','\\R':'\\mathbb{R}','\\Pow':'\\mathcal{P}','\\cn':'\\text{callar}','\\cf':'\\text{confesar}','\\eps':'\\varepsilon','\\mk':'\\htmlClass{marca}{\\text{#1}}'};
for(const T of 'PQXSYRZT'){
 macros['\\t'+T]=c(T,T);macros['\\t'+T+'p']=c(T,T+"'");
 const v=T.toLowerCase();macros['\\'+v+'v']=c(T,v);macros['\\'+v+'vp']=c(T,v+"'");
}
export const mates=(t,displayMode=false)=>{
 try{return katex.renderToString(t,{throwOnError:true,displayMode,macros:{...macros},trust:x=>x.command==='\\htmlClass',strict:k=>k==='htmlExtension'?'ignore':'error',output:'htmlAndMathml'})}
 catch(e){console.error('Revisa la fórmula:',t);throw e}
};
// El navegador puede partir el renglón entre una fórmula y el punto que la sigue. Por eso los signos van en el mismo trozo
// que su fórmula o que su número de paso. Una fórmula larga sí se parte, pero solo donde KaTeX la divide.
export const junta=(abre,x,cierra)=>abre||cierra?`<span class="junto">${abre}${x.replaceAll('</span><span class="base">','</span><wbr><span class="base">')}${cierra}</span>`:x;
const llano=s=>esc(s).replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/\*([^*]+)\*/g,'<em>$1</em>').replace(/([(¿¡«]*)([❶❷❸])([.,;:?!)»]*)/g,(_,a,c,b)=>junta(a,`<span class="marca">${'❶❷❸'.indexOf(c)+1}</span>`,b))
 .replace(/\[([^\]]+)\]\((#[\w.-]+|\.\/[\w./#=-]+|https:\/\/[^)\s]+)\)/g,(_,t,u)=>`<a href="${u}"${u.startsWith('#')?'':' rel="noopener"'}>${t}</a>`);
// «$6 la taza» es un precio, no una fórmula: un número seguido de espacio o puntuación.
const precios=s=>s.replace(/\$(\d+)(?=[\s,.;:)?]|$)/g,'\uE000$1');
export const formulas=(s,signo)=>s.replace(signo==='$$'?/([(¿¡«]*)\$\$([^$]+)\$\$([.,;:?!)»]*)/g:/^([(¿¡«]*)\$([^$]+)\$([.,;:?!)»]*)$/,(_,a,m,b)=>junta(a,mates(m),b));
export const fmt=s=>precios(s).split(/([(¿¡«]*\$[^$]+\$[.,;:?!)»]*|`[^`]+`)/g).map((p,i)=>i%2===0?llano(p):p[0]==='`'?`<code>${colorear(p.slice(1,-1))}</code>`:formulas(p)).join('').replaceAll('\uE000','$');
export const ecuacion=s=>`<div class="ecuacion"><div class="formula">${mates(s,true)}</div></div>`;

// Lectura en voz alta de fórmulas cortas.
const dice=[[/\\t([PQXSYRZT])p/g,' $1 prima '],[/\\t([PQXSYRZT])/g,' $1 '],[/\\([pqxsyrzt])vp/g,' $1 prima '],[/\\([pqxsyrzt])v/g,' $1 '],[/\\fget/g,' get '],[/\\fput/g,' put '],[/\\seq/g,' y luego '],[/\\c([ABCFS])/g,' $1 '],[/\\times/g,' por '],[/\\to/g,' hacia '],[/\\eps/g,' épsilon '],[/\\argmax/g,' argumento máximo '],[/\\uno/g,' uno '],[/\\ast/g,' asterisco '],[/\\text\{([^}]*)\}/g,' $1 '],[/\\cn/g,' callar '],[/\\cf/g,' confesar '],[/\\otimes/g,' por '],[/\\in(?![a-z])/g,' en '],[/\\ge(?![a-z])/g,' mayor o igual que '],[/\\le(?![a-z])/g,' menor o igual que '],[/\\cdot/g,' por '],[/\\[a-zA-Z]+|\\[,;! ]/g,' '],[/[{}$^_]/g,' '],[/=/g,' igual a '],[/(^|[\s(])[-−](?=[\s\d(])/g,'$1 menos '],[/>/g,' mayor que '],[/</g,' menor que ']];
const signos=[[/>>>>/g,' en secuencia '],[/####/g,' en paralelo '],[/->/g,' flecha '],[/::/g,' de tipo '],[/→/g,' hacia '],[/−(?=\d|\$)/g,'menos ']];
export const voz=s=>precios(s).replace(/[❶❷❸]/g,c=>'paso '+('❶❷❸'.indexOf(c)+1)).replace(/\uE000(\d+)/g,'$1 pesos').replace(/\$([^$]+)\$/g,(_,m)=>dice.reduce((t,[a,b])=>t.replace(a,b),m)).replace(/`([^`]+)`/g,(_,m)=>signos.reduce((t,[a,b])=>t.replace(a,b),m)).replace(/\*+/g,'').replace(/\[([^\]]+)\]\([^)]+\)/g,'$1').replace(/−(?=\d|\$)/g,'menos ').replace(/\s+([,.;:?])/g,'$1').replace(/\s+/g,' ').trim();
