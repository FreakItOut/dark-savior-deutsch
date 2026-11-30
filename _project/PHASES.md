# Dark Savior Übersetzung – Phasenstruktur

Analog zum Panzer Dragoon Saga Übersetzungsprojekt.

## Phase 1 – Analyse & Werkzeuge ✔
- ISO9660-Dateisystem (542 Dateien) geparst.
- FR-Patch-HTML dekodiert (284 Base64-at-Offset-Records, SHA256-Checks): `_work/fr_patch.json`.
- Sektor-Diff EU↔FR → Textregionen (`_work/sector_diff.json`).
- Slots der System-/Menü-/Sound-Test-Texte kartographiert.
- Tools: `_tools/*.js` (iso_fs, apply_patch, sector_diff, pairs/scanstrings/master_text…).

Deliverables: `_work/fr_track1.bin` (SHA-verifiziert), `_work/pairs/*.md`,
`_work/alltext/*.md`, `_work/master_text.md`.

## Phase 2 – Codec / Story-Text ◀
- Story-Dialogtexte sind **nicht** plain-ASCII, sondern per-Parallel-Skript codiert.
- Codec knacken: SH2-Disassembly von `0BOOT.BIN` (Capstone installiert, Alignment-Problem unsett).
  Glyph-Mapping-Tabelle bei Off. ~403488 (BE16) als Referenzquelle.
- Ziel: Decoder/Encoder für Story-Textblöcke in `D_SAVIOR/PROGRAM.NNN`.

## Phase 3 – Menü-/Systemtexte übersetzen ◀
- Offsets via FR-Spiegel korreliert: `0BOOT.BIN`, `D_SAVIOR/PROGRAM.439` (Sound Test),
  `D_SAVIOR/PROGRAM.495` (Titel-/Endscreen + YES/NO/CONTINUE).
- Handcrafted deutsche Übersetzungen: `_project/text/de_slots.json`.
- Disc-Bau: `_tools/apply_de.js` → `_dist/`.

## Phase 4 – Grafik / Font (Umlaute) ◀
- FR hat Akzenten durch Modifikation der Glyph-Zuordnung (0x01-Zeichen) erreicht.
- Deutsch braucht Ä/Ö/Ü/ß → Font-Glyph-Erzeugung (PNG-Export/-Import der 4 Fonts),
  Titel-/Intro-Grafiken je Parallel.

## Phase 5 – Vertrieb & Test
- `.cue` + Binärdateien in `_dist/`, HTML-Patcher im FR-Stil (`Appliquer_1.0.0_DEUTSCH.html`).
- Test im Saturn-Emulator (SSF / Mednafen / Yabause) durch den Nutzer.
