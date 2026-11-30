// r119doc.js — R.119: Der saubere Diff + die Typewriter-Zaehler + das 507-Fazit
const fs = require('fs');
const txt = `

## R.119 DER SAUBERE DIFF: NUR DER TYPEWRITER-RING (10 B) + DAS 507-FAZIT
- **Der exakte _002-vs-_003-Diff: NUR 0xBF48-0xBF51 (10 Bytes)!**
  (_002: 06 02 11 07 26 3b 02 20 07 06 | _003: 39 56 11 14 26 3b 56 20 14 39)
  = der Typewriter-Ring. ALLES andere in den 2 MB WRAMs = identisch.
- **DIE ZAEHLER-BEDEUTUNG (bewiesen!):**
  - **A = die enthüllten Zeichen:** _002 = 0x06 = 6 (frisch geladen);
    _003 = 0x39 = 57 (= L1 11 + L2 20 + 26 von L3! Der User bestaetigte:
    "State 4 = beim Tippen"!).
  - **B = die X-Position:** 0x02 -> 0x56 (2 -> 86).
- **DAS 507-FAZIT:** Der Text ist in KEINEM RAM/CS2 als Zeichenfolge
  (Pattern-Scan ueber 1/2/4-Byte-Strides, alle Alignments, die 2 MB
  WRAMs + der CD-Puffer) -> nur komprimiert (507) + live gerendert.
- **DER LETZTE WEG ZUM CHARSET (= der FR-Rosetta!):**
  1. Die EU-507 + die FR-507 (beide 94.208 B, im Repo/Vergleich) nehmen.
  2. Dieselbe Dialogstelle: EU englisches Original vs FR franzoesisch
     (der FR-Patch = "Though....." -> die franzoesische Uebersetzung).
  3. Die BYTE-DIFFS der beiden + die bekannten Texte = DIE KODIERUNG
     (das Charset!) — die FR-Version hat den GLEICHEN Aufbau.
  4. Danach: die DE-507 bauen (das FR-Format!) -> die Disc patchen -> DE!
- **Werkzeuge:** _work/fr507_clusters.txt (die EU/FR-Paare, 561 kB),
  die 507-Header-Doku in der Chronik, ssdiff2.js (der saubere Diff).
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.119 dokumentiert!');
