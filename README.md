# Dark Savior — Deutsche Fassung (Fan-Übersetzung)

Deutsche Textfassung der **PAL/EU-Version** von *Dark Savior*
(Sega Saturn). Der Patcher schreibt die Übersetzung direkt in **eigene
BIN/CUE-Abbilder** der Original-Disc. Es werden keine Disc-Images
veröffentlicht.

> **Nur privater Gebrauch.** Du brauchst eine eigene, legal erworbene
> PAL/EU-Kopie. Keine Weitergabe von Original- oder gepatchten Images.

## Status

- **2.816 / 2.816 Dialoge** übersetzt (kontextueller Huffman-Code,
  Round-Trip byte-exakt geprüft)
- **Item-Buch (DATA-Seite):** 228 Einträge — Namen, Beschreibungen und
  Ausrüstung
- **Speicher-/Datei-Menü:** 60 Einträge (Start, Entf., NEUE DATEN,
  Ortsnamen, Dialogtexte)
- **Echte Umlaute** (ä ö ü ß Ä Ö Ü) in Dialogen und Buch, inkl.
  angepasster Breitentabellen
- Längenregel: kein Text ist länger als der verfügbare Platz; benachbarte
  Spieldaten werden nicht überschrieben.
- QA: 0 Abweichungen bei der Satzzeichen-Prüfung (DE vs. EN)

Eine Einschränkung: Im **Speichermenü** steht bewusst **„Entf."** statt
„Löschen". Die dort verwendete Schrift liegt nicht als Tabelle auf der
Disc (Laufzeit-/BIOS-Font); ein „ö" ist dort ohne Engine-Eingriff nicht
einbaubar. Alle übrigen Texte nutzen echte Umlaute.

## Voraussetzungen

- Eigene Dark-Savior-Disc (PAL/EU) als **rohes BIN/CUE-Abbild**
  (2352 Bytes/Sektor, Track 1 + Track 2)
- Windows 10/11 für die EXE (kein Python nötig)

## Benutzung

1. Eigene Disc als BIN/CUE auslesen.
2. `DS_Deutsch_Patcher.exe` starten.
3. „Disc automatisch finden…" (oder Track-1-BIN über „Wählen…").
4. „Nur prüfen (nichts ändern)" — Testlauf.
5. „Patch anwenden".

Modi:

| Modus | Verhalten |
|---|---|
| **Direkt ersetzen** | Original wird ersetzt, vorher `*.original.bak` |
| **Neue Dateien schreiben** | neue Dateien, optional mit `.cue` und kopiertem Audio-Track |

Ergebnis (Modus „Neue Dateien schreiben"):

```
Dark Savior (Europe) (Deutsch).bin             (gepatchter Track 1)
Dark Savior (Europe) (Deutsch) (Track 2).bin   (Audio, unverändert)
Dark Savior (Europe) (Deutsch).cue
```

Ohne EXE:

```bash
python ds_deutsch_patcher.py --auto "C:\Spiele\Dark Savior"
python ds_deutsch_patcher.py --auto "C:\Spiele\Dark Savior" --check-only
```

## Wie der Patch funktioniert

Die Patch-Datei enthält ausschließlich:

- Byte-Offsets der geänderten Bereiche und deren Länge
- eine **CRC32 der Original-Bytes** je Bereich
- die deutschen Ersatz-Bytes
- **SHA-1** von Original- und Zielspur (nur zur Identifikation)

Umfang: **65 Regionen, 110.006 Bytes (0,097 % der Disc)**.
Beim Patchen wird jeder Block gegen seine CRC geprüft; erst wenn alle
passen, wird geschrieben. Danach wird das Ergebnis über die Ziel-SHA-1
verifiziert.

### Prüfsummen (Track 1)

```
Original (PAL/EU)  SHA-1  f620789ddec4023d24cf6f4f63072d847ab1e87b
Deutsch            SHA-1  ee4b781c74959b4ba452fea5efcc007ef39b16f5
Größe                     113.646.288 Bytes
```

## Repository-Aufbau

| Pfad | Inhalt |
|---|---|
| `_tools/` | Build-Werkzeuge (Node.js) und Patcher (Python) |
| `_project/` | Technische Notizen, Chronik, Buch-Analyse |
| `_dist/` | Anleitung, Prüfsummen, Patch-/Patcher-Quellen (Binaries nur als Release) |
| `Deutsch_Patch/` | lokaler Test-Build (nicht im Repository) |
| `Original_CD/` | eigene Disc-Abbilder (nicht im Repository) |

Nicht im Repository: Disc-Images, Arbeitsordner `_work/`,
`DS_Deutsch_Patcher.exe` und `ds_deutsch_patch.dsp` — diese werden als
GitHub-Release bereitgestellt.

## Aus dem Quelltext bauen

Voraussetzungen: Node.js 18+, Python 3.8+ (mit PyInstaller für die EXE),
eine eigene EU-Track-1 in `Original_CD/`.

```bash
node _tools/build_de.js
node _tools/build_menu_de.js
node _tools/build_buch_de.js --track=_work/de_track1.bin --out=_work/buch_PROGRAM004.bin
node _tools/verify_de.js          # Dialoge + Terminator
node _tools/r202b.js              # QA Satzzeichen
python _tools/build_patch_file.py # _dist/ds_deutsch_patch.dsp
python _tools/build_exe.py        # _dist/DS_Deutsch_Patcher.exe
```

## Rechtliches

Privates Fan-Projekt ohne Verbindung zu SEGA.

- Nur für den privaten Gebrauch mit der eigenen, legal erworbenen
  PAL/EU-Kopie.
- **Keine** Weitergabe von Original- oder gepatchten Disc-Images.
- *Dark Savior* und alle Marken gehören SEGA. Diese Übersetzung ist
  Fan-Inhalt und kein offizielles Produkt.

## Danksagung

- SaviorVGP für den französischen Patch, der als Vergleichsreferenz für
  die Codec- und Font-Analyse diente
- der Saturn-Emulator-Community (YabaSanshiro) für die Testumgebung
