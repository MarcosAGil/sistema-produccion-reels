#!/usr/bin/env python3
"""Para preparar.sh: Playwright 1.49 con Node 24 o más se queda colgado al descomprimir lo que ya ha bajado entero.

    desatascar.py --mirar      sale con 0 si hay un zip de Playwright bajado entero, bien y sin descomprimir
    desatascar.py --arreglar   lo descomprime a mano en su carpeta y deja la marca de instalación hecha
"""
import os
import re
import shutil
import subprocess
import sys
import tempfile
import time
import zipfile
from pathlib import Path

CACHE = Path(os.environ.get('PLAYWRIGHT_BROWSERS_PATH') or (
    Path.home() / ('Library/Caches/ms-playwright' if sys.platform == 'darwin' else '.cache/ms-playwright')))
NOMBRE = re.compile(r'^playwright-download-(.+?)-(?:mac[\d.]*(?:-arm64|-x64)?|ubuntu[\d.]*(?:-arm64|-x64)?|linux(?:-arm64)?|debian[\d.]*(?:-arm64)?|win64)-(\d+)\.zip$')


def pendientes():
    out = []
    for z in Path(tempfile.gettempdir()).glob('playwright-download-*.zip'):
        m = NOMBRE.match(z.name)
        if not m:
            continue
        dest = CACHE / f'{m.group(1).replace("-", "_")}-{m.group(2)}'
        if (dest / 'INSTALLATION_COMPLETE').exists() or time.time() - z.stat().st_mtime < 20:
            continue
        try:
            with zipfile.ZipFile(z) as f:
                if f.testzip() is not None:
                    continue
        except zipfile.BadZipFile:
            continue
        out.append((z, dest))
    return out


def arreglar():
    for z, dest in pendientes():
        shutil.rmtree(dest, ignore_errors=True)
        dest.mkdir(parents=True)
        # unzip, no zipfile: Chromium.app lleva enlaces simbólicos y permisos que zipfile no recupera
        subprocess.run(['unzip', '-q', '-o', str(z), '-d', str(dest)], check=True)
        (dest / 'INSTALLATION_COMPLETE').touch()
        print(f'descomprimido a mano: {dest.name}')
    shutil.rmtree(CACHE / '__dirlock', ignore_errors=True)


if __name__ == '__main__':
    if '--arreglar' in sys.argv:
        arreglar()
    else:
        sys.exit(0 if pendientes() else 1)
