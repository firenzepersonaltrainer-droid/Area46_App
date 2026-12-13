import { calcolaScadenzaPacchetto } from "../server/expiry-calculator";
import fs from "node:fs";

const profili = JSON.parse(fs.readFileSync("/tmp/prof_after.json", "utf8"));
const ecc = JSON.parse(fs.readFileSync("/tmp/live_eccezioni-calendario.json", "utf8"));
const reg = JSON.parse(fs.readFileSync("/tmp/live_regole-palinsesto.json", "utf8"));
const db: any = { eccezioni_calendario: ecc, regole_palinsesto: reg };
const oggi = "2026-12-13";
for (const u of profili) {
  if (u.ruolo !== "atleta" || !u.data_scadenza_crediti || u.shared_wallet_with) continue;
  const gg = Math.round((Date.parse(u.data_scadenza_crediti) - Date.parse(oggi)) / 86400000);
  if (gg < 0) { console.log(`${u.nome} ${u.cognome}: scaduto il ${u.data_scadenza_crediti}, crediti ${u.crediti} - nessuna azione`); continue; }
  const r = calcolaScadenzaPacchetto(db, oggi, gg);
  console.log(`${u.nome} ${u.cognome} | crediti ${u.crediti} | scadenza attuale ${u.data_scadenza_crediti} | giorni persi da oggi alla scadenza: ${r.giorni_allenamento_persi} | scadenza corretta ${r.scadenza} | ${r.dettaglio.map((d) => d.data.slice(5)).join(",")}`);
}
