#!/usr/bin/env bash
# comprobar.sh: lo que se mira antes de subir un cambio. El producto se desarrolla en su sitio
# (plugins/sistema-produccion-reels/skills/sistema-produccion-reels/producto/), así que no hay nada que copiar: solo comprobar.
#   bash herramientas/comprobar.sh
set -uo pipefail
AQUI="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
P="$AQUI/plugins/sistema-produccion-reels/skills/sistema-produccion-reels/producto"
mal=0
cd "$AQUI"
# 1. La lista de looks, al día con las fichas
(cd "$P" && node _lab/herramientas/leeme.mjs >/dev/null && node _lab/herramientas/catalogo.mjs >/dev/null) || mal=1
# 2. Nada de rayas largas ni de rutas de esta máquina en lo que viaja
rayas=$(git ls-files -z | xargs -0 grep -Il $'\xe2\x80\x94' 2>/dev/null | grep -v -e '\.min\.' -e '/fonts/' -e 'LICEN' -e 'OFL' -e 'herramientas/comprobar.sh' -e '_lab/herramientas/puerta.mjs' -e 'package-lock.json')
[ -n "$rayas" ] && { echo "rayas largas en:"; echo "$rayas"; mal=1; }
rutas=$(git ls-files -z | xargs -0 grep -Il "$HOME" 2>/dev/null)
[ -n "$rutas" ] && { echo "rutas de esta máquina en:"; echo "$rutas"; mal=1; }
# 3. Ningún archivo de más de 50 MB (GitHub avisa a partir de ahí)
gordos=$(git ls-files -z | xargs -0 -I{} find "{}" -size +50M 2>/dev/null)
[ -n "$gordos" ] && { echo "archivos de más de 50 MB:"; echo "$gordos"; mal=1; }
# 4. El marketplace y el plugin
claude plugin validate . | tail -1 || mal=1
# 5. El doctor del producto
(cd "$P" && node motor/doctor.mjs | grep -v '^ok' )
[ $mal = 0 ] && echo "todo bien: se puede subir" || { echo "hay cosas que arreglar"; exit 1; }
