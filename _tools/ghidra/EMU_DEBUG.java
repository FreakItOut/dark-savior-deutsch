// EMU_DEBUG.java — Register-Trace an Schluessel-PCs
// @category DarkSavior
import ghidra.app.script.GhidraScript;
import ghidra.app.emulator.EmulatorHelper;
import ghidra.program.model.address.Address;
import ghidra.program.model.address.AddressSpace;
import ghidra.program.model.mem.Memory;
import ghidra.program.model.mem.MemoryBlock;
import java.io.File;
import java.io.FileInputStream;

public class EMU_DEBUG extends GhidraScript {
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
        File f = new File(bankPath);
        byte[] bank = new byte[(int) f.length()];
        FileInputStream in = new FileInputStream(f);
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
        w32(ST+0x0C, 0L); w32(ST+0x10, 0x80L); w32(ST+0x14, 0x83L);
        w32(ST+0x18, 0L); w32(ST+0x1C, 0L); w32(ST+0x24, 0L); w32(ST+0x28, 0L);

        long base = 0x2BAFC4L;
        int o16 = r16(base);
        long e = base + o16; int len = r8(e); long dp = e + 1;
        println("Eintrag #0: Daten@0x" + Long.toHexString(dp) + " Laenge " + len);
        w32(ST+0x0C, dp); w32(ST+0x10, 0x80L);

        EmulatorHelper emu = new EmulatorHelper(currentProgram);
        try {
            emu.writeRegister("r4", ST);
            emu.writeRegister("r15", 0x2E3000L);
            emu.writeRegister(emu.getPCRegister(), 0x2A4EE0L);
            long[] watch = { 0x2A4EF2L, 0x2A4EFA, 0x2A4F00, 0x2A4F14, 0x2A4F1C, 0x2A4F40, 0x2A4F6E, 0x2A4F90, 0x2A4FB6, 0x2A4FBE, 0x2A4FD0 };
            int steps = 0, wi = 0;
            while (steps++ < 5000) {
                Address pc = emu.getExecutionAddress();
                long p = pc.getOffset();
                if (wi < watch.length && p == watch[wi]) {
                    println(String.format("PC=%06x r0=%08x r1=%08x r2=%08x r3=%08x r6=%08x r7=%08x r8=%08x r10=%08x",
                        p, reg(emu,"r0"), reg(emu,"r1"), reg(emu,"r2"), reg(emu,"r3"),
                        reg(emu,"r6"), reg(emu,"r7"), reg(emu,"r8"), reg(emu,"r10")));
                    wi++;
                }
                if (p == 0x2A4FD0L) break;
                if (!emu.step(monitor)) { println("Stop bei 0x" + Long.toHexString(p)); break; }
            }
            println("r0 (Ergebnis) = 0x" + Long.toHexString(reg(emu,"r0")));
            println("Baumtabelle[0x83] = 0x" + Integer.toHexString(r16(0x2B75DC + 0x83*2)));
        } finally { emu.dispose(); }
        println("=== DEBUG FERTIG ===");
    }
}
