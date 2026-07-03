"use client";

import { useState } from "react";
import { Link as LinkIcon, Edit, Trash, X, Check, Loader2 } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { AdminWorkLog, getTypeTag, getRoleBadge } from "../_types";
import { WorkLogSubmitData, WORK_TYPES } from "@/components/work-log/TodayLogForm";
import { WorkLogEditFields } from "@/components/work-log/WorkLogEditFields";

interface FeedTabProps {
  filteredLogs: AdminWorkLog[];
  searchQuery: string;
  onSearchChange: (v: string) => void;
  selectedTeam: string;
  onTeamChange: (v: string) => void;
  selectedType: string;
  onTypeChange: (v: string) => void;
  onEditLog: (logId: string, data: WorkLogSubmitData) => Promise<void>;
  onDeleteLog: (logId: string) => Promise<void>;
}

export function FeedTab({
  filteredLogs,
  searchQuery,
  onSearchChange,
  selectedTeam,
  onTeamChange,
  selectedType,
  onTypeChange,
  onEditLog,
  onDeleteLog,
}: FeedTabProps) {
  const [editingLogId, setEditingLogId] = useState<string | null>(null);
  const [deletingLogId, setDeletingLogId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Edit form state
  const [editWorkType, setEditWorkType] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editOutput, setEditOutput] = useState("");
  const [editCompanyBenefit, setEditCompanyBenefit] = useState("");
  const [editAttachmentUrl, setEditAttachmentUrl] = useState("");

  const startEditing = (log: AdminWorkLog) => {
    setEditingLogId(log.id);
    setEditWorkType(log.workType);
    setEditDescription(log.description);
    setEditOutput(log.output);
    setEditCompanyBenefit(log.companyBenefit);
    setEditAttachmentUrl(log.attachmentUrl || "");
  };

  const cancelEditing = () => {
    setEditingLogId(null);
  };

  const handleSaveEdit = async (logId: string) => {
    if (!editDescription.trim() || !editOutput.trim() || !editCompanyBenefit.trim()) return;

    setSaving(true);
    try {
      await onEditLog(logId, {
        workType: editWorkType,
        description: editDescription.trim(),
        output: editOutput.trim(),
        companyBenefit: editCompanyBenefit.trim(),
        attachmentUrl: editAttachmentUrl.trim() || undefined,
      });
      setEditingLogId(null);
    } catch {
      // Handled by hook / toast
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (logId: string) => {
    setDeleting(true);
    try {
      await onDeleteLog(logId);
      setDeletingLogId(null);
    } catch {
      // Handled by hook / toast
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Filters card */}
      <div className="rounded-xl border border-border bg-card p-4 shadow-sm grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="relative space-y-1">
          <label className="text-sm font-medium text-foreground block">
            Keywords
          </label>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search description or name..."
            className="w-full h-9 px-3.5 bg-background border border-input rounded-xl text-sm outline-none focus-visible:border-primary placeholder:text-muted-foreground"
          />
        </div>

        <div className="space-y-1">
          <label className="text-sm font-medium text-foreground block">
            Team Department
          </label>
          <select
            value={selectedTeam}
            onChange={(e) => onTeamChange(e.target.value)}
            className="w-full h-9 px-3 bg-background border border-input rounded-xl text-sm outline-none focus-visible:border-primary text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
          >
            <option value="All">All Departments</option>
            <option value="Frontend">Frontend</option>
            <option value="Backend">Backend</option>
            <option value="DevOps">DevOps</option>
          </select>
        </div>

        <div className="space-y-1">
          <label className="text-sm font-medium text-foreground block">
            Work Type Tag
          </label>
          <select
            value={selectedType}
            onChange={(e) => onTypeChange(e.target.value)}
            className="w-full h-9 px-3 bg-background border border-input rounded-xl text-sm outline-none focus-visible:border-primary text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
          >
            <option value="All">All Categories</option>
            <option value="Bug Fix">Bug Fix</option>
            <option value="Feature Development">Feature Dev</option>
            <option value="Research">Research</option>
            <option value="UI/UX Design">UI/UX Design</option>
            <option value="Testing">Testing</option>
            <option value="Documentation">Documentation</option>
          </select>
        </div>
      </div>

      {/* Activity rows */}
      <div className="space-y-4">
        {filteredLogs.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-card p-12 text-center text-sm text-muted-foreground">
            No work logs found. Try adjusting filters.
          </div>
        ) : (
          filteredLogs.map((log) => {
            const tagInfo = getTypeTag(log.workType);
            const TagIcon = tagInfo.icon;
            const isEditing = editingLogId === log.id;
            const isDeleting = deletingLogId === log.id;

            return (
              <div
                key={log.id}
                className="rounded-xl border border-border bg-card p-5 shadow-sm space-y-4"
              >
                {/* Log details */}
                <div className="flex items-center justify-between border-b border-border/40 pb-3">
                  <div className="flex items-center gap-3">
                    <Avatar className="size-9">
                      <AvatarFallback className="text-sm font-semibold">
                        {log.userName.substring(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <h4 className="text-sm font-medium text-foreground">
                        {log.userName}
                      </h4>
                      <span
                        className={`inline-flex px-1.5 py-0.5 rounded-md text-xs font-medium border capitalize ${getRoleBadge(log.userRole)}`}
                      >
                        {log.userRole}
                      </span>
                      <span className="text-xs text-muted-foreground font-medium ml-1.5">
                        · {log.userTeam}
                      </span>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-muted-foreground font-medium">
                      {log.date}
                    </span>

                    {/* Action buttons */}
                    <div className="flex items-center gap-1.5">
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
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex items-center">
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
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium border ${tagInfo.color}`}
                      >
                        <TagIcon className="size-3" />
                        <span>{tagInfo.label}</span>
                      </span>
                    )}
                  </div>
                  
                  {isEditing ? (
                    <WorkLogEditFields
                      description={editDescription}
                      onChangeDescription={setEditDescription}
                      output={editOutput}
                      onChangeOutput={setEditOutput}
                      companyBenefit={editCompanyBenefit}
                      onChangeCompanyBenefit={setEditCompanyBenefit}
                      attachmentUrl={editAttachmentUrl}
                      onChangeAttachmentUrl={setEditAttachmentUrl}
                    />
                  ) : (
                    <>
                      <p className="text-muted-foreground font-normal">
                        {log.description}
                      </p>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                        <div className="bg-muted/30 border border-border/40 rounded-xl p-3">
                          <strong className="text-sm text-foreground font-medium block mb-0.5">
                            Deliverable
                          </strong>
                          <span className="text-sm text-muted-foreground font-normal break-all">
                            {log.output}
                          </span>
                        </div>
                        <div className="bg-muted/30 border border-border/40 rounded-xl p-3">
                          <strong className="text-sm text-foreground font-medium block mb-0.5">
                            Impact
                          </strong>
                          <span className="text-sm text-muted-foreground font-normal break-all">
                            {log.companyBenefit}
                          </span>
                        </div>
                      </div>
                    </>
                  )}
                </div>

                {/* Links */}
                {!isEditing && log.attachmentUrl && (
                  <div className="pt-2 flex">
                    <a
                      href={log.attachmentUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 bg-muted/60 border border-border rounded-xl px-3 py-1.5 text-xs text-muted-foreground hover:text-primary transition-colors font-medium"
                    >
                      <LinkIcon className="size-3 text-primary" />
                      <span>View Link</span>
                    </a>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
