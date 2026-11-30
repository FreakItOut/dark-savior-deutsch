# Buch-Analyse (DATA-Seite): Textquelle + Schrift — Stand 28.11.2026

Fortsetzung von `BUCH_HANDOFF.md`. Reine statische Analyse (Disc + Save-State +
Ghidra), keine Emulator-Tests.

**Kurzantwort:** Der **Codec ist gefunden** (LZSS, vollständig dekompiliert und in
JS nachgebaut), die **Datentabelle war falsch gelesen** (nicht 13 Einträge,
sondern 82), und die Buch-Daten sind **komprimierte 4bpp-Kachelbilder**. Die
**Serifenschrift und der Item-Text als Zeichen** sind noch **nicht** lokalisiert.
Die 8×12-Schrift (`0x2A7774`) ist als Kandidat **neu** aufgetaucht und wurde
bisher **nie** genulltestet.

Alle neuen Werkzeuge: `_tools/r600a.js` … `_tools/r643a.js`,
Ghidra: `_tools/ghidra/DECOMP2.java` (erzwingt Funktion + dekompiliert).

---

## 1. KORREKTUR der Übergabe: die Zeigertabelle hat 82 Einträge

`BUCH_HANDOFF.md` sagt „`0x17B00`: Zeigertabelle, 13 Einträge". Das ist falsch:
`0x17B00` ist **Eintrag 63** einer Tabelle, die bei **Datei `0x17A04` =
RAM `0x2A9A04`** beginnt und **82 Einträge** hat (letzter Eintrag @`0x17B48`).
Beweis: Eintrag 63 ist `0x2AD9BA` = Datei `0x1B9BA` — genau der „Datensatz 0"
aus dem Handoff. Die Tabelle endet bei `0x17B4C`, dort beginnt der erste
Datensatz (`12 22 21 32 …`). Werkzeug: `_tools/r608a.js`, `_tools/r604a.js`.

Modul-Grenzen (bestätigt): **PROGRAM.004 = 253953 B (0x3E001)**,
geladen bei `0x292000` ⇒ RAM `0x292000..0x2D0001`, **Datei = RAM − 0x292000**.
(RAM-Adressen `0x2D9000`, `0x2E1004` usw. sind dagegen **WRAM-L**, nicht Modul.)

### Aufbau der 82 Einträge

| Index | Größe | Inhalt |
|---|---|---|
| 0 | 32 B | eine rohe 4bpp-Kachel 8×8 (immer gezeichnet, s. §3) |
| 1 … 43 | je 288 B | **24×24-Sprites** (3×3 Kacheln), **roh, unkomprimiert** = Item-/Objekt-Icons |
| 44 … 53 | je 32 B | einzelne 8×8-Kacheln |
| 54 … 81 | 264 … 3032 B | **komprimierte Datensätze**: `[u16BE Länge][LZSS-Daten][Pad auf gerade]` |

Beleg Icons: `_work/spr_3x3.png` (Kontaktabzug aller 44) zeigt eindeutig
Schlüssel, Fläschchen, Bücher, Gehirn, Schriftrollen usw. — also Item-Icons.

Datensatz-Grenzen (Auszug, Datei-Offsets):
`54:0x1AD0C, 63:0x1B9BA, 70:0x1CCC8, 71:0x1CEFC, 75:0x1D9BE, 76:0x1E06E,
79:0x1EF00, 80:0x1F3FC, 81:0x1FFD6`. Ende von 81 = **`0x20883`**
(= `0x1FFD6 + 2 + 0x8AB`).

---

## 2. Der Renderer-Pfad ist vollständig geklärt (Ghidra)

```
FUN_0029D1C4(dst)                       ; Buchseiten-Routine
  FUN_0029F3A0(dst+0x20, 0, 4, 0xC, 2, Tabelle[0],              0x8000, 0)
  FUN_0029F3A0(dst+0x20, 0, 6, 0xC, 2, Tabelle[Global+1],       0x8000, 0)
      Global = Byte @ 0x2FB005  („aktueller Item-Slot")
        ↓
  FUN_002a3620(out, recordPtr, 0x2D9000)
        ↓
  FUN_002a6be8(out, src, src&0xFF, buf)      ; Bild-Struktur initialisieren
        out+0x00 = Quellzeiger (Datensatz)
        out+0x04 = arg & 0xFF
        out+0x08 = 0
        out+0x0C = Ringpuffer = 0x2D9000      ; WRAM-L!
        out+0x10 = 0x0FEE                     ; Ring-Schreibposition (Start)
        out+0x20 = Flags (Bit7 = „Match läuft")
        memset(0x2D9000, 0, 0xFEE)
        ↓
  FUN_0029F3A0 blittet via FUN_002a1f5c (Rechteck füllen mit 0xF000) und
  FUN_002a1f14(dst, kachelIndex, srcStruct):
        Zieladresse = dst[+0x20] + index*32  (bzw. *0x40 wenn dst+0x30 & 0x40)
        → FUN_002a6c14(src, ziel, 0x20)  →  pro Byte: FUN_002a6c88(src)
        dst[+0x28]/[+0x2C] = min/max Kachelindex (VRAM-Transferbereich)
```

Das gezeichnete Rechteck ist **12×2 Kacheln = 96×16 Pixel** — also ein
**Namens-/Label-Streifen**, keine ganze Seite. Das erklärt, warum ein
Item-Datensatz (bis 3 KB) nicht komplett gezeichnet wird: es wird nur der
Anfang benutzt (bzw. die Kachelzahl ist ein Stride, kein Gesamtmaß).

Zweite identische Kopie derselben Kette: `FUN_002a1c64` → `FUN_002a34d4`
(dort zusätzlich eine einfache Byte-RLE-Variante).

---

## 3. DIE ENTSCHEIDUNG: LZSS-Decompressor gefunden

**`FUN_002a6c88`** (RAM) = der Dekompressor. Konstanten belegt aus:
`0x2A6DCC = 0x0100`, `0x2A6DCE = 0x0FFF`, `0x2A6DD0 = 0xFF00`
(alle als u16 in der Literal-Insel `0x2A6DC0…`, geprüft mit `_tools/r614a.js`).

Format (exakt aus dem dekompilierten Code):

- Ringpuffer **4096 B** (Maske `0x0FFF`), beim Start **genullt**,
  Schreibzeiger startet bei **`0x0FEE`**.
- **Flag-Byte**: `bits >>= 1`; wenn `(bits & 0x100) == 0`, neues Byte laden:
  `bits = 0xFF00 | byte`. ⇒ 8 Token pro Byte, **LSB zuerst**.
- **Bit = 1 → Literal**: 1 Byte aus dem Eingabe-Strom, an Ringposition
  schreiben und ausgeben.
- **Bit = 0 → Match**: zwei Bytes `b1,b2` lesen:
  - Offset  = `((b2 & 0xF0) << 4) | b1`  (12 Bit, 0…0xFFF)
  - Länge   = `(b2 & 0x0F) + 2`          (2…17)
  - Kopie aus dem Ring mit Überlappung erlaubt.
- Ende: Eingabe erschöpft (Restzähler in Struktur `+0x04`).
  *Hinweis:* der Code setzt `+0x04` aus `arg & 0xFF` (beobachtet, s. §2) —
  ob das wirklich der Restzähler ist, ist offen; beim Dekodieren ist die volle
  Datensatzlänge zu nehmen (so validiert, §3 „Belege").

**Referenz-Implementierung in JS:** `_tools/r618a.js` (Funktion `lzss()`),
Wiederverwendung in `r624a.js`, `r638a.js`, `r641a.js`, `r642a.js`.

### Belege, dass der Decoder stimmt

- Übersetzungsverhältnisse 1,35× … 2,3× (plausibel für LZSS auf Grafik).
- **Unveränderte Datensätze** (63, 70, 77, 78) liefern für EU und FR
  **byte-identische Ausgabe (100 %)** — der Decoder ist deterministisch und
  beide Discs benutzen dasselbe Format.
- **Von FR geänderte Datensätze** liefern zwar **andere Ausgabelängen**
  (+39…+387 B), obwohl ihre **komprimierte** Länge deutlich **kleiner** ist —
  z. B. Datensatz 71: EU 1400 B → 2678 B, FR **733 B → 2844 B**. Ein
  Encoder/Decoder-Paar, das auf beiden Discs funktioniert.

---

## 4. Was FR wirklich geändert hat (PROGRAM.004, EU↔FR)

`_work/fr_PROGRAM004.bin` vs. `_work/PROGRAM004.bin` (`_tools/r600a.js`):
**51 254 Diff-Bytes, 24 Cluster**.
(Provenienz: `_work/fr_PROGRAM004.bin` ist der vorhandene FR-Extrakt vom
12.11.2026, gleiche Dateigröße 253953 B. Gegenprobe: die 82-Zeiger-Tabelle
`0x17A04` ist dort byte-gleich, und die Diffs liegen genau auf den
Font-Glyphen und den Datensätzen — konsistent mit der FR-Disc.)

| Cluster | Bedeutung |
|---|---|
| `0x15804..0x161B9` | Glyphen der **8×15-Dialogschrift** (Akzente) — bekannt |
| `0x18E9A..0x18F9E` | **ein einziges** 24×24-Icon (Eintrag 18, 138/288 B) |
| `0x1CEFC..0x20883` | Datensätze **71, 75, 76, 79, 80, 81** (komplett rekomprimiert) |
| `0x20A09..0x20E71` | 1 Byte + Umfeld (`67`→`61`) |
| `0x2269C..0x23FBF` | Zellisten-/Bilddaten (`0F 23 0F 35 …`-Muster) |
| `0x246FB..0x25FD4` | dito |
| `0x28454..0x2C559` | **weitere LZSS-Datensätze** (16,6 KB) |
| `0x2DA68..0x2FBCC` | **zweite Datensatzgruppe** (s. §5) |
| `0x30320..0x30AB6`, `0x31FF6..0x32135` | kleinere Blöcke |

Die Datensätze **54…70, 72, 73, 74, 77, 78 sind unverändert** — sie enthalten
also keinen übersetzten Text (Grafik).

---

## 5. Zweite Datensatzgruppe (nicht in der 82er-Tabelle)

Zwei weitere Zeigertabellen (`_tools/r635a.js`):

- **Datei `0x2DA20`** (5 Zeiger) → `0x2DA64, 0x2E29A, 0x2E6EA, 0x2EC40, 0x2F1D8`
  (RAM `0x2BFA64 … 0x2C11D8`)
- **Datei `0x2DA48`** (7 Zeiger) → `0x2F914, 0x2F9D4, 0x2FA82, 0x2FB2C, 0x2FBCC,
  0x301FC, 0x3031C, 0x30916`
  (RAM `0x2C1914 … 0x2C2916`; die Cluster `0x30320..0x30AB6` liegen genau darin)

Datensatz bei `0x2DA64`: Kopf 4 B (`00 00 16 08`), dann `u16BE Länge`
= **0x082F (EU) / 0x075F (FR)** ab `0x2DA68`, dann LZSS-Daten ab `0x2DA6A`.
Die Tabelle ist in EU und FR **byte-gleich** ⇒ die FR-Datensätze müssen auf die
EU-Länge gepolstert sein (Beleg: der Diff-Cluster endet exakt an der
EU-Datensatzgrenze `0x2FBCC`).

Auch hier: **LZSS**, und mittendrin die bekannten Zellisten
`0F 23 0F 35 0F 47 0F 59 0F 6B … +0x12` — also das **`[page][lo]`-Glyph-System
aus 514/515** (R.28). Das ist der stärkste Hinweis darauf, wie die Buchseite
ihren Text adressiert.

---

## 6. Schrift-Status

### Gefunden und gerendert (neu belegt)

`PROGRAM.004` enthält **genau zwei** 1bpp-Font-Deskriptoren:

| Deskr. | Felder | Glyphen | Bild |
|---|---|---|---|
| `0x15738` | w=8 h=15 bpp=1 first=0x21, data=0x2A7C3A, end=0x2A8207 | Datei `0x15C3A` | `_work/font8x15.png` |
| `0x1574C` | w=8 h=12 bpp=1 first=0x21, data=0x2A7774, end=0x2A7BDC | Datei `0x15774` | `_work/font8x12.png` |

Die **8×12-Schrift** (`_tools/r629a.js`) ist eine saubere **Monospace-Sans-Serif**
mit **vollständigen Latin-1-Akzenten** (é è ê à ü ö ñ …). Sie ist damit ein
Kandidat für die BIOS-/Konsolen-Texte — **und sie wurde bisher nie genullt**
(Buchtest12 hat nur die 8×15-Glyphen `e/a/o/r` genullt).

### Nicht gefunden

Die **Serifenschrift** von Buch + Speichermenü. Sie ist **nicht** unter den
24×24-Icons, **nicht** in `0x17B50..0x1B900` (das sind Icons), **nicht** in den
beiden 1bpp-Deskriptoren. Sie liegt vermutlich in einem der noch **nicht**
genullten Bereiche:

- `PROGRAM.004 0x0..0x15500` (Code + Literale, 87 KB)
- `0BOOT.BIN 0x0..0x40000` (256 KB)
- `PROGRAM.506 0x0..0x10000` und `0x24D00..0x25605`
- `PROGRAM.003 / 005 / 007 / 516…529`

### Item-Text

Weiterhin **kein** ASCII/16-Bit, auch nicht XOR/verschoben (bestätigt:
`_tools/r625a.js`/`r626a.js` — 1278 ASCII-Runs ≥6 B in PROGRAM.004, **alle**
SH-2-Code/Literale, **kein** englischer Satz).

Die dekodierten Datensätze sind **4bpp-Daten mit stark begrenzter Nibble-Palette**
(`0`, `1`, `3`, `4`, `5`, `6`, `8`, `B`; `0` = 66,7 %) und zeigen bei **keiner**
Breite (bpp 1/2/4 × W 64…512) leere Zeilen zwischen Textzeilen; die EU↔FR-
Differenzkarte ist flächig (`_work/d71_128.png`). ⇒ Diese Datensätze sind
**Grafik** (Rahmen/Seitenbild), **keine** Textzeilen-Bitmaps.

---

## 7. Was jetzt ausgeschlossen ist (neu)

- **`0x17B00` als „13-Zeiger-Tabelle"** — Fehlinterpretation, s. §1.
- **Icons als Schrift** — `_work/spr_3x3.png` zeigt Gegenstände.
- **Datensätze als Textzeilen-Bitmaps** — Zeilenprofil-Test (§6).
- **Text als ASCII/XOR/Verschoben in PROGRAM.004** — bestätigt negativ.

Bereits im Handoff ausgeschlossen (nicht erneut geprüft): 0BOOT
`0x40000..0x65700`, 506 `0x10000..0x24D00`, 495…505, 514/515, 006/490-494,
510-512, 004 `0x16300..0x25500`.

---

## 8. Nächste Schritte (konkret, priorisiert)

1. **8×12-Glyphen nullen** (`PROGRAM.004 0x15774..0x15BDC`, **1128 B** =
   94 Glyphen zu 12 B, Codes 0x21…0x7E) → Testdisc „Buchtest18". Wenn die
   Buchseite unverändert bleibt, ist auch die 8×12-Schrift raus; wenn nicht, ist
   die Schrift gefunden und über den vorhandenen Font-Patch-Mechanismus
   (`_tools/font_umlauts.js`-Prinzip) erweiterbar.
   **Billigster offener Test, höchster Erkenntniswert.**
2. **Alle Aufrufstellen von `FUN_002a3620` / `FUN_002a6be8` / `FUN_002a1f14`
   auflisten** — das sind **alle** Stellen, die ein Datensatz-Bild zeichnen.
   Werkzeug: `mov.l @(disp,pc)`-Scan (Muster in `_tools/r611a.js`) mit Zielen
   `0x2A3620`, `0x2A6BE8`, `0x2A1F14`, `0x2A1C64`; dann jede Fundstelle mit
   `DECOMP2.java` dekompilieren. Die Buchseiten-Textroutine ist darunter.
3. **Zellisten-System aus 514 auf das Buch anwenden**: in den dekodierten
   Datensätzen und in `0x20883..0x25FD4` nach `[page][lo]`-Listen mit
   `+0x12`-Stride suchen, EU↔FR paaren (wie `_tools/subtitles_514.js`) → die
   Glyph-Referenzen der Buchseite; daraus die **Zell→Glyph-Map** und damit die
   Fontbank-Adresse.
4. **Tile-Reihenfolge verifizieren**: die Zielstruktur nutzt
   `index = x*H + y` (spaltenweise!) und `dst+0x30 & 0x40` ⇒ 64-B-Kacheln.
   4bpp-Render also spaltenweise und mit doppelter Kachelhöhe testen
   (`_tools/r632a.js` ist der Anfang; H ist noch unbekannt, Kandidaten
   224/256).
5. **0BOOT `0x0..0x40000` und `PROGRAM.004 0x0..0x15500`** als Font-Kandidaten
   nulllen (in Häppchen, mit Sanitytest2-Vorgehen).

---

## 9. Werkzeug-Index dieser Session

| Datei | Zweck |
|---|---|
| `_tools/r604a.js` | alle 82 Einträge + EU/FR-Diff je Eintrag |
| `_tools/r608a.js` | Rohdump der Tabellenregion (beweist 82 Einträge) |
| `_tools/r611a.js` | `mov.l @(disp,pc)`-Scan (Literal-Referenzen finden) |
| `_tools/r618a.js` | **LZSS-Referenzdecoder** + Kachelrendering |
| `_tools/r620b.js` | Save-State-Suche nach Buch-Daten |
| `_tools/r625a.js`, `r626a.js` | ASCII-/Buchstaben-Run-Scan (Textsuche) |
| `_tools/r629a.js` | beide 1bpp-Schriften rendern |
| `_tools/r635a.js` | Zeigertabellen im Modul-Rest finden |
| `_tools/r638a.js` | EU/FR-Dekodier-Selbsttest (Codec-Validierung) |
| `_tools/r641a.js` | (bpp × Breite)-Suche nach Textzeilen-Struktur |
| `_tools/r642a.js` | EU↔FR-Differenzkarte der dekodierten Bilder |
| `_tools/ghidra/DECOMP2.java` | Funktion erzwingen (disassemble + createFunction) + dekompilieren |

Bilder: `_work/spr_3x3.png` (Icons), `_work/font8x12.png`, `_work/font8x15.png`,
`_work/lz*.png` / `_work/L*.png` (dekodierte Datensätze),
`_work/d71_128.png` (EU↔FR-Diff).

---

## 10. DURCHBRUCH (28.11.2026, Buchtest18): Buchschrift = 8×12

Testdisc `Buchtest18/` nullt `PROGRAM.004 0x15774..0x15BDC` (die 8×12-Schrift,
94 Glyphen). Ergebnis im Spiel:
- **Buch-DATA-Seite: alle Texte weg** ("Blue Rose", "Mysterious flower…",
  GARIAN-Werte) — nur die Bild-Labels (DATA/ITEM/EQUIP/STATS, PTS) bleiben.
- **Menü (ITEM-Liste): Zahlen weg** ("␣ PTS", "0 PTS").
- Dialoge unverändert (die nutzen 8×15).

⇒ Die **8×12-Schrift in PROGRAM.004 (0x15774) ist die Buch-/Menüschrift**.

### Konsequenz für die Übersetzung
Der Buchtext wird also mit **8×12-Glyphen (Codes 0x21..0x7E)** gezeichnet.
Damit ist der Font-Patch-Mechanismus von `_tools/font_umlauts.js` direkt
anwendbar (Umlaute auf freie Codes legen) — es fehlt nur noch die
**String-Tabelle**.

### Stand der String-Suche (negativ)
- ASCII und 16-Bit (BE/LE) für "Blue/Myster/Rose/Lavian/ATTACK" in **allen**
  Disc-Dateien: nichts (nur Menü-Ortsname "Lavian" in PROGRAM.506 0x25352).
- Im Save State (WRAM-H/L, beide Byte-Reihenfolgen): nichts.
- LZSS-Datensätze (82er-Tabelle und zweite Gruppe 0x2DA20/0x2DA48):
  dekodiert = Grafik, kein Text.
- Huffman-Scan mit den Dialog-Bäumen über 506/0BOOT/495/512/439/516:
  nur Zufallstreffer (Buchstabenrauschen), kein echter Satz.

⇒ Die Strings sind **komprimiert oder als Glyphenliste** abgelegt und werden
nach dem Zeichnen freigegeben.

### Nächster Ansatz
1. Aufrufer des 8×12-Zeichensystems finden: Deskriptor `0x2A774C` wird an
   `0x2944C4`, `0x29D420`, `0x29ECC4` geladen; Zeichenroutine `0x29ECCC`
   bzw. `0x29ED10` (Setter mit Struktur +0x28). Von dort rückwärts zum
   Aufrufer, der den **String-Zeiger** setzt (Buch-Seiten-Routine).
2. Wenn der Zeiger auf eine Tabelle zeigt: Format bestimmen (Codes/gepackt)
   und mit dem vorhandenen LZSS-/Font-Werkzeug patchen.

