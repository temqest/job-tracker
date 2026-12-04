"use client"

import { useEffect, useRef, useState } from "react"
import { CalendarIcon, ExternalLink, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  ColumnKey,
  EditableColumnKey,
  INTERNSHIP_STATUSES,
  Internship,
  InternshipStatus,
  SHEET_COLUMNS,
  STATUS_STYLES,
  getFollowUpLabel,
  getFollowUpState,
  getTodayDateString,
  suggestFollowUpDate,
} from "@/lib/types"
import { cn } from "@/lib/utils"

export interface ActiveCell {
  rowId: string
  colKey: ColumnKey
}

interface SpreadsheetGridProps {
  rows: Internship[]
  selectedIds: Set<string>
  activeCell: ActiveCell | null
  editingCell: ActiveCell | null
  initialEditValue: string | null
  onToggleRow: (id: string) => void
  onToggleAll: () => void
  onSelectCell: (cell: ActiveCell) => void
  onStartEdit: (cell: ActiveCell, initialValue?: string) => void
  onStopEdit: () => void
  onCommitCell: (
    id: string,
    colKey: EditableColumnKey,
    value: string
  ) => void
  onAddRow: () => void
  onKeyDownGrid: (e: React.KeyboardEvent<HTMLDivElement>) => void
}

function parseYmdToDate(ymd: string): Date | undefined {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(ymd)
  if (!match) return undefined
  return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
}

function formatDateToYmd(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, "0")
  const d = String(date.getDate()).padStart(2, "0")
  return `${y}-${m}-${d}`
}

export function SpreadsheetGrid({
  rows,
  selectedIds,
  activeCell,
  editingCell,
  initialEditValue,
  onToggleRow,
  onToggleAll,
  onSelectCell,
  onStartEdit,
  onStopEdit,
  onCommitCell,
  onAddRow,
  onKeyDownGrid,
}: SpreadsheetGridProps) {
  const gridRef = useRef<HTMLDivElement>(null)
  const allSelected = rows.length > 0 && rows.every((r) => selectedIds.has(r.id))
  const someSelected = rows.some((r) => selectedIds.has(r.id)) && !allSelected
  const todayStr = getTodayDateString()

  return (
    <div
      ref={gridRef}
      tabIndex={0}
      onKeyDown={onKeyDownGrid}
      className="relative hidden flex-1 overflow-auto bg-background outline-none md:block"
    >
      <table className="w-max min-w-full border-collapse table-fixed select-none">
        <thead className="sticky top-0 z-20 bg-[#f8f9fa] dark:bg-muted">
          {/* Column Letter Row (A, B, C...) */}
          <tr className="h-6 border-b border-border/80">
            <th className="sticky left-0 z-30 w-12 border-r border-border/80 bg-[#f8f9fa] p-0 dark:bg-muted">
              <div className="flex h-6 items-center justify-center">
                <Checkbox
                  checked={allSelected}
                  indeterminate={someSelected}
                  onCheckedChange={onToggleAll}
                  aria-label="Select all rows"
                  className="size-3.5"
                />
              </div>
            </th>
            {SHEET_COLUMNS.map((col) => {
              const isColActive = activeCell?.colKey === col.key
              return (
                <th
                  key={`${col.key}-letter`}
                  style={{ width: col.width, minWidth: col.width }}
                  className={cn(
                    "border-r border-border/80 px-2 text-center font-mono text-[11px] font-medium text-muted-foreground",
                    isColActive &&
                      "bg-blue-50/80 text-[#1a73e8] dark:bg-blue-950/40 dark:text-blue-400"
                  )}
                >
                  {col.letter}
                </th>
              )
            })}
          </tr>

          {/* Column Field Name Row */}
          <tr className="h-8 border-b border-border bg-[#f1f3f4] dark:bg-muted/80">
            <th className="sticky left-0 z-30 w-12 border-r border-border bg-[#f1f3f4] text-center font-mono text-[11px] font-normal text-muted-foreground dark:bg-muted/80">
              #
            </th>
            {SHEET_COLUMNS.map((col) => (
              <th
                key={col.key}
                style={{ width: col.width, minWidth: col.width }}
                className="border-r border-border px-2.5 text-left text-xs font-semibold text-foreground/85"
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {rows.map((row, rowIndex) => {
            const isRowChecked = selectedIds.has(row.id)
            const isRowActive = activeCell?.rowId === row.id

            return (
              <tr
                key={row.id}
                className={cn(
                  "group h-9 border-b border-border/70 transition-colors",
                  isRowChecked
                    ? "bg-blue-50/40 dark:bg-blue-950/20"
                    : "hover:bg-muted/25"
                )}
              >
                {/* Sticky Row Number + Checkbox */}
                <td
                  className={cn(
                    "sticky left-0 z-10 w-12 border-r border-border/80 bg-[#f8f9fa] p-0 text-center font-mono text-[11px] text-muted-foreground dark:bg-muted/60",
                    isRowActive &&
                      "bg-blue-50 text-[#1a73e8] font-medium dark:bg-blue-950/50 dark:text-blue-400"
                  )}
                >
                  <div className="relative flex h-9 items-center justify-center">
                    <span
                      className={cn(
                        "transition-opacity",
                        isRowChecked
                          ? "opacity-0"
                          : "group-hover:opacity-0"
                      )}
                    >
                      {rowIndex + 1}
                    </span>
                    <div
                      className={cn(
                        "absolute inset-0 flex items-center justify-center transition-opacity",
                        isRowChecked
                          ? "opacity-100"
                          : "opacity-0 group-hover:opacity-100"
                      )}
                    >
                      <Checkbox
                        checked={isRowChecked}
                        onCheckedChange={() => onToggleRow(row.id)}
                        aria-label={`Select row ${rowIndex + 1}`}
                        className="size-3.5"
                      />
                    </div>
                  </div>
                </td>

                {/* Data Cells */}
                {SHEET_COLUMNS.map((col) => {
                  const isActive =
                    activeCell?.rowId === row.id && activeCell?.colKey === col.key
                  const isEditing =
                    editingCell?.rowId === row.id && editingCell?.colKey === col.key

                  return (
                    <td
                      key={col.key}
                      style={{ width: col.width, minWidth: col.width }}
                      onClick={() => onSelectCell({ rowId: row.id, colKey: col.key })}
                      onDoubleClick={() => {
                        if (col.editable && (col.type === "text" || col.type === "link")) {
                          onStartEdit({ rowId: row.id, colKey: col.key })
                        }
                      }}
                      className={cn(
                        "relative h-9 border-r border-border/70 p-0 align-middle text-[13px]",
                        isActive &&
                          "ring-2 ring-inset ring-[#1a73e8] dark:ring-blue-500 z-[5]"
                      )}
                    >
                      {col.type === "status" ? (
                        <StatusCell
                          value={row.status}
                          onChange={(nextStatus) => {
                            onCommitCell(row.id, "status", nextStatus)
                          }}
                        />
                      ) : col.type === "date" ? (
                        <DateCell
                          value={
                            col.key === "dateSent"
                              ? row.dateSent
                              : row.followUpDate
                          }
                          suggestedFromDateSent={
                            col.key === "followUpDate" && row.dateSent
                              ? suggestFollowUpDate(row.dateSent, 7)
                              : undefined
                          }
                          onChange={(nextDate) => {
                            onCommitCell(
                              row.id,
                              col.key as EditableColumnKey,
                              nextDate
                            )
                          }}
                        />
                      ) : col.type === "computed" ? (
                        <FollowUpStateCell
                          followUpDate={row.followUpDate}
                          status={row.status}
                          todayStr={todayStr}
                        />
                      ) : isEditing ? (
                        <InlineTextEditor
                          value={
                            initialEditValue !== null
                              ? initialEditValue
                              : String(row[col.key as EditableColumnKey] ?? "")
                          }
                          onCommit={(nextVal) => {
                            onCommitCell(
                              row.id,
                              col.key as EditableColumnKey,
                              nextVal
                            )
                            onStopEdit()
                            gridRef.current?.focus()
                          }}
                          onCancel={() => {
                            onStopEdit()
                            gridRef.current?.focus()
                          }}
                        />
                      ) : col.type === "link" ? (
                        <LinkCell value={row.applicationLink} />
                      ) : (
                        <div className="truncate px-2.5 text-[13px] text-foreground">
                          {row[col.key as EditableColumnKey] || (
                            <span className="text-muted-foreground/35">
                              {col.key === "company" ? "Company..." : ""}
                            </span>
                          )}
                        </div>
                      )}
                    </td>
                  )
                })}
              </tr>
            )
          })}

          {/* Bottom "+ Add row" spreadsheet row */}
          <tr className="h-9 border-b border-border/70">
            <td className="sticky left-0 z-10 w-12 border-r border-border/80 bg-[#f8f9fa] text-center font-mono text-[11px] text-muted-foreground/60 dark:bg-muted/60">
              +
            </td>
            <td colSpan={SHEET_COLUMNS.length} className="p-0">
              <button
                type="button"
                onClick={onAddRow}
                className="flex h-9 w-full items-center gap-1.5 px-2.5 text-left text-xs text-muted-foreground transition-colors hover:bg-muted/40 hover:text-foreground"
              >
                <Plus className="size-3.5" />
                <span>
                  {rows.length === 0
                    ? "Add your first internship application"
                    : "Add row"}
                </span>
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  )
}

function InlineTextEditor({
  value,
  onCommit,
  onCancel,
}: {
  value: string
  onCommit: (nextValue: string) => void
  onCancel: () => void
}) {
  const [draft, setDraft] = useState(value)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const el = inputRef.current
    if (el) {
      el.focus()
      const len = el.value.length
      el.setSelectionRange(len, len)
    }
  }, [])

  return (
    <input
      ref={inputRef}
      type="text"
      value={draft}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={() => onCommit(draft)}
      onKeyDown={(e) => {
        e.stopPropagation()
        if (e.key === "Enter") {
          e.preventDefault()
          onCommit(draft)
        } else if (e.key === "Escape") {
          e.preventDefault()
          onCancel()
        }
      }}
      className="h-full w-full bg-background px-2.5 text-[13px] text-foreground outline-none"
    />
  )
}

function StatusCell({
  value,
  onChange,
}: {
  value: InternshipStatus
  onChange: (nextStatus: InternshipStatus) => void
}) {
  const style = STATUS_STYLES[value] ?? STATUS_STYLES.Applied

  return (
    <Select
      value={value}
      onValueChange={(val) => {
        if (val) onChange(val as InternshipStatus)
      }}
    >
      <SelectTrigger className="h-9 w-full rounded-none border-0 bg-transparent px-2 text-xs shadow-none focus-visible:ring-0 dark:bg-transparent dark:hover:bg-transparent">
        <SelectValue>
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium",
              style.bg,
              style.text
            )}
          >
            <span className={cn("size-1.5 rounded-full", style.dot)} />
            {value}
          </span>
        </SelectValue>
      </SelectTrigger>
      <SelectContent align="start">
        {INTERNSHIP_STATUSES.map((status) => {
          const itemStyle = STATUS_STYLES[status]
          return (
            <SelectItem key={status} value={status} className="text-xs">
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium",
                  itemStyle.bg,
                  itemStyle.text
                )}
              >
                <span className={cn("size-1.5 rounded-full", itemStyle.dot)} />
                {status}
              </span>
            </SelectItem>
          )
        })}
      </SelectContent>
    </Select>
  )
}

function DateCell({
  value,
  suggestedFromDateSent,
  onChange,
}: {
  value: string
  suggestedFromDateSent?: string
  onChange: (nextDate: string) => void
}) {
  const [open, setOpen] = useState(false)
  const selectedDate = parseYmdToDate(value)

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <button
            type="button"
            className="flex h-9 w-full items-center justify-between px-2.5 text-left font-mono text-xs text-foreground hover:bg-muted/30"
          />
        }
      >
        <span className={cn(!value && "text-muted-foreground/45")}>
          {value || "YYYY-MM-DD"}
        </span>
        <CalendarIcon className="size-3.5 shrink-0 text-muted-foreground/60" />
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto p-2">
        <Calendar
          mode="single"
          selected={selectedDate}
          onSelect={(date) => {
            if (date) {
              onChange(formatDateToYmd(date))
              setOpen(false)
            }
          }}
        />
        <div className="mt-2 flex items-center justify-between gap-1 border-t pt-2">
          <div className="flex gap-1">
            <Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={() => {
                onChange(getTodayDateString())
                setOpen(false)
              }}
            >
              Today
            </Button>
            {suggestedFromDateSent && (
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={() => {
                  onChange(suggestedFromDateSent)
                  setOpen(false)
                }}
              >
                +7d from sent
              </Button>
            )}
          </div>
          {value && (
            <Button
              type="button"
              variant="ghost"
              size="xs"
              className="text-muted-foreground"
              onClick={() => {
                onChange("")
                setOpen(false)
              }}
            >
              Clear
            </Button>
          )}
        </div>
      </PopoverContent>
    </Popover>
  )
}

function FollowUpStateCell({
  followUpDate,
  status,
  todayStr,
}: {
  followUpDate: string
  status: InternshipStatus
  todayStr: string
}) {
  const state = getFollowUpState(followUpDate, status, todayStr)
  const label = getFollowUpLabel(followUpDate, status, todayStr)

  if (state === "overdue") {
    return (
      <div className="px-2.5">
        <span className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2 py-0.5 text-[11px] font-medium text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/60 dark:text-rose-300">
          <span className="size-1.5 rounded-full bg-rose-500" />
          {label}
        </span>
      </div>
    )
  }

  if (state === "due_today") {
    return (
      <div className="px-2.5">
        <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/60 dark:text-amber-300">
          <span className="size-1.5 rounded-full bg-amber-500" />
          {label}
        </span>
      </div>
    )
  }

  if (state === "upcoming") {
    return (
      <div className="px-2.5 font-mono text-xs text-muted-foreground">
        {label}
      </div>
    )
  }

  return (
    <div className="px-2.5 text-xs text-muted-foreground/55">{label}</div>
  )
}

function LinkCell({ value }: { value: string }) {
  if (!value) {
    return <div className="px-2.5 text-xs text-muted-foreground/35" />
  }

  const href =
    value.startsWith("http://") || value.startsWith("https://")
      ? value
      : `https://${value}`

  return (
    <div className="flex items-center justify-between gap-1.5 px-2.5">
      <span className="truncate text-xs text-blue-600 dark:text-blue-400">
        {value.replace(/^https?:\/\//, "")}
      </span>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        onClick={(e) => e.stopPropagation()}
        aria-label="Open application link"
        className="shrink-0 text-muted-foreground hover:text-foreground"
      >
        <ExternalLink className="size-3.5" />
      </a>
    </div>
  )
}
