// DUMP_CODE.java — Instruktionen ab Adresse ausgeben (nach Disassemblieren)
// @category DarkSavior
import ghidra.app.script.GhidraScript;
import ghidra.program.model.address.Address;
import ghidra.program.model.listing.*;

public class DUMP_CODE extends GhidraScript {
    @Override
    public void run() throws Exception {
        String[] args = getScriptArgs();
        long addr = args != null && args.length > 0 ? Long.parseLong(args[0].replace("0x", ""), 16) : 0x06002060L;
        int count = args != null && args.length > 1 ? Integer.parseInt(args[1]) : 48;
        Address a = toAddr(addr);
        disassemble(a);
        Address p = a;
        for (int i = 0; i < count; i++) {
            Instruction ins = getInstructionAt(p);
            if (ins == null) { println("   " + p + "  (Ende/undefiniert)"); break; }
            println("   " + ins.getAddress() + "  " + ins.toString());
            p = ins.getMaxAddress().add(1);
        }
    }
}
