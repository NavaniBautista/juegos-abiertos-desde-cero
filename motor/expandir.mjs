// node expandir.mjs modelo.hs            escribe en la salida el programa sin [opengame| |]
// ghc -F -pgmF motor/expandir.mjs …      también sirve como preprocesador de GHC
import {readFileSync,writeFileSync} from 'node:fs';
import {expande} from '../curso/componentes/lenguaje.js';
const [a,entrada,salida]=process.argv.slice(2),t=expande(readFileSync(entrada||a,'utf8'));
if(salida)writeFileSync(salida,t);else process.stdout.write(t);
