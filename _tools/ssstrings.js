// ssstrings.js — Der ASCII-String-Scan über den kompletten Save-State
// Ziel: die dekomprimierten Dialog-Texte finden (die BIOS-Font-Theorie = ASCII!)
const fs = require('fs');
const ss = fs.readFileSync('C:/Users/FreakItOut/AppData/Roaming/YabaSanshiro/MK-81304_000.yss');
console.log('Save-State: ' + ss.length + ' B');

// 1) Der Kopf (die Struktur verstehen)
let hex = '', asc = '';
for (let k = 0; k < 48; k++) {
  hex += ss[k].toString(16).padStart(2, '0') + ' ';
  asc += (ss[k] >= 32 && ss[k] < 127) ? String.fromCharCode(ss[k]) : '.';
}
console.log('Kopf-Hex: ' + hex);
console.log('Kopf-ASCII: ' + asc);

// 2) ASCII-Runs >= 12 druckbare Zeichen über den ganzen State
const MIN = 12;
const runs = [];
let st = -1;
for (let i = 0; i < ss.length; i++) {
  const c = ss[i];
  const printable = (c >= 0x20 && c < 0x7f);
  if (printable) { if (st < 0) st = i; }
  else { if (st >= 0 && i - st >= MIN) runs.push({ st, en: i }); st = -1; }
}
if (st >= 0 && ss.length - st >= MIN) runs.push({ st, en: ss.length });
console.log('\nASCII-Runs (>= ' + MIN + ' Zeichen): ' + runs.length);

// 3) Nach Regionen gruppieren (64-kB-Buckets)
const buckets = new Map();
for (const r of runs) {
  const b = Math.floor(r.st / 65536);
  if (!buckets.has(b)) buckets.set(b, []);
  buckets.get(b).push(r);
}
console.log('Die 64-kB-Buckets mit Runs: ' + buckets.size);
const sorted = [...buckets.entries()].sort((a, b) => b[1].length - a[1].length).slice(0, 15);
for (const [b, rs] of sorted) {
  const total = rs.reduce((s, r) => s + (r.en - r.st), 0);
  console.log('  Bucket @0x' + (b * 65536).toString(16) + ': ' + rs.length + ' Runs, ' + total + ' B ASCII gesamt');
}

// 4) Die Beispiel-Strings aus den Top-Buckets (dedupliziert)
console.log('\n=== DIE BEISPIEL-STRINGS ===');
const seen = new Set();
let shown = 0;
for (const [b, rs] of sorted) {
  for (const r of rs) {
    const s = ss.slice(r.st, r.en).toString('latin1');
    if (seen.has(s)) continue;
    seen.add(s);
    console.log('  @0x' + r.st.toString(16) + ': "' + s.slice(0, 90) + '"');
    if (++shown >= 60) break;
  }
  if (shown >= 60) break;
}

// 5) Die Fokus-Region @1265664..1458176 (die heißeste LOW-Entropie-Kandidatin!)
const F0 = 1265664, F1 = 1458176;
console.log('\n=== DIE FOKUS-REGION @' + F0 + '..' + F1 + ' (188 kB LOW) ===');
const focusRuns = runs.filter(r => r.st >= F0 && r.st < F1);
console.log('ASCII-Runs in der Fokus-Region: ' + focusRuns.length);
for (const r of focusRuns.slice(0, 40)) {
  const s = ss.slice(r.st, r.en).toString('latin1');
  console.log('  @0x' + r.st.toString(16) + ' (' + (r.en - r.st) + ' B): "' + s.slice(0, 80) + '"');
}
// Hex-Preview der Region
console.log('\nDie ersten 256 B der Fokus-Region:');
for (let off = F0; off < F0 + 256; off += 16) {
  let h = '', a = '';
  for (let k = off; k < off + 16 && k < ss.length; k++) {
    h += ss[k].toString(16).padStart(2, '0') + ' ';
    a += (ss[k] >= 32 && ss[k] < 127) ? String.fromCharCode(ss[k]) : '.';
  }
  console.log('  ' + off.toString(16).padStart(6) + ': ' + h + ' ' + a);
}
