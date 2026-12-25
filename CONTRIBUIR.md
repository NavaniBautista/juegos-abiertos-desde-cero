# Cómo contribuir

Sirve cualquier mejora: una explicación más clara, un error de cálculo, una figura que no se entiende, un caso nuevo.

## Avisar de un error

Abra un [aviso](https://github.com/NavaniBautista/juegos-abiertos-desde-cero/issues/new/choose) y diga en qué paso de la página o en qué lección está. Si es un programa, pegue lo que escribió y lo que respondió. Si es un número, diga de dónde sale el que debería ir.

## Cambiar algo

1. Haga una copia del repositorio y una rama.
2. Cambie lo que haga falta. La página principal está en `pagina`, el curso en `curso` y los casos en `modelos`. La [guía de la página](pagina/LEEME.md) y la [del curso](curso/LEEME.md) explican los formatos.
3. Corra `npm run construir` para actualizar `docs/`, y `npm test`. Si tocó el motor o un modelo, corra también `cabal test`.
4. Mande la propuesta y explique qué cambió y por qué.

La carpeta `docs/` se confirma junto con el cambio. Así la página publicada siempre corresponde al código.

## Proponer un caso

Un buen caso tiene una pregunta que se contesta con un sí, un no o un número, y una fuente que se pueda leer. Al agregarlo:

* diga de dónde viene, qué cambia respecto al original y qué quedó fuera,
* incluya una prueba que deba fallar,
* corra `node pruebas/original/anotar.mjs` para compararlo con Open Game Engine,
* no copie código de un repositorio que no lo permita. Vuelva a escribirlo y cite la fuente.

## Cómo escribimos

* Español de México, en frases cortas. Primero la idea y después su nombre.
* La página trata de usted a quien lee, y cada paso tiene una sola idea.
* Un término técnico se explica la primera vez. Los nombres en inglés van en cursivas o como código.
* Los números del texto salen de un programa o de una cuenta que se pueda repetir.
* Un ejemplo de la vida diaria vale más que uno abstracto, siempre que la cuenta sea la misma.
