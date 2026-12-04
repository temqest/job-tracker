"use client"

import { Download, MapPin, Plus, Search, Trash2, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import {
  INTERNSHIP_STATUSES,
  InternshipStatus,
  LOCATION_FILTERS,
  LocationFilter,
} from "@/lib/types"

interface SheetToolbarProps {
  searchQuery: string
  onSearchChange: (value: string) => void
  statusFilter: InternshipStatus | "ALL"
  onStatusFilterChange: (value: InternshipStatus | "ALL") => void
  locationFilter: LocationFilter
  onLocationFilterChange: (value: LocationFilter) => void
  selectedCount: number
  onAddRow: () => void
  onDeleteSelected: () => void
  onExportCsv: () => void
}

export function SheetToolbar({
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  locationFilter,
  onLocationFilterChange,
  selectedCount,
  onAddRow,
  onDeleteSelected,
  onExportCsv,
}: SheetToolbarProps) {
  return (
    <div className="flex shrink-0 flex-col gap-2 border-b bg-[#f8f9fa] px-2.5 py-2 md:h-10 md:flex-row md:items-center md:justify-between md:px-3 md:py-0 dark:bg-muted/30">
      <div className="flex items-center gap-2">
        <Button
          size="sm"
          onClick={onAddRow}
          className="h-9 shrink-0 gap-1 bg-[#188038] px-3 text-xs font-medium text-white hover:bg-[#146c2e] md:h-7 md:px-2.5 dark:bg-emerald-600 dark:hover:bg-emerald-700"
        >
          <Plus className="size-3.5" />
          <span>Add</span>
          <span className="hidden sm:inline">Row</span>
        </Button>

        <Separator orientation="vertical" className="mx-0.5 hidden h-5 md:block" />

        <div className="relative flex min-w-0 flex-1 items-center md:flex-none">
          <Search className="pointer-events-none absolute left-2.5 size-3.5 text-muted-foreground md:left-2" />
          <Input
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Filter company, role, notes..."
            className="h-9 w-full bg-background pl-8 pr-7 text-base md:h-7 md:w-60 md:pl-7 md:pr-6 md:text-xs"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              aria-label="Clear search"
              className="absolute right-2 text-muted-foreground hover:text-foreground md:right-1.5"
            >
              <X className="size-3.5 md:size-3" />
            </button>
          )}
        </div>

        {selectedCount > 0 && (
          <>
            <Separator orientation="vertical" className="mx-0.5 hidden h-5 md:block" />
            <Button
              variant="destructive"
              size="sm"
              onClick={onDeleteSelected}
              className="h-9 shrink-0 gap-1 px-2.5 text-xs md:h-7"
            >
              <Trash2 className="size-3.5" />
              Delete ({selectedCount})
            </Button>
          </>
        )}
      </div>

      <div className="flex items-center gap-2">
        <Select
          value={statusFilter}
          onValueChange={(val) =>
            onStatusFilterChange((val ?? "ALL") as InternshipStatus | "ALL")
          }
        >
          <SelectTrigger className="h-9 min-w-0 flex-1 bg-background text-xs md:h-7 md:w-36 md:flex-none">
            <SelectValue placeholder="All Statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL" className="text-xs">
              All Statuses
            </SelectItem>
            {INTERNSHIP_STATUSES.map((status) => (
              <SelectItem key={status} value={status} className="text-xs">
                {status}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={locationFilter}
          onValueChange={(val) =>
            onLocationFilterChange((val ?? "ALL") as LocationFilter)
          }
        >
          <SelectTrigger className="h-9 min-w-0 flex-1 bg-background text-xs md:h-7 md:w-44 md:flex-none">
            <span className="flex items-center gap-1.5 truncate">
              <MapPin className="size-3 shrink-0 text-muted-foreground" />
              <SelectValue placeholder="All Locations" />
            </span>
          </SelectTrigger>
          <SelectContent>
            {LOCATION_FILTERS.map((loc) => (
              <SelectItem key={loc.value} value={loc.value} className="text-xs">
                {loc.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Button
          variant="outline"
          size="sm"
          onClick={onExportCsv}
          aria-label="Export CSV"
          className="h-9 shrink-0 gap-1.5 bg-background px-2.5 text-xs md:h-7"
        >
          <Download className="size-3.5" />
          <span className="hidden lg:inline">Export CSV</span>
        </Button>
      </div>
    </div>
  )
}
