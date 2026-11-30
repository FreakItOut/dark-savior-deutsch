// INDEX_SCAN.java — findet Funktionen mit indizierten Loads (Kontext-Tabellenzugriff)
// @category DarkSavior
import ghidra.app.script.GhidraScript;
import ghidra.app.decompiler.DecompInterface;
import ghidra.app.decompiler.DecompileResults;
import ghidra.program.model.listing.Function;
import ghidra.program.model.listing.FunctionManager;
import ghidra.program.model.listing.Instruction;
import ghidra.program.model.listing.InstructionIterator;
import ghidra.program.model.listing.Listing;
import java.util.*;

public class INDEX_SCAN extends GhidraScript {

    private static final Set<String> BITOPS = new HashSet<String>(Arrays.asList(
        "shll","shlr","shal","shar","rotl","rotr","shll2","shlr2","shll8","shlr8","shll16","shlr16","extu.b","exts.b","extu.w","exts.w"));

    @Override
    public void run() throws Exception {
        FunctionManager fm = currentProgram.getFunctionManager();
        Listing lst = currentProgram.getListing();

        Map<Function, int[]> m = new HashMap<Function, int[]>();
        // {insns, indexedL, indexedB, indexedW, bits}
        InstructionIterator it = lst.getInstructions(true);
        int total = 0;
        while (it.hasNext() && !monitor.isCancelled()) {
            Instruction ins = it.next();
            total++;
            Function f = fm.getFunctionContaining(ins.getAddress());
            if (f == null) continue;
            int[] s = m.get(f);
            if (s == null) { s = new int[5]; m.put(f, s); }
            s[0]++;
            String t = ins.toString().toLowerCase();
            String mn = ins.getMnemonicString().toLowerCase();
            if (BITOPS.contains(mn)) s[4]++;
            if (t.contains("@(r0,")) {
                if (mn.startsWith("mov.l")) s[1]++;
                else if (mn.startsWith("mov.b")) s[2]++;
                else if (mn.startsWith("mov.w")) s[3]++;
            }
        }
        println("Instruktionen: " + total + ", Funktionen: " + m.size());

        List<Object[]> rows = new ArrayList<Object[]>();
        for (Map.Entry<Function, int[]> e : m.entrySet()) {
            int[] s = e.getValue();
            if (s[0] < 20) continue;
            int idx = s[1] + s[2] + s[3];
            if (idx == 0) continue;
            double score = idx * 20.0 + s[4] * 5.0;
            rows.add(new Object[] { score, e.getKey(), s });
        }
        rows.sort((a, b) -> Double.compare((Double) b[0], (Double) a[0]));

        println("");
        println("--- Funktionen mit indizierten Loads (@(r0,rN)) ---");
        println(String.format("   %-30s %6s %7s %7s %7s %6s", "Funktion", "Insns", "L@r0", "B@r0", "W@r0", "Score"));
        int n = 0;
        for (Object[] r : rows) {
            if (n++ >= 20) break;
            Function f = (Function) r[1];
            int[] s = (int[]) r[2];
            println(String.format("   %-30s %6d %7d %7d %7d %6.0f", f.getName() + " @" + f.getEntryPoint(),
                    s[0], s[1], s[2], s[3], (Double) r[0]));
        }

        // Top 3 dekompilieren
        DecompInterface di = new DecompInterface();
        di.openProgram(currentProgram);
        n = 0;
        for (Object[] r : rows) {
            if (n++ >= 3) break;
            Function f = (Function) r[1];
            println("");
            println("================ DEKOMPILIERT: " + f.getName() + " @ " + f.getEntryPoint() + " ================");
            try {
                DecompileResults res = di.decompileFunction(f, 120, monitor);
                if (res != null && res.decompileCompleted() && res.getDecompiledFunction() != null) {
                    println(res.getDecompiledFunction().getC());
                } else {
                    println("  [Decompiler: " + (res == null ? "null" : res.getErrorMessage()) + "]");
                }
            } catch (Exception e) {
                println("  [Fehler: " + e.getMessage() + "]");
            }
        }
        di.dispose();

        // optionaler Zusatz: Funktionen aus Argumenten dekompilieren
        String[] args = getScriptArgs();
        if (args != null && args.length > 0) {
            for (String a : args) {
                String hex = a.replace("0x", "");
                ghidra.program.model.address.Address ad =
                    currentProgram.getAddressFactory().getDefaultAddressSpace().getAddress(Long.parseLong(hex, 16));
                Function f = fm.getFunctionContaining(ad);
                println("");
                println("================ ARG: " + f.getName() + " @ " + f.getEntryPoint() + " ================");
                try {
                    DecompileResults res = di.decompileFunction(f, 120, monitor);
                    if (res != null && res.decompileCompleted() && res.getDecompiledFunction() != null) {
                        println(res.getDecompiledFunction().getC());
                    }
                } catch (Exception e) { println("  [Fehler]"); }
            }
        }
        println("");
        println("=== INDEX_SCAN FERTIG ===");
    }
}
