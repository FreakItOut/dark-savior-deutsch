// LISTING.java - Disassembly-Listing eines Bereichs mit aufgeloesten Literal-/Sprungzielen
// @category DarkSavior
import ghidra.app.script.GhidraScript;
import ghidra.program.model.address.*;
import ghidra.program.model.listing.*;
import ghidra.program.model.symbol.*;
import ghidra.program.model.mem.*;

public class LISTING extends GhidraScript {
    @Override
    public void run() throws Exception {
        String[] a = getScriptArgs();
        long lo = Long.parseLong(a[0].replace("0x",""),16);
        long hi = Long.parseLong(a[1].replace("0x",""),16);
        Listing lst = currentProgram.getListing();
        Address start = toAddr(lo), end = toAddr(hi);
        FunctionManager fm = currentProgram.getFunctionManager();
        InstructionIterator it = lst.getInstructions(start, true);
        Memory mem = currentProgram.getMemory();
        while (it.hasNext()) {
            Instruction ins = it.next();
            if (ins.getAddress().compareTo(end) > 0) break;
            StringBuilder sb = new StringBuilder();
            sb.append(String.format("%08x  ", ins.getAddress().getOffset()));
            sb.append(ins.toString());
            // Referenzen aus dieser Instruktion
            for (int i = 0; i < ins.getNumOperands(); i++) {
                Reference[] rs = ins.getOperandReferences(i);
                for (Reference r : rs) {
                    if (r.getReferenceType().isData()) {
                        Address t = r.getToAddress();
                        long v = t.getOffset();
                        String extra = "";
                        // Wert hinter dem Literal lesen
                        if (mem.contains(t) && mem.contains(t.add(3))) {
                            try {
                                byte[] b = new byte[4];
                                mem.getBytes(t, b);
                                long w = ((long)(b[0]&0xff)<<24)|((b[1]&0xff)<<16)|((b[2]&0xff)<<8)|(b[3]&0xff);
                                extra = "  [@lit->0x" + Long.toHexString(w) + "]";
                                if (w >= 0x292000 && w <= 0x2D0000) {
                                    Function f2 = fm.getFunctionContaining(toAddr(w));
                                    extra += " fn=" + (f2==null?"-":f2.getName());
                                }
                            } catch (Exception e) {}
                        }
                        sb.append("   ; lit@" + t + extra);
                    } else if (r.getReferenceType().isCall() || r.getReferenceType().isJump()) {
                        sb.append("   ; -> " + r.getToAddress());
                    }
                }
            }
            println(sb.toString());
        }
    }
}
