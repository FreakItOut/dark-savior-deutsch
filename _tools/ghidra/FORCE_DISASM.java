// FORCE_DISASM.java — Bereich komplett disassemblieren, analysieren, Verweise auf den Datenblock suchen
// @category DarkSavior
import ghidra.app.script.GhidraScript;
import ghidra.app.plugin.core.analysis.AutoAnalysisManager;
import ghidra.program.disassemble.Disassembler;
import ghidra.program.model.address.*;
import ghidra.program.model.listing.*;
import ghidra.program.model.scalar.Scalar;

public class FORCE_DISASM extends GhidraScript {
    @Override
    public void run() throws Exception {
        Address start = toAddr(0x06000000L);
        Address end = toAddr(0x0602A000L);
        AddressSet set = new AddressSet(start, end);
        Disassembler dis = Disassembler.getDisassembler(currentProgram, monitor, null);
        println("Disassembliere 0x06000000..0x0602A000 ...");
        AddressIterator it = set.getAddresses(true);
        int n = 0;
        Address a = start;
        while (a != null && a.compareTo(end) < 0) {
            if (getInstructionAt(a) == null && getDataAt(a) == null) {
                try { dis.disassemble(a, set, true); n++; } catch (Exception e) { }
            }
            a = a.add(2);
        }
        println("Disassembliert-Anstoesse: " + n);
        AutoAnalysisManager mgr = AutoAnalysisManager.getAnalysisManager(currentProgram);
        mgr.startAnalysis(monitor);
        FunctionManager fm = currentProgram.getFunctionManager();
        println("Funktionen: " + fm.getFunctionCount());

        // Verweise (Adress-Operanden) in den Datenblock 0x0602A000..0x06031000
        Address lo = toAddr(0x0602A000L), hi = toAddr(0x06031000L);
        println("\n--- Speicher-Verweise in den Block ---");
        int hits = 0;
        InstructionIterator insIt = currentProgram.getListing().getInstructions(true);
        while (insIt.hasNext()) {
            Instruction ins = insIt.next();
            for (int op = 0; op < ins.getNumOperands(); op++) {
                for (Object o : ins.getOpObjects(op)) {
                    if (o instanceof Address) {
                        Address t = (Address) o;
                        if (t.compareTo(lo) >= 0 && t.compareTo(hi) < 0) {
                            Function f = getFunctionContaining(ins.getAddress());
                            println("   " + ins.getAddress() + "  " + ins + "  -> " + t + "  [" + (f == null ? "?" : f.getName()) + "]");
                            hits++;
                        }
                    } else if (o instanceof Scalar) {
                        long v = ((Scalar) o).getUnsignedValue();
                        if (v >= 0x0602A000L && v < 0x06031000L) {
                            Function f = getFunctionContaining(ins.getAddress());
                            println("   " + ins.getAddress() + "  " + ins + "  (Skalar 0x" + Long.toHexString(v) + ")  [" + (f == null ? "?" : f.getName()) + "]");
                            hits++;
                        }
                    }
                }
            }
        }
        println("Verweise: " + hits);
    }
}
