#!/bin/bash
# Vuelve a construir el compilador de Haskell que corre en la página: docs/haskell/mhs.js y mhs.wasm.
# Necesita git, make, un compilador de C, emscripten y python3. Con emscripten 3.1.6 sale idéntico al publicado, byte por byte.
#   bash curso/haskell-web/compilar.sh
set -euo pipefail
aqui=$(cd "$(dirname "$0")" && pwd); sitio=$aqui/../../docs/haskell; taller=${JUEGOS_TRABAJO:-$HOME/.cache/juegos-abiertos}
mkdir -p "$taller" /tmp/mhsweb; cd "$taller"
[ -d microhs ] || git clone https://github.com/augustss/MicroHs microhs
cd microhs && git -c advice.detachedHead=false checkout -q 1022f2d67c51211716dd1b43249dfed996a99c76
# 1. El compilador normal, y con él la biblioteca base ya compilada.
make bin/mhs
./bin/mhs -Q generated/base.pkg "$HOME/.mcabal/mhs-0.18.3.0"
# 2. El compilador compilado por sí mismo a C, con la biblioteca adentro.
./bin/mhs -z -i -imhs -isrc MicroHs.Main -o/tmp/mhsweb/mhsc.c --embed-packages base
# 3. A WebAssembly, con el punto de entrada de la página. El montón es de diez millones de celdas.
emcc -O3 -DHEAP_CELLS=10000000 -Isrc/runtime -Isrc/runtime/unix "$aqui/entrada.c" src/runtime/eval.c /tmp/mhsweb/mhsc.c -lm \
  -o "$sitio/mhs.js" --no-entry -sENVIRONMENT=worker,node -sEXPORTED_RUNTIME_METHODS=FS -sFORCE_FILESYSTEM=1 \
  -sALLOW_MEMORY_GROWTH -sTOTAL_STACK=5MB -sEXIT_RUNTIME -DUSE_SYSTEM_RAW -Wno-address-of-packed-member -w
# 4. Una copia como texto, para quien abre la página sin servidor.
node -e "
const fs=require('fs'),d='$sitio/';
fs.writeFileSync(d+'mhs-local.js','globalThis.MHS_LOCAL='+JSON.stringify({js:fs.readFileSync(d+'mhs.js','utf8'),wasm:fs.readFileSync(d+'mhs.wasm').toString('base64')})+';\n')"
echo "Listo. Comprueba con: npm run probar:haskell"
