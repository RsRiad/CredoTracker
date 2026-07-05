import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { MessageSquare, Send, Paperclip, ExternalLink } from "lucide-react"
import type { ApiTask } from "@/lib/types"

type FeedbackItem = NonNullable<ApiTask["feedback"]>[number]

interface TaskFeedbackProps {
  feedbackList: FeedbackItem[]
  loadingFeedback: boolean
  canAddFeedback: boolean
  feedbackText: string
  attachmentUrl: string
  submittingFeedback: boolean
  onFeedbackTextChange: (value: string) => void
  onAttachmentUrlChange: (value: string) => void
  onSubmitFeedback: () => void
}

export function TaskFeedback({
  feedbackList,
  loadingFeedback,
  canAddFeedback,
  feedbackText,
  attachmentUrl,
  submittingFeedback,
  onFeedbackTextChange,
  onAttachmentUrlChange,
  onSubmitFeedback,
}: TaskFeedbackProps) {
  return (
    <div className="flex flex-col gap-2">
      <span className="text-[10px] uppercase font-semibold text-muted-foreground tracking-wider flex items-center gap-1.5">
        <MessageSquare className="size-3 text-muted-foreground" />
        Task Feedback & Updates
      </span>

      {/* Feedback History */}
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

      {/* Feedback Posting Box */}
      {canAddFeedback && (
        <div className="flex flex-col gap-2 pt-3 border-t border-border mt-2">
          <textarea
            value={feedbackText}
            onChange={(e) => onFeedbackTextChange(e.target.value)}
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
                onChange={(e) => onAttachmentUrlChange(e.target.value)}
                placeholder="Attachment Link (optional)..."
                className="w-full h-8 pl-8 pr-3 rounded-lg border border-input bg-background text-[11px] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                disabled={submittingFeedback}
              />
            </div>
            <Button
              type="button"
              onClick={onSubmitFeedback}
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
  )
}
