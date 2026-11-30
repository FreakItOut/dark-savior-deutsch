// r169a.js — Rekursiver SH2-Analysator: Funktionen, Callgraph, XREF, Decoder-Kandidaten
const fs = require('fs');
const { makeFsm } = require('./iso_fs.js');
const EU = makeFsm(fs.readFileSync('Original_CD/Dark Savior (Europe) (Track 1).bin'));
const buf = EU.readFile('D_SAVIOR/PROGRAM.004');
const BASE = 0x292000, SZ = buf.length;

const w16 = o => (o + 1 < SZ ? (buf[o] << 8) | buf[o + 1] : -1);
const u32 = o => (o + 3 < SZ ? ((buf[o] << 24) | (buf[o + 1] << 16) | (buf[o + 2] << 8) | buf[o + 3]) >>> 0 : 0);
const inFile = a => a >= BASE && a < BASE + SZ;
const toOff = a => a - BASE;
const s8 = v => (v & 0x80) ? v - 256 : v;

// Instruktions-Klassifikation (nur was wir brauchen)
function decode(o) {
  const w = w16(o);
  if (w < 0) return null;
  const n = (w >> 8) & 0xF, m = (w >> 4) & 0xF, op = (w >> 12) & 0xF;
  const pc = BASE + o;
  if (op === 0xD) {                     // MOV.L @(disp,PC),Rn
    const t = ((pc + 4) & ~3) + (w & 0xFF) * 4;
    return { kind: 'poolL', reg: n, tAddr: t, len: 2 };
  }
  if (op === 0x9) {                     // MOV.W @(disp,PC),Rn
    const t = ((pc + 4) & ~3) + (w & 0xFF) * 2;
    return { kind: 'poolW', reg: n, tAddr: t, len: 2 };
  }
  if (w === 0x000B) return { kind: 'rts', len: 2 };
  if (w === 0x002B) return { kind: 'rte', len: 2 };
  if (op === 0xA) { const d = s8(w & 0xFF); return { kind: 'bra', target: pc + 4 + d * 2, len: 2 }; }
  if (op === 0xB) { const d = s8(w & 0xFF); return { kind: 'bsr', target: pc + 4 + d * 2, len: 2 }; }
  if ((w & 0xFF00) === 0x8900) { const d = s8(w & 0xFF); return { kind: 'bt', target: pc + 4 + d * 2, len: 2 }; }
  if ((w & 0xFF00) === 0x8B00) { const d = s8(w & 0xFF); return { kind: 'bf', target: pc + 4 + d * 2, len: 2 }; }
  if ((w & 0xFF00) === 0x8D00) { const d = s8(w & 0xFF); return { kind: 'bt', target: pc + 4 + d * 2, len: 2 }; }
  if ((w & 0xFF00) === 0x8F00) { const d = s8(w & 0xFF); return { kind: 'bf', target: pc + 4 + d * 2, len: 2 }; }
  if ((w & 0xF0FF) === 0x400B) return { kind: 'jsr', reg: n, len: 2 };
  if ((w & 0xF0FF) === 0x402B) return { kind: 'jmp', reg: n, len: 2 };
  return { kind: 'other', len: 2 };
}
const isBit = w => {
  const op = (w >> 12) & 0xF, n = (w >> 8) & 0xF;
  if (op === 4 && [0x00, 0x10, 0x20, 0x30].includes(w & 0xF0)) return true;      // SHLL/SHLR/ROTL/ROTR
  if ((w & 0xF0FF) === 0x4008 || (w & 0xF0FF) === 0x4018 || (w & 0xF0FF) === 0x4028 || (w & 0xF0FF) === 0x4038) return true;
  if ((w & 0xFF00) === 0xC800 || (w & 0xFF00) === 0xC900 || (w & 0xFF00) === 0xCA00 || (w & 0xFF00) === 0xCB00) return true;
  if (n === 2 && (w & 0xF0) === 0x00) return true;                              // TST Rm,Rn
  return false;
};

// Entry-Punkte: Header-Zeiger + bekannte
const entries = new Set();
for (let o = 0; o < 0x40; o += 4) { const v = u32(o); if (inFile(v)) entries.add(toOff(v)); }
for (const a of [0x38D4, 0x3E08, 0x3DC8, 0x3DD4, 0x2A1C, 0x2A84, 0x2AEC, 0x18D2, 0x8B70, 0x146BE]) if (inFile(BASE + a)) entries.add(a);
// alle JSR-Ziele ueber Pool-Ladungen finden (Fixpunkt)
const funcs = new Map();      // off -> {insns, bits, loops, refs:Set}
const queue = [...entries];
const seenCode = new Set();
while (queue.length) {
  const start = queue.pop();
  if (seenCode.has(start)) continue;
  let pc = start, prevPool = new Map(), insns = 0, bits = 0, loops = 0;
  const refs = new Set();
  while (pc + 1 < SZ) {
    if (seenCode.has(pc) && pc !== start) break;
    const d = decode(pc);
    if (!d) break;
    const w = w16(pc);
    seenCode.add(pc);
    insns++;
    if (isBit(w)) bits++;
    if (d.kind === 'poolL') { const v = u32(toOff(d.tAddr)) >>> 0; if (inFile(d.tAddr)) refs.add(toOff(d.tAddr)); prevPool.set(d.reg, v); }
    else if (d.kind === 'poolW') { if (inFile(d.tAddr)) refs.add(toOff(d.tAddr)); prevPool.set(d.reg, u32(toOff(d.tAddr))); }
    else if (d.kind === 'jsr' || d.kind === 'jmp') {
      const v = prevPool.get(d.reg);
      if (v && inFile(v) && !seenCode.has(toOff(v))) queue.push(toOff(v));
    } else if (d.kind === 'bra' || d.kind === 'bsr') {
      const t = d.target - BASE;
      if (t >= 0 && t < SZ && !seenCode.has(t)) queue.push(t);
    } else if (d.kind === 'rts' || d.kind === 'rte') { pc += d.len; break; }
    if (d.kind === 'bra') { pc = d.target - BASE; continue; }
    pc += d.len;
    if (insns > 20000) break;
  }
  funcs.set(start, { insns, bits, refs });
}
console.log('Funktionen gefunden: ' + funcs.size + ', Code-Bytes abgedeckt: ' + seenCode.size + '/' + SZ + ' (' + (100 * seenCode.size / SZ).toFixed(1) + '%)');
// Kandidaten: Funktion mit >=3 Bit-Ops und >=1 Datenref, sortiert nach bits/insns
const cands = [...funcs].map(([o, f]) => ({ o, ...f })).filter(f => f.bits >= 3 && f.refs.size >= 1 && f.insns >= 20);
cands.sort((a, b) => (b.bits / b.insns) - (a.bits / a.insns));
console.log('');
console.log('=== Top 20 Decoder-Kandidaten (Bit-Dichte, >=20 Instruktionen) ===');
for (const c of cands.slice(0, 20)) {
  console.log('  func 0x' + c.o.toString(16) + ' [0x' + (BASE + c.o).toString(16) + ']: ' + c.insns + ' Instruktionen, ' + c.bits + ' Bit-Ops (' +
    (100 * c.bits / c.insns).toFixed(0) + '%), ' + c.refs.size + ' Datenrefs');
}
fs.writeFileSync('_work/analysis_funcs.json', JSON.stringify([...funcs].map(([o, f]) => ({ off: o, insns: f.insns, bits: f.bits, refs: [...f.refs] }))), 'utf8');
console.log('-> _work/analysis_funcs.json');
