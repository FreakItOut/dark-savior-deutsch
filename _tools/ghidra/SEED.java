// SEED.java — Disassembler-Anker setzen und Analyse starten
// @category DarkSavior
import ghidra.app.script.GhidraScript;
import ghidra.app.plugin.core.analysis.AutoAnalysisManager;
import ghidra.program.model.address.Address;
import ghidra.program.model.listing.*;

public class SEED extends GhidraScript {
    @Override
    public void run() throws Exception {
        long[] seeds = { 0x06000000L, 0x06000340L, 0x06000348L, 0x06002060L, 0x0600c018L, 0x06030698L };
        for (long s : seeds) {
            Address a = toAddr(s);
            try { disassemble(a); } catch (Exception e) { println("disasm 0x" + Long.toHexString(s) + ": " + e.getMessage()); }
            try {
                if (getFunctionAt(a) == null) createFunction(a, "FUN_seed_" + Long.toHexString(s));
            } catch (Exception e) { println("func 0x" + Long.toHexString(s) + ": " + e.getMessage()); }
        }
        println("Funktionen vor Analyse: " + currentProgram.getFunctionManager().getFunctionCount());
        AutoAnalysisManager mgr = AutoAnalysisManager.getAnalysisManager(currentProgram);
        mgr.startAnalysis(monitor);
        println("Funktionen nach Analyse: " + currentProgram.getFunctionManager().getFunctionCount());
    }
}
