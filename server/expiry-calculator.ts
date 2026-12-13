/**
 * Calcolatore unico della scadenza dei pacchetti.
 *
 * Regola: scadenza base = inizio + giorni di validità.
 * Ogni giorno di ALLENAMENTO perso (chiusura del Coach o festività nazionale
 * che cade in un giorno in cui si allena) sposta la scadenza avanti di UN
 * giorno di allenamento (si saltano i giorni senza allenamento).
 * I giorni senza allenamento (es. martedì, giovedì, weekend) non danno proroga.
 * I giorni di allenamento vengono letti dalle regole di palinsesto, quindi se in
 * futuro si aggiungono altri giorni il calcolo si adegua da solo.
 */

const DAY_MS = 86400000;

function toUtc(dateStr: string): Date {
  return new Date(dateStr.slice(0, 10) + "T00:00:00Z");
}
function fmt(d: Date): string {
  return d.toISOString().slice(0, 10);
}
function addDays(d: Date, n: number): Date {
  return new Date(d.getTime() + n * DAY_MS);
}

/** Pasqua (algoritmo di Meeus/Jones/Butcher) */
function easterSunday(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(Date.UTC(year, month - 1, day));
}

/** Festività nazionali italiane (+ Lunedì dell'Angelo) di un anno */
export function festivitaNazionali(year: number): Record<string, string> {
  const p = (m: number, d: number) => fmt(new Date(Date.UTC(year, m - 1, d)));
  const pasquetta = fmt(addDays(easterSunday(year), 1));
  return {
    [p(1, 1)]: "Capodanno",
    [p(1, 6)]: "Epifania",
    [pasquetta]: "Lunedì dell'Angelo",
    [p(4, 25)]: "Festa della Liberazione",
    [p(5, 1)]: "Festa dei Lavoratori",
    [p(6, 2)]: "Festa della Repubblica",
    [p(8, 15)]: "Ferragosto",
    [p(11, 1)]: "Ognissanti",
    [p(12, 8)]: "Immacolata Concezione",
    [p(12, 25)]: "Natale",
    [p(12, 26)]: "Santo Stefano",
  };
}

export interface ExpiryDbLike {
  eccezioni_calendario?: any[];
  regole_palinsesto?: any[];
}

export interface ExpiryResult {
  scadenza: string;
  scadenza_base: string;
  giorni_allenamento_persi: number;
  dettaglio: { data: string; motivo: string }[];
}

function weekdaysFor(dateStr: string, rules: any[]): number[] {
  const active = rules.filter((r) => r && r.attiva !== false && Array.isArray(r.giorni_settimana));
  const covering = active.filter(
    (r) => (!r.data_inizio || r.data_inizio <= dateStr) && (!r.data_fine || r.data_fine >= dateStr)
  );
  const pool = covering.length ? covering : active;
  const set = new Set<number>();
  pool.forEach((r) => r.giorni_settimana.forEach((g: number) => set.add(Number(g))));
  return set.size ? Array.from(set) : [1, 3, 5];
}

export function calcolaScadenzaPacchetto(
  db: ExpiryDbLike,
  dataInizio: string,
  giorniValidita: number
): ExpiryResult {
  const rules = db.regole_palinsesto || [];
  const chiusure = new Map<string, string>();
  (db.eccezioni_calendario || []).forEach((e: any) => {
    if (e && e.tipo === "chiusura_giornata" && e.data) {
      chiusure.set(String(e.data).slice(0, 10), e.motivo || "Chiusura studio");
    }
  });
  const festCache = new Map<number, Record<string, string>>();
  const festivita = (dateStr: string): string | null => {
    const y = Number(dateStr.slice(0, 4));
    if (!festCache.has(y)) festCache.set(y, festivitaNazionali(y));
    return festCache.get(y)![dateStr] || null;
  };

  const isTrainingDay = (d: Date) => weekdaysFor(fmt(d), rules).includes(d.getUTCDay());
  const lostReason = (d: Date): string | null => {
    const s = fmt(d);
    return chiusure.get(s) || festivita(s);
  };

  const start = toUtc(dataInizio);
  const base = addDays(start, giorniValidita);
  let end = base;
  const dettaglio: { data: string; motivo: string }[] = [];

  let cursor = new Date(start);
  let guard = 0;
  while (cursor.getTime() <= end.getTime() && guard < 2000) {
    guard++;
    const reason = lostReason(cursor);
    if (reason && isTrainingDay(cursor)) {
      dettaglio.push({ data: fmt(cursor), motivo: reason });
      // avanza di un giorno di allenamento utile (non perso)
      let next = addDays(end, 1);
      let g2 = 0;
      while ((!isTrainingDay(next) || lostReason(next)) && g2 < 400) {
        next = addDays(next, 1);
        g2++;
      }
      end = next;
    }
    cursor = addDays(cursor, 1);
  }

  return {
    scadenza: fmt(end),
    scadenza_base: fmt(base),
    giorni_allenamento_persi: dettaglio.length,
    dettaglio,
  };
}
