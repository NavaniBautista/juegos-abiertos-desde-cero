// Elegir: la función k que ve quien decide, las reglas con las que se elige, el juego abierto y lo que pasa cuando son dos.
import {K,n2,fase,suave,mezcla,entre,op,mover,dice,numero,signo,renglon,rect,sombra,hoja,banda,cuadro,linea,pesos} from './trazos.js';
import {cafe,AIRE} from './lente.js';
import {condena} from '../../curso/componentes/juega.js';

// ---------- La función k ----------
// Con el costo y los clientes fijos, la cafetería se reduce a una ganancia por cada margen.
export const MARGENES=13,GANA=Array.from({length:MARGENES},(_,p)=>cafe({p,x:2}).q);
// Dos maneras de cambiar la recompensa antes de que llegue a quien decide.
export const multa=(q,p)=>p>5?q-20:q,impuesto=q=>q*.75;
export const dinero=v=>Number.isInteger(v)?pesos(v):(v<0?'−$':'$')+Math.abs(v).toFixed(2);
const TOPE=90;                                                // hasta cuántos pesos caben en la hoja
const HOJA={maquina:[60,46,880,440],cerca:[50,118,900,728],puente:[60,40,880,362],juego:[60,60,880,880]},YO=[372,118,256,207];
const mez=(a,b,u)=>a.map((x,i)=>mezcla(x,b[i],u));
const columna=(R,p)=>R[0]+26+(R[2]-52)/MARGENES*(p+.5);

function grafica(R,E,letras=1){
 const [x,y,w,h]=R,paso=(w-52)/MARGENES,base=y+h-82,esc=(h-150)/TOPE,g=paso*.74,l=mezcla(46,52,entre((h-440)/288)),t=mezcla(27,36,entre((h-362)/366)),solo=Math.max(E.puente,E.multa,E.imp);
 let s='';
 if(E.luz>0)s+=op(E.luz,rect(columna(R,E.p)-paso/2,y+14,paso,h-14,K.Ps));
 GANA.forEach((q,p)=>{
  const u=fase(E.visto,p,p+.85),v=mezcla(mezcla(q,multa(q,p),E.multa),impuesto(q),E.imp),cabe=fase(v-E.alto,-.9,0),luz=1-.8*E.filtro*(1-cabe),X=columna(R,p),a=Math.max(0,v*esc*u),b=q*esc*u;
  if(b-a>1)s+=rect(X-g/2,base-b,g,b-a,K.Qs)+linea([[X-g/2,base-a],[X-g/2,base-b],[X+g/2,base-b],[X+g/2,base-a]],K.Q,2.5,{mas:'stroke-dasharray="7 6"'});
  s+=op(luz,rect(X-g/2,base-a,g,a,K.Q)+(letras>0?op(letras*entre(u*2-1)*(1-solo*(1-cabe)),numero(X,base-Math.max(a,b)-12,solo>.5?dinero(v):q,{t:solo>.5?34:t,color:K.Qt})):''));
  s+=op(luz,mover(X,y+h-43,rect(-l/2,-l/2,l,l,K.P,{s:K.tinta,g:6*E.filtro*cabe})+op(letras,numero(0,l*.24,p,{t:l*.62}))));
 });
 s+=linea([[x+18,base],[x+w-18,base]],K.tinta,4);
 if(letras>0)s+=op(letras,renglon(x+w-30,y+58,[['k','mi'],[' : ','mr'],['P','mi','Pt'],[' → ','mr'],['Q','mi','Qt']],{t:46,ancla:'end'}));
 if(E.lin>0){const Y=base-E.alto*esc,v=dinero(Math.round(E.alto*2)/2),an=v.length*20+30;s+=op(E.lin,linea([[x+18,Y],[x+w-18,Y]],K.tinta,6)+op(letras,rect(x+18,Y-52,an,52,K.tinta)+numero(x+18+an/2,Y-13,v,{t:38,color:K.blanco})))}
 return s;
}

// ---------- La caja que hace las cuentas ----------
const MAQUINA={top:660,w:216,h:178},PUENTE={top:716,w:196,h:124},ABIERTO={top:590,w:240,h:240};
function maquina(E,R,abre,yo){
 const {cerca,puente:u,p}=E,cx=mezcla(columna(R,p),500,abre),m=(a,b,c)=>mezcla(mezcla(a,b,u),c,abre),w=m(MAQUINA.w,PUENTE.w,ABIERTO.w),h=m(MAQUINA.h,PUENTE.h,ABIERTO.h),top=m(MAQUINA.top,PUENTE.top,ABIERTO.top)+300*cerca*(1-abre)*(1-u),o=1-entre(cerca*2.2)*(1-abre)*(1-u);
 if(o<=0)return '';
 const y0=mezcla(R[1]+R[3],yo[1]+yo[3],abre),i=cx-54,j=cx+54,q=Math.round(E.p),gana=GANA[q],t=(h<150?h*.86:h*.66),alto=entre((h-150)/28)*(1-abre);
 let s='';
 // En el juego abierto la caja recupera sus cuatro cables de los lados.
 if(abre>0){const a=top+h*.29,b=top+h*.71,x=cx-w/2,z=cx+w/2,c=T=>[T,abre];s+=op(fase(abre,.5,1),banda('X',[[60,a],[x-AIRE,a]])+banda('S',[[x,b],[60+AIRE,b]])+banda('Y',[[z,a],[940-AIRE,a]])+banda('R',[[940,b],[z+AIRE,b]])+cuadro(140,a,'X','X',{l:80,c:'mi'})+cuadro(140,b,'S','S',{l:80,c:'mi'})+cuadro(860,a,'Y','Y',{l:80,c:'mi'})+cuadro(860,b,'R','R',{l:80,c:'mi'}))}
 s+=banda('P',[[i,y0],[i,top-AIRE]])+banda('Q',[[j,top],[j,y0+AIRE]]);
 const l=84-8*u,medio=mezcla((y0+top)/2,PUENTE.top-60,u*(1-abre)),v=n=>op(1-abre,cuadro(i,medio,'P',pesos(n),{l})+cuadro(j,medio,'Q',pesos(gana),{l}))+op(abre,cuadro(i,medio,'P','P',{l:84,c:'mi'})+cuadro(j,medio,'Q','Q',{l:84,c:'mi'}));
 s+=v(q)+sombra(cx-w/2,top,w,h,{dx:10,dy:12,r:12})+rect(cx-w/2,top,w,h,K.blanco,{s:K.tinta,g:7,r:12})+dice(cx-t*.06,top+h/2+t*.33-30*alto,'A',{t,c:'ms'});
 // Lo que ya está fijo se queda adentro: el costo y la respuesta de los clientes.
 if(alto>0)s+=op(alto,cuadro(cx-58,top+h-40,'X','$2',{l:44,t:26})+`<g>${rect(cx-22,top+h-62,106,44,K.R)}<text x="${n2(cx+31)}" y="${n2(top+h-31)}" font-size="28" text-anchor="middle" fill="${K.blanco}"><tspan class="mr">29−2</tspan><tspan class="mi">y</tspan></text></g>`);
 // El lente que se pone encima de los dos cables de arriba.
 if(u>0){
  const Y=506,H=88,W=330,o=u*(1-abre),neta=E.multa>.5?multa(gana,q):E.imp>.5?impuesto(gana):gana;
  s+=op(o,cuadro(i,452,'P',pesos(q),{l:70})+cuadro(j+8,452,'Q',dinero(neta),{l:70})+sombra(cx-W/2,Y,W,H,{dx:9,dy:10,r:10})+rect(cx-W/2,Y,W,H,K.blanco,{s:K.tinta,g:7,r:10})
   +op(1-E.multa-E.imp,dice(cx,Y+58,'sin cambios',{t:40,peso:600}))+op(E.multa,renglon(cx,Y+58,[['−$20',''],[' si ',''],['p','mi','Pt'],[' > 5','mr']],{t:42}))+op(E.imp,dice(cx,Y+58,'−25 %',{t:44,peso:600})));
 }
 return op(o,s);
}

// ---------- Dos personas ----------
// Los pagos de tres juegos. La primera acción es el renglón y la segunda, la columna.
export const JUEGOS=[
 {acciones:['calla','confiesa'],pagos:(a,b)=>[-condena(a,b),-condena(b,a)]},
 {acciones:['tacos','pizza'],pagos:(a,b)=>a===b?(a?[1,2]:[2,1]):[0,0]},
 {acciones:['águila','sol'],pagos:(a,b)=>a===b?[1,0]:[0,1]}];
// Lo que acepta cada quien con argmax cuando la otra persona no se mueve, y los pares que aceptan las dos.
export const acepta=({pagos},a,b)=>[pagos(a,b)[0]>=pagos(1-a,b)[0],pagos(a,b)[1]>=pagos(a,1-b)[1]];
export const equilibrios=j=>[[0,0],[0,1],[1,0],[1,1]].filter(([a,b])=>acepta(j,a,b).every(Boolean));
// Una casilla con los pagos de las dos personas. p y q: qué tanto se ha pintado la mitad de cada una. El dorado crece desde la
// casilla con la que se compara. ambos: la aceptan las dos.
export function casilla(x,y,C,a,b,[u,v],p,q,ambos){
 const m=C/2,pago=v=>v<0?'–'+-v:String(v),t=C*.36;
 return op(ambos,rect(x-15,y-15,C+30,C+30,K.tinta))+sombra(x,y,C,C,{dx:9,dy:11,o:ambos>0?0:.3})+rect(x,y,C,C,K.blanco)
  +rect(x,a?y:y+C*(1-p),m,C*p,K.P)+rect(b?x+m:x+m+m*(1-q),y,m*q,C,K.P)+linea([[x+m,y+22],[x+m,y+C-22]],K.tinta,4)
  +numero(x+m/2,y+m+t*.35,pago(u),{t,color:p>.5?K.tinta:K.R})+numero(x+m*1.5,y+m+t*.35,pago(v),{t,color:q>.5?K.tinta:K.R})
  +op(ambos,rect(x+m-112,y+C-14,224,54,K.tinta)+dice(x+m,y+C+25,'equilibrio',{t:39,peso:650,color:K.blanco}));
}
const X0=232,Y0=184,C=272,PASO=322;
function mesa({juego,rev},o){
 const J=JUEGOS[Math.round(juego)];let s='';
 // Primero revisa quien elige el renglón, una columna a la vez. Luego, quien elige la columna, un renglón a la vez.
 const uno=b=>fase(rev,b*.2,b*.2+.2),dos=a=>fase(rev,.42+a*.2,.62+a*.2),fin=fase(rev,.86,1);
 for(const a of [0,1])for(const b of [0,1]){
  const [si,no]=acepta(J,a,b);s+=casilla(X0+b*PASO,Y0+a*PASO,C,a,b,J.pagos(a,b),si?uno(b):0,no?dos(a):0,si&&no?fin:0);
 }
 const J_=(i,n)=>`<tspan class="mi" font-size="50">J</tspan><tspan class="mr" font-size="32" dy="9">${i}</tspan><tspan dy="-9" dx="10" font-weight="600">${n}</tspan>`;
 s+=[0,1].map(i=>`<text x="${X0+PASO*i+C/2}" y="${Y0-36}" font-size="42" text-anchor="middle" fill="${K.blanco}">${J_(2,J.acciones[i])}</text><text transform="translate(${X0-46} ${Y0+PASO*i+C/2}) rotate(-90)" font-size="42" text-anchor="middle" fill="${K.blanco}">${J_(1,J.acciones[i])}</text>`).join('');
 return op(o,s);
}

export const elegir={
 alt:'Una hoja con trece barras rojas, la ganancia de cada margen, y debajo la caja de la cafetería que las calcula. Una línea baja hasta la barra más alta. Después, la hoja se vuelve la persona que decide, conectada al lente, y al final aparece la tabla de dos personas con lo que acepta cada una.',
 inicio:{p:0,visto:0,luz:1,cerca:0,lin:0,alto:90,filtro:0,abre:0,puente:0,multa:0,imp:0,mesa:0,juego:0,rev:0},
 pasos:[
  {ms:7200,a:{p:u=>u<.84?u/.84*12:mezcla(12,4,suave((u-.88)/.12)),visto:u=>13*entre(u/.84)}},
  {ms:2600,a:{p:6,luz:0,cerca:1,lin:1,alto:78,filtro:1},ventana:{p:[0,.3],luz:[0,.2],cerca:[0,.35],lin:[.3,.4],alto:[.4,.8],filtro:[.8,1]}},
  {ms:1000,a:{alto:60}},
  {ms:1700,a:{abre:1,alto:78}},
  {ms:5000,a:{abre:0,cerca:0,puente:1,multa:1,alto:75,p:5,luz:1},ventana:{abre:[0,.24],cerca:[0,.24],puente:[.03,.3],luz:[.26,.32],multa:[.36,.46],alto:[.68,.8],p:[.82,.96]}},
  {ms:4200,a:{mesa:1,rev:u=>u,luz:0,lin:0},ventana:{mesa:[0,.2],rev:[.22,1]}},
  {ms:700,a:{}}
 ],
 dibuja(E){
  const {cerca,puente,abre,mesa:m}=E;let s='';
  if(m<1){
   const R=mez(mez(HOJA.maquina,HOJA.cerca,cerca),HOJA.puente,puente),a=suave(abre),yo=mez(R,YO,a),z=yo[2]/R[2];
   const hojas=mez(R,HOJA.juego,a);
   let t=hoja(...hojas);
   // El juego abierto es el lente de abajo con quien elige encima.
   if(abre>0)t+=op(fase(abre,.6,1),rect(300,84,400,790,'none',{s:K.tinta,g:6,r:20,mas:'stroke-dasharray="22 15"'})+dice(772,168,'G',{t:104,c:'ms'}));
   t+=maquina(E,R,a,yo);
   t+=a<=0?grafica(R,E):op(fase(abre,.3,.8),sombra(yo[0],yo[1],yo[2],yo[3],{dx:10,dy:12}))+`<g transform="translate(${n2(yo[0]-R[0]*z)} ${n2(yo[1]-R[1]*yo[3]/R[3])}) scale(${n2(z*1e4)/1e4} ${n2(yo[3]/R[3]*1e4)/1e4})">${rect(...R,K.blanco)}${grafica(R,{...E,lin:E.lin},1-entre(abre*2.5))}</g>`+op(a,rect(...yo,'none',{s:K.tinta,g:7}))+op(fase(abre,.6,1),rect(yo[0]-16,yo[1]-26,72,66,K.tinta)+signo(yo[0]+20,yo[1]+20,'ε',{t:58,color:K.blanco}));
   s+=op(1-entre(m*2.4),t);
  }
  if(m>.4)s+=mesa(E,entre((m-.4)/.6));
  return s;
 },
 cuenta(E,k){
  if(k===1||k===2){const n=GANA.filter(q=>q>=Math.round(E.alto)).length;return E.cerca>.9?[n,n===1?'margen aceptado':'márgenes aceptados']:null}
  if(k===6||k===5&&E.rev>.86){const n=equilibrios(JUEGOS[Math.round(E.juego)]).length;return [n,n===1?'equilibrio':'equilibrios']}
  return null;
 },
 extremos:{0:[{p:0},{p:12}],2:[{alto:30},{alto:90},{alto:78}],4:[{multa:0,imp:0,alto:78,p:6},{multa:0,imp:1,alto:58.5,p:6}],6:[{juego:1},{juego:2},{juego:2,rev:.5}]},
 alEncender(yo,el){
  const [margen,minimo]=['margen','minimo'].map(n=>el.querySelector(`input[name=${n}]`)),reglas=[...el.querySelectorAll('[data-regla]')],juegos=[...el.querySelectorAll('[data-juego]')];
  this.pinta=(S,k)=>{
   for(const [b,v] of [[margen,S.p],[minimo,S.alto]]){const n=Math.round(v);if(document.activeElement!==b&&Number(b.value)!==n)b.value=n;const t='$'+n;if(b.nextElementSibling.value!==t)b.nextElementSibling.value=t}
   const cual=S.multa>.5?1:S.imp>.5?2:0;reglas.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===cual)));
   juegos.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===Math.round(S.juego))));
  };
  margen.addEventListener('input',()=>yo.pon({p:Number(margen.value),visto:13},0));
  minimo.addEventListener('input',()=>yo.pon({alto:Number(minimo.value)},0));
  const REGLAS=[{multa:0,imp:0,alto:78,p:6},{multa:1,imp:0,alto:75,p:5},{multa:0,imp:1,alto:58.5,p:6}];
  reglas.forEach((b,i)=>b.addEventListener('click',()=>yo.pon(REGLAS[i],900)));
  juegos.forEach((b,i)=>b.addEventListener('click',()=>yo.lleva({juego:i,rev:0},{rev:1},2600)));
 }
};
