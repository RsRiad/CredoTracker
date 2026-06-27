"use client"

import type { ReactNode } from "react"
import { Input } from "@/components/ui/input"
import { AlertCircle, Calendar, StickyNote } from "lucide-react"
import { Badge } from "@/components/ui/badge"

interface Props {
  title: string
  onTitleChange: (v: string) => void
  description: string
  onDescriptionChange: (v: string) => void
  deadline: string
  onDeadlineChange: (v: string) => void
  notes: string
  onNotesChange: (v: string) => void
  errors: Record<string, string>
  clearError: (field: string) => void
  extraFields?: ReactNode
}

export function TaskFormFields({
  title,
  onTitleChange,
  description,
  onDescriptionChange,
  deadline,
  onDeadlineChange,
  notes,
  onNotesChange,
  errors,
  clearError,
  extraFields,
}: Props) {
  return (
    <div className="space-y-5">
      {/* Title */}
      <div className="space-y-2">
        <label className="flex items-center gap-1.5 text-sm font-medium text-foreground">
          Task Title
          <span className="text-destructive">*</span>
        </label>
        <Input
          placeholder="Enter task title"
          value={title}
          onChange={(e) => {
            onTitleChange(e.target.value)
            clearError("title")
          }}
          className={`h-11 ${errors.title ? "border-destructive focus-visible:ring-destructive" : ""}`}
        />
        {errors.title && <FieldError message={errors.title} />}
      </div>

      {/* Description */}
      <div className="space-y-2">
        <label className="flex items-center gap-1.5 text-sm font-medium text-foreground">
          Description
          <span className="text-destructive">*</span>
        </label>
        <textarea
          placeholder="Describe the task in detail..."
          maxLength={300}
          rows={3}
          value={description}
          onChange={(e) => {
            onDescriptionChange(e.target.value)
            clearError("description")
          }}
          className={`flex w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:border-ring disabled:cursor-not-allowed disabled:opacity-50 resize-none transition-colors ${errors.description ? "border-destructive focus-visible:ring-destructive" : ""}`}
        />
        <div className="flex items-center justify-between">
          {errors.description ? (
            <FieldError message={errors.description} />
          ) : (
            <span />
          )}
          <CharacterCount current={description.length} max={300} />
        </div>
      </div>

      {/* Custom fields slot (assignee, priority, status dropdowns) */}
      {extraFields}

      {/* Deadline */}
      <div className="space-y-2">
        <label className="flex items-center gap-1.5 text-sm font-medium text-foreground">
          <Calendar className="size-3.5 text-muted-foreground" />
          Deadline
          <span className="text-destructive">*</span>
        </label>
        <Input
          type="datetime-local"
          value={deadline}
          onChange={(e) => {
            onDeadlineChange(e.target.value)
            clearError("deadline")
          }}
          className={`h-11 ${errors.deadline ? "border-destructive focus-visible:ring-destructive" : ""}`}
        />
        {errors.deadline && <FieldError message={errors.deadline} />}
      </div>

      {/* Notes */}
      <div className="space-y-2">
        <label className="flex items-center gap-1.5 text-sm font-medium text-foreground">
          <StickyNote className="size-3.5 text-muted-foreground" />
          Notes
          <Badge variant="secondary" className="text-[10px] font-normal px-1.5 py-0">Optional</Badge>
        </label>
        <textarea
          placeholder="Add any additional context..."
          maxLength={300}
          rows={2}
          value={notes}
          onChange={(e) => onNotesChange(e.target.value)}
          className="flex w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:border-ring disabled:cursor-not-allowed disabled:opacity-50 resize-none transition-colors"
        />
        <div className="text-right">
          <CharacterCount current={notes.length} max={300} />
        </div>
      </div>
    </div>
  )
}

function FieldError({ message }: { message: string }) {
  return (
    <p className="flex items-center gap-1 text-xs text-destructive">
      <AlertCircle className="size-3" />
      {message}
    </p>
  )
}

function CharacterCount({ current, max }: { current: number; max: number }) {
  return (
    <span className={`text-xs ${current > max - 30 ? "text-amber-500" : "text-muted-foreground"}`}>
      {current}/{max}
    </span>
  )
}
