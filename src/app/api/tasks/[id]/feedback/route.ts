import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { createNotification } from "@/lib/notifications"

interface UserProfile {
  role: string
}

interface TaskInfo {
  title: string
  assigned_to: string
  report_to: string | null
}

interface FeedbackAuthor {
  id: string
  name: string
  avatar: string | null
}

interface FeedbackInsertResult {
  id: string
  task_id: string
  content: string
  created_at: string
  attachment_url: string | null
  author: FeedbackAuthor | FeedbackAuthor[] | null
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient()
    const { id: taskId } = await params
    const body = await request.json()
    const { content, attachmentUrl } = body

    if (!content || !content.trim()) {
      return NextResponse.json(
        { error: "Content is required" },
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

    // Get the task first
    const { data: task, error: taskError } = await supabase
      .from("tasks")
      .select("title, assigned_to, report_to")
      .eq("id", taskId)
      .single()

    if (taskError || !task) {
      return NextResponse.json(
        { error: "Task not found" },
        { status: 404 }
      )
    }

    const taskInfo = task as unknown as TaskInfo

    // Verify user is admin, report_to supervisor, or the assignee
    const { data: userProfileData } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single()

    const userProfile = userProfileData as unknown as UserProfile | null
    const isSupervisor = taskInfo.report_to === user.id
    const isAssignee = taskInfo.assigned_to === user.id
    const isAdmin = userProfile?.role === "admin"

    if (!isAdmin && !isSupervisor && !isAssignee) {
      return NextResponse.json(
        { error: "You are not authorized to drop feedback regarding this task" },
        { status: 403 }
      )
    }

    // Insert feedback
    const { data: feedbackData, error: feedbackError } = await supabase
      .from("task_feedback")
      .insert({
        task_id: taskId,
        author_id: user.id,
        content: content.trim(),
        attachment_url: attachmentUrl ? attachmentUrl.trim() : null,
      })
      .select(`
        id,
        task_id,
        content,
        created_at,
        attachment_url,
        author:profiles!author_id (
          id,
          name,
          avatar
        )
      `)
      .single()

    if (feedbackError || !feedbackData) {
      return NextResponse.json(
        { error: `Failed to create feedback: ${feedbackError?.message}` },
        { status: 500 }
      )
    }

    const insertResult = feedbackData as unknown as FeedbackInsertResult
    const authorProfile = Array.isArray(insertResult.author) ? insertResult.author[0] : insertResult.author

    // Notify appropriate user
    if (isAssignee) {
      // Assignee posted feedback -> notify supervisor if there is one
      if (taskInfo.report_to) {
        await createNotification({
          userId: taskInfo.report_to,
          type: "task_updated",
          title: "New Assignee Feedback",
          description: `Assignee posted feedback on task: "${taskInfo.title}"`,
        })
      }
    } else {
      // Supervisor or Admin posted feedback -> notify assignee
      const authorRoleName = isAdmin ? "Admin" : "Supervisor"
      await createNotification({
        userId: taskInfo.assigned_to,
        type: "task_updated",
        title: `New Task Feedback`,
        description: `${authorRoleName} dropped feedback on your task: "${taskInfo.title}"`,
      })
    }

    return NextResponse.json({
      feedback: {
        id: insertResult.id,
        taskId: insertResult.task_id,
        authorId: authorProfile?.id || "",
        authorName: authorProfile?.name || "Unknown Author",
        authorAvatar: authorProfile?.avatar || "",
        content: insertResult.content,
        createdAt: insertResult.created_at,
        attachmentUrl: insertResult.attachment_url || undefined,
      }
    })
  } catch (error) {
    console.error("POST /api/tasks/[id]/feedback error:", error)
    return NextResponse.json(
      { error: "Failed to post feedback" },
      { status: 500 }
    )
  }
}
