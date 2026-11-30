# Baut die Patcher-EXE mit eingebetteter Patch-Datei.
# usage: python _tools/build_exe.py
import os
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIST = os.path.join(ROOT, '_dist')
TOOLS = os.path.join(ROOT, '_tools')
WORK = os.path.join(ROOT, '_work', 'pyi')


def main():
    os.makedirs(DIST, exist_ok=True)
    os.makedirs(WORK, exist_ok=True)
    cmd = [
        sys.executable, '-m', 'PyInstaller',
        '--noconfirm', '--clean', '--onefile', '--windowed',
        '--name', 'DS_Deutsch_Patcher',
        '--icon', os.path.join(DIST, 'ds_logo.ico'),
        '--add-data', os.path.join(DIST, 'ds_deutsch_patch.dsp') + ';.',
        '--add-data', os.path.join(DIST, 'ANLEITUNG.txt') + ';.',
        '--add-data', os.path.join(DIST, 'ds_logo.ico') + ';.',
        '--add-data', os.path.join(DIST, 'ds_logo_64.png') + ';.',
        '--distpath', DIST,
        '--workpath', WORK,
        '--specpath', WORK,
        os.path.join(TOOLS, 'ds_deutsch_patcher_gui.py'),
    ]
    print(' '.join(cmd))
    return subprocess.call(cmd)


if __name__ == '__main__':
    sys.exit(main())
