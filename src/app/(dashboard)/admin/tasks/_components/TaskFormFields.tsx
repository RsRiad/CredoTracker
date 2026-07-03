"use client"

import { useState } from "react"
import type { ReactNode } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { AlertCircle, Calendar as CalendarIcon, StickyNote, Clock, ChevronDown } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { format } from "date-fns"
import { cn } from "@/lib/utils"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Calendar } from "@/components/ui/calendar"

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
  const [open, setOpen] = useState(false)

  // Derive selectedDate and selectedTime from deadline prop
  let selectedDate: Date | undefined = undefined
  let selectedTime = "12:00"

  if (deadline) {
    const parts = deadline.split("T")
    if (parts.length === 2) {
      const [datePart, timePart] = parts
      const [year, month, day] = datePart.split("-").map(Number)
      selectedDate = new Date(year, month - 1, day)
      selectedTime = timePart.slice(0, 5)
    } else {
      const d = new Date(deadline)
      if (!isNaN(d.getTime())) {
        selectedDate = d
        selectedTime = d.toTimeString().slice(0, 5)
      }
    }
  }

  const updateDeadline = (d: Date | undefined, t: string) => {
    if (!d) {
      onDeadlineChange("")
      return
    }
    const year = d.getFullYear()
    const month = String(d.getMonth() + 1).padStart(2, "0")
    const day = String(d.getDate()).padStart(2, "0")
    const [hours, minutes] = t.split(":")
    const newLocalStr = `${year}-${month}-${day}T${hours}:${minutes}`
    onDeadlineChange(newLocalStr)
    clearError("deadline")
  }

  const handleDateSelect = (d: Date | undefined) => {
    updateDeadline(d, selectedTime)
    setOpen(false)
  }

  const handleTimeChange = (t: string) => {
    updateDeadline(selectedDate, t)
  }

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
          maxLength={1500}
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
          <CharacterCount current={description.length} max={1500} />
        </div>
      </div>

      {/* Custom fields slot (assignee, priority, status dropdowns) */}
      {extraFields}

      {/* Deadline */}
      <div className="space-y-2">
        <label className="flex items-center gap-1.5 text-sm font-medium text-foreground">
          <CalendarIcon className="size-3.5 text-muted-foreground" />
          Deadline
          <span className="text-destructive">*</span>
        </label>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Date Picker */}
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger
              render={
                <Button
                  type="button"
                  variant="outline"
                  className={cn(
                    "w-full justify-start text-left font-normal h-11 transition-all hover:bg-muted/50 cursor-pointer border-input",
                    !selectedDate && "text-muted-foreground",
                    errors.deadline ? "border-destructive focus-visible:ring-destructive" : ""
                  )}
                >
                  <CalendarIcon className="mr-2 size-4 opacity-70" />
                  {selectedDate ? format(selectedDate, "PPP") : <span>Select date</span>}
                  <ChevronDown className="ml-auto size-4 opacity-50" />
                </Button>
              }
            />
            <PopoverContent
              className="w-auto p-0 border-muted-foreground/10 shadow-2xl"
              align="start"
            >
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={handleDateSelect}
                className="rounded-md border-none"
              />
            </PopoverContent>
          </Popover>

          {/* Time Input */}
          <div className="relative">
            <Input
              type="time"
              value={selectedTime}
              onChange={(e) => handleTimeChange(e.target.value)}
              className={cn(
                "h-11 bg-background appearance-none transition-all focus:ring-2 focus:ring-primary/20 pr-10",
                errors.deadline ? "border-destructive focus-visible:ring-destructive" : ""
              )}
            />
            <Clock className="absolute right-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
          </div>
        </div>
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
          maxLength={1500}
          rows={2}
          value={notes}
          onChange={(e) => onNotesChange(e.target.value)}
          className="flex w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:border-ring disabled:cursor-not-allowed disabled:opacity-50 resize-none transition-colors"
        />
        <div className="text-right">
          <CharacterCount current={notes.length} max={1500} />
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
