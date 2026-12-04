"use client"

import { useState } from "react"

interface FormulaBarProps {
  cellRef: string
  value: string
  readOnly: boolean
  placeholder?: string
  onCommit: (nextValue: string) => void
}

export function FormulaBar({
  cellRef,
  value,
  readOnly,
  placeholder,
  onCommit,
}: FormulaBarProps) {
  const [draft, setDraft] = useState(value)

  return (
    <div className="hidden h-8 shrink-0 items-center border-b bg-background text-xs md:flex">
      <div className="flex h-full w-14 shrink-0 items-center justify-center border-r bg-[#f8f9fa] font-mono text-[11px] font-medium text-muted-foreground dark:bg-muted/30">
        {cellRef || "—"}
      </div>
      <div className="flex h-full items-center border-r px-2.5 font-serif text-xs italic text-muted-foreground select-none">
        fx
      </div>
      <input
        type="text"
        value={draft}
        readOnly={readOnly}
        placeholder={
          readOnly
            ? cellRef
              ? "Computed or selector cell"
              : "Select a cell to view or edit"
            : placeholder || "Enter value..."
        }
        onChange={(e) => setDraft(e.target.value)}
        onBlur={() => {
          if (!readOnly && draft !== value) {
            onCommit(draft)
          }
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !readOnly) {
            e.preventDefault()
            if (draft !== value) {
              onCommit(draft)
            }
            e.currentTarget.blur()
          } else if (e.key === "Escape") {
            setDraft(value)
            e.currentTarget.blur()
          }
        }}
        className="h-full w-full bg-transparent px-2.5 text-xs text-foreground outline-none placeholder:text-muted-foreground/60 read-only:cursor-default read-only:text-muted-foreground"
      />
    </div>
  )
}
