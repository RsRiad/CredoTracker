import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import type { ApiEmployee, PaginatedResponse } from "@/lib/types"
import { syncInactiveStatuses } from "@/lib/status-sync"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get("page") || "1")
    const limit = parseInt(searchParams.get("limit") || "6")
    const search = searchParams.get("search") || ""
    const status = searchParams.get("status")
    const team = searchParams.get("team")

    const supabase = await createClient()

    // Sync any inactive statuses first
    await syncInactiveStatuses(supabase, 'employee')

    let query = supabase
      .from("employees")
      .select(`
        id,
        role_title,
        team,
        status,
        progress,
        joined,
        tasks_completed,
        active_projects,
        technologies,
        profiles!inner (
          name,
          email,
          phone,
          avatar
        )
      `, { count: "exact" })
      .order("joined", { ascending: false })

    if (status && status !== "all") {
      query = query.eq("status", status)
    }

    if (team && team !== "all") {
      query = query.eq("team", team)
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

interface EmployeeQueryRow {
  id: string
  role_title: string
  team: "Frontend" | "Backend" | "Full Stack" | "DevOps" | "Mobile"
  status: "active" | "away" | "inactive"
  progress: number
  joined: string
  tasks_completed: number
  active_projects: number
  technologies: string[]
  profiles: {
    name: string
    email: string
    phone: string | null
    avatar: string | null
  }
}

    const employees: ApiEmployee[] = (data as unknown as EmployeeQueryRow[] || []).map((item: EmployeeQueryRow) => {
      const profile = Array.isArray(item.profiles) ? item.profiles[0] : item.profiles
      return {
        id: item.id,
        name: profile?.name || "",
        email: profile?.email || "",
        role: item.role_title,
        team: item.team,
        status: item.status,
        progress: item.progress,
        joined: item.joined,
        avatar: profile?.avatar || "",
        tasksCompleted: item.tasks_completed,
        activeProjects: item.active_projects,
        technologies: item.technologies || [],
        phone: profile?.phone || "",
      }
    })

    const total = count || 0
    const totalPages = Math.ceil(total / limit)

    const response: PaginatedResponse<ApiEmployee> = {
      data: employees,
      total,
      page,
      totalPages,
    }

    return NextResponse.json(response)
  } catch (error) {
    console.error("GET /api/employees error:", error)
    return NextResponse.json(
      { error: "Failed to fetch employees" },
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
      team,
      status,
      progress,
      joined,
      tasksCompleted,
      activeProjects,
      technologies,
      phone,
      password,
      avatar: passedAvatar,
    } = body

    if (!name || !email || !role || !team) {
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
        { error: "Only admins can create employees" },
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
      role: "employee",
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

    const { error: empError } = await supabase.from("employees").insert({
      id: newUser.user.id,
      role_title: role,
      team,
      status: status || "active",
      progress: Number(progress) || 0,
      joined: joined || new Date().toISOString().split("T")[0],
      tasks_completed: Number(tasksCompleted) || 0,
      active_projects: Number(activeProjects) || 0,
      technologies: technologies || [],
    })

    if (empError) {
      await supabase.from("profiles").delete().eq("id", newUser.user.id)
      await adminClient.auth.admin.deleteUser(newUser.user.id)
      return NextResponse.json(
        { error: `Failed to create employee: ${empError.message}` },
        { status: 500 }
      )
    }

    const employee: ApiEmployee = {
      id: newUser.user.id,
      name,
      email,
      role,
      team,
      status: status || "active",
      progress: Number(progress) || 0,
      joined: joined || new Date().toISOString().split("T")[0],
      avatar,
      tasksCompleted: Number(tasksCompleted) || 0,
      activeProjects: Number(activeProjects) || 0,
      technologies: technologies || [],
      phone: phone || "",
    }

    return NextResponse.json({ employee, password: tempPassword })
  } catch (error) {
    console.error("POST /api/employees error:", error)
    return NextResponse.json(
      { error: "Failed to create employee" },
      { status: 500 }
    )
  }
}
