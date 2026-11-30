// SCAN_PTR.java — 32-Bit-Zeiger auf High-Work-RAM (0x06000000+) in allen Programmen finden
// @category DarkSavior
import ghidra.app.script.GhidraScript;
import ghidra.program.model.address.Address;
import ghidra.program.model.listing.*;
import ghidra.program.model.mem.*;

public class SCAN_PTR extends GhidraScript {
    @Override
    public void run() throws Exception {
        Memory mem = currentProgram.getMemory();
        println("=== " + currentProgram.getName() + " min=" + currentProgram.getMinAddress() + " max=" + currentProgram.getMaxAddress());
        Address a = currentProgram.getMinAddress();
        int hits = 0;
        while (a != null && a.compareTo(currentProgram.getMaxAddress()) < 0) {
            try {
                long v = mem.getInt(a) & 0xFFFFFFFFL;
                if (v >= 0x06000000L && v < 0x06100000L) {
                    Function f = getFunctionContaining(a);
                    println("   @ " + a + "  -> 0x" + Long.toHexString(v) + "   [" + (f == null ? "?" : f.getName()) + "]");
                    hits++;
                    if (hits > 120) { println("   ... (Abbruch)"); break; }
                }
            } catch (Exception e) { }
            a = a.add(4);
        }
        println("   Zeiger-Treffer: " + hits);
    }
}
