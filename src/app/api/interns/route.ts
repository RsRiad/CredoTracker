import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import type { ApiIntern, PaginatedResponse } from "@/lib/types"
import { calculateActivityStats } from "@/lib/activity"
import { syncInactiveStatuses } from "@/lib/status-sync"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get("page") || "1")
    const limit = parseInt(searchParams.get("limit") || "6")
    const search = searchParams.get("search") || ""
    const status = searchParams.get("status")

    const supabase = await createClient()

    // Sync any inactive statuses first
    await syncInactiveStatuses(supabase, 'intern')

    let query = supabase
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
        profiles!inner (
          name,
          email,
          phone,
          avatar
        )
      `, { count: "exact" })
      .order("start_date", { ascending: false })

    if (status) {
      query = query.eq("status", status)
    }

    if (search) {
      query = query.ilike("profiles.name", `%${search}%`)
    }

    const from = (page - 1) * limit
    const to = from + limit - 1
    query = query.range(from, to)

    const { data, error, count } = await query

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      )
    }

interface InternQueryRow {
  id: string
  role_title: string
  start_date: string
  end_date: string
  status: "active" | "away" | "inactive"
  activity_score: "High" | "Medium" | "Low"
  daily_activity: boolean[]
  technologies: string[]
  profiles: {
    name: string
    email: string
    phone: string | null
    avatar: string | null
  }
}

    const interns: ApiIntern[] = (data as unknown as InternQueryRow[] || []).map((item: InternQueryRow) => {
      const profile = Array.isArray(item.profiles) ? item.profiles[0] : item.profiles
      return {
        id: item.id,
        name: profile?.name || "",
        email: profile?.email || "",
        role: item.role_title,
        startDate: item.start_date,
        endDate: item.end_date,
        status: item.status,
        activityScore: item.activity_score,
        dailyActivity: item.daily_activity,
        technologies: item.technologies,
        phone: profile?.phone || "",
        avatar: profile?.avatar || "",
        weeklyActiveSeconds: 0,
        activityLogs: [],
      }
    })

    // Compute weekly active seconds for all fetched interns in batch
    if (interns.length > 0) {
      const weekStart = (() => {
        const now = new Date()
        const day = now.getDay()
        const diff = day === 0 ? 6 : day - 1
        const monday = new Date(now)
        monday.setDate(now.getDate() - diff)
        monday.setHours(0, 0, 0, 0)
        return monday.toISOString()
      })()

      const { data: logs } = await supabase
        .from("activity_logs")
        .select("user_id, action, created_at, ip_address")
        .in("user_id", interns.map((i) => i.id))
        .gte("created_at", weekStart)
        .order("created_at", { ascending: true })

      if (logs) {
        const grouped = new Map<string, { action: string; created_at: string; ip_address: string | null }[]>()
        for (const log of logs) {
          const arr = grouped.get(log.user_id) || []
          arr.push(log)
          grouped.set(log.user_id, arr)
        }

        for (const intern of interns) {
          const userLogs = grouped.get(intern.id) || []
          if (userLogs.length > 0) {
            const stats = calculateActivityStats(userLogs)
            intern.weeklyActiveSeconds = stats.weekSeconds
          }
        }
      }
    }

    const total = count || 0
    const totalPages = Math.ceil(total / limit)

    const response: PaginatedResponse<ApiIntern> = {
      data: interns,
      total,
      page,
      totalPages,
    }

    return NextResponse.json(response)
  } catch (error) {
    console.error("GET /api/interns error:", error)
    return NextResponse.json(
      { error: "Failed to fetch interns" },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    const body = await request.json()

    const {
      name,
      email,
      role,
      phone,
      status,
      activityScore,
      dailyActivity,
      technologies,
      startDate,
      endDate,
      password,
      avatar: passedAvatar,
    } = body

    if (!name || !email || !role || !startDate || !endDate) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      )
    }

    const { data: { user: adminUser } } = await supabase.auth.getUser()
    if (!adminUser) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    const { data: adminProfile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", adminUser.id)
      .single()

    if (adminProfile?.role !== "admin") {
      return NextResponse.json(
        { error: "Only admins can create interns" },
        { status: 403 }
      )
    }

    const randomId = Math.floor(Math.random() * 70) + 1
    const avatar = passedAvatar || `https://i.pravatar.cc/150?img=${randomId}`
    const tempPassword = password || "intern123"

    const adminClient = (await import("@/lib/supabase/admin")).createAdminClient()

    const { data: newUser, error: authError } = await adminClient.auth.admin.createUser({
      email,
      password: tempPassword,
      email_confirm: true,
      user_metadata: { must_change_password: true }
    })

    if (authError) {
      return NextResponse.json(
        { error: `Failed to create user: ${authError.message}` },
        { status: 400 }
      )
    }

    if (!newUser.user) {
      return NextResponse.json(
        { error: "Failed to create user" },
        { status: 500 }
      )
    }

    const { error: profileError } = await supabase.from("profiles").insert({
      id: newUser.user.id,
      email,
      name,
      role: "intern",
      avatar,
      phone: phone || "",
    })

    if (profileError) {
      await adminClient.auth.admin.deleteUser(newUser.user.id)
      return NextResponse.json(
        { error: `Failed to create profile: ${profileError.message}` },
        { status: 500 }
      )
    }

    const { error: internError } = await supabase.from("interns").insert({
      id: newUser.user.id,
      role_title: role,
      start_date: startDate,
      end_date: endDate,
      status: status || "active",
      activity_score: activityScore || "Medium",
      daily_activity: dailyActivity || [false, false, false, false, false, false, false],
      technologies: technologies || [],
    })

    if (internError) {
      await supabase.from("profiles").delete().eq("id", newUser.user.id)
      await adminClient.auth.admin.deleteUser(newUser.user.id)
      return NextResponse.json(
        { error: `Failed to create intern: ${internError.message}` },
        { status: 500 }
      )
    }

    const intern: ApiIntern = {
      id: newUser.user.id,
      name,
      email,
      role,
      startDate,
      endDate,
      status: status || "active",
      activityScore: activityScore || "Medium",
      dailyActivity: dailyActivity || [false, false, false, false, false, false, false],
      technologies: technologies || [],
      phone: phone || "",
      avatar,
      weeklyActiveSeconds: 0,
      activityLogs: [],
    }

    return NextResponse.json({ intern, password: tempPassword })
  } catch (error) {
    console.error("POST /api/interns error:", error)
    return NextResponse.json(
      { error: "Failed to create intern" },
      { status: 500 }
    )
  }
}
