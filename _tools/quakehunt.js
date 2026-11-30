// quakehunt.js — Die "earthquake"-Klassen-Subsequenz-Suche über ALLE Dateien
// e(a0)=e(a9), a(a1)=a(a7), r/t/h/q/u/k je einmal — die Struktur = eindeutig!
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));

const dsEntry = eu.readDir(20).find(e => e.name.toUpperCase() === 'D_SAVIOR');
const files = eu.readDir(dsEntry.extent).filter(e => !e.dir && e.size > 5000).map(e => 'D_SAVIOR/' + e.name);
files.push('0BOOT.BIN');

const MAXGAP = 24;
// Die 'earthquake'-Klassen-Subsequenz: e,a,r,t,h,q,u,a,k,e (a und e wiederholen sich!)
function findQuake(b) {
  const hits = [];
  for (let i = 0; i < b.length - 40; i++) {
    const e1 = b[i];
    if (e1 === 0) continue;
    // a1 (≠ e1, ≠ 0)
    let a1 = -1, p = i;
    for (let j = i + 1; j < Math.min(i + MAXGAP, b.length); j++) if (b[j] !== e1 && b[j] !== 0) { a1 = b[j]; p = j; break; }
    if (a1 < 0) continue;
    // r (≠ e1, a1, 0)
    let r = -1;
    for (let j = p + 1; j < Math.min(p + MAXGAP, b.length); j++) { const v = b[j]; if (v !== e1 && v !== a1 && v !== 0) { r = v; p = j; break; } }
    if (r < 0) continue;
    // t
    let t = -1;
    for (let j = p + 1; j < Math.min(p + MAXGAP, b.length); j++) { const v = b[j]; if (v !== e1 && v !== a1 && v !== r && v !== 0) { t = v; p = j; break; } }
    if (t < 0) continue;
    // h
    let h = -1;
    for (let j = p + 1; j < Math.min(p + MAXGAP, b.length); j++) { const v = b[j]; if (v !== e1 && v !== a1 && v !== r && v !== t && v !== 0) { h = v; p = j; break; } }
    if (h < 0) continue;
    // q
    let q = -1;
    for (let j = p + 1; j < Math.min(p + MAXGAP, b.length); j++) { const v = b[j]; if (v !== e1 && v !== a1 && v !== r && v !== t && v !== h && v !== 0) { q = v; p = j; break; } }
    if (q < 0) continue;
    // u
    let u = -1;
    for (let j = p + 1; j < Math.min(p + MAXGAP, b.length); j++) { const v = b[j]; if (v !== e1 && v !== a1 && v !== r && v !== t && v !== h && v !== q && v !== 0) { u = v; p = j; break; } }
    if (u < 0) continue;
    // a2 = a1 (DER REPEAT!)
    let a2 = -1;
    for (let j = p + 1; j < Math.min(p + MAXGAP, b.length); j++) if (b[j] === a1) { a2 = b[j]; p = j; break; }
    if (a2 < 0) continue;
    // k (≠ alle)
    let k = -1;
    for (let j = p + 1; j < Math.min(p + MAXGAP, b.length); j++) { const v = b[j]; if (v !== e1 && v !== a1 && v !== r && v !== t && v !== h && v !== q && v !== u && v !== 0) { k = v; p = j; break; } }
    if (k < 0) continue;
    // e2 = e1 (DER REPEAT!)
    let e2 = -1;
    for (let j = p + 1; j < Math.min(p + MAXGAP, b.length); j++) if (b[j] === e1) { e2 = b[j]; p = j; break; }
    if (e2 < 0) continue;
    hits.push({ i, e1, a1, r, t, h, q, u, k, span: p - i });
  }
  return hits;
}

console.log('Die earthquake-Klassen-Subsequenz-Suche (alle Dateien, Gap <= ' + MAXGAP + '):');
const allHits = [];
for (const FILE of files) {
  let b;
  try { b = eu.readFile(FILE); } catch (e) { continue; }
  const hits = findQuake(b);
  if (hits.length) {
    console.log('  ' + FILE + ': ' + hits.length + ' Treffer');
    for (const h of hits.slice(0, 3)) {
      console.log('    @' + h.i + ' span=' + h.span + ' e=0x' + h.e1.toString(16) + ' a=0x' + h.a1.toString(16) + ' r=0x' + h.r.toString(16) + ' t=0x' + h.t.toString(16) + ' h=0x' + h.h.toString(16) + ' q=0x' + h.q.toString(16) + ' u=0x' + h.u.toString(16) + ' k=0x' + h.k.toString(16));
    }
    for (const h of hits) allHits.push({ FILE, ...h });
  }
}
console.log('\nGesamt: ' + allHits.length + ' Treffer');
// Die Konsistenz: die e/a/r/t/h/q/u/k-Werte = über die Treffer KONSISTENT?
if (allHits.length) {
  const byE = {};
  for (const h of allHits) { const key = 'e=' + h.e1 + ',a=' + h.a1; byE[key] = (byE[key] || 0) + 1; }
  console.log('Die Wert-Kombinationen: ' + Object.entries(byE).sort((a, b2) => b2[1] - a[1]).slice(0, 5).map(([k, n]) => k + ' x' + n).join(' | '));
}
