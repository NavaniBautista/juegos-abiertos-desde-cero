<p align="center">
  <a href="https://navanibautista.github.io/juegos-abiertos-desde-cero/"><img src="imagenes/curso.gif" width="100%" alt="Un lente parametrizado trabajando. Entran un costo y un margen, sale un precio, regresan las tazas vendidas y sube la ganancia."></a>
</p>

# Juegos abiertos desde cero

**[Abrir el curso](https://navanibautista.github.io/juegos-abiertos-desde-cero/)** &nbsp;·&nbsp; [Modelos](modelos/LEEME.md) &nbsp;·&nbsp; [Motor](motor/LEEME.md) &nbsp;·&nbsp; [Presentación en LaTeX](presentacion/LEEME.md)

Un curso animado de teoría de juegos, en español. Los juegos se arman con piezas, como un circuito. Cada pieza se dibuja, se escribe como fórmula y se programa en Haskell. El compilador corre dentro de la página, así que no hay que instalar nada.

Empieza con una caja que suma uno. Termina revisando subastas, sobornos y protocolos con el lenguaje de [Open Game Engine](https://github.com/CyberCat-Institute/open-game-engine), el motor que usan en el CyberCat Institute y en 20squares.

<table>
  <tr>
    <td width="50%"><a href="https://navanibautista.github.io/juegos-abiertos-desde-cero/#ida-y-vuelta"><picture><source media="(prefers-color-scheme: dark)" srcset="imagenes/bidireccional-noche.gif"><img src="imagenes/bidireccional-dia.gif" alt="Lección 2.3. Una caja recibe un costo, entrega un precio, y de regreso trae las tazas vendidas y el pedido."></picture></a></td>
    <td width="50%"><a href="https://navanibautista.github.io/juegos-abiertos-desde-cero/#lenguaje"><picture><source media="(prefers-color-scheme: dark)" srcset="imagenes/idioma-noche.gif"><img src="imagenes/idioma-dia.gif" alt="Lección 9.3. Cada campo del lenguaje del motor enciende el cable que le toca en el dibujo."></picture></a></td>
  </tr>
  <tr>
    <td><a href="https://navanibautista.github.io/juegos-abiertos-desde-cero/#sobre-cerrado"><picture><source media="(prefers-color-scheme: dark)" srcset="imagenes/subasta-noche.gif"><img src="imagenes/subasta-dia.gif" alt="Lección 10.1. Lo que gana una persona con cada postura en una subasta de segundo precio y en una de primero."></picture></a></td>
    <td><a href="https://navanibautista.github.io/juegos-abiertos-desde-cero/#un-secreto"><picture><source media="(prefers-color-scheme: dark)" srcset="imagenes/memorias-noche.gif"><img src="imagenes/memorias-dia.gif" alt="Lección 13.1. Un billete con cuatro memorias de un solo uso y una copia que no sabe contestar."></picture></a></td>
  </tr>
</table>

## Qué hay en el curso

Son 47 lecciones en tres partes. Cada una trae una figura que se mueve y se puede tocar, un reto y un ejercicio. Todas menos una traen también un programa que se corre ahí mismo.

| Parte | Capítulos | De qué trata |
| --- | --- | --- |
| Las piezas | 1 a 6 | Cajas, cables, lentes parametrizados y dos maneras de conectarlos. Sigue la [presentación](presentacion/LEEME.md) y termina con el dilema del prisionero en dos renglones |
| El motor | 7 a 9 | Cómo se elige, cómo se encuentra un equilibrio de Nash y el lenguaje del motor profesional |
| Casos de verdad | 10 a 14 | Subastas, promesas, protocolos, billetes que no se copian y un cuaderno para tu propio análisis |

## Las preguntas que contestan los modelos

| Pregunta | Lo que sale | Modelo | Viene de |
| --- | --- | --- | --- |
| ¿Conviene decir la verdad en una subasta? | Sí, si quien gana paga la segunda postura. Si paga la suya, no | [subasta](modelos/subasta.hs) | Open Game Engine |
| ¿Cuál es el mejor precio de salida? | $60, aunque una de cada cuatro veces no se venda | [reserva](modelos/reserva.hs) | Open Game Engine |
| ¿Y si un lugar se subasta y otro se sortea? | Mentir empieza a convenir. Se arregla cobrando el promedio de los dos precios | [sorteo](modelos/sorteo.hs) | Open Game Engine |
| ¿De qué sirve una promesa que se cumple sola? | Las dos personas pasan de ganar 1 a ganar 2 | [compromiso](modelos/compromiso.hs) | 20squares |
| ¿Y si quien promete pide algo a cambio? | Se queda con toda la ganancia de cooperar | [extorsion](modelos/extorsion.hs) | 20squares |
| ¿Cuánto vale ir primero en un intercambio? | 14.54, y casi todo acaba en manos de quien ordena la fila | [fila](modelos/fila.hs) | 20squares |
| ¿Por qué bloque conviene votar? | Por el que votarán los demás | [validadores](modelos/validadores.hs) | 20squares |
| ¿Cuánto depósito protege un puente? | $56 mil por firmante si adentro hay $90 mil | [soborno](modelos/soborno.hs) | Open Game Engine |
| ¿Cuándo sacar el dinero de una plataforma en apuros? | Cuando la quiebra es más probable que 1 − 1/costo | [retiro](modelos/retiro.hs) | 20squares |
| ¿Quién paga el costo de un veto? | Hay cinco equilibrios, y en uno nadie hace nada | [veto](modelos/veto.hs) | 20squares |
| ¿Cuánto revisar un billete que se gasta al revisarlo? | Dos memorias, si la regla se anuncia. A escondidas siempre quedan copias | [billete](modelos/billete.hs) | Idea de [otm_billz](https://github.com/neverlocal/otm_billz). El juego es de este curso |
| ¿En qué orden se cobra una tanda? | Primero quien más perdería al irse | [tanda](modelos/tanda.hs) | Este curso |

La [guía de los modelos](modelos/LEEME.md) dice qué cambia en cada uno respecto al original y qué quedó fuera.

## Tres maneras de correrlos

**En la página.** Abre una lección y pulsa Correr.

**En tu computadora.** Hace falta GHC y cabal, que se instalan con [GHCup](https://www.haskell.org/ghcup/). No hay otras dependencias.

```sh
git clone https://github.com/NavaniBautista/juegos-abiertos-desde-cero
cd juegos-abiertos-desde-cero
cabal run subasta
```

**En Open Game Engine.** Los mismos archivos compilan ahí sin cambiar una letra, menos `memorias`, que no es un juego. Por eso se pueden comparar los resultados.

```haskell
dilema = [opengame|

   operation : dependentDecision "Ana" (const [Callar, Confesar]) ;
   outputs   : a ;
   returns   : fst (pagos a b) ;

   operation : dependentDecision "Beto" (const [Callar, Confesar]) ;
   outputs   : b ;
   returns   : snd (pagos a b) ;

|]
```

## Cómo se comprueba

* **Contra el motor original.** Diecisiete modelos se corrieron en Open Game Engine y sus respuestas quedaron anotadas en [veredictos.txt](pruebas/veredictos.txt). `cabal test` exige que aquí salgan las mismas, con los mismos pagos.
* **En dos compiladores.** Los 46 programas del curso dan la misma salida en GHC y en el Haskell que lleva la página.
* **Figura por figura.** Se dibujan miles de cuadros en busca de errores, y se comprueba que ningún movimiento se rebobine y que cada reto tenga solución. En el juego del principio, además, que nada delate una respuesta antes de tiempo.

En [pruebas](pruebas/LEEME.md) está cómo repetirlo todo.

## Qué hay en cada carpeta

| Carpeta | Contenido |
| --- | --- |
| [`modelos`](modelos/LEEME.md) | Los casos, un archivo por modelo |
| [`motor`](motor/LEEME.md) | El motor bayesiano en un archivo y el traductor de su lenguaje |
| [`codigo`](codigo) | El código de las lecciones 1 a 8. `Lentes.hs` es el de la presentación |
| [`pruebas`](pruebas/LEEME.md) | La comparación con el motor original |
| [`curso`](curso/LEEME.md) | El texto, las figuras y el generador de la página |
| [`docs`](docs) | La página ya construida |
| [`presentacion`](presentacion/LEEME.md) | Las 43 diapositivas, en PDF y en LaTeX |

Para corregir algo o proponer un caso, lee [cómo contribuir](CONTRIBUIR.md). Lo que ha cambiado está en [CAMBIOS.md](CAMBIOS.md).

## Citar

GitHub arma la cita con el botón **Cite this repository**, a partir de [CITATION.cff](CITATION.cff). Si usas uno de los modelos, cita también su fuente original. Está en la [guía de los modelos](modelos/LEEME.md) y al final del curso.

## Créditos

El curso es de **NeoCats**. Parte de su presentación y de [*Build Your Own Open Games Engine Bootcamp. Part I: Lenses*](https://cybercat.institute/2024/04/22/open-games-bootcamp-i/), de Daniele Palombi. La representación de estados, escalares y coestados sigue la [tesis de Bruno Gavranović](https://arxiv.org/abs/2403.13001).

Los casos parten de [Open Game Engine](https://github.com/CyberCat-Institute/open-game-engine), del trabajo publicado por [20squares](https://github.com/20squares) y del [artículo de Genovese y Stambler](https://arxiv.org/abs/2512.21304) sobre dinero cuántico. El Haskell de la página es [MicroHs](https://github.com/augustss/MicroHs), de Lennart Augustsson. Las licencias de lo que no es nuestro están en [LICENCIAS-DE-TERCEROS.md](LICENCIAS-DE-TERCEROS.md).
