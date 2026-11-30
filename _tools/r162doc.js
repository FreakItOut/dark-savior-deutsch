// r162doc.js — R.162: Statistik-Ergebnis (Stride 18 ist echt)
const fs = require('fs');
const txt = `

## R.162 STATISTIK-ATTACKE: WAS BEWIESEN IST

### 1. Kein Byte-Record-Format (Test ueber alle Strides 2..80)
Spalten-Entropie (Offset mod N) fuer N=2..80 auf 514/515/507:
**keine einzige Spalte unter H=6,3** (bei Zufall ~7,0). Also gibt es KEINE
Layout-Felder (Koordinaten/Flags) auf Byte-Ebene -> kein Satz-/Record-Format
mit fester Breite, und keine positionsabhaengige Chiffre.

### 2. LZSS mit Byte-Literalen: ausgeschlossen
Parametrisierter Brute-Force (Bit-Reihenfolge, Flag-Polaritaet, Offset-Bits
8..13, Laengen-Bits 3..5, Mindestlaenge 1..3 = 108 Varianten je Datei),
bewertet nach den LITERAL-Bytes (fuellunabhaengig): **0 Kandidaten** mit
textartigen Literalen. Klassisches LZSS/LZ77 scheidet aus.

### 3. DER FUND: Stride 0x12 (18) ist echt und exklusiv
\`\`\`
              Stride:  0x10  0x11  0x12   0x13  0x14  0x18
Original 514:          0     0     354     0     0     0     (1519 Eintraege)
Gemischt (Shuffle):    0     0     0       0     0     0
\`\`\`
- 354 Folgen von u16-LE-Werten mit **exakt +0x12**, zusammen 1519 Eintraege.
- **Nur** Stride 18; alle Nachbar-Strides: 0. Shuffle-Kontrolle: 0.
=> Die Nutzdaten enthalten **echte Tabellen mit 18-Byte-Schritt**.

### 4. Die primitive Struktur: Paar [0x?F][Wert += 0x12]
Alle Folgen sehen so aus (Bytes):
\`\`\`
@0x0DE: 6F 0F  81 0F  93 0F  A5 0F  B7 0F  C9 0F  DB 0F  ED 0F   (8x)
@0x141: 01 2F  13 2F  25 2F  37 2F  49 2F  5B 2F                     (6x)
@0x18A: 2D 3F  3F 3F  51 3F  63 3F  75 3F  87 3F                     (6x)
@0x1DB: 6B 4F  7D 4F  8F 4F  A1 4F  B3 4F  C5 4F  D7 4F  E9 4F   (8x)
@0x5C8: 25 8F  37 8F  49 8F  5B 8F                                   (4x)
@0x668: A9 BF  BB BF  CD BF  DF BF                                   (4x)
\`\`\`
**Regel:** zweites Byte = 0x?F, d.h. Low-Nibble immer F, High-Nibble variiert
(0x0F,0x1F,...,0xEF). Erstes Byte steigt um 0x12 (als Nibble: High +1,
Low +2). -> Das ist eine **Zeigerliste auf ein Array von 18-Byte-Records**,
mit einem konstanten Attribut-Byte 0x?F pro Liste.
Als Dateioffset gelesen liegen die Ziele im gueltigen Bereich
(0x0F6F, 0x2F01, 0x3F2D, 0x4F6B, 0x8F25, 0xBFA9 ...).
Die 18-Byte-Records an diesen Adressen sind aber selbst wieder gemischt
-> der Zeiger zeigt vermutlich nicht auf den Record-Anfang, oder es fehlt
eine Basis-Addition.

### 5. Nullbytes: 17er-Ketten
In 514 gibt es 330 Stellen mit drei Nullbytes im Abstand 17 (Zufall: ~3).
Die Ketten sind aber alle isoliert (Lauflaenge 1) -> 17-Byte-Saetze mit
**nicht global ausgerichteten** Grenzen (variable Laengen), konsistent mit
einem Strom aus 18-Byte-Records + variablen Teilstuecken.

### 6. Stand / naechster Zug
Damit ist die Formatklasse endgueltig eingegrenzt:
**variabler Strom aus 18-Byte-Records mit Zeigerlisten (Attribut 0x?F)** —
also ein Bytecode-/Record-Container, KEINE Verschluesselung und KEIN
Byte-LZSS. Der naechste Schritt ist jetzt deterministisch:
1. Basis-Addition der Zeiger bestimmen (Kandidaten: 0x002B9000, 0xAC, 0x0C,
   Dateianfang) und 18-Byte-Records an den so berechneten Adressen dumpen.
2. Pruefen, ob die Records ein konstantes Feld (Typ/Attribut) und ein
   variables Feld (Text-/Glyphenindex) haben.
3. Aus EU<->FR die variablen Felder vergleichen -> Zeichencode-Alphabet.
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.162 dokumentiert.');
