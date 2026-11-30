// r112doc.js — R.112: Der CM=0-Filter = leer; der Text = vermutlich 15bpp-RGB (0x7FFF!)
const fs = require('fs');
const txt = `

## R.112 DER LETZTE FILTER-STAND + DIE 15bpp-HYPOSTHESE
- Der CM=0-Filter (die 4bpp-Bank + die CRAM 0-2F) = 1 Treffer, die Textur
  = 0x0 (leer). Der Text = NICHT 4bpp-Bank und NICHT die LUT-Weiss.
- **Die beste Rest-Hypothese: der Text = 15bpp-RGB-Sprites (CM=5), das
  Weiss = 0x7FFF direkt in der Textur!** Die 16bpp-Helligkeits-Kandidaten
  (0x27400: 68, 0x77400: 61, 0x77000: 59, 0xAC00: 48 helle Pixel/0x400)
  = neu rendern mit den Breiten w = (die 16bpp: die halben Bytes!) und
  den CMDSIZE-Groessen aus der Liste! Der 16bpp-Scan der VDP1-VRAM-Region
  V1D+0x34 (die Basis war 2 verschoben!)!
- **Die Anker:** die Command-Liste @0 (BE, die Felder R.110); die Sprites
  = die Distorted-Ecken; der Weiss-Text = 0x7FFF = die MSB+RGB-Pixel.
- **DIE NAECHSTE SESSION:** die 15bpp-Texturen der Command-Liste rendern
  (die CM=5-Commands sammeln, die BMPs ansehen!) -> das Charset -> DE!
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.112 dokumentiert!');
