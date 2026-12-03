import { promises as fs } from "node:fs"
import path from "node:path"
import crypto from "node:crypto"
import {
  ApplicationKit,
  ApplicationKitSchema,
  CreateApplicationKitInput,
  CreateInternshipInput,
  Internship,
  InternshipSchema,
  UpdateApplicationKitInput,
  UpdateInternshipInput,
  getTodayDateString,
  suggestFollowUpDate,
} from "./types"

const DATA_DIR = path.join(process.cwd(), "data")
const DATA_FILE = path.join(DATA_DIR, "internships.json")
const KITS_FILE = path.join(DATA_DIR, "kits.json")

export function isServerReadOnly(): boolean {
  return Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME)
}

function isReadOnlyError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false
  const code = (error as { code?: string }).code
  return code === "EROFS" || code === "EACCES" || code === "EPERM"
}

async function safeReadJsonArray(filePath: string): Promise<unknown[]> {
  try {
    const raw = await fs.readFile(filePath, "utf-8")
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch (error) {
    const code = (error as { code?: string })?.code
    if (code === "ENOENT") {
      if (!isServerReadOnly()) {
        try {
          await fs.mkdir(DATA_DIR, { recursive: true })
          await fs.writeFile(filePath, JSON.stringify([], null, 2), "utf-8")
        } catch (writeErr) {
          if (!isReadOnlyError(writeErr)) throw writeErr
        }
      }
      return []
    }
    throw error
  }
}

async function ensureDataFile(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true })
  try {
    await fs.access(DATA_FILE)
  } catch {
    await fs.writeFile(DATA_FILE, JSON.stringify([], null, 2), "utf-8")
  }
}

export async function readInternships(): Promise<Internship[]> {
  const parsed = await safeReadJsonArray(DATA_FILE)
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

async function ensureKitsFile(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true })
  try {
    await fs.access(KITS_FILE)
  } catch {
    await fs.writeFile(KITS_FILE, JSON.stringify([], null, 2), "utf-8")
  }
}

export async function readKits(): Promise<ApplicationKit[]> {
  const parsed = await safeReadJsonArray(KITS_FILE)
  return parsed
    .map((item) => ApplicationKitSchema.safeParse(item))
    .filter((res): res is { success: true; data: ApplicationKit } => res.success)
    .map((res) => res.data)
}

async function writeKits(kits: ApplicationKit[]): Promise<void> {
  await ensureKitsFile()
  const tempFile = `${KITS_FILE}.${crypto.randomUUID()}.tmp`
  await fs.writeFile(tempFile, JSON.stringify(kits, null, 2), "utf-8")
  await fs.rename(tempFile, KITS_FILE)
}

export async function createKit(
  input: CreateApplicationKitInput
): Promise<ApplicationKit> {
  const kits = await readKits()
  const now = new Date().toISOString()
  const next: ApplicationKit = ApplicationKitSchema.parse({
    id: crypto.randomUUID(),
    name: input.name ?? "New Application Kit",
    targetRole: input.targetRole ?? "",
    resumeLabel: input.resumeLabel ?? "",
    resumeLink: input.resumeLink ?? "",
    portfolioLink: input.portfolioLink ?? "",
    emailSubject: input.emailSubject ?? "",
    emailBody: input.emailBody ?? "",
    coverNote: input.coverNote ?? "",
    notes: input.notes ?? "",
    createdAt: now,
    updatedAt: now,
  })
  kits.push(next)
  await writeKits(kits)
  return next
}

export async function updateKit(
  id: string,
  patch: UpdateApplicationKitInput
): Promise<ApplicationKit | null> {
  const kits = await readKits()
  const index = kits.findIndex((k) => k.id === id)
  if (index === -1) return null

  const existing = kits[index]
  const cleanPatch = Object.fromEntries(
    Object.entries(patch).filter(([, value]) => value !== undefined)
  ) as UpdateApplicationKitInput

  const updated: ApplicationKit = ApplicationKitSchema.parse({
    ...existing,
    ...cleanPatch,
    id: existing.id,
    createdAt: existing.createdAt,
    updatedAt: new Date().toISOString(),
  })

  kits[index] = updated
  await writeKits(kits)
  return updated
}

export async function deleteKit(id: string): Promise<boolean> {
  const kits = await readKits()
  const filtered = kits.filter((k) => k.id !== id)
  if (filtered.length === kits.length) return false
  await writeKits(filtered)
  return true
}
