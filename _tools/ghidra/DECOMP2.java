// DECOMP2.java - Funktion an Adresse erzwingen (disassemble + createFunction) und dekompilieren
// @category DarkSavior
import ghidra.app.script.GhidraScript;
import ghidra.app.decompiler.*;
import ghidra.program.disassemble.Disassembler;
import ghidra.program.model.address.*;
import ghidra.program.model.listing.*;
import java.util.*;

public class DECOMP2 extends GhidraScript {
    private DecompInterface di;

    @Override
    public void run() throws Exception {
        di = new DecompInterface();
        di.openProgram(currentProgram);
        FunctionManager fm = currentProgram.getFunctionManager();
        String[] args = getScriptArgs();
        for (String s : args) {
            long a = Long.parseLong(s.startsWith("0x") ? s.substring(2) : s, 16);
            Address ad = toAddr(a);
            Function f = fm.getFunctionContaining(ad);
            if (f == null) {
                try { disassemble(ad); } catch (Exception e) { }
                Address end = ad.add(0x600);
                AddressSet set = new AddressSet(ad, end);
                try {
                    Disassembler dis = Disassembler.getDisassembler(currentProgram, monitor, null);
                    dis.disassemble(ad, set, true);
                } catch (Exception e) { }
                try { f = createFunction(ad, null); } catch (Exception e) { println("createFunction: " + e.getMessage()); }
                if (f == null) f = fm.getFunctionContaining(ad);
            }
            if (f == null) { println("!! keine Funktion bei 0x" + s); continue; }
            println("");
            println("----- " + f.getName() + " @ " + f.getEntryPoint() + " (" + f.getBody().getNumAddresses() + " B) -----");
            DecompileResults r = di.decompileFunction(f, 120, monitor);
            if (r != null && r.decompileCompleted() && r.getDecompiledFunction() != null)
                println(r.getDecompiledFunction().getC());
            else
                println("[Decompiler: " + (r == null ? "null" : r.getErrorMessage()) + "]");
        }
    }
}
