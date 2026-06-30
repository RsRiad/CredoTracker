"use client"

import { useWorkLogDashboard } from "./hooks/useWorkLogDashboard"
import { DashboardHeader } from "./DashboardHeader"
import { DailyLogTab } from "./tabs/DailyLogTab"
import { MyLogsTab } from "./tabs/MyLogsTab"
import { TeamFeedTab } from "./tabs/TeamFeedTab"
import { CalendarTab } from "./tabs/CalendarTab"
import { AnalyticsTab } from "./tabs/AnalyticsTab"

interface WorkLogDashboardProps {
  role: "employee" | "intern"
  userId: string
  userName: string
  userAvatar?: string
}

export function WorkLogDashboard({ role, userId, userName, userAvatar }: WorkLogDashboardProps) {
  const dashboard = useWorkLogDashboard(userId, userName)

  return (
    <div className="space-y-6">
      <DashboardHeader
        activeTab={dashboard.activeTab}
        onTabChange={dashboard.setActiveTab}
      />

      {/* 1. DAILY LOG TAB */}
      {dashboard.activeTab === "daily" && (
        <DailyLogTab
          todayEntryId={dashboard.todayEntry?.id}
          todayLog={dashboard.todayLog}
          onSaveLog={dashboard.handleSaveLog}
          submitting={dashboard.submitting}
          logsList={dashboard.logsList}
          selectedFilter={dashboard.selectedFilter}
          onFilterChange={dashboard.setSelectedFilter}
          role={role}
          streakCount={dashboard.streakCount}
          weeklyStatus={dashboard.weeklyStatus}
          stats={dashboard.stats.summary}
        />
      )}

      {/* 2. MY LOGS TAB */}
      {dashboard.activeTab === "my-logs" && (
        <MyLogsTab
          filteredMyLogs={dashboard.filteredMyLogs}
          searchQuery={dashboard.searchQuery}
          onSearchChange={dashboard.setSearchQuery}
          filterType={dashboard.filterType}
          onFilterTypeChange={dashboard.setFilterType}
          userId={dashboard.userId}
          onEditLog={dashboard.handleEditLog}
          onDeleteLog={dashboard.handleDeleteLog}
        />
      )}

      {/* 3. TEAM FEED TAB */}
      {dashboard.activeTab === "team-feed" && (
        <TeamFeedTab
          filteredTeamFeed={dashboard.filteredTeamFeed}
          searchQuery={dashboard.searchQuery}
          onSearchChange={dashboard.setSearchQuery}
          filterType={dashboard.filterType}
          onFilterTypeChange={dashboard.setFilterType}
        />
      )}

      {/* 4. CALENDAR TAB */}
      {dashboard.activeTab === "calendar" && (
        <CalendarTab
          calendarDays={dashboard.calendarDays}
          currentMonth={dashboard.currentMonth}
        />
      )}

      {/* 5. ANALYTICS TAB */}
      {dashboard.activeTab === "analytics" && (
        <AnalyticsTab
          categoryAnalyticsData={dashboard.categoryAnalyticsData}
          consistencyData={dashboard.consistencyData}
          streakCount={dashboard.streakCount}
          consistency={dashboard.stats.summary.consistency}
          logsSubmitted={dashboard.stats.summary.logsSubmitted}
          missedDays={dashboard.stats.summary.missedDays}
        />
      )}
    </div>
  )
}
