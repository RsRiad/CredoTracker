import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function GET(request: Request) {
  try {
    const supabase = await createClient()

    // 1. Auth + role check in one step
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // 2. Fetch profile, members, and month logs in parallel
    const now = new Date()
    const currentYear = now.getFullYear()
    const currentMonthIndex = now.getMonth()
    const currentMonthStr = String(currentMonthIndex + 1).padStart(2, "0")
    const monthPrefix = `${currentYear}-${currentMonthStr}`

    const [profileResult, membersResult, monthLogsResult] = await Promise.all([
      // Verify admin role
      supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single(),
      // Fetch all employees and interns profiles
      supabase
        .from("profiles")
        .select(`
          id,
          name,
          role,
          avatar,
          employees!id (
            team
          ),
          interns!id (
            role_title
          )
        `)
        .in("role", ["employee", "intern"]),
      // Fetch all logs for this month
      supabase
        .from("work_logs")
        .select("user_id, date")
        .gte("date", `${monthPrefix}-01`),
    ])

    if (profileResult.data?.role !== "admin") {
      return NextResponse.json({ error: "Forbidden: Admin access only" }, { status: 403 })
    }

    if (membersResult.error) {
      return NextResponse.json({ error: membersResult.error.message }, { status: 500 })
    }

    if (monthLogsResult.error) {
      return NextResponse.json({ error: monthLogsResult.error.message }, { status: 500 })
    }

    const members = membersResult.data
    const monthLogs = monthLogsResult.data

    // Map logs to users: Map<userId, Set<dateStr>>
    const userLogsMap = new Map<string, Set<string>>()
    monthLogs?.forEach((l: { user_id: string; date: string }) => {
      if (!userLogsMap.has(l.user_id)) {
        userLogsMap.set(l.user_id, new Set())
      }
      userLogsMap.get(l.user_id)!.add(l.date)
    })

    // Calculate dates context
    const todayStr = now.toISOString().split("T")[0]
    
    // Monday of current week
    const currentDayOfWeek = now.getDay()
    const daysToMonday = currentDayOfWeek === 0 ? 6 : currentDayOfWeek - 1
    const mondayDate = new Date()
    mondayDate.setDate(now.getDate() - daysToMonday)

    // Calculate elapsed weekdays this week
    const weekdaysThisWeek: string[] = []
    const tempWeek = new Date(mondayDate)
    while (tempWeek <= now) {
      const day = tempWeek.getDay()
      if (day !== 0 && day !== 6) {
        weekdaysThisWeek.push(tempWeek.toISOString().split("T")[0])
      }
      tempWeek.setDate(tempWeek.getDate() + 1)
    }

    // Calculate elapsed weekdays this month
    const weekdaysThisMonth: string[] = []
    const tempMonth = new Date(currentYear, currentMonthIndex, 1)
    while (tempMonth <= now) {
      const day = tempMonth.getDay()
      if (day !== 0 && day !== 6) {
        weekdaysThisMonth.push(tempMonth.toISOString().split("T")[0])
      }
      tempMonth.setDate(tempMonth.getDate() + 1)
    }

    // 4. Compute missing records for each user
    const missingData = (members || []).map((m: {
      id: string;
      name: string;
      role: string;
      avatar: string | null;
      employees?: { team: string } | { team: string }[] | null;
      interns?: { role_title: string } | { role_title: string }[] | null;
    }) => {
      const logsSet = userLogsMap.get(m.id) || new Set<string>()
      const empInfo = Array.isArray(m.employees) ? m.employees[0] : m.employees
      const internInfo = Array.isArray(m.interns) ? m.interns[0] : m.interns
      
      const missedToday = !logsSet.has(todayStr)

      // Count missed days this week
      let missedThisWeek = 0
      weekdaysThisWeek.forEach((dateStr) => {
        if (!logsSet.has(dateStr)) {
          missedThisWeek++
        }
      })

      // Count missed days this month
      let missedThisMonth = 0
      weekdaysThisMonth.forEach((dateStr) => {
        if (!logsSet.has(dateStr)) {
          missedThisMonth++
        }
      })

      // Calculate consecutive missed weekdays going backwards
      let consecutiveMissed = 0
      const checkDate = new Date()
      // If they logged today, consecutive missed is 0
      let activeCheck = !logsSet.has(todayStr)
      
      // If we are check date and it is weekend, don't start with missed today check
      const currentDay = checkDate.getDay()
      if (currentDay === 0 || currentDay === 6) {
        activeCheck = false
      }

      while (activeCheck) {
        // Go back one day
        checkDate.setDate(checkDate.getDate() - 1)
        const dateStr = checkDate.toISOString().split("T")[0]
        const day = checkDate.getDay()
        const isWeekend = day === 0 || day === 6

        if (logsSet.has(dateStr)) {
          activeCheck = false
        } else if (!isWeekend) {
          consecutiveMissed++
        }

        // Limit search to current month to prevent infinite lookback
        if (checkDate < new Date(currentYear, currentMonthIndex, 1)) {
          break
        }
      }

      // If missed today, add it to count
      if (missedToday && now.getDay() !== 0 && now.getDay() !== 6) {
        consecutiveMissed++
      }

      return {
        id: m.id,
        userName: m.name,
        role: m.role,
        avatar: m.avatar || "",
        team: empInfo?.team || internInfo?.role_title || "Development",
        missedToday,
        missedThisWeek,
        missedThisMonth,
        consecutiveMissed
      }
    })

    return NextResponse.json({ data: missingData })
  } catch (error) {
    console.error("GET /api/work-logs/missing error:", error)
    return NextResponse.json({ error: "Failed to compile missing submissions logs" }, { status: 500 })
  }
}
