import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { createNotification } from "@/lib/notifications"
import type { ApiTask } from "@/lib/types"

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

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient()
    const { id } = await params

    const { data: task, error } = await supabase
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
      .eq("id", id)
      .single()

    if (error || !task) {
      return NextResponse.json(
        { error: "Task not found" },
        { status: 404 }
      )
    }



    const taskRow = task as unknown as TaskQueryRow
    const profile = Array.isArray(taskRow.profiles) ? taskRow.profiles[0] : taskRow.profiles
    const result: ApiTask = {
      id: taskRow.id,
      title: taskRow.title,
      description: taskRow.description || "",
      assignedTo: profile?.name || "",
      assignedToId: taskRow.assigned_to,
      role: profile?.role === "intern" ? "Intern" : "Employee",
      avatar: profile?.avatar || "",
      deadline: taskRow.deadline,
      status: taskRow.status,
      priority: taskRow.priority,
      notes: taskRow.notes || "",
    }

    return NextResponse.json({ task: result })
  } catch (error) {
    console.error("GET /api/tasks/[id] error:", error)
    return NextResponse.json(
      { error: "Failed to fetch task" },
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

    // Fetch the task first to check assignment
    const { data: taskToUpdate } = await supabase
      .from("tasks")
      .select("assigned_to")
      .eq("id", id)
      .single()

    if (!taskToUpdate) {
      return NextResponse.json(
        { error: "Task not found" },
        { status: 404 }
      )
    }

    const {
      title,
      description,
      assignedToId,
      deadline,
      priority,
      status,
      notes,
    } = body

    if (!isAdmin) {
      // Non-admins can only update their own tasks' status
      if (taskToUpdate.assigned_to !== user.id) {
        return NextResponse.json(
          { error: "You can only update tasks assigned to you." },
          { status: 403 }
        )
      }
      if (
        title !== undefined ||
        description !== undefined ||
        assignedToId !== undefined ||
        deadline !== undefined ||
        priority !== undefined ||
        notes !== undefined
      ) {
        return NextResponse.json(
          { error: "Only administrators can update task fields other than status." },
          { status: 403 }
        )
      }
    }

    const updateData: {
      title?: string
      description?: string
      assigned_to?: string
      deadline?: string
      priority?: string
      status?: string
      notes?: string
      updated_at?: string
    } = {}
    if (title !== undefined) updateData.title = title
    if (description !== undefined) updateData.description = description
    if (assignedToId !== undefined) updateData.assigned_to = assignedToId
    if (deadline !== undefined) updateData.deadline = deadline
    if (priority !== undefined) updateData.priority = priority
    if (status !== undefined) updateData.status = status
    if (notes !== undefined) updateData.notes = notes
    updateData.updated_at = new Date().toISOString()

    const { error: updateError } = await supabase
      .from("tasks")
      .update(updateData)
      .eq("id", id)

    if (updateError) {
      return NextResponse.json(
        { error: `Failed to update task: ${updateError.message}` },
        { status: 500 }
      )
    }

    const { data: updated, error: fetchError } = await supabase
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
      .eq("id", id)
      .single()

    if (fetchError || !updated) {
      return NextResponse.json(
        { error: "Failed to fetch updated task" },
        { status: 500 }
      )
    }

    const updatedRow = updated as unknown as TaskQueryRow
    const profile = Array.isArray(updatedRow.profiles) ? updatedRow.profiles[0] : updatedRow.profiles
    const result: ApiTask = {
      id: updatedRow.id,
      title: updatedRow.title,
      description: updatedRow.description || "",
      assignedTo: profile?.name || "",
      assignedToId: updatedRow.assigned_to,
      role: profile?.role === "intern" ? "Intern" : "Employee",
      avatar: profile?.avatar || "",
      deadline: updatedRow.deadline,
      status: updatedRow.status,
      priority: updatedRow.priority,
      notes: updatedRow.notes || "",
    }

    // Notify on status changes
    if (status) {
      const type = status === "completed" ? "task_completed" : "task_updated"
      await createNotification({
        userId: updatedRow.assigned_to,
        type,
        title: `Task ${status === "completed" ? "Completed" : "Updated"}`,
        description: `"${result.title}" is now ${status}`,
      })
    }

    return NextResponse.json({ task: result })
  } catch (error) {
    console.error("PUT /api/tasks/[id] error:", error)
    return NextResponse.json(
      { error: "Failed to update task" },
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
        { error: "Only admins can delete tasks" },
        { status: 403 }
      )
    }

    const { error: deleteError } = await supabase
      .from("tasks")
      .delete()
      .eq("id", id)

    if (deleteError) {
      return NextResponse.json(
        { error: `Failed to delete task: ${deleteError.message}` },
        { status: 500 }
      )
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("DELETE /api/tasks/[id] error:", error)
    return NextResponse.json(
      { error: "Failed to delete task" },
      { status: 500 }
    )
  }
}
