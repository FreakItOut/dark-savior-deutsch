// FIND_496.java — Sucht Bezuege auf PROGRAM.496 / High-Work-RAM 0x06000000
// @category DarkSavior
import ghidra.app.script.GhidraScript;
import ghidra.program.model.address.Address;
import ghidra.program.model.listing.*;
import ghidra.program.model.scalar.Scalar;
import ghidra.program.model.mem.*;
import java.util.*;

public class FIND_496 extends GhidraScript {

    private boolean interesting(long v) {
        return v == 0x06000000L || v == 0x06020000L || v == 0x0602AE90L
            || v == 0x06000001L || v == 0x06030000L
            || v == 496L || v == 0x1F0L;
    }

    @Override
    public void run() throws Exception {
        println("=== Programm: " + currentProgram.getName() + "  ImageBase=" + currentProgram.getImageBase());
        for (MemoryBlock b : currentProgram.getMemory().getBlocks()) {
            println("   Block " + b.getName() + "  " + b.getStart() + ".." + b.getEnd() + "  (" + b.getSize() + " B)");
        }

        // 1) Instruktionen mit interessanten Skalaren
        println("\n--- Skalare 0x06000000 / 0x1F0 / 496 in Instruktionen ---");
        InstructionIterator it = currentProgram.getListing().getInstructions(true);
        int n = 0;
        while (it.hasNext()) {
            Instruction ins = it.next();
            for (int op = 0; op < ins.getNumOperands(); op++) {
                for (Object o : ins.getOpObjects(op)) {
                    if (o instanceof Scalar) {
                        long v = ((Scalar) o).getUnsignedValue();
                        if (interesting(v)) {
                            Function f = getFunctionContaining(ins.getAddress());
                            println("   " + ins.getAddress() + "  " + ins + "   [" + (f == null ? "?" : f.getName()) + "]");
                            n++;
                        }
                    }
                }
            }
        }
        println("   Treffer: " + n);

        // 2) ASCII "496" oder "PROGRAM.496" in Daten
        println("\n--- ASCII-Suche ---");
        String[] needles = { "PROGRAM.496", "496", "PROGRAM.4" };
        Memory mem = currentProgram.getMemory();
        for (String s : needles) {
            byte[] pat = s.getBytes("US-ASCII");
            Address a = mem.findBytes(currentProgram.getMinAddress(), pat, null, true, monitor);
            int c = 0;
            while (a != null && c < 6) {
                println("   \"" + s + "\" @ " + a);
                Address next = a.add(1);
                a = mem.findBytes(next, pat, null, true, monitor);
                c++;
            }
        }
        println("=== FIND_496 FERTIG ===");
    }
}
