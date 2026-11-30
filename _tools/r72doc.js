// r72doc.js — R.72: Der Puffer-Beweis + das exakte Rest-Raetsel
const fs = require('fs');
const txt = `

## R.72 DER PUFFER-BEWEIS (0xD1B00 + die Line-Offsets = DER TEXT!)
- **DER BEWEIS:** die Byte-Aenderungen zwischen den States liegen EXAKT
  an den Line-Table-Positionen: die Line 1 (off 0x6EA) = @0xD21EA — die
  Aenderungen @0xD21DC-0xD223F ✓; die Lines 2-6 ebenso! Der Dialog-
  Text-Puffer = 0xD1B00 + Offset = BESTAETIGT!
- **DIE DATEN = 4bpp-NIBBLE-PIXEL:** die Werte 1/2 = die Tinte-Muster,
  f = die Fuellung, 0 = Weiss — die Renders zeigen die strukturierten
  Muster (die Dither + die Glyphen-Fragmente!)
- **DAS REST-RAETSEL:** die Zeilenbreite des Puffers. Die Line-Deltas:
  392, 420, 448 (= 28*y, y = 14/15/16!) → die Dreiecks-Hypothese
  (die Zeile y = y rows x 28 B) = getestet, das Render = unlesbar.
  Die Alternativen: die Offsets x2 (die u16-Offsets), die Zeile =
  8 rows x variable Breite, oder die Puffer = der Zwischenspeicher
  mit dem eigenen Layout
- **DER NAECHSTE SCHRITT (sehr konkret):**
  1. Die Line @0xD1B00+0x6EA: die 392 B als die 8 Zeilen x 49 B rendern
     (und die 14 x 28, die 4 x 98) — die Breite, die lesbaren Glyphen
     liefert = die richtige!
  2. Das lesbare Render gegen "*: Though...." matchen
  3. Das Charset ablesen → der FR-507-Cluster-Decode → der Script → DE!
- **DIE Distanz zum Script: EIN Render-Breiten-Test!**

## R.73 DIE SESSION-BILANZ (R.62-R.72, die Save-State-Durchdringung)
- Das YSS-Format: VOLLSTAENDIG (die Bloecke, die Register, die WRAMs)
- Die Dialogbox: die Map @0x7C000 gefunden, das Encoding verstanden
- Die CRAM-Text-Ramp: identifiziert
- **DER TEXT-PUFFER: 0xD1B00 + die Line-Offsets = BEWIESEN (per Diff!)**
- Die Box-Staging-Region 0xDD100 = gefunden (die 0x80-B-Zeilen)
- Das Werkzeug: die Diff-Methodik (die States mit den verschiedenen
  Dialogen = die Text-Regionen zeigen!)
- **DIE NAECHSTE SESSION = der Zeilenbreiten-Test → das Charset → DE!**
`;

fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.72 + R.73 angehaengt.');
