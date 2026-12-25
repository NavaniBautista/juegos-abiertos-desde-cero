# Las pruebas

| Qué se comprueba | Cómo se corre | Qué hace falta |
| --- | --- | --- |
| Los modelos dicen lo mismo que Open Game Engine | `cabal test` | GHC y cabal |
| Las figuras de la página se dibujan en todos sus pasos y sus números son los de los modelos | `npm run probar:muros` | Node 22 |
| Los 17 programas de la página dan lo mismo en GHC y en el navegador | `npm run probar:programas` | GHC y Node 22 |
| Los 46 programas del curso dan lo mismo en GHC y en el navegador | `npm run probar:haskell` | GHC y Node 22 |
| Los dos traductores del lenguaje coinciden | `npm run probar:lenguaje` | GHC y Node 22 |
| Las expresiones sugeridas en cada lección funcionan | `npm run probar:consultas` | Node 22 |
| Las figuras del curso se dibujan y sus retos tienen solución | `npm run probar:escenas` | Node 22 |
| En el dilema nada delata una respuesta y los años son los de la tabla | `npm run probar:juego` | Node 22 |
| Ningún letrero de las figuras del curso se encima ni se sale | `python3 curso/herramientas/letreros.py` | Python, Playwright y Chrome |

`npm test` corre las siete de Node.

## La comparación con el motor original

[`veredictos.txt`](veredictos.txt) tiene lo que contestó Open Game Engine en cada modelo. Por cada pregunta dice si hay equilibrio y, si no lo hay, quién querría cambiar, qué había observado, cuánto gana y cuánto ganaría. [`Veredictos.hs`](Veredictos.hs) corre los mismos modelos con el motor de este repositorio y exige que todo coincida.

Para volver a anotarlos hacen falta git, GHC y cuatro bibliotecas. En Debian y Ubuntu:

```sh
apt install ghc libghc-comonad-dev libghc-extra-dev libghc-hashable-dev libghc-mtl-dev
node pruebas/original/anotar.mjs
```

El programa descarga Open Game Engine en la versión `d3e933e` y compila cada modelo con él, sin cambiarle nada. Solo agrega una marca antes de cada informe para saber dónde empieza. [`original/puente`](original/puente) sustituye a la biblioteca `probability` con las pocas funciones que el motor usa, para no depender de Hackage.

El motor original puede tomar una diferencia de redondeo como si fuera un desvío. Ocurre en `sorteo`. Las diferencias menores que 0.000000001 no se cuentan.
