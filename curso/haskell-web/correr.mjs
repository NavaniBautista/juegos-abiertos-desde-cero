// Corre un programa con el mismo WebAssembly de la página, desde Node.
import {readFileSync as leer} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
export async function motor(js,wasm){
 const fuente=leer(js,'utf8').replace(/process\["on"\]\("(?:uncaughtException|unhandledRejection)"[^}]*\}\}?\);/g,'').replace(/process\["exit"\]\(status\)/g,'throw toThrow');
 const modulo=await WebAssembly.compile(leer(wasm));
 return archivos=>new Promise(listo=>{
  const bytes=[];const w=c=>{if(c!==null)bytes.push(c&255)};
  const M={
   instantiateWasm(info,cb){WebAssembly.instantiate(modulo,info).then(i=>cb(i,modulo));return {}},
   print(){},printErr(){},
   preRun:[()=>{M.FS.init(()=>null,w,w);M.FS.chdir('/home/web_user');for(const [n,t] of Object.entries(archivos))M.FS.writeFile(n,t)}],
   onRuntimeInitialized(){let s;try{s=M._correr()}catch(e){s=e&&e.name==='ExitStatus'?e.status:'error '+String(e).slice(0,200)}listo({estado:s,salida:Buffer.from(bytes).toString('utf8')})}
  };
  new Function('Module','require','__dirname','__filename',fuente)(M,require,dirname(resolve(js)),resolve(js));
 });
}
if(process.argv[1]?.endsWith('correr.mjs')){
 const [,,js,wasm,main,...otros]=process.argv;
 const correr=await motor(js,wasm);
 const arch={'Main.hs':leer(main,'utf8')};
 for(const f of otros)arch[f.split('/').at(-1)]=leer(f,'utf8');
 for(let i=0;i<2;i++){const t=performance.now();const r=await correr(arch);console.log(r.salida+`[estado ${r.estado}, ${Math.round(performance.now()-t)} ms]`)}
}
