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
  report_to: string | null
  assignee: {
    name: string
    avatar: string | null
    role: string
  } | {
    name: string
    avatar: string | null
    role: string
  }[] | null
  reporter: {
    name: string
  } | {
    name: string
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
        report_to,
        assignee:profiles!assigned_to (
          name,
          avatar,
          role
        ),
        reporter:profiles!report_to (
          name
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
      const assigneeProfile = Array.isArray(item.assignee) ? item.assignee[0] : item.assignee
      const reporterProfile = Array.isArray(item.reporter) ? item.reporter[0] : item.reporter
      return {
        id: item.id,
        title: item.title,
        description: item.description || "",
        assignedTo: assigneeProfile?.name || "",
        assignedToId: item.assigned_to,
        role: assigneeProfile?.role === "intern" ? "Intern" : "Employee",
        avatar: assigneeProfile?.avatar || "",
        deadline: item.deadline,
        status: item.status,
        priority: item.priority,
        notes: item.notes || "",
        reportTo: reporterProfile?.name || "",
        reportToId: item.report_to || "",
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
      reportToId,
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
        report_to: reportToId || null,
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
        report_to,
        assignee:profiles!assigned_to (
          name,
          avatar,
          role
        ),
        reporter:profiles!report_to (
          name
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
    const assigneeProfile = Array.isArray(taskData.assignee) ? taskData.assignee[0] : taskData.assignee
    const reporterProfile = Array.isArray(taskData.reporter) ? taskData.reporter[0] : taskData.reporter
    const task: ApiTask = {
      id: taskData.id,
      title: taskData.title,
      description: taskData.description || "",
      assignedTo: assigneeProfile?.name || "",
      assignedToId: taskData.assigned_to,
      role: assigneeProfile?.role === "intern" ? "Intern" : "Employee",
      avatar: assigneeProfile?.avatar || "",
      deadline: taskData.deadline,
      status: taskData.status,
      priority: taskData.priority,
      notes: taskData.notes || "",
      reportTo: reporterProfile?.name || "",
      reportToId: taskData.report_to || "",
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
