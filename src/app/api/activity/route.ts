import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { calculateActivityStats } from "@/lib/activity"

export async function GET() {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    // Limit query to logs within the last 10 days
    const boundaryDate = new Date()
    boundaryDate.setDate(boundaryDate.getDate() - 10)
    const boundaryDateStr = boundaryDate.toISOString()

    const { data, error } = await supabase
      .from("activity_logs")
      .select("action, created_at, ip_address")
      .eq("user_id", user.id)
      .gte("created_at", boundaryDateStr)
      .order("created_at", { ascending: true })

    if (error) return NextResponse.json({ error: error.message }, { status: 500 })

    const stats = calculateActivityStats(data || [])
    return NextResponse.json({ stats })
  } catch (err) {
    console.error("Activity stats error:", err)
    return NextResponse.json({ error: "Failed to load activity" }, { status: 500 })
  }
}
