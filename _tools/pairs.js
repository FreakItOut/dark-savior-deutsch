// pairs.js – Extrahiert saubere EN(=EU-DE Basis)↔FR-Textpaare aus den Slot-Diffs.
// Anders als corpus.js: nurt echte Slots (NUL ... NUL,Addresses 0x00-Stop), keine Grafikrauschen.
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const deBin = fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin'));
const frBin = fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin'));
const deFsm = makeFsm(deBin), frFsm = makeFsm(frBin);
const sectorDiff = JSON.parse(fs.readFileSync(path.join(ROOT, '_work', 'sector_diff.json'), 'utf8'));
const fileIndex = JSON.parse(fs.readFileSync(path.join(ROOT, '_work', 'iso_files_de.json'), 'utf8'));

const outDir = path.join(ROOT, '_work', 'pairs');
fs.mkdirSync(outDir, { recursive: true });

// Heuristik für "lesbar": min. 60% klassische ASCII-Zeichen, min. 3 Buchstaben
function readable(buf) {
  if (buf.length < 3) return false;
  let letters = 0, ascii = 0;
  for (const b of buf) { if (b >= 0x20 && b <= 0x7e) ascii++; if ((b|32)>=0x61&&(b|32)<=0x7a||(b>=0x30&&b<=0x39)) letters++; }
  return ascii / buf.length >= 0.6 && letters >= 3;
}

const summary = [];
for (const [label, lbas] of Object.entries(sectorDiff.map)) {
  if (label === 'ISO-Struktur/IP.BIN' || label === 'FREI/nicht zugeordnet') continue;
  const prog = label.includes('/') ? label.slice(label.indexOf('/') + 1) : label;
  const isoPath = label === '0BOOT.BIN' ? '0BOOT.BIN' : 'D_SAVIOR/' + prog;
  let a, b, extent;
  try {
    a = deFsm.readFile(isoPath);
    b = frFsm.readFile(isoPath);
  } catch (e) { continue; }
  const entry = fileIndex.find(f => f.file === isoPath);
  extent = entry ? entry.extent : 35;
  const secIdx = new Set(lbas.filter(l => l >= extent && l < extent + Math.ceil(a.length / 2048)).map(l => l - extent));
  if (!secIdx.size) continue;
  // Alle geänderten Offsets, sortiert
  const changed = [];
  for (const sev of [...secIdx].sort((x, y) => x - y)) {
    const base = sev * 2048;
    for (let i = base; i < base + 2048 && i < a.length; i++) if (a[i] !== b[i]) changed.push(i);
  }
  if (!changed.length) continue;
  // Zusammenhängende Regions mit kleinem Gap (<10) zusammenfassen
  const runs = [];
  let s = changed[0], prev = changed[0];
  for (const v of changed.slice(1)) {
    if (v - prev <= 10) { prev = v; continue; }
    runs.push([s, prev]); s = v; prev = v;
  }
  runs.push([s, prev]);

  const pairs = [];
  const seen = new Set();
  for (const [r0, r1] of runs) {
    // Slot-Suche ab r0: findet ersten NUL-Slot, der mindestens r1 einschließt
    let off = r0;
    while (off <= r1) {
      let s0 = off;
      for (let k = Math.max(0, off - 1); k >= Math.max(0, off - 140); k--) { if (a[k] === 0 && b[k] === 0) { s0 = k + 1; break; } }
      let s1 = Math.min(a.length, s0 + 600);
      for (let k = s0; k < Math.min(a.length, s0 + 600); k++) { if (a[k] === 0 && b[k] === 0) { s1 = k; break; } }
      const len = s1 - s0;
      if (len >= 4 && len <= 120) {
        const de = a.slice(s0, s1), fr = b.slice(s0, s1);
        const key = s0 + ':' + len;
        if (!seen.has(key) && (readable(de) || readable(fr))) {
          seen.add(key);
          pairs.push({ off: s0, len, de: de.toString('latin1'), fr: fr.toString('latin1'), deClean: readable(de), frClean: readable(fr) });
        }
      }
      off = s1 + 1;
    }
  }
  if (pairs.length) {
    const md = [];
    for (const p of pairs) {
      md.push(`@${p.off} (len ${p.len}) EN ${p.de.replace(/\r/g, '').replace(/[\x00-\x1f]/g, m => { const n = m.charCodeAt(0); return '\\x' + n.toString(16).padStart(2, '0'); })}`);
      md.push(`             FR ${p.fr.replace(/\r/g, '').replace(/[\x00-\x1f]/g, m => { const n = m.charCodeAt(0); return '\\x' + n.toString(16).padStart(2, '0'); })}`);
    }
    fs.writeFileSync(path.join(outDir, prog.replace(/\.BIN$/, '') + '.md'), md.join('\n') + '\n');
    summary.push({ file: prog, count: pairs.length });
  }
}
fs.writeFileSync(path.join(ROOT, '_work', 'pairs_summary.json'), JSON.stringify(summary, null, 2));
console.log('Dateien mit Paaren:', summary.length);
console.log(summary.map(s => s.file + ':' + s.count).join('\n'));
