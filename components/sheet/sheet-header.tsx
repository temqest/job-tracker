"use client"

import {
  AlertCircle,
  Check,
  Download,
  HelpCircle,
  Loader2,
  RotateCcw,
  Table2,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

export type SaveStatus = "saved" | "saving" | "error"

interface SheetHeaderProps {
  saveStatus: SaveStatus
  storageMode: "file" | "browser"
  dueCount: number
  onJumpToFollowUp: () => void
  onExportJson: () => void
  onResetBrowserData?: () => void
}

export function SheetHeader({
  saveStatus,
  storageMode,
  dueCount,
  onJumpToFollowUp,
  onExportJson,
  onResetBrowserData,
}: SheetHeaderProps) {
  return (
    <header className="flex h-12 shrink-0 items-center justify-between border-b bg-background px-3">
      <div className="flex items-center gap-2.5">
        <div
          className="flex size-7 items-center justify-center rounded-sm bg-[#188038] text-white"
          aria-hidden="true"
        >
          <Table2 className="size-4" />
        </div>
        <div className="flex items-center gap-2">
          <h1 className="text-sm font-semibold tracking-tight text-foreground">
            OJT Internship Tracker
          </h1>
          <span className="hidden text-xs text-muted-foreground sm:inline">
            ·
          </span>
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            {saveStatus === "saving" && (
              <>
                <Loader2 className="size-3 animate-spin" />
                <span>Saving...</span>
              </>
            )}
            {saveStatus === "saved" && (
              <>
                <Check className="size-3 text-emerald-600 dark:text-emerald-400" />
                <span>
                  {storageMode === "browser" ? "Saved (Browser)" : "Saved"}
                </span>
              </>
            )}
            {saveStatus === "error" && (
              <>
                <AlertCircle className="size-3 text-destructive" />
                <span className="text-destructive">Save failed</span>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={onExportJson}
          title="Download internships.json backup"
          className="hidden h-7 gap-1.5 px-2 text-xs sm:inline-flex"
        >
          <Download className="size-3.5" />
          JSON
        </Button>

        {storageMode === "browser" && onResetBrowserData && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onResetBrowserData}
            title="Reset browser edits back to repo internships.json"
            className="hidden h-7 gap-1 px-2 text-xs text-muted-foreground sm:inline-flex"
          >
            <RotateCcw className="size-3" />
            Sync Repo
          </Button>
        )}

        {dueCount > 0 ? (
          <button
            type="button"
            onClick={onJumpToFollowUp}
            className="inline-flex items-center gap-1.5 rounded-md border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800 transition-colors hover:bg-amber-100 dark:border-amber-900/60 dark:bg-amber-950/50 dark:text-amber-300 dark:hover:bg-amber-950"
          >
            <span className="size-1.5 rounded-full bg-amber-500" />
            {dueCount} follow-up{dueCount === 1 ? "" : "s"} due
          </button>
        ) : (
          <Badge variant="secondary" className="text-xs font-normal">
            No follow-ups due
          </Badge>
        )}

        <Popover>
          <PopoverTrigger
            render={
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="Keyboard shortcuts"
                className="text-muted-foreground"
              />
            }
          >
            <HelpCircle className="size-4" />
          </PopoverTrigger>
          <PopoverContent align="end" className="w-64 p-3 text-xs">
            <div className="mb-2 font-medium text-foreground">
              Sheet Shortcuts
            </div>
            <div className="space-y-1.5 text-muted-foreground">
              <div className="flex justify-between">
                <span>Navigate cells</span>
                <kbd className="rounded border bg-muted px-1.5 py-0.5 font-mono text-[10px]">
                  Arrow keys / Tab
                </kbd>
              </div>
              <div className="flex justify-between">
                <span>Edit active cell</span>
                <kbd className="rounded border bg-muted px-1.5 py-0.5 font-mono text-[10px]">
                  Enter / Double-click
                </kbd>
              </div>
              <div className="flex justify-between">
                <span>Cancel edit</span>
                <kbd className="rounded border bg-muted px-1.5 py-0.5 font-mono text-[10px]">
                  Esc
                </kbd>
              </div>
            </div>
          </PopoverContent>
        </Popover>
      </div>
    </header>
  )
}
