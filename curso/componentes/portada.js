// La portada del LaTeX, encendida: un lente con sus seis cables que hace las cuentas de una cafetería.
import {cose} from './cose.js';
import {RITMOS,C,conPaleta,corriente,caja,texto,fuerte,letra,pulso,fase,suave,mezcla,op,pesos,ancho} from './dibujo.js';

const demanda=y=>Math.max(0,29-2*y);
export const cuentas=({p,x})=>{const y=p+x,r=demanda(y);return {p,x,y,r,s:r,q:p*r}};
const oscuro={lamina:'#1e2230',papel:'#1e2230',caja:'#343a4c',borde:'#ffffff',tinta:'#ffffff',grafito:'#c3c8d6',suave:'#8f96ab',niebla:'#2a3042',sobre:'#141824'};
export const DURA=5.6,PAUSA=1.9;      // lo que tardan las fichas y lo que se espera antes de la siguiente vuelta, en segundos a 1×
const formas={
 ancho:{w:1200,h:404,cx:600,cy:186,m:80,x0:235,x1:965,py:34,dx:42,dy:42,l:46,f:62},
 chico:{w:420,h:500,cx:210,cy:214,m:62,x0:20,x1:400,py:58,dx:30,dy:32,l:34,f:48}
};
// La vuelta no tiene principio ni fin a la vista. Los cables siempre están encendidos, y cada número conserva
// el valor de la vuelta anterior (antes) hasta que llega la ficha con el nuevo.
export function lenteVivo(forma,estado,t=DURA,antes=estado){
 return conPaleta(oscuro,()=>{
  const g=formas[forma],v=cuentas(estado),w=cuentas(antes),{cx,cy,m,dx,dy,x0,x1,py}=g,arr=cy-dy,ab=cy+dy,ch=forma==='chico',tm=ch?16:19;
  const cables=[
   {T:'X',ps:[[x0,arr],[cx-m,arr]],a:.3,b:1.25,v:pesos(v.x)},
   {T:'P',ps:[[cx-dx,py],[cx-dx,cy-m]],a:.45,b:1.25,v:pesos(v.p)},
   {T:'Y',ps:[[cx+m,arr],[x1,arr]],a:1.55,b:2.55,v:pesos(v.y)},
   {T:'R',ps:[[x1,ab],[cx+m,ab]],a:2.95,b:3.95,v:v.r},
   {T:'S',ps:[[cx-m,ab],[x0,ab]],a:4.25,b:5.2,v:v.s},
   {T:'Q',ps:[[cx+dx,cy-m],[cx+dx,py]],a:4.25,b:5.1,v:pesos(v.q)}
  ].map(c=>({...c,t:tm,tenue:1}));
  const [abajo,arriba]=corriente(t,cables,{g:ch?3:3.6});
  // Lo mismo con los números de antes y con los de ahora, uno sobre otro mientras cambia.
  const cambia=(a,viejo,nuevo)=>{const o=fase(t,a,a+.32);return viejo===nuevo||o>=1?nuevo:op(1-o,viejo)+op(o,nuevo)};
  // Nombre del cable, su papel en la cafetería y su valor. a: el momento en que cambia.
  const seña=(l,nombre,a,f,x,y,ancla)=>{
   if(ch){const dice=q=>`<text x="${x}" y="${y}" text-anchor="${ancla}" font-size="14" fill="${C.grafito}">${nombre} <tspan font-size="18" font-weight="700" fill="${C[l]}">${f(q)}</tspan></text>`;return cambia(a,dice(w),dice(v))}
   const s=ancla==='end'?-1:1,dice=q=>fuerte(x+s*(42+ancho(nombre,18)),y+8,f(q),C[l],24,ancla);
   return letra(x,y+9,l,C[l],31,ancla)+texto(x+s*32,y+7,nombre,C.grafito,18,ancla)+cambia(a,dice(w),dice(v));
  };
  const costo=q=>pesos(q.x),margen=q=>pesos(q.p),precio=q=>pesos(q.y),tazas=q=>q.r,pedido=q=>q.s,gana=q=>pesos(q.q);
  const arte=abajo
   +caja(cx-m,cy-m,2*m,2*m,{letra:'A',t:g.f,r:12,brillo:Math.max(pulso(t,1.15,1.7),pulso(t,3.85,4.4)),color:t<2.6?'Y':'Q'})
   +(ch?seña('X','costo',0,costo,x0-4,arr-23,'start')+seña('S','pedido',5.06,pedido,x0-4,ab+35,'start')+seña('Y','precio',2.42,precio,x1+4,arr-23,'end')+seña('R','tazas',2.68,tazas,x1+4,ab+35,'end')
      +seña('P','margen',0,margen,cx-dx-70,py-14,'middle')+seña('Q','ganancia',4.96,gana,cx+dx+66,py-14,'middle')
     :seña('X','costo',0,costo,x0-14,arr,'end')+seña('S','pedido',5.06,pedido,x0-14,ab,'end')+seña('Y','precio',2.42,precio,x1+14,arr,'start')+seña('R','tazas',2.68,tazas,x1+14,ab,'start')
      +seña('P','margen',0,margen,cx-dx-38,py+12,'end')+seña('Q','ganancia',4.96,gana,cx+dx+38,py+12,'start'))
   +arriba;
  // Las dos fórmulas del LaTeX con los números de la vuelta.
  const y1=ch?356:326,y2=ch?424:372,sep=ch?28:0,lado=ch?0:250;
  const junto=Ts=>Ts.flatMap((T,i)=>i?[[' × ','','mr'],[T,T,'mi']]:[[T,T,'mi']]);
  const tipos=(x,y,fn,a,b)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${ch?17:22}" fill="#fff">${[[fn,'','mf'],[' : ','','mr'],...junto(a),[' → ','','mr'],...junto(b)].map(([s,T,cl])=>`<tspan class="${cl}"${T?` fill="${C[T]}"`:''}>${s}</tspan>`).join('')}</text>`;
  const hoy=(x,y,partes)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${ch?15:17}" fill="${C.grafito}">${partes.map(([s,T])=>`<tspan${T?` fill="${C[T]}" font-weight="700"`:''}>${s}</tspan>`).join('')}</text>`;
  const suma=q=>hoy(cx-lado,ch?y1+sep:y2-10,[...(ch?[]:[['precio = ']]),[pesos(q.p),'P'],[' + '],[pesos(q.x),'X'],[' = '],[pesos(q.y),'Y']]);
  const cobro=q=>hoy(cx+lado,ch?y2+sep:y2-10,[['pide '],[q.s,'S'],[ch?' y gana ':' tazas y gana '],[pesos(q.p),'P'],[' × '],[q.r,'R'],[' = '],[pesos(q.q),'Q']]);
  const formulas=tipos(cx-lado,y1,'get',['P','X'],['Y'])+cambia(1.2,suma(w),suma(v))+tipos(cx+lado,ch?y2:y1,'put',['P','X','R'],['S','Q'])+cambia(3.9,cobro(w),cobro(v));
  return `<g>${arte}${formulas}</g>`;
 });
}
export const marcoPortada=(forma,estado,t,antes)=>{const g=formas[forma];return `<svg class="lente-vivo ${forma}" viewBox="0 0 ${g.w} ${g.h}" role="img" aria-label="Un lente parametrizado que calcula la ganancia de una cafetería. Entran el costo y el margen, sale el precio, regresan las tazas vendidas y salen el pedido y la ganancia.">${lenteVivo(forma,estado,t,antes)}</svg>`};

export function encender(){
 const dibujos=['ancho','chico'].map(f=>({f,el:document.querySelector('.lente-vivo.'+f)})),toca=document.querySelector('.portada .toca');
 const [bp,bx]=['portada-p','portada-x'].map(i=>document.getElementById(i));
 const calma=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)'),vueltas=[4,6,9,2,7,5],DESLIZA=.5;
 // suya: la persona ya eligió los números. una: solo falta una vuelta, porque la portada estaba en pausa.
 let S={p:Number(bp.value),x:Number(bx.value)},antes=S,t=DURA,ult=0,anda=false,req=0,suya=false,una=false,k=0,visible=true;
 const pinta=()=>{for(const {f,el} of dibujos)if(el.getClientRects().length)cose(el,lenteVivo(f,S,t,antes))};
 // El control se desliza hasta el número de la vuelta nueva.
 const pon=()=>{for(const [b,q] of [[bp,'p'],[bx,'x']]){
  const v=mezcla(antes[q],S[q],suave(t/DESLIZA)),n=Math.round(v);if(b.visto===v)continue;b.visto=v;
  b.step=n===v?'1':'any';b.value=v;b.style.setProperty('--lleno',100*(v-b.min)/(b.max-b.min)+'%');b.nextElementSibling.value='$'+n;b.setAttribute('aria-valuetext',n+' pesos');
 }};
 const luz=()=>{toca.classList.toggle('tocando',anda);toca.setAttribute('aria-label',anda?'Pausar la portada':'Animar la portada')};
 const otra=()=>{antes=S;t=0;if(!suya){k=(k+1)%vueltas.length;S={...S,p:vueltas[k]}}};
 function late(a){
  req=0;if(!anda)return;
  t+=Math.min(60,a-(ult||a))/1000*RITMOS[0];ult=a;
  if(t>=DURA+(una?0:PAUSA)){if(una){t=DURA;para()}else otra()}
  pon();pinta();if(anda)req=requestAnimationFrame(late);
 }
 const sigue=()=>{if(anda&&visible&&!req){ult=0;req=requestAnimationFrame(late)}};
 function para(){anda=una=false;cancelAnimationFrame(req);req=0;luz()}
 const anima=()=>{anda=true;una=false;if(t>=DURA)otra();luz();sigue()};
 toca.addEventListener('click',()=>anda?para():anima());
 // Los números contestan de inmediato. Al soltar el control, las fichas los recorren.
 const mueve=()=>{suya=true;antes=S={p:Math.round(bp.value),x:Math.round(bx.value)};pon();pinta()};
 const suelta=()=>{if(calma?.matches)return;if(t>=DURA)t=0;if(!anda){anda=una=true;luz()}sigue()};
 for(const b of [bp,bx]){
  for(const q of ['pointerdown','keydown'])b.addEventListener(q,()=>{suya=true;antes=S;b.step='1'});
  b.addEventListener('input',()=>{b.visto=null;mueve()});b.addEventListener('change',suelta);
 }
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(!visible){cancelAnimationFrame(req);req=0}else sigue()}).observe(document.querySelector('.portada'));
 globalThis.matchMedia?.('(max-width:44rem)').addEventListener?.('change',pinta);
 calma?.addEventListener?.('change',()=>{if(calma.matches){para();antes=S;t=DURA;pon();pinta()}});
 pon();pinta();
 // La primera vuelta usa los números que ya están a la vista.
 if(!calma?.matches)setTimeout(()=>{if(anda||suya)return;anda=true;antes=S;t=0;luz();sigue()},600);
}
