"use client"

import { useState } from "react"
import { Download, Edit, Trash, Link as LinkIcon, X, Save, Check, Loader2 } from "lucide-react"
import { FeedEntry } from "../TeamFeedList"
import { WorkLogSubmitData, WORK_TYPES } from "../TodayLogForm"

interface MyLogsTabProps {
  filteredMyLogs: FeedEntry[]
  searchQuery: string
  onSearchChange: (value: string) => void
  filterType: string
  onFilterTypeChange: (value: string) => void
  userId: string
  onEditLog: (logId: string, data: WorkLogSubmitData) => Promise<void>
  onDeleteLog: (logId: string) => Promise<void>
}

export function MyLogsTab({
  filteredMyLogs,
  searchQuery,
  onSearchChange,
  filterType,
  onFilterTypeChange,
  userId,
  onEditLog,
  onDeleteLog,
}: MyLogsTabProps) {
  const [editingLogId, setEditingLogId] = useState<string | null>(null)
  const [deletingLogId, setDeletingLogId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)

  // Edit form state
  const [editWorkType, setEditWorkType] = useState("")
  const [editDescription, setEditDescription] = useState("")
  const [editOutput, setEditOutput] = useState("")
  const [editCompanyBenefit, setEditCompanyBenefit] = useState("")
  const [editAttachmentUrl, setEditAttachmentUrl] = useState("")

  const startEditing = (log: FeedEntry) => {
    setEditingLogId(log.id)
    setEditWorkType(log.workType)
    setEditDescription(log.description)
    setEditOutput(log.output)
    setEditCompanyBenefit(log.companyBenefit)
    setEditAttachmentUrl(log.attachmentUrl || "")
  }

  const cancelEditing = () => {
    setEditingLogId(null)
  }

  const handleSaveEdit = async (logId: string) => {
    if (!editDescription.trim() || !editOutput.trim() || !editCompanyBenefit.trim()) return

    setSaving(true)
    try {
      await onEditLog(logId, {
        workType: editWorkType,
        description: editDescription.trim(),
        output: editOutput.trim(),
        companyBenefit: editCompanyBenefit.trim(),
        attachmentUrl: editAttachmentUrl.trim() || undefined,
      })
      setEditingLogId(null)
    } catch {
      // Error is handled by the hook via toast
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (logId: string) => {
    setDeleting(true)
    try {
      await onDeleteLog(logId)
      setDeletingLogId(null)
    } catch {
      // Error is handled by the hook via toast
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="space-y-4">
      {/* Filter Bar */}
      <div className="rounded-2xl border border-border bg-card p-4 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex-1 max-w-md relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search logs by keyword..."
            className="w-full h-10 px-3.5 bg-background border border-input rounded-xl text-xs outline-none focus-visible:border-primary placeholder:text-muted-foreground"
          />
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <select
            value={filterType}
            onChange={(e) => onFilterTypeChange(e.target.value)}
            className="h-10 px-3.5 bg-background border border-input rounded-xl text-xs outline-none focus-visible:border-primary text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
          >
            <option value="All">All Categories</option>
            <option value="Feature Development">Feature Dev</option>
            <option value="Bug Fix">Bug Fix</option>
            <option value="Research">Research</option>
            <option value="UI/UX Design">UI/UX Design</option>
            <option value="Testing">Testing</option>
            <option value="Documentation">Documentation</option>
            <option value="Other">Other</option>
          </select>

          <button
            onClick={() => window.open(`/api/work-logs/export?scope=employee&employeeId=${userId}`)}
            className="h-10 px-4 rounded-xl border border-border bg-muted/20 hover:bg-muted text-xs font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer text-muted-foreground hover:text-foreground"
          >
            <Download className="size-4" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Logs List */}
      <div className="space-y-4">
        {filteredMyLogs.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-card p-12 text-center text-sm text-muted-foreground">
            No logs found matching your filters.
          </div>
        ) : (
          filteredMyLogs.map((log) => {
            const isEditing = editingLogId === log.id
            const isDeleting = deletingLogId === log.id

            return (
              <div key={log.id} className="rounded-2xl border border-border bg-card p-5 shadow-sm space-y-4 relative overflow-hidden transition-all hover:shadow-md">
                {/* Log Top Row */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border/40 pb-3">
                  <div className="flex items-center gap-2.5">
                    {isEditing ? (
                      <select
                        value={editWorkType}
                        onChange={(e) => setEditWorkType(e.target.value)}
                        className="text-xs font-semibold px-2 py-1 rounded-full bg-primary/10 text-primary border border-primary/20 outline-none cursor-pointer"
                      >
                        {WORK_TYPES.map((wt) => (
                          <option key={wt.value} value={wt.value}>{wt.label}</option>
                        ))}
                      </select>
                    ) : (
                      <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">
                        {log.workType}
                      </span>
                    )}
                    <span className="text-xs text-muted-foreground font-semibold">{log.timestamp}</span>
                    {log.date && (
                      <span className="text-xs text-muted-foreground/70 font-medium">{log.date}</span>
                    )}
                  </div>

                  {/* Action buttons */}
                  <div className="flex items-center gap-1.5 self-end sm:self-auto">
                    {isEditing ? (
                      <>
                        <button
                          onClick={() => handleSaveEdit(log.id)}
                          disabled={saving || !editDescription.trim() || !editOutput.trim() || !editCompanyBenefit.trim()}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {saving ? <Loader2 className="size-3 animate-spin" /> : <Check className="size-3" />}
                          <span>{saving ? "Saving..." : "Save"}</span>
                        </button>
                        <button
                          onClick={cancelEditing}
                          disabled={saving}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground bg-muted/60 rounded-lg transition-colors cursor-pointer"
                        >
                          <X className="size-3" />
                          <span>Cancel</span>
                        </button>
                      </>
                    ) : isDeleting ? (
                      <>
                        <span className="text-xs text-destructive font-semibold mr-1">Delete this log?</span>
                        <button
                          onClick={() => handleDelete(log.id)}
                          disabled={deleting}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold bg-destructive text-destructive-foreground rounded-lg hover:bg-destructive/90 transition-colors cursor-pointer disabled:opacity-50"
                        >
                          {deleting ? <Loader2 className="size-3 animate-spin" /> : <Trash className="size-3" />}
                          <span>{deleting ? "Deleting..." : "Confirm"}</span>
                        </button>
                        <button
                          onClick={() => setDeletingLogId(null)}
                          disabled={deleting}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground bg-muted/60 rounded-lg transition-colors cursor-pointer"
                        >
                          <X className="size-3" />
                          <span>Cancel</span>
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={() => startEditing(log)}
                          className="p-1.5 text-muted-foreground hover:text-primary transition-colors hover:bg-muted rounded-lg cursor-pointer"
                          title="Edit log"
                        >
                          <Edit className="size-3.5" />
                        </button>
                        <button
                          onClick={() => setDeletingLogId(log.id)}
                          className="p-1.5 text-muted-foreground hover:text-destructive transition-colors hover:bg-muted rounded-lg cursor-pointer"
                          title="Delete log"
                        >
                          <Trash className="size-3.5" />
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {/* Log Body */}
                {isEditing ? (
                  <div className="space-y-3">
                    <div>
                      <h4 className="text-xs font-semibold text-foreground uppercase tracking-wider mb-1">What I Did</h4>
                      <textarea
                        value={editDescription}
                        onChange={(e) => setEditDescription(e.target.value)}
                        rows={3}
                        className="w-full px-3 py-2 bg-background border border-input rounded-xl text-xs outline-none focus-visible:border-primary placeholder:text-muted-foreground resize-y"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1.5">
                      <div>
                        <h4 className="text-xs font-semibold text-foreground uppercase tracking-wider mb-1">Deliverable / Output</h4>
                        <input
                          type="text"
                          value={editOutput}
                          onChange={(e) => setEditOutput(e.target.value)}
                          className="w-full h-9 px-3 bg-background border border-input rounded-xl text-xs outline-none focus-visible:border-primary"
                        />
                      </div>
                      <div>
                        <h4 className="text-xs font-semibold text-foreground uppercase tracking-wider mb-1">Benefit to Company</h4>
                        <input
                          type="text"
                          value={editCompanyBenefit}
                          onChange={(e) => setEditCompanyBenefit(e.target.value)}
                          className="w-full h-9 px-3 bg-background border border-input rounded-xl text-xs outline-none focus-visible:border-primary"
                        />
                      </div>
                    </div>

                    <div>
                      <h4 className="text-xs font-semibold text-foreground uppercase tracking-wider mb-1">
                        Attachment Link <span className="text-muted-foreground font-normal normal-case">(Optional)</span>
                      </h4>
                      <input
                        type="url"
                        value={editAttachmentUrl}
                        onChange={(e) => setEditAttachmentUrl(e.target.value)}
                        placeholder="Paste a link..."
                        className="w-full h-9 px-3 bg-background border border-input rounded-xl text-xs outline-none focus-visible:border-primary placeholder:text-muted-foreground"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div>
                      <h4 className="text-xs font-semibold text-foreground uppercase tracking-wider mb-1">What I Did</h4>
                      <p className="text-xs text-muted-foreground leading-relaxed font-medium">{log.description}</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1.5">
                      <div>
                        <h4 className="text-xs font-semibold text-foreground uppercase tracking-wider mb-1">Deliverable / Output</h4>
                        <p className="text-xs text-muted-foreground leading-relaxed font-medium">{log.output}</p>
                      </div>
                      <div>
                        <h4 className="text-xs font-semibold text-foreground uppercase tracking-wider mb-1">Benefit to Company</h4>
                        <p className="text-xs text-muted-foreground leading-relaxed font-medium">{log.companyBenefit}</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Attachment */}
                {!isEditing && log.attachmentUrl && (
                  <div className="flex items-center gap-1.5 pt-1.5 border-t border-border/40">
                    <span className="text-[10px] text-muted-foreground font-medium">Attached link:</span>
                    <a
                      href={log.attachmentUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 bg-muted px-2.5 py-1 rounded-xl text-[10px] font-semibold text-primary hover:underline"
                    >
                      <LinkIcon className="size-3" />
                      <span>View Attachment</span>
                    </a>
                  </div>
                )}
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
