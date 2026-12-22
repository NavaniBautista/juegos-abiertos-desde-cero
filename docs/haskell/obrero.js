// Obrero: recibe un programa de Haskell, lo compila y lo corre con MicroHs, y termina.
// Vive fuera de la página, así un ciclo infinito nunca la congela. Se usa una sola vez y se desecha.
self.onmessage=({data})=>{
 if(data.modulo)prepara(data);
 else if(data.archivos)corre(data.archivos);
};
let salida=[],total=0,lista,listo=new Promise(r=>lista=r);
const letras=new TextDecoder();
function vacia(){if(salida.length){postMessage({texto:letras.decode(new Uint8Array(salida),{stream:true})});salida=[]}}
function pon(c){
 if(c===null)return;
 salida.push(c&255);
 if(++total>60000){vacia();throw {name:'Mucho'}}
 if(c===10||salida.length>400)vacia();
}
function prepara({modulo,guion}){
 self.Module={
  instantiateWasm(info,cb){WebAssembly.instantiate(modulo,info).then(i=>cb(i,modulo)).catch(e=>postMessage({fallo:String(e)}));return {}},
  print(){},printErr(){},
  preRun:[()=>{self.Module.FS.init(()=>null,pon,pon);self.Module.FS.chdir('/home/web_user')}],
  onRuntimeInitialized(){lista();postMessage({listo:true})}
 };
 if(guion)importScripts(guion);
}
async function corre(archivos){
 await listo;
 let estado;
 try{
  for(const [n,t] of Object.entries(archivos))self.Module.FS.writeFile(n,t);
  estado=self.Module._correr();
 }catch(e){estado=e&&e.name==='ExitStatus'?e.status:e&&e.name==='Mucho'?'mucho':'fallo'}
 vacia();postMessage({fin:estado});
}
