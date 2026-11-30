// trees.js — Huffman-Baeume bauen, serialisieren, kodieren
function buildHuffman(freqs) {
  // freqs: Map<symbol, count>
  let nodes = [];
  for (const [sym, f] of freqs) nodes.push({ sym, f, l: null, r: null });
  if (nodes.length === 0) return null;
  if (nodes.length === 1) {
    // Einzelblatt
    return { sym: nodes[0].sym, f: nodes[0].f, l: null, r: null };
  }
  // stabile Prioritaetsschlange (klein nach f, dann Symbol)
  nodes.sort((a, b) => a.f - b.f || (a.sym === undefined ? 0 : a.sym) - (b.sym === undefined ? 0 : b.sym));
  while (nodes.length > 1) {
    const a = nodes.shift(), b = nodes.shift();
    const n = { f: a.f + b.f, l: a, r: b, sym: undefined };
    let i = 0;
    while (i < nodes.length && (nodes[i].f < n.f || (nodes[i].f === n.f && (nodes[i].sym === undefined ? 1e9 : nodes[i].sym) < (n.sym === undefined ? 1e9 : n.sym)))) i++;
    nodes.splice(i, 0, n);
  }
  return nodes[0];
}
// Preorder-Serialisierung: '1' = Blatt, '0' = innerer Knoten
function serialize(root) {
  const leaves = [];   // Symbole in Blattreihenfolge (Preorder)
  const bits = [];
  (function rec(n) {
    if (n.l === null && n.r === null) { bits.push(1); leaves.push(n.sym); return; }
    bits.push(0);
    rec(n.l); rec(n.r);
  })(root);
  return { leaves, bits };
}
// Codes aus Baum
function codes(root) {
  const map = new Map();
  (function rec(n, path) {
    if (n.l === null && n.r === null) { map.set(n.sym, path); return; }
    rec(n.l, path.concat([0])); rec(n.r, path.concat([1]));
  })(root, []);
  return map;
}
function treeSize(root) {
  const { leaves, bits } = serialize(root);
  return { leaves: leaves.length, symbolsBytes: leaves.length, bitsBytes: Math.ceil(bits.length / 8), total: leaves.length + Math.ceil(bits.length / 8) };
}
module.exports = { buildHuffman, serialize, codes, treeSize };
