"use client"

import { useState } from "react"
import useSWR from "swr"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet"
import { AlertCircle, User, Flag, FileText, X, MessageSquare, Send } from "lucide-react"
import type { Task, TaskPriority } from "@/lib/tasks"
import type { ApiTask } from "@/lib/types"
import { TaskFormFields } from "./TaskFormFields"
import { AssigneePicker } from "./AssigneePicker"
import { PriorityPicker } from "./PriorityPicker"
import { StatusPicker } from "./StatusPicker"
import { useTaskMembers } from "./useTaskMembers"
import { toast } from "sonner"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  task: Task | null
  onSave: (updatedTask: Task) => void
}

function parseDeadline(task: Task | null): string {
  if (!task?.deadline) return ""
  const d = new Date(task.deadline)
  if (isNaN(d.getTime())) return ""
  const offset = d.getTimezoneOffset() * 60000
  return new Date(d.getTime() - offset).toISOString().slice(0, 16)
}

export function EditTaskSheet({ open, onOpenChange, task, onSave }: Props) {
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [assignTo, setAssignTo] = useState("")
  const [reportTo, setReportTo] = useState("")
  const [priority, setPriority] = useState<TaskPriority>("Medium")
  const [status, setStatus] = useState(task?.status ?? "pending" as Task["status"])
  const [deadline, setDeadline] = useState("")
  const [notes, setNotes] = useState("")
  const [errors, setErrors] = useState<Record<string, string>>({})
  
  const [assignOpen, setAssignOpen] = useState(false)
  const [reportToOpen, setReportToOpen] = useState(false)
  const [priorityOpen, setPriorityOpen] = useState(false)
  const [statusOpen, setStatusOpen] = useState(false)

  // Feedback states
  const [feedbackText, setFeedbackText] = useState("")
  const [submittingFeedback, setSubmittingFeedback] = useState(false)

  // Fetch detailed task details and feedback using SWR (conditional on open status and ID presence)
  const { data: detailedTaskData, isLoading: loadingFeedback, mutate: mutateTask } = useSWR<{ task: ApiTask }>(
    open && task?.id ? `/api/tasks/${task.id}` : null,
    { revalidateOnFocus: false }
  )

  const detailedTask = detailedTaskData?.task || null
  const feedbackList = detailedTask?.feedback || []

  const members = useTaskMembers(open)
  const employeeMembers = members.filter((m) => m.role === "Employee")

  const [prevTask, setPrevTask] = useState<Task | null>(null)

  // Synchronize component states when task changes
  if (task !== prevTask) {
    setPrevTask(task)
    if (task) {
      setTitle(task.title)
      setDescription(task.description)
      setAssignTo(task.assignedTo)
      setReportTo(task.reportTo || "")
      setPriority(task.priority)
      setStatus(task.status)
      setDeadline(parseDeadline(task))
      setNotes(task.notes || "")
    } else {
      setTitle("")
      setDescription("")
      setAssignTo("")
      setReportTo("")
      setPriority("Medium")
      setStatus("pending")
      setDeadline("")
      setNotes("")
    }
    setErrors({})
  }

  // Pre-load detailed task data once loaded from SWR
  if (detailedTask && detailedTask.reportTo && !reportTo) {
    setReportTo(detailedTask.reportTo)
  }

  const clearError = (field: string) => {
    if (errors[field]) setErrors((p) => ({ ...p, [field]: "" }))
  }

  const validate = () => {
    const newErrors: Record<string, string> = {}
    if (!title.trim()) newErrors.title = "Task title is required"
    if (!description.trim()) newErrors.description = "Description is required"
    if (!assignTo) newErrors.assignTo = "Please assign this task"
    if (!deadline) newErrors.deadline = "Please set a deadline"
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const selectedMember = members.find((m) => m.name === assignTo)
  const selectedReportToMember = employeeMembers.find((m) => m.name === reportTo)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate() || !task) return
    onSave({
      ...task,
      title,
      description,
      assignedTo: assignTo,
      assignedToId: selectedMember?.id ?? task.assignedToId,
      role: selectedMember?.role === "Intern" ? "Intern" : "Employee",
      avatar: selectedMember?.avatar ?? task.avatar,
      priority,
      status,
      deadline: deadline ? new Date(deadline).toISOString() : "",
      notes,
      reportTo: reportTo || undefined,
      reportToId: selectedReportToMember?.id || undefined,
    })
    onOpenChange(false)
  }

  const handleAddFeedback = async () => {
    if (!feedbackText.trim() || !task) return
    setSubmittingFeedback(true)
    try {
      const res = await fetch(`/api/tasks/${task.id}/feedback`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: feedbackText }),
      })
      if (!res.ok) throw new Error("Failed to add feedback")
      const data = await res.json()
      
      // Optimistically update SWR task details cache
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
      toast.success("Feedback added successfully!")
    } catch (err) {
      toast.error("Failed to add feedback")
    } finally {
      setSubmittingFeedback(false)
    }
  }

  if (!task) return null

  return (
    <Sheet open={open} onOpenChange={() => onOpenChange(false)}>
      <SheetContent showCloseButton={false} className="sm:max-w-[420px] p-0 flex flex-col">
        {/* Header */}
        <div className="relative z-10 flex items-center justify-between px-6 py-4 border-b border-border bg-background">
          <div className="flex items-center gap-2">
            <div className="flex items-center justify-center size-8 rounded-lg bg-amber-500/10">
              <FileText className="size-4 text-amber-500" />
            </div>
            <SheetTitle className="text-lg font-semibold">Edit Task</SheetTitle>
          </div>
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="flex items-center justify-center size-8 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          <TaskFormFields
            title={title}
            onTitleChange={setTitle}
            description={description}
            onDescriptionChange={setDescription}
            deadline={deadline}
            onDeadlineChange={setDeadline}
            notes={notes}
            onNotesChange={setNotes}
            errors={errors}
            clearError={clearError}
            extraFields={
              <>
                {/* Status */}
                <div className="space-y-2">
                  <label className="flex items-center gap-1.5 text-sm font-medium text-foreground">
                    <Flag className="size-3.5 text-muted-foreground" />
                    Status
                  </label>
                  <StatusPicker
                    value={status}
                    onChange={setStatus}
                    open={statusOpen}
                    onToggle={(v) => { setStatusOpen(v); setAssignOpen(false); setPriorityOpen(false); setReportToOpen(false) }}
                  />
                </div>

                {/* Assign To */}
                <div className="space-y-2">
                  <label className="flex items-center gap-1.5 text-sm font-medium text-foreground">
                    <User className="size-3.5 text-muted-foreground" />
                    Assign To
                    <span className="text-destructive">*</span>
                  </label>
                  <AssigneePicker
                    value={assignTo}
                    onChange={(v) => { setAssignTo(v); clearError("assignTo") }}
                    open={assignOpen}
                    onToggle={(v) => { setAssignOpen(v); setPriorityOpen(false); setStatusOpen(false); setReportToOpen(false) }}
                    members={members}
                    error={!!errors.assignTo}
                  />
                  {errors.assignTo && (
                    <p className="flex items-center gap-1 text-xs text-destructive">
                      <AlertCircle className="size-3" />
                      {errors.assignTo}
                    </p>
                  )}
                </div>

                {/* Report To */}
                <div className="space-y-2">
                  <label className="flex items-center gap-1.5 text-sm font-medium text-foreground">
                    <User className="size-3.5 text-muted-foreground" />
                    Report To
                  </label>
                  <AssigneePicker
                    value={reportTo}
                    onChange={(v) => { setReportTo(v) }}
                    open={reportToOpen}
                    onToggle={(v) => { setReportToOpen(v); setAssignOpen(false); setPriorityOpen(false); setStatusOpen(false) }}
                    members={employeeMembers}
                  />
                </div>

                {/* Priority */}
                <div className="space-y-2">
                  <label className="flex items-center gap-1.5 text-sm font-medium text-foreground">
                    <Flag className="size-3.5 text-muted-foreground" />
                    Priority
                  </label>
                  <PriorityPicker
                    value={priority}
                    onChange={setPriority}
                    open={priorityOpen}
                    onToggle={(v) => { setPriorityOpen(v); setAssignOpen(false); setStatusOpen(false); setReportToOpen(false) }}
                  />
                </div>
              </>
            }
          />

          <hr className="border-border" />

          {/* Feedback Section */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold flex items-center gap-2 text-foreground">
              <MessageSquare className="size-4 text-muted-foreground" />
              Task Feedback
            </h3>

            {loadingFeedback ? (
              <p className="text-xs text-muted-foreground animate-pulse">Loading feedback...</p>
            ) : feedbackList.length === 0 ? (
              <p className="text-xs text-muted-foreground italic">No feedback dropped yet.</p>
            ) : (
              <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1">
                {feedbackList.map((fb) => (
                  <div key={fb.id} className="p-3 rounded-xl bg-muted/50 border border-border space-y-1.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Avatar className="size-5">
                          <AvatarImage src={fb.authorAvatar} />
                          <AvatarFallback className="text-[9px]">{fb.authorName.slice(0, 2).toUpperCase()}</AvatarFallback>
                        </Avatar>
                        <span className="text-xs font-medium text-foreground">{fb.authorName}</span>
                      </div>
                      <span className="text-[10px] text-muted-foreground">
                        {new Date(fb.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground whitespace-pre-wrap leading-relaxed">
                      {fb.content}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {/* Drop feedback form */}
            <div className="flex gap-2 items-end pt-1">
              <textarea
                value={feedbackText}
                onChange={(e) => setFeedbackText(e.target.value)}
                placeholder="Drop task feedback..."
                className="flex-1 min-h-[60px] max-h-[120px] rounded-xl border border-input bg-background px-3 py-2 text-xs ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 resize-none"
                disabled={submittingFeedback}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault()
                    handleAddFeedback()
                  }
                }}
              />
              <Button
                type="button"
                onClick={handleAddFeedback}
                disabled={submittingFeedback || !feedbackText.trim()}
                className="size-8 p-0 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 shrink-0"
              >
                <Send className="size-3.5" />
              </Button>
            </div>
          </div>
        </form>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-border bg-background/80 backdrop-blur-sm">
          <div className="flex gap-3">
            <Button type="button" variant="outline" className="flex-1 h-11" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1 h-11 bg-amber-500 text-white hover:bg-amber-600 font-medium"
              onClick={handleSubmit}
            >
              Save Changes
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
