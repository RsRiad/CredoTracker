import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient()
    const { id } = await params

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { data, error } = await supabase
      .from("work_logs")
      .select(`
        id,
        user_id,
        date,
        work_type,
        description,
        output,
        company_benefit,
        attachment_url,
        is_editable,
        created_at,
        profiles!user_id (
          name,
          avatar,
          role
        )
      `)
      .eq("id", id)
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 404 })
    }

    const p: { name?: string | null; avatar?: string | null; role?: string | null } | null = Array.isArray(data.profiles) ? data.profiles[0] : data.profiles
    const logDetails = {
      id: data.id,
      userId: data.user_id,
      userName: p?.name || "Unknown",
      userAvatar: p?.avatar || "",
      userRole: p?.role || "employee",
      date: data.date,
      workType: data.work_type,
      description: data.description,
      output: data.output,
      companyBenefit: data.company_benefit,
      attachmentUrl: data.attachment_url || undefined,
      isEditable: data.is_editable,
    }

    return NextResponse.json({ data: logDetails })
  } catch (error) {
    console.error("GET /api/work-logs/[id] error:", error)
    return NextResponse.json({ error: "Failed to fetch work log" }, { status: 500 })
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient()
    const { id } = await params

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const { workType, description, output, companyBenefit, attachmentUrl } = body

    if (!workType || !description || !output || !companyBenefit) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // Fetch existing log to verify ownership and date lock
    const { data: existingLog, error: fetchError } = await supabase
      .from("work_logs")
      .select("user_id, date")
      .eq("id", id)
      .single()

    if (fetchError || !existingLog) {
      return NextResponse.json({ error: "Work log not found" }, { status: 404 })
    }

    // Fetch user profile to verify role
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single()

    const isAdmin = profile?.role === "admin"

    // If user is not admin, enforce ownership and time lock
    if (!isAdmin) {
      if (existingLog.user_id !== user.id) {
        return NextResponse.json({ error: "Forbidden: You do not own this work log" }, { status: 403 })
      }

      // Check date: if log date is not today's calendar date, it is locked.
      const todayStr = new Date().toISOString().split("T")[0]
      if (existingLog.date !== todayStr) {
        return NextResponse.json({ error: "Deadline passed: Only administrators can edit historical logs." }, { status: 400 })
      }
    }

    // Perform database update
    const { data, error } = await supabase
      .from("work_logs")
      .update({
        work_type: workType,
        description,
        output,
        company_benefit: companyBenefit,
        attachment_url: attachmentUrl || null,
        updated_at: new Date().toISOString()
      })
      .eq("id", id)
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ data, message: "Work log updated successfully" })
  } catch (error) {
    console.error("PUT /api/work-logs/[id] error:", error)
    return NextResponse.json({ error: "Failed to update work log" }, { status: 500 })
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient()
    const { id } = await params

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Fetch user role - only admin can delete logs
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single()

    if (profile?.role !== "admin") {
      return NextResponse.json({ error: "Forbidden: Only administrators can delete work logs" }, { status: 403 })
    }

    const { error } = await supabase
      .from("work_logs")
      .delete()
      .eq("id", id)

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ message: "Work log deleted successfully" })
  } catch (error) {
    console.error("DELETE /api/work-logs/[id] error:", error)
    return NextResponse.json({ error: "Failed to delete work log" }, { status: 500 })
  }
}
