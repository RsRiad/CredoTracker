"use client"

import { useState, useEffect } from "react"
import { Calendar as CalendarIcon, Check, ChevronDown, Link as LinkIcon, AlertCircle, Save, X, Bug, Code, Search, Palette, GitPullRequest, ShieldCheck, FileText, UserCheck, Users, Rocket, Server, GraduationCap, Calendar, MoreHorizontal } from "lucide-react"

// Define Work Type categories with icons and color tags
export interface WorkTypeCategory {
  label: string
  value: string
  color: string // Tailwind bg/text classes
  bgColor: string
  icon: React.ComponentType<{ className?: string }>
}

export const WORK_TYPES: WorkTypeCategory[] = [
  { label: "Bug Fix", value: "Bug Fix", color: "text-rose-600 bg-rose-50 border-rose-200 dark:bg-rose-950/20 dark:text-rose-400 dark:border-rose-900/30", bgColor: "bg-rose-500", icon: Bug },
  { label: "Feature Dev", value: "Feature Development", color: "text-indigo-600 bg-indigo-50 border-indigo-200 dark:bg-indigo-950/20 dark:text-indigo-400 dark:border-indigo-900/30", bgColor: "bg-indigo-500", icon: Code },
  { label: "Research", value: "Research", color: "text-amber-600 bg-amber-50 border-amber-200 dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-900/30", bgColor: "bg-amber-500", icon: Search },
  { label: "Design", value: "UI/UX Design", color: "text-pink-600 bg-pink-50 border-pink-200 dark:bg-pink-950/20 dark:text-pink-400 dark:border-pink-900/30", bgColor: "bg-pink-500", icon: Palette },
  { label: "Code Review", value: "Code Review", color: "text-purple-600 bg-purple-50 border-purple-200 dark:bg-purple-950/20 dark:text-purple-400 dark:border-purple-900/30", bgColor: "bg-purple-500", icon: GitPullRequest },
  { label: "Testing", value: "Testing", color: "text-yellow-600 bg-yellow-50 border-yellow-200 dark:bg-yellow-950/20 dark:text-yellow-400 dark:border-yellow-900/30", bgColor: "bg-yellow-500", icon: ShieldCheck },
  { label: "Documentation", value: "Documentation", color: "text-teal-600 bg-teal-50 border-teal-200 dark:bg-teal-950/20 dark:text-teal-400 dark:border-teal-900/30", bgColor: "bg-teal-500", icon: FileText },
  { label: "Client Meeting", value: "Client Meeting", color: "text-blue-600 bg-blue-50 border-blue-200 dark:bg-blue-950/20 dark:text-blue-400 dark:border-blue-900/30", bgColor: "bg-blue-500", icon: UserCheck },
  { label: "Internal Meeting", value: "Internal Meeting", color: "text-cyan-600 bg-cyan-50 border-cyan-200 dark:bg-cyan-950/20 dark:text-cyan-400 dark:border-cyan-900/30", bgColor: "bg-cyan-500", icon: Users },
  { label: "Deployment", value: "Deployment", color: "text-emerald-600 bg-emerald-50 border-emerald-200 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900/30", bgColor: "bg-emerald-500", icon: Rocket },
  { label: "DevOps", value: "DevOps", color: "text-violet-600 bg-violet-50 border-violet-200 dark:bg-violet-950/20 dark:text-violet-400 dark:border-violet-900/30", bgColor: "bg-violet-500", icon: Server },
  { label: "Learning", value: "Learning", color: "text-sky-600 bg-sky-50 border-sky-200 dark:bg-sky-950/20 dark:text-sky-400 dark:border-sky-900/30", bgColor: "bg-sky-500", icon: GraduationCap },
  { label: "Planning", value: "Planning", color: "text-slate-600 bg-slate-50 border-slate-200 dark:bg-slate-950/20 dark:text-slate-400 dark:border-slate-900/30", bgColor: "bg-slate-500", icon: Calendar },
  { label: "Other", value: "Other", color: "text-zinc-600 bg-zinc-50 border-zinc-200 dark:bg-zinc-950/20 dark:text-zinc-400 dark:border-zinc-900/30", bgColor: "bg-zinc-500", icon: MoreHorizontal },
]

export interface WorkLogSubmitData {
  workType: string
  description: string
  output: string
  companyBenefit: string
  attachmentUrl?: string
}

interface TodayLogFormProps {
  initialData?: WorkLogSubmitData | null
  onSubmit: (data: WorkLogSubmitData) => Promise<void>
  isLocked?: boolean
  submitting?: boolean
}

export function TodayLogForm({
  initialData = null,
  onSubmit,
  isLocked = false,
  submitting = false,
}: TodayLogFormProps) {
  const [workType, setWorkType] = useState<string>(initialData?.workType || "Feature Development")
  const [description, setDescription] = useState<string>(initialData?.description || "")
  const [output, setOutput] = useState<string>(initialData?.output || "")
  const [companyBenefit, setCompanyBenefit] = useState<string>(initialData?.companyBenefit || "")
  
  // Attachments state
  const [attachmentUrl, setAttachmentUrl] = useState<string>("")
  const [savedAttachment, setSavedAttachment] = useState<string | null>(initialData?.attachmentUrl || null)
  
  const [dropdownOpen, setDropdownOpen] = useState(false)


  const selectedCategory = WORK_TYPES.find(w => w.value === workType) || WORK_TYPES[1] // Feature Dev default

  const handleAddAttachment = (e: React.FormEvent) => {
    e.preventDefault()
    if (!attachmentUrl.trim()) return
    setSavedAttachment(attachmentUrl.trim())
    setAttachmentUrl("")
  }

  const handleRemoveAttachment = () => {
    setSavedAttachment(null)
  }

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!description.trim() || !output.trim() || !companyBenefit.trim()) return
    
    await onSubmit({
      workType,
      description: description.trim(),
      output: output.trim(),
      companyBenefit: companyBenefit.trim(),
      attachmentUrl: savedAttachment || undefined
    })
  }

  // Get nice display date (Today)
  const formattedDate = new Date().toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric"
  })

  // Detect link type for friendly display badge
  const getLinkDisplay = (url: string) => {
    try {
      const u = new URL(url)
      if (u.hostname.includes("github.com")) {
        if (u.pathname.includes("/pull/")) return { name: `GitHub PR #${u.pathname.split("/pull/")[1]}`, icon: GitPullRequest }
        return { name: "GitHub Repo", icon: Code }
      }
      if (u.hostname.includes("figma.com")) return { name: "Figma Link", icon: Palette }
      if (u.hostname.includes("loom.com")) return { name: "Loom Video", icon: Rocket }
      if (u.hostname.includes("drive.google.com")) return { name: "Google Drive File", icon: FileText }
      
      // Default to host name or filename
      const parts = u.pathname.split("/")
      const last = parts[parts.length - 1]
      return { name: last && last.includes(".") ? last : u.hostname, icon: LinkIcon }
    } catch {
      return { name: url.length > 30 ? url.substring(0, 30) + "..." : url, icon: LinkIcon }
    }
  }

  return (
    <form onSubmit={handleFormSubmit} className="rounded-2xl border border-border bg-card p-6 shadow-sm space-y-6">
      {/* Form Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/55 pb-4">
        <div>
          <h2 className="text-lg font-bold tracking-tight text-card-foreground">Today&apos;s Log</h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            {isLocked
              ? "This log is read-only. Submissions lock daily at 11:59 PM."
              : "You can edit your log until 11:59 PM today."}
          </p>
        </div>
        <div className="flex items-center gap-2 bg-muted/40 border border-border/40 text-muted-foreground px-3.5 py-1.5 rounded-xl text-xs font-semibold select-none self-start sm:self-auto font-mono">
          <CalendarIcon className="size-3.5 text-primary" />
          <span>{formattedDate}</span>
        </div>
      </div>

      {/* Inputs Container */}
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Work Type Selection */}
          <div className="space-y-1.5 relative">
            <label className="text-xs font-semibold text-foreground flex items-center gap-1">
              Work Type <span className="text-rose-500">*</span>
            </label>
            
            {!isLocked ? (
              <>
                <button
                  type="button"
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="w-full h-10 px-3.5 bg-background border border-input rounded-xl text-sm flex items-center justify-between hover:bg-muted/10 transition-colors focus-visible:outline-none focus-visible:border-primary text-left cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <selectedCategory.icon className="size-4 text-primary shrink-0" />
                    <span className="font-medium text-foreground">{selectedCategory.label}</span>
                  </div>
                  <ChevronDown className={`size-4 text-muted-foreground transition-transform ${dropdownOpen ? "rotate-180" : ""}`} />
                </button>

                {dropdownOpen && (
                  <div className="absolute left-0 right-0 top-[68px] z-50 max-h-60 overflow-y-auto bg-card border border-border rounded-xl shadow-lg p-1.5 animate-in fade-in-50 duration-100">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
                      {WORK_TYPES.map((type) => {
                        const isChosen = workType === type.value
                        return (
                          <button
                            key={type.value}
                            type="button"
                            onClick={() => {
                              setWorkType(type.value)
                              setDropdownOpen(false)
                            }}
                            className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-colors text-left w-full hover:bg-muted cursor-pointer ${
                              isChosen ? "bg-primary/10 text-primary font-semibold" : "text-muted-foreground"
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <type.icon className="size-3.5 text-primary shrink-0" />
                              <span>{type.label}</span>
                            </div>
                            {isChosen && <Check className="size-3.5 text-primary" />}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="w-full h-10 px-3.5 bg-muted/30 border border-border rounded-xl text-sm flex items-center gap-2 select-none text-muted-foreground">
                <selectedCategory.icon className="size-4 shrink-0" />
                <span>{selectedCategory.label}</span>
              </div>
            )}
          </div>

          {/* Attachment Input (Only Link can attach) */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground">
              Attachment Link <span className="text-muted-foreground font-normal">(Optional)</span>
            </label>
            {!isLocked ? (
              <div className="flex gap-2">
                <input
                  type="url"
                  value={attachmentUrl}
                  onChange={(e) => setAttachmentUrl(e.target.value)}
                  placeholder="Paste GitHub, Figma, Loom, or Doc link here..."
                  className="h-10 px-3.5 bg-background border border-input rounded-xl text-sm flex-1 outline-none focus-visible:border-primary placeholder:text-muted-foreground"
                />
                <button
                  type="button"
                  onClick={handleAddAttachment}
                  disabled={!attachmentUrl.trim()}
                  className="h-10 px-3.5 rounded-xl bg-muted/60 border border-border/80 text-foreground font-semibold hover:bg-muted text-xs transition-colors shrink-0 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  Add
                </button>
              </div>
            ) : (
              <div className="h-10 px-3 bg-muted/10 border border-dashed rounded-xl flex items-center text-xs text-muted-foreground select-none">
                Not editable
              </div>
            )}
          </div>
        </div>

        {/* Display Attachment Pill if added */}
        {savedAttachment && (
          <div className="flex flex-wrap gap-2 pt-1">
            <div className="inline-flex items-center gap-2 bg-muted/40 border border-border/60 hover:border-border rounded-xl px-3 py-1.5 text-xs text-foreground group transition-colors shadow-sm select-none">
              {(() => {
                const linkDisplay = getLinkDisplay(savedAttachment)
                return (
                  <>
                    <linkDisplay.icon className="size-3.5 text-primary shrink-0" />
                    <a
                      href={savedAttachment}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium hover:underline text-muted-foreground hover:text-primary max-w-[200px] truncate"
                    >
                      {linkDisplay.name}
                    </a>
                  </>
                )
              })()}
              {!isLocked && (
                <button
                  type="button"
                  onClick={handleRemoveAttachment}
                  className="text-muted-foreground hover:text-destructive transition-colors shrink-0 p-0.5 rounded-md hover:bg-muted cursor-pointer"
                >
                  <X className="size-3" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* What I Did */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-foreground flex items-center gap-1">
            What I Did <span className="text-rose-500">*</span>
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            disabled={isLocked}
            rows={3}
            required
            placeholder="Describe the details of the work you completed today..."
            className="w-full px-3.5 py-2.5 bg-background border border-input rounded-xl text-sm outline-none focus-visible:border-primary placeholder:text-muted-foreground disabled:opacity-75 disabled:bg-muted/10 resize-y"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Output / Deliverable */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground flex items-center gap-1">
              Output / Deliverable <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={output}
              onChange={(e) => setOutput(e.target.value)}
              disabled={isLocked}
              required
              placeholder="e.g. Pull Request #47 merged, Landing page approved"
              className="w-full h-10 px-3.5 bg-background border border-input rounded-xl text-sm outline-none focus-visible:border-primary placeholder:text-muted-foreground disabled:opacity-75 disabled:bg-muted/10"
            />
          </div>

          {/* Benefit to Company */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground flex items-center gap-1">
              Benefit to Company <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={companyBenefit}
              onChange={(e) => setCompanyBenefit(e.target.value)}
              disabled={isLocked}
              required
              placeholder="e.g. Reduces authentication logout errors by 30%"
              className="w-full h-10 px-3.5 bg-background border border-input rounded-xl text-sm outline-none focus-visible:border-primary placeholder:text-muted-foreground disabled:opacity-75 disabled:bg-muted/10"
            />
          </div>
        </div>
      </div>

      {/* Locked Alert Warning */}
      {isLocked && (
        <div className="flex items-center gap-2 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive p-3 text-xs">
          <AlertCircle className="size-4 shrink-0" />
          <span>This log has passed the 11:59 PM deadline and is locked. Contact an Administrator to request changes.</span>
        </div>
      )}

      {/* Form Action Submit */}
      {!isLocked && (
        <div className="flex justify-end pt-1">
          <button
            type="submit"
            disabled={submitting || !description.trim() || !output.trim() || !companyBenefit.trim()}
            className="w-full sm:w-auto h-10 px-5 rounded-xl bg-primary hover:bg-primary/95 text-primary-foreground text-sm font-semibold tracking-tight transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shadow-sm"
          >
            <Save className="size-4" />
            <span>{submitting ? "Saving Log..." : "Save Log"}</span>
          </button>
        </div>
      )}
    </form>
  )
}
