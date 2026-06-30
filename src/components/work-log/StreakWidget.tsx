"use client"

import { Flame, Check } from "lucide-react"

interface StreakWidgetProps {
  streakCount: number
  // Array of 7 booleans indicating if log was submitted for Mon-Sun
  weeklyStatus: boolean[]
}

export function StreakWidget({ streakCount = 0, weeklyStatus = [false, false, false, false, false, false, false] }: StreakWidgetProps) {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]

  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-sm space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-sm text-card-foreground">Your Streak</h3>
          <p className="text-xs text-muted-foreground">Keep it up!</p>
        </div>
        <div className="flex items-center gap-1 bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400 px-3 py-1 rounded-xl text-xs font-semibold">
          <Flame className="size-4 fill-current" />
          <span>{streakCount} Days</span>
        </div>
      </div>

      <div className="flex items-center justify-between gap-1 pt-1">
        {days.map((day, index) => {
          const isDone = weeklyStatus[index]
          return (
            <div key={day} className="flex flex-col items-center gap-2 flex-1">
              <div
                className={`size-7 rounded-full flex items-center justify-center transition-colors border ${
                  isDone
                    ? "bg-primary border-primary text-primary-foreground"
                    : "bg-transparent border-muted text-transparent"
                }`}
              >
                <Check className="size-3.5 stroke-[3]" />
              </div>
              <span className="text-[10px] font-semibold text-muted-foreground select-none">
                {day}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
