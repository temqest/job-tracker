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
    <div className="flex h-10 shrink-0 items-center justify-between gap-2 border-b bg-[#f8f9fa] px-3 dark:bg-muted/30">
      <div className="flex items-center gap-2">
        <Button
          size="sm"
          onClick={onAddRow}
          className="h-7 gap-1 bg-[#188038] px-2.5 text-xs font-medium text-white hover:bg-[#146c2e] dark:bg-emerald-600 dark:hover:bg-emerald-700"
        >
          <Plus className="size-3.5" />
          Add Row
        </Button>

        <Separator orientation="vertical" className="mx-0.5 h-5" />

        <div className="relative flex items-center">
          <Search className="pointer-events-none absolute left-2 size-3.5 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Filter company, role, notes..."
            className="h-7 w-48 bg-background pl-7 pr-6 text-xs sm:w-60"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              aria-label="Clear search"
              className="absolute right-1.5 text-muted-foreground hover:text-foreground"
            >
              <X className="size-3" />
            </button>
          )}
        </div>

        <Select
          value={statusFilter}
          onValueChange={(val) =>
            onStatusFilterChange((val ?? "ALL") as InternshipStatus | "ALL")
          }
        >
          <SelectTrigger className="h-7 w-36 bg-background text-xs">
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
          <SelectTrigger className="h-7 w-44 bg-background text-xs">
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

        {selectedCount > 0 && (
          <>
            <Separator orientation="vertical" className="mx-0.5 h-5" />
            <Button
              variant="destructive"
              size="sm"
              onClick={onDeleteSelected}
              className="h-7 gap-1 px-2.5 text-xs"
            >
              <Trash2 className="size-3.5" />
              Delete ({selectedCount})
            </Button>
          </>
        )}
      </div>

      <Button
        variant="outline"
        size="sm"
        onClick={onExportCsv}
        className="h-7 gap-1.5 bg-background px-2.5 text-xs"
      >
        <Download className="size-3.5" />
        <span className="hidden sm:inline">Export CSV</span>
      </Button>
    </div>
  )
}
