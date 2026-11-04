# Juegos abiertos desde cero

Presentación en Beamer (formato cuadrado 1:1) y código en Haskell para aprender
**lentes parametrizados**: la arena de los juegos abiertos en la teoría de juegos
composicional.

**Autor:** NeoCats

## Qué hay aquí

| Archivo | Qué es |
|---|---|
| `presentacion/juegos-abiertos-desde-cero-1x1.tex` | La presentación (43 diapositivas) en LaTeX/Beamer |
| `presentacion/juegos-abiertos-desde-cero-1x1.pdf` | La presentación ya compilada |
| `codigo/Lentes.hs` | Todo el código de las diapositivas, más unas pruebas |

## De qué trata

1. **Sistemas abiertos:** procesos con cables, composición, identidad y tipos.
2. **Teoría de juegos composicional:** un juego como una caja que habla hacia adelante y hacia atrás.
3. **Lentes parametrizados:** las funciones `get` y `put`, y los seis cables X, S, Y, R, P y Q.
4. **Composición:** en secuencia (`>>>>`) y en paralelo (`####`).
5. **Lentes concretos:** coestados, estados, escalares, la identidad y las esquinas.
6. **Todo junto:** el dilema del prisionero como un lente, ejecutado en Haskell.

Las ideas principales aparecen tres veces: en un diagrama de cuerdas, en fórmulas y en
Haskell. Y una regla de oro: el color de un cable es su tipo.

## Cómo compilar la presentación

- **En Overleaf:** sube el `.tex` y compila con pdfLaTeX.
- **En tu computadora:** corre `pdflatex juegos-abiertos-desde-cero-1x1.tex` dos veces
  (la segunda pone el número total de páginas en la barra de avance).

No necesita imágenes ni `--shell-escape`: todos los diagramas están hechos con TikZ.

Cada diapositiva llena el cuadro completo. Su contenido va dentro de
`\begin{llenar}{W}`, y W controla el tamaño de la letra: W mayor, letra más chica. Si
editas una diapositiva y ya no cabe, se reduce sola; sube un poco su W para que vuelva a
llenar todo.

## Cómo correr el código

Necesitas GHC (por ejemplo, con [GHCup](https://www.haskell.org/ghcup/)):

```
runghc codigo/Lentes.hs
```

También puedes pegar el archivo en [play.haskell.org](https://play.haskell.org) y
presionar Run. La salida esperada está al final de `Lentes.hs`: entre otras cosas,
calcula la matriz de pagos del dilema del prisionero y encuentra su único equilibrio de
Nash puro, `(Confesar, Confesar)`.

## Créditos

- Basado en [*Build Your Own Open Games Engine Bootcamp — Part I: Lenses*](https://cybercat.institute/2024/04/22/open-games-bootcamp-i/),
  de Daniele Palombi (CyberCat Institute, 2024).
- El motor completo: [CyberCat-Institute/open-game-engine](https://github.com/CyberCat-Institute/open-game-engine).
- La forma de dibujar estados, escalares y coestados sigue la tesis de Bruno Gavranović,
  *Fundamental Components of Deep Learning: A category-theoretic approach* (2024),
  [arXiv:2403.13001](https://arxiv.org/abs/2403.13001).
