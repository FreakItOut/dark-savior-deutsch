// CHECK2.java — erste Instruktionen und Bytes am Blockanfang
// @category DarkSavior
import ghidra.app.script.GhidraScript;
import ghidra.program.model.address.Address;
import ghidra.program.model.listing.*;
import ghidra.program.model.mem.*;
import java.util.*;

public class CHECK2 extends GhidraScript {
    @Override
    public void run() throws Exception {
        Memory mem = currentProgram.getMemory();
        Address min = currentProgram.getMinAddress();
        println("== " + currentProgram.getName() + " min=" + min);
        StringBuilder hex = new StringBuilder();
        for (int i = 0; i < 64; i++) hex.append(String.format("%02x ", mem.getByte(min.add(i)) & 0xff));
        println("   Bytes: " + hex.toString());
        // erste 5 Instruktionen im Programm
        InstructionIterator it = currentProgram.getListing().getInstructions(true);
        int n = 0;
        while (it.hasNext() && n < 10) {
            Instruction ins = it.next();
            println("   INS " + ins.getAddress() + "  " + ins.toString());
            n++;
        }
        println("=== CHECK2 FERTIG ===");
    }
}
