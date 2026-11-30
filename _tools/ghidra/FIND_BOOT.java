// FIND_BOOT.java — Bezuege auf Programm-/Bank-Adressen und Datei-IDs in 0BOOT
// @category DarkSavior
import ghidra.app.script.GhidraScript;
import ghidra.program.model.address.Address;
import ghidra.program.model.listing.*;
import ghidra.program.model.scalar.Scalar;
import ghidra.program.model.mem.*;
import java.util.*;

public class FIND_BOOT extends GhidraScript {
    static final long[] VALS = {
        0x06000000L, 0x06004000L, 0x06020000L, 0x0602AE90L,
        0x00292000L, 0x002B9000L, 0x002B75DCL,
        496L, 0x1F0L, 0x1F0L << 2, 0x1F0L << 4
    };
    @Override
    public void run() throws Exception {
        println("=== " + currentProgram.getName() + " base=" + currentProgram.getImageBase()
              + " size=" + currentProgram.getMemory().getSize());
        Set<Long> want = new HashSet<Long>();
        for (long v : VALS) want.add(v);
        InstructionIterator it = currentProgram.getListing().getInstructions(true);
        Map<Long,Integer> counts = new TreeMap<Long,Integer>();
        int printed = 0;
        while (it.hasNext()) {
            Instruction ins = it.next();
            for (int op = 0; op < ins.getNumOperands(); op++) {
                for (Object o : ins.getOpObjects(op)) {
                    if (o instanceof Scalar) {
                        long v = ((Scalar) o).getUnsignedValue();
                        if (want.contains(v)) {
                            counts.put(v, counts.containsKey(v) ? counts.get(v) + 1 : 1);
                            if (printed < 60) {
                                Function f = getFunctionContaining(ins.getAddress());
                                println("   " + ins.getAddress() + "  " + ins + "   [" + (f == null ? "?" : f.getName()) + "]");
                                printed++;
                            }
                        }
                    }
                }
            }
        }
        println("Treffer nach Wert:");
        for (Map.Entry<Long,Integer> e : counts.entrySet())
            println("   0x" + Long.toHexString(e.getKey()) + " : " + e.getValue());
        if (counts.isEmpty()) println("   (keine)");

        // ASCII-Namen
        Memory mem = currentProgram.getMemory();
        String[] needles = { "PROGRAM.496", "PROGRAM.", "0BOOT", "DATA" };
        println("\nASCII:");
        for (String s : needles) {
            byte[] pat = s.getBytes("US-ASCII");
            Address a = mem.findBytes(currentProgram.getMinAddress(), pat, null, true, monitor);
            int c = 0;
            while (a != null && c < 5) { println("   \"" + s + "\" @ " + a); a = mem.findBytes(a.add(1), pat, null, true, monitor); c++; }
            if (c == 0) println("   \"" + s + "\": -");
        }
        println("=== FIND_BOOT FERTIG ===");
    }
}
