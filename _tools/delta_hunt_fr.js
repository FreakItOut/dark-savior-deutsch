// delta_hunt_fr.js — Delta-Suche auf der FR-Disc mit franzoesischen Woertern.
// Wenn Treffer: Text-Codec existiert (Story-Text = Charcodes). Wenn 0: alles Bitmap.
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const frFsm = makeFsm(fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin')));
const isoFiles = JSON.parse(fs.readFileSync(path.join(ROOT, '_work', 'iso_files_de.json'), 'utf8'));

// FR-Phrasen: charakteristische Delta-Muster mit Laenge >= 9 (Rausch-sicher)
const PATTERNS = ['Sauveur', 'bonjour', 'merci', 'Continuez', 'Appuyez', 'START', 'PRESSIONEZ', 'Charge', 'Chargement', 'faites votre', 'vous avez'];

function deltas(s) { const d = []; for (let i = 1; i < s.length; i++) d.push(s.charCodeAt(i) - s.charCodeAt(i - 1)); return d; }
function matchByte(buf, pos, d) { for (let k = 0; k < d.length; k++) if ((buf[pos + k + 1] - buf[pos + k]) !== d[k]) return false; return true; }

const files = isoFiles.map(f => f.file).filter(f => f === '0BOOT.BIN' || f.startsWith('D_SAVIOR/'));
let total = 0;
for (const label of files) {
  let buf; try { buf = frFsm.readFile(label); } catch (e) { continue; }
  for (const pat of PATTERNS) {
    const d = deltas(pat);
    for (let i = 0; i + pat.length <= buf.length; i++) {
      if (matchByte(buf, i, d)) {
        total++;
        const b = Array.from(buf.slice(i, i + pat.length)).map(v => v.toString(16).padStart(2, '0')).join(' ');
        if (total <= 40) console.log(`${pat.padEnd(12)} ${label}@${i}  [${b}]`);
      }
    }
  }
}
console.log('FR-Treffer gesamt:', total);
