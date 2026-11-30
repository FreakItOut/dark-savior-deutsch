// FUNCS.java — Funktionen eines Programms auflisten
// @category DarkSavior
import ghidra.app.script.GhidraScript;
import ghidra.program.model.listing.*;

public class FUNCS extends GhidraScript {
    @Override
    public void run() throws Exception {
        FunctionManager fm = currentProgram.getFunctionManager();
        int n = 0, total = fm.getFunctionCount();
        println("== " + currentProgram.getName() + "  Funktionen: " + total);
        for (Function f : fm.getFunctions(true)) {
            if (n++ < 25) println("   " + f.getEntryPoint() + "  " + f.getName() + "  (" + f.getBody().getNumAddresses() + " B)");
        }
    }
}
