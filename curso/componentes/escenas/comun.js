// Piezas que comparten varias escenas: la tabla de pagos de dos por dos y la cafetería.
import {C,texto,fuerte,rect,linea,cable,op,cifra,letra,punto} from '../dibujo.js';

export const ACC=['calla','confiesa'];
export const DILEMA=[[[-1,-1],[-3,0]],[[0,-3],[-2,-2]]];
export const MULTA=[[[-1,-1],[-3,-2]],[[-2,-3],[-4,-4]]];
export const demanda=(y,D=29)=>Math.max(0,D-2*y);
// Una taza, dos tazas. Se vende una, se venden dos.
export const tazas=n=>n===1?'taza':'tazas';
export const seVenden=(n,clase='')=>`se vende${n===1?'':'n'} <b${clase&&` class="${clase}"`}>${n}</b>`;
// ¿Le conviene a cada quien quedarse? Devuelve [bien1,bien2].
export const quietos=(M,i,j)=>[M[i][j][0]>=M[1-i][j][0],M[i][j][1]>=M[i][1-j][1]];
export const equilibrios=M=>[[0,0],[0,1],[1,0],[1,1]].filter(([i,j])=>quietos(M,i,j).every(Boolean));

// Un nombre que se enciende poco a poco al elegirlo.
export const nombre=(x,y,s,color,w,ancla='start',t=16)=>op(.55*(1-w),texto(x,y,s,C.grafito,t,ancla))+op(w,texto(x,y,s,color,t,ancla,'font-weight="650"'));
// M: pagos. a1,a2: pesos de fila y columna. f1,f2: opacidad de las flechas de cada columna y fila.
export function tabla(M,{x=112,y=70,w=146,h=92,filas=ACC,cols=ACC,a1=[0,0],a2=[0,0],f1=[0,0],f2=[0,0],raya=0,verde=0,otra=null,oOtra=0,n1='J_1',n2:nb='J_2',color='Y',t=21}={}){
 let s='';
 const cx=j=>x+w*j+w/2,cy=i=>y+h*i+h/2;
 for(let j=0;j<2;j++)s+=letra(cx(j)-38,y-15,nb,C.grafito,18)+nombre(cx(j)-22,y-15,cols[j],C[color+'t'],a2[j]);
 for(let i=0;i<2;i++)s+=letra(x-88,cy(i)+5,n1,C.grafito,18,'start')+nombre(x-66,cy(i)+5,filas[i],C[color+'t'],a1[i]);
 for(let i=0;i<2;i++)for(let j=0;j<2;j++){
  const v=a1[i]*a2[j],[p,q]=M[i][j],[b1,b2]=quietos(M,i,j),eq=b1&&b2;
  s+=rect(x+w*j+3,y+h*i+3,w-6,h-6,C.caja,C.linea,1.4,9);
  if(eq)s+=op(verde,rect(x+w*j+3,y+h*i+3,w-6,h-6,C.Ss,C.S,3,9));
  if(otra&&otra[0]===i&&otra[1]===j)s+=op(oOtra,rect(x+w*j+3,y+h*i+3,w-6,h-6,C.Ps,C.P,3,9));
  s+=op(v,rect(x+w*j+3,y+h*i+3,w-6,h-6,'none',C[color],3.2,9));
  const X=cx(j),Y=cy(i)+t*.36;
  s+=fuerte(X-24,Y,cifra(p),C.Rt,t)+texto(X,Y,',',C.grafito,t)+fuerte(X+24,Y,cifra(q),C.Rt,t);
  if(b1)s+=op(raya*Math.max(f1[j],verde),linea([[X-38,Y+7],[X-11,Y+7]],C.R,2.6));
  if(b2)s+=op(raya*Math.max(f2[i],verde),linea([[X+11,Y+7],[X+38,Y+7]],C.R,2.6));
 }
 // Flechas de desviación: hacia dónde quiere moverse cada quien.
 for(let j=0;j<2;j++){const d=M[1][j][0]-M[0][j][0];if(d&&f1[j]>.01){const X=cx(j)-w*.36,a=cy(0)+4,b=cy(1)-4;s+=op(f1[j],punto(X,d>0?a:b,4,C[color])+cable(color,d>0?[[X,a],[X,b]]:[[X,b],[X,a]],{g:3}))}}
 for(let i=0;i<2;i++){const d=M[i][1][1]-M[i][0][1];if(d&&f2[i]>.01){const Y=cy(i)-h*.32,a=cx(0)+w*.18,b=cx(1)-w*.18;s+=op(f2[i],punto(d>0?a:b,Y,4,C[color])+cable(color,d>0?[[a,Y],[b,Y]]:[[b,Y],[a,Y]],{g:3}))}}
 return s;
}
export const celdas=(x,y,w,h,n=['calla','confiesa'])=>S=>[0,1,2,3].map(k=>({panel:0,x:x+w*(k%2)+3,y:y+h*(k>>1)+3,w:w-6,h:h-6,nombre:`Primera persona ${n[k>>1]}, segunda ${n[k%2]}`,puesta:S.a1[k>>1]>.5&&S.a2[k%2]>.5,parche:{a1:[1-(k>>1),k>>1],a2:[1-(k%2),k%2]}}));
