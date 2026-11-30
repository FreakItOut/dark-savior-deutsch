// namescan.js – Suche nach Namens-Standorten in DE-Disc (persönliche Namen aus Dark Savior)
const fs = require('fs');
const path = require('path');
const { makeFsm, PAY, DATAOFF } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const deBin = fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin'));
const frBin = fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin'));

const names = process.argv.slice(2);
const ls = [];
for (let lba = 0; lba < deBin.length / PAY; lba++) {
  const data = deBin.slice(lba * PAY + DATAOFF, (lba + 1) * PAY);
  names.forEach(nn => {
    const needle = Buffer.from(nn, 'latin1');
    let idx = 0;
    while ((idx = data.indexOf(needle, idx)) !== -1) {
      const ctx = data.slice(Math.max(0, idx - 12), Math.min(2048, idx + 24));
      ls.push({ n: nn, lba, ctxBytes: [...ctx].map(b => b.toString(16).padStart(2, '0')).join(' '), ascii: ctx.toString('latin1').replace(/[^\x20-\x7e\n]/g, '·') });
      idx += needle.length;
    }
  });
}
console.log('Treffer:', ls.length);
ls.slice(0, 60).forEach(h => console.log(`  [${h.n}] LBA ${h.lba}: ${h.ctxBytes.slice(0, 72)}  ${JSON.stringify(h.ascii)}`));
