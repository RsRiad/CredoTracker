export interface ActivityStats {
  todaySeconds: number
  weekSeconds: number
  weekTargetSeconds: number // 30 hours
  weekProgressPercent: number
  dailyBreakdown: { date: string; seconds: number }[]
  logs: { time: string; action: "Login" | "Logout"; ip: string }[]
}

function getWeekRange(): { start: Date; end: Date } {
  const now = new Date()
  const day = now.getDay()
  const diff = day === 0 ? 6 : day - 1 // Monday = 0
  const monday = new Date(now)
  monday.setDate(now.getDate() - diff)
  monday.setHours(0, 0, 0, 0)
  const sunday = new Date(monday)
  sunday.setDate(monday.getDate() + 6)
  sunday.setHours(23, 59, 59, 999)
  return { start: monday, end: sunday }
}

export function calculateActivityStats(
  rows: { action: string; created_at: string; ip_address: string | null }[]
): ActivityStats {
  const WEEK_TARGET_SECONDS = 30 * 3600 // 30 hours
  const now = new Date()
  const todayStart = new Date(now)
  todayStart.setHours(0, 0, 0, 0)
  const { start: weekStart, end: weekEnd } = getWeekRange()

  // Pair Login/Logout entries chronologically
  const pairs: { login: Date; logout: Date | null }[] = []
  let openLogin: Date | null = null

  for (const row of rows) {
    const ts = new Date(row.created_at)
    if (row.action === "Login") {
      openLogin = ts
    } else if (row.action === "Logout" && openLogin) {
      pairs.push({ login: openLogin, logout: ts })
      openLogin = null
    }
  }

  // If there's an open login (no logout yet), use now as end time
  if (openLogin) {
    pairs.push({ login: openLogin, logout: now })
  }

  // Calculate durations
  let todaySeconds = 0
  let weekSeconds = 0
  const dailyMap = new Map<string, number>()

  for (const pair of pairs) {
    if (!pair.logout) continue
    const duration = (pair.logout.getTime() - pair.login.getTime()) / 1000

    // Today
    if (pair.login >= todayStart || pair.logout >= todayStart) {
      const loginForToday = pair.login < todayStart ? todayStart : pair.login
      const logoutForToday = pair.logout
      todaySeconds += (logoutForToday.getTime() - loginForToday.getTime()) / 1000
    }

    // This week
    if (pair.logout >= weekStart && pair.login <= weekEnd) {
      const loginForWeek = pair.login < weekStart ? weekStart : pair.login
      const logoutForWeek = pair.logout > weekEnd ? weekEnd : pair.logout
      weekSeconds += (logoutForWeek.getTime() - loginForWeek.getTime()) / 1000
    }

    // Daily breakdown
    const dayKey = pair.login.toLocaleDateString("en-US", {
      weekday: "short", month: "short", day: "numeric",
    })
    dailyMap.set(dayKey, (dailyMap.get(dayKey) || 0) + duration)
  }

  const dailyBreakdown = Array.from(dailyMap.entries()).map(([date, seconds]) => ({
    date,
    seconds: Math.round(seconds),
  }))

  // Format logs for display
  const logs = rows.map((r) => ({
    time: new Date(r.created_at).toLocaleString("en-US", {
      month: "short", day: "numeric", hour: "numeric", minute: "2-digit", hour12: true,
    }),
    action: r.action as "Login" | "Logout",
    ip: r.ip_address || "",
  }))

  return {
    todaySeconds: Math.round(todaySeconds),
    weekSeconds: Math.round(weekSeconds),
    weekTargetSeconds: WEEK_TARGET_SECONDS,
    weekProgressPercent: Math.min(100, Math.round((weekSeconds / WEEK_TARGET_SECONDS) * 100)),
    dailyBreakdown,
    logs,
  }
}

export function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  if (h > 0) return `${h}h ${m}m`
  return `${m}m`
}
