"use client"

import { useMemo, useState } from "react"
import {
  Check,
  Copy,
  ExternalLink,
  FileText,
  Mail,
  Plus,
  Save,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  ApplicationKit,
  CreateApplicationKitInput,
  Internship,
  UpdateApplicationKitInput,
} from "@/lib/types"
import { cn } from "@/lib/utils"

interface TemplatesViewProps {
  kits: ApplicationKit[]
  rows: Internship[]
  onCreateKit: (input?: CreateApplicationKitInput) => Promise<ApplicationKit | null>
  onUpdateKit: (id: string, patch: UpdateApplicationKitInput) => Promise<void>
  onDeleteKit: (id: string) => Promise<void>
  onMarkApplied: (rowId: string) => Promise<void>
}

function applyPlaceholders(
  template: string,
  company: string,
  role: string,
  contact: string
): string {
  return template
    .replace(/\{\{\s*company\s*\}\}/gi, company || "[Company]")
    .replace(/\{\{\s*role\s*\}\}/gi, role || "[Role]")
    .replace(/\{\{\s*contact\s*\}\}/gi, contact || "[Contact]")
}

function extractEmail(contact: string): string {
  const match = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.exec(contact)
  return match ? match[0] : ""
}

const STARTER_KIT: CreateApplicationKitInput = {
  name: "Full-Stack / Software Intern Kit",
  targetRole: "Full-Stack / Software Engineer Intern",
  resumeLabel: "Patrick_Kurt_Villamer_Resume.pdf",
  resumeLink: "",
  portfolioLink: "",
  emailSubject: "OJT / Internship Application — {{role}} at {{company}}",
  emailBody: `Dear Hiring Team at {{company}},

I hope you are doing well. I am writing to express my interest in applying for the {{role}} internship position at {{company}}.

I am a Computer Science / IT student experienced in building full-stack web applications using Next.js, TypeScript, React, Node.js, and PostgreSQL, as well as automating workflows and testing. I would welcome the opportunity to contribute to your engineering team for my On-the-Job Training (OJT).

I have attached my resume for your review. Thank you for your time and consideration!

Best regards,
Patrick Kurt Villamer`,
  coverNote:
    "Hi! I'm Patrick Kurt Villamer, applying for the {{role}} OJT/internship at {{company}}. I build full-stack TypeScript/Next.js/PostgreSQL apps and would love to contribute to your team.",
  notes: "Use for Full-Stack, Backend, or Frontend software engineering roles.",
}

export function TemplatesView({
  kits,
  rows,
  onCreateKit,
  onUpdateKit,
  onDeleteKit,
  onMarkApplied,
}: TemplatesViewProps) {
  const [selectedKitId, setSelectedKitId] = useState<string | null>(
    kits[0]?.id ?? null
  )
  const [kitSearch, setKitSearch] = useState("")
  const [selectedRowId, setSelectedRowId] = useState<string>(() => {
    const firstToApply = rows.find((r) => r.status === "To Apply")
    return firstToApply?.id ?? rows[0]?.id ?? ""
  })
  const [copiedKey, setCopiedKey] = useState<string | null>(null)
  const [drafts, setDrafts] = useState<Record<string, UpdateApplicationKitInput>>({})
  const [mobilePane, setMobilePane] = useState<"editor" | "preview">("preview")

  const activeKit = useMemo(() => {
    return kits.find((k) => k.id === selectedKitId) ?? kits[0] ?? null
  }, [kits, selectedKitId])

  const activeDraft: ApplicationKit | null = useMemo(() => {
    if (!activeKit) return null
    const patch = drafts[activeKit.id]
    if (!patch) return activeKit
    return { ...activeKit, ...patch }
  }, [activeKit, drafts])

  const isDirty = useMemo(() => {
    if (!activeKit) return false
    const patch = drafts[activeKit.id]
    if (!patch) return false
    return Object.entries(patch).some(
      ([k, v]) => v !== undefined && v !== activeKit[k as keyof ApplicationKit]
    )
  }, [activeKit, drafts])

  const filteredKits = useMemo(() => {
    const q = kitSearch.trim().toLowerCase()
    if (!q) return kits
    return kits.filter((k) =>
      [k.name, k.targetRole, k.resumeLabel, k.notes]
        .join(" ")
        .toLowerCase()
        .includes(q)
    )
  }, [kits, kitSearch])

  const sortedRows = useMemo(() => {
    return [...rows].sort((a, b) => {
      if (a.status === "To Apply" && b.status !== "To Apply") return -1
      if (a.status !== "To Apply" && b.status === "To Apply") return 1
      return a.company.localeCompare(b.company)
    })
  }, [rows])

  const selectedRow = useMemo(
    () => rows.find((r) => r.id === selectedRowId) ?? null,
    [rows, selectedRowId]
  )

  const renderedSubject = useMemo(() => {
    if (!activeDraft) return ""
    return applyPlaceholders(
      activeDraft.emailSubject,
      selectedRow?.company ?? "",
      selectedRow?.role ?? activeDraft.targetRole,
      selectedRow?.contact ?? ""
    )
  }, [activeDraft, selectedRow])

  const renderedBody = useMemo(() => {
    if (!activeDraft) return ""
    return applyPlaceholders(
      activeDraft.emailBody,
      selectedRow?.company ?? "",
      selectedRow?.role ?? activeDraft.targetRole,
      selectedRow?.contact ?? ""
    )
  }, [activeDraft, selectedRow])

  const renderedCoverNote = useMemo(() => {
    if (!activeDraft) return ""
    return applyPlaceholders(
      activeDraft.coverNote,
      selectedRow?.company ?? "",
      selectedRow?.role ?? activeDraft.targetRole,
      selectedRow?.contact ?? ""
    )
  }, [activeDraft, selectedRow])

  function updateField(field: keyof UpdateApplicationKitInput, value: string) {
    if (!activeKit) return
    setDrafts((prev) => ({
      ...prev,
      [activeKit.id]: {
        ...(prev[activeKit.id] ?? {}),
        [field]: value,
      },
    }))
  }

  async function handleSave() {
    if (!activeKit) return
    const patch = drafts[activeKit.id]
    if (!patch) return
    await onUpdateKit(activeKit.id, patch)
    setDrafts((prev) => {
      const next = { ...prev }
      delete next[activeKit.id]
      return next
    })
  }

  async function handleNewKit(starter = false) {
    const created = await onCreateKit(
      starter
        ? STARTER_KIT
        : {
            name: `Application Kit ${kits.length + 1}`,
          }
    )
    if (created) {
      setSelectedKitId(created.id)
    }
  }

  async function handleDuplicateKit() {
    if (!activeDraft) return
    const created = await onCreateKit({
      name: `${activeDraft.name || "Kit"} (Copy)`,
      targetRole: activeDraft.targetRole,
      resumeLabel: activeDraft.resumeLabel,
      resumeLink: activeDraft.resumeLink,
      portfolioLink: activeDraft.portfolioLink,
      emailSubject: activeDraft.emailSubject,
      emailBody: activeDraft.emailBody,
      coverNote: activeDraft.coverNote,
      notes: activeDraft.notes,
    })
    if (created) {
      setSelectedKitId(created.id)
    }
  }

  async function handleCopy(key: string, text: string) {
    if (!text) return
    await navigator.clipboard.writeText(text)
    setCopiedKey(key)
    setTimeout(() => {
      setCopiedKey((prev) => (prev === key ? null : prev))
    }, 1500)
  }

  const recipientEmail = selectedRow ? extractEmail(selectedRow.contact) : ""
  const mailtoHref = `mailto:${encodeURIComponent(recipientEmail)}?subject=${encodeURIComponent(
    renderedSubject
  )}&body=${encodeURIComponent(renderedBody)}`

  return (
    <main className="flex flex-1 flex-col overflow-hidden bg-[#f8f9fa] lg:flex-row dark:bg-background">
      {/* Mobile Kit Selector & Pane Switcher */}
      <div className="shrink-0 space-y-2 border-b bg-background px-3 py-2.5 lg:hidden">
        <div className="flex items-center gap-2">
          <Select
            value={activeKit?.id ?? ""}
            onValueChange={(val) => {
              if (val) setSelectedKitId(val)
            }}
          >
            <SelectTrigger className="h-9 min-w-0 flex-1 bg-background text-sm">
              <SelectValue placeholder="Select a kit..." />
            </SelectTrigger>
            <SelectContent>
              {kits.map((kit) => (
                <SelectItem key={kit.id} value={kit.id} className="text-sm">
                  {kit.name || "Untitled Kit"}
                  {drafts[kit.id] ? " •" : ""}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            size="sm"
            onClick={() => {
              handleNewKit(kits.length === 0)
              setMobilePane("editor")
            }}
            className="h-9 shrink-0 gap-1 bg-[#188038] px-3 text-xs text-white hover:bg-[#146c2e] dark:bg-emerald-600 dark:hover:bg-emerald-700"
          >
            <Plus className="size-3.5" />
            New Kit
          </Button>
        </div>

        {activeDraft && (
          <div className="grid grid-cols-2 gap-1 rounded-md bg-muted p-1">
            <button
              type="button"
              onClick={() => setMobilePane("preview")}
              className={cn(
                "h-8 rounded-sm text-xs font-medium transition-colors",
                mobilePane === "preview"
                  ? "bg-background text-foreground shadow-2xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              Pick &amp; Submit
            </button>
            <button
              type="button"
              onClick={() => setMobilePane("editor")}
              className={cn(
                "flex h-8 items-center justify-center gap-1.5 rounded-sm text-xs font-medium transition-colors",
                mobilePane === "editor"
                  ? "bg-background text-foreground shadow-2xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <span>Edit Template</span>
              {isDirty && (
                <span className="size-1.5 rounded-full bg-amber-500" />
              )}
            </button>
          </div>
        )}
      </div>

      {/* Desktop Left Sidebar: Saved Kits */}
      <aside className="hidden w-72 shrink-0 flex-col border-r bg-background lg:flex">
        <div className="flex items-center justify-between gap-2 border-b px-3 py-2.5">
          <div className="flex items-center gap-1.5">
            <FileText className="size-4 text-[#188038] dark:text-emerald-400" />
            <h2 className="text-xs font-semibold tracking-tight text-foreground">
              CV &amp; Email Kits
            </h2>
          </div>
          <Button
            size="sm"
            onClick={() => handleNewKit(kits.length === 0)}
            className="h-7 gap-1 bg-[#188038] px-2 text-xs text-white hover:bg-[#146c2e] dark:bg-emerald-600 dark:hover:bg-emerald-700"
          >
            <Plus className="size-3.5" />
            New Kit
          </Button>
        </div>

        <div className="border-b p-2">
          <div className="relative flex items-center">
            <Search className="pointer-events-none absolute left-2 size-3.5 text-muted-foreground" />
            <Input
              value={kitSearch}
              onChange={(e) => setKitSearch(e.target.value)}
              placeholder="Search kits..."
              className="h-7 pl-7 text-xs"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {filteredKits.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 rounded-md border border-dashed p-4 text-center">
              <p className="text-xs text-muted-foreground">
                {kits.length === 0
                  ? "Save your CV versions, email subjects, and body templates here."
                  : "No matching kits."}
              </p>
              {kits.length === 0 && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleNewKit(true)}
                  className="h-7 gap-1.5 text-xs"
                >
                  <Sparkles className="size-3.5" />
                  Create Starter Kit
                </Button>
              )}
            </div>
          ) : (
            filteredKits.map((kit) => {
              const isSelected = activeKit?.id === kit.id
              const hasUnsaved = Boolean(drafts[kit.id])
              return (
                <button
                  key={kit.id}
                  type="button"
                  onClick={() => setSelectedKitId(kit.id)}
                  className={cn(
                    "flex w-full flex-col gap-1 rounded-md border px-2.5 py-2 text-left transition-colors",
                    isSelected
                      ? "border-[#188038]/50 bg-[#188038]/5 dark:border-emerald-500/40 dark:bg-emerald-950/30"
                      : "border-transparent hover:bg-muted/60"
                  )}
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="truncate text-xs font-medium text-foreground">
                      {kit.name || "Untitled Kit"}
                    </span>
                    {hasUnsaved && (
                      <span
                        className="size-1.5 shrink-0 rounded-full bg-amber-500"
                        title="Unsaved changes"
                      />
                    )}
                  </div>
                  {kit.targetRole && (
                    <span className="truncate text-[11px] text-muted-foreground">
                      {kit.targetRole}
                    </span>
                  )}
                  {kit.resumeLabel && (
                    <span className="inline-flex w-fit max-w-full items-center gap-1 truncate rounded bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                      {kit.resumeLabel}
                    </span>
                  )}
                </button>
              )
            })
          )}
        </div>
      </aside>

      {/* Main Content: Kit Editor + Pick & Submit Composer */}
      {!activeDraft ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
          <div className="flex size-10 items-center justify-center rounded-full bg-muted">
            <FileText className="size-5 text-muted-foreground" />
          </div>
          <div className="max-w-sm space-y-1">
            <h3 className="text-sm font-medium text-foreground">
              No Application Kit Selected
            </h3>
            <p className="text-xs text-muted-foreground">
              Create kits for different roles (e.g., Full-Stack, QA, DevOps) with their own CV/resume link, email subject, and body so you can pick and submit in seconds.
            </p>
          </div>
          <Button
            size="sm"
            onClick={() => handleNewKit(true)}
            className="h-8 gap-1.5 bg-[#188038] text-xs text-white hover:bg-[#146c2e] dark:bg-emerald-600 dark:hover:bg-emerald-700"
          >
            <Sparkles className="size-3.5" />
            Create Starter Kit
          </Button>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto p-3 sm:p-5">
          <div className="mx-auto grid max-w-6xl gap-4 lg:grid-cols-12 lg:gap-5">
            {/* Editor Column */}
            <section
              className={cn(
                "space-y-4 rounded-lg border bg-card p-3.5 shadow-2xs sm:p-4 lg:col-span-7",
                mobilePane !== "editor" && "hidden lg:block"
              )}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
                <div>
                  <h3 className="text-sm font-semibold text-foreground">
                    Edit Kit Template
                  </h3>
                  <p className="text-[11px] text-muted-foreground">
                    Use{" "}
                    <code className="rounded bg-muted px-1 font-mono text-[10px]">
                      {"{{company}}"}
                    </code>{" "}
                    and{" "}
                    <code className="rounded bg-muted px-1 font-mono text-[10px]">
                      {"{{role}}"}
                    </code>{" "}
                    for auto-fill.
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleDuplicateKit}
                    className="h-8 gap-1 px-2.5 text-xs sm:h-7 sm:px-2"
                    title="Duplicate kit"
                  >
                    <Copy className="size-3" />
                    Duplicate
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onDeleteKit(activeDraft.id)}
                    className="h-8 gap-1 px-2.5 text-xs text-destructive hover:bg-destructive/10 hover:text-destructive sm:h-7 sm:px-2"
                    title="Delete kit"
                  >
                    <Trash2 className="size-3" />
                  </Button>
                  <Button
                    size="sm"
                    disabled={!isDirty}
                    onClick={handleSave}
                    className="h-8 gap-1 bg-[#188038] px-3 text-xs text-white hover:bg-[#146c2e] disabled:opacity-50 sm:h-7 sm:px-2.5 dark:bg-emerald-600 dark:hover:bg-emerald-700"
                  >
                    <Save className="size-3" />
                    {isDirty ? "Save" : "Saved"}
                  </Button>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Kit Name">
                  <Input
                    value={activeDraft.name}
                    onChange={(e) => updateField("name", e.target.value)}
                    placeholder="e.g. Full-Stack / Next.js"
                    className="h-9 text-base sm:h-8 sm:text-xs"
                  />
                </Field>
                <Field label="Default Target Role">
                  <Input
                    value={activeDraft.targetRole}
                    onChange={(e) => updateField("targetRole", e.target.value)}
                    placeholder="e.g. Full-Stack Developer Intern"
                    className="h-9 text-base sm:h-8 sm:text-xs"
                  />
                </Field>
                <Field label="CV / Resume File Label">
                  <Input
                    value={activeDraft.resumeLabel}
                    onChange={(e) => updateField("resumeLabel", e.target.value)}
                    placeholder="e.g. Patrick_Villamer_FullStack_CV.pdf"
                    className="h-9 font-mono text-base sm:h-8 sm:text-xs"
                  />
                </Field>
                <Field label="CV / Resume Link (Drive / URL / Path)">
                  <div className="flex gap-1.5">
                    <Input
                      value={activeDraft.resumeLink}
                      onChange={(e) => updateField("resumeLink", e.target.value)}
                      placeholder="https://drive.google.com/..."
                      className="h-9 text-base sm:h-8 sm:text-xs"
                    />
                    {activeDraft.resumeLink && (
                      <Button
                        type="button"
                        variant="outline"
                        size="icon-sm"
                        onClick={() =>
                          handleCopy("resumeLink", activeDraft.resumeLink)
                        }
                        title="Copy CV link"
                        className="h-9 w-9 shrink-0 sm:h-8 sm:w-8"
                      >
                        {copiedKey === "resumeLink" ? (
                          <Check className="size-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="size-3.5" />
                        )}
                      </Button>
                    )}
                  </div>
                </Field>
              </div>

              <Field label="Portfolio / GitHub Link (Optional)">
                <Input
                  value={activeDraft.portfolioLink}
                  onChange={(e) => updateField("portfolioLink", e.target.value)}
                  placeholder="https://github.com/..."
                  className="h-9 text-base sm:h-8 sm:text-xs"
                />
              </Field>

              <Field label="Email Subject">
                <Input
                  value={activeDraft.emailSubject}
                  onChange={(e) => updateField("emailSubject", e.target.value)}
                  placeholder="OJT / Internship Application — {{role}} at {{company}}"
                  className="h-9 text-base sm:h-8 sm:text-xs"
                />
              </Field>

              <Field label="Email Body">
                <textarea
                  rows={8}
                  value={activeDraft.emailBody}
                  onChange={(e) => updateField("emailBody", e.target.value)}
                  placeholder="Write your email template here..."
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-base leading-relaxed text-foreground outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring sm:text-xs"
                />
              </Field>

              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Short Pitch / Cover Note (Optional)">
                  <textarea
                    rows={3}
                    value={activeDraft.coverNote}
                    onChange={(e) => updateField("coverNote", e.target.value)}
                    placeholder="Short message for forms or LinkedIn DMs..."
                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-base leading-relaxed text-foreground outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring sm:text-xs"
                  />
                </Field>
                <Field label="When to Use / Notes">
                  <textarea
                    rows={3}
                    value={activeDraft.notes}
                    onChange={(e) => updateField("notes", e.target.value)}
                    placeholder="e.g. Best for React/Next.js or healthcare startups..."
                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-base leading-relaxed text-foreground outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring sm:text-xs"
                  />
                </Field>
              </div>
            </section>

            {/* Live Composer / Pick & Submit Column */}
            <section
              className={cn(
                "flex flex-col space-y-4 rounded-lg border bg-card p-3.5 shadow-2xs sm:p-4 lg:col-span-5",
                mobilePane !== "preview" && "hidden lg:flex"
              )}
            >
              <div className="border-b pb-3">
                <h3 className="text-sm font-semibold text-foreground">
                  Pick &amp; Submit Preview
                </h3>
                <p className="text-[11px] text-muted-foreground">
                  Choose a tracked company to auto-fill placeholders and copy or launch your email.
                </p>
              </div>

              <Field label="Target Company">
                <Select
                  value={selectedRowId}
                  onValueChange={(val) => setSelectedRowId(val ?? "")}
                >
                  <SelectTrigger className="h-8 w-full bg-background text-xs">
                    <SelectValue placeholder="Select a company..." />
                  </SelectTrigger>
                  <SelectContent className="max-h-72">
                    {sortedRows.map((row) => (
                      <SelectItem key={row.id} value={row.id} className="text-xs">
                        {row.company || "Untitled"} — {row.status}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>

              {selectedRow && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border bg-muted/30 px-3 py-2 text-xs">
                  <div className="min-w-0">
                    <div className="truncate font-medium text-foreground">
                      {selectedRow.role || "No role specified"}
                    </div>
                    <div className="truncate text-[11px] text-muted-foreground">
                      {selectedRow.contact || "No direct email on file"}
                    </div>
                  </div>
                  <Badge variant="secondary" className="shrink-0 text-[10px]">
                    {selectedRow.status}
                  </Badge>
                </div>
              )}

              {/* Resume quick bar */}
              {(activeDraft.resumeLabel || activeDraft.resumeLink) && (
                <div className="flex items-center justify-between gap-2 rounded-md border px-3 py-2 text-xs">
                  <div className="min-w-0">
                    <div className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                      Selected CV / Resume
                    </div>
                    <div className="truncate font-mono text-xs text-foreground">
                      {activeDraft.resumeLabel || activeDraft.resumeLink}
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    {activeDraft.resumeLink && (
                      <>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            handleCopy("previewResume", activeDraft.resumeLink)
                          }
                          className="h-7 gap-1 px-2 text-[11px]"
                        >
                          {copiedKey === "previewResume" ? (
                            <Check className="size-3 text-emerald-600" />
                          ) : (
                            <Copy className="size-3" />
                          )}
                          Link
                        </Button>
                        {/^https?:\/\//i.test(activeDraft.resumeLink) && (
                          <a
                            href={activeDraft.resumeLink}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex h-7 items-center justify-center rounded-md border px-2 text-[11px] hover:bg-muted"
                            title="Open CV link"
                          >
                            <ExternalLink className="size-3" />
                          </a>
                        )}
                      </>
                    )}
                  </div>
                </div>
              )}

              {/* Rendered Subject */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-medium text-muted-foreground">
                    Rendered Subject
                  </span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={!renderedSubject}
                    onClick={() => handleCopy("subject", renderedSubject)}
                    className="h-6 gap-1 px-2 text-[11px]"
                  >
                    {copiedKey === "subject" ? (
                      <>
                        <Check className="size-3 text-emerald-600" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="size-3" />
                        Copy Subject
                      </>
                    )}
                  </Button>
                </div>
                <div className="rounded-md border bg-muted/20 px-3 py-2 text-xs text-foreground">
                  {renderedSubject || (
                    <span className="text-muted-foreground">
                      No subject template yet.
                    </span>
                  )}
                </div>
              </div>

              {/* Rendered Body */}
              <div className="flex flex-1 flex-col space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-medium text-muted-foreground">
                    Rendered Email Body
                  </span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={!renderedBody}
                    onClick={() => handleCopy("body", renderedBody)}
                    className="h-6 gap-1 px-2 text-[11px]"
                  >
                    {copiedKey === "body" ? (
                      <>
                        <Check className="size-3 text-emerald-600" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="size-3" />
                        Copy Body
                      </>
                    )}
                  </Button>
                </div>
                <pre className="max-h-64 flex-1 overflow-y-auto whitespace-pre-wrap rounded-md border bg-muted/20 p-3 font-sans text-xs leading-relaxed text-foreground">
                  {renderedBody || (
                    <span className="text-muted-foreground">
                      No email body template yet.
                    </span>
                  )}
                </pre>
              </div>

              {/* Rendered Cover Note */}
              {renderedCoverNote && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-medium text-muted-foreground">
                      Cover Note / Quick Pitch
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleCopy("cover", renderedCoverNote)}
                      className="h-6 gap-1 px-2 text-[11px]"
                    >
                      {copiedKey === "cover" ? (
                        <>
                          <Check className="size-3 text-emerald-600" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="size-3" />
                          Copy Note
                        </>
                      )}
                    </Button>
                  </div>
                  <div className="rounded-md border bg-muted/20 p-2.5 text-xs leading-relaxed text-foreground">
                    {renderedCoverNote}
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-2 border-t pt-3">
                <a
                  href={mailtoHref}
                  className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-md border bg-background px-3 text-xs font-medium text-foreground transition-colors hover:bg-muted sm:h-8"
                >
                  <Mail className="size-3.5" />
                  Open in Email App
                </a>
                {selectedRow && selectedRow.status === "To Apply" && (
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => onMarkApplied(selectedRow.id)}
                    className="h-9 gap-1.5 bg-[#188038] px-3 text-xs text-white hover:bg-[#146c2e] sm:h-8 dark:bg-emerald-600 dark:hover:bg-emerald-700"
                  >
                    <Check className="size-3.5" />
                    Mark as Applied
                  </Button>
                )}
              </div>
            </section>
          </div>
        </div>
      )}
    </main>
  )
}

function Field({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <label className="block space-y-1">
      <span className="text-[11px] font-medium text-muted-foreground">
        {label}
      </span>
      {children}
    </label>
  )
}
