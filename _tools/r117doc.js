// r117doc.js — R.117: DER KLARTEXT DA! (die 4 Zeilen + die Typewriter-Zaehler entschluesselt)
const fs = require('fs');
const txt = `

## R.117 DER KLARTEXT: "Though....." / "the rumor has it...." / "that one of the team members is" / "responsible for the killing."
- **Der User lieferte den Klartext des State-Dialogs!** Die 4 Zeilen:
  L1 "Though....." (11), L2 "the rumor has it...." (20),
  L3 "that one of the team members is" (31), L4 "responsible for the killing." (28).
- **Die 14-Byte-Struktur @0xBF49 (das Template [A B C D E F B G D A F C G E]):**
  - Die KONSTANTEN: E=0x26, F=0x3B, G=0x20 (= das LEERZEICHEN!).
  - **A = der enthüllte Zeichen-Zaehler!** _001: A=38(0x26? nein: 0x38=56),
    _003: A=39(0x39=57) = +1 Zeichen (Typewriter!) — hm, 0x38/0x39.
  - **B = die X-Pixel-Position:** _001: B=0x48=72, _003: B=0x56=86 (+14??)
    — hm, die +8/+14 px = der Zeichen-Vorschub!
  - _002 = der Reset (A=0x06,B=0x02 = der Lade-Neustart des Dialogs!).
- **Der Pattern-Scan (die Gleichheits-Struktur der Zeilen) ueber WRAM-H/L:
  0 Treffer** -> der Text = NICHT als Zeichenfolge in den WRAMs (nur die
  gerenderte Form + die 507-Quelle!).
- **DIE NAECHSTE SESSION:**
  1. Die Typewriter-Zaehler (A/B) aus 2 States mit VERSCHIEDENEM Fortschritt
     = die Zeichen-Position im Satz.
  2. Die GLYPH-AUSGABE suchen: beim naechsten State MITTEN im Tippen
     (die Zeilen-Puffer @0xBE10+ gefuellt!) = die Glyph-Indizes + der
     Klartext -> **DAS CHARSET**.
  3. ODER die 507-Datei direkt: der FR-Patch = die Referenz (die
     franzoesischen Zeilen!), die Sprachen vergleichen = das Charset
     aus den EU/FR-Paaren!
- **DIE KERN-FRAGE BLEIBT:** wo schreibt das Spiel die Glyph-Indizes
  hin, BEVOR es sie rendert? (Der Typewriter-Zaehler A/B existiert —
  der Zeiger auf den Text = in der Naehe!)
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.117 dokumentiert!');
