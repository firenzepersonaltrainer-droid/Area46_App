import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..");

const VAULT_5_FILE = path.join(ROOT_DIR, "data", "vault", "5_metodologia_allenamenti_cicli.json");
const REGISTRO_PRO_FILE = path.join(ROOT_DIR, "registro_periodizzazione_pro.json");
const DEMO_DATA_FILE = path.join(ROOT_DIR, "demo-data.json");
const TMP_DATA_FILE = "/tmp/demo-data.json";

console.log("================================================================================");
console.log("🚀 APPLICAZIONE UFFICIALE CICLO 9 (MESOCICLO 3) — GUIDA SOMATICA NOUS");
console.log("   Cardio Iniziale • Balistici con Clava/Bat/Manubri • Finale Guidato con Voce e Musica");
console.log("================================================================================");

// Funzione generatrice Seduta A: 49 (round 1), 51 (round 2), 53 (round 3)
function getEserciziA(round) {
  return [
    {
      seq: "1",
      id: "243",
      nome: "vogatore",
      param: "1x5'",
      rec: '60"',
      note: "Attivazione cardio-respiratoria ed enterocezione iniziale | Cadenza costante (20-22 SPM) | Sincronizza l'espirazione sulla spinta delle gambe e l'inspirazione sul ritorno morbido del carrello. Ascolta il battito cardiaco che sale gradualmente.",
      video: "https://youtube.com/shorts/LJtEOWOPcs0?si=M8nmE_1THh0Gj20a",
    },
    {
      seq: "2",
      id: "183",
      nome: "neutral Clubbell T/S 90° e 180°",
      param: "4x8+8",
      rec: '45"',
      note: "Balistico rotazionale a 90° e 180° con clava/bat | Guida l'inerzia con il bacino, mantieni le spalle basse e morbide, espira netto al cambio di direzione | utilizzare una clava leggera per le prime volte, per abituare i polsi al movimento senza stressarli troppo",
      video: "https://youtu.be/Brwd1bxfTEM?si=z2EE4zDDtLwSDPO0",
    },
    {
      seq: "3",
      id: "167",
      nome: "Pendulum TS Single arm- 90°-180°",
      param: "3x8+8",
      rec: '45"',
      note: "Balistico oscillatorio con manubrio | Senti l'inerzia naturale dell'arto: non tirare con la forza del braccio ma asseconda il passaggio di peso tra i piedi con il respiro",
      video: "https://youtube.com/shorts/_DDKPl2z4lA",
    },
    {
      seq: "4",
      id: "107",
      nome: "underhand Sneak",
      param: '3x45"',
      rec: '60"',
      note: "Flusso Heavy Rope continuo sotto mano | Togli la rigidità dalla presa delle dita: lascia viaggiare l'onda elastica coordinata con il respiro | mobilità scapolare ed economia articolare",
      video: "https://youtu.be/9IwTU7BGQlk?si=L3vOU6YwqEIO9QMD",
    },
    {
      seq: "5",
      id: "195",
      nome: "Sitting endless rope climbing",
      param: '3x40"',
      rec: '60"',
      note: "Trazione da seduto a terra a bacino radicato | Concentrati sul ritmo regolare e sulla decompressione delle spalle",
      video: "https://youtube.com/shorts/8QVxs6WyGJs",
    },
    {
      seq: "6",
      id: "210",
      nome: "Routine mente-corpo",
      param: "1x8'",
      rec: "",
      note: "Sessione Somatica NOUS con voce guida e soave musica di sottofondo | Posizione supina a terra, gambe su box a 90° | Respirazione decompressiva toraco-pelvica (ratio 1:2) e rilascio delle tensioni parassite a mandibola e nuca",
      video: "https://youtu.be/xW3GdKQLYLE",
    },
  ];
}

// Funzione generatrice Seduta B: 50 (round 1), 52 (round 2), 54 (round 3)
function getEserciziB(round) {
  return [
    {
      seq: "1",
      id: "013",
      nome: "camminata in salita",
      param: "1x5'",
      rec: '60"',
      note: "Attivazione cardio-respiratoria e radicamento podalico | Passo ritmico e costante in salita | Senti la pressione uniforme su tutta la pianta del piede ad ogni passo e sincronizza il respiro nasale",
      video: "https://youtube.com/shorts/7n-hAJAXoYU",
    },
    {
      seq: "2",
      id: "158",
      nome: "Bat around the head 90° e 180°",
      param: '3 X 45"',
      rec: '45"',
      note: "Rotazione a spirale continua attorno al capo a 90° e 180° | utilizzare una clava leggera per le prime volte, per abituare i polsi al movimento senza stressarli troppo | Lascia scorrere il movimento senza irrigidire il collo",
      video: "https://youtu.be/INNpiEJL9As?si=7-xSjR1LJL__jzU8",
    },
    {
      seq: "3",
      id: "180",
      nome: "single Dumbbell Pendulum lunge",
      param: "3x6+6",
      rec: '45"',
      note: "Affondo dinamico con pendolo manubrio | (se il movimento è incerto non tenere conto dell’RPE indicato, concentrati sugli aspetti tecnici e sul ritmo del passo)",
      video: "https://youtube.com/shorts/ephpBy9kGuc",
    },
    {
      seq: "4",
      id: "242",
      nome: "Underhand/Overhand Matador Transitions",
      param: "1x5'",
      rec: '60"',
      note: "Heavy Rope flow, coordinazione scapolo-omerale, destrezza e rotazione su piano traverso | Cerca il minimo sforzo muscolare per mantenere la massima velocità e fluidità dell'onda",
      video: "https://www.youtube.com/watch?v=4k2O1hameP0",
    },
    {
      seq: "5",
      id: "089",
      nome: "Deadbug",
      param: "3x15-20",
      rec: '45"',
      note: "Anti-estensione lombare e stabilità | Espira mentre allontani gli arti, mantieni la schiena rilassata e aderente al suolo",
      video: "https://youtu.be/b4InDUstH8Y?si=NP68qp2ACf_YIo2-",
    },
    {
      seq: "6",
      id: "210",
      nome: "Routine mente-corpo",
      param: "1x8'",
      rec: "",
      note: "Sessione Somatica NOUS con voce guida e soave musica di sottofondo | Posizione seduta o supina rilassata | 5 cicli di doppio inspiro nasale (Sospiro Fisiologico) seguiti da respirazione quadrata (4-4-4-4) per la regolazione neurovegetativa",
      video: "https://youtu.be/xW3GdKQLYLE",
    },
  ];
}

// 1. CARICAMENTO E AGGIORNAMENTO VAULT 5
const vault5 = JSON.parse(fs.readFileSync(VAULT_5_FILE, "utf-8"));
let allenamenti = vault5.allenamenti || [];

// Idempotenza: rimuovi eventuali righe già presenti di Ciclo 9
allenamenti = allenamenti.filter((r) => r.settimana !== "Ciclo 9");

let nextId = allenamenti.reduce((max, r) => Math.max(max, Number(r.id) || 0), 0) + 1;

const plan = [
  { num: 49, tipo: "A", round: 1 },
  { num: 50, tipo: "B", round: 1 },
  { num: 51, tipo: "A", round: 2 },
  { num: 52, tipo: "B", round: 2 },
  { num: 53, tipo: "A", round: 3 },
  { num: 54, tipo: "B", round: 3 },
];

let nuoveRighe = 0;
const ciclo9Rows = [];

for (const s of plan) {
  const giornoStr = `${s.num} allenamento ${s.tipo}`;
  const list = s.tipo === "A" ? getEserciziA(s.round) : getEserciziB(s.round);

  for (const ex of list) {
    const row = {
      id: nextId++,
      livello: "PRO",
      settimana: "Ciclo 9",
      giorno: giornoStr,
      sequenza: ex.seq,
      id_esercizio: String(ex.id).padStart(3, "0"),
      nome_esercizio: ex.nome,
      parametri: ex.param,
      recupero: ex.rec,
      minutaggio_blocco: "",
      note_tecniche: ex.note,
      link_video: ex.video,
      data_pubblicazione: null,
    };
    allenamenti.push(row);
    ciclo9Rows.push(row);
    nuoveRighe++;
  }
}

vault5.allenamenti = allenamenti;
fs.writeFileSync(VAULT_5_FILE, JSON.stringify(vault5, null, 2), "utf-8");
console.log(`✅ Vault 5 aggiornato con successo: ${nuoveRighe} righe per il Ciclo 9.`);

// 2. AGGIORNAMENTO DEMO-DATA.JSON
if (fs.existsSync(DEMO_DATA_FILE)) {
  const demoData = JSON.parse(fs.readFileSync(DEMO_DATA_FILE, "utf-8"));
  let demoAllenamenti = (demoData.allenamenti || []).filter((r) => r.settimana !== "Ciclo 9");
  demoAllenamenti.push(...ciclo9Rows);
  demoData.allenamenti = demoAllenamenti;
  fs.writeFileSync(DEMO_DATA_FILE, JSON.stringify(demoData, null, 2), "utf-8");
  console.log(`✅ demo-data.json sincronizzato con le ${nuoveRighe} righe del Ciclo 9.`);
}

// Pulizia TMP_DATA_FILE per garantire che il runtime locale ricarichi il nuovo ciclo
if (fs.existsSync(TMP_DATA_FILE)) {
  try {
    const tmpData = JSON.parse(fs.readFileSync(TMP_DATA_FILE, "utf-8"));
    let tmpAllenamenti = (tmpData.allenamenti || []).filter((r) => r.settimana !== "Ciclo 9");
    tmpAllenamenti.push(...ciclo9Rows);
    tmpData.allenamenti = tmpAllenamenti;
    fs.writeFileSync(TMP_DATA_FILE, JSON.stringify(tmpData, null, 2), "utf-8");
    console.log(`✅ ${TMP_DATA_FILE} aggiornato per il runtime locale attivo.`);
  } catch (e) {
    console.warn("Avviso TMP_DATA_FILE:", e.message);
  }
}

// 3. AGGIORNAMENTO REGISTRO PERIODIZZAZIONE PRO
if (fs.existsSync(REGISTRO_PRO_FILE)) {
  const reg = JSON.parse(fs.readFileSync(REGISTRO_PRO_FILE, "utf-8"));
  reg.ciclo_attivo_da_pianificare = "Ciclo 9 (Mesociclo 3 - Scarico Mod. B - Somatico NOUS)";
  reg.mesociclo_attuale = "Mesociclo 3 (Cicli 7, 8, 9) - IN CORSO (Fase Finale Scarico)";
  if (!reg.storico_cicli) reg.storico_cicli = {};
  reg.storico_cicli["Ciclo 9"] = {
    status: "attivo / programmato",
    sessioni: 6,
    focus: "Chiusura Mesociclo 3 (Scarico Mod. B - NOUS Somatico): Cardio iniziale (Vogatore 5' in A; Camminata in salita 5' in B), Balistici e rotazionali (Neutral Clubbell 4x8+8, Pendulum TS manubrio 3x8+8, Bat around the head 3x45\", Dumbbell Pendulum lunge 3x6+6), Heavy Rope flussi (Underhand Sneak 3x45\" e Matador Transitions 1x5'), Endless Rope da seduto e Deadbug, Finale guidato NOUS (8 minuti con voce calma e soave musica ambient: Respirazione Decompressiva 3D in A, Sospiro Fisiologico e Box Breathing in B)",
  };

  const c9_used_ids = [
    "243", "183", "167", "107", "195", "210",
    "013", "158", "180", "242", "089"
  ].map((id) => String(parseInt(id, 10)));

  for (const ex of reg.esercizi || []) {
    const eid = String(parseInt(ex.id, 10));
    if (c9_used_ids.includes(eid)) {
      ex.usage_count = (ex.usage_count || 0) + 1;
      ex.last_cycle_used = "Ciclo 9";
    }
  }

  const usati = (reg.esercizi || []).filter((e) => (e.usage_count || 0) > 0).length;
  reg.esercizi_utilizzati = usati;
  fs.writeFileSync(REGISTRO_PRO_FILE, JSON.stringify(reg, null, 2), "utf-8");
  console.log(`✅ Registro Periodizzazione PRO aggiornato: ${usati}/164 esercizi PRO sperimentati.`);
}

console.log("================================================================================");
console.log("🎯 CICLO 9 APPLICATO CON SUCCESSO NEL SISTEMA");
console.log("================================================================================");
