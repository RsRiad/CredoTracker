"use client"

import { CheckCircle, AlertCircle } from "lucide-react"
import { toast } from "sonner"

interface CalendarDay {
  day: number | null
  status: string
}

interface CalendarTabProps {
  calendarDays: CalendarDay[]
  currentMonth: Date
}

export function CalendarTab({ calendarDays, currentMonth }: CalendarTabProps) {
  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-border bg-card p-5 shadow-sm space-y-4">
        {/* Calendar Month Selector */}
        <div className="flex items-center justify-between border-b border-border/55 pb-3">
          <h3 className="font-semibold text-sm">Log History Calendar</h3>
          <div className="flex items-center gap-4 text-xs font-semibold">
            <div className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-full bg-primary" />
              <span className="text-muted-foreground">Logged</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-full bg-rose-500" />
              <span className="text-muted-foreground">Missed</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-full border border-border bg-transparent" />
              <span className="text-muted-foreground">Weekend/Off</span>
            </div>
          </div>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-7 gap-2 text-center text-xs font-semibold text-muted-foreground mb-1 select-none">
          <span>Sun</span>
          <span>Mon</span>
          <span>Tue</span>
          <span>Wed</span>
          <span>Thu</span>
          <span>Fri</span>
          <span>Sat</span>
        </div>

        <div className="grid grid-cols-7 gap-2">
          {calendarDays.map((dayObj, index) => {
            const { day, status } = dayObj
            if (day === null) {
              return <div key={`empty-${index}`} className="aspect-square bg-transparent rounded-xl" />
            }

            let dayBg = "bg-muted/15 text-muted-foreground/40 border border-border/20"
            if (status === "logged") dayBg = "bg-primary/10 border border-primary/20 text-primary hover:bg-primary/15"
            if (status === "missed") dayBg = "bg-rose-500/10 border border-rose-500/20 text-rose-500 hover:bg-rose-500/15"
            if (status === "weekend") dayBg = "bg-muted/40 border border-border/60 text-muted-foreground"
            if (status === "future") dayBg = "bg-muted/10 border border-dashed border-border/40 text-muted-foreground/35 cursor-not-allowed"

            const monthName = currentMonth.toLocaleDateString("en-US", { month: "long" })
            const year = currentMonth.getFullYear()

            return (
              <button
                key={`day-${day}`}
                disabled={status === "future"}
                onClick={() => {
                  if (status === "logged") {
                    toast.info(`Log details for ${monthName} ${day}, ${year} showing...`)
                  } else if (status === "missed") {
                    toast.error(`No log was submitted for ${monthName} ${day}, ${year}.`)
                  }
                }}
                className={`aspect-square rounded-2xl flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors ${dayBg}`}
              >
                <span className="text-sm font-bold">{day}</span>
                {status === "logged" && <CheckCircle className="size-3 text-primary shrink-0" />}
                {status === "missed" && <AlertCircle className="size-3 text-rose-500 shrink-0" />}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
