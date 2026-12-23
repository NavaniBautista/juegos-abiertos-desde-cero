// Publica docs/ en GitHub Pages: pone esa carpeta, tal como está en la última confirmación, en la rama gh-pages.
//   node curso/publicar.mjs
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('../',import.meta.url)));
const git=(...a)=>execFileSync('git',a,{encoding:'utf8'}).trim(),fin=m=>{console.error(m);process.exit(1)};
if(git('status','--porcelain'))fin('Hay cambios sin confirmar. Confírmalos antes de publicar.');
execFileSync('node',['curso/generar.mjs'],{stdio:'inherit'});
if(git('status','--porcelain'))fin('La página no estaba al día y se acaba de construir. Confirma docs/ y vuelve a publicar.');
git('fetch','--quiet','origin','+refs/heads/gh-pages:refs/remotes/origin/gh-pages');
const arbol=git('rev-parse','HEAD:docs'),antes=git('rev-parse','origin/gh-pages');
if(git('rev-parse',antes+'^{tree}')===arbol)fin('Ya estaba publicado.');
const c=git('commit-tree',arbol,'-p',antes,'-m','Publicar '+git('rev-parse','--short','HEAD'));
git('push','--quiet','origin',c+':refs/heads/gh-pages');
console.log('Publicado. Tarda uno o dos minutos en verse en https://navanibautista.github.io/juegos-abiertos-desde-cero/');
