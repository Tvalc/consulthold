import { randomUUID } from "crypto";
import { promises as fs } from "fs";
import path from "path";
import type { Consult } from "./types";

/**
 * Local: JSON file under .data/
 * Vercel / serverless: in-memory (fine for live demos; resets on cold starts)
 */
const useMemory =
  Boolean(process.env.VERCEL) || process.env.CONSULTHOLD_MEMORY === "1";

const DATA_DIR = path.join(process.cwd(), ".data");
const CONSULTS_FILE = path.join(DATA_DIR, "consults.json");

type GlobalConsults = typeof globalThis & { __consultholdConsults?: Consult[] };

function memoryConsults(): Consult[] {
  const g = globalThis as GlobalConsults;
  if (!g.__consultholdConsults) g.__consultholdConsults = [];
  return g.__consultholdConsults;
}

async function ensureStore() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(CONSULTS_FILE);
  } catch {
    await fs.writeFile(CONSULTS_FILE, "[]", "utf8");
  }
}

async function readAll(): Promise<Consult[]> {
  if (useMemory) return memoryConsults();
  await ensureStore();
  const raw = await fs.readFile(CONSULTS_FILE, "utf8");
  return JSON.parse(raw) as Consult[];
}

async function writeAll(consults: Consult[]) {
  if (useMemory) {
    (globalThis as GlobalConsults).__consultholdConsults = consults;
    return;
  }
  await ensureStore();
  await fs.writeFile(CONSULTS_FILE, JSON.stringify(consults, null, 2), "utf8");
}

export async function createConsult(
  input: Omit<Consult, "id" | "status" | "createdAt">,
): Promise<Consult> {
  const consults = await readAll();
  const consult: Consult = {
    ...input,
    id: randomUUID(),
    status: "pending_fee",
    createdAt: new Date().toISOString(),
  };
  consults.unshift(consult);
  await writeAll(consults);
  return consult;
}

export async function getConsult(id: string): Promise<Consult | undefined> {
  const consults = await readAll();
  return consults.find((c) => c.id === id);
}

export async function updateConsult(
  id: string,
  patch: Partial<Consult>,
): Promise<Consult | undefined> {
  const consults = await readAll();
  const idx = consults.findIndex((c) => c.id === id);
  if (idx === -1) return undefined;
  consults[idx] = { ...consults[idx], ...patch };
  await writeAll(consults);
  return consults[idx];
}

export async function listConsultsByAttorney(
  slug: string,
): Promise<Consult[]> {
  const consults = await readAll();
  return consults.filter((c) => c.attorneySlug === slug);
}
