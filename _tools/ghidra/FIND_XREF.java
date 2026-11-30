// FIND_XREF.java — alle Referenzen auf eine Adresse auflisten
// @category DarkSavior
import ghidra.app.script.GhidraScript;
import ghidra.program.model.address.Address;
import ghidra.program.model.symbol.Reference;
import ghidra.program.model.symbol.ReferenceIterator;

public class FIND_XREF extends GhidraScript {
    @Override
    public void run() throws Exception {
        String[] args = getScriptArgs();
        long target = Long.parseLong(args[0].startsWith("0x") ? args[0].substring(2) : args[0], 16);
        Address a = currentProgram.getAddressFactory().getDefaultAddressSpace().getAddress(target);
        ReferenceIterator it = currentProgram.getReferenceManager().getReferencesTo(a);
        int n = 0;
        while (it.hasNext()) {
            Reference r = it.next();
            Address from = r.getFromAddress();
            println("0x" + Long.toHexString(from.getOffset()) + "  (" + r.getReferenceType() + ")");
            if (++n > 60) break;
        }
        println("Referenzen: " + n);
        // zusätzlich: Code-Einheiten in der Nähe der Referenz
        it = currentProgram.getReferenceManager().getReferencesTo(a);
        n = 0;
        while (it.hasNext() && n < 20) {
            Reference r = it.next();
            Address from = r.getFromAddress();
            ghidra.program.model.listing.Function f = getFunctionContaining(from);
            println("  von 0x" + Long.toHexString(from.getOffset()) + " in Funktion " + (f == null ? "?" : f.getName() + " @ " + f.getEntryPoint()));
            n++;
        }
    }
}
