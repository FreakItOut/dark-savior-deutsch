# Build der verteilbaren Patch-Datei fuer die deutsche Dark-Savior-Fassung.
#
# Enthaelt NUR: Offsets, Laengen, CRC32 der Originalbytes, die deutschen
# Ersatzbytes und SHA-1 der Original-/Ziel-Abbilder. Keine Spieldaten.
#
# usage: python _tools/build_patch_file.py
import hashlib
import os
import shutil
import struct
import sys
import zlib
from binascii import crc32

MAGIC = b'DS_DE_01'
FMTVER = 1
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ORIG = os.path.join(ROOT, 'Original_CD',
                    'Dark Savior (Europe) (Track 1).bin')
PATCHED = os.path.join(ROOT, 'Deutsch_Patch',
                       'Dark Savior (Deutsch) (Track 1).bin')
OUT_DIR = os.path.join(ROOT, '_dist')
OUT_PATCH = os.path.join(OUT_DIR, 'ds_deutsch_patch.dsp')
OUT_SHA = os.path.join(OUT_DIR, 'sha1_checkliste.txt')


def sha1(data):
    return hashlib.sha1(data).hexdigest()


def diff_runs(a, b, merge_gap=8):
    out = []

    def rec(lo, hi):
        if a[lo:hi] == b[lo:hi]:
            return
        if hi - lo <= 64:
            out.append((lo, hi - lo))
            return
        m = (lo + hi) // 2
        rec(lo, m)
        rec(m, hi)

    rec(0, len(a))
    out.sort()
    runs = []
    for off, ln in out:
        if runs and off - (runs[-1][0] + runs[-1][1]) < merge_gap:
            runs[-1][1] = off + ln - runs[-1][0]
        else:
            runs.append([off, ln])
    return [(o, l) for o, l in runs]


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    a = open(ORIG, 'rb').read()
    b = open(PATCHED, 'rb').read()
    if len(a) != len(b):
        sys.exit('Groesse weicht ab: %d vs %d' % (len(a), len(b)))
    runs = diff_runs(a, b)
    changed = sum(l for _, l in runs)
    frac = changed / len(a) * 100
    print('Regionen: %d, Bytes: %d (%.4f%%)' % (len(runs), changed, frac))
    print('orig   sha1: %s' % sha1(a))
    print('deutsch sha1: %s' % sha1(b))
    if frac > 2.0:
        sys.exit('zu grosser Diff - falsche Basis?')

    payload = bytearray()
    payload += MAGIC
    payload += struct.pack('<II', FMTVER, 1)
    payload += struct.pack('<IQ', 1, len(a))
    payload += bytes.fromhex(sha1(a))
    payload += bytes.fromhex(sha1(b))
    payload += struct.pack('<I', len(runs))
    blob = bytearray()
    for off, ln in runs:
        payload += struct.pack('<QII', off, ln, crc32(a[off:off + ln]))
        blob += b[off:off + ln]
    payload += struct.pack('<I', len(blob)) + blob

    # Selbsttest: aus dem Original rekonstruieren
    raw = bytes(payload)
    pos = 8 + 8
    _disc, _size = struct.unpack_from('<IQ', raw, pos)
    pos += 12
    sha_o = raw[pos:pos + 20].hex()
    sha_n = raw[pos + 20:pos + 40].hex()
    pos += 40
    (nh,) = struct.unpack_from('<I', raw, pos)
    pos += 4
    hunks = []
    for _ in range(nh):
        off, ln, c = struct.unpack_from('<QII', raw, pos)
        pos += 16
        hunks.append((off, ln, c))
    (bl,) = struct.unpack_from('<I', raw, pos)
    pos += 4
    data = bytearray(a)
    i = 0
    ok = 0
    for off, ln, c in hunks:
        if crc32(data[off:off + ln]) == c:
            data[off:off + ln] = raw[pos:pos + bl][i:i + ln]
            ok += 1
        i += ln
    if sha1(data) != sha_n:
        sys.exit('Selbsttest FEHLGESCHLAGEN')
    print('Selbsttest ok (%d/%d Bloecke)' % (ok, nh))

    comp = zlib.compress(raw, 9)
    final = MAGIC + struct.pack('<I', len(raw)) + comp
    with open(OUT_PATCH, 'wb') as f:
        f.write(final)
    print('Patch: %s (%d Bytes)' % (OUT_PATCH, len(final)))

    shutil.copyfile(os.path.join(ROOT, '_tools', 'ds_deutsch_patcher.py'),
                    os.path.join(OUT_DIR, 'ds_deutsch_patcher.py'))
    shutil.copyfile(os.path.join(ROOT, '_tools', 'ds_deutsch_patcher_gui.py'),
                    os.path.join(OUT_DIR, 'ds_deutsch_patcher_gui.py'))

    lines = ['Pruefsummen fuer die deutsche Fassung',
             'Dark Savior (Europe), Track 1', '',
             'orig_sha1     = dein UNBEARBEITETES Track-1-Abbild',
             'deutsch_sha1  = nach dem Patchen', '',
             'track;groesse_bytes;orig_sha1;deutsch_sha1',
             '1;%d;%s;%s' % (len(a), sha1(a), sha1(b))]
    with open(OUT_SHA, 'w', encoding='ascii', newline='\n') as f:
        f.write('\n'.join(lines) + '\n')
    print('wrote %s' % OUT_SHA)


if __name__ == '__main__':
    main()
