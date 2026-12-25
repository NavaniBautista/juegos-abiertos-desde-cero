# Cambios

## 2.0.0 · 25 de diciembre de 2026

* **Una página nueva.** Son cincuenta pasos, cada uno con una idea y una figura que llena la pantalla. Va del dilema del prisionero a trece casos de verdad. El curso de 47 lecciones sigue completo en `/curso/`, y los enlaces de antes llevan ahí.
* **Con todo rigor.** Las definiciones y las proposiciones van numeradas. Las nueve proposiciones tienen su demostración al final.
* **Programas.** Los lentes caben en 38 renglones y un motor que busca equilibrios, en 56. Los modelos de los casos también corren en la página.
* **Voz.** El botón «Escuchar» cuenta cada paso y pasa solo al siguiente.
* **En cualquier pantalla.** Las perillas se miden según el dibujo, y el dibujo se ve completo en el teléfono, de pie o de lado, en una tableta y en un monitor. En el curso, cada figura cabe junto con sus pasos, y al ampliarla los controles van a un lado.
* **El repositorio.** La página vive en `pagina`, con su guía, sus pruebas, su voz y la herramienta que filma las animaciones del README.

## 1.1.0 · 24 de diciembre de 2026

* **El dilema del principio.** Las dos personas deciden al mismo tiempo y a ciegas. Antes, la otra se ponía a pensar cuando ya habías contestado, como si lo supiera. Los pagos quedan siempre a la vista en su tabla de cuatro casillas, que enciende la que salió y marca con la que se compara. Salen de la misma tabla que usa el resto del curso.
* **Los personajes se mueven.** Respiran, ladean la cabeza mientras lo piensan, y el pelo y el humo los siguen. Quien confiesa se acerca y habla. Quien calla niega con la cabeza y no le sale globo. A quien le toca cárcel se le cierra una reja con una barra por año, y quien sale libre salta junto a la puerta abierta. Son los mismos dibujos, doblados sobre una malla.
* **Una prueba para el juego.** `npm run probar:juego` comprueba que el dibujo no delata ninguna respuesta antes de tiempo, que las sentencias son las de la tabla y que nada brinca.
* **Menos texto.** Se fue la lista de la introducción que repetía la guía de estudio, y el juego ya no repite la moraleja que tiene debajo. La instrucción que aparece bajo cada figura mide menos de la mitad. Dos programas dejaron de señalar con un comentario la línea que el editor ya marca.
* **Signos en su lugar.** En pantallas angostas, el punto o la coma que sigue a una fórmula podía caer solo al renglón de abajo.
* **Dibujos.** En la 1.2, la caja que no hace nada se ve como un cable derecho de punta a punta. En la 2.4 y la 6.1, los números se leen en el teléfono. En la 8.4, al llegar a 2x + 1 ya no dice que casi es 2x + 1. En la 10.1, los letreros ya no caen sobre las barras. En la 11.1, la promesa está junto a la rama de Ana, que es quien la hace. En la 13.2, las cantidades ya no llevan un solo decimal.
* **Un dato que faltaba.** La 10.3 dice cuánto puede valer un lugar para cada persona. Sin eso no se podían rehacer sus cuentas.
* **Fuera del curso.** Las animaciones del README se filmaron de nuevo con los dibujos actuales. La orden para usar el traductor con otro programa fallaba, y ahora una prueba la cuida. Se quitó código que ya nadie usaba.

## 1.0.4 · 23 de diciembre de 2026

Relectura de las 47 lecciones, con cada figura en todos sus pasos y con los controles al azar.

* **Espacio.** Las figuras ya no dejan huecos arriba y abajo, y cada una ocupa el ancho que le conviene. Lo que falta por contar se asoma desde el principio. En el teléfono, las más anchas avisan que de lado se ven mejor.
* **Dibujos.** En la 3.2, sin las copias, la ganancia pasa a ser «?». En la 3.5, `put` también recibe la ficha. En la 4.3 se ven los márgenes que suben el precio de $2 a $8. En la 7.2, con el impuesto, se enciende una sola barra. En la 8.2, el precio de una taza de $22 cabe en su cuadro. En la 10.3 y la 13.2, las ganancias negativas ya no tapan los números de abajo.
* **Textos.** Se corrigieron plurales, como «se vende 1». La lectura de la 10.3 decía que convenía cambiar aunque ya se tuviera lo mejor. Los límites de la tanda en la 14.2 son los que dice la lección. La introducción cuenta bien las lecciones que parten de trabajos publicados.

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
