// r490a.js — Sanity-Testdisc: fruehe Dialoge durch "TESTDISC AKTIV" ersetzen
// (prueft, ob Testdiscs ueberhaupt geladen werden)
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const dePath = path.join(ROOT, '_work', 'de.txt');
const backup = path.join(ROOT, '_work', 'de_backup_sanity.txt');
fs.copyFileSync(dePath, backup);
console.log('de.txt gesichert.');

const overrides = ['507/0000', '507/0001', '507/0002', '507/0003', '507/0120', '507/0121', '507/0122', '507/0123', '507/0124', '507/0125'];
let add = '\n# Sanity-Test\n';
for (const k of overrides) add += k + '=TESTDISC AKTIV\n';
fs.appendFileSync(dePath, add, 'utf8');

try {
  execFileSync(process.execPath, [path.join(__dirname, 'build_de.js')], { cwd: ROOT, stdio: 'inherit' });
} finally {
  fs.copyFileSync(backup, dePath);
  console.log('de.txt wiederhergestellt.');
}

const OUT = path.join(ROOT, 'Sanitytest');
if (!fs.existsSync(OUT)) fs.mkdirSync(OUT);
const track = fs.readFileSync(path.join(ROOT, '_work', 'de_track1.bin'));
fs.writeFileSync(path.join(OUT, 'Dark Savior (Sanitytest) (Track 1).bin'), track);
let cue = fs.readFileSync(path.join(ROOT, 'Deutsch_Patch', 'Dark Savior (Deutsch).cue'), 'utf8');
cue = cue.replace('Dark Savior (Deutsch) (Track 1).bin', 'Dark Savior (Sanitytest) (Track 1).bin')
         .replace('Dark Savior (Deutsch) (Track 2).bin', 'Dark Savior (Sanitytest) (Track 2).bin');
fs.writeFileSync(path.join(OUT, 'Dark Savior (Sanitytest).cue'), cue);
const t2 = path.join(OUT, 'Dark Savior (Sanitytest) (Track 2).bin');
if (!fs.existsSync(t2)) fs.linkSync(path.join(ROOT, 'Deutsch_Patch', 'Dark Savior (Deutsch) (Track 2).bin'), t2);
fs.writeFileSync(path.join(OUT, 'README.txt'),
  'SANITY-TESTDISC\r\n==============\r\n\r\n' +
  'Die ersten Dialoge (507/0000-0003 und 507/0120-0125) lauten jetzt\r\n' +
  '"TESTDISC AKTIV".\r\n\r\n' +
  'Wenn du beim Spielstart / in der ersten Szene "TESTDISC AKTIV" siehst,\r\n' +
  'werden Testdiscs korrekt geladen. Siehst du normalen deutschen Text,\r\n' +
  'wird die Testdisc vom Emulator nicht verwendet.\r\n');
console.log('Sanitytest fertig: ' + OUT);
