// tile_view.js – Decodiert 4bpp-Tile-Regionen in einer Disc als visuelle Tiles (ASCII + BMP).
// Zweck: Den Grafik-/Font-Layer zwischen EU- und FR-Disc strukturieren und sichtbare Texttiles lokalisieren.
// Benutzung: node _tools/tile_view.js <file> [offset(hex)] [len]  | --all
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const euArray = fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin'));
const frArray = fs.readFileSync(path.join(ROOT, '_work', 'fr_track1.bin'));
const euFsm = makeFsm(euArray), frFsm = makeFsm(frArray);

const CHARS = ' .:-=+*#%@'; // Intensity 0..9 leichte Indizierung
const NIBBLE_FIRST_L = true;

function decode4bpp(buf, off, len, width = 8, rows = 2, nibFirst = NIBBLE_FIRST_L) {
  // gibt 2D-Array von nibble-Werten (0..15)
  const out = [];
  let i = off;
  while (i < off + len) {
    const tile = [];
    for (let y = 0; y < 8; y++) {
      const row = [];
      for (let b = 0; b < tileSize(width); b++, i++) {
        const v = buf[i];
        const hi = (v >> 4) & 0xF, lo = v & 0xF;
        row.push(nibFirst ? hi : lo, nibFirst ? lo : hi);
      }
      tile.push(row);
    }
    out.push(tile);
    i = ((i - off) % tileStride(width, len) === 0) ? i : i;
  }
  return out;
}
function tileSize(width) { return width === 4 ? 32 : width === 8 ? 32 : width === 16 ? 128 : 32; }
function tileStride(width, len) { return tileSize(width); }
function renderAscii(tiles, scale = 1) {
  let s = '';
  let i = 0;
  for (const tile of tiles) {
    s += `\n# ${i++}\n`;
    for (const row of tile) {
      for (let rep = 0; rep < scale; rep++) s += row.map(v => CHARS[v]).join('') + '\n';
    }
  }
  return s;
}

// 4bpp-DaTasatz as BMP (16 Graustufen, Palette fix) — bis zur Besserung zu PNG
function bmpWrite(buf, w, h, file) {
  const header = Buffer.alloc(54 + w * h * 1);
  header.write('BM', 0);
  header.writeUInt32LE(54 + w * h, 2); header.writeUInt32LE(0, 6);
  header.writeUInt32LE(54, 10); header.writeUInt32LE(40, 14);
  header.writeInt32LE(w, 18); header.writeInt32LE(-h, 22); header.writeUInt16LE(1, 26); header.writeUInt16LE(8, 28);
  header.writeUInt32LE(0, 30); header.writeUInt32LE(w * h, 34);
  header.writeInt32LE(3780, 38); header.writeInt32LE(3780, 42);
  header.writeUInt32LE(0, 46); header.writeUInt32LE(16, 50);
  // 16 Graustufen-Palette (0=schwarz, 15=weiß)
  for (let i = 0; i < 16; i++) { const v = i * 17; header.writeUInt8(v, 54 + i * 4 + 0); header.writeUInt8(v, 54 + i * 4 + 1); header.writeUInt8(v, 54 + i * 4 + 2); header.writeUInt8(0, 54 + i * 4 + 3); }
  for (let y = 0; y < h; y++) buf.copy(header, 54 + y * w);
  fs.writeFileSync(file, header);
}

// 4bpp Decodierung in Byte-Matrix (eine Byte pro Pixel)
// Mode 'col' = Saturn VDP1 4bpp: 8 Spalten × 8 Zeilen, jede Spalte = 4 Bytes (zystisch top..bottom)
function decodeTile(buf, off, mode = 'col') {
  const out = [];
  if (mode === 'col') {
    for (let y = 0; y < 8; y++) {
      const row = [];
      for (let x = 0; x < 8; x++) {
        const b = buf[off + x * 4 + Math.floor(y / 2)];
        const v = (y % 2 === 0) ? (b >> 4) & 0xF : b & 0xF;
        row.push(v);
      }
      out.push(row);
    }
  } else if (mode === 'rowLow') {
    for (let y = 0; y < 8; y++) {
      const row = [];
      for (let x = 0; x < 8; x++) {
        const b = buf[off + y * 4 + Math.floor(x / 2)];
        const v = (x % 2 === 0) ? b & 0xF : (b >> 4) & 0xF;
        row.push(v);
      }
      out.push(row);
    }
  } else { // 'rowHi'
    for (let y = 0; y < 8; y++) {
      const row = [];
      for (let x = 0; x < 8; x++) {
        const b = buf[off + y * 4 + Math.floor(x / 2)];
        const v = (x % 2 === 0) ? (b >> 4) & 0xF : b & 0xF;
        row.push(v);
      }
      out.push(row);
    }
  }
  return out;
}

// Changed regions aus sector_diff für die Datei lesen und visuell ausgeben
const sectorDiff = JSON.parse(fs.readFileSync(path.join(ROOT, '_work', 'sector_diff.json'), 'utf8'));
const isoFilesDe = JSON.parse(fs.readFileSync(path.join(ROOT, '_work', 'iso_files_de.json'), 'utf8'));
const isoFilesFr = JSON.parse(fs.readFileSync(path.join(ROOT, '_work', 'iso_files_fr.json'), 'utf8'));
const extDe = Object.fromEntries(isoFilesDe.map(f => [f.file, f.extent]));
const extFr = Object.fromEntries(isoFilesFr.map(f => [f.file, f.extent]));

function changedOffsets(label) {
  const lbas = sectorDiff.map[label] || [];
  const isoPath = label === '0BOOT.BIN' ? '0BOOT.BIN' : label;
  const a = euFsm.readFile(isoPath), b = frFsm.readFile(isoPath);
  const ext = (extDe[isoPath] ?? 35);
  const positions = [];
  for (const lba of lbas) {
    if (lba < ext) continue;
    for (let intra = 0; intra < 2048; intra++) {
      const off = (lba - ext) * 2048 + intra;
      if (off >= a.length || off >= b.length) break;
      if (a[off] !== b[off]) positions.push(off);
    }
  }
  return { a, b, positions };
}

function preview(label, outDir) {
  const isoPath = label === '0BOOT.BIN' ? '0BOOT.BIN' : label.replace('D_SAVIOR/', 'D_SAVIOR/');
  if (isoPath.startsWith('IS')) return;
  const data = changedOffsets(label);
  // Gruppiere positions in Blöcke mit Lücke <32
  const blocks = [];
  let cur = [];
  for (const p of data.positions.sort((x, y) => x - y)) {
    if (cur.length && p - cur[cur.length - 1] > 32) { blocks.push(cur); cur = []; }
    cur.push(p);
  }
  if (cur.length) blocks.push(cur);
  const lines = [];
  for (const [bi, b] of blocks.entries()) {
    lines.push(`\n${isoPath} block#${bi} a=${b[0]}..${b[b.length - 1]} (${b.length} B)\n`);
    // 8x8 tiles über den Block, EU und FR nebeneinander
    const start = Math.max(0, b[0]);
    const end = Math.min(data.a.length, b[b.length - 1] + 32);
    for (let t = start; t + 32 <= end; t += 32) {
      const aTile = decodeTile(data.a, t, 'col');
      const bTile = decodeTile(data.b, Math.min(t, data.b.length - 32), 'col');
      const aRow = decodeTile(data.a, t, 'rowHi');
      const bRow = decodeTile(data.b, Math.min(t, data.b.length - 32), 'rowHi');
      lines.push(`tile@${t} EU(col|row) FR(col|row)\n`);
      for (let y = 0; y < 8; y++) {
        lines.push(aTile[y].map(v => CHARS[v]).join('') + '|' + aRow[y].map(v => CHARS[v]).join('') + ' | ' + bTile[y].map(v => CHARS[v]).join('') + '|' + bRow[y].map(v => CHARS[v]).join('') + '\n');
      }
      lines.push('\n');
    }
  }
  const secName = isoPath.replace(/[\\/]/g, '_').replace(/\.BIN$/, '');
  fs.writeFileSync(path.join(outDir, `${secName}_preview.txt`), lines.join(''));
  console.log(isoPath, '→', outDir, `blocks=${blocks.length}`);
}

const outDir = path.join(ROOT, '_work', 'tileview');
fs.mkdirSync(outDir, { recursive: true });

const labelArg = process.argv[2];
if (labelArg) {
  preview(labelArg, outDir);
} else {
  // alle Dateien mit FR-Diff bereich, sortiert nach Diff-Größe
  const entries = Object.entries(sectorDiff.map)
    .filter(([k]) => k.startsWith('D_SAVIOR') || k === '0BOOT.BIN')
    .map(([k, v]) => [k, v.length]).sort((a, b) => b[1] - a[1]);
  console.log('Sortiert nach Anzahl geänderter Sektoren:');
  entries.slice(0, 40).forEach(([k, n]) => console.log('  ', k, n));
}
