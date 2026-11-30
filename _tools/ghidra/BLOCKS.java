// BLOCKS.java - Speicherblöcke + Funktionszahl
// @category DarkSavior
import ghidra.app.script.GhidraScript;
import ghidra.program.model.mem.*;
import ghidra.program.model.listing.*;

public class BLOCKS extends GhidraScript {
    @Override
    public void run() throws Exception {
        println("== " + currentProgram.getName() + " imageBase=" + currentProgram.getImageBase()
                + " size=" + currentProgram.getMemory().getSize()
                + " funcs=" + currentProgram.getFunctionManager().getFunctionCount());
        for (MemoryBlock b : currentProgram.getMemory().getBlocks()) {
            println("  BLOCK " + b.getName() + "  " + b.getStart() + " .. " + b.getEnd()
                    + "  size=" + b.getSize() + "  r=" + b.isRead() + " x=" + b.isExecute());
        }
    }
}
