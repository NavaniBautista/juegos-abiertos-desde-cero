// La portada del LaTeX, encendida: un lente con sus seis cables que hace las cuentas de una cafetería.
import {C,conPaleta,corriente,caja,texto,fuerte,letra,pulso,fase,op,cifra,pesos,entre,ancho} from './dibujo.js';

const demanda=y=>Math.max(0,29-2*y);
export const cuentas=({p,x})=>{const y=p+x,r=demanda(y);return {p,x,y,r,s:r,q:p*r}};
const oscuro={lamina:'#1e2230',papel:'#1e2230',caja:'#343a4c',borde:'#ffffff',tinta:'#ffffff',grafito:'#c3c8d6',suave:'#8f96ab',niebla:'#2a3042',sobre:'#141824'};
export const DURA=6.2;
const formas={
 ancho:{w:1200,h:404,cx:600,cy:186,m:80,x0:235,x1:965,py:34,dx:42,dy:42,l:46,f:62},
 chico:{w:420,h:500,cx:210,cy:214,m:62,x0:14,x1:406,py:58,dx:30,dy:32,l:34,f:48}
};
export function lenteVivo(forma,estado,t){
 return conPaleta(oscuro,()=>{
  const g=formas[forma],v=cuentas(estado),{cx,cy,m,dx,dy,x0,x1,py}=g,arr=cy-dy,ab=cy+dy,ch=forma==='chico',tm=ch?16:19;
  const cables=[
   {T:'X',ps:[[x0,arr],[cx-m,arr]],a:0,b:1.05,v:pesos(v.x)},
   {T:'P',ps:[[cx-dx,py],[cx-dx,cy-m]],a:.15,b:1.05,v:pesos(v.p)},
   {T:'Y',ps:[[cx+m,arr],[x1,arr]],a:1.35,b:2.4,v:pesos(v.y)},
   {T:'R',ps:[[x1,ab],[cx+m,ab]],a:2.75,b:3.8,v:v.r},
   {T:'S',ps:[[cx-m,ab],[x0,ab]],a:4.1,b:5.15,v:v.s},
   {T:'Q',ps:[[cx+dx,cy-m],[cx+dx,py]],a:4.1,b:5,v:pesos(v.q)}
  ].map(c=>({...c,t:tm,tenue:.42}));
  const [abajo,arriba]=corriente(t,cables,{g:ch?3:3.6});
  const visto=(T,n)=>{const c=cables.find(q=>q.T===T);return 'XPR'.includes(T)?1:fase(t,c.b-.12,c.b+.1)};
  // Nombre del cable, su papel en la cafetería y el valor de esta vuelta.
  const seña=(T,l,nombre,val,x,y,ancla)=>{
   const o=visto(T),izq=ancla==='end',s=izq?-1:1;
   if(ch){const u=nombre+' ',w=ancho(u,14)+ancho(val,17);return ancla==='middle'?texto(x,y,'',C.tinta)+`<text x="${x}" y="${y}" text-anchor="middle" font-size="14" fill="${C.grafito}">${nombre} <tspan font-size="18" font-weight="700" fill="${C[T]}" opacity="${o.toFixed(2)}">${val}</tspan></text>`:`<text x="${x}" y="${y}" text-anchor="${ancla}" font-size="14" fill="${C.grafito}">${nombre} <tspan font-size="18" font-weight="700" fill="${C[T]}" opacity="${o.toFixed(2)}">${val}</tspan></text>`}
   return letra(x,y+9,l,C[T],31,ancla)+texto(x+s*32,y+7,nombre,C.grafito,18,ancla)+op(o,fuerte(x+s*(42+ancho(nombre,18)),y+8,val,C[T],24,ancla));
  };
  const arte=abajo
   +caja(cx-m,cy-m,2*m,2*m,{letra:'A',t:g.f,r:12,brillo:Math.max(pulso(t,.98,1.5),pulso(t,3.72,4.25)),color:t<2.4?'Y':'Q'})
   +(ch?seña('X','X','costo',pesos(v.x),x0,arr-15,'start')+seña('S','S','pedido',v.s,x0,ab+28,'start')+seña('Y','Y','precio',pesos(v.y),x1,arr-15,'end')+seña('R','R','tazas',v.r,x1,ab+28,'end')
      +seña('P','P','margen',pesos(v.p),cx-dx-70,py-14,'middle')+seña('Q','Q','ganancia',pesos(v.q),cx+dx+66,py-14,'middle')
     :seña('X','X','costo',pesos(v.x),x0-14,arr,'end')+seña('S','S','pedido',v.s,x0-14,ab,'end')+seña('Y','Y','precio',pesos(v.y),x1+14,arr,'start')+seña('R','R','tazas',v.r,x1+14,ab,'start')
      +seña('P','P','margen',pesos(v.p),cx-dx-38,py+12,'end')+seña('Q','Q','ganancia',pesos(v.q),cx+dx+38,py+12,'start'))
   +arriba;
  // Las dos fórmulas del LaTeX con los números de la vuelta.
  const f=(y,partes,o)=>`<text x="${cx}" y="${y}" text-anchor="middle" font-size="${ch?17:22}" fill="#fff">${partes.map(([s,T,cl])=>`<tspan${cl?` class="${cl}"`:''}${T?` fill="${C[T]}"`:''}>${s}</tspan>`).join('')}</text>`+(o||'');
  const y1=ch?356:326,y2=ch?424:372,sep=ch?28:0;
  const tipos=(y,fn,a,b)=>f(y,[[fn,'','mf'],[' : ','','mr'],...a.flatMap((T,i)=>i?[[' × ','','mr'],[T,T,'mi']]:[[T,T,'mi']]),[' → ','','mr'],...b.flatMap((T,i)=>i?[[' × ','','mr'],[T,T,'mi']]:[[T,T,'mi']])]);
  const hoy=(y,partes,o)=>op(o,`<text x="${cx}" y="${y}" text-anchor="middle" font-size="${ch?15:17}" fill="${C.grafito}">${partes.map(([s,T])=>`<tspan${T?` fill="${C[T]}" font-weight="700"`:''}>${s}</tspan>`).join('')}</text>`);
  const o1=fase(t,1.05,1.4),o2=fase(t,3.8,4.1);
  let formulas;
  if(ch)formulas=tipos(y1,'get',['P','X'],['Y'])+hoy(y1+sep,[[pesos(v.p),'P'],[' + '],[pesos(v.x),'X'],[' = '],[pesos(v.y),'Y']],.35+.65*o1)+tipos(y2,'put',['P','X','R'],['S','Q'])+hoy(y2+sep,[['pide '],[v.s,'S'],[' y gana '],[pesos(v.p),'P'],[' × '],[v.r,'R'],[' = '],[pesos(v.q),'Q']],.35+.65*o2);
  else formulas=tipos(y1,'get',['P','X'],['Y']).replace(`x="${cx}"`,`x="${cx-250}"`)+hoy(y2-10,[['precio = '],[pesos(v.p),'P'],[' + '],[pesos(v.x),'X'],[' = '],[pesos(v.y),'Y']],.35+.65*o1).replace(`x="${cx}"`,`x="${cx-250}"`)
   +tipos(y1,'put',['P','X','R'],['S','Q']).replace(`x="${cx}"`,`x="${cx+250}"`)+hoy(y2-10,[['pide '],[v.s,'S'],[' tazas y gana '],[pesos(v.p),'P'],[' × '],[v.r,'R'],[' = '],[pesos(v.q),'Q']],.35+.65*o2).replace(`x="${cx}"`,`x="${cx+250}"`);
  return `<g>${arte}${formulas}</g>`;
 });
}
export const marcoPortada=(forma,estado,t)=>{const g=formas[forma];return `<svg class="lente-vivo ${forma}" viewBox="0 0 ${g.w} ${g.h}" role="img" aria-label="Un lente parametrizado que calcula la ganancia de una cafetería. Entran el costo y el margen, sale el precio, regresan las tazas vendidas y salen el pedido y la ganancia.">${lenteVivo(forma,estado,t)}</svg>`};

export function encender(){
 const dibujos=['ancho','chico'].map(f=>({f,el:document.querySelector('.lente-vivo.'+f)})),toca=document.querySelector('.portada .toca');
 const [bp,bx]=['portada-p','portada-x'].map(i=>document.getElementById(i));
 const quieto=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches,vueltas=[4,6,9,2,7,5];
 let S={p:Number(bp.value),x:Number(bx.value)},t=DURA,ult=0,anda=false,req=0,suya=false,k=0,visible=true;
 const pinta=()=>{for(const {f,el} of dibujos)if(el.getClientRects().length)el.innerHTML=lenteVivo(f,S,t)};
 const pon=()=>{for(const [b,v] of [[bp,S.p],[bx,S.x]]){b.value=v;b.style.setProperty('--lleno',100*(v-b.min)/(b.max-b.min)+'%');b.nextElementSibling.value='$'+v;b.setAttribute('aria-valuetext',v+' pesos')}};
 const luz=()=>{toca.classList.toggle('tocando',anda);toca.setAttribute('aria-label',anda?'Pausar la portada':'Animar la portada')};
 function late(a){
  req=0;if(!anda)return;
  t+=Math.min(60,a-(ult||a))/1000;ult=a;
  if(t>=DURA+1.1){t=0;if(!suya){k=(k+1)%vueltas.length;S={...S,p:vueltas[k]};pon()}}
  pinta();req=requestAnimationFrame(late);
 }
 const sigue=()=>{if(anda&&visible&&!req){ult=0;req=requestAnimationFrame(late)}};
 const para=()=>{anda=false;cancelAnimationFrame(req);req=0;luz()};
 const anima=()=>{anda=true;if(t>=DURA)t=0;luz();sigue()};
 toca.addEventListener('click',()=>anda?para():anima());
 const mueve=()=>{suya=true;S={p:Number(bp.value),x:Number(bx.value)};pon();if(!anda){t=DURA}pinta()};
 for(const b of [bp,bx]){b.addEventListener('input',mueve);b.addEventListener('change',()=>{if(!quieto){t=0;anima()}})}
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(!visible){cancelAnimationFrame(req);req=0}else sigue()}).observe(document.querySelector('.portada'));
 globalThis.matchMedia?.('(max-width:44rem)').addEventListener?.('change',pinta);
 pon();pinta();
 if(!quieto)setTimeout(anima,500);
 return {para};
}
