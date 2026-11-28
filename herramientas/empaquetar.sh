#!/usr/bin/env bash
# empaquetar.sh: copia la carpeta de Sistema de Producción Reels dentro del plugin (skills/sistema-produccion-reels/producto/), sin lo que es de
# cada máquina ni lo de cada creador, y deja los vídeos de ejemplo en una copia ligera que se ve igual.
#   bash herramientas/empaquetar.sh "/ruta/a/Sistema-Produccion-Reels"
# Se vuelve a ejecutar cada vez que cambia la carpeta; después sube "version" en los dos plugin.json y en marketplace.json.
set -euo pipefail
FUENTE="${1:?uso: bash herramientas/empaquetar.sh \"/ruta/a/Sistema-Produccion-Reels\"}"
AQUI="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DESTINO="$AQUI/plugins/sistema-produccion-reels/skills/sistema-produccion-reels/producto"
[ -f "$FUENTE/METODO.md" ] && [ -f "$FUENTE/motor/nuevo.mjs" ] || { echo "«$FUENTE» no es la carpeta de Sistema de Producción Reels"; exit 1; }
command -v rsync >/dev/null && command -v ffmpeg >/dev/null || { echo "hacen falta rsync y ffmpeg"; exit 1; }

mkdir -p "$DESTINO"
# Fuera: lo instalado (node_modules), lo de cada creador (proyectos, salida, preferencias, clave, notas de su máquina)
# los borradores de revisar/, las cachés de escena, y del laboratorio de looks (_lab/) solo sus herramientas: ni las
# fuentes externas descargadas ni los clips de prueba (queda la hoja de contacto de cada look).
rsync -a --delete --delete-excluded \
  --exclude 'node_modules/' \
  --exclude '/proyectos/*' --exclude '/salida/*' \
  --exclude '/preferencias.md' --exclude '/maquina.md' --exclude '.env*' \
  --exclude '.DS_Store' \
  --exclude 'ejemplo/*/revisar/*.mp4' \
  --exclude '.git/' --exclude '.gitignore' \
  --exclude '/_lab/fuentes/' --exclude '/_lab/hojas/' --exclude '/_lab/base/' --exclude '/_lab/inventario.json' --exclude '/_lab/revision-pendientes.json' \
  --exclude '/estilos/*/pruebas/*.mp4' --exclude '/estilos/*/pruebas/.*' --exclude '/estilos/*/pruebas/_*' --exclude '/estilos/*/pruebas/*-revisar.txt' --exclude '/estilos/*/pruebas/informe.json' \
  --exclude 'revisar/' --exclude '.escena/' \
  --exclude '/estilos/grafica/' --exclude '/estilos/ruta/' --exclude '/estilos/despiece/' --exclude '/estilos/jugada/' --exclude '/estilos/construir/' \
  --exclude 'voz/toma.wav' --exclude 'voz/toma.json' \
  "$FUENTE/" "$DESTINO/"
mkdir -p "$DESTINO/proyectos" "$DESTINO/salida"
touch "$DESTINO/proyectos/.gitkeep" "$DESTINO/salida/.gitkeep"

# Los vídeos terminados de los ejemplos, a crf 24 (mismo tamaño, mismos fotogramas por segundo, mismo audio): pesan
# menos de la mitad y se ven igual.
find "$DESTINO/ejemplo" "$DESTINO/estilos" -path '*/ejemplo/*' -name '*.mp4' -not -path '*/revisar/*' | while read -r v; do
  ffmpeg -v error -nostdin -y -i "$v" -c:v libx264 -preset slow -crf 24 -pix_fmt yuv420p -movflags +faststart -c:a copy "$v.tmp.mp4"
  mv "$v.tmp.mp4" "$v"
  echo "ligero: ${v#$DESTINO/}"
done

# La lista de looks, hecha con lo que de verdad viaja (los cinco estilos de origen no van: sus looks los sustituyen).
(cd "$DESTINO" && node _lab/herramientas/leeme.mjs && node _lab/herramientas/catalogo.mjs >/dev/null && rm -f estilos/plantillas-neutras.jpg)

# Nada de rayas largas ni de rutas de esta máquina
if grep -rIl $'—' "$DESTINO" --exclude-dir=node_modules | grep -v -e '\.min\.' -e '/fonts/' -e 'LICEN' ; then echo "aviso: hay rayas largas en esos archivos"; fi
if grep -rIl "$HOME" "$DESTINO"; then echo "aviso: esos archivos llevan rutas de esta máquina"; fi
du -sh "$DESTINO"
