// Pasa un dibujo al siguiente tocando solo lo que cambió. Las figuras escriben su SVG completo en cada cuadro. Aquí se
// comparan los dos textos, pieza por pieza, y el navegador nada más se entera de lo que de veras se movió.
const ETIQUETA=/<(\/?)([\w:-]+)([^>]*?)(\/?)>/g,ATRIBUTO=/([\w:-]+)="([^"]*)"/g;
const arboles=new WeakMap();
let molde=null;

// Las piezas de primer nivel de un trozo de SVG. Lo escribe dibujo.js, así que siempre viene bien formado.
export function trocea(s){
 const r=[],e=new RegExp(ETIQUETA);let hondo=0,ini=0,fin=0,dentro=0,q='',at='',m;
 while((m=e.exec(s))){
  if(m[1]){if(!--hondo){fin=e.lastIndex;r.push({q,at,todo:s.slice(ini,fin),dentro:s.slice(dentro,m.index),hijos:null,nodo:null})}continue}
  if(!hondo){
   if(m.index>fin)r.push({q:'',at:'',todo:s.slice(fin,m.index),dentro:'',hijos:null,nodo:null});
   ini=m.index;q=m[2];at=m[3];dentro=e.lastIndex;
   if(m[4]){fin=dentro;r.push({q,at,todo:m[0],dentro:'',hijos:null,nodo:null});continue}
  }
  if(!m[4])hondo++;
 }
 if(fin<s.length)r.push({q:'',at:'',todo:s.slice(fin),dentro:'',hijos:null,nodo:null});
 return r;
}
const llano=s=>s.includes('&')?s.replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&quot;','"').replaceAll('&amp;','&'):s;
const hijosDe=(v,caja)=>{if(!v.hijos){v.hijos=trocea(v.dentro);let n=caja.firstChild;for(const h of v.hijos){h.nodo=n;n=n?.nextSibling}}return v.hijos};
const crea=t=>{molde??=document.createElementNS('http://www.w3.org/2000/svg','svg');molde.innerHTML=t;return molde.firstChild};
// Dos piezas se parecen si solo cambian sus números.
const firma=p=>p.firma??=p.q+p.at.replace(/[-\d.]+/g,'')+p.dentro.slice(0,360).replace(/[-\d.]+/g,'');

function atributos(nodo,antes,ahora){
 const v=new Map(Array.from(antes.matchAll(ATRIBUTO),m=>[m[1],m[2]]));
 for(const [,k,x] of ahora.matchAll(ATRIBUTO)){if(v.get(k)!==x)nodo.setAttributeNS(k.startsWith('xml:')?'http://www.w3.org/XML/1998/namespace':null,k,llano(x));v.delete(k)}
 for(const k of v.keys())nodo.removeAttribute(k);
}
function pieza(v,n){
 const nodo=n.nodo=v.nodo;
 if(v.todo===n.todo){n.hijos=v.hijos;return}
 if(!n.q){nodo.data=llano(n.todo);return}
 if(v.at!==n.at)atributos(nodo,v.at,n.at);
 if(v.dentro!==n.dentro)hermanos(nodo,v,n);else n.hijos=v.hijos;
}
// Con quién va cada pieza nueva. Si apareció o se fue alguna, se busca el acomodo en el que más piezas se parecen.
function parejas(a,b){
 if(a.length===b.length&&a.every((x,i)=>x.q===b[i].q))return b.map((_,i)=>i);
 const A=a.length,B=b.length,t=Array.from({length:A+1},()=>new Int32Array(B+1));
 const vale=(i,j)=>a[i].q!==b[j].q?0:firma(a[i])===firma(b[j])?5:1;
 for(let i=A-1;i>=0;i--)for(let j=B-1;j>=0;j--){const w=vale(i,j);t[i][j]=Math.max(t[i+1][j],t[i][j+1],w?w+t[i+1][j+1]:0)}
 const r=new Array(B).fill(-1);
 for(let i=0,j=0;i<A&&j<B;){const w=vale(i,j);if(w&&t[i][j]===w+t[i+1][j+1]){r[j++]=i++}else if(t[i][j]===t[i+1][j])i++;else j++}
 return r;
}
function hermanos(caja,v,n){
 const a=hijosDe(v,caja),b=n.hijos=trocea(n.dentro);let i=0,x=a.length,y=b.length;
 while(i<x&&i<y&&a[i].todo===b[i].todo)pieza(a[i],b[i++]);
 while(x>i&&y>i&&a[x-1].todo===b[y-1].todo)pieza(a[--x],b[--y]);
 if(i===x&&i===y)return;
 const p=a.slice(i,x),q=b.slice(i,y),con=parejas(p,q);let sigue=x<a.length?a[x].nodo:null;
 const quedan=new Set(con);
 for(const [j,h] of p.entries())if(!quedan.has(j))h.nodo.remove();
 for(let j=q.length-1;j>=0;j--){
  const h=q[j];
  if(con[j]>=0)pieza(p[con[j]],h);else caja.insertBefore(h.nodo=crea(h.todo),sigue);
  sigue=h.nodo;
 }
}
// Pone en caja el dibujo svg. antes: el texto con el que se construyó lo que ya tiene adentro, si se sabe cuál fue.
export function cose(caja,svg,antes){
 const n={q:'·',at:'',todo:svg,dentro:svg,hijos:null,nodo:caja},v=arboles.get(caja)||(antes===undefined?null:{q:'·',at:'',todo:antes,dentro:antes,hijos:null,nodo:caja});
 if(v)pieza(v,n);else caja.innerHTML=svg;
 arboles.set(caja,n);
}
