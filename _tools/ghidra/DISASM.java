// DISASM.java - Bereich disassemblieren und Listing ausgeben (Loecher schliessen)
// @category DarkSavior
import ghidra.app.script.GhidraScript;
import ghidra.app.plugin.core.analysis.AutoAnalysisManager;
import ghidra.program.disassemble.Disassembler;
import ghidra.program.model.address.*;
import ghidra.program.model.listing.*;
import ghidra.program.model.symbol.*;
import ghidra.program.model.mem.*;

public class DISASM extends GhidraScript {
    @Override
    public void run() throws Exception {
        String[] a = getScriptArgs();
        long lo = Long.parseLong(a[0].replace("0x",""),16);
        long hi = Long.parseLong(a[1].replace("0x",""),16);
        Address start = toAddr(lo), end = toAddr(hi);
        AddressSet set = new AddressSet(start, end);
        Disassembler dis = Disassembler.getDisassembler(currentProgram, monitor, null);
        Address x = start;
        int n = 0;
        while (x != null && x.compareTo(end) <= 0) {
            if (getInstructionAt(x) == null && getDataAt(x) == null) {
                try { dis.disassemble(x, set, true); n++; } catch (Exception e) {}
            }
            x = x.add(2);
        }
        println("== disasm seeds=" + n);
        if (a.length > 2 && a[2].equals("analyze")) {
            AutoAnalysisManager mgr = AutoAnalysisManager.getAnalysisManager(currentProgram);
            mgr.startAnalysis(monitor);
            println("== funcs=" + currentProgram.getFunctionManager().getFunctionCount());
        }
        Listing lst = currentProgram.getListing();
        FunctionManager fm = currentProgram.getFunctionManager();
        Memory mem = currentProgram.getMemory();
        InstructionIterator it = lst.getInstructions(start, true);
        while (it.hasNext()) {
            Instruction ins = it.next();
            if (ins.getAddress().compareTo(end) > 0) break;
            StringBuilder sb = new StringBuilder();
            sb.append(String.format("%08x  ", ins.getAddress().getOffset()));
            sb.append(ins.toString());
            for (int i = 0; i < ins.getNumOperands(); i++) {
                for (Reference r : ins.getOperandReferences(i)) {
                    if (r.getReferenceType().isData()) {
                        Address t = r.getToAddress();
                        sb.append("   ; lit@" + t);
                        if (mem.contains(t) && mem.contains(t.add(3))) {
                            try {
                                byte[] b = new byte[4];
                                mem.getBytes(t, b);
                                long w = ((long)(b[0]&0xff)<<24)|((b[1]&0xff)<<16)|((b[2]&0xff)<<8)|(b[3]&0xff);
                                sb.append(" ->0x" + Long.toHexString(w));
                                Function f2 = fm.getFunctionContaining(toAddr(w));
                                if (f2 != null) sb.append(" " + f2.getName());
                            } catch (Exception e) {}
                        }
                    }
                }
            }
            println(sb.toString());
        }
    }
}
