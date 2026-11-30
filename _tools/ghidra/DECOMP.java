// DECOMP.java — dekompiliert Ziel-Funktion + Callees + Callers
// @category DarkSavior
import ghidra.app.script.GhidraScript;
import ghidra.app.decompiler.DecompInterface;
import ghidra.app.decompiler.DecompileResults;
import ghidra.program.model.address.Address;
import ghidra.program.model.listing.Function;
import ghidra.program.model.listing.FunctionManager;
import java.util.*;

public class DECOMP extends GhidraScript {

    private DecompInterface di;

    private void dump(Function f, String tag) {
        if (f == null) { println("   [" + tag + "] <null>"); return; }
        println("");
        println("----- " + tag + ": " + f.getName() + " @ " + f.getEntryPoint()
                + "  (" + f.getBody().getNumAddresses() + " B) -----");
        try {
            DecompileResults r = di.decompileFunction(f, 90, monitor);
            if (r != null && r.decompileCompleted() && r.getDecompiledFunction() != null) {
                println(r.getDecompiledFunction().getC());
            } else {
                println("   [Decompiler fehlgeschlagen: " + (r == null ? "null" : r.getErrorMessage()) + "]");
            }
        } catch (Exception e) {
            println("   [Fehler: " + e.getMessage() + "]");
        }
    }

    @Override
    public void run() throws Exception {
        FunctionManager fm = currentProgram.getFunctionManager();
        di = new DecompInterface();
        di.openProgram(currentProgram);

        String[] args = getScriptArgs();
        List<Address> roots = new ArrayList<Address>();
        if (args != null && args.length > 0) {
            for (String a : args) {
                String s = a.startsWith("0x") ? a.substring(2) : a;
                roots.add(currentProgram.getAddressFactory().getDefaultAddressSpace().getAddress(Long.parseLong(s, 16)));
            }
        } else {
            roots.add(currentProgram.getAddressFactory().getDefaultAddressSpace().getAddress(0x2938D2L));
        }

        for (Address a : roots) {
            Function f = fm.getFunctionAt(a);
            if (f == null) f = fm.getFunctionContaining(a);
            if (f == null) { println("!! keine Funktion @ " + a); continue; }

            dump(f, "ROOT");

            // Callees (max 8)
            Set<Function> callees = f.getCalledFunctions(monitor);
            println("");
            println(">>> Callees von " + f.getName() + ": " + callees.size());
            int n = 0;
            for (Function c : callees) {
                if (n++ >= 8) break;
                println("    -> " + c.getName() + " @ " + c.getEntryPoint());
                dump(c, "CALLEE " + n);
            }

            // Callers (max 8, eine Ebene)
            Set<Function> callers = f.getCallingFunctions(monitor);
            println("");
            println(">>> Callers von " + f.getName() + ": " + callers.size());
            n = 0;
            for (Function c : callers) {
                if (n++ >= 8) break;
                println("    <- " + c.getName() + " @ " + c.getEntryPoint());
                dump(c, "CALLER " + n);
            }
        }
        println("");
        println("=== DECOMP FERTIG ===");
    }
}
