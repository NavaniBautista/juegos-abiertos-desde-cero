// Rutas de estudio y avance en el mapa.
export const RUTAS=[
 {id:'todo',nombre:'De principio a fin',texto:'Todo el curso, en el orden de las diapositivas y con los dos capítulos nuevos al final.',paradas:null},
 {id:'codigo',nombre:'Quiero programar',texto:'Lo justo de teoría para escribir el motor. Empieza con funciones y termina con un buscador de equilibrios.',paradas:['1.1','1.2','1.3','3.2','3.3','3.4','4.1','4.2','4.4','5.1','5.3','6.1','6.2','7.1','7.3','7.4']},
 {id:'juegos',nombre:'Quiero teoría de juegos',texto:'Del dilema a los juegos con observación, casi sin código.',paradas:['2.1','2.2','2.3','2.4','3.1','3.2','5.3','6.1','7.1','7.3','8.1','8.2','8.3']},
 {id:'categorias',nombre:'Ya sé categorías',texto:'La estructura: composición, identidades, producto tensorial, puntas y reparametrizaciones.',paradas:['3.1','3.2','4.1','4.3','4.4','5.1','5.2','5.3','7.2','7.3','8.4']}
];
export function mapa(resueltas){
 const el=document.getElementById('mapa');if(!el)return ()=>{};
 const plano=el.querySelector('.plano'),nota=el.querySelector('.mapa-nota'),base=nota.textContent;
 const paradas=[...plano.querySelectorAll('[data-parada]')],botones=[...el.querySelectorAll('[data-ruta]')];
 for(const b of botones)b.addEventListener('click',()=>{
  const ya=b.getAttribute('aria-pressed')==='true',r=RUTAS.find(x=>x.id===b.dataset.ruta);
  botones.forEach(x=>x.setAttribute('aria-pressed',String(!ya&&x===b)));
  plano.classList.toggle('con-ruta',!ya);
  for(const p of paradas)p.classList.toggle('en-ruta',!ya&&(!r.paradas||r.paradas.includes(p.dataset.parada)));
  if(ya){nota.textContent=base;return}
  const primera=paradas.find(p=>p.classList.contains('en-ruta')&&!p.classList.contains('hecha'))||paradas.find(p=>p.classList.contains('en-ruta'));
  nota.textContent=r.texto+' ';
  const a=document.createElement('a');a.href=primera.hash;a.textContent=`Ir a ${primera.getAttribute('aria-label')}`;nota.append(a);
 });
 return ()=>paradas.forEach(p=>p.classList.toggle('hecha',resueltas.has('ej-'+p.dataset.leccion)));
}
