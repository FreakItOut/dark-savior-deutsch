// r189b.js — Fontzellen als ASCII-Kunst ausgeben (programmatisch, keine Bilderkennung)
const fs = require('fs');
const db = JSON.parse(fs.readFileSync('_work/fontdb.json', 'utf8'));
console.log('Quelle: ' + db.source + '  Zellen: ' + db.cells.length + '  ' + db.cellW + 'x' + db.cellH);
const show = id => {
  const c = db.cells[id];
  if (!c) return;
  const rows = [];
  for (const h of c.bitmap) {
    let s = '';
    for (let i = 0; i < h.length; i += 1) {
      const v = parseInt(h[i], 16);
      s += v >= 12 ? '#' : v >= 6 ? '+' : v >= 2 ? '.' : ' ';
    }
    rows.push(s);
  }
  const label = '#' + String(id).padStart(3) + ' 0x' + id.toString(16).padStart(2, '0');
  console.log('--- ' + label + ' -------------------------');
  for (const r of rows) if (r.trim()) console.log('   |' + r + '|');
};
const list = process.argv.slice(2).map(Number);
if (list.length) { for (const id of list) show(id); }
else { for (let i = 0; i < db.cells.length; i++) show(i); }
