import { z } from "zod"

export const INTERNSHIP_STATUSES = [
  "To Apply",
  "Applied",
  "Follow-up Sent",
  "Interviewing",
  "Technical / Exam",
  "Offer",
  "Rejected",
  "Ghosted",
] as const

export type InternshipStatus = (typeof INTERNSHIP_STATUSES)[number]

export const CLOSED_STATUSES: ReadonlySet<InternshipStatus> = new Set([
  "Offer",
  "Rejected",
  "Ghosted",
])

export const InternshipSchema = z.object({
  id: z.string().min(1),
  company: z.string().default(""),
  role: z.string().default(""),
  status: z.enum(INTERNSHIP_STATUSES).default("Applied"),
  dateSent: z.string().default(""),
  followUpDate: z.string().default(""),
  contact: z.string().default(""),
  applicationLink: z.string().default(""),
  notes: z.string().default(""),
  createdAt: z.string().default(() => new Date().toISOString()),
  updatedAt: z.string().default(() => new Date().toISOString()),
})

export const CreateInternshipSchema = z.object({
  company: z.string().optional().default(""),
  role: z.string().optional().default(""),
  status: z.enum(INTERNSHIP_STATUSES).optional().default("Applied"),
  dateSent: z.string().optional().default(""),
  followUpDate: z.string().optional().default(""),
  contact: z.string().optional().default(""),
  applicationLink: z.string().optional().default(""),
  notes: z.string().optional().default(""),
})

export const UpdateInternshipSchema = z.object({
  company: z.string().optional(),
  role: z.string().optional(),
  status: z.enum(INTERNSHIP_STATUSES).optional(),
  dateSent: z.string().optional(),
  followUpDate: z.string().optional(),
  contact: z.string().optional(),
  applicationLink: z.string().optional(),
  notes: z.string().optional(),
})

export type Internship = z.infer<typeof InternshipSchema>
export type CreateInternshipInput = z.infer<typeof CreateInternshipSchema>
export type UpdateInternshipInput = z.infer<typeof UpdateInternshipSchema>

export const ApplicationKitSchema = z.object({
  id: z.string().min(1),
  name: z.string().default(""),
  targetRole: z.string().default(""),
  resumeLabel: z.string().default(""),
  resumeLink: z.string().default(""),
  portfolioLink: z.string().default(""),
  emailSubject: z.string().default(""),
  emailBody: z.string().default(""),
  coverNote: z.string().default(""),
  notes: z.string().default(""),
  createdAt: z.string().default(() => new Date().toISOString()),
  updatedAt: z.string().default(() => new Date().toISOString()),
})

export const CreateApplicationKitSchema = z.object({
  name: z.string().optional().default("New Application Kit"),
  targetRole: z.string().optional().default(""),
  resumeLabel: z.string().optional().default(""),
  resumeLink: z.string().optional().default(""),
  portfolioLink: z.string().optional().default(""),
  emailSubject: z.string().optional().default(""),
  emailBody: z.string().optional().default(""),
  coverNote: z.string().optional().default(""),
  notes: z.string().optional().default(""),
})

export const UpdateApplicationKitSchema = z.object({
  name: z.string().optional(),
  targetRole: z.string().optional(),
  resumeLabel: z.string().optional(),
  resumeLink: z.string().optional(),
  portfolioLink: z.string().optional(),
  emailSubject: z.string().optional(),
  emailBody: z.string().optional(),
  coverNote: z.string().optional(),
  notes: z.string().optional(),
})

export type ApplicationKit = z.infer<typeof ApplicationKitSchema>
export type CreateApplicationKitInput = z.input<typeof CreateApplicationKitSchema>
export type UpdateApplicationKitInput = z.infer<typeof UpdateApplicationKitSchema>

export type EditableColumnKey =
  | "company"
  | "role"
  | "status"
  | "dateSent"
  | "followUpDate"
  | "contact"
  | "applicationLink"
  | "notes"

export type ColumnKey = EditableColumnKey | "followUpState"

export interface SheetColumn {
  letter: string
  key: ColumnKey
  label: string
  width: number
  editable: boolean
  type: "text" | "status" | "date" | "computed" | "link"
}

export const SHEET_COLUMNS: SheetColumn[] = [
  { letter: "A", key: "company", label: "Company", width: 200, editable: true, type: "text" },
  { letter: "B", key: "role", label: "Role / Position", width: 210, editable: true, type: "text" },
  { letter: "C", key: "status", label: "Status", width: 155, editable: true, type: "status" },
  { letter: "D", key: "dateSent", label: "Date Sent", width: 135, editable: true, type: "date" },
  { letter: "E", key: "followUpDate", label: "Follow-Up Date", width: 145, editable: true, type: "date" },
  { letter: "F", key: "followUpState", label: "Follow-Up", width: 130, editable: false, type: "computed" },
  { letter: "G", key: "contact", label: "Contact / Email", width: 195, editable: true, type: "text" },
  { letter: "H", key: "applicationLink", label: "Link", width: 170, editable: true, type: "link" },
  { letter: "I", key: "notes", label: "Notes", width: 260, editable: true, type: "text" },
]

export const STATUS_STYLES: Record<
  InternshipStatus,
  { bg: string; text: string; dot: string }
> = {
  "To Apply": {
    bg: "bg-slate-100 dark:bg-slate-800/80",
    text: "text-slate-700 dark:text-slate-300",
    dot: "bg-slate-400",
  },
  Applied: {
    bg: "bg-blue-50 dark:bg-blue-950/60",
    text: "text-blue-700 dark:text-blue-300",
    dot: "bg-blue-500",
  },
  "Follow-up Sent": {
    bg: "bg-amber-50 dark:bg-amber-950/60",
    text: "text-amber-700 dark:text-amber-300",
    dot: "bg-amber-500",
  },
  Interviewing: {
    bg: "bg-violet-50 dark:bg-violet-950/60",
    text: "text-violet-700 dark:text-violet-300",
    dot: "bg-violet-500",
  },
  "Technical / Exam": {
    bg: "bg-cyan-50 dark:bg-cyan-950/60",
    text: "text-cyan-700 dark:text-cyan-300",
    dot: "bg-cyan-500",
  },
  Offer: {
    bg: "bg-emerald-50 dark:bg-emerald-950/60",
    text: "text-emerald-700 dark:text-emerald-300",
    dot: "bg-emerald-500",
  },
  Rejected: {
    bg: "bg-rose-50 dark:bg-rose-950/60",
    text: "text-rose-700 dark:text-rose-300",
    dot: "bg-rose-500",
  },
  Ghosted: {
    bg: "bg-zinc-100 dark:bg-zinc-800/80",
    text: "text-zinc-600 dark:text-zinc-400",
    dot: "bg-zinc-400",
  },
}

export const LOCATION_FILTERS = [
  { value: "ALL", label: "All Locations" },
  { value: "BICOL", label: "All Bicol" },
  { value: "NAGA", label: "Naga City & CamSur" },
  { value: "LEGAZPI", label: "Legazpi City & Albay" },
  { value: "IRIGA", label: "Iriga City" },
  { value: "MANILA", label: "Metro Manila" },
  { value: "CEBU", label: "Cebu" },
  { value: "CLARK", label: "Clark / Pampanga" },
  { value: "REMOTE", label: "Remote / Hybrid" },
] as const

export type LocationFilter = (typeof LOCATION_FILTERS)[number]["value"]

export function extractLocationText(notes: string): string {
  const match = /^\[[^\]]+\]\s*([^—|]+)/.exec(notes.trim())
  return (match ? match[1] : notes).toLowerCase()
}

export function matchesLocationFilter(
  row: Pick<Internship, "notes" | "company">,
  filter: LocationFilter
): boolean {
  if (filter === "ALL") return true
  const loc = `${extractLocationText(row.notes)} ${row.company.toLowerCase()}`

  const isNaga =
    loc.includes("naga") ||
    loc.includes("pili") ||
    loc.includes("pamplona") ||
    loc.includes("caramoan") ||
    (loc.includes("camarines sur") && !loc.includes("iriga"))
  const isLegazpi =
    loc.includes("legazpi") ||
    loc.includes("albay") ||
    loc.includes("daraga") ||
    loc.includes("guinobatan") ||
    loc.includes("tiwi")
  const isIriga = loc.includes("iriga")

  switch (filter) {
    case "NAGA":
      return isNaga
    case "LEGAZPI":
      return isLegazpi
    case "IRIGA":
      return isIriga
    case "BICOL":
      return isNaga || isLegazpi || isIriga || loc.includes("bicol")
    case "MANILA":
      return /manila|makati|taguig|bgc|pasig|quezon city|mandaluyong|muntinlupa|alabang|para[nñ]aque|san juan|ortigas/.test(
        loc
      )
    case "CEBU":
      return loc.includes("cebu")
    case "CLARK":
      return loc.includes("clark") || loc.includes("pampanga")
    case "REMOTE":
      return loc.includes("remote") || loc.includes("hybrid")
    default:
      return true
  }
}

export type FollowUpState = "overdue" | "due_today" | "upcoming" | "closed" | "none"

export function getTodayDateString(): string {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, "0")
  const day = String(now.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

export function suggestFollowUpDate(dateSent: string, daysOffset = 7): string {
  if (!dateSent) return ""
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateSent)
  if (!match) return ""
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
  date.setDate(date.getDate() + daysOffset)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

export function getFollowUpState(
  followUpDate: string,
  status: InternshipStatus,
  todayStr = getTodayDateString()
): FollowUpState {
  if (CLOSED_STATUSES.has(status)) return "closed"
  if (!followUpDate) return "none"
  if (followUpDate < todayStr) return "overdue"
  if (followUpDate === todayStr) return "due_today"
  return "upcoming"
}

export function getFollowUpLabel(
  followUpDate: string,
  status: InternshipStatus,
  todayStr = getTodayDateString()
): string {
  const state = getFollowUpState(followUpDate, status, todayStr)
  if (state === "closed") return "Closed"
  if (state === "none") return "—"
  if (state === "due_today") return "Due today"

  const target = new Date(`${followUpDate}T00:00:00`)
  const today = new Date(`${todayStr}T00:00:00`)
  const diffDays = Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))

  if (state === "overdue") {
    const abs = Math.abs(diffDays)
    return abs === 1 ? "1d overdue" : `${abs}d overdue`
  }
  return diffDays === 1 ? "In 1d" : `In ${diffDays}d`
}
