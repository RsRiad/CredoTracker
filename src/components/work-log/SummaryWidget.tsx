"use client"

import Link from "next/link"
import { FileText, TrendingUp, Calendar, Tag, ArrowRight } from "lucide-react"

interface SummaryWidgetProps {
  logsSubmitted: number
  consistency: number // percentage, e.g. 92
  missedDays: number
  mostUsedType: string
  role: "admin" | "employee" | "intern"
}

export function SummaryWidget({
  logsSubmitted = 0,
  consistency = 0,
  missedDays = 0,
  mostUsedType = "N/A",
  role
}: SummaryWidgetProps) {
  const analyticsHref = role === "admin" ? "/admin/work-logs?tab=analytics" : `/${role}/work-logs?tab=analytics`

  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-sm space-y-4">
      <h3 className="font-semibold text-sm text-card-foreground">This Month Summary</h3>

      <div className="grid grid-cols-2 gap-3">
        {/* Logs Submitted */}
        <div className="border border-border/60 bg-muted/20 rounded-xl p-3.5 flex flex-col justify-between h-24">
          <span className="text-xs text-muted-foreground font-medium">Logs Submitted</span>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-bold tracking-tight">{logsSubmitted}</span>
            <div className="size-8 rounded-lg bg-blue-500/10 text-blue-600 flex items-center justify-center">
              <FileText className="size-4" />
            </div>
          </div>
        </div>

        {/* Consistency */}
        <div className="border border-border/60 bg-muted/20 rounded-xl p-3.5 flex flex-col justify-between h-24">
          <span className="text-xs text-muted-foreground font-medium">Consistency</span>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-bold tracking-tight text-emerald-600 dark:text-emerald-400">
              {consistency}%
            </span>
            <div className="size-8 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <TrendingUp className="size-4" />
            </div>
          </div>
        </div>

        {/* Missed Days */}
        <div className="border border-border/60 bg-muted/20 rounded-xl p-3.5 flex flex-col justify-between h-24">
          <span className="text-xs text-muted-foreground font-medium">Missed Days</span>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-bold tracking-tight text-rose-600 dark:text-rose-400">
              {missedDays}
            </span>
            <div className="size-8 rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center">
              <Calendar className="size-4" />
            </div>
          </div>
        </div>

        {/* Most Used Type */}
        <div className="border border-border/60 bg-muted/20 rounded-xl p-3.5 flex flex-col justify-between h-24 overflow-hidden">
          <span className="text-xs text-muted-foreground font-medium truncate">Most Used Type</span>
          <div className="flex items-center justify-between gap-1">
            <span className="text-xs font-bold truncate text-primary uppercase max-w-[70%]">
              {mostUsedType}
            </span>
            <div className="size-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <Tag className="size-4" />
            </div>
          </div>
        </div>
      </div>

      <Link
        href={analyticsHref}
        className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground hover:text-foreground font-semibold py-1.5 transition-colors group"
      >
        <span>View Full Analytics</span>
        <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
      </Link>
    </div>
  )
}
