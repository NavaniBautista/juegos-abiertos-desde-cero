# Licencias de terceros

Esto es lo que el repositorio incluye o usa y no fue escrito para él.

| Qué | Dónde está | De quién es | Licencia |
| --- | --- | --- | --- |
| KaTeX | `docs/css/katex.min.css`, `docs/css/fonts/KaTeX_*`, `curso/herramientas/katex.mjs` | Khan Academy y colaboradores | [MIT](docs/css/LICENCIA-KATEX.txt) |
| Latin Modern | `docs/css/fonts/lmroman*` | GUST | [GUST Font License](docs/css/GUST-FONT-LICENSE.TXT) |
| Figtree | `docs/css/fonts/figtree.woff2` | The Figtree Project Authors | [SIL OFL 1.1](docs/css/OFL-Figtree.txt) |
| JetBrains Mono | `docs/css/fonts/jetbrains-mono-*` | The JetBrains Mono Project Authors | [SIL OFL 1.1](docs/css/OFL-JetBrains-Mono.txt) |
| MicroHs, convertido a WebAssembly | `docs/haskell` | Lennart Augustsson | [Apache 2.0](docs/haskell/LICENCIA-MicroHs.txt) |
| Dibujo del jugador 1, en el dilema | `docs/assets/tu.webp` | Autoría por anotar. El personaje es Hatsune Miku, de Crypton Future Media | Por confirmar |
| Dibujo del jugador 2, en el dilema | `docs/assets/otra-persona.webp` | Autoría por anotar | Por confirmar |

## Con qué se grabó la voz

Las grabaciones de `docs/voz` se generaron para esta página con modelos que no están en el repositorio. [`pagina/herramientas/narrar.py`](pagina/herramientas/narrar.py) los descarga si hacen falta.

| Qué | De quién es | Licencia |
| --- | --- | --- |
| [Supertonic 3](https://github.com/supertone-inc/supertonic), la voz | Supertone Inc. | Pesos con BigScience Open RAIL-M y código con MIT. Pide decir que la voz es generada por una máquina, y la página lo dice |
| [Parakeet TDT 0.6B v3](https://huggingface.co/nvidia/parakeet-tdt-0.6b-v3), que transcribe cada grabación para revisarla | NVIDIA | CC BY 4.0 |
| [sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx), que hace funcionar los dos anteriores | k2-fsa | Apache 2.0 |

## Trabajo en el que se basa

El código de estos proyectos **no** está copiado aquí. Se tomaron sus ideas, sus nombres o sus parámetros, y se cita la fuente en cada caso.

| Proyecto | Qué se tomó | Licencia del original |
| --- | --- | --- |
| [Open Game Engine](https://github.com/CyberCat-Institute/open-game-engine) | Los nombres de la interfaz, el lenguaje y cuatro ejemplos vueltos a escribir | MIT, según su archivo LICENSE |
| [credible-commitments](https://github.com/20squares/credible-commitments) | Tres juegos, vueltos a escribir | BSD de 3 cláusulas |
| [block-validation](https://github.com/20squares/block-validation) | La idea del modelo | AGPL 3.0 |
| [dual-governance-public](https://github.com/20squares/dual-governance-public) | La pregunta y dos parámetros publicados | BSD de 3 cláusulas |
| [ftx](https://github.com/20squares/ftx) | La pregunta | Sin licencia |
| [otm_billz](https://github.com/neverlocal/otm_billz) | La idea, a través de su artículo | Sin licencia. El artículo es CC BY 4.0 |

Si encuentra algo mal atribuido, [abra un aviso](https://github.com/NavaniBautista/juegos-abiertos-desde-cero/issues) y se corrige.
