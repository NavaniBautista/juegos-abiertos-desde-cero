<p align="center">
  <a href="https://navanibautista.github.io/juegos-abiertos-desde-cero/"><img src="imagenes/pagina.gif" width="100%" alt="Se mueve el margen de una cafetería y cambian los números de los seis cables de su caja. Después pasan la tabla del dilema, que se duplica con cada jugador, dos cajas conectadas, un equilibrio, una subasta y un billete que no se puede copiar."></a>
</p>

# Juegos abiertos desde cero

**[Abrir la página](https://navanibautista.github.io/juegos-abiertos-desde-cero/)** &nbsp;·&nbsp; [Curso completo](https://navanibautista.github.io/juegos-abiertos-desde-cero/curso/) &nbsp;·&nbsp; [Modelos](modelos/LEEME.md) &nbsp;·&nbsp; [Motor](motor/LEEME.md) &nbsp;·&nbsp; [Presentación en LaTeX](presentacion/LEEME.md)

Un juego abierto es una caja con seis cables. Cuatro la unen a otras cajas y dos la unen a quien decide. Conectar dos cajas produce otra caja, y con esa sola operación se arman juegos completos y se encuentran sus equilibrios.

La página lo desarrolla en cincuenta pasos, del dilema del prisionero a los modelos con los que se analizan subastas y protocolos. Cada paso tiene una idea y una figura. Los conceptos se definen, las proposiciones se demuestran y los programas en Haskell corren ahí mismo, sin instalar nada. También se puede escuchar.

<table>
  <tr>
    <td width="50%"><a href="https://navanibautista.github.io/juegos-abiertos-desde-cero/#componer"><img src="imagenes/componer.gif" alt="Un tostador y una cafetería conectados. Los precios pasan de izquierda a derecha, los pedidos y las ganancias regresan, y las dos cajas se cierran en una."></a></td>
    <td width="50%"><a href="https://navanibautista.github.io/juegos-abiertos-desde-cero/#elegir"><img src="imagenes/elegir.gif" alt="Una barra por cada margen posible. Una línea baja hasta tocar la más alta. Después se conecta una multa y la mejor barra cambia."></a></td>
  </tr>
  <tr>
    <td valign="top"><h3>Conectar</h3>La información avanza y los pagos regresan. Por eso el segundo cobra antes que el primero. Desde afuera, las dos cajas vuelven a ser una caja con seis cables.</td>
    <td valign="top"><h3>Elegir</h3>Quien decide compara todas sus estrategias. Una multa es otra caja que se conecta en los mismos dos cables, y la decisión cambia sin tocar nada más.</td>
  </tr>
  <tr>
    <td><a href="https://navanibautista.github.io/juegos-abiertos-desde-cero/#subastas"><img src="imagenes/subastas.gif" alt="Lo que gana Ana con cada postura en una subasta de segundo precio. Después, lo que recibe quien vende al subir el precio de salida."></a></td>
    <td><a href="https://navanibautista.github.io/juegos-abiertos-desde-cero/#compromisos"><img src="imagenes/compromisos.gif" alt="La tabla del dilema. Al publicar una promesa que se cumple sola, dos casillas desaparecen y el equilibrio pasa de 1 y 1 a 2 y 2. Después, Ana cobra una cuota."></a></td>
  </tr>
  <tr>
    <td valign="top"><h3>Subastar</h3>Si quien gana paga la segunda postura, conviene decir la verdad. Un precio de salida de $60 sube lo que se recibe de $30.56 a $47.78 en promedio.</td>
    <td valign="top"><h3>Prometer</h3>Una promesa que se cumple sola lleva a las dos personas de ganar 1 a ganar 2. Si además tiene precio, la ganancia se la queda quien promete.</td>
  </tr>
</table>

## Qué hay en la página

| Sección | Contenido |
| --- | --- |
| [Dilema](https://navanibautista.github.io/juegos-abiertos-desde-cero/#dilema) | Juegos en forma normal, equilibrio de Nash y por qué una tabla no alcanza |
| [Lente](https://navanibautista.github.io/juegos-abiertos-desde-cero/#lente) | La caja de seis cables y sus dos funciones, `get` y `put` |
| [Componer](https://navanibautista.github.io/juegos-abiertos-desde-cero/#componer) y [armar](https://navanibautista.github.io/juegos-abiertos-desde-cero/#armar) | Una caja después de otra, una junto a otra, y el dilema escrito como un lente |
| [Elegir](https://navanibautista.github.io/juegos-abiertos-desde-cero/#elegir) | Funciones de selección, juegos abiertos, reparametrización y equilibrio |
| [Motor](https://navanibautista.github.io/juegos-abiertos-desde-cero/#motor) | Cómo se buscan y cómo se revisan los equilibrios, por partes, con azar y con creencias |
| [Casos](https://navanibautista.github.io/juegos-abiertos-desde-cero/#casos) | Trece modelos de subastas, promesas, protocolos, billetes y una tanda |
| [Rigor](https://navanibautista.github.io/juegos-abiertos-desde-cero/#rigor) | Las nueve proposiciones de la página con su demostración |

Se avanza con la rueda, con el dedo o con las flechas ← y →. El botón «Escuchar» cuenta cada paso con voz y pasa solo al siguiente.

El [curso completo](https://navanibautista.github.io/juegos-abiertos-desde-cero/curso/) desarrolla los mismos temas con más calma. Son 47 lecciones en 14 capítulos, cada una con una figura que se controla, un reto y un ejercicio. Todas menos una tienen además un programa.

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

**En la página.** Abra un [caso](https://navanibautista.github.io/juegos-abiertos-desde-cero/#casos) y oprima Correr.

**En su computadora.** Hace falta GHC y cabal, que se instalan con [GHCup](https://www.haskell.org/ghcup/). No hay otras dependencias.

```sh
git clone https://github.com/NavaniBautista/juegos-abiertos-desde-cero
cd juegos-abiertos-desde-cero
cabal run subasta
```

**En Open Game Engine**, el motor del CyberCat Institute y de 20squares. Los mismos archivos compilan ahí sin cambiar una letra, menos `memorias`, que no es un juego. Por eso se pueden comparar los resultados.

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
* **En dos compiladores.** Los programas de la página y los del curso dan la misma salida en GHC y en el Haskell que corre en el navegador.
* **Cuadro por cuadro.** Las figuras se dibujan completas, también los brincos de un paso a cualquier otro, y los números que muestran se vuelven a calcular.

En [pruebas](pruebas/LEEME.md) está cómo repetirlo todo.

## Qué hay en cada carpeta

| Carpeta | Contenido |
| --- | --- |
| [`pagina`](pagina/LEEME.md) | La página principal: su texto, sus figuras, sus programas y su voz |
| [`curso`](curso/LEEME.md) | El curso de 47 lecciones y el compilador de Haskell que usan los dos |
| [`modelos`](modelos/LEEME.md) | Los casos, un archivo por modelo |
| [`motor`](motor/LEEME.md) | El motor bayesiano en un archivo y el traductor de su lenguaje |
| [`codigo`](codigo) | El código de las lecciones 1 a 8. `Lentes.hs` es el de la presentación |
| [`pruebas`](pruebas/LEEME.md) | La comparación con el motor original |
| [`docs`](docs) | El sitio ya construido |
| [`presentacion`](presentacion/LEEME.md) | Las 43 diapositivas, en PDF y en LaTeX |

Para corregir algo o proponer un caso, vea [cómo contribuir](CONTRIBUIR.md). Lo que ha cambiado está en [CAMBIOS.md](CAMBIOS.md).

## Citar

GitHub arma la cita con el botón **Cite this repository**, a partir de [CITATION.cff](CITATION.cff). Si usa uno de los modelos, cite también su fuente original. Está en la [guía de los modelos](modelos/LEEME.md).

## Créditos

De **NeoCats**, a partir de su presentación y de [*Build Your Own Open Games Engine Bootcamp. Part I: Lenses*](https://cybercat.institute/2024/04/22/open-games-bootcamp-i/), de Daniele Palombi. La representación de estados, escalares y coestados sigue la [tesis de Bruno Gavranović](https://arxiv.org/abs/2403.13001).

Los casos parten de [Open Game Engine](https://github.com/CyberCat-Institute/open-game-engine), del trabajo publicado por [20squares](https://github.com/20squares) y del [artículo de Genovese y Stambler](https://arxiv.org/abs/2512.21304) sobre dinero cuántico. El Haskell de la página es [MicroHs](https://github.com/augustss/MicroHs), de Lennart Augustsson, y su voz la genera una máquina, con [Supertonic 3](https://github.com/supertone-inc/supertonic). Las licencias de lo que no es nuestro están en [LICENCIAS-DE-TERCEROS.md](LICENCIAS-DE-TERCEROS.md).
