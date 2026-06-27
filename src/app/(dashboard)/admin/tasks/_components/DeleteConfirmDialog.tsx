"use client"

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { AlertTriangle } from "lucide-react"
import { Task } from "@/lib/tasks"

interface DeleteConfirmDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  task: Task | null
  onConfirm: (taskId: string) => void
}

export function DeleteConfirmDialog({ open, onOpenChange, task, onConfirm }: DeleteConfirmDialogProps) {
  if (!task) return null

  const handleConfirm = () => {
    onConfirm(task.id)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[400px] p-0 gap-0 overflow-hidden">
        <DialogHeader className="px-6 pt-6 pb-0">
          <div className="flex items-center justify-center size-12 rounded-full bg-destructive/10 mx-auto mb-4">
            <AlertTriangle className="size-6 text-destructive" />
          </div>
          <DialogTitle className="text-center text-lg">Delete Task</DialogTitle>
          <DialogDescription className="text-center text-sm mt-2">
            Are you sure you want to delete <span className="font-semibold text-foreground">`{task.title}`</span>?
            This action cannot be undone.
          </DialogDescription>
        </DialogHeader>

        <DialogFooter className="px-6 py-4 flex-row gap-3">
          <Button
            variant="outline"
            className="flex-1 h-11"
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            variant="destructive"
            className="flex-1 h-11 font-medium"
            onClick={handleConfirm}
          >
            Delete Task
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
