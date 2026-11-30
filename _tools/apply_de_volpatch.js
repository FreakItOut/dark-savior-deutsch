// apply_de_volpatch.js - schreibt in die Disc _dist/de_track1.bin den ISO9660 VolumeID-String
// "DARK_SAVIOR_DEUTSCH" (PVD @37688, 32 Bytes), damit man im Emulator/Windows die DE-Disc
// eindeutig von der Original unterscheiden kann. Rechnet SHA256 neu.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const ROOT = path.resolve(__dirname, '..');
const BIN = path.join(ROOT, '_dist', 'de_track1.bin');

const b = fs.readFileSync(BIN);
const PVD = 16 * 2352 + 16;   // ISO9660 Primary Volume Descriptor (Sector 16)
const VOL_ID_OFF = PVD + 40;  // 32 bytes Volume Identifier
const OLD = b.slice(VOL_ID_OFF, VOL_ID_OFF + 32).toString('latin1').replace( /\0+$/,'').trim();
const NEW = 'DARK_SAVIOR_DEUTSCH'.padEnd(32, ' ')
  .slice(0, 32).toUpperCase();    // ok.

console.log('Alte VolumeID :', `"${OLD}"`);
console.log('Neue VolumeID:', `"${NEW.trim()}"`);

// Patchen: fill with "DARK_SAVIOR_DEUTSCH" padded by space to 32 bytes
for (let i = 0; i < 32; i++) {
  const c = (i < NEW.length ? NEW.charCodeAt(i) : 0x20);
  b[VOL_ID_OFF + i] = c;
}

fs.writeFileSync(BIN, b);
const sha = crypto.createHash('sha256').update(b).digest('hex');
console.log('Vergibte VolumeID in disc :', JSON.stringify(b.slice(VOL_ID_OFF, VOL_ID_OFF + 32).toString('latin1')));
console.log('SHA256 (neu):', sha);
console.log('Disc geschrieben:', BIN);
