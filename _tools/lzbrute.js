// lzbrute.js — LZSS-Format-Brute-Force: alle Varianten durchprobieren, Entropie-Detektor
// Das richtige Format = der Output mit der NIEDRIGEN Entropie (die strukturierten Daten!)
const fs = require('fs');
const path = require('path');
const { makeFsm } = require('./iso_fs');
const ROOT = path.resolve(__dirname, '..');
const eu = makeFsm(fs.readFileSync(path.join(ROOT, 'Original_CD', 'Dark Savior (Europe) (Track 1).bin')));
const E = eu.readFile('D_SAVIOR/PROGRAM.507');

const ST = 8134;
const DATA = E.slice(ST, ST + 4096); // die ersten 4 kB der komprimierten Zone

function entropy(out) {
  if (!out.length) return 8;
  const h = new Array(256).fill(0);
  for (const v of out) h[v]++;
  let e = 0;
  for (const c of h) if (c) { const p = c / out.length; e -= p * Math.log2(p); }
  return e;
}

// LZSS-Decompressor mit den Parametern
function lzss(data, params) {
  const { literalBit, offBits, lenBits, matchBytes, ringSize, ringInit } = params;
  const out = [];
  // Ring-Buffer init
  const ring = new Array(ringSize).fill(ringInit);
  let ringPos = ringSize - (1 << offBits); // die Standard-Ring-Start-Pos
  let p = 0;
  let guard = 0;
  while (p < data.length && guard++ < 100000) {
    if (p >= data.length) break;
    const flag = data[p++];
    for (let bit = 7; bit >= 0 && p < data.length; bit--) {
      const isLit = ((flag >> bit) & 1) === literalBit;
      if (isLit) {
        const v = data[p++];
        out.push(v);
        ring[ringPos] = v;
        ringPos = (ringPos + 1) % ringSize;
      } else {
        if (p + matchBytes > data.length) return { out, ok: false };
        // Match-Bytes lesen
        let m0 = data[p++], m1 = 0;
        if (matchBytes === 2) m1 = data[p++];
        // Offset/Length aus den Bits (MSB-first Konvention: die ersten offBits = offset, dann len)
        const totalBits = matchBytes * 8;
        const packed = matchBytes === 2 ? ((m0 << 8) | m1) : m0;
        // big-endian-Bit-Extraktion MSB-first
        let o = 0, l = 0;
        let bitpos = 0;
        for (let k = 0; k < offBits; k++) {
          o = (o << 1) | ((packed >> (totalBits - 1 - bitpos)) & 1);
          bitpos++;
        }
        for (let k = 0; k < lenBits; k++) {
          l = (l << 1) | ((packed >> (totalBits - 1 - bitpos)) & 1);
          bitpos++;
        }
        // die Konventionen: manche Formate = len+1 / len+2 / die offset +1
        const copyLen = l + params.lenAdd;
        const src = ringPos - o - params.offAdd;
        if (src < 0 || src >= ringSize) return { out, ok: false };
        for (let k = 0; k < copyLen; k++) {
          const v = ring[(src + k) % ringSize];
          out.push(v);
          ring[ringPos] = v;
          ringPos = (ringPos + 1) % ringSize;
        }
      }
    }
  }
  return { out, ok: true };
}

// Die Varianten-Brute-Force
const results = [];
for (const literalBit of [1, 0]) {
  for (const matchBytes of [2]) {
    for (const [offBits, lenBits] of [[11, 5], [12, 4], [10, 6], [4, 12], [8, 8]]) {
      if (offBits + lenBits !== matchBytes * 8) continue;
      for (const lenAdd of [1, 2, 3]) {
        for (const offAdd of [0, 1]) {
          for (const ringSize of [4096, 8192, 2048]) {
            if (1 << offBits > ringSize) continue;
            const r = lzss(DATA, { literalBit, offBits, lenBits, matchBytes, ringSize, ringInit: 0, lenAdd, offAdd });
            const e = entropy(r.out);
            results.push({ params: { literalBit, offBits, lenBits, lenAdd, offAdd, ringSize }, outLen: r.out.length, entropy: e });
          }
        }
      }
    }
  }
}
results.sort((a, b2) => a.entropy - b2.entropy);
const valid = results.filter(r => r.outLen >= 2000);
console.log('Die VALIDEN Varianten (outLen >= 2000 = die echte Expansion, sortiert nach Entropie):');
for (const r of valid.slice(0, 20)) {
  const p = r.params;
  console.log('  lit=' + p.literalBit + ' off=' + p.offBits + ' len=' + p.lenBits + ' lenAdd=' + p.lenAdd + ' offAdd=' + p.offAdd + ' ring=' + p.ringSize +
    ' → outLen=' + r.outLen + ' H=' + r.entropy.toFixed(2) + ' bits/B');
}
console.log('(die Eingabe-Entropie = ~7.9; die Ausgabe < 6 = die Struktur-Signatur!)');
console.log('valide: ' + valid.length + ' / ' + results.length);
