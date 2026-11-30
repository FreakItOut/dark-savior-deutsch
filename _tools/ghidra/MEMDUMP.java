// MEMDUMP.java — Speicherbereich als Hex/u32 ausgeben
// @category DarkSavior
import ghidra.app.script.GhidraScript;
import ghidra.program.model.address.Address;
import ghidra.program.model.mem.*;

public class MEMDUMP extends GhidraScript {
    @Override
    public void run() throws Exception {
        String[] args = getScriptArgs();
        long from = Long.parseLong(args[0].replace("0x", ""), 16);
        int len = Integer.parseInt(args[1]);
        Memory mem = currentProgram.getMemory();
        Address a = toAddr(from);
        for (int off = 0; off < len; off += 16) {
            StringBuilder h = new StringBuilder(), s = new StringBuilder(), u = new StringBuilder();
            for (int k = 0; k < 16; k++) {
                int v = mem.getByte(a.add(off + k)) & 0xff;
                h.append(String.format("%02x ", v));
                s.append(v >= 32 && v < 127 ? (char) v : '.');
            }
            for (int k = 0; k < 16; k += 4) {
                long v = ((long) (mem.getByte(a.add(off + k)) & 0xff) << 24)
                       | ((long) (mem.getByte(a.add(off + k + 1)) & 0xff) << 16)
                       | ((long) (mem.getByte(a.add(off + k + 2)) & 0xff) << 8)
                       | (mem.getByte(a.add(off + k + 3)) & 0xff);
                u.append(String.format("%08x ", v));
            }
            println(String.format("%08x  %s %s  %s", from + off, h.toString(), s.toString(), u.toString()));
        }
    }
}
