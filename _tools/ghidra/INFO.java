// INFO.java — Programmsprache und Image-Base anzeigen
// @category DarkSavior
import ghidra.app.script.GhidraScript;
import ghidra.program.model.mem.*;

public class INFO extends GhidraScript {
    @Override
    public void run() throws Exception {
        println("== " + currentProgram.getName()
            + "  lang=" + currentProgram.getLanguage().getLanguageID()
            + "  compiler=" + currentProgram.getCompilerSpec().getCompilerSpecID()
            + "  imageBase=" + currentProgram.getImageBase()
            + "  size=" + currentProgram.getMemory().getSize());
    }
}
