import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import type { ApiTask } from "@/lib/types"
import { createNotification } from "@/lib/notifications"

interface TaskQueryRow {
  id: string
  title: string
  description: string | null
  deadline: string
  status: "pending" | "in-progress" | "completed" | "missed"
  priority: "High" | "Medium" | "Low"
  notes: string | null
  assigned_to: string
  profiles: {
    name: string
    avatar: string | null
    role: string
  } | {
    name: string
    avatar: string | null
    role: string
  }[] | null
}

export async function GET(request: Request) {
  try {
    const supabase = await createClient()

    const { data, error } = await supabase
      .from("tasks")
      .select(`
        id,
        title,
        description,
        deadline,
        status,
        priority,
        notes,
        assigned_to,
        profiles!assigned_to (
          name,
          avatar,
          role
        )
      `)
      .order("created_at", { ascending: false })

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      )
    }

    const tasks: ApiTask[] = (data as unknown as TaskQueryRow[] || []).map((item: TaskQueryRow) => {
      const profile = Array.isArray(item.profiles) ? item.profiles[0] : item.profiles
      return {
        id: item.id,
        title: item.title,
        description: item.description || "",
        assignedTo: profile?.name || "",
        assignedToId: item.assigned_to,
        role: profile?.role === "intern" ? "Intern" : "Employee",
        avatar: profile?.avatar || "",
        deadline: item.deadline,
        status: item.status,
        priority: item.priority,
        notes: item.notes || "",
      }
    })

    return NextResponse.json({ data: tasks })
  } catch (error) {
    console.error("GET /api/tasks error:", error)
    return NextResponse.json(
      { error: "Failed to fetch tasks" },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    const body = await request.json()

    const {
      title,
      description,
      assignedToId,
      deadline,
      priority,
      notes,
    } = body

    if (!title || !description || !assignedToId || !deadline || !priority) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      )
    }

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
        { error: "Only admins can create tasks" },
        { status: 403 }
      )
    }

    const { data, error } = await supabase
      .from("tasks")
      .insert({
        title,
        description,
        assigned_to: assignedToId,
        created_by: user.id,
        deadline,
        status: "pending",
        priority,
        notes: notes || "",
      })
      .select(`
        id,
        title,
        description,
        deadline,
        status,
        priority,
        notes,
        assigned_to,
        profiles!assigned_to (
          name,
          avatar,
          role
        )
      `)
      .single()

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      )
    }

    const taskData = data as unknown as TaskQueryRow
    const profile = Array.isArray(taskData.profiles) ? taskData.profiles[0] : taskData.profiles
    const task: ApiTask = {
      id: taskData.id,
      title: taskData.title,
      description: taskData.description || "",
      assignedTo: profile?.name || "",
      assignedToId: taskData.assigned_to,
      role: profile?.role === "intern" ? "Intern" : "Employee",
      avatar: profile?.avatar || "",
      deadline: taskData.deadline,
      status: taskData.status,
      priority: taskData.priority,
      notes: taskData.notes || "",
    }

    // Notify the assigned user
    await createNotification({
      userId: taskData.assigned_to,
      type: "task_created",
      title: "New Task Assigned",
      description: `You've been assigned: ${task.title}`,
    })

    return NextResponse.json({ task })
  } catch (error) {
    console.error("POST /api/tasks error:", error)
    return NextResponse.json(
      { error: "Failed to create task" },
      { status: 500 }
    )
  }
}
