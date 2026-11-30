// r160doc.js — R.160: Vollstaendige Struktur-Analyse der Dialog-Dateien
const fs = require('fs');
const txt = `

## R.160 STRUKTUR-DURCHBRUCH: WAS DIE 507-FAMILIE IST (alles gemessen)

### 1. Der FR-Patch als Sonde (Datei-Karte)
Vergleich EU <-> FR ueber alle 555 ISO-Dateien: **91 Dateien** wurden geaendert.
- Textur-/Grafikarchive: PROGRAM.008-107 (391170 B, je nur ~960 B Diff = FR hat
  Grafiken neu gezeichnet), PROGRAM.011/030/050/052/056/063/067/069/078/081/
  101/102/107 (je 4-25 % Diff), PROGRAM.004 (20 %).
- **Die Dialog-Dateien:** PROGRAM.505 (2,2 %), 506 (0,6 %), **507 (61,7 %)**,
  **508 (60,2 %)**, **509 (35,5 %)**, **514 (97,3 %)**, **515 (97,1 %)**,
  **517 (28,5 %)**, 0BOOT.BIN (2,8 %, = unsere Menue-Uebersetzung).
- **EU und FR sind bis 0x1F00 BYTE-IDENTISCH** -> der komplette FR-Text liegt
  ausschliesslich im Skriptsegment ab 0x1FC4.
- Diff-Bereiche (EU<->FR, erste/letzte Aenderung):
  507: 0x1FC6 .. 0x1358A  -> **Skriptdaten = 0x1FC4..0x1358A (71110 B)**
  508: 0x211C .. 0x12C94    509: 0x130A .. 0xABC5    517: 0x1454 .. 0xB134

### 2. Die vier Parallel-Storylines
Die Skript-Kopfe beginnen mit einer **ID**:
  507 = 01, 508 = 02, 509 = 03, 517 = 04   (Dark Saviors 4 Parallel-Stories!)
- 507/508/509/517 = je **94208 B (0x17000)**, identischer Kopfaufbau:
  \`ID, ptr, ptr, ptr, ptr, ptr, ptr, 0x10, 0xE8, size, 0xFE, ptr, ptr, 0, ptr, 0\`
  Pointer (507): 0x1FC4, 0x03D2, 0x003C, 0x0A82, 0x0A20, 0x0AB2, 0xDFAC,
                 0xC6D8, 0xDF98   (alle als WRAM-L-Adressen 0x002B9xxx)
- 514 (0xFF, 27574 B) und 515 (0xFF, 18830 B) sind zwei weitere, kleinere
  Skript-Dateien mit eigenem Layout (Zeiger 0x2B900C/0x1C/0x34/0x44/0x54/0x6C).

### 3. Aufbau des Skriptsegments (BEWIESEN)
\`\`\`
+0x00  u16  Kopf-Laenge N (507/508: 0x0A, 509: 0x04, 517: 0x06)
+0x02  (N-2) Bytes kapitel-spezifisch
+N     gemeinsamer Block, 5065 B (0x13C9) - IDENTISCH in 507 und 508!
       Beginn: 10 a4 be c0 8b c2 dc 55 66 0e 9b 37 d9 b2 dd 9d b5 06 ...
\`\`\`
Der gemeinsame Block ist **sprachabhaengig** (EU vs JP: 0/16 Bytes gleich)
-> er ist Dialog-Datenmaterial, nicht Grafik. (Die vier Kapitel teilen den
identischen Prolog - Dark Savior startet in allen Parallelen gleich.)

### 4. Was das Skriptsegment NICHT ist (alles ausgeschlossen)
- **Keine Grafik:** 4bpp-Render bei 256 px Breite und als 8x8-Tile-Sheet
  (32 B/Tile, 768 Tiles) = reines Rauschen. (Die Grafik-Nibble-Muster
  \`44 44 44 45 55 55 55 55\` liegen NUR in den geteilten Grafik-Regionen
  ab ~0xC000/0x14000.)
- **Kein Einzelbyte-XOR/-ADD:** 256 Keys x 1-KB-Fenster ueber alle
  Script-Dateien -> kein Fenster mit >62 % Buchstabenanteil.
- **Keine Bit-/Nibble-Transformation** (Bitreverse, Nibbleswap, NOT, +-0x20).
- **Keine positionsabhaengige Chiffre** (XOR/SUB mit Laufindex, mit
  Adress-Bytes 0x2B9000+i).
- **Keine Repeating-Key-Chiffre:** Entropie von C[i]^C[i+K] bzw. C[i+1]-C[i+K]
  fuer K=1..1024: Minimum 7,82 bit (Median 7,97) -> keine Periode <=1024.
- **Keine Code-Tabelle:** die 228 Paare bei 0x40 (Code->Glyphenindex, Codes bis
  0x31D) tauchen im Textbereich nur zu 25,6 % auf (= Zufall 27 %).
- **Keine (Groesse,Offset)-Tabelle:** 206/256 Paare "passen" = Zufallsrate.

### 5. Was das Skriptsegment charakterisiert
- Entropie **7,66 bit/Byte** (EU) / 7,70 (JP) / 7,67 (FR) - stark, aber
  nicht perfekt gleichverteilt (Zufall = 7,99).
- **Lange exakte Wiederholungen:** 12050 Matches >=6 B, davon 3745 >=12 B,
  Maximum **306 Bytes** bei Abstand 0x120 (0xD44F == 0xD56F).
  -> echter Redundanz-Anteil, KEINE starke Stromchiffre.
- Wiederholungen im Skriptbereich bei Abstaenden 0x11/0x16/0x1A/0x21/0x22/
  0x2E/0x37/0x55/0xA3 (10+ Byte-Runs).
- 2048-B-Bloecke mit 0 identischen Bytes (0x4FC4/0x67C4/0x8FC4/0xDFC4/0x10FC4)
  wechseln sich mit hochredundanten Bloecken ab (0xA7C4: 6515 B,
  0xCFC4: 54236 B, 0x117C4-0x12FC4: 30k B).
=> Das Skriptsegment ist ein **gemischter Container**: komprimierte
   Text-/Kommando-Stroeme + unkomprimierte 4bpp-Grafikbloecke.

### 6. PROGRAM.004 = Dialog-Programm (Basis BEWIESEN: 0x00292000)
- Ladebasis durch Mustervergleich im WRAM-L-Dump bewiesen:
  PROGRAM.004 @0x38D4 liegt im RAM bei 0x2958D4 -> **Basis 0x292000**.
- Dateikopf 0x0-0x40 = **Zeigertabelle** (0x002922CC, 0x00292120, 0x002938D2,
  0x00293B30, 0x002942B4, 0x002A0E00, 0x00292438, 0x00294160, 0x0029F730, ...).
- **Dialog-Arbeitsbereich:**
  \`\`\`
  0x002D0000  Dialog-Puffer (Basis; Getter bei file 0x3DC8 liest +4)
  0x002D00D4 / 0x002D00EC   Unterstrukturen
  0x002D03E0  u16 Seiten-INDEX
  0x002D03E2  Flags (Bits 6-7 werden geloescht)
  0x002D03E4  wird auf -1 gesetzt
  0x002D03E8  u32 Seiten-ZEIGER (vom Loader gesetzt)
  0x002D0408  Flag-Byte
  \`\`\`
- **Loader @0x38D4** (file) = 0x2938D4:
  ruft Thunk 0x2A1010 / 0x2A1086, liest \`*(u32*)0x002B9004\` (= erster
  Zeiger der geladenen Skriptdatei, z.B. 0x002BAFC4), indiziert mit
  \`idx*4\` (SHLL2), schreibt den Eintrag nach 0x2D03E8, setzt
  0x2D0020 = 1.
- **Thunk-Kette aufgeloest:** 0x2A1010 -> Pool 0x2A11F0 = 0x06002044
  -> \`*(u32*)0x06002044\` = **0x0600309C** (RAM-Vektortabelle @0x06002000:
  0x06002EC8/0x2EE8/0x2FD4/0x2EDC/0x9154/0x2D0C/0x321C/0x309C/0x31B4/0x319C/
  0x3268/0x2F90/0x8F58/0x215A/0x3158/0x8D30/0x8E0C/0x5EAC/0x8FF4/0x902C/0x90E8).
- **Rueckruf-Mechanik:** bei file 0x3DD4 wird 0x00295E08 als Argument
  gepusht = **Funktion bei file 0x3E08** (der Zeichen-/Tile-Renderer, nutzt
  Struktur R14 mit Feldern +0/+4/+12/+24).
- **Wichtig:** die Adress-Literale im Code sind **wortgetauscht** gespeichert.
  Beispiel: Pool 0xA140 enthaelt Rohwert 0x000609BF = Speicherwert
  **0x0600BF09**; 0x000648BF = **0x0600BF48** (der Typewriter-Zaehler!).
  Umrechnung: mem = bswap16(hi)<<16 | bswap16(lo).

### 7. Der naechste konkrete Zug
Das Skriptsegment enthaelt **komprimierte** Datenstroeme. Der Decoder ist
im geladenen Programm zu finden. Praezise Anker dafuer:
1. Der Seiten-Zeiger **0x002D03E8** wird nur an file 0x3DFC benutzt; der
   Verbraucher sitzt also in der aufgerufenen Funktion (0x2A66BE).
2. Der Typewriter-Ring **0x0600BF48** (+0xBF09/0xBF58/0xBFC4) wird von der
   Setup-Routine @0x0A080-0x0A140 im WRAM-H-Code beschrieben - dort steht
   die Zeichen-Pipeline.
3. Der **Seiten-Renderer bei file 0x3E08** (Rueckruf) liest die Struktur
   R14 (+0/+4/+12/+24) und ruft Zeichen-Zeichen-Funktionen - hier wird
   pro Glyphe ein Code uebergeben.
Naechster Schritt: den Zeichen-Code-Fluss von 0x3E08 rueckwaerts verfolgen
(wer fuellt R14? wer liefert den naechsten Code?) -> damit ist der Decoder
lokalisiert und der 71-KB-Strom lesbar.
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.160 dokumentiert.');
