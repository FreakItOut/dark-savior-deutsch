// EMU_DECODE.java — fuehrt FUN_002A4EE0 im Ghidra-Emulator aus und dekodiert Eintraege
// @category DarkSavior
import ghidra.app.script.GhidraScript;
import ghidra.app.emulator.EmulatorHelper;
import ghidra.program.model.address.Address;
import ghidra.program.model.address.AddressSpace;
import ghidra.program.model.mem.Memory;
import ghidra.program.model.mem.MemoryBlock;
import java.io.File;
import java.io.FileInputStream;

public class EMU_DECODE extends GhidraScript {

    private AddressSpace space;
    private Memory mem;

    private void w32(long addr, long v) throws Exception {
        Address a = space.getAddress(addr);
        mem.setByte(a, (byte) ((v >>> 24) & 0xFF));
        mem.setByte(a.add(1), (byte) ((v >>> 16) & 0xFF));
        mem.setByte(a.add(2), (byte) ((v >>> 8) & 0xFF));
        mem.setByte(a.add(3), (byte) (v & 0xFF));
    }
    private long r32(long addr) throws Exception {
        Address a = space.getAddress(addr);
        return ((long) (mem.getByte(a) & 0xFF) << 24) | ((mem.getByte(a.add(1)) & 0xFF) << 16)
             | ((mem.getByte(a.add(2)) & 0xFF) << 8) | (mem.getByte(a.add(3)) & 0xFF);
    }
    private int r8(long addr) throws Exception { return mem.getByte(space.getAddress(addr)) & 0xFF; }
    private int r16(long addr) throws Exception {
        return ((mem.getByte(space.getAddress(addr)) & 0xFF) << 8) | (mem.getByte(space.getAddress(addr + 1)) & 0xFF);
    }

    @Override
    public void run() throws Exception {
        space = currentProgram.getAddressFactory().getDefaultAddressSpace();
        mem = currentProgram.getMemory();

        String bankPath = getScriptArgs().length > 0 ? getScriptArgs()[0] : "_work/bank507.bin";
        int idx = getScriptArgs().length > 1 ? Integer.parseInt(getScriptArgs()[1]) : 0;
        File f = new File(bankPath);
        if (!f.exists()) { println("!! Bankdatei fehlt: " + f.getAbsolutePath()); return; }
        byte[] bank = new byte[(int) f.length()];
        FileInputStream in = new FileInputStream(f);
        int off = 0;
        while (off < bank.length) { int n = in.read(bank, off, bank.length - off); if (n < 0) break; off += n; }
        in.close();

        Address bAddr = space.getAddress(0x2B9000L);
        MemoryBlock blk = mem.getBlock(bAddr);
        if (blk != null) { try { blk.setRead(true); blk.setWrite(true); } catch (Exception e) {} }
        mem.setBytes(bAddr, bank);
        println("Bank 507 geladen: " + bank.length + " B @ 0x2B9000");

        final long ST = 0x2E0000L;
        Address rtA = space.getAddress(0x2E0000L);
        MemoryBlock rt = mem.getBlock(rtA);
        if (rt == null) {
            rt = mem.createInitializedBlock("RUNTIME", rtA, 0x4000, (byte) 0, monitor, false);
            println("RUNTIME-Block angelegt @0x2E0000");
        }
        rt.setRead(true); rt.setWrite(true);

        w32(ST + 0x00, 0x2B75DCL);
        w32(ST + 0x04, 0x2BAFC4L);
        w32(ST + 0x08, 0x0L);
        w32(ST + 0x0C, 0x0L);
        w32(ST + 0x10, 0x80L);
        w32(ST + 0x14, 0x83L);
        w32(ST + 0x18, 0x0L);
        w32(ST + 0x1C, 0x0L);
        w32(ST + 0x24, 0x0L);
        w32(ST + 0x28, 0x0L);

        long base = 0x2BAFC4L;
        int o16 = r16(base + idx * 2);
        long e = base + o16;
        for (int i = 0; i < idx; i++) { int L = r8(e); e += 1 + L; }
        int len = r8(e);
        long dataPtr = e + 1;
        println("Eintrag #" + idx + " @ 0x" + Long.toHexString(e) + " Laenge " + len + " Daten@0x" + Long.toHexString(dataPtr));
        w32(ST + 0x0C, dataPtr);
        w32(ST + 0x10, 0x80L);

        final long FUNC = 0x2A4EE0L;
        final long RET  = 0x2A4FD0L;
        EmulatorHelper emu = new EmulatorHelper(currentProgram);
        try {
            emu.writeRegister("r4", ST);
            emu.writeRegister("r15", 0x2E3000L);
            emu.writeRegister(emu.getPCRegister(), FUNC);

            StringBuilder txt = new StringBuilder();
            for (int sym = 0; sym < 400; sym++) {
                int steps = 0;
                long pcOff = -1;
                while (steps++ < 300000) {
                    Address pc = emu.getExecutionAddress();
                    pcOff = pc.getOffset();
                    if (pcOff == RET) break;
                    if (!emu.step(monitor)) { println("Emulator-Stop bei 0x" + Long.toHexString(pcOff)); break; }
                }
                long r0 = emu.readRegister("r0").longValue() & 0xFFFFFFFFL;
                long ctx = r32(ST + 0x14) & 0xFFFFFFFFL;
                if (r0 == 0xFFFFFFFFL) { txt.append("<ENDE>"); break; }
                txt.append(r0 >= 32 && r0 < 127 ? (char) r0 : ('[' + Long.toHexString(r0) + ']'));
                if (sym > 0 && ctx == 0x83) { txt.append("<0x83>"); break; }
                emu.writeRegister(emu.getPCRegister(), FUNC);
            }
            println("SYMBOLE: " + txt.toString());
        } finally {
            emu.dispose();
        }
        println("=== EMU FERTIG ===");
    }
}
