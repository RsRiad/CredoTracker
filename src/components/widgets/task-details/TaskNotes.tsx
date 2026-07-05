import { FileText } from "lucide-react"

interface TaskNotesProps {
  notes: string
  notesText: string
  canEdit: boolean
  updatingTask: boolean
  onNotesChange: (value: string) => void
  onNotesSave: () => void
}

export function TaskNotes({
  notes,
  notesText,
  canEdit,
  updatingTask,
  onNotesChange,
  onNotesSave,
}: TaskNotesProps) {
  return (
    <div className="flex flex-col gap-2">
      <span className="text-[10px] uppercase font-semibold text-muted-foreground tracking-wider">
        Task Notes / Instructions
      </span>
      {canEdit ? (
        <div className="space-y-2">
          <textarea
            value={notesText}
            onChange={(e) => onNotesChange(e.target.value)}
            onBlur={onNotesSave}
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
  )
}
