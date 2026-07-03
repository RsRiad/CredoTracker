import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function GET(request: Request) {
  try {
    const supabase = await createClient()

    // Auth verification
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const targetUserId = searchParams.get("userId") || user.id

    // Fetch user profile to verify role
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single()

    const isAdmin = profile?.role === "admin"

    // Non-admin can only query their own stats
    if (!isAdmin && targetUserId !== user.id) {
      return NextResponse.json({ error: "Forbidden: Access restricted to own statistics" }, { status: 403 })
    }

    // Get current date context
    const now = new Date()
    const currentYear = now.getFullYear()
    const currentMonthIndex = now.getMonth() // 0-indexed

    // Calculate boundary (90 days ago) to limit the query size
    const boundaryDate = new Date()
    boundaryDate.setDate(boundaryDate.getDate() - 90)
    const boundaryDateStr = boundaryDate.toISOString().split("T")[0]
    
    // Fetch logs of this user within the last 90 days to compute streak and weekly status
    const { data: allLogs, error: logsError } = await supabase
      .from("work_logs")
      .select("date, work_type")
      .eq("user_id", targetUserId)
      .gte("date", boundaryDateStr)
      .order("date", { ascending: false })

    if (logsError) {
      return NextResponse.json({ error: logsError.message }, { status: 500 })
    }

    const logsMap = new Map<string, string>(
      (allLogs || []).map((l: { date: string; work_type: string }) => [l.date, l.work_type])
    )

    // 1. COMPUTE STREAK
    let streakCount = 0
    const checkDate = new Date()
    const hasLogToday = logsMap.has(checkDate.toISOString().split("T")[0])

    if (!hasLogToday) {
      // If no log today, check if they logged yesterday. If not yesterday either, streak is 0.
      checkDate.setDate(checkDate.getDate() - 1)
    }

    let activeStreak = true
    while (activeStreak) {
      const dateStr = checkDate.toISOString().split("T")[0]
      const dayOfWeek = checkDate.getDay() // 0 = Sun, 6 = Sat
      const isWeekend = dayOfWeek === 0 || dayOfWeek === 6

      if (logsMap.has(dateStr)) {
        streakCount++
      } else if (!isWeekend) {
        // Weekday and no log -> streak breaks!
        activeStreak = false
      }
      // Weekend with no log -> just skip and don't break streak!
      checkDate.setDate(checkDate.getDate() - 1)
      
      // Safety break to prevent infinite loops on deep history
      if (streakCount > 365) break
    }

    // 2. COMPUTE WEEKLY STATUS (Mon-Sun)
    const currentDayOfWeek = now.getDay() // 0 = Sun, 1 = Mon ...
    const daysToMonday = currentDayOfWeek === 0 ? 6 : currentDayOfWeek - 1
    
    const mondayDate = new Date()
    mondayDate.setDate(now.getDate() - daysToMonday)

    const weeklyStatus = []
    for (let i = 0; i < 7; i++) {
      const dayToCheck = new Date(mondayDate)
      dayToCheck.setDate(mondayDate.getDate() + i)
      const dateKey = dayToCheck.toISOString().split("T")[0]
      weeklyStatus.push(logsMap.has(dateKey))
    }

    // 3. COMPUTE MONTHLY METRICS
    const startOfMonth = new Date(currentYear, currentMonthIndex, 1)
    const currentMonthStr = String(currentMonthIndex + 1).padStart(2, "0")
    const prefixStr = `${currentYear}-${currentMonthStr}`

    // Filter logs for current month
    const monthlyLogs = (allLogs || []).filter((l: { date: string; work_type: string }) => l.date.startsWith(prefixStr))
    const logsSubmitted = monthlyLogs.length

    // Calculate total scheduled working days so far (weekdays from 1st of month to today)
    let workingDaysSoFar = 0
    const tempDate = new Date(startOfMonth)
    while (tempDate <= now) {
      const day = tempDate.getDay()
      if (day !== 0 && day !== 6) {
        workingDaysSoFar++
      }
      tempDate.setDate(tempDate.getDate() + 1)
    }

    // Consistency score (avoid divide by zero)
    const consistency = workingDaysSoFar > 0 
      ? Math.min(Math.round((logsSubmitted / workingDaysSoFar) * 100), 100) 
      : 100

    const missedDays = Math.max(workingDaysSoFar - logsSubmitted, 0)

    // Calculate most used category tag
    const counts = new Map<string, number>()
    monthlyLogs.forEach((l: { date: string; work_type: string }) => {
      counts.set(l.work_type, (counts.get(l.work_type) || 0) + 1)
    })

    let mostUsedType = "Feature Dev"
    let maxCount = 0
    counts.forEach((count, type) => {
      if (count > maxCount) {
        maxCount = count
        mostUsedType = type
      }
    })
    
    // Friendly abbreviation
    if (mostUsedType === "Feature Development") mostUsedType = "Feature Dev"
    if (mostUsedType === "UI/UX Design") mostUsedType = "Design"

    return NextResponse.json({
      streakCount,
      weeklyStatus,
      summary: {
        logsSubmitted,
        consistency,
        missedDays,
        mostUsedType
      }
    })
  } catch (error) {
    console.error("GET /api/work-logs/stats error:", error)
    return NextResponse.json({ error: "Failed to compile work log statistics" }, { status: 500 })
  }
}
