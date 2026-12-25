// Los dos personajes de «Juega primero», en movimiento. No se vuelven a dibujar: cada imagen se pone sobre una malla y
// la malla se dobla un poco. Así respiran, mueven la cabeza, el pelo llega tarde a cada gesto y el humo sube ondulando.
// Si el navegador no tiene WebGL 2 o la página se abrió desde el disco, se quedan las imágenes que ya trae la página.
import {SITIO,entre} from './dibujo.js';

export const COLUMNAS=30,RENGLONES=26;
const GRADO=Math.PI/180,ANCHO=COLUMNAS+1,PARTES=['cabeza','suelto','humo','hombros','pecho'];

// ---------- La malla ----------
// g dice qué imagen es, dónde se pone y cuánto se mueve cada una de sus partes (GENTE, en juega.js). Devuelve los lugares
// de sus puntos y la función que los acomoda para un gesto P. t: segundos a la vista. dt: los que pasaron desde el anterior.
export function cuerpo(g){
 const {x:x0,y:y0,k,pie,suelo,cuello:[nx,ny]}=g,puntos=[],lugar=new Float32Array(2*ANCHO*(RENGLONES+1));
 for(let j=0;j<=RENGLONES;j++)for(let i=0;i<=COLUMNAS;i++){const x=i/COLUMNAS*g.mide[0],y=j/RENGLONES*g.mide[1];puntos.push({x,y,...g.partes(x,y)})}
 // Entre una parte que se mueve y otra que no, la imagen se estira. Los pesos se promedian con los de los vecinos para
 // que el cambio sea gradual: si es muy brusco, la malla se dobla sobre sí misma y se nota un corte.
 for(let v=0;v<3;v++)for(const q of PARTES){
  const de=puntos.map(p=>p[q]);
  puntos.forEach((p,n)=>{const i=n%ANCHO,j=(n-i)/ANCHO;let s=0,m=0;for(let b=Math.max(0,j-1);b<=Math.min(RENGLONES,j+1);b++)for(let a=Math.max(0,i-1);a<=Math.min(COLUMNAS,i+1);a++){s+=de[b*ANCHO+a];m++}p[q]=s/m});
 }
 // Lo suelto va atado a la cabeza con un resorte: se queda atrás, la alcanza y se pasa un poco.
 let r=null;
 function arrastra(x,y,dt){
  r??={x,y,vx:0,vy:0};const h=dt/4;
  for(let n=0;n<4;n++){r.vx+=((x-r.x)*95-r.vx*8)*h;r.vy+=((y-r.y)*95-r.vy*8)*h;r.x+=r.vx*h;r.y+=r.vy*h}
  return [entre(r.x-x,-26,26),entre(r.y-y,-20,20)];
 }
 return {lugar,mueve(P,t,dt){
  const aire=(1-Math.cos(t*g.ritmo))/2,a=(P.cabeza+g.vaiven*Math.sin(t*.8+g.ritmo))*GRADO,co=Math.cos(a)-1,se=Math.sin(a);
  const [lx,ly]=arrastra(P.x/k+P.gira+se*120,P.y/k+P.baja,dt),q=P.ladea*GRADO,cq=Math.cos(q)*P.crece,sq=Math.sin(q)*P.crece;
  for(const [i,{x,y,cabeza,suelto,humo,hombros,pecho}] of puntos.entries()){
   let dx=pecho*aire+cabeza*(co*(x-nx)-se*(y-ny)+P.gira),dy=-g.respira*aire*hombros+cabeza*(se*(x-nx)+co*(y-ny)+P.baja);
   if(suelto){dx+=suelto*(5*Math.sin(t*1.5-y*.011+x*.002)+lx);dy+=suelto*ly*.6}
   if(humo){dx+=humo*(9*Math.sin(t*2-humo*4.2)+4*Math.sin(t*3.1-humo*7)+lx*.8);dy+=humo*3*Math.cos(t*1.7-humo*3)}
   // De la imagen al cuarto, y encima el gesto de todo el cuerpo, que se apoya en el piso.
   const u=x0+k*(x+dx)-pie,v=y0+k*(y+dy)-suelo;
   lugar[2*i]=pie+P.x+u*cq-v*sq;lugar[2*i+1]=suelo+P.y+u*sq+v*cq;
  }
  return lugar;
 }};
}
// Dos triángulos por cuadrito. Los dos personajes usan los mismos.
export const triangulos=[];
for(let j=0;j<RENGLONES;j++)for(let i=0;i<COLUMNAS;i++){const a=j*ANCHO+i,b=a+ANCHO;triangulos.push(a,a+1,b,a+1,b+1,b)}

// ---------- WebGL ----------
const LUGAR=`#version 300 es
in vec2 lugar;in vec2 textura;uniform vec2 escala;out vec2 u;out vec2 p;
void main(){u=textura;p=lugar;gl_Position=vec4(lugar.x*escala.x-1.,1.-lugar.y*escala.y,0.,1.);}`;
// El cuarto recorta lo que se sale, también en sus esquinas redondas.
const COLOR=`#version 300 es
precision highp float;in vec2 u;in vec2 p;uniform sampler2D dibujo;uniform vec4 cuarto;uniform float punto;out vec4 color;
void main(){vec2 d=abs(p-cuarto.xy)-cuarto.zw+9.;float s=length(max(d,0.))+min(max(d.x,d.y),0.)-9.;color=texture(dibujo,u)*clamp(.5-s/punto,0.,1.);}`;
// W y H: el tamaño del dibujo que comparten los dos cuartos. Devuelve la función que pinta un instante, o null si este
// navegador no puede. La función contesta false cuando el navegador le quitó la tarjeta gráfica a la página.
export async function anima(lienzo,gente,W,H){
 const gl=lienzo.getContext('webgl2',{antialias:false});if(!gl)return null;
 const programa=gl.createProgram(),uso=n=>gl.getUniformLocation(programa,n);
 for(const [tipo,texto] of [[gl.VERTEX_SHADER,LUGAR],[gl.FRAGMENT_SHADER,COLOR]]){const s=gl.createShader(tipo);gl.shaderSource(s,texto);gl.compileShader(s);gl.attachShader(programa,s)}
 gl.linkProgram(programa);if(!gl.getProgramParameter(programa,gl.LINK_STATUS))return null;
 gl.useProgram(programa);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
 gl.uniform2f(uso('escala'),2/W,2/H);const cuarto=uso('cuarto'),punto=uso('punto');
 const orden=gl.createBuffer(),lista=(nombre,datos,modo)=>{
  const b=gl.createBuffer(),a=gl.getAttribLocation(programa,nombre);
  gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,datos,modo);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);return b;
 };
 const imagenes=await Promise.all(gente.map(async g=>{const m=new Image();m.src=SITIO.raiz+g.dibujo;await m.decode();return m}));
 const quienes=gente.map((g,n)=>{
  const c=cuerpo(g),dibujo=gl.createTexture(),arreglo=gl.createVertexArray();
  gl.bindTexture(gl.TEXTURE_2D,dibujo);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,imagenes[n]);gl.generateMipmap(gl.TEXTURE_2D);
  for(const [q,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,q,v);
  gl.bindVertexArray(arreglo);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,orden);
  lista('textura',Float32Array.from(c.lugar,(_,i)=>i%2?Math.floor(i/2/ANCHO)/RENGLONES:(i/2)%ANCHO/COLUMNAS),gl.STATIC_DRAW);
  return {...c,g,dibujo,arreglo,puntos:lista('lugar',c.lugar,gl.DYNAMIC_DRAW)};
 });
 gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(triangulos),gl.STATIC_DRAW);
 return (poses,t,dt)=>{
  if(gl.isContextLost())return false;
  const w=Math.round(lienzo.clientWidth*Math.min(2,globalThis.devicePixelRatio||1)),h=Math.round(w*H/W);if(!w)return true;
  if(lienzo.width!==w||lienzo.height!==h){lienzo.width=w;lienzo.height=h;gl.viewport(0,0,w,h)}
  gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform1f(punto,W/w);
  for(const [i,q] of quienes.entries()){
   gl.bindVertexArray(q.arreglo);gl.bindBuffer(gl.ARRAY_BUFFER,q.puntos);gl.bufferSubData(gl.ARRAY_BUFFER,0,q.mueve(poses[i],t,dt));
   gl.bindTexture(gl.TEXTURE_2D,q.dibujo);gl.uniform4f(cuarto,...q.g.recorte);
   gl.drawElements(gl.TRIANGLES,triangulos.length,gl.UNSIGNED_SHORT,0);
  }
  return true;
 };
}
