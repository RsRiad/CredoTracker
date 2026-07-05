"use client"

import { SlidePanel } from "../SlidePanel"
import type { ApiTask } from "@/lib/types"
import type { Task } from "@/lib/tasks"
import { useTaskDetails } from "./useTaskDetails"
import { TaskStatusPriority } from "./TaskStatusPriority"
import { TaskInfoCards } from "./TaskInfoCards"
import { TaskNotes } from "./TaskNotes"
import { TaskFeedback } from "./TaskFeedback"

interface TaskDetailsPanelProps {
  task: ApiTask | Task | null
  open: boolean
  onClose: () => void
}

export function TaskDetailsPanel({ task, open, onClose }: TaskDetailsPanelProps) {
  const details = useTaskDetails({ task, open })

  if (!task) return null

  return (
    <SlidePanel open={open} onClose={onClose} title="Task Details" width="sm:w-[450px]">
      <div className="flex flex-col gap-6 h-full pb-8 overflow-y-auto pr-1">
        {/* Task Title */}
        <div>
          <h2 className="text-xl font-bold text-foreground tracking-tight leading-snug break-words">
            {details.title}
          </h2>
        </div>

        {/* Status & Priority */}
        <TaskStatusPriority
          status={details.status}
          priority={details.priority}
          canUpdateStatus={details.canUpdateStatus}
          canUpdatePriorityAndNotes={details.canUpdatePriorityAndNotes}
          isStatusDisabled={details.isStatusDisabled}
          updatingTask={details.updatingTask}
          allowedStatuses={details.allowedStatuses}
          onUpdateField={details.handleUpdateTaskField}
        />

        {/* Info Cards: Deadline, Description, Assignee, Reporter */}
        <TaskInfoCards
          deadline={details.deadline}
          isDeadlineMissed={details.isDeadlineMissed}
          description={details.description}
          assignedTo={details.assignedTo}
          avatar={details.avatar}
          role={details.role}
          reportTo={details.reportTo}
        />

        {/* Task Notes */}
        <TaskNotes
          notes={details.notes}
          notesText={details.notesText}
          canEdit={details.canUpdatePriorityAndNotes}
          updatingTask={details.updatingTask}
          onNotesChange={details.setNotesText}
          onNotesSave={details.handleSaveNotes}
        />

        {/* Feedback Section */}
        <TaskFeedback
          feedbackList={details.feedbackList}
          loadingFeedback={details.loadingFeedback}
          canAddFeedback={details.canAddFeedback}
          feedbackText={details.feedbackText}
          attachmentUrl={details.attachmentUrl}
          submittingFeedback={details.submittingFeedback}
          onFeedbackTextChange={details.setFeedbackText}
          onAttachmentUrlChange={details.setAttachmentUrl}
          onSubmitFeedback={details.handleAddFeedback}
        />
      </div>
    </SlidePanel>
  )
}
