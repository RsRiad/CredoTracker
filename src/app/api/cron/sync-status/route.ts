import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { syncInactiveStatuses } from "@/lib/status-sync"

/**
 * Cron endpoint to sync inactive statuses for employees and interns.
 * Should be called periodically (e.g., every 15-30 minutes) via:
 * - Vercel Cron Jobs (vercel.json)
 * - External scheduler (e.g., cron-job.org)
 * - Supabase Edge Function
 *
 * Protected by a simple bearer token check for security.
 */
export async function GET(request: Request) {
  try {
    // Optional: verify cron secret to prevent unauthorized access
    const authHeader = request.headers.get("authorization")
    const cronSecret = process.env.CRON_SECRET

    if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const supabase = await createClient()

    // Run both status syncs in parallel
    await Promise.all([
      syncInactiveStatuses(supabase, "employee"),
      syncInactiveStatuses(supabase, "intern"),
    ])

    return NextResponse.json({
      success: true,
      message: "Inactive status sync completed",
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error("Cron sync-status error:", error)
    return NextResponse.json(
      { error: "Failed to sync statuses" },
      { status: 500 }
    )
  }
}
