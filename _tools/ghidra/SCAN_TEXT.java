// SCAN_TEXT.java — Bezuege auf den Buch-Textblock 0x0602AE91..0x060308A9
// @category DarkSavior
import ghidra.app.script.GhidraScript;
import ghidra.program.model.address.Address;
import ghidra.program.model.listing.*;
import ghidra.program.model.scalar.Scalar;
import ghidra.program.model.mem.*;

public class SCAN_TEXT extends GhidraScript {
    static final long LO = 0x0602A000L, HI = 0x06031000L;

    @Override
    public void run() throws Exception {
        Memory mem = currentProgram.getMemory();
        println("== " + currentProgram.getName());

        // 1) Datenzeiger im Bereich
        println("\n--- 32-Bit-Werte im Textbereich ---");
        Address a = currentProgram.getMinAddress();
        int hits = 0;
        while (a != null && a.compareTo(currentProgram.getMaxAddress()) < 0) {
            try {
                long v = mem.getInt(a) & 0xFFFFFFFFL;
                if (v >= LO && v < HI) {
                    Function f = getFunctionContaining(a);
                    println("   @ " + a + " -> 0x" + Long.toHexString(v) + "  [" + (f == null ? "?" : f.getName()) + "]");
                    hits++;
                }
            } catch (Exception e) { }
            a = a.add(4);
        }
        println("   Daten-Zeiger: " + hits);

        // 2) Skalare in Instruktionen
        println("\n--- Skalare in Instruktionen ---");
        InstructionIterator it = currentProgram.getListing().getInstructions(true);
        int n = 0;
        while (it.hasNext()) {
            Instruction ins = it.next();
            for (int op = 0; op < ins.getNumOperands(); op++) {
                for (Object o : ins.getOpObjects(op)) {
                    if (o instanceof Scalar) {
                        long v = ((Scalar) o).getUnsignedValue();
                        if (v >= LO && v < HI) {
                            Function f = getFunctionContaining(ins.getAddress());
                            println("   " + ins.getAddress() + "  " + ins + "  [" + (f == null ? "?" : f.getName()) + "]");
                            n++;
                        }
                    }
                }
            }
        }
        println("   Skalar-Treffer: " + n);

        // 3) Blockanfang ansehen
        println("\n--- Bytes ab 0x0602AE91 ---");
        Address t = toAddr(0x0602AE91L);
        for (int off = 0; off < 0x100; off += 16) {
            StringBuilder h = new StringBuilder(), s = new StringBuilder();
            for (int k = 0; k < 16; k++) {
                int v = mem.getByte(t.add(off + k)) & 0xff;
                h.append(String.format("%02x ", v));
                s.append(v >= 32 && v < 127 ? (char) v : '.');
            }
            println(String.format("  %06x  %s %s", 0x2AE91 + off, h.toString(), s.toString()));
        }
        println("=== SCAN_TEXT FERTIG ===");
    }
}
