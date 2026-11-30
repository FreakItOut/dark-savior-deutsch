// EMU_DECODE2.java — laedt ein beliebiges Programm-Image + Bank und dekodiert einen Eintrag
// @category DarkSavior
import ghidra.app.script.GhidraScript;
import ghidra.app.emulator.EmulatorHelper;
import ghidra.program.model.address.Address;
import ghidra.program.model.address.AddressSpace;
import ghidra.program.model.mem.Memory;
import ghidra.program.model.mem.MemoryBlock;
import java.io.File;
import java.io.FileInputStream;

public class EMU_DECODE2 extends GhidraScript {
    private AddressSpace space;
    private Memory mem;

    private void w32(long addr, long v) throws Exception {
        Address a = space.getAddress(addr);
        mem.setByte(a, (byte)((v>>>24)&0xFF)); mem.setByte(a.add(1),(byte)((v>>>16)&0xFF));
        mem.setByte(a.add(2),(byte)((v>>>8)&0xFF)); mem.setByte(a.add(3),(byte)(v&0xFF));
    }
    private long r32(long addr) throws Exception {
        Address a = space.getAddress(addr);
        return ((long)(mem.getByte(a)&0xFF)<<24)|((long)(mem.getByte(a.add(1))&0xFF)<<16)
             |((long)(mem.getByte(a.add(2))&0xFF)<<8)|(long)(mem.getByte(a.add(3))&0xFF);
    }
    private int r8(long addr) throws Exception { return mem.getByte(space.getAddress(addr))&0xFF; }
    private int r16(long addr) throws Exception {
        return ((mem.getByte(space.getAddress(addr))&0xFF)<<8)|(mem.getByte(space.getAddress(addr+1))&0xFF);
    }
    private byte[] load(String p) throws Exception {
        File f = new File(p);
        byte[] b = new byte[(int)f.length()];
        FileInputStream in = new FileInputStream(f);
        int off = 0;
        while (off < b.length) { int n = in.read(b, off, b.length-off); if (n<0) break; off += n; }
        in.close();
        return b;
    }
    private void loadInto(long addr, byte[] data, String name) throws Exception {
        Address a = space.getAddress(addr);
        MemoryBlock blk = mem.getBlock(a);
        if (blk != null) { try { blk.setRead(true); blk.setWrite(true); } catch (Exception e) {} }
        mem.setBytes(a, data);
        println("geladen: " + name + " " + data.length + " B @ 0x" + Long.toHexString(addr));
    }

    @Override
    public void run() throws Exception {
        space = currentProgram.getAddressFactory().getDefaultAddressSpace();
        mem = currentProgram.getMemory();
        String[] args = getScriptArgs();
        String progPath = args.length > 0 ? args[0] : "_work/PROGRAM004.bin";
        String bankPath = args.length > 1 ? args[1] : "_work/bank507.bin";
        int idx = args.length > 2 ? Integer.parseInt(args[2]) : 0;

        if (!progPath.equals("-")) loadInto(0x292000L, load(progPath), progPath); else println("Programm-Image kommt aus dem geladenen Programm");
        loadInto(0x2B9000L, load(bankPath), bankPath);

        final long ST = 0x2E0000L;
        Address rtA = space.getAddress(ST);
        MemoryBlock rt = mem.getBlock(rtA);
        if (rt == null) rt = mem.createInitializedBlock("RUNTIME", rtA, 0x4000, (byte)0, monitor, false);
        rt.setRead(true); rt.setWrite(true);

        w32(ST+0x00, 0x2B75DCL); w32(ST+0x04, 0x2BAFC4L); w32(ST+0x08, 0L);
        w32(ST+0x0C, 0L); w32(ST+0x10, 0x80L); w32(ST+0x14, 0x83L);
        w32(ST+0x18, 0L); w32(ST+0x1C, 0L); w32(ST+0x24, 0L); w32(ST+0x28, 0L);

        // Eintrag suchen
        long bankRam = 0x2B9000L;
        long tableRam = bankRam + (r32(bankRam+4) - 0x2B9000L);
        int tsize = r16(tableRam);
        long e = tableRam + tsize;
        for (int i = 0; i < idx; i++) { int L = r8(e); e += 1 + L; }
        int len = r8(e);
        long dataPtr = e + 1;
        println("Eintrag #" + idx + " @0x" + Long.toHexString(e) + " L=" + len + " Daten@0x" + Long.toHexString(dataPtr));

        w32(ST+0x0C, dataPtr);
        w32(ST+0x10, 0x80L);

        final long FUNC = 0x2A4EE0L;
        final long RET  = 0x2A4FD0L;
        EmulatorHelper emu = new EmulatorHelper(currentProgram);
        try {
            emu.writeRegister("r4", ST);
            emu.writeRegister("r15", 0x2E3000L);
            emu.writeRegister(emu.getPCRegister(), FUNC);
            println("PC nach Setzen: 0x" + Long.toHexString(emu.getExecutionAddress().getOffset()));
            StringBuilder txt = new StringBuilder();
            long startPtr = dataPtr;
            for (int sym = 0; sym < 200; sym++) {
                int steps = 0;
                while (steps++ < 300000) {
                    Address pc = emu.getExecutionAddress();
                    if (pc.getOffset() == RET) break;
                    if (!emu.step(monitor)) { println("Emu-Stop @0x"+Long.toHexString(pc.getOffset())); break; }
                }
                long r0 = emu.readRegister("r0").longValue() & 0xFFFFFFFFL;
                long ctx = r32(ST+0x14) & 0xFFFFFFFFL;
                long dp = r32(ST+0x0C) & 0xFFFFFFFFL;
                long mask = r32(ST+0x10) & 0xFFFFFFFFL;
                int bits = (int)((dp - startPtr) * 8);
                long m = mask; while ((m & 0x80L) == 0 && m != 0) { bits++; m = (m << 1) & 0xFFFFFFFFL; }
                if (r0 == 0xFFFFFFFFL) { println("  [" + sym + "] ENDE (r0=-1) bits=" + bits); break; }
                txt.append(r0 >= 32 && r0 < 127 ? (char)r0 : ('['+Long.toHexString(r0)+']'));
                println("  [" + sym + "] sym=0x" + Long.toHexString(r0) + " ctx=0x" + Long.toHexString(ctx) + " bits=" + bits);
                if (ctx == 0x83) { println("  -> Kontext 0x83 erreicht"); break; }
                emu.writeRegister(emu.getPCRegister(), FUNC);
            }
            println("SYMBOLE: " + txt.toString());
        } finally { emu.dispose(); }
        println("=== EMU FERTIG ===");
    }
}
