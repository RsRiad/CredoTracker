"use client"

import { Flame, Sparkles } from "lucide-react"
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts"

interface CategoryDataPoint {
  name: string
  value: number
  color: string
}

interface ConsistencyDataPoint {
  week: string
  rate: number
}

interface AnalyticsTabProps {
  categoryAnalyticsData: CategoryDataPoint[]
  consistencyData: ConsistencyDataPoint[]
  streakCount: number
  consistency: number
  logsSubmitted: number
  missedDays: number
}

const CHART_TOOLTIP_STYLE = {
  borderRadius: "8px",
  border: "1px solid var(--border)",
  background: "var(--background)",
  fontSize: "12px",
}

/** Returns a label and color class based on streak value */
function getStreakLabel(streak: number) {
  if (streak >= 20) return { text: "Streak master", color: "text-amber-500" }
  if (streak >= 10) return { text: "On fire", color: "text-amber-500" }
  if (streak >= 5) return { text: "Active logger", color: "text-amber-500" }
  if (streak >= 1) return { text: "Building momentum", color: "text-blue-500" }
  return { text: "Start logging!", color: "text-muted-foreground" }
}

/** Returns a label and color class based on consistency percentage */
function getConsistencyLabel(consistency: number) {
  if (consistency >= 90) return { text: "Excellent", color: "text-emerald-600" }
  if (consistency >= 75) return { text: "Good Standing", color: "text-emerald-600" }
  if (consistency >= 50) return { text: "Needs Improvement", color: "text-amber-500" }
  return { text: "At Risk", color: "text-rose-500" }
}

/** Returns the color class for the consistency score number */
function getConsistencyScoreColor(consistency: number) {
  if (consistency >= 75) return "text-emerald-600 dark:text-emerald-400"
  if (consistency >= 50) return "text-amber-600 dark:text-amber-400"
  return "text-rose-600 dark:text-rose-400"
}

/** Achievement definitions based on real data */
interface Achievement {
  emoji: string
  title: string
  unlocked: boolean
  bgUnlocked: string
  bgLocked: string
}

function getAchievements(streakCount: number, consistency: number): Achievement[] {
  return [
    {
      emoji: "🔥",
      title: "Streak Champion — 5+ day streak",
      unlocked: streakCount >= 5,
      bgUnlocked: "bg-amber-500/10 border-amber-500/20 text-amber-600",
      bgLocked: "bg-muted/60 border-border text-muted-foreground",
    },
    {
      emoji: "⭐",
      title: "Consistency Star — 90%+ consistency",
      unlocked: consistency >= 90,
      bgUnlocked: "bg-emerald-500/10 border-emerald-500/20 text-emerald-600",
      bgLocked: "bg-muted/60 border-border text-muted-foreground",
    },
    {
      emoji: "🏆",
      title: "Legend — 20+ day streak",
      unlocked: streakCount >= 20,
      bgUnlocked: "bg-violet-500/10 border-violet-500/20 text-violet-600",
      bgLocked: "bg-muted/60 border-border text-muted-foreground",
    },
  ]
}

export function AnalyticsTab({
  categoryAnalyticsData,
  consistencyData,
  streakCount,
  consistency,
  logsSubmitted,
  missedDays,
}: AnalyticsTabProps) {
  const streakLabel = getStreakLabel(streakCount)
  const consistencyLabel = getConsistencyLabel(consistency)
  const scoreColor = getConsistencyScoreColor(consistency)
  const achievements = getAchievements(streakCount, consistency)
  const unlockedCount = achievements.filter(a => a.unlocked).length
  const totalWorkingDays = logsSubmitted + missedDays

  return (
    <div className="space-y-6">
      {/* Consistency Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Streak */}
        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm space-y-2 flex flex-col justify-between h-36 relative overflow-hidden">
          <span className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">Current Streak</span>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-extrabold tracking-tight">
              {streakCount} {streakCount === 1 ? "Day" : "Days"}
            </span>
            {streakCount > 0 && (
              <span className={`text-xs font-bold flex items-center gap-0.5 ${streakLabel.color}`}>
                <Flame className="size-3.5 fill-current" />
                {streakLabel.text}
              </span>
            )}
          </div>
          <p className="text-xs text-muted-foreground">
            {streakCount === 0
              ? "Submit a daily log to start your streak!"
              : "Submit every working day to grow your streak champion score."}
          </p>
        </div>

        {/* Monthly Consistency */}
        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm space-y-2 flex flex-col justify-between h-36 relative overflow-hidden">
          <span className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">Consistency Score</span>
          <div className="flex items-baseline gap-2">
            <span className={`text-4xl font-extrabold tracking-tight ${scoreColor}`}>{consistency}%</span>
            <span className={`text-xs font-bold ${consistencyLabel.color}`}>{consistencyLabel.text}</span>
          </div>
          <p className="text-xs text-muted-foreground">
            Based on {logsSubmitted} logged {logsSubmitted === 1 ? "day" : "days"} out of {totalWorkingDays} scheduled work {totalWorkingDays === 1 ? "day" : "days"} this month.
          </p>
        </div>

        {/* Achievements/Badges */}
        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm space-y-3 flex flex-col justify-between h-36 relative overflow-hidden bg-gradient-to-br from-primary/5 to-transparent">
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">
              Achievements ({unlockedCount}/{achievements.length})
            </span>
            {unlockedCount > 0 && <Sparkles className="size-4 text-primary animate-pulse" />}
          </div>
          <div className="flex items-center gap-3">
            {achievements.map((badge) => (
              <div
                key={badge.title}
                className={`size-11 rounded-xl border flex items-center justify-center text-lg select-none transition-all ${
                  badge.unlocked ? badge.bgUnlocked : badge.bgLocked
                } ${!badge.unlocked ? "opacity-40 grayscale" : ""}`}
                title={badge.unlocked ? `✅ ${badge.title}` : `🔒 ${badge.title}`}
              >
                {badge.emoji}
              </div>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">
            {unlockedCount === achievements.length
              ? "All badges unlocked — you're a work log legend!"
              : "Unlock badges for long streaks and high logging consistency."}
          </p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category breakdown (Pie Chart) */}
        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm space-y-4">
          <h3 className="font-semibold text-sm">Work Category Distribution</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryAnalyticsData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {categoryAnalyticsData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                <Legend
                  verticalAlign="bottom"
                  align="center"
                  iconSize={10}
                  formatter={(value) => <span className="text-xs text-foreground font-medium">{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Weekly performance metrics (Bar Chart) */}
        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm space-y-4">
          <h3 className="font-semibold text-sm">Weekly Activity History</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={consistencyData} margin={{ left: -20, right: 10, top: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                <XAxis dataKey="week" tick={{ fontSize: 11, fill: "#9ca3af" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "#9ca3af" }} domain={[0, 100]} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                <Bar dataKey="rate" fill="var(--primary)" radius={[4, 4, 0, 0]} maxBarSize={28} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  )
}
