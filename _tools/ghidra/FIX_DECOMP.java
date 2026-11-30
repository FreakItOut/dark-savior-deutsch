// FIX_DECOMP.java — erzwingt Disassemblierung + Funktionsanlage, dann Dekompilierung
// @category DarkSavior
import ghidra.app.script.GhidraScript;
import ghidra.app.decompiler.DecompInterface;
import ghidra.app.decompiler.DecompileResults;
import ghidra.program.model.address.Address;
import ghidra.program.model.address.AddressSpace;
import ghidra.program.model.listing.Function;
import ghidra.program.model.listing.FunctionManager;
import ghidra.program.model.listing.Instruction;
import java.util.*;

public class FIX_DECOMP extends GhidraScript {

    private void decompileAt(AddressSpace space, FunctionManager fm, String hex, String tag) {
        long v = Long.parseLong(hex, 16);
        Address a = space.getAddress(v);
        println("");
        println("================ " + tag + " @ " + a + " ================");
        try {
            disassemble(a);
        } catch (Exception e) {
            println("   [disassemble: " + e.getMessage() + "]");
        }
        Function f = fm.getFunctionContaining(a);
        if (f == null) {
            try {
                f = createFunction(a, "F_" + hex);
            } catch (Exception e) {
                println("   [createFunction: " + e.getMessage() + "]");
            }
        }
        println("   Funktion: " + (f == null ? "<keine>" : f.getName() + " Body=" + f.getBody().getNumAddresses() + " B"));

        // Listing der ersten 40 Instruktionen
        println("   --- Listing ---");
        Instruction ins = getInstructionAt(a);
        int n = 0;
        while (ins != null && n < 40) {
            println("   " + ins.getAddress() + "  " + ins.toString());
            ins = getInstructionAfter(ins.getAddress());
            n++;
        }

        if (f != null) {
            DecompInterface di = new DecompInterface();
            di.openProgram(currentProgram);
            println("   --- C ---");
            try {
                DecompileResults r = di.decompileFunction(f, 120, monitor);
                if (r != null && r.decompileCompleted() && r.getDecompiledFunction() != null) {
                    println(r.getDecompiledFunction().getC());
                } else {
                    println("   [Decompiler: " + (r == null ? "null" : r.getErrorMessage()) + "]");
                }
            } catch (Exception e) {
                println("   [Fehler: " + e.getMessage() + "]");
            }
            di.dispose();
        }
    }

    @Override
    public void run() throws Exception {
        AddressSpace space = currentProgram.getAddressFactory().getDefaultAddressSpace();
        FunctionManager fm = currentProgram.getFunctionManager();
        String[] args = getScriptArgs();
        if (args != null && args.length > 0) {
            for (String s : args) decompileAt(space, fm, s.replace("0x", ""), "TARGET");
        } else {
            decompileAt(space, fm, "2938D4", "BANKLOADER");
            decompileAt(space, fm, "29392C", "FUNC_2");
            decompileAt(space, fm, "29FB58", "CALLER_1");
        }
        println("");
        println("=== FIX_DECOMP FERTIG ===");
    }
}
