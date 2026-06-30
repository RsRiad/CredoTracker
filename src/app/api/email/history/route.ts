import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function GET(request: Request) {
  try {
    const supabase = await createClient()

    // Verify admin access
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single()

    if (profile?.role !== "admin") {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 })
    }

    const { searchParams } = new URL(request.url)
    const limit = parseInt(searchParams.get("limit") || "20")
    const page = parseInt(searchParams.get("page") || "1")
    const from = (page - 1) * limit
    const to = from + limit - 1

    // Use admin client to bypass RLS for email_logs
    const adminClient = (await import("@/lib/supabase/admin")).createAdminClient()

    const { data: logs, error, count } = await adminClient
      .from("email_logs")
      .select(`
        id,
        from_email,
        to_emails,
        subject,
        template_name,
        status,
        resend_id,
        created_at
      `, { count: "exact" })
      .order("created_at", { ascending: false })
      .range(from, to)

    if (error) {
      console.error("Email logs query error:", error)
      return NextResponse.json(
        { error: "Failed to fetch email history" },
        { status: 500 }
      )
    }

    // Fetch sender names
    const senderIds = [...new Set((logs || []).map(() => user.id))]
    const { data: senders } = await supabase
      .from("profiles")
      .select("id, name")
      .in("id", senderIds)

    const senderMap = new Map(
      (senders || []).map((s: { id: string; name: string }) => [s.id, s.name])
    )

    const enrichedLogs = (logs || []).map((log) => ({
      ...log,
      sent_by_name: senderMap.get(user.id) || "Admin",
    }))

    return NextResponse.json({
      logs: enrichedLogs,
      total: count || 0,
      page,
      totalPages: Math.ceil((count || 0) / limit),
    })
  } catch (error) {
    console.error("GET /api/email/history error:", error)
    return NextResponse.json(
      { error: "Failed to fetch email history" },
      { status: 500 }
    )
  }
}
