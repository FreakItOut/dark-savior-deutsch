// DUMP_INS.java — listet Instruktionen eines Bereichs auf
// @category DarkSavior
import ghidra.app.script.GhidraScript;
import ghidra.program.model.address.Address;
import ghidra.program.model.listing.Instruction;

public class DUMP_INS extends GhidraScript {
    @Override
    public void run() throws Exception {
        String[] args = getScriptArgs();
        long start = Long.parseLong(args[0].startsWith("0x") ? args[0].substring(2) : args[0], 16);
        long end = Long.parseLong(args[1].startsWith("0x") ? args[1].substring(2) : args[1], 16);
        Address a = currentProgram.getAddressFactory().getDefaultAddressSpace().getAddress(start);
        Address b = currentProgram.getAddressFactory().getDefaultAddressSpace().getAddress(end);
        Instruction ins = getInstructionAt(a);
        if (ins == null) {
            disassemble(a);
            ins = getInstructionAt(a);
        }
        if (ins == null) { println("keine Instruktion @ " + a); return; }
        while (ins != null && ins.getAddress().compareTo(b) < 0) {
            println(String.format("%06x  %-30s  %s", ins.getAddress().getOffset(),
                ins.toString(), ins.getFlowType().toString()));
            ins = getInstructionAfter(ins);
        }
    }
}
