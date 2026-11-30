// FUNCLIST.java - alle Funktionen mit Groesse, optional Bereichsfilter
// @category DarkSavior
import ghidra.app.script.GhidraScript;
import ghidra.program.model.listing.*;
import java.util.*;

public class FUNCLIST extends GhidraScript {
    @Override
    public void run() throws Exception {
        long lo = 0, hi = 0xFFFFFFFFL;
        String[] a = getScriptArgs();
        if (a.length >= 2) { lo = Long.parseLong(a[0].replace("0x",""),16); hi = Long.parseLong(a[1].replace("0x",""),16); }
        FunctionManager fm = currentProgram.getFunctionManager();
        List<Function> l = new ArrayList<>();
        for (Function f : fm.getFunctions(true)) l.add(f);
        l.sort((x,y) -> x.getEntryPoint().compareTo(y.getEntryPoint()));
        int n = 0;
        long prev = -1;
        for (Function f : l) {
            long s = f.getEntryPoint().getOffset();
            if (s < lo || s > hi) continue;
            println(String.format("%08x  %6d  %s", s, f.getBody().getNumAddresses(), f.getName()));
            n++;
        }
        println("-- count=" + n);
    }
}
