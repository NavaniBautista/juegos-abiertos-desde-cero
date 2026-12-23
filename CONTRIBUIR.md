# Cómo contribuir

Sirve cualquier mejora: una explicación más clara, un error de cálculo, una figura que no se entiende, un caso nuevo.

## Avisar de un error

Abre un [aviso](https://github.com/NavaniBautista/juegos-abiertos-desde-cero/issues/new/choose) y di en qué lección está. Si es un programa, pega lo que escribiste y lo que respondió. Si es un número, di de dónde sale el que debería ir.

## Cambiar algo

1. Haz una copia del repositorio y una rama.
2. Cambia el texto en `curso/contenido`, la figura en `curso/componentes/escenas` o el modelo en `modelos`. La [guía del curso](curso/LEEME.md) explica los formatos.
3. Corre `npm run construir` para actualizar `docs/`, y `npm test`. Si tocaste el motor o un modelo, corre también `cabal test`.
4. Manda la propuesta. Explica qué cambió y por qué.

La carpeta `docs/` se confirma junto con el cambio. Así la página publicada siempre corresponde al código.

## Proponer un caso

Un buen caso tiene una pregunta que se contesta con un sí, un no o un número, y una fuente que se pueda leer. Al agregarlo:

* di de dónde viene, qué cambia respecto al original y qué quedó fuera,
* incluye una prueba que deba fallar,
* corre `node pruebas/original/anotar.mjs` para compararlo con Open Game Engine,
* no copies código de un repositorio que no lo permita. Vuelve a escribirlo y cita la fuente.

## Cómo escribimos

* Español de México, en frases cortas. Primero la idea y después su nombre.
* Un término técnico se explica la primera vez. Los nombres en inglés van en cursivas o como código.
* Los números del texto salen de un programa o de una cuenta que se pueda repetir.
* Un ejemplo de la vida diaria vale más que uno abstracto, siempre que la cuenta sea la misma.
