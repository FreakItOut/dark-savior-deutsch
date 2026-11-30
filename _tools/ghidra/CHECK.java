// CHECK.java — Speicherbloecke, Instruktionszahl und erste Instruktionen
// @category DarkSavior
import ghidra.app.script.GhidraScript;
import ghidra.program.model.address.Address;
import ghidra.program.model.listing.*;
import ghidra.program.model.mem.*;

public class CHECK extends GhidraScript {
    @Override
    public void run() throws Exception {
        println("== " + currentProgram.getName() + " base=" + currentProgram.getImageBase());
        for (MemoryBlock b : currentProgram.getMemory().getBlocks())
            println("   Block " + b.getName() + " " + b.getStart() + ".." + b.getEnd() + " (" + b.getSize() + ")");
        int total = 0;
        InstructionIterator it = currentProgram.getListing().getInstructions(true);
        while (it.hasNext()) { it.next(); total++; }
        println("   Instruktionen: " + total);
        Address start = currentProgram.getMinAddress();
        for (int i = 0; i < 12; i++) {
            Instruction ins = currentProgram.getListing().getInstructionAt(start);
            println("   " + start + " : " + (ins == null ? "(keine)" : ins.toString()));
            if (ins == null) break;
            start = ins.getMaxAddress().add(1);
        }
    }
}
