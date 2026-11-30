// r424a.js — WRAM-H-Inhalt identifizieren (Fonts? Module?)
const fs = require('fs');
const raw = fs.readFileSync('_work/fehler_wramh_raw.bin');
const sw = fs.readFileSync('_work/fehler_wramh_swapped.bin');
const { makeFsm } = require('./iso_fs.js');
const F = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const P4 = F.readFile('D_SAVIOR/PROGRAM.004');
function check(buf, tag) {
  console.log('\n== ' + tag);
  const probes = [
    ['P4 8x15-Font', P4.slice(0x15c3a, 0x15c3a + 32)],
    ['P4 Terminator', P4.slice(0x256e4, 0x256e4 + 16)],
    ['P4 Code-Ende', P4.slice(0x30000, 0x30000 + 16)],
  ];
  for (const n of ['PROGRAM.514', 'PROGRAM.515', 'PROGRAM.496']) {
    let d;
    try { d = F.readFile('D_SAVIOR/' + n); } catch (e) { continue; }
    probes.push([n + '@0x100', d.slice(0x100, 0x120)]);
    probes.push([n + '@0x1000', d.slice(0x1000, 0x1020)]);
  }
  for (const [nm, pat] of probes) {
    const i = buf.indexOf(pat);
    console.log('  ' + nm + ': ' + (i >= 0 ? '0x' + i.toString(16) : '-'));
  }
  // ASCII-Strings >= 8
  let n = 0, runs = [];
  let cur = '', s = 0;
  for (let p = 0; p < buf.length; p++) {
    const b = buf[p];
    if (b >= 32 && b < 127) { if (!cur) s = p; cur += String.fromCharCode(b); }
    else { if (cur.length >= 8) { runs.push([s, cur]); if (++n > 12) break; } cur = ''; }
  }
  console.log('  ASCII-Strings: ' + runs.length);
  for (const [p, t] of runs.slice(0, 12)) console.log('    0x' + p.toString(16) + ' ' + JSON.stringify(t.slice(0, 50)));
}
check(raw, 'raw');
check(sw, 'swapped');
