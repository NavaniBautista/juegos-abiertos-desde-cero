# El curso de 47 lecciones

Se publica en [`/curso/`](https://navanibautista.github.io/juegos-abiertos-desde-cero/curso/). El texto está en `contenido/`, las figuras en `componentes/escenas/` y `generar.mjs` arma con todo eso `docs/curso/index.html` y `docs/js/curso.js`. La página principal tiene su propia [guía](../pagina/LEEME.md) y usa de aquí el editor de Haskell, las fórmulas y a los personajes.

```sh
npm run construir     # arma docs/, con la página y el curso
npm run comprobar     # dice si docs/ corresponde al código
npm run ver           # la abre en http://127.0.0.1:8000/curso/
npm test              # todas las pruebas de Node (necesita GHC)
npm run publicar      # sube main, y docs/ a la rama gh-pages
```

`npm run borrador` construye aunque falten programas o enlaces, útil mientras se escribe.

## Escribir una lección

Cada capítulo es un archivo `.curso` de texto sencillo. La primera letra del renglón dice qué es. Lo demás es un párrafo.

| Renglón | Qué hace |
| --- | --- |
| `=== Título \| texto` | Abre una parte del curso |
| `# id \| número \| título \| corto \| letra \| resumen` | Abre un capítulo. La letra (X, Y, R, S, P, Q, Z o T) le da su color |
| `## id \| título \| corto \| diapositivas` | Abre una lección |
| `### título` | Un subtítulo |
| `~ texto` | Entrada del capítulo |
| `* texto` | Lista |
| `% figura \| nombre \| pie \| pregunta` | Una figura. Le siguen un `- título \| texto` por cada paso y un `+ reto \| qué se logra` |
| `$ programa \| título \| consigna` | Un programa para completar. Le siguen las expresiones sugeridas, con `λ expresión` |
| `? pregunta \| a \| b \| c \| correcta \| solución \| pista` | Un ejercicio. La correcta es 0, 1 o 2 |
| `= fórmula` | Una ecuación centrada, con los comandos de la presentación |
| `@ Título. \| texto` … `@/` | Una definición |
| `> título` … `>/` | Una demostración que se despliega. Cada paso empieza con `+ ` |
| `! título \| texto`, `!! título \| texto` | Una caja y una advertencia |
| `: título \| texto` | Una nota al margen |
| `§ etiqueta \| texto` | De dónde viene un caso y cómo se comprobó |
| `& texto` | Una referencia |

Dentro del texto sirven `**negritas**`, `*cursivas*`, `` `código` ``, `$fórmulas$` y `[enlaces](https://…)`. Un número con signo de pesos, como $60, se entiende como precio si le sigue un espacio o puntuación.

El generador se detiene si una figura tiene más pasos que su relato, si un programa no tiene solución o si un enlace no lleva a ningún lado.

## Hacer una figura

Una escena es una función del estado que devuelve SVG. No recuerda nada del cuadro anterior, así que cualquier instante se puede dibujar, filmar o probar por separado.

```js
export const ejemplo = escena({
  tam: [520, 340],
  controles: [barra('p', 'Margen', 0, 12, 1, 'P')],
  inicio: { p: 4, t: 0 },          // el estado antes del primer paso
  libre: { t: 1 },                 // cómo se ve al explorar
  pasos: [{ ms: 1500, a: { t: 1 } }, { ms: 1200, a: { p: 8 } }],
  dibuja({ p, t }) { return [lamina('', …, { w: 520, h: 340, desc: 'qué se ve' })] },
  lee({ p }) { return `Con margen ${p}…` },
  meta: ({ p }) => p === 6         // cuándo está resuelto el reto
})
```

`componentes/dibujo.js` trae lo necesario para dibujar: cables, cajas, fichas que viajan, ejes y texto. La figura se da de alta en `componentes/catalogo.js`.

**El dibujo y sus pasos caben juntos en la pantalla.** El alto que le queda al dibujo es `--cabe`, en `docs/css/piezas.css`. Con una ventana baja, con el teléfono de lado o al ampliar la figura, los controles pasan a la derecha.

**El cuadro se ajusta al dibujo.** `tam` dice el ancho y el alto. Si el dibujo empieza más abajo, un tercer número recorta lo que sobra arriba: `tam: [560, 246, 22]`, con `y: 22` en la lámina. Lo que viene después se deja a la vista con `asoma(u)`, que empieza en 0.15 y llega a 1. En la página, las letras de todas las figuras miden lo mismo.

### Que el movimiento se sienta natural

* **Todo empieza a 1.5×.** La velocidad está en `RITMOS`, en `componentes/dibujo.js`. Los `ms` de cada paso se escriben como si fuera a 1×. El reproductor alarga la pausa del final cuando el texto necesita más tiempo para leerse.
* **En reposo se ve el primer cuadro.** Al pulsar ▶, todo sale de lo que ya está en pantalla. Lo que falta por contar se deja como silueta, con poca opacidad. El paso `cartel` es el dibujo completo y solo se usa al imprimir.
* **El tiempo no retrocede.** Si un paso empieza en otro momento, su valor se escribe como función de `u`, que va de 0 a 1: `t: u => 3 * u`. Lo que vale en 0 es su punto de partida, y el reproductor disuelve un dibujo en el otro.
* **Nada cambia de golpe.** Una opción como `[1, 0]` pasa a `[0, 1]` poco a poco. Usa sus pesos para mezclar lugares, tamaños y opacidades. Si la figura lo hace en todo, lleva `fluida: true`. Si algo tiene que cambiar de golpe, `salto: S => [clave]` da una clave por panel, y el panel se disuelve cuando la suya cambia.
* **Los destellos se apagan despacio.** `pulso(t, a, b)` enciende una caja cuando llega la ficha y la apaga cuando sale. Ningún paso termina con algo a medio encender.
* **Lo que mueve la persona contesta enseguida.** `accion.sola` dice qué pasa después: con `true` las fichas corren encima del resultado, y con `'entera'` se repite todo. `accion.con: ['turno']` lo limita a unos controles.

Cada figura escribe su SVG completo en cada cuadro. `componentes/cose.js` lo compara con el anterior y le pasa al navegador solo lo que cambió. Para que eso rinda, conviene que las piezas conserven su orden: es mejor bajar la opacidad con `op` que quitar y poner cosas.

`npm run probar:escenas` avisa si una figura no empieza en su primer cuadro, si su reloj retrocede o si algo brinca al terminar un paso.

Al terminar, `python3 curso/herramientas/letreros.py ejemplo` recorre sus pasos y mueve sus controles. Avisa si un letrero queda encima de otro, si lo cruza una línea o si se sale del cuadro. Mueve los controles de uno en uno, así que conviene probar también sus extremos juntos.

**El color de un cable es su tipo.** P es oro, Q rojo, X azul, S verde, Y magenta, R morado, Z cian y T naranja. Son los colores del LaTeX. Se usan igual en el dibujo, en la fórmula, en el código y en los controles. Cada letra tiene tres tonos: el del cable, el del texto y el del fondo.

## Los personajes del dilema

`componentes/juega.js` cuenta una ronda como función del tiempo, igual que las figuras. `instante(ronda, t)` dice qué se ve en cada momento. Los pagos salen de `DILEMA`, en `escenas/comun.js`.

`componentes/vivos.js` mueve los dibujos sin volver a dibujarlos. Pone cada imagen sobre una malla y la dobla. En `GENTE` está cuánto sigue cada punto de la imagen a la cabeza, a la respiración o al resorte de lo que cuelga. Para cambiar una imagen hay que volver a escribir esos pesos. Donde no hay WebGL 2, o si la persona pidió menos movimiento, se ven las imágenes de siempre.

`npm run probar:juego` revisa que nada delate una respuesta antes de tiempo y que la malla no se doble sobre sí misma.

## Los programas

La solución vive en `../codigo/laboratorios` o en `../modelos`. El código con el que empieza la lección vive en `contenido/talleres`, con el mismo nombre. El editor señala los renglones en que difieren. Después de cambiar uno, `npm run anotar` vuelve a guardar la salida esperada.

El compilador es [MicroHs](https://github.com/augustss/MicroHs) convertido a WebAssembly. Corre en un proceso aparte que se tira después de cada programa, y se detiene a los doce segundos. [`haskell-web/compilar.sh`](haskell-web/compilar.sh) lo vuelve a construir.
