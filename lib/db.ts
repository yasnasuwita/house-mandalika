import { Pool } from "pg";
import type {
  Transaction,
  Budget,
  MaintenanceItem,
  AgendaEvent,
  LinkItem,
} from "./types";

const connectionString =
  process.env.POSTGRES_URL ||
  process.env.POSTGRES_URL_NON_POOLING ||
  process.env.DATABASE_URL;

declare global {
  // eslint-disable-next-line no-var
  var __cdmPool: Pool | undefined;
}

function getPool(): Pool {
  if (!connectionString) {
    throw new Error(
      "Tidak ada connection string database. Set env var POSTGRES_URL (lihat README setup)."
    );
  }
  if (!global.__cdmPool) {
    global.__cdmPool = new Pool({
      connectionString,
      ssl: connectionString.includes("localhost") ? false : { rejectUnauthorized: false },
      max: 5,
    });
  }
  return global.__cdmPool;
}

async function query<T = any>(text: string, params: any[] = []): Promise<T[]> {
  const pool = getPool();
  const res = await pool.query(text, params);
  return res.rows as T[];
}

let schemaReady: Promise<void> | null = null;

export function ensureSchema(): Promise<void> {
  if (!schemaReady) {
    schemaReady = (async () => {
      await query(`CREATE TABLE IF NOT EXISTS transactions (
        id SERIAL PRIMARY KEY,
        date DATE NOT NULL,
        amount NUMERIC NOT NULL,
        category TEXT NOT NULL,
        person TEXT NOT NULL,
        note TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now()
      )`);
      await query(`CREATE TABLE IF NOT EXISTS budgets (
        category TEXT PRIMARY KEY,
        amount NUMERIC NOT NULL
      )`);
      await query(`CREATE TABLE IF NOT EXISTS maintenance_items (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        object TEXT NOT NULL,
        type TEXT NOT NULL,
        last_done_date DATE,
        interval_months INTEGER,
        report_date DATE,
        status TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now()
      )`);
      await query(`CREATE TABLE IF NOT EXISTS agenda_events (
        id SERIAL PRIMARY KEY,
        title TEXT NOT NULL,
        date DATE NOT NULL,
        type TEXT NOT NULL,
        recurring_yearly BOOLEAN NOT NULL DEFAULT false,
        note TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now()
      )`);
      await query(`CREATE TABLE IF NOT EXISTS links (
        id SERIAL PRIMARY KEY,
        title TEXT NOT NULL,
        url TEXT NOT NULL,
        category TEXT NOT NULL,
        note TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now()
      )`);
    })();
  }
  return schemaReady;
}

function toDateStr(d: unknown): string {
  if (d instanceof Date) return d.toISOString().slice(0, 10);
  return String(d).slice(0, 10);
}

// ---------- Transactions ----------

export async function listTransactions(opts?: {
  from?: string;
  to?: string;
}): Promise<Transaction[]> {
  await ensureSchema();
  const rows =
    opts?.from && opts?.to
      ? await query(
          `SELECT * FROM transactions WHERE date >= $1 AND date <= $2 ORDER BY date DESC, id DESC`,
          [opts.from, opts.to]
        )
      : await query(`SELECT * FROM transactions ORDER BY date DESC, id DESC`);
  return rows.map((r: any) => ({
    ...r,
    date: toDateStr(r.date),
    amount: Number(r.amount),
  })) as Transaction[];
}

export async function createTransaction(data: {
  date: string;
  amount: number;
  category: string;
  person: string;
  note?: string | null;
}) {
  await ensureSchema();
  await query(
    `INSERT INTO transactions (date, amount, category, person, note) VALUES ($1, $2, $3, $4, $5)`,
    [data.date, data.amount, data.category, data.person, data.note ?? null]
  );
}

export async function updateTransaction(
  id: number,
  data: { date: string; amount: number; category: string; person: string; note?: string | null }
) {
  await ensureSchema();
  await query(
    `UPDATE transactions SET date = $1, amount = $2, category = $3, person = $4, note = $5 WHERE id = $6`,
    [data.date, data.amount, data.category, data.person, data.note ?? null, id]
  );
}

export async function deleteTransaction(id: number) {
  await ensureSchema();
  await query(`DELETE FROM transactions WHERE id = $1`, [id]);
}

// ---------- Budgets ----------

export async function listBudgets(): Promise<Budget[]> {
  await ensureSchema();
  const rows = await query(`SELECT * FROM budgets`);
  return rows.map((r: any) => ({ category: r.category, amount: Number(r.amount) }));
}

export async function upsertBudget(category: string, amount: number) {
  await ensureSchema();
  await query(
    `INSERT INTO budgets (category, amount) VALUES ($1, $2)
     ON CONFLICT (category) DO UPDATE SET amount = $2`,
    [category, amount]
  );
}

export async function deleteBudget(category: string) {
  await ensureSchema();
  await query(`DELETE FROM budgets WHERE category = $1`, [category]);
}

// ---------- Maintenance ----------

export async function listMaintenance(): Promise<MaintenanceItem[]> {
  await ensureSchema();
  const rows = await query(`SELECT * FROM maintenance_items ORDER BY id DESC`);
  return rows.map((r: any) => ({
    ...r,
    last_done_date: r.last_done_date ? toDateStr(r.last_done_date) : null,
    report_date: r.report_date ? toDateStr(r.report_date) : null,
    interval_months: r.interval_months !== null ? Number(r.interval_months) : null,
  })) as MaintenanceItem[];
}

export async function createMaintenance(data: {
  name: string;
  object: string;
  type: "rutin" | "adhoc";
  last_done_date?: string | null;
  interval_months?: number | null;
  report_date?: string | null;
  status?: string | null;
}) {
  await ensureSchema();
  await query(
    `INSERT INTO maintenance_items
      (name, object, type, last_done_date, interval_months, report_date, status)
     VALUES ($1, $2, $3, $4, $5, $6, $7)`,
    [
      data.name,
      data.object,
      data.type,
      data.last_done_date ?? null,
      data.interval_months ?? null,
      data.report_date ?? null,
      data.status ?? null,
    ]
  );
}

export async function updateMaintenance(
  id: number,
  data: {
    name: string;
    object: string;
    type: "rutin" | "adhoc";
    last_done_date?: string | null;
    interval_months?: number | null;
    report_date?: string | null;
    status?: string | null;
  }
) {
  await ensureSchema();
  await query(
    `UPDATE maintenance_items SET
      name = $1, object = $2, type = $3, last_done_date = $4,
      interval_months = $5, report_date = $6, status = $7
     WHERE id = $8`,
    [
      data.name,
      data.object,
      data.type,
      data.last_done_date ?? null,
      data.interval_months ?? null,
      data.report_date ?? null,
      data.status ?? null,
      id,
    ]
  );
}

export async function markMaintenanceDone(id: number, doneDate: string) {
  await ensureSchema();
  await query(`UPDATE maintenance_items SET last_done_date = $1 WHERE id = $2`, [doneDate, id]);
}

export async function deleteMaintenance(id: number) {
  await ensureSchema();
  await query(`DELETE FROM maintenance_items WHERE id = $1`, [id]);
}

// ---------- Agenda ----------

export async function listAgenda(): Promise<AgendaEvent[]> {
  await ensureSchema();
  const rows = await query(`SELECT * FROM agenda_events ORDER BY date ASC`);
  return rows.map((r: any) => ({
    ...r,
    date: toDateStr(r.date),
  })) as AgendaEvent[];
}

export async function createAgenda(data: {
  title: string;
  date: string;
  type: string;
  recurring_yearly: boolean;
  note?: string | null;
}) {
  await ensureSchema();
  await query(
    `INSERT INTO agenda_events (title, date, type, recurring_yearly, note) VALUES ($1, $2, $3, $4, $5)`,
    [data.title, data.date, data.type, data.recurring_yearly, data.note ?? null]
  );
}

export async function updateAgenda(
  id: number,
  data: { title: string; date: string; type: string; recurring_yearly: boolean; note?: string | null }
) {
  await ensureSchema();
  await query(
    `UPDATE agenda_events SET title = $1, date = $2, type = $3, recurring_yearly = $4, note = $5 WHERE id = $6`,
    [data.title, data.date, data.type, data.recurring_yearly, data.note ?? null, id]
  );
}

export async function deleteAgenda(id: number) {
  await ensureSchema();
  await query(`DELETE FROM agenda_events WHERE id = $1`, [id]);
}

// ---------- Links ----------

export async function listLinks(): Promise<LinkItem[]> {
  await ensureSchema();
  const rows = await query(`SELECT * FROM links ORDER BY category ASC, title ASC`);
  return rows as LinkItem[];
}

export async function createLink(data: {
  title: string;
  url: string;
  category: string;
  note?: string | null;
}) {
  await ensureSchema();
  await query(`INSERT INTO links (title, url, category, note) VALUES ($1, $2, $3, $4)`, [
    data.title,
    data.url,
    data.category,
    data.note ?? null,
  ]);
}

export async function updateLink(
  id: number,
  data: { title: string; url: string; category: string; note?: string | null }
) {
  await ensureSchema();
  await query(`UPDATE links SET title = $1, url = $2, category = $3, note = $4 WHERE id = $5`, [
    data.title,
    data.url,
    data.category,
    data.note ?? null,
    id,
  ]);
}

export async function deleteLink(id: number) {
  await ensureSchema();
  await query(`DELETE FROM links WHERE id = $1`, [id]);
}
