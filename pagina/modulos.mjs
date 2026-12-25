// Los módulos que un programa de la página puede importar: el primer programa, ya sin su main, y el motor profesional.
import {readFileSync} from 'node:fs';
const lee=f=>readFileSync(new URL(f,import.meta.url),'utf8');
export const modulos=()=>({'Lentes.hs':lee('programas/lentes.hs').replace('module Main where','module Lentes where').replace(/\nmain :: IO \(\)\n[\s\S]*$/,''),'OpenGames.hs':lee('../motor/src/OpenGames.hs')});
