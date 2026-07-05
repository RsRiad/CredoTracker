"use client"

import { useState } from "react"
import useSWR from "swr"
import { SlidePanel } from "./SlidePanel"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Calendar, FileText, MessageSquare, User, Send, Paperclip, ExternalLink } from "lucide-react"
import { statusStyles, priorityStyles, formatDeadline } from "@/lib/tasks"
import type { ApiTask } from "@/lib/types"
import type { Task } from "@/lib/tasks"
import { useAuth } from "@/components/providers/auth-provider"
import { toast } from "sonner"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Button } from "@/components/ui/button"

interface TaskDetailsPanelProps {
  task: ApiTask | Task | null
  open: boolean
  onClose: () => void
}

export function TaskDetailsPanel({ task, open, onClose }: TaskDetailsPanelProps) {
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

  if (!task) return null

  // Ensure default fallback values for optional/missing fields
  const title = task.title || "Untitled Task"
  const description = task.description || "No description provided."
  const assignedTo = task.assignedTo || "Unassigned"
  const assignedToId = task.assignedToId || ""
  const role = task.role || "Member"
  const avatar = task.avatar || ""
  const deadline = task.deadline ? formatDeadline(task.deadline) : "No deadline"
  const status = detailedTask?.status || task.status || "pending"
  const priority = detailedTask?.priority || task.priority || "Medium"
  const notes = detailedTask?.notes || task.notes || ""
  
  // Use reportTo from detailed task if loaded
  const reportTo = detailedTask?.reportTo || task.reportTo || ""
  const reportToId = detailedTask?.reportToId || task.reportToId || ""

  // Determine permissions
  const isAssignee = assignedToId === profile?.id
  const isSupervisor = reportToId === profile?.id
  const isAdmin = profile?.role === "admin"
  
  const canUpdateStatus = isAssignee || isSupervisor || isAdmin
  const canUpdatePriorityAndNotes = isSupervisor || isAdmin
  const canAddFeedback = isAdmin || isSupervisor || isAssignee

  // Check if deadline is missed (and task is not completed)
  let isDeadlineMissed = false
  if (task.deadline) {
    const deadlineDate = new Date(task.deadline)
    isDeadlineMissed = deadlineDate < new Date() && status !== "completed"
  }

  // Determine if status dropdown should be locked/disabled
  const isStatusDisabled = updatingTask || (isAssignee && (status === "under-review" || isDeadlineMissed))

  // Filter status choices based on role
  const allowedStatuses = (isSupervisor || isAdmin)
    ? ["pending", "in-progress", "under-review", "completed", "missed"]
    : ["pending", "in-progress", "under-review"]

  const handleUpdateTaskField = async (field: "status" | "priority", value: string) => {
    if (!task?.id) return
    setUpdatingTask(true)
    try {
      const res = await fetch(`/api/tasks/${task.id}`, {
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
  }

  const handleSaveNotes = async () => {
    if (!task?.id || notesText === notes) return
    setUpdatingTask(true)
    try {
      const res = await fetch(`/api/tasks/${task.id}`, {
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
  }

  const handleAddFeedback = async () => {
    if (!feedbackText.trim() || !task?.id) return
    setSubmittingFeedback(true)
    try {
      const res = await fetch(`/api/tasks/${task.id}/feedback`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: feedbackText, attachmentUrl }),
      })
      if (!res.ok) throw new Error("Failed to add feedback")
      const data = await res.json()
      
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
    } catch (err) {
      toast.error("Failed to add feedback")
    } finally {
      setSubmittingFeedback(false)
    }
  }

  return (
    <SlidePanel open={open} onClose={onClose} title="Task Details" width="sm:w-[450px]">
      <div className="flex flex-col gap-6 h-full pb-8 overflow-y-auto pr-1">
        {/* Task Title */}
        <div>
          <h2 className="text-xl font-bold text-foreground tracking-tight leading-snug break-words">
            {title}
          </h2>
        </div>

        {/* Status & Priority Row */}
        <div className="grid grid-cols-2 gap-4">
          <div className="rounded-xl border border-border bg-muted/30 p-3 flex flex-col gap-1.5">
            <span className="text-[10px] uppercase font-semibold text-muted-foreground tracking-wider">
              Status
            </span>
            {canUpdateStatus ? (
              <Select
                value={status}
                onValueChange={(newStatus) => { if (newStatus) handleUpdateTaskField("status", newStatus) }}
                disabled={isStatusDisabled}
              >
                <SelectTrigger className="h-7 w-full text-xs border-none bg-background shadow-none px-2 rounded-lg cursor-pointer">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {allowedStatuses.map((s) => (
                    <SelectItem key={s} value={s}>
                      {statusStyles[s as ApiTask["status"]]?.label || s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : (
              <Badge
                variant="outline"
                className={`w-fit text-xs font-medium border-none px-2.5 py-0.5 ${statusStyles[status]?.classes || ""}`}
              >
                {statusStyles[status]?.label || status}
              </Badge>
            )}
          </div>

          <div className="rounded-xl border border-border bg-muted/30 p-3 flex flex-col gap-1.5">
            <span className="text-[10px] uppercase font-semibold text-muted-foreground tracking-wider">
              Priority
            </span>
            {canUpdatePriorityAndNotes ? (
              <Select
                value={priority}
                onValueChange={(newPriority) => { if (newPriority) handleUpdateTaskField("priority", newPriority) }}
                disabled={updatingTask}
              >
                <SelectTrigger className="h-7 w-full text-xs border-none bg-background shadow-none px-2 rounded-lg cursor-pointer">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="High">High</SelectItem>
                  <SelectItem value="Medium">Medium</SelectItem>
                  <SelectItem value="Low">Low</SelectItem>
                </SelectContent>
              </Select>
            ) : (
              <Badge
                variant="outline"
                className={`w-fit text-xs font-medium border-none px-2.5 py-0.5 ${priorityStyles[priority]?.classes || ""}`}
              >
                {priority}
              </Badge>
            )}
          </div>
        </div>

        {/* Date and Deadline */}
        <div className="flex items-center gap-3 rounded-xl border border-border bg-muted/30 p-3.5">
          <div className="size-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <Calendar className="size-4.5" />
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] uppercase font-semibold text-muted-foreground tracking-wider">
              Deadline
            </span>
            <span className="text-sm font-medium text-foreground mt-0.5 flex items-center gap-1.5">
              {isDeadlineMissed && <span className="text-red-500 font-bold">⚠ Missed</span>}
              {deadline}
            </span>
          </div>
        </div>

        {/* Task Description */}
        <div className="flex flex-col gap-2">
          <span className="text-[10px] uppercase font-semibold text-muted-foreground tracking-wider">
            Description
          </span>
          <div className="rounded-xl border border-border bg-card p-4 text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap break-words">
            {description}
          </div>
        </div>

        {/* Assignee & Reporter Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Assigned Person */}
          <div className="flex flex-col gap-2">
            <span className="text-[10px] uppercase font-semibold text-muted-foreground tracking-wider">
              Assigned Person
            </span>
            <div className="flex items-center gap-2.5 rounded-xl border border-border bg-muted/30 p-2.5">
              <Avatar className="size-8 border border-border shrink-0">
                <AvatarImage src={avatar} alt={assignedTo} />
                <AvatarFallback className="bg-primary/5 text-primary text-xs font-semibold">
                  {assignedTo.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-semibold text-foreground leading-tight truncate">{assignedTo}</span>
                <span className="text-[10px] text-muted-foreground mt-0.5 truncate">{role}</span>
              </div>
            </div>
          </div>

          {/* Report To */}
          <div className="flex flex-col gap-2">
            <span className="text-[10px] uppercase font-semibold text-muted-foreground tracking-wider">
              Report To
            </span>
            <div className="flex items-center gap-2.5 rounded-xl border border-border bg-muted/30 p-2.5">
              <div className="size-8 rounded-full border border-border bg-muted flex items-center justify-center shrink-0">
                <User className="size-4 text-muted-foreground" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-semibold text-foreground leading-tight truncate">
                  {reportTo || "—"}
                </span>
                <span className="text-[10px] text-muted-foreground mt-0.5 truncate">Supervisor</span>
              </div>
            </div>
          </div>
        </div>

        {/* Task Notes */}
        <div className="flex flex-col gap-2">
          <span className="text-[10px] uppercase font-semibold text-muted-foreground tracking-wider">
            Task Notes / Instructions
          </span>
          {canUpdatePriorityAndNotes ? (
            <div className="space-y-2">
              <textarea
                value={notesText}
                onChange={(e) => setNotesText(e.target.value)}
                onBlur={handleSaveNotes}
                placeholder="Write instructions/notes..."
                className="w-full min-h-[80px] rounded-xl border border-input bg-card px-3 py-2 text-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                disabled={updatingTask}
              />
              <p className="text-[10px] text-muted-foreground italic">Notes save automatically when you click outside.</p>
            </div>
          ) : notes ? (
            <div className="flex gap-2 rounded-xl border border-border bg-amber-500/5 dark:bg-amber-500/10 p-4 border-amber-500/20 text-sm text-foreground">
              <FileText className="size-5 text-amber-500 shrink-0 mt-0.5" />
              <p className="leading-relaxed whitespace-pre-wrap break-words">{notes}</p>
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-border bg-muted/5 p-4 text-xs text-muted-foreground italic">
              No additional notes provided for this task.
            </div>
          )}
        </div>

        {/* Feedback History Section */}
        <div className="flex flex-col gap-2">
          <span className="text-[10px] uppercase font-semibold text-muted-foreground tracking-wider flex items-center gap-1.5">
            <MessageSquare className="size-3 text-muted-foreground" />
            Task Feedback & Updates
          </span>

          {loadingFeedback ? (
            <p className="text-xs text-muted-foreground animate-pulse pl-1">Loading feedback...</p>
          ) : feedbackList.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border bg-muted/5 p-4 text-xs text-muted-foreground italic">
              No feedback dropped yet for this task.
            </div>
          ) : (
            <div className="space-y-3">
              {feedbackList.map((fb) => (
                <div key={fb.id} className="p-3 rounded-xl bg-muted/50 border border-border space-y-1.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Avatar className="size-5">
                        <AvatarImage src={fb.authorAvatar} />
                        <AvatarFallback className="text-[9px]">{fb.authorName.slice(0, 2).toUpperCase()}</AvatarFallback>
                      </Avatar>
                      <span className="text-xs font-semibold text-foreground">{fb.authorName}</span>
                    </div>
                    <span className="text-[10px] text-muted-foreground">
                      {new Date(fb.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground whitespace-pre-wrap leading-relaxed">
                    {fb.content}
                  </p>
                  {fb.attachmentUrl && (
                    <div className="pt-1">
                      <a
                        href={fb.attachmentUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-primary hover:underline bg-primary/5 hover:bg-primary/10 px-2 py-0.5 rounded-lg border border-primary/10 transition-colors"
                      >
                        <Paperclip className="size-3" />
                        Attachment
                        <ExternalLink className="size-2.5 ml-0.5" />
                      </a>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Feedback posting box */}
          {canAddFeedback && (
            <div className="flex flex-col gap-2 pt-3 border-t border-border mt-2">
              <textarea
                value={feedbackText}
                onChange={(e) => setFeedbackText(e.target.value)}
                placeholder="Type feedback or updates..."
                className="w-full min-h-[60px] max-h-[120px] rounded-xl border border-input bg-background px-3 py-2 text-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:opacity-50 resize-none"
                disabled={submittingFeedback}
              />
              <div className="flex gap-2 items-center">
                <div className="flex-1 relative">
                  <Paperclip className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
                  <input
                    type="url"
                    value={attachmentUrl}
                    onChange={(e) => setAttachmentUrl(e.target.value)}
                    placeholder="Attachment Link (optional)..."
                    className="w-full h-8 pl-8 pr-3 rounded-lg border border-input bg-background text-[11px] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                    disabled={submittingFeedback}
                  />
                </div>
                <Button
                  type="button"
                  onClick={handleAddFeedback}
                  disabled={submittingFeedback || !feedbackText.trim()}
                  className="h-8 px-3 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 flex items-center justify-center gap-1 cursor-pointer text-xs"
                >
                  <Send className="size-3" />
                  Send
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </SlidePanel>
  )
}
