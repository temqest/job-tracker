"use client"

import {
  AlertCircle,
  Check,
  Download,
  HelpCircle,
  Loader2,
  MoreVertical,
  RotateCcw,
  Table2,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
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
    <header className="flex h-12 shrink-0 items-center justify-between gap-2 border-b bg-background px-2.5 sm:px-3">
      <div className="flex min-w-0 items-center gap-2 sm:gap-2.5">
        <div
          className="flex size-7 shrink-0 items-center justify-center rounded-sm bg-[#188038] text-white"
          aria-hidden="true"
        >
          <Table2 className="size-4" />
        </div>
        <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
          <h1 className="truncate text-sm font-semibold tracking-tight text-foreground">
            OJT Tracker
            <span className="sr-only"> — OJT Internship Tracker</span>
          </h1>
          <span className="hidden text-xs text-muted-foreground sm:inline">
            ·
          </span>
          <div className="flex shrink-0 items-center gap-1 text-[11px] text-muted-foreground sm:text-xs">
            {saveStatus === "saving" && (
              <>
                <Loader2 className="size-3 animate-spin" />
                <span className="hidden sm:inline">Saving...</span>
              </>
            )}
            {saveStatus === "saved" && (
              <>
                <Check className="size-3 text-emerald-600 dark:text-emerald-400" />
                <span className="hidden sm:inline">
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

      <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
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
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-amber-200 bg-amber-50 px-2.5 text-xs font-medium text-amber-800 transition-colors hover:bg-amber-100 sm:h-7 dark:border-amber-900/60 dark:bg-amber-950/50 dark:text-amber-300 dark:hover:bg-amber-950"
          >
            <span className="size-1.5 shrink-0 rounded-full bg-amber-500" />
            <span>
              {dueCount}{" "}
              <span className="sm:hidden">due</span>
              <span className="hidden sm:inline">
                follow-up{dueCount === 1 ? "" : "s"} due
              </span>
            </span>
          </button>
        ) : (
          <Badge variant="secondary" className="h-7 px-2 text-xs font-normal">
            <span className="sm:hidden">0 due</span>
            <span className="hidden sm:inline">No follow-ups due</span>
          </Badge>
        )}

        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant="ghost"
                size="icon"
                aria-label="More header actions"
                className="size-9 text-muted-foreground sm:hidden"
              />
            }
          >
            <MoreVertical className="size-4" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuItem onClick={onExportJson} className="gap-2 py-2 text-xs">
              <Download className="size-3.5" />
              Export JSON Backup
            </DropdownMenuItem>
            {storageMode === "browser" && onResetBrowserData && (
              <DropdownMenuItem
                onClick={onResetBrowserData}
                className="gap-2 py-2 text-xs"
              >
                <RotateCcw className="size-3.5" />
                Sync Repo Data
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>

        <Popover>
          <PopoverTrigger
            render={
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="Keyboard shortcuts"
                className="hidden text-muted-foreground sm:inline-flex"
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
