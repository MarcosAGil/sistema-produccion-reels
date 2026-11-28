#!/usr/bin/env bash
# Prepara los estilos una vez: comprueba ffmpeg, Node y Python, instala three.js y Playwright en estilos/kit/node_modules
# y deja listo HyperFrames (con él transcribe la voz de AILAB, kit/voz-ailab.mjs). Se puede ejecutar otra vez sin problema.
#   bash estilos/kit/preparar.sh
# Lleva código con licencia MIT (estilos/LICENCIA-animation-skills.txt). Sin modelos de voz ni música en Python: la voz,
# los subtítulos, los efectos y la música los pone la carpeta (METODO.md) en todos los estilos.
set -euo pipefail
KIT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
di() { printf '\033[1m%s\033[0m\n' "$*"; }

command -v ffmpeg >/dev/null || { echo "Falta ffmpeg. Mac: brew install ffmpeg"; exit 1; }
command -v npm >/dev/null || { echo "Falta Node.js 18 o más. Mac: brew install node"; exit 1; }
PY=$(command -v python3) || { echo "Falta python3"; exit 1; }
"$PY" -c 'import sys; sys.exit(0 if sys.version_info >= (3, 9) else 1)' || { echo "Hace falta Python 3.9 o más"; exit 1; }

di "instalando three.js y Playwright en estilos/kit/node_modules"
(cd "$KIT" && npm install --silent --no-audit --no-fund)
di "instalando el Chromium de Playwright (con él se dibujan los looks de escena)"
# Con Node 24 o más, este Playwright se queda colgado al descomprimir lo que ya ha bajado entero. Si un zip lleva un rato
# sin cambiar y está bien, se para la instalación, se descomprime a mano y se vuelve a lanzar.
for intento in 1 2 3 4 5; do
  (cd "$KIT" && npx --yes playwright install chromium >/dev/null 2>&1) & P=$!
  quieto=0
  while kill -0 "$P" 2>/dev/null; do
    sleep 5
    if "$PY" "$KIT/desatascar.py" --mirar; then quieto=$((quieto + 1)); else quieto=0; fi
    if [ "$quieto" -ge 6 ]; then
      pkill -f "playwright install chromium" || true; pkill -f oopDownloadBrowserMain || true; sleep 1
      "$PY" "$KIT/desatascar.py" --arreglar
      break
    fi
  done
  wait "$P" 2>/dev/null && break || true
done
(cd "$KIT" && npx --yes playwright install chromium >/dev/null)

di "preparando HyperFrames (la primera vez se descarga)"
npx --yes hyperframes@0.9.13 --version >/dev/null 2>&1 || echo "aviso: HyperFrames aún no arranca; voz-ailab.mjs lo vuelve a intentar"

di "listo"
