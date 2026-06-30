"use client"

import { TodayLogForm, WorkLogSubmitData } from "../TodayLogForm"
import { TeamFeedList, FeedEntry } from "../TeamFeedList"
import { StreakWidget } from "../StreakWidget"
import { QuickFilters } from "../QuickFilters"
import { ReminderWidget } from "../ReminderWidget"
import { SummaryWidget } from "../SummaryWidget"

interface DailyLogTabProps {
  todayEntryId?: string
  todayLog: WorkLogSubmitData | null
  onSaveLog: (data: WorkLogSubmitData) => Promise<void>
  submitting: boolean
  logsList: FeedEntry[]
  selectedFilter: string
  onFilterChange: (filter: string) => void
  role: "employee" | "intern"
  streakCount: number
  weeklyStatus: boolean[]
  stats: {
    logsSubmitted: number
    consistency: number
    missedDays: number
    mostUsedType: string
  }
}

export function DailyLogTab({
  todayEntryId,
  todayLog,
  onSaveLog,
  submitting,
  logsList,
  selectedFilter,
  onFilterChange,
  role,
  streakCount,
  weeklyStatus,
  stats,
}: DailyLogTabProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
      {/* Left Column: Form & Feed */}
      <div className="lg:col-span-2 space-y-6">
        <TodayLogForm
          key={todayEntryId || 'new-log'}
          initialData={todayLog}
          onSubmit={onSaveLog}
          submitting={submitting}
          isLocked={false}
        />

        <TeamFeedList
          entries={logsList}
          selectedFilter={selectedFilter}
          role={role}
          onFilterClick={onFilterChange}
        />
      </div>

      {/* Right Column: Widgets */}
      <div className="space-y-6">
        <StreakWidget
          streakCount={streakCount}
          weeklyStatus={weeklyStatus}
        />

        <QuickFilters
          selectedFilter={selectedFilter}
          onFilterChange={onFilterChange}
        />

        <ReminderWidget
          hasSubmitted={todayLog !== null}
        />

        <SummaryWidget
          logsSubmitted={stats.logsSubmitted}
          consistency={stats.consistency}
          missedDays={stats.missedDays}
          mostUsedType={stats.mostUsedType}
          role={role}
        />
      </div>
    </div>
  )
}
