// r180doc.js — R.180: Codepage + Steuercodes + lesbarer Export
const fs = require('fs');
const txt = `

## R.180 CODEPAGE UND STEUERCODES ENTSCHLUESSELT - DIALOG LESBAR

### Der Referenzbeweis
Slot #0126 (Kapitel mit dem Schiff-Prolog) enthaelt exakt den Bildschirmtext
aus dem Save-State:
\`\`\`
dekodiert:  The bounty team also took a{00}casualty8{02}{07}Though88888
            {00}the rumor has it8888{00}that one of the team members is
            {00}responsible for the killing8
Bildschirm: Though.....            (11 Zeichen)
            the rumor has it....   (20 Zeichen)
            that one of the team members is
            responsible for the killing.
\`\`\`
Damit sind alle Zuordnungen belegt:

### Steuercodes
| Code | Bedeutung |
|---|---|
| \`{00}\` | **Zeilenumbruch** |
| \`{02}{07}\` | **Seitenwechsel / neuer Textblock** (vor "Though.....") |
| \`{06}\` + 1 Byte | **Namens-Referenz** (Dossier: 02=Garian, 03=Bilan, ...) |
| \`{0e}\`, \`{1b}\`, \`{1e}\`, \`{03}\`, \`{0c}\`, \`{04}\` | weitere Referenzen/Marker (noch zu benennen) |

### Zeichen-Codepage (Interpunktion liegt anders als ASCII)
| Code | Zeichen |
|---|---|
| 0x38 | \`.\` |
| 0x36 | \`,\` |
| 0x31 | \`'\` |
| 0x2B | \`?\` |

Buchstaben, Ziffern und Leerzeichen sind ASCII-identisch.

### Ergebnis
**\`_work/dialog_de_source.txt\`** - 5.636 Zeilen: alle 2.816 Slots, mit
Zeilenumbruechen, Seitenmarkern und Namens-Referenzen ausgeschrieben.
**353 Eintraege sind vollstaendig sauber** und inhaltlich zusammenhaengend.

Beispiele (unbearbeitet aus dem Decoder):
\`\`\`
[517] #260
   .....He intends to kill all your friends, too.
   --- Seite ---
   In order to avoid his own destruction, he must increase his
   possibility of existence.

[517] #211
   In life there are many choices to be made.
   --- Seite ---
   Whether you make a choice or not, many different possibilities
   exist from which your own destiny is created.
   --- Seite ---
   What happens to one's destiny based on the choices not made?
   Do they just disappear?

[517] #472
   Two worlds that should have never crossed... managed to meet here.....
   --- Seite ---
   Two worlds are fighting each other for the chance to continue
   its existence.
   --- Seite ---
   If one Doppelganger wins, that world will be the one that continues.
   The other world will be swiftly destroyed.
\`\`\`

### NAECHSTE SCHRITTE
1. Restliche Referenz-Codes benennen (\`{06}\`+Index ist die Namensliste;
   10-Bit-MSBF-Index fuer Figuren/Items/Orte aus dem gemeinsamen Diko).
2. Codepage vervollstaendigen (seltene Interpunktion, Ziffern-Codes).
3. **Uebersetzen** (2.816 Slots, Quelle liegt als Text vor).
4. **Encoder**: je deutschem Satz neue Baeume pro Kontext
   (Preorder-Bitstring + absteigende Symboltabelle), 255-Byte-Limit,
   Sharing mehrerer Kontexte auf einen Baum.
5. **In-place-Patch** (16-Bit-Gruppenoffsets nicht verschieben),
   Akzente sind im Font vorhanden.
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.180 dokumentiert.');
