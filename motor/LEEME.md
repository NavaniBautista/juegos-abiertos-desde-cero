# El motor

[`src/OpenGames.hs`](src/OpenGames.hs) es un motor de juegos abiertos bayesianos en un solo archivo, de menos de cuatrocientas líneas y sin dependencias. Se escribió para que corriera dentro de una página. Usa los mismos nombres que [Open Game Engine](https://github.com/CyberCat-Institute/open-game-engine), así que un modelo escrito aquí se puede llevar al original.

```haskell
import OpenGames
import OpenGames.Preprocessor

data Lado = Aguila | Sol deriving (Eq, Ord, Show)

coincide, difiere :: Lado -> Lado -> Double
coincide x y = if x == y then 1 else 0
difiere  x y = if x == y then 0 else 1

volado = [opengame|

   operation : dependentDecision "Ana" (const [Aguila, Sol]) ;
   outputs   : a ;
   returns   : coincide a b ;

   operation : dependentDecision "Beto" (const [Aguila, Sol]) ;
   outputs   : b ;
   returns   : difiere a b ;

|]

aLaSuerte = Kleisli (\_ -> uniformDist [Aguila, Sol])

main = generateIsEq (evaluate volado (aLaSuerte :- aLaSuerte :- Nil) void)
```

## Cómo trabaja

Un juego abierto tiene dos partes. `play` toma una estrategia y arma una óptica: un lente que de ida sortea y guarda lo que haga falta, y de vuelta reparte pagos. `evaluate` toma la estrategia y un **contexto**, que es la historia que llega y el futuro que contesta, y revisa si a alguien le convendría cambiar.

Al conectar dos juegos, cada uno se revisa con el otro puesto en su contexto. Por eso revisar un juego grande cuesta la suma de sus piezas y no el producto. La teoría está en [Bayesian Open Games](https://arxiv.org/abs/1910.03656), de Bolt, Hedges y Zahn.

## El lenguaje

`[opengame| … |]` no es Haskell. [`OpenGames.Lenguaje`](src/OpenGames/Lenguaje.hs) lo traduce antes de compilar, y cabal lo hace solo. Para usarlo con otro programa:

```sh
cabal build expandir
ghc -F -pgmF "$(cabal list-bin expandir)" -imotor/src MiModelo.hs
```

| Campo | Qué dice |
| --- | --- |
| `inputs` | lo que la caja observa |
| `operation` | qué hace la caja |
| `outputs` | el nombre de lo que sale |
| `returns` | lo que recibe al final. Puede usar nombres que aparecen más abajo |
| `feedback` | lo que manda de regreso |

Las rayas `:---:` separan los cables de todo el bloque de sus renglones. Los campos vacíos se pueden omitir y los comentarios de adentro empiezan con `//`.

El motor original lee estas expresiones con una biblioteca que no acepta todo Haskell. Para que un modelo corra en los dos, deja fuera del bloque lo que use `==`, `.`, `!!`, `+++`, el valor `()`, números con decimales o secciones como `(+ 1)`. Ponlo en una función aparte y llámala desde adentro.

## En qué se parece y en qué no

| | Open Game Engine | Aquí |
| --- | --- | --- |
| Decisiones, azar, creencias, ramas, pagos anotados | sí | sí |
| Lenguaje `[opengame| … |]` | Template Haskell | un traductor de texto |
| Juegos que se repiten sin fin, Monte Carlo, contratos | sí | no |
| Diferencias por redondeo | puede tomarlas como desvíos | ignora las menores que 0.000000001 |
| Informes | en inglés | en español |
| Dependencias | varias | ninguna |

Los dos suman los pagos **por nombre**. Si dos decisiones llevan el mismo nombre, al revisar la primera se cuentan también los pagos de la segunda. Es útil para quien decide varias veces y una trampa si fue un descuido. La [lección 9.4](https://navanibautista.github.io/juegos-abiertos-desde-cero/curso/#informes) enseña a detectarlo.

Los dos revisan solo lo que ocurre durante la partida. Una amenaza que nadie cumpliría puede aparecer como equilibrio. La [lección 11.2](https://navanibautista.github.io/juegos-abiertos-desde-cero/curso/#cuota) trae un ejemplo.
