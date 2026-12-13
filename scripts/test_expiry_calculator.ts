import { calcolaScadenzaPacchetto } from "../server/expiry-calculator";
import fs from "node:fs";

const cal = JSON.parse(fs.readFileSync("data/vault/2_gestionale_calendario.json", "utf8"));
const db: any = { eccezioni_calendario: cal.eccezioni_calendario, regole_palinsesto: cal.regole_palinsesto };
const mk = (closed: string[], rules?: any) => ({
  eccezioni_calendario: closed.map((d) => ({ tipo: "chiusura_giornata", data: d })),
  regole_palinsesto: rules || [{ attiva: true, giorni_settimana: [1, 3, 5] }],
});
const t = (n: string, r: any) => console.log(n, "=>", r.scadenza, "(base", r.scadenza_base + ", persi", r.giorni_allenamento_persi + ")");

// 2026-01-05 lun; validità 7 gg => base lun 12
t("chiuso LUN 5/1 (atteso mer 14... base 12 +1 training = mer 14)", calcolaScadenzaPacchetto(mk(["2026-01-07"]) as any, "2026-01-05", 7));
t("chiuso MER (base lun 12 -> +1 = mer 14)", calcolaScadenzaPacchetto(mk(["2026-01-07"]) as any, "2026-01-05", 7));
t("chiuso VEN 9/1 (base lun 12 -> mer 14)", calcolaScadenzaPacchetto(mk(["2026-01-09"]) as any, "2026-01-05", 7));
t("chiuso MAR 6/1 (nessuna proroga; ma 6/1 è Epifania mer?)", calcolaScadenzaPacchetto(mk(["2026-01-06"]) as any, "2026-01-02", 10));
t("chiuso GIO 8/1 (nessuna)", calcolaScadenzaPacchetto(mk(["2026-01-08"]) as any, "2026-01-05", 7));
t("Aggiunto martedì al palinsesto, chiuso MAR 6/1", calcolaScadenzaPacchetto(mk(["2026-01-06"], [{ attiva: true, giorni_settimana: [1, 2, 3, 5] }]) as any, "2026-01-05", 7));
t("Natale: 25/12 ven (festività, senza chiusure)", calcolaScadenzaPacchetto(mk([]) as any, "2026-12-20", 7));
console.log("--- Caso reale Alessandro: 36 lez, ipotesi validità 84 gg da 11/12/2026, chiusure vault ---");
const r = calcolaScadenzaPacchetto(db, "2026-12-11", 84);
t("Alessandro", r);
console.log(JSON.stringify(r.dettaglio));
