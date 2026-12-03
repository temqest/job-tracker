"use client"

import { useMemo, useState } from "react"
import {
  ApplicationKit,
  CLOSED_STATUSES,
  ColumnKey,
  CreateApplicationKitInput,
  EditableColumnKey,
  Internship,
  InternshipStatus,
  LocationFilter,
  SHEET_COLUMNS,
  UpdateApplicationKitInput,
  getFollowUpState,
  getTodayDateString,
  matchesLocationFilter,
  suggestFollowUpDate,
} from "@/lib/types"
import { DashboardView } from "./dashboard-view"
import { FormulaBar } from "./formula-bar"
import { SaveStatus, SheetHeader } from "./sheet-header"
import { SheetTabId, SheetTabItem, SheetTabs } from "./sheet-tabs"
import { SheetToolbar } from "./sheet-toolbar"
import { ActiveCell, SpreadsheetGrid } from "./spreadsheet-grid"
import { TemplatesView } from "./templates-view"

interface SheetTrackerProps {
  initialData: Internship[]
  initialKits: ApplicationKit[]
}

function escapeCsvField(val: string): string {
  if (val.includes(",") || val.includes('"') || val.includes("\n")) {
    return `"${val.replace(/"/g, '""')}"`
  }
  return val
}

export function SheetTracker({ initialData, initialKits }: SheetTrackerProps) {
  const [rows, setRows] = useState<Internship[]>(initialData)
  const [kits, setKits] = useState<ApplicationKit[]>(initialKits)
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("saved")
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<InternshipStatus | "ALL">(
    "ALL"
  )
  const [locationFilter, setLocationFilter] = useState<LocationFilter>("ALL")
  const [activeTab, setActiveTab] = useState<SheetTabId>("all")
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [activeCell, setActiveCell] = useState<ActiveCell | null>(null)
  const [editingCell, setEditingCell] = useState<ActiveCell | null>(null)
  const [initialEditValue, setInitialEditValue] = useState<string | null>(null)

  const todayStr = getTodayDateString()

  const dueCount = useMemo(
    () =>
      rows.filter((r) => {
        const state = getFollowUpState(r.followUpDate, r.status, todayStr)
        return state === "overdue" || state === "due_today"
      }).length,
    [rows, todayStr]
  )

  const tabs: SheetTabItem[] = useMemo(() => {
    const activeCount = rows.filter((r) => !CLOSED_STATUSES.has(r.status)).length
    const closedCount = rows.filter((r) => CLOSED_STATUSES.has(r.status)).length
    return [
      { id: "dashboard", label: "Dashboard", icon: "dashboard" },
      {
        id: "templates",
        label: "CV & Email Kits",
        count: kits.length,
        icon: "templates",
      },
      { id: "all", label: "All Applications", count: rows.length },
      {
        id: "followup",
        label: "Follow-Up Due",
        count: dueCount,
        highlight: true,
      },
      { id: "active", label: "Active Pipeline", count: activeCount },
      { id: "closed", label: "Closed", count: closedCount },
    ]
  }, [rows, kits.length, dueCount])

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return rows.filter((row) => {
      if (activeTab === "followup") {
        const state = getFollowUpState(row.followUpDate, row.status, todayStr)
        if (state !== "overdue" && state !== "due_today") return false
      } else if (activeTab === "active") {
        if (CLOSED_STATUSES.has(row.status)) return false
      } else if (activeTab === "closed") {
        if (!CLOSED_STATUSES.has(row.status)) return false
      }

      if (statusFilter !== "ALL" && row.status !== statusFilter) {
        return false
      }

      if (!matchesLocationFilter(row, locationFilter)) {
        return false
      }

      if (q) {
        const haystack = [
          row.company,
          row.role,
          row.status,
          row.contact,
          row.notes,
        ]
          .join(" ")
          .toLowerCase()
        if (!haystack.includes(q)) return false
      }

      return true
    })
  }, [rows, activeTab, statusFilter, locationFilter, searchQuery, todayStr])

  async function handleAddRow() {
    setSaveStatus("saving")
    try {
      const today = getTodayDateString()
      const res = await fetch("/api/internships", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          company: "",
          role: "",
          status: "Applied",
          dateSent: today,
          followUpDate: suggestFollowUpDate(today, 7),
        }),
      })
      if (!res.ok) throw new Error("Failed to add row")
      const json = await res.json()
      const created: Internship = json.data
      setRows((prev) => [...prev, created])
      setActiveTab("all")
      setStatusFilter("ALL")
      setLocationFilter("ALL")
      setSearchQuery("")
      const targetCell: ActiveCell = { rowId: created.id, colKey: "company" }
      setActiveCell(targetCell)
      setEditingCell(targetCell)
      setInitialEditValue("")
      setSaveStatus("saved")
    } catch {
      setSaveStatus("error")
    }
  }

  async function handleCommitCell(
    id: string,
    colKey: EditableColumnKey,
    value: string
  ) {
    const existing = rows.find((r) => r.id === id)
    if (!existing) return
    if (String(existing[colKey] ?? "") === value) return

    const patch: Partial<Internship> = { [colKey]: value }
    if (colKey === "dateSent" && value && !existing.followUpDate) {
      patch.followUpDate = suggestFollowUpDate(value, 7)
    }

    setRows((prev) =>
      prev.map((r) =>
        r.id === id ? { ...r, ...patch, updatedAt: new Date().toISOString() } : r
      )
    )
    setSaveStatus("saving")

    try {
      const res = await fetch(`/api/internships/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      })
      if (!res.ok) throw new Error("Failed to save cell")
      const json = await res.json()
      setRows((prev) => prev.map((r) => (r.id === id ? json.data : r)))
      setSaveStatus("saved")
    } catch {
      setSaveStatus("error")
    }
  }

  async function handleDeleteSelected() {
    const ids = Array.from(selectedIds)
    if (ids.length === 0) return

    setRows((prev) => prev.filter((r) => !selectedIds.has(r.id)))
    setSelectedIds(new Set())
    setSaveStatus("saving")

    try {
      const res = await fetch("/api/internships", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids }),
      })
      if (!res.ok) throw new Error("Failed to delete rows")
      setSaveStatus("saved")
    } catch {
      setSaveStatus("error")
    }
  }

  async function handleCreateKit(
    input?: CreateApplicationKitInput
  ): Promise<ApplicationKit | null> {
    setSaveStatus("saving")
    try {
      const res = await fetch("/api/kits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input ?? {}),
      })
      if (!res.ok) throw new Error("Failed to create kit")
      const json = await res.json()
      const created: ApplicationKit = json.data
      setKits((prev) => [...prev, created])
      setSaveStatus("saved")
      return created
    } catch {
      setSaveStatus("error")
      return null
    }
  }

  async function handleUpdateKit(
    id: string,
    patch: UpdateApplicationKitInput
  ) {
    setSaveStatus("saving")
    try {
      const res = await fetch(`/api/kits/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      })
      if (!res.ok) throw new Error("Failed to update kit")
      const json = await res.json()
      setKits((prev) => prev.map((k) => (k.id === id ? json.data : k)))
      setSaveStatus("saved")
    } catch {
      setSaveStatus("error")
    }
  }

  async function handleDeleteKit(id: string) {
    setKits((prev) => prev.filter((k) => k.id !== id))
    setSaveStatus("saving")
    try {
      const res = await fetch(`/api/kits/${id}`, {
        method: "DELETE",
      })
      if (!res.ok) throw new Error("Failed to delete kit")
      setSaveStatus("saved")
    } catch {
      setSaveStatus("error")
    }
  }

  async function handleMarkApplied(rowId: string) {
    const existing = rows.find((r) => r.id === rowId)
    if (!existing) return
    const dateSent = existing.dateSent || todayStr
    const followUpDate =
      existing.followUpDate || suggestFollowUpDate(dateSent, 7)
    const patch = {
      status: "Applied" as InternshipStatus,
      dateSent,
      followUpDate,
    }
    setRows((prev) =>
      prev.map((r) =>
        r.id === rowId
          ? { ...r, ...patch, updatedAt: new Date().toISOString() }
          : r
      )
    )
    setSaveStatus("saving")
    try {
      const res = await fetch(`/api/internships/${rowId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      })
      if (!res.ok) throw new Error("Failed to update status")
      const json = await res.json()
      setRows((prev) => prev.map((r) => (r.id === rowId ? json.data : r)))
      setSaveStatus("saved")
    } catch {
      setSaveStatus("error")
    }
  }

  function handleExportCsv() {
    const headers = SHEET_COLUMNS.map((c) => c.label)
    const lines = [
      headers.map(escapeCsvField).join(","),
      ...filteredRows.map((row) =>
        SHEET_COLUMNS.map((col) => {
          if (col.key === "followUpState") {
            return escapeCsvField(
              row.followUpDate
                ? `${row.followUpDate} (${getFollowUpState(
                    row.followUpDate,
                    row.status,
                    todayStr
                  )})`
                : ""
            )
          }
          return escapeCsvField(String(row[col.key as EditableColumnKey] ?? ""))
        }).join(",")
      ),
    ]
    const blob = new Blob([lines.join("\n")], {
      type: "text/csv;charset=utf-8;",
    })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = `ojt-internships-${todayStr}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  function handleToggleRow(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function handleToggleAll() {
    const visibleIds = filteredRows.map((r) => r.id)
    const allChecked =
      visibleIds.length > 0 && visibleIds.every((id) => selectedIds.has(id))
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (allChecked) {
        visibleIds.forEach((id) => next.delete(id))
      } else {
        visibleIds.forEach((id) => next.add(id))
      }
      return next
    })
  }

  function handleKeyDownGrid(e: React.KeyboardEvent<HTMLDivElement>) {
    if (editingCell) return
    if (!activeCell || filteredRows.length === 0) return

    const rowIdx = filteredRows.findIndex((r) => r.id === activeCell.rowId)
    const colIdx = SHEET_COLUMNS.findIndex((c) => c.key === activeCell.colKey)
    if (rowIdx === -1 || colIdx === -1) return

    if (e.key === "ArrowDown") {
      e.preventDefault()
      const nextRow = filteredRows[Math.min(rowIdx + 1, filteredRows.length - 1)]
      setActiveCell({ rowId: nextRow.id, colKey: activeCell.colKey })
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      const nextRow = filteredRows[Math.max(rowIdx - 1, 0)]
      setActiveCell({ rowId: nextRow.id, colKey: activeCell.colKey })
    } else if (e.key === "ArrowRight" || (e.key === "Tab" && !e.shiftKey)) {
      e.preventDefault()
      const nextCol = SHEET_COLUMNS[Math.min(colIdx + 1, SHEET_COLUMNS.length - 1)]
      setActiveCell({ rowId: activeCell.rowId, colKey: nextCol.key })
    } else if (e.key === "ArrowLeft" || (e.key === "Tab" && e.shiftKey)) {
      e.preventDefault()
      const nextCol = SHEET_COLUMNS[Math.max(colIdx - 1, 0)]
      setActiveCell({ rowId: activeCell.rowId, colKey: nextCol.key })
    } else if (e.key === "Enter") {
      const col = SHEET_COLUMNS[colIdx]
      if (col.editable && (col.type === "text" || col.type === "link")) {
        e.preventDefault()
        setInitialEditValue(null)
        setEditingCell(activeCell)
      }
    } else if (
      e.key.length === 1 &&
      !e.ctrlKey &&
      !e.metaKey &&
      !e.altKey
    ) {
      const col = SHEET_COLUMNS[colIdx]
      if (col.editable && (col.type === "text" || col.type === "link")) {
        e.preventDefault()
        setInitialEditValue(e.key)
        setEditingCell(activeCell)
      }
    }
  }

  const activeCellMeta = useMemo(() => {
    if (!activeCell) {
      return { cellRef: "", value: "", readOnly: true, colKey: null as ColumnKey | null }
    }
    const rowIdx = filteredRows.findIndex((r) => r.id === activeCell.rowId)
    const col = SHEET_COLUMNS.find((c) => c.key === activeCell.colKey)
    if (rowIdx === -1 || !col) {
      return { cellRef: "", value: "", readOnly: true, colKey: null as ColumnKey | null }
    }
    const row = filteredRows[rowIdx]
    const value =
      col.key === "followUpState"
        ? row.followUpDate
          ? getFollowUpState(row.followUpDate, row.status, todayStr)
          : ""
        : String(row[col.key as EditableColumnKey] ?? "")

    return {
      cellRef: `${col.letter}${rowIdx + 1}`,
      value,
      readOnly: !col.editable || col.type === "status",
      colKey: col.key,
    }
  }, [activeCell, filteredRows, todayStr])

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-background">
      <SheetHeader
        saveStatus={saveStatus}
        dueCount={dueCount}
        onJumpToFollowUp={() => setActiveTab("followup")}
      />
      {activeTab === "dashboard" ? (
        <DashboardView
          rows={rows}
          todayStr={todayStr}
          onSelectStatus={(status) => {
            setStatusFilter(status)
            setLocationFilter("ALL")
            setSearchQuery("")
            setActiveTab("all")
          }}
          onSelectLocation={(location) => {
            setLocationFilter(location)
            setStatusFilter("ALL")
            setSearchQuery("")
            setActiveTab("all")
          }}
          onJumpToTab={(tab) => setActiveTab(tab)}
        />
      ) : activeTab === "templates" ? (
        <TemplatesView
          kits={kits}
          rows={rows}
          onCreateKit={handleCreateKit}
          onUpdateKit={handleUpdateKit}
          onDeleteKit={handleDeleteKit}
          onMarkApplied={handleMarkApplied}
        />
      ) : (
        <>
          <SheetToolbar
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            statusFilter={statusFilter}
            onStatusFilterChange={setStatusFilter}
            locationFilter={locationFilter}
            onLocationFilterChange={setLocationFilter}
            selectedCount={selectedIds.size}
            onAddRow={handleAddRow}
            onDeleteSelected={handleDeleteSelected}
            onExportCsv={handleExportCsv}
          />
          <FormulaBar
            key={`${activeCellMeta.cellRef}:${activeCellMeta.value}`}
            cellRef={activeCellMeta.cellRef}
            value={activeCellMeta.value}
            readOnly={activeCellMeta.readOnly}
            onCommit={(nextVal) => {
              if (activeCell && activeCellMeta.colKey && !activeCellMeta.readOnly) {
                handleCommitCell(
                  activeCell.rowId,
                  activeCellMeta.colKey as EditableColumnKey,
                  nextVal
                )
              }
            }}
          />
          <SpreadsheetGrid
            rows={filteredRows}
            selectedIds={selectedIds}
            activeCell={activeCell}
            editingCell={editingCell}
            initialEditValue={initialEditValue}
            onToggleRow={handleToggleRow}
            onToggleAll={handleToggleAll}
            onSelectCell={(cell) => {
              setActiveCell(cell)
              setEditingCell(null)
              setInitialEditValue(null)
            }}
            onStartEdit={(cell, initVal) => {
              setActiveCell(cell)
              setInitialEditValue(initVal ?? null)
              setEditingCell(cell)
            }}
            onStopEdit={() => {
              setEditingCell(null)
              setInitialEditValue(null)
            }}
            onCommitCell={handleCommitCell}
            onAddRow={handleAddRow}
            onKeyDownGrid={handleKeyDownGrid}
          />
        </>
      )}
      <SheetTabs
        tabs={tabs}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        visibleCount={
          activeTab === "dashboard"
            ? rows.length
            : activeTab === "templates"
              ? kits.length
              : filteredRows.length
        }
      />
    </div>
  )
}
