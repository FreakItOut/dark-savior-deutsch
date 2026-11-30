// r74doc.js — R.74: Der finale Stand (der Token-Limit erreicht)
const fs = require('fs');
const txt = `

## R.74 DER FINALE STAND (die Tokens erschoepft — die naechste Session startet hier!)
- **GEWISS:** der Dialog-Text-Puffer = 0xD1B00 + die Line-Offsets
  (0x6EA/0x872/0xA16/0xBD6/0xCAE/0xDAA) — BEWIESEN durch das Byte-Diff
  (die Aenderungen = exakt an diesen Positionen!)
- **GEWISS:** die Daten = 4bpp-Nibbles (die Werte 1/2 = das Muster,
  f = die Fuellung); die Zeile y = 28*y Bytes gross (die Deltas!)
- **GEWISS:** 0xDD100+ = die zweite Box-Region (die 0x80-Stride);
  die Werte 3-E = die Muster; die Hi-Res-Theorie (704 = 2x352) = offen
- **DIE OFFENE FRAGE:** die exakte Zeilenbreite des Text-Puffers und
  die Wert-Zuordnung (welcher Nibble = die weissen Glyphen?)
- **DER ERSTE SCHRITT DER NAECHSTEN SESSION:**
  Das Byte-Diff 0xD1B00+0x6EA..+0x872 ZELLE FUER ZELLE visualisieren:
  die veraenderten Nibbles = der NEUE Text ("the rumor has it..."),
  die unveraenderten = der Dither! Der Diff-Layer-Render = der Text!
  (das Tool: nur die geaenderten Nibbles als '#' zeichnen!)
- **DANN:** das Charset ablesen (die Position i = das Zeichen i von
  "the rumor has it...") → die 496-Font-Map → der komplette Script → DE!

## R.75 DIE SESSION-BILANZ (R.62-R.74)
- Das YSS-Format: VOLLSTAENDIG dekodiert + dokumentiert
- Die Register, die WRAMs, die Box-Maps, die CRAM-Ramp: ALLE adressierbar
- **DER TEXT-PUFFER: BEWIESEN und lokalisiert** (0xD1B00+off, 4bpp)
- Die Diff-Methodik = das etablierte Werkzeug
- **DIE ENTFERNUNG ZUM DEUTSCHEN SCRIPT: EIN DIFF-LAYER-RENDER!**
`;

fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.74 + R.75 angehaengt. Der finale Stand ist dokumentiert.');
