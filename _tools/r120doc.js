// r120doc.js — R.120: DER 507-BYTECODE ENTKODIERT (die Struktur!)
const fs = require('fs');
const txt = `

## R.120 DER 507-BYTECODE ENTDECKT (die Struktur des Script-Formats!)
- **Der Header @0x00-0x3C:** die Pointer (BE-u32) auf die Sektionen
  (Basis 0x2B9000): @0x3C (die Char-Tabelle), 0x3D2, 0xA20/0xA82/0xAB2
  (die Metrik-Tabellen), 0x1FC4 (die dichten Daten), 0xC6D8 (4bpp-Tiles!),
  0xDF98 (die PAGE-POINTER-TABELLE).
- **DER HEADER @0x40+ = DIE CHAR-TABELLE:** Paare (u16 BE):
  (0x0001,0x0014) (0x0002,0x0017) (0x0003,0x0018) (0x0004,0x0019)
  (0x0005,0x001C) (0x0006,0x001D) (0x0007,0x0030) (0x0010,0x003A)...
  = **[der Zeichen-Code][der Glyph-Index]** — DIE GAME-EIGENE KODIERUNG!
- **DER SCRIPT-BYTECODE (ab ~0xF00):**
  - \`20 XX\` = ein Zeichen (XX = der Glyph-Code 0x00-0x32!)
  - \`01 XX\` / \`41 XX\` / \`40 XX\` / \`80 XX\` = die Zeichen-Varianten
    (die Farb-/Stil-Varianten!)
  - \`2F XX YY ZZ\` = ein Steuerbefehl (4 B); \`11 XX\`, \`04 XX\`, \`05 XX\`,
    \`08 XX\`, \`09 XX\`, \`00 XX\`, \`02 XX\` = weitere Ops (2 B).
  - Der Beweis-Dump @0xF11: \`20 18 40 EE 20 19 00 FF 20 0C 00 FD...\`
    und @0xFF0: \`01 0A 20 18 01 0B 20 0C 01 0C 20 19...\` = die
    Zeichen-Records in Aktion.
- **DIE PAGE-POINTER @0xDF98:** 0xDFD4, 0xE546, 0xED7C, 0xF1CC, 0xF722,
  0xFCBA, 0x103F6, 0x109CE, 0x11290, 0x11B4C... (die Dialogseiten!)
- **Der 0xE546-Header:** die u16-Tabelle 0x0F11, 0x0F23, 0x0F35...
  (Schritt 0x12) = die Datei-Offsets der Unter-Sektionen!
- **Die Pattern-Suche (unser Dialog) in 507/508/509/517 mit den rohen
  Tokenizern: 0 Treffer** — der Tokenizer erfasst nur 863-1480 Zeichen
  (die Opcodes sind unvollstaendig; die Seiten @0xDFD4+ = handzudekodieren).
- **DIE NAECHSTE SESSION:**
  1. Eine Seite (@0xDFD4 / @0xE546) VOLLSTAENDIG hand-dekodieren (die
     Ops komplett: alle 1-Byte-Ops + Laengen aus den Dumps ableiten).
  2. Die Char-Tabelle @0x40 komplett lesen (code->glyph!) + mit dem
     Screenshot/Font matchen = DAS CHARSET.
  3. Die 91-Zeichen-Dialogseite finden -> mit dem User-Klartext mappen
     -> die DE-507 bauen (der Bytecode ist bekannt!).
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.120 dokumentiert!');
