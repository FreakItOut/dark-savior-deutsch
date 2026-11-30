// r317a.js — Umlaut-Test: Testtext in 507 + Font-Patch, Track nach Umlauttest
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs.js');
const { patchFonts } = require('./font_umlauts.js');

const ROOT = path.resolve(__dirname, '..');
const dePath = path.join(ROOT, '_work', 'de.txt');
const backup = path.join(ROOT, '_work', 'de_backup_umlaut.txt');
if (!fs.existsSync(backup)) throw new Error('Backup fehlt: ' + backup);
const orig = fs.readFileSync(backup, 'utf8');
const TEST = 'A {5b}{5c}{5d}{5e}{5f}{60} {7b} B';
const keys = Array.from({ length: 1024 }, (_, i) => '507/' + String(i).padStart(4, '0')).join(',');
fs.writeFileSync(dePath, orig + '\n' + keys + '=' + TEST + '\n', 'utf8');
console.log('de.txt vorbereitet.');

const { execFileSync } = require('child_process');
execFileSync(process.execPath, [path.join(__dirname, 'build_de.js')], { cwd: ROOT, stdio: 'inherit' });

// Fonts patchen
const disc = makeFsm(fs.readFileSync(path.join(ROOT, '_work', 'de_track1.bin')));
const prog = Buffer.from(disc.readFile('D_SAVIOR/PROGRAM.004'));
patchFonts(prog);
const f = disc.lookup('D_SAVIOR/PROGRAM.004');
const track = Buffer.from(fs.readFileSync(path.join(ROOT, '_work', 'de_track1.bin')));
for (let i = 0; i < prog.length; i++) {
  const lba = f.extent + Math.floor(i / 2048);
  track[lba * 2352 + 16 + (i % 2048)] = prog[i];
}
fs.writeFileSync(path.join(ROOT, '_work', 'de_track1.bin'), track);
console.log('Fonts gepatcht.');

// de.txt zurueck
fs.writeFileSync(dePath, orig, 'utf8');
console.log('de.txt wiederhergestellt.');
