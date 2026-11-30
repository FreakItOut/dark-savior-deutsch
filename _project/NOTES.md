# Dark Savior Übersetzung – Technische Notizen

Letzter Stand: 2026-11-09 (Phase 3 fertig, Phase 2/4 in Arbeit)

## 1. Disc-Grundlagen

- EU-Disc: `Original_CD/Dark Savior (Europe) (Track 1).bin` (113 646 288 B, MODE1/2352)
  + Track 2 (Audio 263 440 464 B).
- Track-1-SHA256 der EU-Disc = `2bee139eb6c66177d831547f43ab8bf5ba104d9212028295ebdd619b1a3bae9e`
  (identisch zu `P.source_sha256` im FR-Patch).
- Byte-Offset-Formel für Datei-Inhalte:
  `discByte = (extent + floor(fileOff/2048)) * 2352 + 16 + (fileOff % 2048)`
  (Beweis via FR-Patch-Record @90461 = `CAPOT OUVERT`).
- ISO-Lesung per `makeFsm` (`_tools/iso_fs.js`), komplette Listen `_work/iso_files_de.json`,
  `_work/iso_files_fr.json` (542 Dateien mit extent).

## 2. FR-Patch-Format

- HTML mit `const P = {...}`: 284 Records `{offset, data: base64}`, Sektorausrichtung 2352.
- `_work/fr_patch.json` extrahiert (Serien: Source/Output SHA256).
- FR-Track-1 (`_work/fr_track1.bin`) SHA256 `883cf5cc…`, gebaut/verifiziert.
- FR verlangt JP-Track 2 (`D14E0109…`, 271 667 760 B) für das CDDA-LBA-Layout; unser DE-Build
  bleibt bei der EU-Audiospur, keine JP-Abhängigkeit.

## 3. Text-Layer-Fakten (wichtig!)

- **Plain-ASCII-Slots** existieren in fixen Slots mit Steuerbytes (0xFE = Zeile, 0xFF = Ende, sonst NUL-Padding)
  in `0BOOT.BIN`, `PROGRAM.439` (Sound-Test), `PROGRAM.495` (Titel-/Menü-Hinweise).
- Die sichtbaren Screens (Hauptmenü „Start"/„Sound Test", Sound-Test-Liste, Story-Dialoge) sind
  **nicht plain ASCII**: Beweise:
  - „Sound Test" existiert als ASCII nur 1× (in `PROGRAM.439@167504` Header-String),
  - „Start“, „Press Start Button“, „Begin“, „Erase" fehlen als ASCII komplett,
  - Original-Disc zeigt denselben (leeren) Sound-Test-Screen wie unsere Disc.
- Der sichtbare Text lebt im **Bitmap-/Glyph-Layer** des Game-Codec.

## 4. Codec-Erkenntnisse (Phase 2)

- EU↔FR-Delta: **3,24 Mio. geänderte Bytes über 91 Dateien**, Pixel-Werte (0x00/0x0C/0x18/0x24/0x30/0x44, `FF↔00`, XOR-Familien) →
  changed data sind 4bpp-/Glyphen-Pixel, kein Klartext.
- FR’s eigene Werkzeuge laut FR-Autor (Arunotaku): 4 Font-Tabellen als PNG exportieren, Titel-/Intro-Grafiken
  je Parallel, Script-Text je Parallel. D.h. der FR-Autor hat die Dialoge und Menütexte als
  **Sprite-Bitmaps mit Glyph-IDs** neu geschrieben.
- `0BOOT.BIN @0x62830` ist eine **Sprungtabelle/Maschinencode-Offsets** (Werte > 0xFFFF), keine Glyph-Tabelle.
  FR verschiebt Offsets (-4/-12/-348) = klassische Codshift nach Patch.
- FR-Diff in den Scene-Dateien (056/069/011/030/078 …) ist **fast überall statisch** (~1020 diff-Bytes pro 1KB-Block) →
  FR spielet eine neue Kodierung ein, die den lokalen Font-Patch nicht allein durch macht. Glyph-Sprites sind
  in den Scene-Dateien gebündelt.
- Identische Tile-Runs (056 ↔ 011 ↔ 078): wiederverwendete Szenen-/Tile-Ressourcen (siehe `_work/tile_copies.json`).

## 5. Phase-3 (fertig): System-/Menü-HUD-Slots

- `_project/text/de_slots.json`: 49 Slots (0BOOT ×3, PROGRAM.495 ×13, PROGRAM.439 ×33).
- Tool: `_tools/apply_all_de.js` (Textlausäge sortiert, Kollisions-Handling; Basis in `apply_de.js`).
- Disc-Ausgabe in `_dist/` — final `de_track1.bin` SHA256 `8ed06317a149eae394b6ddd3380d2daa926346a8892d9d32e10dc65bd74892b4`.
- Auss der Disc extrahierenfonnete Dateien für SSP-Distribution: `_tools/extract_patch_files.js`
  → `_dist/patch-files-de/` (0BOOT.BIN, PROGRAM.439, PROGRAM.495).

## 6. Phase 2/4 = fünf konkrete weitere Schritte

1. **Font-Atlas finden**: In den FR-changed Dateien den identischen Tile-Run und die
   Font-Tile-Bitmap-Muster gruppieren (siehe `_tools/tiles_map.js`, `tiles_runs.js`); der
   identische Tile-Block über Scenes hinweg ist ein Satz von Font-/Sprite-Tiles.
2. **Tile-Decoder fixieren**: `tiles_variants16.js`-Konventionen prüfen; die richtige
   Layout-Variante wird aus dem visuellen Vergleich EU↔FR bestimmt (Deltas in 4bpp).
3. **Glyph-ID-Encoding auswerten**: die FR-Dialogtexte aus der FR-Disc *lieren* (weil
   FR die neuen Glyphs neben den Originalen einbaut), die Glyph-ID-Zuordnung ablesen
   und eine deutsche eigentliche Encoding-Pipeline vorbereiten.
4. **Änderungen zweimal anfuerung**: die neue deutsche Tile-Strömung direkt in die
   Disc einbauen (analog `apply_all_de.js`).
5. **Verifikation im Emulator** durch dich (am Hauptmenü/Dialogueleichte Vorbild).

## 7. Tools (Übersicht)

- Disc-/ISO: `iso_fs.js`, `iso_list_all.js`, `extract_all.js`, `sector_diff.js`, `file_diff.js`.
- FR-Patch: `extract_patch.js`, `apply_patch.js`.
- Slot-Translation: `apply_de.js`, `apply_all_de.js`, `extract_patch_files.js`, `corpus.js`,
  `pairs.js`, `pairs_clean.js`, `scanstrings.js`, `scanstrings2.js`, `master_text.js`, `master_text2.js`, `master_text3.js`.
- Codec-Untersuchung: `codec_probe.js`, `scene_diff_stats.js`, `char_table.js`, `char_table2.js`,
  `tile_view.js`, `tiles_bmp.js`, `tiles_diff_bmp.js`, `tiles_map.js`, `tiles_runs.js`,
  `tiles_variants.js`, `tiles_variants16.js`, `search_fr_words.js`, `search_menu_words.js`.

## 8. Offene Punkte / Risiken

- Codec des Dialog-/Font-Layer noch nicht vollständig entschlüsselt.
- FS-Datei-Position der Sprite-Tiles unklar (wahrscheinlich gepackt im Scene-Layer).
- German iso_font übergabe: ja — disc-build kann mit FR-PNG-Way überspielt werden; selbst kein
  Emulator in Session: alle Verifikation über Discbytes und Nutzer-Tests.
