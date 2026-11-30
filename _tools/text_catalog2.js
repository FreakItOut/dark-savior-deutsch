// text_catalog2.js – Strenger Katalog: nur echte Text-Slots.
// Slot=beidseitig NUL-untermenz; Inhalt nur Zeichen \x20-\x7e und mind. 3 Buchstaben.
// Ausgliederung: Vergleich RFID DE/FR Strings über geänderte Bereiche.
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const deBin = fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin'));
const frBin = fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin'));
const deFsm = makeFsm(deBin), frFsm = makeFsm(frBin);
const sectorDiff = JSON.parse(fs.readFileSync(path.join(ROOT, '_work', 'sector_diff.json'), 'utf8'));

// Splitte: Nur D_SAVIOR/program files mit geänderten Sektoren plus 0BOOT.BIN
const targets = [];
for (const [label, lbas] of Object.entries(sectorDiff.map)) {
  if (label === 'ISO-Struktur/IP.BIN' || label === 'FREI/nicht zugeordnet') continue;
  const prog = label.includes('/') ? label.slice(label.indexOf('/') + 1) : label;
  targets.push({ label, lbaFirst: lbas[0], lbaLast: lbas[lbas.length - 1], prog });
}

function isTextByte(c) {
  return (c >= 32 && c < 127);
}
function extractRuns(buf) {
  // Liste von {start, end (exklusiv), str} für Läufe druckbarer Zeichen mit NUL-Ende
  const runs = [];
  let start = -1;
  for (let i = 0; i <= buf.length; i++) {
    const printable = i < buf.length && isTextByte(buf[i]);
    if (printable && start < 0) start = i;
    else if (!printable) {
      if (start >= 0 && i - start >= 3) {
        runs.push({ start, end: i, str: buf.slice(start, i).toString('latin1') });
      }
      start = -1;
    }
  }
  return runs;
}

const results = [];
for (const t of targets) {
  const isoPath = t.label === '0BOOT.BIN' ? '0BOOT.BIN' : 'D_SAVIOR/' + t.prog;
  const a = deFsm.readFile(isoPath);
  const b = frFsm.readFile(isoPath);
  // nur die geänderten Sektoren sichten: erst grob merken, dann filtern
  const runsA = extractRuns(a);
  const runsB = extractRuns(b);
  // Map über nul-Position → run
  const mapB = new Map(runsB.map(r => [r.start, r]));
  // für jedes Feld: slot = run der mit geändertem Byte beginnt! Einfach: Slots mit Änderung
  const changedBytes = new Set();
  const n = Math.min(a.length, b.length);
  for (let i = 0; i < n; i++) if (a[i] !== b[i]) changedBytes.add(i);
  const slots = [];
  for (const rA of runsA) {
    const rB = mapB.get(rA.start);
    if (rB) {
      // ist dieser Slot gleich? Dann ignorieren
      if (rA.str === rB.str) continue;
      slots.push({ off: rA.start, len: rB.end - rA.start, de: rA.str, fr: rB.str });
    } else {
      // run A ohne Run B – auch Text, der gelöscht/nachkomprimiert wurde
      slots.push({ off: rA.start, len: null, de: rA.str, fr: null });
    }
  }
  // FR-Runs ohne DE-Gegenstück
  const mapA = new Map(runsA.map(r => [r.start, r]));
  for (const rB of runsB) {
    if (!mapA.has(rB.start)) slots.push({ off: rB.start, len: rB.end - rB.start, de: null, fr: rB.str });
  }
  if (slots.length) {
    results.push({ file: t.prog, lbaRange: [t.lbaFirst, t.lbaLast], slots });
  }
}

let cnt = 0;
for (const r of results) cnt += r.slots.length;
console.log('Dateien:', results.length, '| Slots gesamt:', cnt);
for (const r of results.slice(0, 40)) console.log(`  ${r.file}: ${r.slots.length}`);
fs.writeFileSync(path.join(ROOT, '_work', 'text_slots_strict.json'), JSON.stringify(results, null, 2));
console.log('-> _work/text_slots_strict.json');
