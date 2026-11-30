// EMU_TRACE.java — vollstaendiger Instruktions-Trace eines Decoder-Aufrufs
// @category DarkSavior
import ghidra.app.script.GhidraScript;
import ghidra.app.emulator.EmulatorHelper;
import ghidra.program.model.address.Address;
import ghidra.program.model.address.AddressSpace;
import ghidra.program.model.listing.Instruction;
import ghidra.program.model.mem.Memory;
import ghidra.program.model.mem.MemoryBlock;
import java.io.File;
import java.io.FileInputStream;

public class EMU_TRACE extends GhidraScript {
    private AddressSpace space; private Memory mem;
    private void w32(long a, long v) throws Exception {
        Address x = space.getAddress(a);
        mem.setByte(x,(byte)((v>>>24)&255)); mem.setByte(x.add(1),(byte)((v>>>16)&255));
        mem.setByte(x.add(2),(byte)((v>>>8)&255)); mem.setByte(x.add(3),(byte)(v&255));
    }
    private int r8(long a) throws Exception { return mem.getByte(space.getAddress(a)) & 255; }
    private int r16(long a) throws Exception { return ((mem.getByte(space.getAddress(a))&255)<<8)|(mem.getByte(space.getAddress(a+1))&255); }
    private long reg(EmulatorHelper e, String n) { return e.readRegister(n).longValue() & 0xFFFFFFFFL; }

    @Override
    public void run() throws Exception {
        space = currentProgram.getAddressFactory().getDefaultAddressSpace();
        mem = currentProgram.getMemory();
        String bankPath = getScriptArgs()[0];
        int idx = getScriptArgs().length > 1 ? Integer.parseInt(getScriptArgs()[1]) : 0;
        long ctx0 = getScriptArgs().length > 2 ? Long.parseLong(getScriptArgs()[2], 16) : 0x83L;

        byte[] bank = new byte[(int) new File(bankPath).length()];
        FileInputStream in = new FileInputStream(bankPath);
        int off = 0; while (off < bank.length) { int n = in.read(bank, off, bank.length - off); if (n < 0) break; off += n; }
        in.close();
        Address bAddr = space.getAddress(0x2B9000L);
        MemoryBlock blk = mem.getBlock(bAddr);
        if (blk != null) { try { blk.setRead(true); blk.setWrite(true); } catch (Exception e) {} }
        mem.setBytes(bAddr, bank);
        Address rtA = space.getAddress(0x2E0000L);
        if (mem.getBlock(rtA) == null) { mem.createInitializedBlock("RUNTIME", rtA, 0x4000, (byte)0, monitor, false); }

        final long ST = 0x2E0000L;
        w32(ST+0x00, 0x2B75DCL); w32(ST+0x04, 0x2BAFC4L); w32(ST+0x08, 0L);
        w32(ST+0x0C, 0L); w32(ST+0x10, 0x80L); w32(ST+0x14, ctx0);
        w32(ST+0x18, 0L); w32(ST+0x1C, 0L); w32(ST+0x24, 0L); w32(ST+0x28, 0L);

        long base = 0x2BAFC4L;
        int o16 = r16(base + idx * 2);
        long e = base + o16;
        for (int i = 0; i < idx; i++) { int L = r8(e); e += 1 + L; }
        int len = r8(e); long dp = e + 1;
        w32(ST+0x0C, dp); w32(ST+0x10, 0x80L);
        println("Eintrag #" + idx + " @0x" + Long.toHexString(e) + " len=" + len + " data@0x" + Long.toHexString(dp) + " ctx0=0x" + Long.toHexString(ctx0));
        println("Datenbytes: " + dumpBytes(dp, Math.min(len, 16)));

        EmulatorHelper emu = new EmulatorHelper(currentProgram);
        try {
            emu.writeRegister("r4", ST);
            emu.writeRegister("r15", 0x2E3000L);
            emu.writeRegister(emu.getPCRegister(), 0x2A4EE0L);
            for (int i = 0; i < 160; i++) {
                Address pc = emu.getExecutionAddress();
                long p = pc.getOffset();
                Instruction ins = getInstructionAt(pc);
                String txt = ins == null ? "??" : ins.toString();
                println(String.format("%06x  %-32s | r0=%08x r1=%08x r2=%08x r3=%08x r6=%08x r7=%08x r8=%08x r10=%08x r15=%08x",
                        p, txt, reg(emu,"r0"), reg(emu,"r1"), reg(emu,"r2"), reg(emu,"r3"),
                        reg(emu,"r6"), reg(emu,"r7"), reg(emu,"r8"), reg(emu,"r10"), reg(emu,"r15")));
                if (p == 0x2A4FD0L) break;
                if (!emu.step(monitor)) { println("Stop"); break; }
            }
            println("ERGEBNIS r0 = 0x" + Long.toHexString(reg(emu,"r0")));
            println("Struct: [0C]=0x" + Long.toHexString(readStWord(ST+0x0C)) + " [10]=0x" + Long.toHexString(readStWord(ST+0x10)) + " [14]=0x" + Long.toHexString(readStWord(ST+0x14)));
        } finally { emu.dispose(); }
        println("=== TRACE FERTIG ===");
    }
    private long readStWord(long a) throws Exception {
        Address x = space.getAddress(a);
        return ((long)(mem.getByte(x)&255)<<24)|((mem.getByte(x.add(1))&255)<<16)|((mem.getByte(x.add(2))&255)<<8)|(mem.getByte(x.add(3))&255);
    }
    private String dumpBytes(long a, int n) throws Exception {
        StringBuilder s = new StringBuilder();
        for (int i = 0; i < n; i++) s.append(String.format("%02x ", mem.getByte(space.getAddress(a+i)) & 255));
        return s.toString();
    }
}
