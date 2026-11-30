// HEADER496.java — Kopf von PROGRAM496 ansehen: Code? Tabelle? Zeiger?
// @category DarkSavior
import ghidra.app.script.GhidraScript;
import ghidra.program.model.address.Address;
import ghidra.program.model.listing.*;
import ghidra.program.model.mem.*;

public class HEADER496 extends GhidraScript {
    @Override
    public void run() throws Exception {
        Memory mem = currentProgram.getMemory();
        Address base = currentProgram.getMinAddress();
        println("== " + currentProgram.getName() + " " + base + ".." + currentProgram.getMaxAddress());
        // 0x000..0x140 als Hexdump
        for (int off = 0; off < 0x140; off += 16) {
            StringBuilder h = new StringBuilder(), a = new StringBuilder();
            for (int k = 0; k < 16; k++) {
                int v = mem.getByte(base.add(off + k)) & 0xff;
                h.append(String.format("%02x ", v));
                a.append(v >= 32 && v < 127 ? (char) v : '.');
            }
            println(String.format("  %06x  %s %s", off, h.toString(), a.toString()));
        }
        // Sind die "Zeiger" im Kopf echte Zeiger? Pruefe 0x6032cc0 (ausserhalb?)
        println("\nDateiende: " + currentProgram.getMaxAddress());
        long[] ptrs = { 0x06002064L, 0x0600c018L, 0x06030890L, 0x06032cc0L, 0x060307b8L, 0x06068008L };
        for (long p : ptrs) {
            Address ad = toAddr(p);
            boolean in = mem.contains(ad);
            println("  ptr 0x" + Long.toHexString(p) + "  im Programm: " + in);
            if (in) {
                Instruction ins = currentProgram.getListing().getInstructionAt(ad);
                println("     " + (ins == null ? "(keine Instruktion)" : ins.toString()));
            }
        }
        // Wo faengt Code an? erste 6 Instruktionen
        InstructionIterator it = currentProgram.getListing().getInstructions(true);
        int n = 0;
        while (it.hasNext() && n < 6) { Instruction i = it.next(); println("  INS " + i.getAddress() + "  " + i); n++; }
    }
}
