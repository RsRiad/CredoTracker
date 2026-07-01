"use client"

import { Bell, CheckCircle } from "lucide-react"

interface ReminderWidgetProps {
  hasSubmitted: boolean
}

export function ReminderWidget({ hasSubmitted }: ReminderWidgetProps) {
  if (hasSubmitted) {
    return (
      <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-4 shadow-sm flex items-start gap-3.5">
        <div className="size-9 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center shrink-0">
          <CheckCircle className="size-5" />
        </div>
        <div className="space-y-1">
          <h3 className="font-semibold text-sm text-emerald-800 dark:text-emerald-400">Great Job!</h3>
          <p className="text-xs text-emerald-700/80 dark:text-emerald-400/70 leading-relaxed font-medium">
            You have successfully submitted today&apos;s work log. Keep up the high consistency!
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="rounded-2xl border border-amber-500/20 bg-amber-500/5 p-4 shadow-sm flex items-start gap-3.5 animate-pulse">
      <div className="size-9 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center shrink-0">
        <Bell className="size-5 animate-bounce" />
      </div>
      <div className="space-y-1">
        <h3 className="font-semibold text-sm text-amber-800 dark:text-amber-400">Upcoming Reminder</h3>
        <p className="text-xs text-amber-700/80 dark:text-amber-400/70 leading-relaxed font-semibold">
          You have not submitted your log today.
        </p>
        <p className="text-[11px] text-muted-foreground font-medium">
          Don&apos;t forget to submit before 11:59 PM!
        </p>
      </div>
    </div>
  )
}
