// r118doc.js — R.118: Die 7er-Zeilen-Ringkette dekodiert
const fs = require('fs');
const txt = `

## R.118 DIE 7ER-ZEILEN-RINGKETTE DEKODIERT
- Die 14-Byte-Struktur @0xBF49 = **7 Zeilen-Slot-Paare** [v][next]:
  _001: 56→72→32→38→59→17→20→56 = ein GESCHLOSSENER 7-RING
  (die 7 Zeilen-Slots der Dialogseite! Die Werte 0-63 = die Slot-IDs).
- **A (0x38=56) = der AKTUELLE Zeilen-Slot** und B (0x48=72) = der naechste.
- Die Zeilen-Puffer @0xBE10/@0xBE70/@0xBED0 (0x60 B) = in ALLEN 4 States
  LEER (\`02 00 ff ff\`) — die aktiven Zeilen = wieder frei.
- Der Bereich 0xBF60-0xC000 = nur Zeiger + Nullen (keine Textdaten).
- **DER STAND:** Die Dialog-Verwaltung ist vollstaendig kartiert
  (Ringkette, Puffer, Typewriter-Zaehler A/B), der Klartext liegt vor
  (4 Zeilen), aber die GLYPH-INDIZES existieren nur transient im
  Render-Ziel (VDP2-Tiles / VDP1-Sprites), nicht im RAM als Zeichenfolge.
- **DER NAECHSTE ZUG (frisches Budget):**
  1. Einen State MITTEN im Tippen speichern (die Zeilen-Puffer dann
     GEFUELLT!) -> die Glyph-Indizes + der Klartext -> DAS CHARSET!
  2. ODER: beim Tippen die VDP1-Command-Liste diffen (2 States 1 Frame
     auseinander = die NEUEN Glyph-Commands!) -> die SRCA der Textur!
  3. ODER der FR-Patch direkt: die franzoesischen Zeilen (der FR-507 im
     Spiel gespielt) + die EU = die Sprachpaare = das Charset!
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.118 dokumentiert!');
