// r79doc.js — R.79: DER TEXT = VDP1-SPRITES (die endgueltige Antwort!)
const fs = require('fs');
const txt = `

## R.79 DER TEXT = VDP1-SPRITES! (die Map-Suche = negativ, der Beweis = positiv)
- **Die Map-Suche (die konsekutiven Namen 0x329E/0x329F/0x32A0/0x32A1
  mit allen 16 Paletten) = 0 TREFFER im ganzen State!**
  → Der Text = NICHT als VDP2-Tilemap!
- **DER TEXT = ALS VDP1-SPRITES GEZEICHNET:**
  - Die VDP1-Texturen = @V1-VRAM+0x51540-0x52680 (4416 B = die Glyphen!)
  - Die VDP1-Command-Liste = @V1-VRAM+0 (die Hardware startet immer @0)
  - Die Commands = 32 B: [CTRL][LINK][PMOD][SRCA][SIZE][XA][YA][XB][YB]...
    (BIG-ENDIAN!)
  - Der CMDSRCA = die Textur-Adresse/8; die XA/YA = die Positionen!
- **DER PLAN (die naechste Session, sehr konkret):**
  1. Die VDP1-Command-Liste @V1-VRAM+0 dekodieren: CTRL (der Typ), LINK
     (der naechste, /8-Einheiten), SRCA (die Textur/8), SIZE (w<<8|h),
     XA/YA (die Position!)
  2. Die Kette dem LINK folgen → die [SRCA, X, Y]-Liste = DIE TEXTZEICHEN!
  3. Die Texturen @SRCA*8 rendern (die 16x16-Glyphen, 4bpp oder 8bpp
     per PMOD!) → DER LEBARE DIALOGTEXT!
  4. Das Known-Plaintext matchen → DAS CHARSET!
- **DIE BEWIESENE KETTE:**
  Der Dialog → der Puffer 0xD1B00 → die Glyphen-Texturen V1+0x51540
  → die Commands → der Screen!
- **DER CHARSET = EINE COMMAND-LISTE-DEKODIERUNG ENTFERNT!**

## R.80 DIE SESSION-BILANZ (R.62-R.79)
- Das YSS-Format, die Register, die WRAMs, die Diffs: KOMPLETT
- Die Dialogbox-Map, die CRAM-Ramp, die Line-Tables: ALLE GEFUNDEN
- **DER TEXT = VDP1-SPRITES BEWIESEN** (die Map-Suche negativ + die
  VDP1-Texturen geaendert + die 16x16-proportionalen Glyphen sichtbar!)
- **DIE NAECHSTE SESSION = die VDP1-Command-Dekodierung → das Charset
  → der Script → DER DE-ENCODER → DIE UEBERSETZUNG!**
`;

fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.79 + R.80 angehaengt.');
