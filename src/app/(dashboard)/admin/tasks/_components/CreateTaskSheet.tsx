"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet"
import { AlertCircle, User, Flag, FileText, X } from "lucide-react"
import { Task } from "@/lib/tasks"
import { TaskFormFields } from "./TaskFormFields"
import { AssigneePicker } from "./AssigneePicker"
import { PriorityPicker } from "./PriorityPicker"
import { useTaskMembers } from "./useTaskMembers"

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreateTask: (task: Omit<Task, "id"> & { assignedToId?: string }) => void
  defaultAssignee?: string
}

export function CreateTaskSheet({ open, onOpenChange, onCreateTask, defaultAssignee }: Props) {
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [assignTo, setAssignTo] = useState(defaultAssignee ?? "")
  const [reportTo, setReportTo] = useState("")
  const [priority, setPriority] = useState("")
  const [deadline, setDeadline] = useState("")
  const [notes, setNotes] = useState("")
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [assignOpen, setAssignOpen] = useState(false)
  const [reportToOpen, setReportToOpen] = useState(false)
  const [priorityOpen, setPriorityOpen] = useState(false)

  const members = useTaskMembers(open)
  const employeeMembers = members.filter((m) => m.role === "Employee")

  const [prevOpen, setPrevOpen] = useState(open)
  const [prevDefaultAssignee, setPrevDefaultAssignee] = useState(defaultAssignee)

  if (open !== prevOpen || defaultAssignee !== prevDefaultAssignee) {
    setPrevOpen(open)
    setPrevDefaultAssignee(defaultAssignee)
    if (open && defaultAssignee) {
      setAssignTo(defaultAssignee)
    }
  }

  const clearError = (field: string) => {
    if (errors[field]) setErrors((p) => ({ ...p, [field]: "" }))
  }

  const validate = () => {
    const newErrors: Record<string, string> = {}
    if (!title.trim()) newErrors.title = "Task title is required"
    if (!description.trim()) newErrors.description = "Description is required"
    if (!assignTo) newErrors.assignTo = "Please assign this task"
    if (!priority) newErrors.priority = "Please select priority"
    if (!deadline) newErrors.deadline = "Please set a deadline"
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const selectedMember = members.find((m) => m.name === assignTo)
  const selectedReportToMember = employeeMembers.find((m) => m.name === reportTo)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return
    onCreateTask({
      title,
      description,
      assignedTo: assignTo,
      assignedToId: selectedMember?.id ?? "",
      role: selectedMember?.role === "Intern" ? "Intern" : "Employee",
      avatar: selectedMember?.avatar ?? "https://i.pravatar.cc/150?img=1",
      deadline: deadline ? new Date(deadline).toISOString() : "",
      status: "pending",
      priority: priority as "High" | "Medium" | "Low",
      notes,
      reportTo: reportTo || undefined,
      reportToId: selectedReportToMember?.id || undefined,
    })
    onOpenChange(false)
    resetForm()
  }

  const resetForm = () => {
    setTitle("")
    setDescription("")
    setAssignTo(defaultAssignee ?? "")
    setReportTo("")
    setPriority("")
    setDeadline("")
    setNotes("")
    setErrors({})
  }

  const handleClose = () => {
    resetForm()
    onOpenChange(false)
  }

  return (
    <Sheet open={open} onOpenChange={handleClose}>
      <SheetContent showCloseButton={false} className="sm:max-w-[420px] p-0 flex flex-col">
        {/* Header */}
        <div className="relative z-10 flex items-center justify-between px-6 py-4 border-b border-border bg-background">
          <div className="flex items-center gap-2">
            <div className="flex items-center justify-center size-8 rounded-lg bg-primary/10">
              <FileText className="size-4 text-primary" />
            </div>
            <SheetTitle className="text-lg font-semibold">Create Task</SheetTitle>
          </div>
          <button
            type="button"
            onClick={handleClose}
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
                    onToggle={(v) => { setAssignOpen(v); setPriorityOpen(false); setReportToOpen(false) }}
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
                    onToggle={(v) => { setReportToOpen(v); setAssignOpen(false); setPriorityOpen(false) }}
                    members={employeeMembers}
                  />
                </div>

                {/* Priority */}
                <div className="space-y-2">
                  <label className="flex items-center gap-1.5 text-sm font-medium text-foreground">
                    <Flag className="size-3.5 text-muted-foreground" />
                    Priority
                    <span className="text-destructive">*</span>
                  </label>
                  <PriorityPicker
                    value={priority as "High" | "Medium" | "Low" | ""}
                    onChange={(v) => { setPriority(v); clearError("priority") }}
                    open={priorityOpen}
                    onToggle={(v) => { setPriorityOpen(v); setAssignOpen(false); setReportToOpen(false) }}
                    error={!!errors.priority}
                  />
                  {errors.priority && (
                    <p className="flex items-center gap-1 text-xs text-destructive">
                      <AlertCircle className="size-3" />
                      {errors.priority}
                    </p>
                  )}
                </div>
              </>
            }
          />
        </form>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-border bg-background/80 backdrop-blur-sm">
          <div className="flex gap-3">
            <Button type="button" variant="outline" className="flex-1 h-11" onClick={handleClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1 h-11 bg-primary text-primary-foreground hover:bg-primary/90 font-medium"
              onClick={handleSubmit}
            >
              Create Task
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
