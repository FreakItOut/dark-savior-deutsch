# FIND_DECODER.py — Ghidra Headless Script fuer Dark Savior PROGRAM.004
# Sucht den Huffman-Decoder (kontextueller Huffman, Ordnung 1, 132 Kontexte).
# Lauf: analyzeHeadless <proj> <name> -import PROGRAM.004 -processor SuperH:BE:32:SH-2
#       -loader BinaryLoader -loader-baseAddr 0x00292000 -postScript FIND_DECODER.py
# @category DarkSavior

from ghidra.program.model.symbol import RefType

prog = currentProgram
listing = prog.getListing()
fm = prog.getFunctionManager()
af = prog.getAddressFactory()
space = af.getDefaultAddressSpace()

def A(v):
    return space.getAddress(v & 0xFFFFFFFF)

def hexs(v):
    return "0x%08X" % (v & 0xFFFFFFFF)

BITOP = set(["shll", "shlr", "shal", "shar", "rotl", "rotr", "shll2", "shlr2",
             "shll8", "shlr8", "shll16", "shlr16"])

print("=" * 70)
print("DARK SAVIOR — Decoder-Suche in %s" % prog.getName())
print("=" * 70)

# ---------------------------------------------------------------- 1) XREF 0x2B9004
try:
    tgt = A(0x2B9004)
    print("\n=== 1) Referenzen auf 0x002B9004 (Bankzeiger) ===")
    n = 0
    for r in getReferencesTo(tgt):
        fa = r.getFromAddress()
        f = fm.getFunctionContaining(fa)
        print("  %s  %-12s  in %s" % (fa, str(r.getReferenceType()),
              (f.getName() + " @" + f.getEntryPoint().toString()) if f else "<keine Funktion>"))
        n += 1
    if n == 0:
        print("  (keine)")
except Exception, e:
    print("  FEHLER: %s" % e)

# ---------------------------------------------------------------- 2) Bit-Leser-Signatur
# TST #imm,R0 mit Einzelbit-Immediate = 0xC801/02/04/08/10/20/40/80
BIT_TEST_MN = ["tst"]
single_bit = set([0x01, 0x02, 0x04, 0x08, 0x10, 0x20, 0x40, 0x80])

stats = {}   # funcEntry -> dict

def ensure(f):
    k = str(f.getEntryPoint())
    if k not in stats:
        stats[k] = {"func": f, "insns": 0, "bits": 0, "bittest": 0,
                    "memdata": 0, "calls": 0}
    return stats[k]

it = listing.getInstructions(True)
while it.hasNext():
    ins = it.next()
    f = fm.getFunctionContaining(ins.getAddress())
    if f is None:
        continue
    s = ensure(f)
    s["insns"] += 1
    mn = ins.getMnemonicString().lower()
    if mn in BITOP:
        s["bits"] += 1
    if mn == "tst":
        try:
            op = ins.getOpObjects(1)[0]
            v = op.getValue() if hasattr(op, "getValue") else None
            if v is not None and (int(v) & 0xFF) in single_bit and int(v) <= 0xFF:
                s["bittest"] += 1
                s["bits"] += 1
        except Exception:
            pass
    if mn == "jsr" or mn == "bsr":
        s["calls"] += 1
    # Datenreferenz?
    for i in range(ins.getNumOperands()):
        for o in ins.getOpObjects(i):
            try:
                if o.isAddress():
                    a = o.getAddress()
                    if not fm.getFunctionContaining(a):
                        s["memdata"] += 1
            except Exception:
                pass

rows = []
for k, s in stats.items():
    if s["insns"] < 15:
        continue
    score = (s["bittest"] * 100.0 + s["bits"] * 10.0) / s["insns"]
    rows.append((score, s))

rows.sort(key=lambda x: -x[0])
print("\n=== 2) Top-20 Funktionen: Bit-Leser-Signatur ===")
print("  %-34s %6s %6s %7s %7s %5s" % ("Funktion", "Insns", "Bits", "TST#bit", "Daten", "Score"))
for sc, s in rows[:20]:
    f = s["func"]
    print("  %-34s %6d %6d %7d %7d %5.0f" % (f.getName() + " @" + f.getEntryPoint().toString(),
          s["insns"], s["bits"], s["bittest"], s["memdata"], sc))

# ---------------------------------------------------------------- 3) Konstanten-Suche
print("\n=== 3) Instruktionen mit Decoder-typischen Konstanten ===")
WANT = set([0x83, 0x84, 0x82, 0x3FF, 0x108, 0x264, 0x200, 0x1FF, 0x0FFF, 0x13C])
hits = 0
it = listing.getInstructions(True)
while it.hasNext():
    ins = it.next()
    for i in range(ins.getNumOperands()):
        for o in ins.getOpObjects(i):
            try:
                v = o.getValue() if hasattr(o, "getValue") else None
            except Exception:
                v = None
            if v is not None:
                try:
                    iv = int(v)
                except Exception:
                    continue
                if iv in WANT:
                    f = fm.getFunctionContaining(ins.getAddress())
                    print("  %s  %-28s  (0x%X)  %s" % (ins.getAddress(), ins.toString(), iv,
                          (f.getName() + " @" + f.getEntryPoint().toString()) if f else ""))
                    hits += 1
    if hits > 300:
        print("  ... (gekuerzt)")
        break

# ---------------------------------------------------------------- 4) Disassembly der Top-3
print("\n=== 4) Disassembly der Top-3-Kandidaten ===")
for sc, s in rows[:3]:
    f = s["func"]
    print("\n--- %s @ %s (Score %.0f) ---" % (f.getName(), f.getEntryPoint(), sc))
    body = f.getBody()
    it = listing.getInstructions(body, True)
    cnt = 0
    while it.hasNext() and cnt < 220:
        ins = it.next()
        print("  %s  %-40s  %s" % (ins.getAddress(), ins.toString(), ins.getComment() or ""))
        cnt += 1

print("\n=== FERTIG ===")
