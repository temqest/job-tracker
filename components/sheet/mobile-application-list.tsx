"use client"

import { useState } from "react"
import {
  Calendar,
  ExternalLink,
  Mail,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  EditableColumnKey,
  INTERNSHIP_STATUSES,
  Internship,
  InternshipStatus,
  STATUS_STYLES,
  getFollowUpLabel,
  getFollowUpState,
  getTodayDateString,
  suggestFollowUpDate,
} from "@/lib/types"
import { cn } from "@/lib/utils"

interface MobileApplicationListProps {
  rows: Internship[]
  selectedIds: Set<string>
  editingRowId: string | null
  onOpenEditor: (rowId: string | null) => void
  onToggleRow: (id: string) => void
  onToggleAll: () => void
  onCommitCell: (
    id: string,
    colKey: EditableColumnKey,
    value: string
  ) => void
  onUpdateRow: (id: string, patch: Partial<Internship>) => Promise<void>
  onDeleteRow: (id: string) => Promise<void>
  onAddRow: () => void
}

function extractEmail(contact: string): string {
  const match = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.exec(contact)
  return match ? match[0] : ""
}

export function MobileApplicationList({
  rows,
  selectedIds,
  editingRowId,
  onOpenEditor,
  onToggleRow,
  onToggleAll,
  onCommitCell,
  onUpdateRow,
  onDeleteRow,
  onAddRow,
}: MobileApplicationListProps) {
  const todayStr = getTodayDateString()
  const allSelected = rows.length > 0 && rows.every((r) => selectedIds.has(r.id))
  const someSelected = rows.some((r) => selectedIds.has(r.id)) && !allSelected
  const editingRow = rows.find((r) => r.id === editingRowId) ?? null

  return (
    <div className="flex-1 overflow-y-auto bg-[#f8f9fa] p-2.5 pb-6 md:hidden dark:bg-background">
      {rows.length > 0 && (
        <div className="mb-2 flex items-center justify-between px-1">
          <label className="flex items-center gap-2 text-xs text-muted-foreground">
            <Checkbox
              checked={allSelected}
              indeterminate={someSelected}
              onCheckedChange={onToggleAll}
              aria-label="Select all rows"
              className="size-4"
            />
            <span>
              {selectedIds.size > 0
                ? `${selectedIds.size} selected`
                : `Select all (${rows.length})`}
            </span>
          </label>
          <span className="font-mono text-[11px] text-muted-foreground">
            {rows.length} {rows.length === 1 ? "row" : "rows"}
          </span>
        </div>
      )}

      {rows.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed bg-card p-8 text-center">
          <p className="text-sm text-muted-foreground">
            No internship applications match the current view.
          </p>
          <Button
            size="sm"
            onClick={onAddRow}
            className="h-9 gap-1.5 bg-[#188038] px-3 text-xs text-white hover:bg-[#146c2e] dark:bg-emerald-600 dark:hover:bg-emerald-700"
          >
            <Plus className="size-4" />
            Add Application
          </Button>
        </div>
      ) : (
        <div className="space-y-2.5">
          {rows.map((row) => {
            const isChecked = selectedIds.has(row.id)
            const statusStyle = STATUS_STYLES[row.status] ?? STATUS_STYLES.Applied
            const followUpState = getFollowUpState(
              row.followUpDate,
              row.status,
              todayStr
            )
            const followUpLabel = getFollowUpLabel(
              row.followUpDate,
              row.status,
              todayStr
            )
            const email = extractEmail(row.contact)
            const hasUrl = /^https?:\/\//i.test(row.applicationLink.trim())

            return (
              <article
                key={row.id}
                className={cn(
                  "rounded-lg border bg-card p-3 shadow-2xs transition-colors",
                  isChecked && "border-blue-400 bg-blue-50/40 dark:border-blue-600 dark:bg-blue-950/20"
                )}
              >
                {/* Header Row: Checkbox + Company/Role + Status */}
                <div className="flex items-start gap-2.5">
                  <div className="flex size-8 shrink-0 items-center justify-center -ml-1 -mt-0.5">
                    <Checkbox
                      checked={isChecked}
                      onCheckedChange={() => onToggleRow(row.id)}
                      aria-label={`Select ${row.company || "row"}`}
                      className="size-4"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenEditor(row.id)}
                    className="min-w-0 flex-1 text-left"
                  >
                    <h3 className="truncate text-sm font-semibold text-foreground">
                      {row.company || (
                        <span className="italic text-muted-foreground">
                          Untitled Company
                        </span>
                      )}
                    </h3>
                    <p className="truncate text-xs text-muted-foreground">
                      {row.role || "No role specified"}
                    </p>
                  </button>

                  <Select
                    value={row.status}
                    onValueChange={(val) => {
                      if (val) onCommitCell(row.id, "status", val)
                    }}
                  >
                    <SelectTrigger
                      aria-label="Change status"
                      className="h-7 w-auto shrink-0 border-0 bg-transparent p-0 shadow-none focus-visible:ring-0 dark:bg-transparent"
                    >
                      <SelectValue>
                        <span
                          className={cn(
                            "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium",
                            statusStyle.bg,
                            statusStyle.text
                          )}
                        >
                          <span
                            className={cn("size-1.5 rounded-full", statusStyle.dot)}
                          />
                          {row.status}
                        </span>
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent align="end">
                      {INTERNSHIP_STATUSES.map((status) => {
                        const s = STATUS_STYLES[status]
                        return (
                          <SelectItem key={status} value={status} className="text-xs">
                            <span
                              className={cn(
                                "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium",
                                s.bg,
                                s.text
                              )}
                            >
                              <span className={cn("size-1.5 rounded-full", s.dot)} />
                              {status}
                            </span>
                          </SelectItem>
                        )
                      })}
                    </SelectContent>
                  </Select>
                </div>

                {/* Meta Badges: Follow-up, Date Sent, Quick Actions */}
                <div className="mt-2.5 flex flex-wrap items-center gap-1.5 pl-9">
                  {followUpState !== "none" && (
                    <Badge
                      variant="secondary"
                      className={cn(
                        "font-mono text-[10px]",
                        followUpState === "overdue" &&
                          "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300",
                        followUpState === "due_today" &&
                          "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
                        followUpState === "upcoming" &&
                          "bg-muted text-muted-foreground",
                        followUpState === "closed" &&
                          "bg-muted/60 text-muted-foreground"
                      )}
                    >
                      {followUpLabel}
                    </Badge>
                  )}

                  {row.dateSent && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-muted/60 px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                      <Calendar className="size-2.5" />
                      {row.dateSent}
                    </span>
                  )}

                  {email && (
                    <a
                      href={`mailto:${email}`}
                      className="inline-flex items-center gap-1 rounded-md border bg-background px-2 py-0.5 text-[11px] text-foreground hover:bg-muted"
                    >
                      <Mail className="size-3 text-muted-foreground" />
                      Email
                    </a>
                  )}

                  {hasUrl && (
                    <a
                      href={row.applicationLink.trim()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-md border bg-background px-2 py-0.5 text-[11px] text-blue-600 hover:bg-muted dark:text-blue-400"
                    >
                      <ExternalLink className="size-3" />
                      Link
                    </a>
                  )}
                </div>

                {/* Notes Preview + Edit Button */}
                <div className="mt-2 flex items-end justify-between gap-2 pl-9">
                  <button
                    type="button"
                    onClick={() => onOpenEditor(row.id)}
                    className="min-w-0 flex-1 text-left"
                  >
                    {row.notes ? (
                      <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                        {row.notes}
                      </p>
                    ) : (
                      <p className="text-xs italic text-muted-foreground/60">
                        Tap to add notes or contact info...
                      </p>
                    )}
                  </button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => onOpenEditor(row.id)}
                    aria-label={`Edit ${row.company || "application"}`}
                    className="h-8 shrink-0 gap-1 px-2 text-xs text-muted-foreground"
                  >
                    <Pencil className="size-3" />
                    Edit
                  </Button>
                </div>
              </article>
            )
          })}

          <Button
            type="button"
            variant="outline"
            onClick={onAddRow}
            className="h-10 w-full gap-1.5 border-dashed bg-card text-xs text-muted-foreground hover:text-foreground"
          >
            <Plus className="size-4" />
            Add Application
          </Button>
        </div>
      )}

      {editingRow && (
        <MobileRowEditorDialog
          key={editingRow.id}
          row={editingRow}
          onClose={() => onOpenEditor(null)}
          onSave={async (patch) => {
            await onUpdateRow(editingRow.id, patch)
            onOpenEditor(null)
          }}
          onDelete={async () => {
            await onDeleteRow(editingRow.id)
            onOpenEditor(null)
          }}
        />
      )}
    </div>
  )
}

interface MobileRowEditorDialogProps {
  row: Internship
  onClose: () => void
  onSave: (patch: Partial<Internship>) => Promise<void>
  onDelete: () => Promise<void>
}

function MobileRowEditorDialog({
  row,
  onClose,
  onSave,
  onDelete,
}: MobileRowEditorDialogProps) {
  const [company, setCompany] = useState(row.company)
  const [role, setRole] = useState(row.role)
  const [status, setStatus] = useState<InternshipStatus>(row.status)
  const [dateSent, setDateSent] = useState(row.dateSent)
  const [followUpDate, setFollowUpDate] = useState(row.followUpDate)
  const [contact, setContact] = useState(row.contact)
  const [applicationLink, setApplicationLink] = useState(row.applicationLink)
  const [notes, setNotes] = useState(row.notes)
  const [saving, setSaving] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    try {
      const nextFollowUp =
        followUpDate || (dateSent ? suggestFollowUpDate(dateSent, 7) : "")
      await onSave({
        company,
        role,
        status,
        dateSent,
        followUpDate: nextFollowUp,
        contact,
        applicationLink,
        notes,
      })
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-base">
            {row.company || "Edit Application"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="space-y-1">
            <label className="text-xs font-medium text-muted-foreground">
              Company
            </label>
            <Input
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="e.g. Acme Tech"
              className="h-10 text-base"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-muted-foreground">
              Role / Position
            </label>
            <Input
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="e.g. Full-Stack Intern"
              className="h-10 text-base"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-muted-foreground">
              Status
            </label>
            <Select
              value={status}
              onValueChange={(val) => {
                if (val) setStatus(val as InternshipStatus)
              }}
            >
              <SelectTrigger className="h-10 w-full text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {INTERNSHIP_STATUSES.map((s) => (
                  <SelectItem key={s} value={s} className="text-sm">
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground">
                Date Sent
              </label>
              <Input
                type="date"
                value={dateSent}
                onChange={(e) => setDateSent(e.target.value)}
                className="h-10 text-sm"
              />
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-muted-foreground">
                  Follow-Up
                </label>
                {dateSent && (
                  <button
                    type="button"
                    onClick={() =>
                      setFollowUpDate(suggestFollowUpDate(dateSent, 7))
                    }
                    className="text-[11px] font-medium text-[#188038] dark:text-emerald-400"
                  >
                    +7d
                  </button>
                )}
              </div>
              <Input
                type="date"
                value={followUpDate}
                onChange={(e) => setFollowUpDate(e.target.value)}
                className="h-10 text-sm"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-muted-foreground">
              Contact / Email
            </label>
            <Input
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder="hr@company.com"
              className="h-10 text-base"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-muted-foreground">
              Application Link
            </label>
            <Input
              value={applicationLink}
              onChange={(e) => setApplicationLink(e.target.value)}
              placeholder="https://..."
              className="h-10 text-base"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-muted-foreground">
              Notes
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Location, alignment notes, or interview updates..."
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-base leading-relaxed text-foreground outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring"
            />
          </div>

          <DialogFooter className="flex-row items-center justify-between gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onDelete}
              disabled={saving}
              className="h-10 gap-1.5 text-destructive hover:bg-destructive/10 hover:text-destructive"
            >
              <Trash2 className="size-4" />
              Delete
            </Button>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                disabled={saving}
                className="h-10"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={saving}
                className="h-10 bg-[#188038] text-white hover:bg-[#146c2e] dark:bg-emerald-600 dark:hover:bg-emerald-700"
              >
                {saving ? "Saving..." : "Save"}
              </Button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
