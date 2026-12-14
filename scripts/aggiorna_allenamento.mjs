#!/usr/bin/env node
/**
 * AGGIORNA ALLENAMENTO — punto unico di modifica (anti-dimenticanze)
 *
 * Modifica un campo di un esercizio in un ciclo su TUTTE le copie che l'app usa:
 *   1. demo-data.json                                  (sorgente principale)
 *   2. api/index.js                                    (bundle servito dall'app)
 *   3. data/vault/5_metodologia_allenamenti_cicli.json (Vault locale)
 *   4. Google Drive master (con --drive)               (copia cloud che ha la precedenza in produzione)
 * Poi RILEGGE ogni copia e fallisce (exit 1) se anche una sola non ha il valore nuovo.
 *
 * Uso:
 *   node scripts/aggiorna_allenamento.mjs --ciclo "Ciclo 4" --esercizio "Kneeling Transition over head press" \
 *        --campo parametri --da "4x8+8" --a "4x6+6" [--giorno "19 allenamento A"] [--drive] [--dry]
 *
 * Campi: parametri | recupero | note_tecniche | minutaggio_blocco | nome_esercizio ...
 * Nota: lo script genera_e_applica_ciclo_N.py (storico generatore) NON è gestito: se serve, aggiornarlo a mano.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const arg = (n) => { const i = args.indexOf(`--${n}`); return i >= 0 ? args[i + 1] : undefined; };
const flag = (n) => args.includes(`--${n}`);

const ciclo = arg("ciclo"), esercizio = arg("esercizio"), campo = arg("campo");
const da = arg("da"), a = arg("a"), giorno = arg("giorno");
const useDrive = flag("drive"), dry = flag("dry");
if (!ciclo || !esercizio || !campo || da === undefined || a === undefined) {
  console.error("Parametri mancanti. Servono: --ciclo --esercizio --campo --da --a");
  process.exit(2);
}

const FILES = [
  "demo-data.json",
  "api/index.js",
  "data/vault/5_metodologia_allenamenti_cicli.json",
].map((f) => path.join(ROOT, f));

const unesc = (s) => s.replace(/\\(.)/g, "$1");
const esc = (s, q) => s.replace(/\\/g, "\\\\").split(q).join("\\" + q);
const getField = (obj, name) => {
  const m = obj.match(new RegExp(`["']?${name}["']?\\s*:\\s*(?:"((?:[^"\\\\]|\\\\.)*)"|'((?:[^'\\\\]|\\\\.)*)')`));
  return m ? unesc(m[1] ?? m[2]) : null;
};

// Una riga allenamento = oggetto piatto (senza { } annidati)
const ROW = /\{[^{}]*\}/g;
function matches(obj) {
  return getField(obj, "settimana") === ciclo &&
    getField(obj, "nome_esercizio") === esercizio &&
    (!giorno || getField(obj, "giorno") === giorno);
}

function patchText(text) {
  let changed = 0, found = 0, already = 0;
  const out = text.replace(ROW, (obj) => {
    if (!matches(obj)) return obj;
    found++;
    const cur = getField(obj, campo);
    if (cur === a) { already++; return obj; }
    if (cur !== da) return obj;
    const re = new RegExp(`(["']?${campo}["']?\\s*:\\s*)(?:"((?:[^"\\\\]|\\\\.)*)"|'((?:[^'\\\\]|\\\\.)*)')`);
    const res = obj.replace(re, (_, pre, dq) => dq !== undefined ? `${pre}"${esc(a, '"')}"` : `${pre}'${esc(a, "'")}'`);
    if (res !== obj) changed++;
    return res;
  });
  return { out, changed, found, already };
}

let failures = 0;
console.log(`=== ${ciclo} | ${esercizio} | ${campo}: "${da}" -> "${a}"${giorno ? " | " + giorno : ""}${dry ? " [DRY RUN]" : ""} ===`);

for (const f of FILES) {
  const rel = path.relative(ROOT, f);
  if (!fs.existsSync(f)) { console.log(`- ${rel}: non presente, saltato`); continue; }
  const raw = fs.readFileSync(f, "utf-8");
  const { out, changed, found, already } = patchText(raw);
  console.log(`- ${rel}: righe trovate ${found}, modificate ${changed}, già aggiornate ${already}`);
  if (found === 0) { console.error(`  ❌ nessuna riga trovata in ${rel}`); failures++; continue; }
  if (!dry && changed > 0) {
    fs.writeFileSync(f, out, "utf-8");
    if (f.endsWith(".json")) JSON.parse(fs.readFileSync(f, "utf-8")); // integrità JSON
  }
}

// Verifica finale: rilettura di ogni file, ogni riga deve avere il valore nuovo
if (!dry) {
  for (const f of FILES) {
    if (!fs.existsSync(f)) continue;
    const rel = path.relative(ROOT, f);
    const rows = (fs.readFileSync(f, "utf-8").match(ROW) || []).filter(matches);
    const bad = rows.filter((r) => getField(r, campo) !== a);
    console.log(`  verifica ${rel}: ${rows.length - bad.length}/${rows.length} righe OK`);
    if (bad.length) failures++;
  }
}

// Drive master (copia cloud con precedenza in produzione)
async function driveCheck() {
  const src = fs.readFileSync(path.join(ROOT, "scripts/sync_drive_master.mjs"), "utf-8");
  const creds = new Function(`return ${src.match(/const creds = (\{[\s\S]*?\n\});/)[1]}`)();
  const crypto = await import("node:crypto");
  const b64 = (s) => Buffer.from(s).toString("base64").replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
  const now = Math.floor(Date.now() / 1000);
  const h = b64(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const c = b64(JSON.stringify({ iss: creds.client_email, scope: "https://www.googleapis.com/auth/drive", aud: creds.token_uri, exp: now + 3600, iat: now }));
  const sig = crypto.createSign("RSA-SHA256").update(`${h}.${c}`).sign(creds.private_key, "base64").replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
  const tok = (await (await fetch(creds.token_uri, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: `grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer&assertion=${h}.${c}.${sig}` })).json()).access_token;
  const id = src.match(/const fileId = "([^"]+)"/)[1];
  const db = await (await fetch(`https://www.googleapis.com/drive/v3/files/${id}?alt=media`, { headers: { Authorization: `Bearer ${tok}` } })).json();
  const rows = db.allenamenti.filter((r) => r.settimana === ciclo && r.nome_esercizio === esercizio && (!giorno || r.giorno === giorno));
  const bad = rows.filter((r) => r[campo] !== a);
  console.log(`  verifica Google Drive master: ${rows.length - bad.length}/${rows.length} righe OK`);
  return rows.length > 0 && bad.length === 0;
}

if (useDrive && !dry) {
  if (failures === 0) {
    console.log("- Sync Google Drive master...");
    execFileSync("node", ["scripts/sync_drive_master.mjs"], { cwd: ROOT, stdio: "inherit" });
    if (!(await driveCheck())) failures++;
  } else {
    console.error("⚠️ Drive NON aggiornato perché le copie locali hanno errori.");
  }
} else if (!useDrive) {
  console.log("⚠️ Drive NON aggiornato (manca --drive): in produzione la copia cloud ha la precedenza!");
}

console.log(failures === 0 ? "✅ TUTTE LE COPIE COERENTI" : `❌ ${failures} problema/i: controllare sopra`);
process.exit(failures === 0 ? 0 : 1);
