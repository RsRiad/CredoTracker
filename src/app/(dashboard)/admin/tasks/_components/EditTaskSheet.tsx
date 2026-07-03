"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet"
import { AlertCircle, User, Flag, FileText, X } from "lucide-react"
import type { Task, TaskPriority } from "@/lib/tasks"
import { TaskFormFields } from "./TaskFormFields"
import { AssigneePicker } from "./AssigneePicker"
import { PriorityPicker } from "./PriorityPicker"
import { StatusPicker } from "./StatusPicker"
import { useTaskMembers } from "./useTaskMembers"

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
  const [priority, setPriority] = useState<TaskPriority>("Medium")
  const [status, setStatus] = useState(task?.status ?? "pending" as Task["status"])
  const [deadline, setDeadline] = useState("")
  const [notes, setNotes] = useState("")
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [assignOpen, setAssignOpen] = useState(false)
  const [priorityOpen, setPriorityOpen] = useState(false)
  const [statusOpen, setStatusOpen] = useState(false)

  const members = useTaskMembers(open)

  const [prevTask, setPrevTask] = useState<Task | null>(null)

  if (task !== prevTask) {
    setPrevTask(task)
    if (task) {
      setTitle(task.title)
      setDescription(task.description)
      setAssignTo(task.assignedTo)
      setPriority(task.priority)
      setStatus(task.status)
      setDeadline(parseDeadline(task))
      setNotes(task.notes || "")
    } else {
      setTitle("")
      setDescription("")
      setAssignTo("")
      setPriority("Medium")
      setStatus("pending")
      setDeadline("")
      setNotes("")
    }
    setErrors({})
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
    })
    onOpenChange(false)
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
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-5">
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
                    onToggle={(v) => { setStatusOpen(v); setAssignOpen(false); setPriorityOpen(false) }}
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
                    onToggle={(v) => { setAssignOpen(v); setPriorityOpen(false); setStatusOpen(false) }}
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
                    onToggle={(v) => { setPriorityOpen(v); setAssignOpen(false); setStatusOpen(false) }}
                  />
                </div>
              </>
            }
          />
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
