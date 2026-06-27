import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import type { ApiIntern } from "@/lib/types"
import { calculateActivityStats } from "@/lib/activity"
import { syncInactiveStatuses } from "@/lib/status-sync"

interface InternQueryRow {
  id: string
  start_date: string
  end_date: string
  status: "active" | "away" | "inactive"
  activity_score: "High" | "Medium" | "Low"
  daily_activity: boolean[]
  technologies: string[]
  role_title: string
  profiles: {
    name: string
    email: string
    phone: string | null
    avatar: string | null
  } | {
    name: string
    email: string
    phone: string | null
    avatar: string | null
  }[] | null
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient()
    const { id } = await params

    // If the logged-in user is requesting their own profile, mark them as active on the fly (bypassing RLS)
    const { data: { user } } = await supabase.auth.getUser()
    if (user && user.id === id) {
      const adminClient = (await import("@/lib/supabase/admin")).createAdminClient()
      await adminClient.from('interns').update({ status: 'active' }).eq('id', id)
    }

    // Sync any inactive statuses first
    await syncInactiveStatuses(supabase, 'intern')

    const { data: intern, error } = await supabase
      .from("interns")
      .select(`
        id,
        start_date,
        end_date,
        status,
        activity_score,
        daily_activity,
        technologies,
        role_title,
        profiles (
          name,
          email,
          phone,
          avatar
        )
      `)
      .eq("id", id)
      .single()

    if (error || !intern) {
      return NextResponse.json(
        { error: "Intern not found" },
        { status: 404 }
      )
    }

    const { data: logs } = await supabase
      .from("activity_logs")
      .select("action, ip_address, created_at")
      .eq("user_id", id)
      .order("created_at", { ascending: false })
      .limit(10)

    const activityLogs = (logs || []).map((log) => ({
      time: new Date(log.created_at).toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      }),
      action: log.action,
      ip: log.ip_address,
    }))

    // Compute weekly active seconds
    const weekStart = new Date()
    const day = weekStart.getDay()
    const diff = day === 0 ? 6 : day - 1
    const monday = new Date(weekStart)
    monday.setDate(weekStart.getDate() - diff)
    monday.setHours(0, 0, 0, 0)

    const { data: weekLogs } = await supabase
      .from("activity_logs")
      .select("action, created_at, ip_address")
      .eq("user_id", id)
      .gte("created_at", monday.toISOString())
      .order("created_at", { ascending: true })

    let weeklyActiveSeconds = 0
    if (weekLogs && weekLogs.length > 0) {
      const stats = calculateActivityStats(weekLogs)
      weeklyActiveSeconds = stats.weekSeconds
    }

    const internRow = intern as unknown as InternQueryRow
    const profile = Array.isArray(internRow.profiles) ? internRow.profiles[0] : internRow.profiles
    const result: ApiIntern = {
      id: internRow.id,
      name: profile?.name || "",
      email: profile?.email || "",
      role: internRow.role_title,
      startDate: internRow.start_date,
      endDate: internRow.end_date,
      status: internRow.status,
      activityScore: internRow.activity_score,
      dailyActivity: internRow.daily_activity || [],
      technologies: internRow.technologies,
      phone: profile?.phone || "",
      avatar: profile?.avatar || "",
      weeklyActiveSeconds,
      activityLogs,
    }

    return NextResponse.json({ intern: result })
  } catch (error) {
    console.error("GET /api/interns/[id] error:", error)
    return NextResponse.json(
      { error: "Failed to fetch intern" },
      { status: 500 }
    )
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient()
    const { id } = await params
    const body = await request.json()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    const { data: userProfile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single()

    if (userProfile?.role !== "admin" && user.id !== id) {
      return NextResponse.json(
        { error: "Only admins can update other interns" },
        { status: 403 }
      )
    }

    const isAdmin = userProfile?.role === "admin"
    const isOwnProfile = user.id === id

    const {
      name,
      role,
      phone,
      avatar,
      status,
      activityScore,
      dailyActivity,
      technologies,
      startDate,
      endDate,
    } = body

    // Non-admin users can only update their own name, avatar, and phone
    if (!isAdmin) {
      const allowedFields = ["name", "avatar", "phone"]
      const disallowed = Object.keys(body).filter((k) => k !== "name" && k !== "avatar" && k !== "phone")
      if (disallowed.length > 0 && !disallowed.every((k) => k === "id" || k === undefined)) {
        return NextResponse.json(
          { error: "You can only update your name, avatar, and phone number" },
          { status: 403 }
        )
      }
    }

    const adminClient = (await import("@/lib/supabase/admin")).createAdminClient()

    if (name || phone !== undefined || avatar) {
      const profileUpdate: {
        name?: string
        phone?: string | null
        avatar?: string
      } = {}
      if (name) profileUpdate.name = name
      if (phone !== undefined) profileUpdate.phone = phone
      if (avatar) profileUpdate.avatar = avatar

      const { error: profileError } = await adminClient
        .from("profiles")
        .update(profileUpdate)
        .eq("id", id)

      if (profileError) {
        return NextResponse.json(
          { error: `Failed to update profile: ${profileError.message}` },
          { status: 500 }
        )
      }
    }

    const internUpdate: {
      role_title?: string
      status?: string
      activity_score?: number
      daily_activity?: number[]
      technologies?: string[]
      start_date?: string
      end_date?: string | null
      updated_at?: string
    } = {}
    if (role) internUpdate.role_title = role
    if (status) internUpdate.status = status
    if (activityScore) internUpdate.activity_score = activityScore
    if (dailyActivity) internUpdate.daily_activity = dailyActivity
    if (technologies) internUpdate.technologies = technologies
    if (startDate) internUpdate.start_date = startDate
    if (endDate) internUpdate.end_date = endDate
    internUpdate.updated_at = new Date().toISOString()

    if (Object.keys(internUpdate).length > 1) {
      const { error: internError } = await adminClient
        .from("interns")
        .update(internUpdate)
        .eq("id", id)

      if (internError) {
        return NextResponse.json(
          { error: `Failed to update intern: ${internError.message}` },
          { status: 500 }
        )
      }
    }

    const { data: updated } = await adminClient
      .from("interns")
      .select(`
        id,
        start_date,
        end_date,
        status,
        activity_score,
        daily_activity,
        technologies,
        role_title,
        profiles (
          name,
          email,
          phone,
          avatar
        )
      `)
      .eq("id", id)
      .single()

    if (!updated) {
      return NextResponse.json(
        { error: "Failed to fetch updated intern" },
        { status: 500 }
      )
    }

    const updatedRow = updated as unknown as InternQueryRow
    const profile = Array.isArray(updatedRow.profiles) ? updatedRow.profiles[0] : updatedRow.profiles
    const intern: ApiIntern = {
      id: updatedRow.id,
      name: profile?.name || "",
      email: profile?.email || "",
      role: updatedRow.role_title,
      startDate: updatedRow.start_date,
      endDate: updatedRow.end_date,
      status: updatedRow.status,
      activityScore: updatedRow.activity_score,
      dailyActivity: updatedRow.daily_activity || [],
      technologies: updatedRow.technologies,
      phone: profile?.phone || "",
      avatar: profile?.avatar || "",
      weeklyActiveSeconds: 0,
      activityLogs: [],
    }

    return NextResponse.json({ intern })
  } catch (error) {
    console.error("PUT /api/interns/[id] error:", error)
    return NextResponse.json(
      { error: "Failed to update intern" },
      { status: 500 }
    )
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
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    const { data: userProfile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single()

    if (userProfile?.role !== "admin") {
      return NextResponse.json(
        { error: "Only admins can delete interns" },
        { status: 403 }
      )
    }

    const { error: deleteError } = await supabase
      .from("profiles")
      .delete()
      .eq("id", id)

    if (deleteError) {
      return NextResponse.json(
        { error: `Failed to delete intern: ${deleteError.message}` },
        { status: 500 }
      )
    }

    const adminClient = (await import("@/lib/supabase/admin")).createAdminClient()
    await adminClient.auth.admin.deleteUser(id)

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("DELETE /api/interns/[id] error:", error)
    return NextResponse.json(
      { error: "Failed to delete intern" },
      { status: 500 }
    )
  }
}
