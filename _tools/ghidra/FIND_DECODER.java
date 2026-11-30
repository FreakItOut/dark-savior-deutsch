// FIND_DECODER.java — Ghidra-Skript (GhidraScript) fuer Dark Savior PROGRAM.004
// Sucht den kontextuellen Huffman-Decoder (132 Kontexte, 0x83 = Start/Ende).
// @category DarkSavior

import ghidra.app.script.GhidraScript;
import ghidra.program.model.address.Address;
import ghidra.program.model.address.AddressSpace;
import ghidra.program.model.listing.Function;
import ghidra.program.model.listing.FunctionManager;
import ghidra.program.model.listing.Instruction;
import ghidra.program.model.listing.InstructionIterator;
import ghidra.program.model.listing.Listing;
import ghidra.program.model.symbol.Reference;
import ghidra.program.model.scalar.Scalar;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

public class FIND_DECODER extends GhidraScript {

    private static final Set<String> BITOPS = new HashSet<String>(Arrays.asList(
        "shll","shlr","shal","shar","rotl","rotr",
        "shll2","shlr2","shll8","shlr8","shll16","shlr16"));

    private static boolean isSingleBit(long v) {
        long x = v & 0xFF;
        return x != 0 && (x & (x - 1)) == 0;
    }

    @Override
    public void run() throws Exception {
        FunctionManager fm = currentProgram.getFunctionManager();
        Listing lst = currentProgram.getListing();
        AddressSpace space = currentProgram.getAddressFactory().getDefaultAddressSpace();

        println("======================================================");
        println("DARK SAVIOR — Decoder-Suche  (" + currentProgram.getName() + ")");
        println("======================================================");

        // ---------- 1) Referenzen auf den Bankzeiger 0x002B9004
        println("");
        println("--- 1) Referenzen auf 0x002B9004 ---");
        Address tgt = space.getAddress(0x2B9004L);
        Reference[] refs = getReferencesTo(tgt);
        for (Reference r : refs) {
            Address fa = r.getFromAddress();
            Function f = fm.getFunctionContaining(fa);
            println("   " + fa + "  " + r.getReferenceType() + "  " +
                    (f == null ? "<keine Funktion>" : f.getName() + " @" + f.getEntryPoint()));
        }

        // ---------- 2) Bit-Leser-Signatur pro Funktion
        Map<Function, int[]> stats = new HashMap<Function, int[]>();
        int insnTotal = 0;
        InstructionIterator it = lst.getInstructions(true);
        while (it.hasNext() && !monitor.isCancelled()) {
            Instruction ins = it.next();
            insnTotal++;
            Function f = fm.getFunctionContaining(ins.getAddress());
            if (f == null) continue;
            int[] s = stats.get(f);
            if (s == null) { s = new int[5]; stats.put(f, s); }   // {insns, bits, bittest, datarefs, calls}
            s[0]++;
            String mn = ins.getMnemonicString().toLowerCase();
            if (BITOPS.contains(mn)) s[1]++;
            if (mn.equals("tst")) {
                Object[] ops = ins.getOpObjects(1);
                if (ops.length == 1 && ops[0] instanceof Scalar) {
                    long v = ((Scalar) ops[0]).getValue();
                    if (v > 0 && v <= 0xFF && isSingleBit(v)) { s[2]++; s[1]++; }
                }
            }
            if (mn.equals("jsr") || mn.equals("bsr")) s[4]++;
            for (int k = 0; k < ins.getNumOperands(); k++) {
                for (Object o : ins.getOpObjects(k)) {
                    if (o instanceof Address) {
                        Address a = (Address) o;
                        if (fm.getFunctionContaining(a) == null) s[3]++;
                    }
                }
            }
        }
        println("");
        println("Instruktionen gesamt: " + insnTotal + ", Funktionen mit Code: " + stats.size());

        List<Object[]> rows = new ArrayList<Object[]>();
        for (Map.Entry<Function, int[]> e : stats.entrySet()) {
            int[] s = e.getValue();
            if (s[0] < 15) continue;
            double score = (s[2] * 100.0 + s[1] * 10.0) / s[0];
            rows.add(new Object[] { score, e.getKey(), s });
        }
        rows.sort((a, b) -> Double.compare((Double) b[0], (Double) a[0]));

        println("");
        println("--- 2) Top-25: Bit-Leser-Signatur ---");
        println(String.format("   %-32s %6s %6s %8s %7s %7s %6s",
                "Funktion", "Insns", "Bits", "TST#bit", "Daten", "Calls", "Score"));
        int shown = 0;
        for (Object[] row : rows) {
            if (shown++ >= 25) break;
            Function f = (Function) row[1];
            int[] s = (int[]) row[2];
            println(String.format("   %-32s %6d %6d %8d %7d %7d %6.0f",
                    f.getName() + " @" + f.getEntryPoint(), s[0], s[1], s[2], s[3], s[4], (Double) row[0]));
        }

        // ---------- 3) Decoder-typische Konstanten
        println("");
        println("--- 3) Instruktionen mit Decoder-typischen Konstanten ---");
        Set<Long> want = new HashSet<Long>(Arrays.asList(
            0x83L, 0x84L, 0x82L, 0x3FFL, 0x108L, 0x264L, 0x200L, 0x1FFL, 0xFFFL, 0x13CL, 0x1300L));
        int hits = 0;
        InstructionIterator it2 = lst.getInstructions(true);
        while (it2.hasNext() && !monitor.isCancelled() && hits < 400) {
            Instruction ins = it2.next();
            for (int k = 0; k < ins.getNumOperands(); k++) {
                for (Object o : ins.getOpObjects(k)) {
                    if (o instanceof Scalar) {
                        long v = ((Scalar) o).getValue();
                        if (want.contains(v)) {
                            Function f = fm.getFunctionContaining(ins.getAddress());
                            println("   " + ins.getAddress() + "  " + ins + "   (0x" + Long.toHexString(v) + ")  " +
                                    (f == null ? "" : f.getName() + " @" + f.getEntryPoint()));
                            hits++;
                        }
                    }
                }
            }
        }
        if (hits == 0) println("   (keine)");

        // ---------- 4) Disassembly der Top-3
        println("");
        println("--- 4) Disassembly der Top-3-Kandidaten ---");
        int n = 0;
        for (Object[] row : rows) {
            if (n++ >= 3) break;
            Function f = (Function) row[1];
            int[] s = (int[]) row[2];
            println("");
            println("### " + f.getName() + " @ " + f.getEntryPoint() +
                    "  (Insns " + s[0] + ", Bits " + s[1] + ", TST#bit " + s[2] + ", Score " + row[0] + ")");
            InstructionIterator fi = lst.getInstructions(f.getBody(), true);
            int c = 0;
            while (fi.hasNext() && c < 200) {
                Instruction ins = fi.next();
                println("   " + ins.getAddress() + "  " + ins.toString());
                c++;
            }
        }
        println("");
        println("=== FERTIG ===");
    }
}
