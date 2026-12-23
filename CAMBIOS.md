# Cambios

## 1.0.3 · 23 de diciembre de 2026

* **Velocidad.** Las figuras, la portada y el juego del principio empiezan a 1.5×. El botón de velocidad pasa a 1× y a 0.6×. Si un texto necesita más tiempo para leerse, la pausa se alarga.
* **Fluidez.** Cada cuadro cuesta menos de la mitad que antes. Solo se tocan las piezas que se mueven, y las lecciones lejanas no se pintan. Los fundidos y los destellos son más suaves.
* **Narración.** La voz ya no se acelera tanto como el dibujo.

## 1.0.2 · 23 de diciembre de 2026

* **Juega primero.** Hay un personaje en cada cuarto, en lugar de las siluetas. Las respuestas salen en un globo a la altura del pecho, sin tapar las caras.

## 1.0.1 · 23 de diciembre de 2026

El movimiento de toda la página, revisado figura por figura.

* **Arranque.** Las 47 figuras empiezan desde lo que se ve en pantalla. Antes mostraban el dibujo terminado y al pulsar ▶ se regresaban al principio.
* **Pasos.** Nada se rebobina. Si un paso empieza en otro momento, un dibujo se disuelve en el otro.
* **Controles.** El dibujo contesta en cuanto se mueve algo, y las fichas corren encima del resultado sin borrarlo.
* **Portada.** Es un ciclo continuo. Cada número cambia cuando llega su ficha.
* **Correcciones.** En el juego del principio, el icono de «Desde cero» crecía hasta deformar los botones. En la figura 1.2, el número 40 no cabía en su control. En la 11.1, con una promesa que se puede romper, el camino amarillo salía por «no promete» y el final encendido era el de la otra rama.
* **Rendimiento.** Solo se repinta lo que cambia, así que se ve más fluido en teléfonos y computadoras lentas.
* **Pruebas.** `npm run probar:escenas` también revisa el movimiento.

## 1.0.0 · 22 de diciembre de 2026

Primera versión del curso.

* **Página.** 47 lecciones en 14 capítulos, con 47 figuras animadas, 46 programas y 47 ejercicios. Haskell corre dentro del navegador.
* **Motor.** `OpenGames.hs`, un motor bayesiano en un archivo que usa los nombres de Open Game Engine, y un traductor de su lenguaje en Haskell y en JavaScript.
* **Modelos.** Dieciocho programas. Diez vienen de modelos publicados por el CyberCat Institute y 20squares.
* **Pruebas.** Comparación con el motor original, dos compiladores, dos traductores y todas las figuras.
* **Presentación.** Las 43 diapositivas y su código se conservan como estaban. Lo que decía el README sobre ellas está en `presentacion/LEEME.md`.
