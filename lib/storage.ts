import { promises as fs } from "node:fs"
import path from "node:path"
import crypto from "node:crypto"
import {
  CreateInternshipInput,
  Internship,
  InternshipSchema,
  UpdateInternshipInput,
  getTodayDateString,
  suggestFollowUpDate,
} from "./types"

const DATA_DIR = path.join(process.cwd(), "data")
const DATA_FILE = path.join(DATA_DIR, "internships.json")

async function ensureDataFile(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true })
  try {
    await fs.access(DATA_FILE)
  } catch {
    await fs.writeFile(DATA_FILE, JSON.stringify([], null, 2), "utf-8")
  }
}

export async function readInternships(): Promise<Internship[]> {
  await ensureDataFile()
  const raw = await fs.readFile(DATA_FILE, "utf-8")
  const parsed = JSON.parse(raw)
  if (!Array.isArray(parsed)) return []
  return parsed
    .map((item) => InternshipSchema.safeParse(item))
    .filter((res): res is { success: true; data: Internship } => res.success)
    .map((res) => res.data)
}

async function writeInternships(rows: Internship[]): Promise<void> {
  await ensureDataFile()
  const tempFile = `${DATA_FILE}.${crypto.randomUUID()}.tmp`
  await fs.writeFile(tempFile, JSON.stringify(rows, null, 2), "utf-8")
  await fs.rename(tempFile, DATA_FILE)
}

export async function createInternship(
  input: CreateInternshipInput
): Promise<Internship> {
  const rows = await readInternships()
  const now = new Date().toISOString()
  const dateSent =
    input.dateSent !== undefined
      ? input.dateSent
      : input.status === "Applied"
        ? getTodayDateString()
        : ""
  const followUpDate =
    input.followUpDate ||
    (dateSent && input.status !== "To Apply" ? suggestFollowUpDate(dateSent, 7) : "")

  const next: Internship = InternshipSchema.parse({
    id: crypto.randomUUID(),
    company: input.company ?? "",
    role: input.role ?? "",
    status: input.status ?? "Applied",
    dateSent,
    followUpDate,
    contact: input.contact ?? "",
    applicationLink: input.applicationLink ?? "",
    notes: input.notes ?? "",
    createdAt: now,
    updatedAt: now,
  })

  rows.push(next)
  await writeInternships(rows)
  return next
}

export async function updateInternship(
  id: string,
  patch: UpdateInternshipInput
): Promise<Internship | null> {
  const rows = await readInternships()
  const index = rows.findIndex((r) => r.id === id)
  if (index === -1) return null

  const existing = rows[index]
  const cleanPatch = Object.fromEntries(
    Object.entries(patch).filter(([, value]) => value !== undefined)
  ) as UpdateInternshipInput
  const updated: Internship = InternshipSchema.parse({
    ...existing,
    ...cleanPatch,
    id: existing.id,
    createdAt: existing.createdAt,
    updatedAt: new Date().toISOString(),
  })

  rows[index] = updated
  await writeInternships(rows)
  return updated
}

export async function deleteInternship(id: string): Promise<boolean> {
  const rows = await readInternships()
  const filtered = rows.filter((r) => r.id !== id)
  if (filtered.length === rows.length) return false
  await writeInternships(filtered)
  return true
}

export async function deleteInternshipsBulk(ids: string[]): Promise<number> {
  const idSet = new Set(ids)
  const rows = await readInternships()
  const filtered = rows.filter((r) => !idSet.has(r.id))
  const deletedCount = rows.length - filtered.length
  if (deletedCount > 0) {
    await writeInternships(filtered)
  }
  return deletedCount
}
