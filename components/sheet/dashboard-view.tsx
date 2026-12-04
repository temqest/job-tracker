"use client"

import { useMemo } from "react"
import {
  ArrowRight,
  Award,
  Briefcase,
  CalendarClock,
  CheckCircle2,
  Clock,
  MapPin,
  Send,
  TrendingUp,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  CLOSED_STATUSES,
  INTERNSHIP_STATUSES,
  Internship,
  InternshipStatus,
  LOCATION_FILTERS,
  LocationFilter,
  STATUS_STYLES,
  getFollowUpLabel,
  getFollowUpState,
  matchesLocationFilter,
} from "@/lib/types"
import { cn } from "@/lib/utils"
import { SheetTabId } from "./sheet-tabs"

interface DashboardViewProps {
  rows: Internship[]
  todayStr: string
  onSelectStatus: (status: InternshipStatus) => void
  onSelectLocation: (location: LocationFilter) => void
  onJumpToTab: (tab: SheetTabId) => void
}

const REGION_KEYS: LocationFilter[] = [
  "NAGA",
  "LEGAZPI",
  "IRIGA",
  "MANILA",
  "CEBU",
  "CLARK",
  "REMOTE",
]

export function DashboardView({
  rows,
  todayStr,
  onSelectStatus,
  onSelectLocation,
  onJumpToTab,
}: DashboardViewProps) {
  const stats = useMemo(() => {
    const statusCounts = Object.fromEntries(
      INTERNSHIP_STATUSES.map((s) => [s, 0])
    ) as Record<InternshipStatus, number>

    let overdue = 0
    let dueToday = 0
    let upcoming = 0
    let noFollowUp = 0
    const urgentFollowUps: { row: Internship; label: string; isOverdue: boolean }[] = []

    const dateSentCounts = new Map<string, number>()

    for (const row of rows) {
      statusCounts[row.status] = (statusCounts[row.status] ?? 0) + 1

      if (row.dateSent) {
        dateSentCounts.set(row.dateSent, (dateSentCounts.get(row.dateSent) ?? 0) + 1)
      }

      if (row.status !== "To Apply" && !CLOSED_STATUSES.has(row.status)) {
        const fState = getFollowUpState(row.followUpDate, row.status, todayStr)
        if (fState === "overdue") {
          overdue++
          urgentFollowUps.push({
            row,
            label: getFollowUpLabel(row.followUpDate, row.status, todayStr),
            isOverdue: true,
          })
        } else if (fState === "due_today") {
          dueToday++
          urgentFollowUps.push({
            row,
            label: getFollowUpLabel(row.followUpDate, row.status, todayStr),
            isOverdue: false,
          })
        } else if (fState === "upcoming") {
          upcoming++
        } else if (fState === "none") {
          noFollowUp++
        }
      }
    }

    urgentFollowUps.sort((a, b) =>
      a.row.followUpDate.localeCompare(b.row.followUpDate)
    )

    const total = rows.length
    const toApply = statusCounts["To Apply"]
    const submitted = total - toApply
    const submittedPct = total > 0 ? Math.round((submitted / total) * 100) : 0

    const offers = statusCounts["Offer"]
    const rejected = statusCounts["Rejected"]
    const ghosted = statusCounts["Ghosted"]
    const closed = offers + rejected + ghosted
    const activePipeline = submitted - closed

    const interviewing = statusCounts["Interviewing"] + statusCounts["Technical / Exam"]
    const responded = interviewing + offers + rejected
    const responseRate = submitted > 0 ? Math.round((responded / submitted) * 100) : 0
    const interviewRate =
      submitted > 0 ? Math.round(((interviewing + offers) / submitted) * 100) : 0

    const regionBreakdown = REGION_KEYS.map((key) => {
      const meta = LOCATION_FILTERS.find((l) => l.value === key)
      const matched = rows.filter((r) => matchesLocationFilter(r, key))
      const sentInRegion = matched.filter((r) => r.status !== "To Apply").length
      return {
        key,
        label: meta?.label ?? key,
        total: matched.length,
        sent: sentInRegion,
      }
    })
      .filter((r) => r.total > 0)
      .sort((a, b) => b.total - a.total)

    const activityTimeline = Array.from(dateSentCounts.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-10)
      .map(([date, count]) => ({
        date,
        shortDate: date.slice(5).replace("-", "/"),
        count,
      }))

    const maxDailyCount = Math.max(
      1,
      ...activityTimeline.map((item) => item.count)
    )

    const recentSubmitted = rows
      .filter((r) => r.status !== "To Apply")
      .sort((a, b) => {
        const dateCmp = (b.dateSent || "").localeCompare(a.dateSent || "")
        if (dateCmp !== 0) return dateCmp
        return b.updatedAt.localeCompare(a.updatedAt)
      })
      .slice(0, 5)

    return {
      total,
      toApply,
      submitted,
      submittedPct,
      activePipeline,
      closed,
      offers,
      rejected,
      ghosted,
      interviewing,
      responseRate,
      interviewRate,
      statusCounts,
      overdue,
      dueToday,
      upcoming,
      noFollowUp,
      urgentFollowUps: urgentFollowUps.slice(0, 5),
      regionBreakdown,
      activityTimeline,
      maxDailyCount,
      recentSubmitted,
    }
  }, [rows, todayStr])

  return (
    <main className="flex-1 overflow-y-auto bg-[#f8f9fa] p-3 sm:p-6 dark:bg-background">
      <div className="mx-auto max-w-6xl space-y-4 sm:space-y-5">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold tracking-tight text-foreground">
              Application Progress &amp; Stats
            </h2>
            <p className="text-xs text-muted-foreground">
              Live overview of your OJT pipeline, completed applications, and follow-up schedule.
            </p>
          </div>
          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onJumpToTab("all")}
              className="h-9 flex-1 gap-1.5 bg-background text-xs sm:h-7 sm:flex-none"
            >
              View All Rows
              <ArrowRight className="size-3.5" />
            </Button>
            {stats.overdue + stats.dueToday > 0 && (
              <Button
                size="sm"
                onClick={() => onJumpToTab("followup")}
                className="h-9 flex-1 gap-1.5 bg-amber-600 text-xs text-white hover:bg-amber-700 sm:h-7 sm:flex-none dark:bg-amber-600 dark:hover:bg-amber-700"
              >
                <CalendarClock className="size-3.5" />
                Review {stats.overdue + stats.dueToday} Due Follow-ups
              </Button>
            )}
          </div>
        </div>

        {/* Overall Completion Progress Banner */}
        <section className="rounded-lg border bg-card p-4 shadow-2xs">
          <div className="mb-2.5 flex flex-wrap items-baseline justify-between gap-2">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="size-4 text-[#188038] dark:text-emerald-400" />
              <span className="text-sm font-medium text-foreground">
                Completed Applications
              </span>
              <span className="text-xs text-muted-foreground">
                (Sent &amp; beyond &ldquo;To Apply&rdquo;)
              </span>
            </div>
            <div className="flex items-baseline gap-2 font-mono">
              <span className="text-lg font-semibold text-foreground">
                {stats.submitted}
              </span>
              <span className="text-xs text-muted-foreground">
                / {stats.total} tracked ({stats.submittedPct}%)
              </span>
            </div>
          </div>

          <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-[#188038] transition-all duration-300 dark:bg-emerald-500"
              style={{ width: `${stats.submittedPct}%` }}
            />
          </div>

          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
            <span>
              <strong className="font-mono text-foreground">{stats.toApply}</strong>{" "}
              remaining in To Apply queue
            </span>
            <span>
              <strong className="font-mono text-foreground">{stats.closed}</strong>{" "}
              closed outcomes ({stats.offers} offer{stats.offers === 1 ? "" : "s"}, {stats.rejected} rejected, {stats.ghosted} ghosted)
            </span>
          </div>
        </section>

        {/* KPI Cards */}
        <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <KpiCard
            icon={<Send className="size-4 text-blue-600 dark:text-blue-400" />}
            label="Applications Sent"
            value={stats.submitted}
            sublabel={`${stats.toApply} still To Apply`}
            onClick={() => onJumpToTab("active")}
          />
          <KpiCard
            icon={<Briefcase className="size-4 text-violet-600 dark:text-violet-400" />}
            label="Active Pipeline"
            value={stats.activePipeline}
            sublabel={`${stats.interviewing} in interview / exam`}
            onClick={() => onJumpToTab("active")}
          />
          <KpiCard
            icon={<TrendingUp className="size-4 text-emerald-600 dark:text-emerald-400" />}
            label="Response Rate"
            value={`${stats.responseRate}%`}
            sublabel={`${stats.interviewRate}% interview / offer rate`}
          />
          <KpiCard
            icon={<Award className="size-4 text-amber-600 dark:text-amber-400" />}
            label="Offers & Closed"
            value={stats.offers}
            sublabel={`${stats.closed} total closed`}
            onClick={() => onJumpToTab("closed")}
          />
        </section>

        {/* Main 2-column grid */}
        <div className="grid gap-4 lg:grid-cols-12">
          {/* Pipeline by Status */}
          <section className="rounded-lg border bg-card p-4 shadow-2xs lg:col-span-7">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-medium text-foreground">
                Pipeline Breakdown by Status
              </h3>
              <span className="text-[11px] text-muted-foreground">
                Click a status to filter
              </span>
            </div>

            <div className="space-y-2.5">
              {INTERNSHIP_STATUSES.map((status) => {
                const count = stats.statusCounts[status] ?? 0
                const pct =
                  stats.total > 0 ? Math.round((count / stats.total) * 100) : 0
                const style = STATUS_STYLES[status]
                return (
                  <button
                    key={status}
                    type="button"
                    onClick={() => onSelectStatus(status)}
                    className="group flex w-full flex-wrap items-center justify-between gap-x-3 gap-y-1.5 rounded-md px-1.5 py-1.5 text-left transition-colors hover:bg-muted/60 sm:flex-nowrap sm:py-1"
                  >
                    <div className="sm:w-36 sm:shrink-0">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium",
                          style.bg,
                          style.text
                        )}
                      >
                        <span className={cn("size-1.5 rounded-full", style.dot)} />
                        {status}
                      </span>
                    </div>
                    <div className="order-3 h-2 w-full overflow-hidden rounded-full bg-muted sm:order-none sm:flex-1">
                      <div
                        className={cn(
                          "h-full rounded-full transition-all duration-300",
                          style.dot
                        )}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="shrink-0 text-right font-mono text-xs text-muted-foreground group-hover:text-foreground sm:w-16">
                      <span className="font-medium text-foreground">{count}</span>{" "}
                      <span className="text-[10px]">({pct}%)</span>
                    </div>
                  </button>
                )
              })}
            </div>
          </section>

          {/* Follow-up Health */}
          <section className="flex flex-col rounded-lg border bg-card p-4 shadow-2xs lg:col-span-5">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-medium text-foreground">
                Follow-Up Health
              </h3>
              <Clock className="size-4 text-muted-foreground" />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-md border bg-rose-50/60 p-2.5 dark:bg-rose-950/20">
                <div className="text-[11px] text-rose-700 dark:text-rose-300">
                  Overdue
                </div>
                <div className="font-mono text-lg font-semibold text-rose-700 dark:text-rose-300">
                  {stats.overdue}
                </div>
              </div>
              <div className="rounded-md border bg-amber-50/60 p-2.5 dark:bg-amber-950/20">
                <div className="text-[11px] text-amber-700 dark:text-amber-300">
                  Due Today
                </div>
                <div className="font-mono text-lg font-semibold text-amber-700 dark:text-amber-300">
                  {stats.dueToday}
                </div>
              </div>
              <div className="rounded-md border bg-muted/40 p-2.5">
                <div className="text-[11px] text-muted-foreground">Upcoming</div>
                <div className="font-mono text-lg font-semibold text-foreground">
                  {stats.upcoming}
                </div>
              </div>
              <div className="rounded-md border bg-muted/40 p-2.5">
                <div className="text-[11px] text-muted-foreground">
                  No Date Set
                </div>
                <div className="font-mono text-lg font-semibold text-foreground">
                  {stats.noFollowUp}
                </div>
              </div>
            </div>

            <div className="mt-4 flex-1">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">
                  Needs Attention
                </span>
                {stats.urgentFollowUps.length > 0 && (
                  <button
                    type="button"
                    onClick={() => onJumpToTab("followup")}
                    className="text-[11px] font-medium text-[#188038] hover:underline dark:text-emerald-400"
                  >
                    Open Follow-Up Tab
                  </button>
                )}
              </div>

              {stats.urgentFollowUps.length === 0 ? (
                <div className="flex h-24 items-center justify-center rounded-md border border-dashed text-xs text-muted-foreground">
                  All active follow-ups are on track.
                </div>
              ) : (
                <div className="space-y-1.5">
                  {stats.urgentFollowUps.map(({ row, label, isOverdue }) => (
                    <button
                      key={row.id}
                      type="button"
                      onClick={() => onJumpToTab("followup")}
                      className="flex w-full items-center justify-between gap-2 rounded-md border px-2.5 py-1.5 text-left text-xs transition-colors hover:bg-muted/60"
                    >
                      <div className="min-w-0">
                        <div className="truncate font-medium text-foreground">
                          {row.company || "Untitled Company"}
                        </div>
                        <div className="truncate text-[11px] text-muted-foreground">
                          {row.role || "No role"}
                        </div>
                      </div>
                      <Badge
                        variant="secondary"
                        className={cn(
                          "shrink-0 font-mono text-[10px]",
                          isOverdue
                            ? "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300"
                            : "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                        )}
                      >
                        {label}
                      </Badge>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>

        {/* Bottom 2-column grid: Regions + Activity */}
        <div className="grid gap-4 lg:grid-cols-12">
          {/* Location Breakdown */}
          <section className="rounded-lg border bg-card p-4 shadow-2xs lg:col-span-6">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <MapPin className="size-4 text-muted-foreground" />
                <h3 className="text-sm font-medium text-foreground">
                  Applications by Location
                </h3>
              </div>
              <span className="text-[11px] text-muted-foreground">
                Sent / Total
              </span>
            </div>

            {stats.regionBreakdown.length === 0 ? (
              <div className="flex h-32 items-center justify-center rounded-md border border-dashed text-xs text-muted-foreground">
                No location data detected in notes yet.
              </div>
            ) : (
              <div className="space-y-2">
                {stats.regionBreakdown.map((region) => {
                  const sentPct =
                    region.total > 0
                      ? Math.round((region.sent / region.total) * 100)
                      : 0
                  return (
                    <button
                      key={region.key}
                      type="button"
                      onClick={() => onSelectLocation(region.key)}
                      className="flex w-full flex-wrap items-center justify-between gap-x-3 gap-y-1.5 rounded-md px-1.5 py-1.5 text-left transition-colors hover:bg-muted/60 sm:flex-nowrap sm:py-1"
                    >
                      <span className="truncate text-xs text-foreground sm:w-36 sm:shrink-0">
                        {region.label}
                      </span>
                      <div className="order-3 h-2 w-full overflow-hidden rounded-full bg-muted sm:order-none sm:flex-1">
                        <div
                          className="h-full rounded-full bg-[#188038] dark:bg-emerald-500"
                          style={{ width: `${sentPct}%` }}
                        />
                      </div>
                      <span className="shrink-0 text-right font-mono text-xs text-muted-foreground sm:w-16">
                        <strong className="text-foreground">{region.sent}</strong>/
                        {region.total}
                      </span>
                    </button>
                  )
                })}
              </div>
            )}
          </section>

          {/* Daily Send Activity & Recent Sent */}
          <section className="rounded-lg border bg-card p-4 shadow-2xs lg:col-span-6">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-medium text-foreground">
                Sending Activity &amp; Recent Applications
              </h3>
              <span className="font-mono text-[11px] text-muted-foreground">
                {stats.activityTimeline.length > 0
                  ? `Last ${stats.activityTimeline.length} active day${stats.activityTimeline.length === 1 ? "" : "s"}`
                  : "No dates logged"}
              </span>
            </div>

            {stats.activityTimeline.length > 0 ? (
              <div className="mb-4 overflow-x-auto rounded-md border bg-muted/20">
                <div className="flex h-24 min-w-[260px] items-end gap-1.5 px-3 pt-4 pb-2">
                  {stats.activityTimeline.map((item) => {
                    const heightPct = Math.max(
                      12,
                      Math.round((item.count / stats.maxDailyCount) * 100)
                    )
                    return (
                      <div
                        key={item.date}
                        className="flex flex-1 flex-col items-center gap-1"
                        title={`${item.date}: ${item.count} sent`}
                      >
                        <span className="font-mono text-[10px] text-muted-foreground">
                          {item.count}
                        </span>
                        <div className="flex w-full flex-1 items-end justify-center">
                          <div
                            className="w-full max-w-7 rounded-t-sm bg-[#188038]/85 dark:bg-emerald-500/85"
                            style={{ height: `${heightPct}%` }}
                          />
                        </div>
                        <span className="font-mono text-[10px] text-muted-foreground">
                          {item.shortDate}
                        </span>
                      </div>
                    )
                  })}
                </div>
              </div>
            ) : (
              <div className="mb-4 flex h-20 items-center justify-center rounded-md border border-dashed text-xs text-muted-foreground">
                Log a Date Sent on applications to see your daily pace.
              </div>
            )}

            <div className="space-y-1.5">
              <div className="text-xs font-medium text-muted-foreground">
                Recently Submitted
              </div>
              {stats.recentSubmitted.length === 0 ? (
                <div className="text-xs text-muted-foreground">
                  No applications sent yet.
                </div>
              ) : (
                stats.recentSubmitted.map((row) => {
                  const style = STATUS_STYLES[row.status]
                  return (
                    <div
                      key={row.id}
                      className="flex items-center justify-between gap-2 rounded-md border px-2.5 py-1.5 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="truncate font-medium text-foreground">
                          {row.company || "Untitled Company"}
                        </div>
                        <div className="truncate text-[11px] text-muted-foreground">
                          {row.role || "No role"}
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        {row.dateSent && (
                          <span className="font-mono text-[10px] text-muted-foreground">
                            {row.dateSent}
                          </span>
                        )}
                        <span
                          className={cn(
                            "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium",
                            style.bg,
                            style.text
                          )}
                        >
                          {row.status}
                        </span>
                      </div>
                    </div>
                  )
                })
              )}
            </div>
          </section>
        </div>
      </div>
    </main>
  )
}

interface KpiCardProps {
  icon: React.ReactNode
  label: string
  value: number | string
  sublabel: string
  onClick?: () => void
}

function KpiCard({ icon, label, value, sublabel, onClick }: KpiCardProps) {
  const content = (
    <>
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-muted-foreground">
          {label}
        </span>
        {icon}
      </div>
      <div className="mt-1.5 font-mono text-2xl font-semibold tracking-tight text-foreground">
        {value}
      </div>
      <div className="mt-0.5 text-[11px] text-muted-foreground">{sublabel}</div>
    </>
  )

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="rounded-lg border bg-card p-3.5 text-left shadow-2xs transition-colors hover:border-[#188038]/50 hover:bg-muted/30"
      >
        {content}
      </button>
    )
  }

  return (
    <div className="rounded-lg border bg-card p-3.5 shadow-2xs">{content}</div>
  )
}
