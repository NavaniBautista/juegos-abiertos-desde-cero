<p align="center">
  <a href="juegos-abiertos-desde-cero-1x1.pdf"><img src="../imagenes/portada.png" width="100%" alt="Juegos abiertos desde cero, de NeoCats. Un lente parametrizado con los seis cables X, Y, R, S, P y Q."></a>
</p>

# La presentación

[Abrir el PDF de 43 diapositivas](juegos-abiertos-desde-cero-1x1.pdf) · [Fuente en LaTeX](juegos-abiertos-desde-cero-1x1.tex) · [Código en Haskell](../codigo/Lentes.hs) · [El curso animado](https://navanibautista.github.io/juegos-abiertos-desde-cero/)

**Si a los dos prisioneros les conviene callar juntos, ¿por qué terminan confesando?** En esta introducción de **NeoCats** a la teoría de juegos composicional, el ejemplo se construye pieza por pieza. Primero dibujas lo que observa y decide cada jugador. Después conectas los pagos y compruebas el equilibrio en Haskell.

## Qué hay aquí

Cada imagen abre el fragmento de LaTeX o de Haskell que explica esa parte de la presentación.

<p align="center">
  <a href="juegos-abiertos-desde-cero-1x1.tex#L688-L729"><img src="../imagenes/caja.png" width="394" alt="Diapositiva 7. El estado avanza y los pagos regresan. Abrir la caja bidireccional en TikZ."></a>
  <a href="juegos-abiertos-desde-cero-1x1.tex#L1255-L1321"><img src="../imagenes/composicion.png" width="394" alt="Diapositiva 22. Conexiones internas de dos lentes en secuencia. Abrir el diagrama en TikZ."></a>
</p>
<p align="center">
  <a href="../codigo/Lentes.hs#L95-L116"><img src="../imagenes/haskell.png" width="394" alt="Diapositiva 36. Acciones y pagos del dilema del prisionero. Abrir la implementación en Haskell."></a>
  <a href="../codigo/Lentes.hs#L173-L178"><img src="../imagenes/equilibrio.png" width="394" alt="Diapositiva 38. La matriz de mejores respuestas. Abrir la búsqueda de equilibrios de Nash puros."></a>
</p>

## De qué trata

El **color de un cable indica su tipo**. Sigue en la portada el trayecto de los datos y después recorre los pagos en sentido inverso.

| Función | Qué recibe | Qué devuelve |
| --- | --- | --- |
| `get` | La estrategia **P** y el estado observado **X** | El estado **Y** después de jugar |
| `put` | La misma estrategia **P**, el estado **X** y el pago recibido **R** | El pago **S** que regresa a la etapa anterior y la recompensa **Q** del jugador |

Un **lente parametrizado** describe la arena del juego. La función de selección indica cómo elige cada jugador entre sus estrategias. La diapositiva 38 explica la diferencia.

| Diapositivas | Tema | Para seguirlo en el código |
| --- | --- | --- |
| 3–12 | Sistemas abiertos, identidad, composición y juegos | [El juego como proceso bidireccional](juegos-abiertos-desde-cero-1x1.tex#L688-L729) |
| 13–19 | Los seis cables y la definición del lente | [`ParaLens` y `MkLens`](../codigo/Lentes.hs#L19-L35) |
| 20–28 | Composición en secuencia y en paralelo | [`>>>>`](../codigo/Lentes.hs#L37-L48) y [`####`](../codigo/Lentes.hs#L50-L62) |
| 29–34 | Estados, coestados, escalares, identidad y esquinas | [Construcciones concretas](../codigo/Lentes.hs#L64-L93) |
| 35–38 | Dos jugadores y una función de pagos | [`dilema` y `jugar`](../codigo/Lentes.hs#L95-L116) |
| 39–43 | Hojas de referencia, aplicaciones y bibliografía | [Cierre de la presentación](juegos-abiertos-desde-cero-1x1.tex#L2015) |

## El dilema del prisionero

Cada celda muestra primero el pago de quien elige la fila y después el de quien elige la columna. Ambos prefieren el valor más alto.

| Jugador 1 / Jugador 2 | Callar | Confesar |
| --- | --- | --- |
| **Callar** | (−1, −1) | (−3, 0) |
| **Confesar** | (0, −3) | **(−2, −2)** |

Si el otro calla, confesar mejora tu pago de −1 a 0. Si el otro confiesa, confesar lo mejora de −3 a −2. El argumento vale para ambos jugadores. Por eso **(Confesar, Confesar)** es el único equilibrio de Nash puro, aunque los dos obtendrían un pago mayor si callaran juntos.

## Cómo correr el código

Con GHC instalado, por ejemplo mediante [GHCup](https://www.haskell.org/ghcup/), ejecuta desde la raíz del repositorio

```sh
runghc codigo/Lentes.hs
```

La última línea debe ser `[(Confesar,Confesar)]`. El programa también comprueba la composición y la identidad en varios ejemplos. Puedes comparar el resultado con la [salida esperada](../codigo/Lentes.hs#L180-L201) o pegar el archivo completo en [Play Haskell](https://play.haskell.org/) y pulsar **Run**.

## Cómo compilar la presentación

El [archivo de Beamer](juegos-abiertos-desde-cero-1x1.tex) es cuadrado, en formato 1∶1. Todos los diagramas se dibujan con TikZ. En Overleaf basta con subir el archivo `.tex` y seleccionar pdfLaTeX. Para compilar en tu equipo, ejecuta en esta carpeta

```sh
pdflatex juegos-abiertos-desde-cero-1x1.tex
pdflatex juegos-abiertos-desde-cero-1x1.tex
```

La segunda pasada actualiza la barra de progreso. Cada diapositiva usa `\begin{llenar}{W}` para ajustar el contenido al cuadro. Aumenta `W` para reducir la letra o disminúyelo para que el texto ocupe más espacio. La compilación funciona sin imágenes externas y sin `--shell-escape`.
