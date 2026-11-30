// subtitles_514.js — parse PROGRAM.514 (und 515/496/517) als Record-Stream
// Annahme (aus 514-Header bewiesen): Record = 4 B: [type][char][X-lo][X-hi] (LE16)
// Header: ff 00 00 00 00 + 6 Records ... dann 4 BE16-(id,value)-Blöcke mit ff ff 00 09
// Body @108: weitere (2b,char,X)-Records + Kontrollblöcke
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');

const ROOT = path.resolve(__dirname, '..');
const discs = {
  EU: makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin'))),
  FR: makeFsm(fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin'))),
  JP: makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD_JP', 'Dark Savior (Japan) (Track 1).bin'))),
};

function parse(b) {
  // 1) Alle (2b,c,X)-Records finden: byte[i]==0x2b, byte[i+1]=char, dann LE16 X
  const recs = [];
  for (let i = 0; i < b.length - 3; i++) {
    if (b[i] === 0x2b) {
      const c = b[i + 1], xlo = b[i + 2], xhi = b[i + 3];
      recs.push({ at: i, c, x: xlo | (xhi << 8) });
    }
  }
  // Gruppiere Records: aufeinanderfolgende Records (Abstand 4) = "Zeile"
  const lines = [];
  let cur = null;
  for (const r of recs) {
    if (cur && r.at === cur.at + cur.n * 4) cur.recs.push(r), cur.n++;
    else { if (cur) lines.push(cur); cur = { at: r.at, n: 1, recs: [r] }; }
  }
  if (cur) lines.push(cur);
  return { recs, lines };
}

const verbose = process.argv.includes('-v');
const label = process.argv[2] || 'D_SAVIOR/PROGRAM.514';
console.log('==', label, '==');
for (const [tag, fsm] of Object.entries(discs)) {
  let b;
  try { b = fsm.readFile(label); } catch (e) { console.log(tag, 'not readable:', e.message); continue; }
  const { recs, lines } = parse(b);
  // Statistik
  const chars = new Map();
  for (const r of recs) chars.set(r.c, (chars.get(r.c) || 0) + 1);
  const seq = [...recs].slice(0, 80).map(r => r.c.toString(16).padStart(2, '0') + '@' + r.at);
  console.log(`--- ${tag} len=${b.length} type0x2b-Records=${recs.length} Zeilen(4B-Takt)=${lines.filter(l => l.n >= 2).length}`);
  console.log('   chars:', [...chars.entries()].sort((a, b) => b[1] - a[1]).slice(0, 20).map(([c, n]) => c.toString(16).padStart(2, '0') + 'x' + n).join(' '));
  if (verbose) {
    for (const l of lines.filter(l => l.n >= 2)) {
      console.log(`   line @${l.at} n=${l.n}: ` + l.recs.map(r => r.c.toString(16).padStart(2, '0')).join(' '));
    }
  }
}
// EU/FR/JP Zeilen mit >=4 Records im Detail ausgeben (nur Headbereich)
console.log('\n== Detail: erste 12 Mehr-Record-Zeilen je Disc ==');
for (const [tag, fsm] of Object.entries(discs)) {
  let b;
  try { b = fsm.readFile(label); } catch { continue; }
  const { lines } = parse(b);
  const big = lines.filter(l => l.n >= 4).slice(0, 12);
  console.log(`--- ${tag}:`);
  for (const l of big) {
    console.log(`   @${l.at} n=${l.n}  X:[` + l.recs.map(r => r.x.toString(16).padStart(4, '0')).join(',') + ']  c:[' + l.recs.map(r => r.c.toString(16).padStart(2, '0')).join(' ') + ']');
  }
}
