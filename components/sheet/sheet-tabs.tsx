"use client"

import { FileText, LayoutDashboard } from "lucide-react"
import { cn } from "@/lib/utils"

export type SheetTabId =
  | "dashboard"
  | "templates"
  | "all"
  | "followup"
  | "active"
  | "closed"

export interface SheetTabItem {
  id: SheetTabId
  label: string
  count?: number
  highlight?: boolean
  icon?: "dashboard" | "templates"
}

interface SheetTabsProps {
  tabs: SheetTabItem[]
  activeTab: SheetTabId
  onTabChange: (tab: SheetTabId) => void
  visibleCount: number
}

export function SheetTabs({
  tabs,
  activeTab,
  onTabChange,
  visibleCount,
}: SheetTabsProps) {
  return (
    <footer className="flex h-11 shrink-0 items-center justify-between border-t bg-[#f8f9fa] px-1.5 sm:h-9 sm:px-2 dark:bg-muted/30">
      <div className="flex h-full w-full items-center gap-0.5 overflow-x-auto snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:w-auto">
        {tabs.map((tab) => {
          const isActive = tab.id === activeTab
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id)}
              className={cn(
                "flex h-full shrink-0 snap-start items-center gap-1.5 border-x border-transparent px-3.5 text-xs whitespace-nowrap transition-colors sm:px-3",
                isActive
                  ? "border-x-border border-b-2 border-b-[#188038] bg-background font-medium text-[#188038] dark:border-b-emerald-400 dark:text-emerald-400"
                  : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
              )}
            >
              {tab.icon === "dashboard" && (
                <LayoutDashboard className="size-3.5 shrink-0" />
              )}
              {tab.icon === "templates" && (
                <FileText className="size-3.5 shrink-0" />
              )}
              <span>{tab.label}</span>
              {typeof tab.count === "number" && (
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.2 font-mono text-[10px]",
                    tab.highlight && tab.count > 0
                      ? "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                      : "bg-muted text-muted-foreground"
                  )}
                >
                  {tab.count}
                </span>
              )}
            </button>
          )
        })}
      </div>

      <div className="hidden items-center gap-3 pr-2 text-[11px] text-muted-foreground sm:flex">
        {activeTab === "dashboard" ? (
          <span className="font-mono">
            {visibleCount} total tracked
          </span>
        ) : activeTab === "templates" ? (
          <span className="font-mono">
            {visibleCount} saved kit{visibleCount === 1 ? "" : "s"}
          </span>
        ) : (
          <>
            <span className="font-mono">
              {visibleCount} row{visibleCount === 1 ? "" : "s"}
            </span>
            <span>·</span>
            <span>Enter to edit · Tab / Arrows to move</span>
          </>
        )}
      </div>
    </footer>
  )
}
