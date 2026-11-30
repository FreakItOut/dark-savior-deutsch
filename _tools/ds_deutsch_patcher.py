#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
DARK SAVIOR - DEUTSCHE FASSUNG (FAN-UEBERSETZUNG)
Patcher fuer selbst erstellte Abbilder (CUE/BIN) der eigenen EU-Disc.

                      *** NUR PRIVATER GEBRAUCH ***
  Bitte keine gepatchten Images weitergeben, hochladen oder verkaufen.
  Du brauchst eine eigene Kopie des Originalspiels (PAL/EU).

Die Patch-Datei enthaelt nur Offsets, Laengen, CRC-Pruefsummen und die
deutschen Bytes.  Keine Original-Spieldaten.

Beispiele (Windows-Konsole):
  python ds_deutsch_patcher.py --auto "C:\\Spiele\\Dark Savior"
  python ds_deutsch_patcher.py --auto "C:\\Spiele\\Dark Savior" --check-only
  python ds_deutsch_patcher.py --track1 "...(Track 1).bin" --track2 "...(Track 2).bin"
  python ds_deutsch_patcher.py --auto . --mode inplace
"""
import argparse
import hashlib
import os
import re
import shutil
import struct
import sys
import zlib
from binascii import crc32

MAGIC = b'DS_DE_01'
FMTVER = 1
SUFFIX = ' (Deutsch)'
PATCH_NAME = 'ds_deutsch_patch.dsp'

# INDEX-Tabelle der Original-CUE (Track 2, PAL/EU)
TRACK2_INDEX = """    INDEX 00 00:00:00
    INDEX 01 00:02:00
    INDEX 02 01:37:43
    INDEX 03 02:14:12
    INDEX 04 02:35:21
    INDEX 05 02:54:51
    INDEX 06 03:15:05
    INDEX 07 03:30:59
    INDEX 08 03:55:71
    INDEX 09 08:48:48
    INDEX 10 11:59:63
    INDEX 11 16:14:21
    INDEX 12 20:10:44
    INDEX 13 24:37:74
"""


def out(s):
    so = getattr(sys, 'stdout', None)
    if so:
        try:
            so.write(s + '\n')
        except UnicodeEncodeError:
            so.write(s.encode('ascii', 'replace').decode('ascii') + '\n')


def err(s):
    se = getattr(sys, 'stderr', None)
    if se:
        try:
            se.write(s + '\n')
        except UnicodeEncodeError:
            se.write(s.encode('ascii', 'replace').decode('ascii') + '\n')


def find_patch(explicit):
    if explicit:
        return explicit if os.path.isfile(explicit) else None
    cands = []
    meipass = getattr(sys, '_MEIPASS', None)
    if meipass:
        cands.append(os.path.join(meipass, PATCH_NAME))
    here = os.path.dirname(os.path.abspath(__file__))
    cands.append(os.path.join(here, PATCH_NAME))
    cands.append(os.path.join(os.getcwd(), PATCH_NAME))
    for c in cands:
        if os.path.isfile(c):
            return c
    return None


def load_patch(path):
    raw = open(path, 'rb').read()
    if raw[:8] != MAGIC:
        raise SystemExit('FEHLER: %r ist keine gueltige Patch-Datei.' % path)
    ulen = struct.unpack('<I', raw[8:12])[0]
    payload = zlib.decompress(raw[12:])
    if len(payload) != ulen:
        raise SystemExit('FEHLER: Patch-Datei unvollstaendig (%d von %d Bytes).'
                         % (len(payload), ulen))
    if payload[:8] != MAGIC or struct.unpack('<I', payload[8:12])[0] != FMTVER:
        raise SystemExit('FEHLER: falsches Patch-Format.')
    pos = 12
    (ndisc,) = struct.unpack_from('<I', payload, pos)
    pos += 4
    discs = {}
    for _ in range(ndisc):
        disc, size = struct.unpack_from('<IQ', payload, pos)
        pos += 12
        sha_o = payload[pos:pos + 20].hex()
        sha_n = payload[pos + 20:pos + 40].hex()
        pos += 40
        (nh,) = struct.unpack_from('<I', payload, pos)
        pos += 4
        hunks = []
        for _ in range(nh):
            off, ln, c = struct.unpack_from('<QII', payload, pos)
            pos += 16
            hunks.append((off, ln, c))
        (bl,) = struct.unpack_from('<I', payload, pos)
        pos += 4
        blob = payload[pos:pos + bl]
        pos += bl
        data, i = [], 0
        for off, ln, c in hunks:
            data.append(blob[i:i + ln])
            i += ln
        discs[disc] = {'size': size, 'sha_o': sha_o, 'sha_n': sha_n,
                       'hunks': hunks, 'data': data}
    if pos != len(payload):
        raise SystemExit('FEHLER: Patch-Datei hat %d unbenutzte Bytes am Ende.'
                         % (len(payload) - pos))
    return discs


def sha1_file(path):
    h = hashlib.sha1()
    with open(path, 'rb') as f:
        for chunk in iter(lambda: f.read(1 << 20), b''):
            h.update(chunk)
    return h.hexdigest()


def parse_cue(path):
    """Liefert die FILE-Eintraege (Dateinamen) in Reihenfolge."""
    names = []
    try:
        text = open(path, 'r', encoding='latin1').read()
    except OSError:
        return names
    for line in text.splitlines():
        m = re.match(r'\s*FILE\s+"([^"]+)"', line, re.I)
        if m:
            names.append(m.group(1))
    return names


def find_tracks(folder, want_size=None):
    """Sucht Track 1 (Datenspur) und Track 2 im Ordner bzw. ueber die CUE."""
    folder = os.path.abspath(folder)
    cues = [f for f in os.listdir(folder) if f.lower().endswith('.cue')]
    for cue in cues:
        p = os.path.join(folder, cue)
        names = parse_cue(p)
        if len(names) >= 2:
            t1 = os.path.join(folder, names[0])
            t2 = os.path.join(folder, names[1])
            if os.path.isfile(t1):
                return t1, (t2 if os.path.isfile(t2) else None), p
    bins = [os.path.join(folder, f) for f in os.listdir(folder)
            if f.lower().endswith(('.bin', '.iso', '.img'))]
    if not bins:
        return None, None, None
    t1 = None
    if want_size:
        for b in bins:
            if os.path.getsize(b) == want_size:
                t1 = b
                break
    if not t1:
        t1 = max(bins, key=os.path.getsize)
    t2 = None
    for b in sorted(bins, key=os.path.getsize, reverse=True):
        if b != t1 and 'track 2' in os.path.basename(b).lower():
            t2 = b
            break
    return t1, t2, None


def out_name(binp, suffix):
    stem = os.path.splitext(os.path.basename(binp))[0]
    stem = re.sub(r'\s*\(Track\s*1\)\s*$', '', stem, flags=re.I).strip()
    return stem + suffix


def make_cue(outdir, t1_name, t2_name=None, suffix=SUFFIX):
    base = t1_name[:-4]
    cue = ['FILE "%s" BINARY' % t1_name,
           '  TRACK 01 MODE1/2352',
           '    INDEX 01 00:00:00']
    if t2_name:
        cue += ['FILE "%s" BINARY' % t2_name,
                '  TRACK 02 AUDIO', TRACK2_INDEX.rstrip('\n')]
    p = os.path.join(outdir, base + '.cue')
    with open(p, 'w', encoding='latin1', newline='') as f:
        f.write('\n'.join(cue) + '\n')
    return p


def process(binp, t2p, m, args):
    out('--- Track 1: %s' % binp)
    if not os.path.isfile(binp):
        err('    FEHLER: Datei nicht gefunden.')
        return False
    if binp.lower().endswith('.cue'):
        err('    FEHLER: Bitte die .BIN (Track 1) angeben, nicht die .cue.')
        return False
    size = os.path.getsize(binp)
    if size != m['size']:
        err('    FEHLER: Groesse passt nicht: Ist %d Bytes, erwartet %d Bytes.'
            % (size, m['size']))
        err('    Verbreiteste Ursachen: kein rohes 2352-Byte-Abbild '
            '(z.B. ISO/2048-Rip) oder die falsche Disc.')
        return False
    data = bytearray(open(binp, 'rb').read())
    view = memoryview(data)
    sha_o = hashlib.sha1(data).hexdigest()
    if sha_o == m['sha_o']:
        out('    Gesamt-Pruefsumme: OK (erwartetes PAL-EU Original).')
    else:
        out('    Gesamt-Pruefsumme: ABWEICHEND (%s...)' % sha_o[:16])
        if not args.force:
            err('    Abbruch. Wenn du sicher bist, dass dein Abbild in Ordnung')
            err('    ist, starte erneut mit --force (dann zaehlt nur der '
                'Block-CRC).')
            return False
    bad = [off for off, ln, c in m['hunks']
           if crc32(view[off:off + ln]) != c]
    if bad:
        err('    FEHLER: %d von %d Bloecken passen nicht (CRC).'
            % (len(bad), len(m['hunks'])))
        err('    Beispiel-Offsets: %s' % str(bad[:8]))
        err('    GESCHRIEBEN WURDE NICHTS. Vermutlich andere Revision.')
        return False
    if args.check_only:
        out('    Testlauf: alle %d Bloecke passen. Nichts geaendert.'
            % len(m['hunks']))
        return True
    for (off, ln, c), new in zip(m['hunks'], m['data']):
        data[off:off + ln] = new
    del view

    outdir = args.out_dir or os.path.dirname(os.path.abspath(binp))
    if args.mode == 'inplace':
        outdir = os.path.dirname(os.path.abspath(binp))
        bak = binp + '.original.bak'
        if not os.path.exists(bak):
            os.replace(binp, bak)
            out('    Sicherungsdatei: %s' % os.path.basename(bak))
        elif not args.overwrite_bak:
            err('    FEHLER: %s existiert bereits.' % os.path.basename(bak))
            return False
        else:
            os.remove(bak)
        outp = binp
    else:
        os.makedirs(outdir, exist_ok=True)
        outp = os.path.join(outdir, out_name(binp, args.suffix) + '.bin')
    with open(outp, 'wb') as f:
        f.write(data)
    del data
    out('    neu geschrieben: %s' % outp)

    sha_n = sha1_file(outp)
    if sha_n != m['sha_n']:
        err('    FEHLER: Nachpruefung fehlgeschlagen.')
        err('       ist:      %s' % sha_n)
        err('       erwartet: %s' % m['sha_n'])
        err('    Bitte diese Datei NICHT benutzen, sie ist defekt.')
        return False
    out('    GEPATCHT UND GEPRUEFT: OK (sha1 %s...)' % sha_n[:16])

    if args.mode == 'copy' and args.cue:
        t1_name = os.path.basename(outp)
        t2_name = None
        if t2p and os.path.isfile(t2p):
            base_out = os.path.splitext(t1_name)[0]
            t2_name = base_out + ' (Track 2).bin'
            dst = os.path.join(outdir, t2_name)
            if os.path.abspath(dst) != os.path.abspath(outp):
                if not os.path.exists(dst) or \
                        os.path.getsize(dst) != os.path.getsize(t2p):
                    out('    kopiere Audio-Track: %s' % t2_name)
                    shutil.copyfile(t2p, dst)
        cue = make_cue(outdir, t1_name, t2_name, args.suffix)
        out('    .cue geschrieben: %s' % os.path.basename(cue))
    return True


def show_info(discs):
    out('Patch-Datei Inhalt:')
    for d, m in discs.items():
        n = len(m['hunks'])
        tot = sum(l for _, l, _ in m['hunks'])
        out('  Disc %d: %d Regionen, %d veraenderte Bytes, Bildgroesse %d Bytes'
            % (d, n, tot, m['size']))
    for d, m in discs.items():
        out('  original sha1: %s' % m['sha_o'])
        out('  deutsch  sha1: %s' % m['sha_n'])


def main():
    ap = argparse.ArgumentParser(
        description='Dark Savior - deutsche Fassung: Uebersetzung auf eigene '
                    'Discs anwenden.')
    ap.add_argument('--patch', help='Pfad zur Patch-Datei (%s). Standard: '
                    'neben diesem Tool.' % PATCH_NAME)
    ap.add_argument('--track1', metavar='TRACK1.BIN',
                    help='Track-1-Abbild deiner Disc (BIN, roh 2352 B/Sektor).')
    ap.add_argument('--track2', metavar='TRACK2.BIN',
                    help='Track-2-Abbild (Audio, unveraendert).')
    ap.add_argument('--auto', metavar='ORDNER',
                    help='Ordner mit CUE/BIN; Track 1/2 werden erkannt.')
    ap.add_argument('--check-only', action='store_true',
                    help='Nur pruefen, ohne etwas zu aendern.')
    ap.add_argument('--force', action='store_true',
                    help='Abweichende Gesamt-Pruefsumme akzeptieren '
                         '(Block-CRC zaehlt trotzdem).')
    ap.add_argument('--mode', choices=('inplace', 'copy'), default='copy',
                    help='copy: neue Datei schreiben (Standard); '
                         'inplace: Original ersetzen (*.original.bak).')
    ap.add_argument('--out-dir', metavar='ORDNER',
                    help='Zielordner fuer --mode copy.')
    ap.add_argument('--suffix', default=SUFFIX,
                    help='Anhang fuer neue Dateinamen (Standard: %r).' % SUFFIX)
    ap.add_argument('--overwrite-bak', action='store_true',
                    help='Vorhandene *.original.bak ersetzen.')
    ap.add_argument('--cue', action='store_true',
                    help='Neue .cue erzeugen und Audio-Track mitkopieren.')
    ap.add_argument('--info', action='store_true',
                    help='Nur Informationen ueber die Patch-Datei anzeigen.')
    args = ap.parse_args()

    pp = find_patch(args.patch)
    if not pp:
        err('Patch-Datei nicht gefunden: Bitte --patch PFAD angeben, oder '
            '%s in denselben Ordner legen.' % PATCH_NAME)
        return 2
    out('Patch-Datei: %s' % pp)
    discs = load_patch(pp)
    disc = discs[min(discs)]
    if args.info:
        show_info(discs)
        return 0

    t1 = args.track1
    t2 = args.track2
    if args.auto:
        f1, f2, _cue = find_tracks(args.auto, disc['size'])
        if not t1:
            t1 = f1
        if not t2:
            t2 = f2
    if not t1:
        ap.print_help()
        err('')
        err('FEHLENDE ANGABE: --track1 BIN oder --auto ORDNER verwenden.')
        return 2
    ok = process(t1, t2, disc, args)
    out('')
    if args.check_only:
        out('TESTLAUF: %s' % ('alles in Ordnung.' if ok else 'Fehler.'))
    else:
        out('ERGEBNIS: %s' % ('erfolgreich gepatcht.' if ok else 'Fehler.'))
    return 0 if ok else 1


if __name__ == '__main__':
    sys.exit(main())
