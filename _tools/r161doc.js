// r161doc.js — R.161: Nachrichtenbanken + Code-Trace
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const FR = makeFsm(fs.readFileSync('_work/fr_track1.bin'));

// Tabellen von 514/515 extrahieren und als JSON sichern
const out = {};
for (const nm of ['514', '515']) {
  for (const [tag, fsm] of [['EU', EU], ['FR', FR]]) {
    const b = fsm.readFile('D_SAVIOR/PROGRAM.' + nm);
    const ptrs = [];
    for (let o = 4; o < 0x60; o += 4) {
      const v = b.readUInt32BE(o);
      if (v >= 0x2B9000 && v < 0x2B9000 + b.length) ptrs.push(v - 0x2B9000);
    }
    const msgs = [];
    let o = 0x0C;
    while (o + 4 <= 0x80) {
      const id = b.readUInt16BE(o), len = b.readUInt16BE(o + 2);
      if (id === 0xFFFF) { msgs.push({ sep: len }); o += 4; continue; }
      if (id > 0x40 || len === 0 || len > 0x1000) break;
      msgs.push({ id, len });
      o += 4;
    }
    const chunkPtrs = [];
    for (let k = 0x40; k < 0xC0; k += 4) {
      const v = b.readUInt32BE(k);
      if (v >= 0x2B9000 && v < 0x2B9000 + b.length) chunkPtrs.push(v - 0x2B9000);
    }
    out[nm + '_' + tag] = { size: b.length, msgs, chunkPtrs };
  }
}
fs.writeFileSync('_work/msgbanks.json', JSON.stringify(out, null, 1), 'utf8');
console.log('_work/msgbanks.json geschrieben.');

const txt = `

## R.161 NACHRICHTENBANKEN ENTSCHLUESSELT (PROGRAM.514/515) + Code-Trace

### 1. PROGRAM.514/515 sind Nachrichtenbanken mit LESBARER Tabelle
Kopf (514): \`FF 00 00 00 | 6 Zeiger | (ID,Laenge)-Paare | Gruppentrenner | 16 Chunk-Zeiger\`
\`\`\`
0x0C: 00 00 00 FD   (ID 0, Laenge 0xFD = 253)
0x10: 00 01 00 A3   (ID 1, Laenge 0xA3 = 163)
0x14: 00 02 00 64   (ID 2, Laenge 0x64 = 100)
0x18: 00 03 01 4A   (ID 3, Laenge 0x14A = 330)
0x1C: 00 04 00 E6   (ID 4, Laenge 0xE6 = 230)
0x20: FF FF 00 09   <- GRUPPENTRENNER (0xFFFF, Parameter 9)
0x24: 00 05 00 F0 ...  00 06 00 A0 ...  00 07 00 C8 ...  FF FF 00 09
0x38: 00 08 00 C8 ...  00 09 00 C8 ...  00 0A 00 A6 ...  FF FF 00 09
0x4C: 00 0B 00 C8 ...  00 0C 00 C8 ...  00 0D 00 C8 ...  00 0E 00 C8 ...
0x60: 00 0F 00 C8 ...  FF FF 00 09
0x6C: 00 2B 90 AC  00 2B 98 3A  00 2B 9D A6  00 2B A1 3C
      00 2B AB 3E  00 2B B1 CA  00 2B B9 D2  00 2B BF 3A
      00 2B C4 7E  00 2B CB 3E  00 2B D3 4E  00 2B D9 C2
      00 2B E0 6A  00 2B E7 14  00 2B F0 74  00 2B F8 2C
\`\`\`
- **16 Chunks** mit festen Zeigern. Chunk 0 = 0xAC..0x83A (EU).
- **Laengen sind SLOT-GROESSEN**: 0xC8 (200) kommt 8x vor, 0xFD, 0xA3,
  0x64, 0x14A, 0xE6, 0xF0, 0xA0, 0xA6.
- 515 hat denselben Aufbau (IDs 0..0xA, 11 Chunks).

### 2. EU <-> FR: die Laengen-Tabelle ist der Schluessel
\`\`\`
EU 514: 0:fd 1:a3 2:64  3:14a 4:e6 | 5:f0 6:a0 7:c8 | 8:c8 9:c8 a:a6 | b:c8 c:c8 d:c8 e:c8 f:c8
FR 514: 0:fd 1:a3 2:e6  3:c8  4:e6 | 5:f0 6:b4 7:c8 | 8:dc 9:168 a:ba | b:c8 c:c8 d:c8 e:c8 f:c8
\`\`\`
**Nachricht 0 ist in BEIDEN 0xFD lang, Nr.1 0xA3, Nr.4 0xE6, Nr.5 0xF0,
Nr.b-f je 0xC8.** -> Die Slots sind (ueberwiegend) FEST, aber nicht alle.
Chunk-Zeiger EU: 0xAC 0x83A 0xDA6 0x113C ... 0x682C
Chunk-Zeiger FR: 0xAC 0x628 0x9B8 0xDDE ...  0x4BB2
-> FR-Datei ist gleich gross (27574), aber die Chunks sind KLEINER
   (Chunk 0: EU 0x78E vs FR 0x57C). Franz. Text braucht also WENIGER
   Platz als der englische -> die Nutzdaten sind laengenvariabel codiert.

### 3. Der Stride-18-Fingerabdruck (in EU *und* FR!)
In beiden Sprachversionen existieren Folgen von u16-Werten mit konstanter
Differenz **0x12 = 18**:
\`\`\`
EU 514 @0xDE: 0F6F 0F81 0F93 0FA5 0FB7 0FC9 0FDB 0FED   (8x, +0x12)
FR 514 @0x10D: 2F09 2F1B 2F2D 2F3F 2F51 ...               (8x, +0x12)
EU 515 @0x13F: 3F26 ...                                   (8x, +0x12)
FR 515 @0x94: 0F75 ...                                    (8x, +0x12)
\`\`\`
- Das ist **kein Zufall** (8 Folgeworte mit exakt +18) -> 18-Byte-Satzstruktur.
- ABER die Fortsetzung bricht jeweils nach 8 Eintraegen, und die Ziele
  dieser Werte (als Dateioffset gelesen) sind selbst wieder Rauschen.
  -> Die Werte sind vermutlich KEINE Datei-Offsets, sondern ein anderer
     Adressraum (z.B. Tabellen-/Glyphenindex) oder bit-gepackt.

### 4. Was auch fuer 514/515 ausgeschlossen ist
- 4bpp-Bitmap-Render (mehrere Breiten): Rauschen.
- Bit-Packing 5/6/7 bit, beide Bitreihenfolgen: kein Text.
- Einzelbyte-XOR/-ADD, Differential-XOR/Differenz (Lag 1-4),
  Bitreverse, Nibbleswap: kein Text.
- Spalten-Entropie (Offset mod 8/16/18/.../768): monoton fallend mit N,
  also nur Sampling-Artefakt, KEIN gemeinsamer positionsabhaengiger
  Keystream nachweisbar.

### 5. Code-Trace (Fortsetzung von R.160)
- **PROGRAM.004 Ladebasis 0x00292000 BESTAETIGT** (Muster: file 0x38D4
  liegt bei RAM 0x2958D4). Dateikopf 0x0-0x40 = 16 Funktionszeiger
  (0x002922CC, 0x00292120, 0x002938D2, 0x00293B30, 0x002942B4,
  0x002A0E00, 0x00292438, 0x00294160, 0x0029F730, 0x0029F780,
  0x0029FD90, 0x0029FD94, 0x002A5250, 0x002A52E8, 0x002A5F9C, 0x0029FB58).
- **Thunk-Mechanik**: 0x2A1010 -> Pool 0x2A11F0 = 0x06002044 ->
  \`*(u32*)0x06002044\` = 0x0600309C (RAM-Vektortabelle @0x06002000).
  Weitere Thunks: 0x2A11E0->0x06002030->0x06002EDC; 0x2A11EC->0x0029001C
  ->0x00290CF4; 0x2A11F8->0x00290024->0x002903E8.
- **Task-/UI-Struktur @0x0600BF00** (vom Code @0x0A080-0x0A150 gefuellt):
  \`\`\`
  0xBF09  0xBF58  0xBF48  0xBFC4  0xBF6C  0xBF60  0xBF68  (Feldzeiger)
  0xBF48  = 14-Byte-Puffer (2 x 7 Byte);  Inhalt State _001: 21 17 18 10 2B 26 20
                                            Inhalt State _004: 07 35 22 11 3B 26 20
  0xBF58  = Zeiger auf den aktuellen 7-Byte-Satz: 0x0600BF48 bzw. 0x0600BF4F
  \`\`\`
  Die 7-Byte-Saetze enden beide auf \`26 20\` -> wahrscheinlich ein
  kleiner Zeichen-/Attribut-Ring (7 Eintraege), nicht der Seitentext.
- **Seiten-Zeiger 0x002D03E8** wird an file 0x3DFC an die Funktion
  0x2A66BE gegeben (= file 0x146BE). Diese initialisiert eine Task:
  [+0]=-1, [+4]=0x00295E08 (**Rueckruf = file 0x3E08**), [+8]=0x002D03E8,
  [+12]=-1. Der Rueckruf bei file 0x3E08 ist der eigentliche Zeichen-/
  Sprite-Renderer: er liest die Struktur R14 (+0, +4, +12, +24 als Byte)
  und ruft Zeichen-Funktionen mit (x,y,w,h)-Argumenten.
- **Wichtig**: die Adress-Literale im Code sind wortgetauscht. Ein
  Rohwert 0x000609BF im Dump bedeutet Speicherwert **0x0600BF09**
  (mem = bswap16(hi)<<16 | bswap16(lo)).

### 6. Konsequenz / naechster Zug
Die Dialogdaten sind **laengenvariabel codiert** (FR braucht weniger Platz
als EN), mit festen Slot-Obergrenzen und 18-Byte-Satzstrukturen. Der
Decodor sitzt im Rueckruf file 0x3E08 bzw. in der Task-Engine.
Naechster konkreter Schritt: **den Rueckruf 0x3E08 vollstaendig lesen**
(file 0x3E08-0x4000) und die von ihm gelesenen Strukturfelder (+0/+4/+12/
+24) auf die Seitenquelle zurueckverfolgen - dort wird pro Zeichen ein
Code/Wert entnommen.
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.161 dokumentiert.');
