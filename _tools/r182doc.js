// r182doc.js — R.181/182: Referenzcodes + Encoder-Round-Trip
const fs = require('fs');
const txt = `

## R.181 REFERENZ-CODES BENANNT

### Haeufigkeiten ueber alle 2.816 Slots
\`\`\`
{00}: 3410   Zeilenumbruch
{06}: 1105   Namens-/Variablen-Referenz (folgt 1 Byte Index)
{02}:  739   Seitenwechsel / Blockmarker
{03}:  434   Inline-Marker (Text laeuft danach normal weiter)
{07}:  350   (fast immer nach {02}) -> Tastendruck/Wartemarker
{0d}:   59, {16}: 44, {05}: 44, {1e}: 43, {1d}: 37, {14}: 37,
{09}:   34, {0c}: 23, {11}: 20, {0e}/{0f}/{10}: je 19, ... (selten)
\`\`\`
Haeufigste Kombinationen: \`{06}{03}\`: 392, \`{02}{07}\`: 348.

### Namens-Referenzen
**44 verschiedene Indizes.** Belegt durch Kontext:
- \`{06}{02}\` = **Garian** (Dossier)
- \`{06}{03}\` = **Bilan** — Beweis: \`...{06}{03}1s weak\` = "Bilan's weak"
- \`{06}{0b}\` / \`{06}{11}\` in "...of {06}{03} to {06}{0b} and {06}{11}." = weitere Figuren

**Wichtig fuer die Uebersetzung:** Die \`{06}XX\`-Tokens koennen **unveraendert
uebernommen** werden - die Engine setzt die Namen zur Laufzeit ein. Wir
muessen sie also nicht aufloesen, nur korrekt durchreichen.

### Symbole >= 0x80
Nur 3 verschiedene Werte, insgesamt 8 Vorkommen (0x80, 0x81, 0x82) - also
KEINE 10-Bit-Woerterbuch-Referenzen im Symbolstrom. Der Diko-Mechanismus
laeuft ausschliesslich ueber \`{06}\` + Byte.

### Codepage (ergaenzt)
0x38 = '.', 0x36 = ',', 0x31 = "'", 0x2B = '?'

## R.182 ENCODER-ROUND-TRIP: NOCH NICHT IDENTISCH

Test: 200 Eintraege aus PROGRAM.507 dekodieren, mit **denselben** Baeumen
wieder kodieren, Bytes vergleichen.
\`\`\`
identisch = 0, abweichend = 177, Fehler = 23
Beispiel #3  orig a4e9b9aafbffae7500165182...  neu 25ac5b6751b8e072f2d8...
\`\`\`
Die neu erzeugten Streams sind **kuerzer** als die Originale. Bei identischen
Baeumen und identischer Symbolfolge muesste das Ergebnis byte-gleich sein.
=> Das Bitstrom-Modell ist noch unvollstaendig.

Moegliche Ursachen:
1. Die dekodierte Symbolfolge ist nicht exakt die Originalfolge (85 %-Quote;
   einzelne Symbole weichen ab).
2. Die Eintraege enthalten neben dem Huffman-Strom noch Steuer-/Kopfdaten,
   die der Decoder ueberspringt.
3. Der Bitleser startet nicht bei Bit 7 des ersten Bytes (Offset/Phase).

**Konsequenz:** Vor dem Schreiben deutscher Texte muss der Bitstrom exakt
nachgebildet werden. Der Decoder allein reicht nicht - fuer den Patch muss
der Encoder byte-genau sein (sonst stimmen Laengen und Terminatoren nicht).

### NAECHSTER SCHRITT
Round-Trip an **einem** kurzen Eintrag mit bekanntem Klartext debuggen:
- Symbolfolge und Bitlaenge protokollieren
- pruefen, ob die Original-Laenge = ceil(bitlaenge/8) ist
- bei Abweichung: Startphase (Bit-Offset) und/oder Kopfbytes bestimmen
Erst wenn der Round-Trip byte-gleich ist, ist der Encoder einsetzbar.
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.181/182 dokumentiert.');
