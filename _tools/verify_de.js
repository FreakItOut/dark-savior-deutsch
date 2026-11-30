// verify_de.js — prueft den gebauten Track mit den REGELN DES SPIELS
// (nachgebaut aus dem Decompiler: FUN_002a4e8c / FUN_002a4e94 / FUN_002a4ee0)
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs.js');
const { toText } = require('./text.js');

const ROOT = path.resolve(__dirname, '..');
const TRACK = path.join(ROOT, '_work', 'de_track1.bin');
const FSM = makeFsm(fs.readFileSync(TRACK));
const PROGRAM = FSM.readFile('D_SAVIOR/PROGRAM.004');
const BANK_BASE = 0x2B9000, PROGRAM_BASE = 0x292000, TREE_BASE = 0x2B75DC;

// Uebersetzungen
const tr = new Map();
for (const line of fs.readFileSync(path.join(ROOT, '_work', 'de.txt'), 'utf8').split(/\r?\n/)) {
  if (!line.trim() || line.startsWith('#')) continue;
  const m = line.match(/^([\d,/]+)=(.*)$/);
  if (!m) continue;
  for (const k of m[1].split(',')) {
    const mm = k.match(/^(\d{3})\/(\d{4})$/);
    if (mm) tr.set(mm[1] + ':' + parseInt(mm[2], 10), m[2].replace(/\\n/g, '\n'));
  }
}

let fails = 0;
// Terminator-Konstante, so wie das Spiel sie liest
const TERM = PROGRAM.readUInt16BE(0x2B76E4 - PROGRAM_BASE) & 0xFFFF;
console.log('state[2] (Terminator aus 0x2B76E4) = 0x' + TERM.toString(16));
if (TERM !== 0x83) { console.log('!! TERMINATOR FALSCH'); fails++; }

for (const f of ['507', '508', '509', '517']) {
  const B = FSM.readFile('D_SAVIOR/PROGRAM.' + f);
  const m8 = a => {
    if (a >= BANK_BASE && a < BANK_BASE + B.length) return B[a - BANK_BASE];
    const o = a - PROGRAM_BASE;
    if (o >= 0 && o < PROGRAM.length) return PROGRAM[o];
    return 0;
  };
  const m16 = a => (m8(a) << 8) | m8(a + 1);

  // Bankkopf wie im Spiel: base = *(u32*)(bank+4)
  const baseOff = B.readUInt32BE(4) - BANK_BASE;
  const base = BANK_BASE + baseOff;
  const tsize = m16(base);
  const ngroups = (tsize - 2) / 2;
  console.log('\n== ' + f + '  base=0x' + base.toString(16) + ' tsize=' + tsize + ' Gruppen=' + ngroups +
    '  Gruppenenden=' + Array.from({ length: ngroups }, (_, g) => '0x' + m16(base + 2 + g * 2).toString(16)).join(','));

  let o = base + tsize;
  let ok = 0, bad = 0;
  for (let i = 0; i < ngroups * 256; i++) {
    const L = m8(o);
    const dataPtr = o + 1;
    // Decoder exakt wie FUN_002a4ee0, Terminator = TERM
    let dp = dataPtr, dk = 0x80, ctx = TERM, syms = [], err = null;
    for (;;) {
      const off = m16(TREE_BASE + ctx * 2);
      if (!off) { err = 'kein Baum fuer ctx 0x' + ctx.toString(16); break; }
      const ts = TREE_BASE + off;
      let tp = ts, tk = 0x80, leaf = 0, sym = -1, guard = 0;
      for (;;) {
        if (guard++ > 4000) { err = 'Baum-Loop'; break; }
        const t = (m8(tp) & tk) ? 1 : 0; tk >>= 1; if (tk === 0) { tk = 0x80; tp++; }
        if (t === 1) { sym = m8(ts - 1 - leaf) & 0xFF; break; }
        const d = (m8(dp) & dk) ? 1 : 0; dk >>= 1; if (dk === 0) { dk = 0x80; dp++; }
        if (d === 0) continue;
        let bal = 1;
        while (bal > 0) {
          const b2 = (m8(tp) & tk) ? 1 : 0; tk >>= 1; if (tk === 0) { tk = 0x80; tp++; }
          if (b2 === 0) bal++; else { bal--; leaf++; }
        }
      }
      if (err) break;
      if (sym === TERM) { ctx = TERM; break; }
      syms.push(sym);
      ctx = sym;
    }
    const key = f + ':' + i;
    const want = tr.get(key);
    if (err) { bad++; if (bad <= 3) console.log('  #' + i + ' FEHLER: ' + err); }
    else if (want !== undefined && toText(syms.concat([0x83])) !== want + '{83}' && toText(syms) !== want) {
      bad++;
      if (bad <= 3) console.log('  #' + i + ' Text weicht ab:\n    soll: ' + JSON.stringify(want) + '\n    ist : ' + JSON.stringify(toText(syms)));
    } else ok++;
    o += 1 + L;
  }
  console.log('  ok=' + ok + '  fehler=' + bad);
  fails += bad;
  // Gruppenenden muessen exakt stimmen
  let p = base + tsize;
  for (let g = 0; g < ngroups; g++) {
    for (let i = 0; i < 256; i++) p += 1 + m8(p);
    const end = m16(base + 2 + g * 2);
    if (end !== p - base) { console.log('  !! Gruppenende ' + g + ': 0x' + end.toString(16) + ' statt 0x' + (p - base).toString(16)); fails++; }
  }
}
console.log('\n' + (fails === 0 ? 'ALLES OK' : fails + ' FEHLER'));
