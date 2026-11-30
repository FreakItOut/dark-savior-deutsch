# Handoff: Item-Buch (DATA-Seite) uebersetzen

Stand: 28.11.2026. Alles andere ist fertig (Dialoge, Umlaute, Abstaende,
Menue/Speicherbildschirm) - `Deutsch_Patch/` ist spielbar und verifiziert.

## Ziel
Die Texte der Buch-DATA-Seite (Item-Namen/Beschreibungen, z. B. "Blue Rose",
"Mysterious flower which only blooms in Lavian") ins Deutsche bringen.

## Gesicherte Fakten
- Datei-Offsets = RAM - 0x292000 (PROGRAM.004 laedt bei 0x292000).
- Buch-Seitenvorlage: **PROGRAM.004 0x16300..0x25500** (Nulltest -> Seite schwarz).
  - `0x17B00`: Zeigertabelle, 13 Eintraege -> Strukturen ab `0x1B9BA`
    (u16-Laenge, 0x108..0x6AD, ~100 versch. Bytes, 30-38% ASCII = gepackt).
  - `0x17B50..0x1B900`: 4bpp-Kachelatlas (Buchstaben/Symbole sichtbar).
- Renderer: `FUN_0029D1C4` (liest Global-Byte 0x2FB005, indexiert Tabelle
  0x2A9B00 *4) -> `FUN_0029F3A0` (Felder +0/+4/+0x24) ->
  `FUN_002A1F5C` (skalierter Sprite-Zeichner, Flag +0x30 & 0x40).
- Buch benutzt NICHT die 8x15-Dialogschrift (Glyphen-Nulltest, Buch blieb intakt).
- Auf der Disc existieren nur ZWEI Font-Deskriptoren ([w][h][bpp][first][data][end]):
  PROGRAM.004 0x15738 (8x15) und 0x1574C (8x12) - beide Dialog.
- Item-Texte sind nirgends ASCII/16-Bit/verschoben/xor -> gepackt oder Glyphen.

## Ausgeschlossen (Nulltests, jeweils Buch unveraendert)
0BOOT 0x40000-0x65700 (Titel/Menue-Grafik), PROGRAM.506 0x10000-0x24D00
(Menue-Grafik), 495/496/505/497-504/514/515/006/490-494/510-512,
PROGRAM.004 0x16300-0x25500 (Seitenvorlage) und 0x26250-0x27000.

## Wichtig fuer Tests
Testdiscs werden nur ausgewertet, wenn man **frisch bootet** und den
**Memory-Card-Spielstand** laedt (nicht den Emulator-State!).
Sanity-Check: Menue-Eintrag "NEUE DATEN" -> "TESTDISC" (`Sanitytest2/`).

## Naechster Ansatz
1. `PROGRAM.506` und `PROGRAM.512` in Ghidra importieren (Ladeadresse bestimmen).
2. Code suchen, der die Menue-Tabelle `PROGRAM.506 0x24D04` liest - dort wird
   die Schrift-Quelle geladen (Menue und Buch nutzen dieselbe Serifenschrift).
3. Alternativ Emulator-Trace des Buch-Renderers: welche Adresse liest er pro
   Zeichen? Danach Font/Texttabelle patchen.

---

## UPDATE 28.11.2026 (nach Buchtest18) - WICHTIG, ersetzt Punkt 1-3 oben

**Buchschrift ist gefunden: die 8x12-Schrift in PROGRAM.004 0x15774.**
Beweis: Buchtest18 nullt 0x15774..0x15BDC -> im Buch verschwinden alle Texte
(Blue Rose, Mysterious flower..., GARIAN-Werte), nur Bild-Labels bleiben;
im ITEM-Menue verschwinden die Zahlen. Dialoge (8x15) unberuehrt.

Weitere gesicherte Punkte (Details in `_project/BUCH_ANALYSE.md` §10):
- LZSS-Codec geknackt (FUN_002a6c88), validiert EU=FR; Referenz `_tools/r618a.js`.
- 82-Zeiger-Tabelle ab Datei 0x17A04 (nicht 0x17B00!), 44x 24x24-Icons,
  18 komprimierte Grafik-Datensaetze.
- Tabelle liegt im Buch-State 1:1 im RAM (0x2A9A04); globale Pointer-Variable
  0x29F190 zeigt darauf; Zeichner FUN_0029F1A0 (Index 0..0x27).
- 8x12-Textsetter: 0x29ED10 (Struktur +0x28 = Textobjekt); Deskriptor 0x2A774C
  wird an 0x2944C4 / 0x29D420 / 0x29ECC4 geladen.
- Im Buch-State ist PROGRAM.507 geladen; nach dem letzten Gruppenende
  (0xA69D) liegen weitere Huffman-Texte (Story), aber KEINE Item-Texte.

**Verbleibende Aufgabe:** Item-Strings finden. Nicht ASCII/16-Bit/LZSS/Huffman,
nicht im RAM. Vermutlich vierter Codec oder Glyphenliste; Quelle hinter dem
8x12-Textsetter (Aufrufer-Trace in Ghidra, PROGRAM.004 vollstaendig analysieren).

> **ERLEDIGT 28.11.2026** — siehe **`BUCH_STRINGS.md`**: Die Strings stehen als
> laengenpraefigierte Records mit **10-Bit-gepackten** Zeichencodes ab
> `PROGRAM.004 0x246B4` (RAM `0x2B66B4`), 228 Records / 3860 B.
> Item-Name = Record `0x4F+typ`, Beschreibung = Record `0x76+Tabelle[typ]`
> (Tabelle RAM `0x29FE02`). Umlaute kommen aus `font_umlauts.js`.
> Bauen: `node _tools/build_buch_de.js`. Es fehlt nur noch der Test im Spiel.


## Werkzeuge
- `_tools/iso_fs.js` (ISO), `codec.js`/`text.js`/`trees.js` (Dialogcodec),
  `build_de.js` (kompletter Build inkl. Font+Umlaute), `verify_de.js`,
  `build_menu_de.js`.
- Ghidra: `C:\Users\FreakItOut\ghidra_12.2_PUBLIC\support\analyzeHeadless.bat`,
  Projekt `_work/ghidraproj` (DS), Skripte in `_tools/ghidra`.
- Save States: `C:\Users\FreakItOut\AppData\Roaming\YabaSanshiro\MK-81304_006/007.yss`
  (Buch, Blue Rose / GARIAN). OTHR-Layout: +0x10000 WRAM-H, +0x110000 WRAM-L.
- Testdiscs: `Buchtest*/`, `Sanitytest*/` (nur Analyse, nicht Release).
