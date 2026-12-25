# Los modelos

Cada archivo es un programa completo. Usa el lenguaje de Open Game Engine y corre sin cambios en tres lugares.

```sh
cabal run subasta                       # aquí
```

También en la [página](https://navanibautista.github.io/juegos-abiertos-desde-cero/#casos), y en el [motor original](../pruebas/LEEME.md). La excepción es `memorias`, que no es un juego y solo corre aquí.

## Para aprender el lenguaje

| Modelo | Lección | Qué muestra |
| --- | --- | --- |
| [cafeteria](cafeteria.hs) | [9.1](https://navanibautista.github.io/juegos-abiertos-desde-cero/curso/#contexto) | El lente de los primeros capítulos, puesto en su contexto |
| [senal](senal.hs) | [9.2](https://navanibautista.github.io/juegos-abiertos-desde-cero/curso/#creencias) | Azar, información incompleta y regla de Bayes |
| [dilema](dilema.hs) | [9.3](https://navanibautista.github.io/juegos-abiertos-desde-cero/curso/#lenguaje) | El dilema del prisionero en seis renglones |
| [nombres](nombres.hs) | [9.4](https://navanibautista.github.io/juegos-abiertos-desde-cero/curso/#informes) | Un nombre repetido que produce un equilibrio falso |
| [cuaderno](cuaderno.hs) | [14.2](https://navanibautista.github.io/juegos-abiertos-desde-cero/curso/#recorrido) | Una plantilla para tu propio análisis |

## Casos

La columna «Original» es lo que publicó la fuente, o lo que da su programa cuando se corre. La columna «Aquí» es lo que da este modelo.

| Modelo | Fuente | Original | Aquí |
| --- | --- | --- | --- |
| [subasta](subasta.hs) | [SimultaneousBidAuction](https://github.com/CyberCat-Institute/open-game-engine/blob/master/src/Examples/Auctions/SimultaneousBidAuction.hs) | La verdad es equilibrio con la segunda postura y no con la primera | Igual |
| [reserva](reserva.hs) | [ChooseReservePrice](https://github.com/CyberCat-Institute/open-game-engine/blob/master/src/Examples/Auctions/ChooseReservePrice.hs) | Mejor precio, $60. Promedio, $54.44 | $60 y $47.78. En los empates el ejemplo original vende dos veces y este no |
| [sorteo](sorteo.hs) | [SequentialAuction](https://github.com/CyberCat-Institute/open-game-engine/blob/master/src/Examples/Auctions/SequentialAuction.hs) | El sorteo rompe la verdad y el pago modificado la recupera | Igual |
| [compromiso](compromiso.hs) | [credible-commitments](https://github.com/20squares/credible-commitments) | Conviene la rama con promesa, y las dos personas cooperan | Igual |
| [extorsion](extorsion.hs) | [credible-commitments](https://github.com/20squares/credible-commitments) | Beto paga lo mínimo mientras no le quede menos que sin promesa | Igual. La mejor cuota es 1 |
| [fila](fila.hs) | [credible-commitments](https://github.com/20squares/credible-commitments) | Tarifas de equilibrio (13, 13) y (14, 14) | Las mismas |
| [validadores](validadores.hs) | [block-validation](https://github.com/20squares/block-validation) | Varias rondas encadenadas | Una ronda. Hay dos equilibrios cuando un bloque llega tarde |
| [soborno](soborno.hs) | [AndGateMarkov](https://github.com/CyberCat-Institute/open-game-engine/blob/master/src/Examples/Staking/AndGateMarkov.hs) | Se repite en el tiempo, con botín al azar | Una ronda. El depósito que alcanza es de $56 mil |
| [retiro](retiro.hs) | [ftx](https://github.com/20squares/ftx) y [su explicación](https://hackmd.io/@3hIMf3V6RQWVUTzjzKEQuw/SyM8N6jSo) | Compara precios de adentro y de afuera | La probabilidad de quiebra entra en el modelo |
| [veto](veto.hs) | [dual-governance-public](https://github.com/20squares/dual-governance-public) | Todos los estados del protocolo de Lido | Dos personas y una decisión. El umbral y el costo son los del informe |
| [memorias](memorias.hs) y [billete](billete.hs) | [otm_billz](https://github.com/neverlocal/otm_billz) y [arXiv:2512.21304](https://arxiv.org/abs/2512.21304) | La seguridad del billete. No estudia incentivos | Un juego nuevo: cuánto conviene revisar |
| [tanda](tanda.hs) | Este curso | | Solo un orden de los seis aguanta |

## Lo que estos modelos no dicen

Son versiones chicas, hechas para entender una idea y poder revisarla completa. No sirven para decidir si un protocolo es seguro ni para mover dinero. Los números de los ejemplos son inventados, salvo donde se indica la fuente. Para un análisis en serio, los repositorios originales tienen los modelos completos, con sus supuestos.

## Agregar uno

1. Escribe `modelos/nombre.hs`. Empieza con una línea que diga la pregunta.
2. Agrégalo a [juegos-abiertos.cabal](../juegos-abiertos.cabal), junto a los demás.
3. Corre `node pruebas/original/anotar.mjs` para anotar lo que dice el motor original, y después `cabal test`.
