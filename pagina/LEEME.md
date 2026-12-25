# La página principal

El texto está en `pagina.html`, las figuras en `componentes/` y los programas en `programas/` y en [`../modelos`](../modelos/LEEME.md). `generar.mjs` arma con todo eso `docs/index.html` y `docs/js/pagina.js`. Solo hace falta Node 22. No hay paquetes que instalar.

```sh
npm run construir          # arma docs/, con la página y el curso
npm run ver                # la abre en http://127.0.0.1:8000/
npm run probar:muros       # dibuja todas las figuras y repite sus cuentas
npm run probar:programas   # corre los programas (necesita GHC)
npm run publicar           # sube main, y docs/ a la rama gh-pages
```

## El texto

Una escena es una `<section class="escena" data-figura="…">` con un muro de color y varios `<div class="paso">`. Cada paso lleva en `data-voz` lo que dice la voz. Además de HTML, el texto admite estas marcas.

| Marca | Qué produce |
| --- | --- |
| `$…$`, `$$…$$` | Una fórmula, con los comandos de la presentación. Un número con signo de pesos, como $6, se entiende como precio si le sigue un espacio o puntuación |
| `` `código` `` | Haskell, con los colores de los cables |
| `<enunciado tipo id titulo>` | Un cuadro de color: `def` definición, `ope` operación, `prop` proposición, `res` resultado, `ojo` advertencia, `nota` nota. Los tres primeros se numeran solos |
| `[[id]]` | El nombre de un enunciado, con su enlace |
| `<arte/>` | El primer cuadro del dibujo, para que se vea antes de que arranque la página |
| `<programa id pruebas>` | Un programa con su editor y su consola |
| `<programas>` con `<caso>` | Varios programas que se eligen con una losa |
| `<demostraciones>` con `<demostracion de>` | Las demostraciones, una por proposición y en el mismo orden |

Dentro del muro, `data-en="3"` indica en qué pasos se ve una perilla y `data-ver="4"`, en cuáles se abre una ventana de código. Un paso con `data-juega` tiene algo que mover, y la voz espera ahí un poco más.

El generador se detiene si una marca queda sin traducir, si un enlace no lleva a ningún lado, si una proposición no tiene demostración o si a un paso le falta su voz.

## Las figuras

Un muro es una función del estado que devuelve SVG, en un cuadro de 1000 por 1000. Cada paso dice a qué estado se llega y en cuánto tiempo.

```js
export const ejemplo = {
  alt: 'Lo que se ve, para quien no puede verlo.',
  inicio: { abre: 0, p: 4 },
  pasos: [
    { ms: 1200, a: { abre: 1 } },
    { ms: 3000, a: { p: 8 }, ventana: { p: [.2, .7] } },   // p cambia solo en esa parte del paso
  ],
  dibuja({ abre, p }) { return … },
  cuenta: ({ p }) => ['$' + p, 'de margen'],               // el número grande de arriba
  extremos: { 1: [{ p: 0 }, { p: 12 }] },                  // hasta dónde llegan las perillas de un paso
  alEncender(yo, el) { … },                                // yo.pon({ p: 6 }, 400) mueve el dibujo
}
```

* **Los trazos** están en `componentes/trazos.js`: cables, cajas, cuadros con su valor y texto. El color de un cable es su tipo, igual que en el LaTeX, en las fórmulas y en el código.
* **Lo que se sale del cuadro** sigue hasta la orilla del muro. Así los cables cruzan la pantalla en cualquier tamaño.
* **Las perillas** se miden según el muro, y el dibujo se encoge lo necesario para dejarles lugar. En los pasos que las tienen conviene que el dibujo termine antes de `y = 850`.
* **El movimiento** solo va hacia adelante. Al regresar un paso, o al brincar varios, el dibujo pasa directo a donde debe estar.

`npm run probar:muros` dibuja cada paso cuadro por cuadro, también los brincos de un paso a cualquier otro y los extremos de las perillas. Después compara los números de cada figura con los que da su modelo.

## La voz y las películas

```sh
python3 pagina/herramientas/narrar.py     # graba lo que falte o haya cambiado
python3 pagina/herramientas/filmar.py     # las animaciones del README y la imagen para compartir
```

Las grabaciones quedan en `docs/voz`. El generador avisa cuando el texto de un paso ya no corresponde a la suya. Cada herramienta dice al principio qué necesita.
