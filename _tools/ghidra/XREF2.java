// XREF2.java - Referenzen auf Adressen finden (Code-Refs + 4-Byte-Literale + u16-Literale)
// @category DarkSavior
import ghidra.app.script.GhidraScript;
import ghidra.program.model.address.*;
import ghidra.program.model.listing.*;
import ghidra.program.model.mem.*;
import ghidra.program.model.symbol.*;
import java.util.*;

public class XREF2 extends GhidraScript {
    @Override
    public void run() throws Exception {
        FunctionManager fm = currentProgram.getFunctionManager();
        ReferenceManager rm = currentProgram.getReferenceManager();
        Memory mem = currentProgram.getMemory();
        String[] args = getScriptArgs();
        for (String s : args) {
            long a = Long.parseLong(s.replace("0x", ""), 16);
            Address ad = toAddr(a);
            println("");
            println("=== ZIEL " + ad + " ===");
            // 1) echte Referenzen
            ReferenceIterator it = rm.getReferencesTo(ad);
            int n = 0;
            while (it.hasNext()) {
                Reference r = it.next();
                Address from = r.getFromAddress();
                Function f = fm.getFunctionContaining(from);
                println("  REF  " + from + "  type=" + r.getReferenceType()
                        + "  in=" + (f == null ? "-" : f.getName() + "@" + f.getEntryPoint()));
                n++;
            }
            println("  refs=" + n);
            // 2) Literal-Scan 4 Byte BE und LE
            byte[] buf = new byte[4];
            Address min = mem.getMinAddress(), max = mem.getMaxAddress();
            Address cur = min;
            while (cur != null && cur.compareTo(max) < 0) {
                Address next = cur.add(1);
                if (!mem.contains(cur) || !mem.contains(cur.add(3))) { cur = next; continue; }
                try {
                    mem.getBytes(cur, buf);
                } catch (Exception e) { cur = next; continue; }
                long be = ((long)(buf[0]&0xff)<<24)|((buf[1]&0xff)<<16)|((buf[2]&0xff)<<8)|(buf[3]&0xff);
                long le = ((long)(buf[3]&0xff)<<24)|((buf[2]&0xff)<<16)|((buf[1]&0xff)<<8)|(buf[0]&0xff);
                if (be == a || le == a) {
                    Function f = fm.getFunctionContaining(cur);
                    println("  LIT" + (be == a ? "BE" : "LE") + " " + cur
                            + "  in=" + (f == null ? "-" : f.getName() + "@" + f.getEntryPoint()));
                }
                cur = next;
            }
        }
    }
}
