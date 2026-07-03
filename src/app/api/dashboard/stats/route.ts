import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

interface MonthlyData {
  name: string
  completed: number
}

interface StatusData {
  name: string
  value: number
  color: string
  percent: string
}

interface PerformancePerson {
  rank: number
  name: string
  role: string
  tasksGiven: number
  completed: number
  missed: number
  score: number
  avatar: string
}

const MONTH_NAMES = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
]

interface StatItem {
  value: number
  change: string
}

interface DashboardStats {
  stats: {
    totalEmployees: StatItem
    totalInterns: StatItem
    activeTasks: StatItem
    missedTasks: StatItem
  }
  monthlyData: MonthlyData[]
  statusData: StatusData[]
  totalTasks: number
  performance: PerformancePerson[]
}

// In-memory cache for stats
interface CacheEntry {
  timestamp: number
  data: DashboardStats
}
const statsCache = new Map<string, CacheEntry>()
const CACHE_TTL_MS = 5 * 60 * 1000 // 5 minutes

export async function GET(request: Request) {
  try {
    const supabase = await createClient()

    // 1. Verify user is authenticated and has admin privileges
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { data: userProfile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single()

    if (userProfile?.role !== "admin") {
      return NextResponse.json({ error: "Forbidden: Admins only" }, { status: 403 })
    }

    const url = new URL(request.url)
    const year = parseInt(url.searchParams.get("year") || String(new Date().getFullYear()), 10)
    const monthParam = url.searchParams.get("month")
    const month = monthParam !== null ? parseInt(monthParam, 10) : new Date().getMonth()

    // 2. Check in-memory cache
    const cacheKey = `${year}-${month}`
    const cachedEntry = statsCache.get(cacheKey)
    if (cachedEntry && (Date.now() - cachedEntry.timestamp < CACHE_TTL_MS)) {
      return NextResponse.json(cachedEntry.data)
    }

    // ── Stat Cards ─────────────────────────────────────────────

    // Month dates for the selected period
    const thisMonthStart = new Date(year, month, 1).toISOString()
    const nextMonthStart = new Date(year, month + 1, 1).toISOString()
    const lastMonthStart = new Date(year, month - 1, 1).toISOString()

    const yearStart = new Date(year, 0, 1).toISOString()
    const yearEnd = new Date(year + 1, 0, 1).toISOString()

    // Execute 18 independent queries concurrently
    const [
      { count: empCount },
      { count: internCount },
      { count: activeTaskCount },
      { count: missedTaskCount },
      { count: empsThisMonth },
      { count: empsLastMonth },
      { count: internsThisMonth },
      { count: internsLastMonth },
      { count: activeThisMonth },
      { count: activeLastMonth },
      { count: missedThisMonth },
      { count: missedLastMonth },
      { data: yearTasks },
      { count: completedCount },
      { count: inProgressCount },
      { count: pendingCount },
      { count: monthMissedCount },
      { data: allTasks },
    ] = await Promise.all([
      supabase.from("employees").select("id", { count: "exact", head: true }).lt("created_at", nextMonthStart),
      supabase.from("interns").select("id", { count: "exact", head: true }).lt("created_at", nextMonthStart),
      supabase.from("tasks").select("id", { count: "exact", head: true }).in("status", ["pending", "in-progress"]).lt("created_at", nextMonthStart),
      supabase.from("tasks").select("id", { count: "exact", head: true }).eq("status", "missed").lt("created_at", nextMonthStart),
      supabase.from("employees").select("id", { count: "exact", head: true }).gte("created_at", thisMonthStart).lt("created_at", nextMonthStart),
      supabase.from("employees").select("id", { count: "exact", head: true }).gte("created_at", lastMonthStart).lt("created_at", thisMonthStart),
      supabase.from("interns").select("id", { count: "exact", head: true }).gte("created_at", thisMonthStart).lt("created_at", nextMonthStart),
      supabase.from("interns").select("id", { count: "exact", head: true }).gte("created_at", lastMonthStart).lt("created_at", thisMonthStart),
      supabase.from("tasks").select("id", { count: "exact", head: true }).in("status", ["pending", "in-progress"]).gte("created_at", thisMonthStart).lt("created_at", nextMonthStart),
      supabase.from("tasks").select("id", { count: "exact", head: true }).in("status", ["pending", "in-progress"]).gte("created_at", lastMonthStart).lt("created_at", thisMonthStart),
      supabase.from("tasks").select("id", { count: "exact", head: true }).eq("status", "missed").gte("created_at", thisMonthStart).lt("created_at", nextMonthStart),
      supabase.from("tasks").select("id", { count: "exact", head: true }).eq("status", "missed").gte("created_at", lastMonthStart).lt("created_at", thisMonthStart),
      supabase.from("tasks").select("status, deadline").gte("deadline", yearStart).lt("deadline", yearEnd),
      supabase.from("tasks").select("id", { count: "exact", head: true }).eq("status", "completed").gte("deadline", thisMonthStart).lt("deadline", nextMonthStart),
      supabase.from("tasks").select("id", { count: "exact", head: true }).eq("status", "in-progress").gte("deadline", thisMonthStart).lt("deadline", nextMonthStart),
      supabase.from("tasks").select("id", { count: "exact", head: true }).eq("status", "pending").gte("deadline", thisMonthStart).lt("deadline", nextMonthStart),
      supabase.from("tasks").select("id", { count: "exact", head: true }).eq("status", "missed").gte("deadline", thisMonthStart).lt("deadline", nextMonthStart),
      supabase.from("tasks").select("assigned_to, status").gte("deadline", thisMonthStart).lt("deadline", nextMonthStart),
    ])

    function calcChange(current: number, previous: number): string {
      if (previous === 0) return current > 0 ? `↑ 100% from last month` : "No change"
      const pct = Math.round(((current - previous) / previous) * 100)
      if (pct > 0) return `↑ ${pct}% from last month`
      if (pct < 0) return `↓ ${Math.abs(pct)}% from last month`
      return "No change"
    }

    const stats = {
      totalEmployees: { value: empCount ?? 0, change: calcChange(empsThisMonth ?? 0, empsLastMonth ?? 0) },
      totalInterns: { value: internCount ?? 0, change: calcChange(internsThisMonth ?? 0, internsLastMonth ?? 0) },
      activeTasks: { value: activeTaskCount ?? 0, change: calcChange(activeThisMonth ?? 0, activeLastMonth ?? 0) },
      missedTasks: { value: missedTaskCount ?? 0, change: calcChange(missedThisMonth ?? 0, missedLastMonth ?? 0) },
    }

    // ── Monthly Task Completion Chart ──────────────────────────

    const monthlyData: MonthlyData[] = MONTH_NAMES.map((name, idx) => {
      const monthTasks = (yearTasks || []).filter((t) => {
        const d = new Date(t.deadline)
        return d.getMonth() === idx
      })
      const total = monthTasks.length
      const completed = monthTasks.filter((t) => t.status === "completed").length
      const rate = total > 0 ? Math.round((completed / total) * 100) : 0
      return { name, completed: rate }
    })

    // ── Task Status Donut (filtered for selected month/year) ──

    const totalTasks = (completedCount ?? 0) + (inProgressCount ?? 0) + (monthMissedCount ?? 0) + (pendingCount ?? 0)

    function pct(val: number): string {
      if (totalTasks === 0) return "0%"
      return `${Math.round((val / totalTasks) * 100)}%`
    }

    const statusData: StatusData[] = [
      { name: "Completed", value: completedCount ?? 0, color: "#86efac", percent: pct(completedCount ?? 0) },
      { name: "In Progress", value: inProgressCount ?? 0, color: "#fcd34d", percent: pct(inProgressCount ?? 0) },
      { name: "Pending", value: pendingCount ?? 0, color: "#93c5fd", percent: pct(pendingCount ?? 0) },
      { name: "Missed", value: monthMissedCount ?? 0, color: "#fca5a5", percent: pct(monthMissedCount ?? 0) },
    ]

    // ── Performance Table (filtered for selected month/year) ──

    // Aggregate per user
    const userTaskMap = new Map<string, { given: number; completed: number; missed: number }>()
    for (const t of allTasks || []) {
      const uid = t.assigned_to
      if (!userTaskMap.has(uid)) userTaskMap.set(uid, { given: 0, completed: 0, missed: 0 })
      const entry = userTaskMap.get(uid)!
      entry.given++
      if (t.status === "completed") entry.completed++
      if (t.status === "missed") entry.missed++
    }

    // Get user profiles for the users who have tasks
    const userIds = Array.from(userTaskMap.keys())
    const profileMap = new Map<string, { name: string; avatar: string; role: string }>()

    if (userIds.length > 0) {
      const { data: profiles } = await supabase
        .from("profiles")
        .select("id, name, avatar, role")
        .in("id", userIds)

      for (const p of profiles || []) {
        profileMap.set(p.id, { name: p.name, avatar: p.avatar || "", role: p.role })
      }
    }

    // Build performance list sorted by score
    const performanceList: PerformancePerson[] = []
    for (const [uid, data] of userTaskMap.entries()) {
      const profile = profileMap.get(uid)
      if (!profile) continue
      const score = data.given > 0 ? Math.round((data.completed / data.given) * 100) : 0
      performanceList.push({
        rank: 0,
        name: profile.name,
        role: profile.role === "intern" ? "Intern" : "Employee",
        tasksGiven: data.given,
        completed: data.completed,
        missed: data.missed,
        score,
        avatar: profile.avatar,
      })
    }

    performanceList.sort((a, b) => b.score - a.score || b.completed - a.completed)
    performanceList.forEach((p, i) => (p.rank = i + 1))
    const topPerformers = performanceList.slice(0, 5)

    const resultData = {
      stats,
      monthlyData,
      statusData,
      totalTasks,
      performance: topPerformers,
    }

    statsCache.set(cacheKey, {
      timestamp: Date.now(),
      data: resultData
    })

    return NextResponse.json(resultData)
  } catch (error) {
    console.error("GET /api/dashboard/stats error:", error)
    return NextResponse.json(
      { error: "Failed to fetch dashboard stats" },
      { status: 500 }
    )
  }
}
