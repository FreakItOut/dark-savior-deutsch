// r200doc.js — R.186-R.200 dokumentieren
const fs = require('fs');
const txt = `

## R.186 DER FEHLER: UEBERLAPPENDE SPEICHERKARTE

### Befund
Zwei Eintraege mit **identischen Rohbytes** dekodierten unterschiedlich
(#507/0039 und #507/0040: \`e4bc6b7d6caf175f...\`). Das ist bei einem
deterministischen Huffman-Decoder unmoeglich - ausser die gelesenen Bytes
sind nicht die angezeigten.

\`\`\`
m8(0x2B9000+0x22b1) = 0xB7      <-- Decoder las PROGRAM.004
B [0x22b1]          = 0xE4      <-- die Bank hat dort etwas anderes
\`\`\`

**Ursache:** Die Speicherkarte war \`[{base:0x292000,buf:P4},{base:0x2B9000,buf:Bank}]\`.
PROGRAM.004 ist 0x3E001 Bytes lang und reicht damit bis RAM 0x2D0001 - es
**ueberlappt den gesamten Bankbereich ab 0x2B9000**. Da P4 zuerst geprueft
wurde, lieferte \`m8\` fuer alle Bankadressen die Bytes von PROGRAM.004.

Im echten Spiel wird die Bank nach 0x2B9000 geladen und **ueberschreibt**
den Programmbereich - die Bank muss also Vorrang haben.

### Warum das 15 % "Fehler" ergab
Rund 21 % der Bytes in diesem Bereich sind in beiden Dateien zufaellig
gleich (20149 von 94208). Genau diese Eintraege dekodierten korrekt,
die anderen waren Muell. Das erklaerte das Muster "hinten lesbar, vorne
Muell" (der Decoder synchronisierte sich, sobald ein Zufallstreffer kam).

### Korrektur
\`_tools/codec.js\` mit \`makeCodec(program, bank)\`:
\`\`\`
m8 = a => {
  if (a >= BANK_BASE   && a < BANK_BASE   + bank.length)   return bank[a - BANK_BASE];
  if (a >= PROGRAM_BASE&& a < PROGRAM_BASE+ program.length) return program[a - PROGRAM_BASE];
  return 0;
}
\`\`\`
Bank hat Vorrang, Baumtabelle (0x2B75DC) und Symbolisten (unter 0x2B9000)
liegen weiterhin im Programm-Image.

## R.187 TERMINATOR UND PADDING

- **Genau ein \`0x83\` pro Eintrag** (2816/2816 verifiziert).
- Alles nach dem \`0x83\` bis zum Byte-Budget ist **Null-Padding** (2816/2816).
- \`0x83\` ist also **Endmarke**, kein Segmenttrenner. Die frueheren
  "Mehrsegment"-Beobachtungen waren der Speicherkartenfehler.

## R.188 BYTE-EXAKTER ROUND-TRIP: 2816 / 2816

\`\`\`
Round-Trip (alle 2816): byte-identisch=2816  abweichend=0  Fehler=0
\`\`\`
Decoder **und** Encoder sind damit bewiesen. Der Encoder benoetigt:
- Baum als Code-Map (Symbol -> Bitpfad, Preorder, 1=Blatt)
- Kontextkette: Start 0x83, danach jeweils das vorige Symbol
- Null-Padding auf volle Bytes

## R.189 CODEPAGE (KORRIGIERT)

| Byte | Zeichen | Beleg |
|---|---|---|
| 0x20 | Leerzeichen | |
| 0x41-0x5A | A-Z | |
| 0x61-0x7A | a-z | |
| 0x38 | \`.\` | "killing." |
| 0x36 | \`,\` | "HP, requires" |
| 0x31 | \`'\` | "I1ve" = "I've", "Jailer1s" |
| 0x2B | \`!\` | "Yum+", "Here it is+", "Stay alert+" |
| 0x3F | \`?\` | "Use item?" |
| 0x2D | \`-\` | "use gate -&" |
| 0x3A | \`:\` | "from the {06}{0a}:" |
| 0x3B | \`;\` | "divided in two;" |
| 0x37 | Strich/Marker | "points 7 it's the way" |

**Wichtig:** \`0x2B\` ist \`!\`, nicht \`?\` - die fruehere Zuordnung war falsch.
Rund 1.239 Ausrufezeichen.

### Steuercodes
| Code | Bedeutung |
|---|---|
| 0x00 | Zeilenumbruch |
| 0x02 0x07 | Seitenwechsel (neuer Textblock) |
| 0x06 + Byte | Namens-Referenz (44 Indizes) |
| 0x09 + Byte | Item-Referenz |
| 0x03 | Itemname-Platzhalter (1 Byte) |
| 0x0D | Menuezeile / Boxstart |
| 0x0C | Systemmeldung (Backup) |
| 0x13 + Byte | Inline-Marker (Emphase/Figur) |
| 0x10, 0x14, 0x16, ... | weitere Inline-Marker |
| 0x83 | **Endmarke** |

### Zahlen-Platzhalter (KEIN Text!)
\`{26}{21}\`, \`{22}{21}\`, \`{23}{21}\`, \`{09}{xx}\`, \`{10}\`
- "Regain {26}{21} units of HP for {23}{21} points"
- "prisoner number {22}{21}{2a}{2a}..." = Ziffernfolge

## R.190 FR-PATCH: DIE KOMPLETTE PATCH-ANLEITUNG

Vergleich EU gegen FR ueber alle 555 ISO-Dateien:

\`\`\`
identisch: 451  geaendert: 63  Groessenunterschiede: 39
GEAENDERT  0BOOT.BIN
GEAENDERT  D_SAVIOR/PROGRAM.004      (neue Baumtabelle + Baeume!)
GEAENDERT  D_SAVIOR/PROGRAM.008..107 (39x 391170 B)
GEAENDERT  D_SAVIOR/PROGRAM.507/508/509/517  (Text)
GEAENDERT  D_SAVIOR/PROGRAM.514/515  (Namen/Items)
GEAENDERT  D_SAVIOR/PROGRAM.325/439/495/496/505/506
\`\`\`

- FR hat eine **eigene Baumtabelle** an derselben Stelle (0x255DC).
- FR-Dateien haben **andere Groessen** -> die FR-ISO wurde **neu gebaut**,
  nicht in-place gepatcht.
- 0BOOT.BIN enthaelt BIOS-Meldungen (FR: "CAPOT OUVERT", "SANS DISQUE")
  und 8x8-1bpp-Glyphen.

### FR als Rosetta-Stein
Dekodiert man die FR-Bank mit der FR-Baumtabelle, ist der Text lesbar:
\`\`\`
R-cup-rer  = "Recuperer"     -> 0x2D = e-acute
co_te      = "coute"         -> 0x5F = u-circumflex
conseil [  = "conseil a"     -> 0x5B = a-grave
\`\`\`
Akzente liegen also auf ASCII-Satzzeichen-Positionen. Fuer Deutsch waeren
eigene Glyphen noetig (Umlaute) -> zunaechst **umlautfreie** Uebersetzung
(ae/oe/ue/ss), was im Deutschen gaengige Praxis ist.

## R.191 PLATZVERHAELTNISSE

Gruppenzeiger im Bankkopf sind **Endzeiger** (relativ zum Bankanfang):

| Datei | Bank | Gruppen-Enden | Budget |
|---|---|---|---|
| 507 | 0x1FC4 | 0x296E 0x525B 0x6F98 0xA69D | 42.643 B |
| 508 | 0x211A | 0x2968 0x47A7 0x632E 0x810C | 33.026 B |
| 509 | 0x1308 | 0x29F5 | 10.737 B |
| 517 | 0x1452 | 0x2291 0x3F24 | 16.158 B |

Nach dem Dialogbereich folgt bei 507/508 sofort die naechste Sektion
(kein Puffer). 509/517 haben **43 KB Nullbytes** am Dateiende.
=> Uebersetzung muss **laengenneutral** bleiben.

## R.192 NEUE BAUMTABELLE + ENCODER-PIPELINE

\`_tools/trees.js\`: Huffman-Bau + Preorder-Serialisierung.
\`_tools/build_de.js\`: kompletter Build.

Mit **aus dem Korpus neu gebauten Order-1-Baeumen** (116 Kontexte, 2.204 B)
wird der englische Text **2,5-3,6 % kleiner** als im Original:

\`\`\`
507: 41.578 B (Original 42.643)
508: 31.921 B (Original 33.026)
509: 10.392 B (Original 10.737)
517: 15.584 B (Original 16.158)
\`\`\`

Die Baeume passen in die originale Baumzone (0x256E4..0x25FC9) und in die
Luecke 0x2618E..0x26FFF.

## R.193 TEXT-PIPELINE + ERSTE DEUTSCHE DISC

\`_tools/text.js\`: Text <-> Symbolbytes.
**Round-Trip 2816/2816 identisch.**

\`_work/de.txt\`: Uebersetzungen im Format \`507/0000=Text\`.
\`_tools/build_de.js\` baut:
1. Uebersetzungen anwenden (Fallback: Englisch)
2. Order-1-Baeume aus dem **Endkorpus** bauen
3. Baeume + Tabelle in PROGRAM.004 schreiben
4. Alle Eintraege neu kodieren, Gruppen-Endzeiger neu setzen
5. Track 1 patchen (dateigleich, also ISO-Struktur unveraendert)

### Verifikation der gepatchten Disc
\`\`\`
507: Terminator ok=1024  fehlt=0  Decoderfehler=0
508: Terminator ok=1024  fehlt=0  Decoderfehler=0
509: Terminator ok=256   fehlt=0  Decoderfehler=0
517: Terminator ok=512   fehlt=0  Decoderfehler=0
Gesamt: 2816 ok, 0 fehlerhaft
\`\`\`
Deutsche Menue-/Systemtexte erscheinen korrekt:
\`\`\`
#0000 {0d}Befrage den Schlangenvogel
#0009 {0d}Max. LP / kann nicht weiter / erhoeht werden.
#0027 {0c}Speicher voll / Spiel nicht gespeichert
\`\`\`

**Artefakt:** \`Deutsch_Patch/\` mit Track 1 (gepatcht), Track 2 (EU-Audio,
Hardlink) und CUE. 34 Systemtexte deutsch, Rest englisch.

## R.194 NAECHSTE SCHRITTE

1. **Uebersetzen**: 2.215 verschiedene Texte (191.835 Zeichen).
   Laengenneutral halten (die 34 Testeintraege: -70 Zeichen).
2. Danach Baeume aus dem **vollstaendigen** deutschen Korpus neu bauen ->
   die Groesse faellt auf das Niveau des englischen Originals.
3. Bei Ueberlauf: Eintrag kuerzen (Platz ist bei 507/508 hart begrenzt).
4. Umlaute optional spaeter: eigene Glyphen im Font + 4 neue Symbole.
5. Weitere Dateien: PROGRAM.514/515 (Namen/Items), 505/506 (Menues).
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.186-R.194 dokumentiert.');
