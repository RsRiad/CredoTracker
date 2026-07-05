import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { createNotification } from "@/lib/notifications"
import type { ApiTask, TaskFeedback } from "@/lib/types"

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

interface FeedbackQueryRow {
  id: string
  task_id: string
  content: string
  created_at: string
  author: {
    id: string
    name: string
    avatar: string | null
  } | {
    id: string
    name: string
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

    const [taskRes, feedbackRes] = await Promise.all([
      supabase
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
        .eq("id", id)
        .single(),
      supabase
        .from("task_feedback")
        .select(`
          id,
          task_id,
          content,
          created_at,
          author:profiles!author_id (
            id,
            name,
            avatar
          )
        `)
        .eq("task_id", id)
        .order("created_at", { ascending: true })
    ])

    if (taskRes.error || !taskRes.data) {
      return NextResponse.json(
        { error: "Task not found" },
        { status: 404 }
      )
    }

    const taskRow = taskRes.data as unknown as TaskQueryRow
    const assigneeProfile = Array.isArray(taskRow.assignee) ? taskRow.assignee[0] : taskRow.assignee
    const reporterProfile = Array.isArray(taskRow.reporter) ? taskRow.reporter[0] : taskRow.reporter

    const feedbackRows = (feedbackRes.data || []) as unknown as FeedbackQueryRow[]
    const feedback: TaskFeedback[] = feedbackRows.map((f) => {
      const authorProfile = Array.isArray(f.author) ? f.author[0] : f.author
      return {
        id: f.id,
        taskId: f.task_id,
        authorId: authorProfile?.id || "",
        authorName: authorProfile?.name || "Unknown Author",
        authorAvatar: authorProfile?.avatar || "",
        content: f.content,
        createdAt: f.created_at,
      }
    })

    const result: ApiTask = {
      id: taskRow.id,
      title: taskRow.title,
      description: taskRow.description || "",
      assignedTo: assigneeProfile?.name || "",
      assignedToId: taskRow.assigned_to,
      role: assigneeProfile?.role === "intern" ? "Intern" : "Employee",
      avatar: assigneeProfile?.avatar || "",
      deadline: taskRow.deadline,
      status: taskRow.status,
      priority: taskRow.priority,
      notes: taskRow.notes || "",
      reportTo: reporterProfile?.name || "",
      reportToId: taskRow.report_to || "",
      feedback,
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
      .select("assigned_to, report_to, status, deadline, title")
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
      reportToId,
    } = body

    if (!isAdmin) {
      const isAssigned = taskToUpdate.assigned_to === user.id
      const isSupervisor = taskToUpdate.report_to === user.id

      if (!isAssigned && !isSupervisor) {
        return NextResponse.json(
          { error: "You do not have permission to update this task." },
          { status: 403 }
        )
      }

      if (isAssigned) {
        // 1. Block any update if current status is under review
        if (taskToUpdate.status === "under-review") {
          return NextResponse.json(
            { error: "This task is currently under review and cannot be modified until a supervisor responds." },
            { status: 403 }
          )
        }

        // 2. Block status update if task deadline is missed
        if (taskToUpdate.deadline) {
          const deadlineDate = new Date(taskToUpdate.deadline)
          if (deadlineDate < new Date() && taskToUpdate.status !== "completed") {
            return NextResponse.json(
              { error: "The task deadline has passed. You cannot update the task status anymore. It is counted as missed." },
              { status: 403 }
            )
          }
        }

        // 3. Assigned users can only update status
        if (
          title !== undefined ||
          description !== undefined ||
          assignedToId !== undefined ||
          deadline !== undefined ||
          priority !== undefined ||
          notes !== undefined ||
          reportToId !== undefined
        ) {
          return NextResponse.json(
            { error: "Only task status can be updated by the assignee." },
            { status: 403 }
          )
        }

        // 4. Validate the requested new status is within permitted bounds
        if (status !== undefined && status !== "pending" && status !== "in-progress" && status !== "under-review") {
          return NextResponse.json(
            { error: "You cannot mark this task as completed or missed. You must submit it for review to your supervisor." },
            { status: 403 }
          )
        }
      } else if (isSupervisor) {
        // Supervisors can only update status, priority, and notes
        if (
          title !== undefined ||
          description !== undefined ||
          assignedToId !== undefined ||
          deadline !== undefined ||
          reportToId !== undefined
        ) {
          return NextResponse.json(
            { error: "Supervisors can only update status, priority, and notes." },
            { status: 403 }
          )
        }
      }
    }

    const updateData: {
      title?: string
      description?: string
      assigned_to?: string
      report_to?: string | null
      deadline?: string
      priority?: string
      status?: string
      notes?: string
      updated_at?: string
    } = {}
    if (title !== undefined) updateData.title = title
    if (description !== undefined) updateData.description = description
    if (assignedToId !== undefined) updateData.assigned_to = assignedToId
    if (reportToId !== undefined) updateData.report_to = reportToId || null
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

    // Trigger notifications post-update
    if (!isAdmin) {
      const isAssigned = taskToUpdate.assigned_to === user.id
      const isSupervisor = taskToUpdate.report_to === user.id

      if (isAssigned && status === "under-review" && taskToUpdate.report_to) {
        await createNotification({
          userId: taskToUpdate.report_to,
          type: "task_updated",
          title: "Task Under Review",
          description: `Assignee submitted task for review: "${taskToUpdate.title}"`,
        })
      } else if (isSupervisor && status !== undefined && taskToUpdate.status === "under-review") {
        await createNotification({
          userId: taskToUpdate.assigned_to,
          type: "task_updated",
          title: `Task Status Updated`,
          description: `Supervisor updated task status to "${status}": "${taskToUpdate.title}"`,
        })
      }
    } else if (status !== undefined && taskToUpdate.status === "under-review") {
      // Admin updated status of a review task
      await createNotification({
        userId: taskToUpdate.assigned_to,
        type: "task_updated",
        title: `Task Status Updated`,
        description: `Admin updated task status to "${status}": "${taskToUpdate.title}"`,
      })
    }

    // Retrieve updated task, and its feedback, in parallel
    const [updatedRes, feedbackRes] = await Promise.all([
      supabase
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
        .eq("id", id)
        .single(),
      supabase
        .from("task_feedback")
        .select(`
          id,
          task_id,
          content,
          created_at,
          author:profiles!author_id (
            id,
            name,
            avatar
          )
        `)
        .eq("task_id", id)
        .order("created_at", { ascending: true })
    ])

    if (updatedRes.error || !updatedRes.data) {
      return NextResponse.json(
        { error: "Failed to fetch updated task" },
        { status: 500 }
      )
    }

    const updatedRow = updatedRes.data as unknown as TaskQueryRow
    const assigneeProfile = Array.isArray(updatedRow.assignee) ? updatedRow.assignee[0] : updatedRow.assignee
    const reporterProfile = Array.isArray(updatedRow.reporter) ? updatedRow.reporter[0] : updatedRow.reporter

    const feedbackRows = (feedbackRes.data || []) as unknown as FeedbackQueryRow[]
    const feedback: TaskFeedback[] = feedbackRows.map((f) => {
      const authorProfile = Array.isArray(f.author) ? f.author[0] : f.author
      return {
        id: f.id,
        taskId: f.task_id,
        authorId: authorProfile?.id || "",
        authorName: authorProfile?.name || "Unknown Author",
        authorAvatar: authorProfile?.avatar || "",
        content: f.content,
        createdAt: f.created_at,
      }
    })

    const result: ApiTask = {
      id: updatedRow.id,
      title: updatedRow.title,
      description: updatedRow.description || "",
      assignedTo: assigneeProfile?.name || "",
      assignedToId: updatedRow.assigned_to,
      role: assigneeProfile?.role === "intern" ? "Intern" : "Employee",
      avatar: assigneeProfile?.avatar || "",
      deadline: updatedRow.deadline,
      status: updatedRow.status,
      priority: updatedRow.priority,
      notes: updatedRow.notes || "",
      reportTo: reporterProfile?.name || "",
      reportToId: updatedRow.report_to || "",
      feedback,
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
