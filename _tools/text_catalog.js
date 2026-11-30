// text_catalog.js – Katalogisiert alle NUL-separierten Text-Slots, die sich DE<->FR ändern.
// Ziel: Übersetzungstabelle {Datei, Offset, SlotLen, DE-Text, FR-Text} -> _work/text_slots.json
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const deBin = fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin'));
const frBin = fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin'));
const deFsm = makeFsm(deBin), frFsm = makeFsm(frBin);
const sectorDiff = JSON.parse(fs.readFileSync(path.join(ROOT, '_work', 'sector_diff.json'), 'utf8'));

function text(a, start, end) {
  // String aus Bytes, liest bis 0x00 oder Ende
  let s = '';
  for (let i = start; i < end; i++) {
    const c = a[i];
    if (c === 0) break;
    if (c >= 32 && c < 127) s += String.fromCharCode(c);
    else s += '\\x' + c.toString(16).padStart(2, '0');
  }
  return s;
}

const slotCatalog = [];
const filesWithText = {};
for (const [label0, lbas] of Object.entries(sectorDiff.map)) {
  if (label0 === 'ISO-Struktur/IP.BIN') continue;
  if (label0 === 'FREI/nicht zugeordnet') continue;
  const label = label0;
  if (!label.startsWith('D_SAVIOR/') && !label.startsWith('0BOOT')) continue;
  const prog = label0.includes('/') ? label0.slice(label0.indexOf('/') + 1) : label0;
  const isoPath = label0 === '0BOOT.BIN' ? '0BOOT.BIN' : 'D_SAVIOR/' + prog;
  const a = deFsm.readFile(isoPath);
  const b = frFsm.readFile(isoPath);
  const n = Math.min(a.length, b.length);
  // Slot-Änderungen:ём Byte für Byte und gruppiert zu "Slot-Diffs"
  let i = 0;
  const changedSlots = [];
  while (i < n) {
    if (a[i] !== b[i]) {
      // Slot-Grenze:Suchen der nächsten Positionen, wo beide NUL-terminiert "gleich auslaufen"
      // Suche Slotstart: vorherige NUL-Paarung (a[k]===0 && b[k]===0) <=64 zurück
      let s0 = i;
      for (let k = i - 1; k >= Math.max(0, i - 96); k--) {
        if (a[k] === 0 && b[k] === 0) { s0 = k + 1; break; }
      }
      // Suche Slotende
      let s1 = n;
      for (let k = i; k < Math.min(n, i + 192); k++) {
        if (a[k] === 0 && b[k] === 0) { s1 = k + 1; break; }
        if (a[k] !== 0 && b[k] !== 0) continue;
      }
      const len = s1 - s0;
      const de = text(a, s0, s1);
      const fr = text(b, s0, s1);
      if (len < 256 && /[A-Za-z]{2}/.test(de + fr)) {
        changedSlots.push({ off: s0, len, de, fr });
        filesWithText[prog] = true;
        i = s1;
      } else {
        // kein Text: Binärdifferenz – merken, aber nicht katalogisieren
        filesWithText[prog] = false;
        i++;
      }
    } else i++;
  }
  slotCatalog.push({ file: prog, slots: changedSlots });
}

// Zusammenfassung
let totalSlots = 0;
slotCatalog.forEach(c => { totalSlots += c.slots.length; });
console.log('Dateien:', slotCatalog.length, 'Slots gesamt:', totalSlots);
slotCatalog.filter(c => c.slots.length > 0).forEach(c => console.log(`  ${c.file}: ${c.slots.length} Text-Slots`));
fs.writeFileSync(path.join(ROOT, '_work', 'text_slots.json'), JSON.stringify(slotCatalog, null, 2));
console.log('-> _work/text_slots.json');
// Erstelle auch ein löschannel Listing der Binärdifferenzen ohne Text:
const binOnly = slotCatalog.filter(c => c.slots.length === 0).map(c => c.file);
console.log('\nDateien mit NUR Binärdifferenzen (keine Textslots):', binOnly.length);
console.log(binOnly.slice(0, 50).join(', '));
