// char_table.js - Liest die Zeichen-/Glyph-Mapping-Tabelle aus 0BOOT.BIN (EU und FR)
// und zeigt Differenzen: FR hat Akzent-/Glyph-Erweiterungen vorgenommen (0x01-Escape).
// erwartet: 16-bit BE Einträge. Startpunkt aus Notizen: @403488 (FR), aber wir
// scannen einen breiteren Bereich und finden verdächtige BE16-Tabellen.
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const euBin = fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin'));
const frBin = fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin'));
const euFsm = makeFsm(euBin), frFsm = makeFsm(frBin);
const eu = euFsm.readFile('0BOOT.BIN');
const fr = frFsm.readFile('0BOOT.BIN');
console.log('0BOOT laenge EU:', eu.length, 'FR:', fr.length);

function be16Table(buf, off, count) {
  const out = [];
  for (let i = 0; i < count; i++) {
    const v = (buf[off + i * 2] << 8) | buf[off + i * 2 + 1];
    out.push(v);
  }
  return out;
}
function showTable(name, arr, off) {
  console.log(`## ${name} @${off} (BE16, ${arr.length})`);
  const line = [];
  for (let i = 0; i < arr.length; i++) {
    line.push(arr[i].toString(16).padStart(4, '0').toUpperCase());
    if ((i + 1) % 16 === 0) { console.log('  ' + (i - 15).toString().padStart(3) + ': ' + line.join(' ')); line.length = 0; }
  }
  if (line.length) console.log('  ' + (arr.length - line.length).toString().padStart(3) + ': ' + line.join(' '));
}

// Table @403488 (Notizen): comparison both versions at the *same* file offset
const OFF = 403488;
const CNT = 128;
const euT = be16Table(eu, OFF, CNT);
const frT = be16Table(fr, OFF, CNT);
showTable('EU 0BOOT @' + OFF, euT, OFF);
showTable('FR 0BOOT @' + OFF, frT, OFF);
// Diff
let diffs = 0, lastDiff = -1;
const diffOut = [];
for (let i = 0; i < CNT; i++) {
  if (euT[i] !== frT[i]) { diffs++; diffOut.push(`  [${i}] EU=${euT[i].toString(16).padStart(4, '0')} FR=${frT[i].toString(16).padStart(4, '0')} Δ=${frT[i] - euT[i]}`); }
}
console.log(`## Diff ${diffs} von ${CNT} Eintraegen`);

// Scan einer breiteren Flaeche (jede 2-byte Stelle als BE16, und Wortgrenzen auffinden)
console.log('## Breiterer Scan (0x60000..0 FCC), BE16-Differenzblöcke (Kontext: 16 Eintraege)');
const S = 0x60000, E = Math.min(eu.length, fr.length) - 4;
let blocks = 0;
for (let i = S; i < E; i += 2) {
  const a = (eu[i] << 8) | eu[i + 1];
  const b = (fr[i] << 8) | fr[i + 1];
  if (a !== b) {
    // Kontext-Block von 16 Eintr
    let s0 = i - 32 < S ? S : i - 32;
    const lines = [];
    for (let k = s0; k < s0 + 64 && k < E; k += 2) {
      const av = (eu[k] << 8) | eu[k + 1];
      const bv = (fr[k] << 8) | fr[k + 1];
      lines.push(`${av.toString(16).padStart(4, '0')}/${bv.toString(16).padStart(4, '0')}`);
    }
    console.log(`@${i.toString(16)}: ${lines.join(' ')}`);
    blocks++;
    i = s0 + 64;
    if (blocks > 24) break;
  }
}
