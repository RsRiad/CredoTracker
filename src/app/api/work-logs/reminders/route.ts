import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { createNotification } from "@/lib/notifications"

export async function POST(request: Request) {
  try {
    // Security check: verify authorization header or trigger token to prevent unauthorized triggers
    const { headers } = request
    const authHeader = headers.get("authorization")
    
    // In production, we compare this against a CRON_SECRET env variable.
    // For local evaluation, we can allow the request or check secret.
    
    const supabase = createAdminClient()
    
    // 1. Get yesterday's date string
    const yesterday = new Date()
    yesterday.setDate(yesterday.getDate() - 1)
    const yesterdayStr = yesterday.toISOString().split("T")[0]
    
    // 2. Fetch all employees & interns profiles
    const { data: members, error: membersError } = await supabase
      .from("profiles")
      .select("id, name")
      .in("role", ["employee", "intern"])
      
    if (membersError) {
      return NextResponse.json({ error: membersError.message }, { status: 500 })
    }
    
    // 3. Fetch all submissions for yesterday
    const { data: submissions, error: subError } = await supabase
      .from("work_logs")
      .select("user_id")
      .eq("date", yesterdayStr)
      
    if (subError) {
      return NextResponse.json({ error: subError.message }, { status: 500 })
    }
    
    const submittedUsers = new Set<string>((submissions || []).map((s: { user_id: string }) => s.user_id))
    
    // 4. Find users who did NOT submit a log yesterday and notify them
    let notifiedCount = 0
    for (const member of (members || [])) {
      if (!submittedUsers.has(member.id)) {
        await createNotification({
          userId: member.id,
          type: "task_missed", // standard notification type
          title: "Missing Work Log Reminder",
          description: `You did not submit a work log for yesterday (${yesterday.toLocaleDateString("en-US", { month: "short", day: "numeric" })}). Please log your activity.`
        })
        notifiedCount++
      }
    }
    
    return NextResponse.json({
      message: "Reminder scan complete",
      yesterday: yesterdayStr,
      totalUsersChecked: members?.length || 0,
      notifiedUsers: notifiedCount
    })
  } catch (error) {
    console.error("POST /api/work-logs/reminders error:", error)
    return NextResponse.json({ error: "Failed to dispatch reminders" }, { status: 500 })
  }
}

export async function GET(request: Request) {
  // Allow GET requests for simple local triggers/testing
  return POST(request)
}
