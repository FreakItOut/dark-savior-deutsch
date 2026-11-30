# sh2dis.py – Disassembles SH2 regions from 0BOOT.BIN
# Aufruf: python sh2dis.py <wordStart (HEX)> <anzahlInstruktionen>
import sys
from capstone import Cs, CS_ARCH_SH, CS_MODE_SH2

data = open(r"_work/0boot.bin", "rb").read()
BASE = int(sys.argv[3], 16) if len(sys.argv) > 3 else 0x6000000
start = int(sys.argv[1], 16)
n = int(sys.argv[2])

md = Cs(CS_ARCH_SH, CS_MODE_SH2)
md.skip_data = False
code = data[start:start + n * 4]
for insn in md.disasm(code, BASE + start):
    print(f"{insn.address - BASE:#08x}: {insn.bytes.hex():<12} {insn.mnemonic:<8} {insn.op_str}")
# und Literale als 32-bit Wörter anzeigen?
