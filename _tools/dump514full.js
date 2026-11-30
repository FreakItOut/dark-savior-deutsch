// dump514full.js — alle (2b char X)-Records von 514/515 mit X-Segmentierung (Wortgruppen)
// Segmentierung: innerhalb einer "Zeile" X muss annähernnd aufsteigend sein (Textfluss), sonst neue Zeile
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const discs = {
  EU: path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin'),
  FR: path.join(ROOT, '_work', 'fr_track1.bin'),
  JP: path.join(ROOT, 'Original_CD_JP', 'Dark Savior (Japan) (Track 1).bin'),
};

function recs(b) {
  const R = [];
  for (let i = 0; i + 3 < b.length; i++) {
    if (b[i] === 0x2b) {
      const c = b[i + 1], x = b[i + 2] | (b[i + 3] << 8);
      R.push({ at: i, c, x });
    }
  }
  return R;
}
for (const file of ['D_SAVIOR/PROGRAM.514', 'D_SAVIOR/PROGRAM.515']) {
  console.log('\n########## ' + file);
  for (const [tag, p] of Object.entries(discs)) {
    let b;
    try { b = makeFsm(fs.readFileSync(p)).readFile(file); } catch (e) { console.log(tag + ' read fail'); continue; }
    const R = recs(b);
    console.log('--- ' + tag + ' records=' + R.length);
    // Segmentierung: neue Segment wenn x <= prevX  (monotonic rule)
    const segs = [];
    let cur = { items: [], chars: [], xs: [] };
    let prevX = -1, prevAt = -10;
    for (const r of R) {
      const gap = r.at - prevAt;
      if (!cur.chars.length || (r.x > cur.xs[cur.xs.length - 1] && gap <= 400)) {
        cur.chars.push(r.c); cur.xs.push(r.x); cur.items.push(r);
      } else { segs.push(cur); cur = { items: [r], chars: [r.c], xs: [r.x] }; }
      prevX = r.x; prevAt = r.at;
    }
    if (cur.chars.length) segs.push(cur);
    console.log('segments=' + segs.length + ' xhp segments >=8 chars: ' + segs.filter(s => s.chars.length >= 8).length);
    for (const s of segs.filter(s => s.chars.length >= 6).slice(0, 20)) {
      console.log('  n=' + s.chars.length + ' chars[' + s.chars.map(c => c.toString(16).padStart(2, '0')).join(' ') + ']');
      console.log('  X[' + s.xs.map(x => x.toString(16).padStart(3, '0')).join(' ') + ']');
    }
  }
}
