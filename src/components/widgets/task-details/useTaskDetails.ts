import { useState, useEffect, useCallback } from "react"
import useSWR from "swr"
import type { ApiTask } from "@/lib/types"
import type { Task, TaskPriority } from "@/lib/tasks"
import { useAuth } from "@/components/providers/auth-provider"
import { createClient } from "@/lib/supabase/browser"
import { toast } from "sonner"

interface UseTaskDetailsOptions {
  task: ApiTask | Task | null
  open: boolean
}

export function useTaskDetails({ task, open }: UseTaskDetailsOptions) {
  const { profile } = useAuth()
  const [feedbackText, setFeedbackText] = useState("")
  const [attachmentUrl, setAttachmentUrl] = useState("")
  const [submittingFeedback, setSubmittingFeedback] = useState(false)

  const [notesText, setNotesText] = useState("")
  const [updatingTask, setUpdatingTask] = useState(false)

  // Fetch detailed task and feedback using SWR (conditional on open status and ID presence)
  const { data: detailedTaskData, isLoading: loadingFeedback, mutate: mutateTask } = useSWR<{ task: ApiTask }>(
    open && task?.id ? `/api/tasks/${task.id}` : null,
    { revalidateOnFocus: false }
  )

  const detailedTask = detailedTaskData?.task || null
  const feedbackList = detailedTask?.feedback || []

  const [prevTaskId, setPrevTaskId] = useState<string | null>(null)
  const [prevDetailedTask, setPrevDetailedTask] = useState<ApiTask | null>(null)

  const currentTaskId = task?.id || null

  // Sync notes text state with database once loaded
  if (currentTaskId !== prevTaskId) {
    setPrevTaskId(currentTaskId)
    setNotesText(task?.notes || "")
    setPrevDetailedTask(null)
  } else if (detailedTask !== prevDetailedTask) {
    setPrevDetailedTask(detailedTask)
    if (detailedTask) {
      setNotesText(detailedTask.notes || "")
    }
  }

  // Setup Supabase Realtime Listener for live updates of task details & feedback comments
  useEffect(() => {
    if (!open || !task?.id) return

    const supabase = createClient()
    const channel = supabase
      .channel(`task-live-${task.id}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "task_feedback",
          filter: `task_id=eq.${task.id}`,
        },
        () => {
          mutateTask()
        }
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "tasks",
          filter: `id=eq.${task.id}`,
        },
        () => {
          mutateTask()
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [open, task?.id, mutateTask])

  // Derived values
  const title = task?.title || "Untitled Task"
  const description = task?.description || "No description provided."
  const assignedTo = task?.assignedTo || "Unassigned"
  const assignedToId = task?.assignedToId || ""
  const role = task?.role || "Member"
  const avatar = task?.avatar || ""
  const status = detailedTask?.status || task?.status || "pending"
  const priority: TaskPriority = (detailedTask?.priority || task?.priority || "Medium") as TaskPriority
  const notes = detailedTask?.notes || task?.notes || ""

  // Use reportTo from detailed task if loaded
  const reportTo = detailedTask?.reportTo || task?.reportTo || ""
  const reportToId = detailedTask?.reportToId || task?.reportToId || ""

  // Determine permissions
  const isAssignee = assignedToId === profile?.id
  const isSupervisor = reportToId === profile?.id
  const isAdmin = profile?.role === "admin"

  const canUpdateStatus = isAssignee || isSupervisor || isAdmin
  const canUpdatePriorityAndNotes = isSupervisor || isAdmin
  const canAddFeedback = isAdmin || isSupervisor || isAssignee

  // Check if deadline is missed (and task is not completed)
  let isDeadlineMissed = false
  if (task?.deadline) {
    const deadlineDate = new Date(task.deadline)
    isDeadlineMissed = deadlineDate < new Date() && status !== "completed"
  }

  // Determine if status dropdown should be locked/disabled
  const isStatusDisabled = updatingTask || (isAssignee && (status === "under-review" || isDeadlineMissed))

  // Filter status choices based on role
  const allowedStatuses = (isSupervisor || isAdmin)
    ? ["pending", "in-progress", "under-review", "completed", "missed"]
    : ["pending", "in-progress", "under-review"]

  const taskId = task?.id

  const handleUpdateTaskField = useCallback(async (field: "status" | "priority", value: string) => {
    if (!taskId) return
    setUpdatingTask(true)
    try {
      const res = await fetch(`/api/tasks/${taskId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [field]: value }),
      })
      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || "Failed to update task")
      }

      // Update SWR cache
      mutateTask(
        (current) => {
          if (!current || !current.task) return current
          return {
            task: {
              ...current.task,
              [field]: value as ApiTask["status"] & ApiTask["priority"],
            },
          }
        },
        { revalidate: false }
      )
      toast.success(`Task ${field} updated successfully!`)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update task")
    } finally {
      setUpdatingTask(false)
    }
  }, [taskId, mutateTask])
  const handleSaveNotes = useCallback(async () => {
    if (!taskId || notesText === notes) return
    setUpdatingTask(true)
    try {
      const res = await fetch(`/api/tasks/${taskId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notes: notesText }),
      })
      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || "Failed to update notes")
      }

      // Update SWR cache
      mutateTask(
        (current) => {
          if (!current || !current.task) return current
          return {
            task: {
              ...current.task,
              notes: notesText,
            },
          }
        },
        { revalidate: false }
      )
      toast.success("Task instructions/notes updated!")
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update notes")
      // Reset text to DB state
      setNotesText(notes)
    } finally {
      setUpdatingTask(false)
    }
  }, [taskId, notesText, notes, mutateTask])

  const handleAddFeedback = useCallback(async () => {
    if (!feedbackText.trim() || !taskId) return
    setSubmittingFeedback(true)
    try {
      const res = await fetch(`/api/tasks/${taskId}/feedback`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: feedbackText, attachmentUrl }),
      })
      if (!res.ok) throw new Error("Failed to add feedback")
      const data: { feedback: ApiTask["feedback"] extends (infer U)[] ? U : never } = await res.json()

      // Update SWR cache
      mutateTask(
        (current) => {
          if (!current || !current.task) return current
          return {
            task: {
              ...current.task,
              feedback: [...(current.task.feedback || []), data.feedback],
            },
          }
        },
        { revalidate: false }
      )
      setFeedbackText("")
      setAttachmentUrl("")
      toast.success("Feedback added successfully!")
    } catch (_err) {
      toast.error("Failed to add feedback")
    } finally {
      setSubmittingFeedback(false)
    }
  }, [feedbackText, attachmentUrl, taskId, mutateTask])

  return {
    // Derived data
    title,
    description,
    assignedTo,
    role,
    avatar,
    status,
    priority,
    notes,
    reportTo,
    isDeadlineMissed,
    deadline: task?.deadline,
    feedbackList,
    loadingFeedback,

    // Permissions
    canUpdateStatus,
    canUpdatePriorityAndNotes,
    canAddFeedback,
    isStatusDisabled,
    allowedStatuses,

    // State
    notesText,
    setNotesText,
    updatingTask,
    feedbackText,
    setFeedbackText,
    attachmentUrl,
    setAttachmentUrl,
    submittingFeedback,

    // Handlers
    handleUpdateTaskField,
    handleSaveNotes,
    handleAddFeedback,
  }
}
