// r164doc.js — R.164: Suche nach den Huffman-Baeumen (Stand)
const fs = require('fs');
const txt = `

## R.164 SUCHE NACH DEN HUFFMAN-BAEUMEN (Stand)

### Ausgeschlossen (alles gemessen)
1. **Monotone Zeigertabellen** in program.004 -> nur Nullbereich-Fehlalarme.
2. **132 x u32 / u16 in gemeinsamem Fenster** -> 25.000+ Treffer, alle
   Null-Padding am Dateiende (0x3228A..0x3E000 = 48.502 B reine Nullen).
   program.004 endet also mit Null-Padding; dort sind KEINE Baeume.
3. **Canonical-Huffman-Laengentabellen** (132 Symbole, maxLen 8 und 16,
   Kraft-Summe ~1): **0 Treffer** im ganzen program.004.
4. **Knoten-Array-Heuristik** (u16 < 0x800): nur das Null-Padding.

=> Die Baeume liegen NICHT als einfache Laengen- oder Knotentabelle in
   program.004. Entweder sind sie anders gepackt, oder sie liegen in den
   Bankdateien selbst (Kandidat: der sprachabhaengige 5065-Byte-Block am
   Bankanfang von 507/508/509/517!).

### Wichtiger Hinweis fuer den naechsten Zug
Der 5065-Byte-Block am Bankanfang (507: 0x1FCE..0x3397) ist
- in allen vier Kapiteln **byte-identisch** (gleiche Sprache, gleicher Prolog)
- **sprachabhaengig** (EU vs JP: 0/16 Bytes gleich)
- hat H = 7,66 bit/Byte (also kein simples Laengen-Array)
Das passt zu **expliziten Baumdaten** (Knotenarrays mit 16-Bit-Kanten).
Naechster konkreter Test: den Block als u16-Kantenarray lesen und pruefen, ob
sich daraus Baeume mit Wurzel fuer Kontext 0x83 rekonstruieren lassen
(Blattwerte 0x00..0x83 + Diko-Marker).

### Alternativer, paralleler Weg
Das Verfahren stammt aus **Landstalker** (Climax, gleicher Codec). Dort ist es
dokumentiert, und es gibt Tools mit offenem Quellcode:
- "Landstalker Translation Tool" (Gufino2), romhacking.net/utilities/423
- Landstalker-Disassembly (lordmir), github.com/lordmir/landstalker_disasm_working
- "Landstalker Editor" (lordmir), romhacking.net/utilities/1772
Wenn dort das Baumformat (Bitlaengen-/Knotenlayout) ablesbar ist, laesst sich
der Dark-Savior-Decoder direkt nachbauen, ohne SH2-Code zu lesen.
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.164 dokumentiert.');
