import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import type { ApiEmployee } from "@/lib/types"
import { syncInactiveStatuses } from "@/lib/status-sync"

interface EmployeeQueryRow {
  id: string
  role_title: string
  team: "Frontend" | "Backend" | "Full Stack" | "DevOps" | "Mobile"
  status: "active" | "away" | "inactive"
  progress: number
  joined: string
  tasks_completed: number
  active_projects: number
  technologies: string[] | null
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
      await adminClient.from('employees').update({ status: 'active' }).eq('id', id)
    }

    // Sync any inactive statuses first
    await syncInactiveStatuses(supabase, 'employee')

    const { data: employee, error } = await supabase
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
        profiles (
          name,
          email,
          phone,
          avatar
        )
      `)
      .eq("id", id)
      .single()

    if (error || !employee) {
      return NextResponse.json(
        { error: "Employee not found" },
        { status: 404 }
      )
    }

    const empRow = employee as unknown as EmployeeQueryRow
    const profile = Array.isArray(empRow.profiles) ? empRow.profiles[0] : empRow.profiles
    const result: ApiEmployee = {
      id: empRow.id,
      name: profile?.name || "",
      email: profile?.email || "",
      role: empRow.role_title,
      team: empRow.team,
      status: empRow.status,
      progress: empRow.progress,
      joined: empRow.joined,
      avatar: profile?.avatar || "",
      tasksCompleted: empRow.tasks_completed,
      activeProjects: empRow.active_projects,
      technologies: empRow.technologies || [],
      phone: profile?.phone || "",
    }

    return NextResponse.json({ employee: result })
  } catch (error) {
    console.error("GET /api/employees/[id] error:", error)
    return NextResponse.json(
      { error: "Failed to fetch employee" },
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

    const isAdmin = userProfile?.role === "admin"
    const isOwnProfile = user.id === id

    if (!isAdmin && !isOwnProfile) {
      return NextResponse.json(
        { error: "Only admins can update other employees" },
        { status: 403 }
      )
    }

    if (!isAdmin) {
      const allowedFields = ["name", "avatar", "phone", "technologies"]
      const disallowed = Object.keys(body).filter(
        (k) => k !== "name" && k !== "avatar" && k !== "phone" && k !== "technologies"
      )
      if (disallowed.length > 0 && !disallowed.every((k) => k === "id" || k === undefined)) {
        return NextResponse.json(
          { error: "You can only update your name, avatar, phone number, and technologies" },
          { status: 403 }
        )
      }
    }

    const {
      name,
      role,
      team,
      status,
      progress,
      joined,
      tasksCompleted,
      activeProjects,
      technologies,
      phone,
      avatar,
    } = body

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

    const empUpdate: {
      role_title?: string
      team?: "Frontend" | "Backend" | "Full Stack" | "DevOps" | "Mobile"
      status?: "active" | "away" | "inactive"
      progress?: number
      joined?: string
      tasks_completed?: number
      active_projects?: number
      technologies?: string[]
      updated_at?: string
    } = {}
    if (role) empUpdate.role_title = role
    if (team) empUpdate.team = team as "Frontend" | "Backend" | "Full Stack" | "DevOps" | "Mobile"
    if (status) empUpdate.status = status as "active" | "away" | "inactive"
    if (progress !== undefined) empUpdate.progress = Number(progress)
    if (joined) empUpdate.joined = joined
    if (tasksCompleted !== undefined) empUpdate.tasks_completed = Number(tasksCompleted)
    if (activeProjects !== undefined) empUpdate.active_projects = Number(activeProjects)
    if (technologies) empUpdate.technologies = technologies
    empUpdate.updated_at = new Date().toISOString()

    if (Object.keys(empUpdate).length > 1) {
      const { error: empError } = await adminClient
        .from("employees")
        .update(empUpdate)
        .eq("id", id)

      if (empError) {
        return NextResponse.json(
          { error: `Failed to update employee details: ${empError.message}` },
          { status: 500 }
        )
      }
    }

    const { data: updated } = await adminClient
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
        { error: "Failed to fetch updated employee" },
        { status: 500 }
      )
    }

    const updatedRow = updated as unknown as EmployeeQueryRow
    const profile = Array.isArray(updatedRow.profiles) ? updatedRow.profiles[0] : updatedRow.profiles
    const employee: ApiEmployee = {
      id: updatedRow.id,
      name: profile?.name || "",
      email: profile?.email || "",
      role: updatedRow.role_title,
      team: updatedRow.team,
      status: updatedRow.status,
      progress: updatedRow.progress,
      joined: updatedRow.joined,
      avatar: profile?.avatar || "",
      tasksCompleted: updatedRow.tasks_completed,
      activeProjects: updatedRow.active_projects,
      technologies: updatedRow.technologies || [],
      phone: profile?.phone || "",
    }

    return NextResponse.json({ employee })
  } catch (error) {
    console.error("PUT /api/employees/[id] error:", error)
    return NextResponse.json(
      { error: "Failed to update employee" },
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
        { error: "Only admins can delete employees" },
        { status: 403 }
      )
    }

    const { error: deleteError } = await supabase
      .from("profiles")
      .delete()
      .eq("id", id)

    if (deleteError) {
      return NextResponse.json(
        { error: `Failed to delete employee: ${deleteError.message}` },
        { status: 500 }
      )
    }

    const adminClient = (await import("@/lib/supabase/admin")).createAdminClient()
    await adminClient.auth.admin.deleteUser(id)

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("DELETE /api/employees/[id] error:", error)
    return NextResponse.json(
      { error: "Failed to delete employee" },
      { status: 500 }
    )
  }
}
