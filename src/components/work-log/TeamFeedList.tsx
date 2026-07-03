"use client"

import { useState } from "react"
import Link from "next/link"
import { Filter, CalendarDays, GitPullRequest, Code, Palette, Rocket, FileText, Link as LinkIcon, ArrowRight, UserCheck, Users, Search, Bug, ShieldCheck, Server, GraduationCap, Calendar, MoreHorizontal } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { WORK_TYPES, WorkTypeCategory } from "./TodayLogForm"

export interface FeedEntry {
  id: string
  userId?: string
  userName: string
  userAvatar?: string
  userRole: "admin" | "employee" | "intern"
  userTeam?: string
  date?: string
  timestamp: string // formatted string (e.g. "10:30 AM")
  workType: string // matching value in WORK_TYPES
  description: string
  output: string
  companyBenefit: string
  attachmentUrl?: string
}

interface TeamFeedListProps {
  entries: FeedEntry[]
  selectedFilter: string
  role: "admin" | "employee" | "intern"
  onFilterClick?: (filter: string) => void
}

export function TeamFeedList({
  entries,
  selectedFilter = "All",
  role,
  onFilterClick
}: TeamFeedListProps) {
  const [sortOrder, setSortOrder] = useState<"latest" | "oldest">("latest")

  // Helper for role badges
  const getRoleBadge = (userRole: string) => {
    switch (userRole) {
      case "admin":
        return "bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200 border-slate-200"
      case "employee":
        return "bg-blue-50 text-blue-700 dark:bg-blue-950/20 dark:text-blue-400 border-blue-200"
      case "intern":
        return "bg-amber-50 text-amber-700 dark:bg-amber-950/20 dark:text-amber-400 border-amber-200"
      default:
        return "bg-muted text-muted-foreground border-border"
    }
  }

  const getRoleLabel = (userRole: string) => {
    if (userRole === "employee") return "Developer"
    if (userRole === "intern") return "Intern"
    return "Admin"
  }

  // Find category styling
  const getTypeTag = (typeVal: string) => {
    const matched = WORK_TYPES.find(w => w.value === typeVal || w.label === typeVal)
    return matched || WORK_TYPES[WORK_TYPES.length - 1] // Other
  }

  // Link icon helper
  const getLinkIcon = (url: string) => {
    try {
      const u = new URL(url)
      if (url.includes("github.com")) {
        if (url.includes("/pull/")) return GitPullRequest
        return Code
      }
      if (url.includes("figma.com")) return Palette
      if (url.includes("loom.com")) return Rocket
      return LinkIcon
    } catch {
      return LinkIcon
    }
  }

  const getLinkName = (url: string) => {
    try {
      const u = new URL(url)
      const parts = u.pathname.split("/")
      const last = parts[parts.length - 1]
      return last && last.includes(".") ? last : u.hostname
    } catch {
      return "Link"
    }
  }

  // Filter entries
  const filteredEntries = entries.filter((entry) => {
    if (selectedFilter === "All") return true
    
    // Quick filter check
    const tag = getTypeTag(entry.workType)
    return tag.label === selectedFilter || entry.workType === selectedFilter
  })

  // Sort entries
  const sortedEntries = [...filteredEntries].sort((a, b) => {
    // Just parse basic mock comparisons or actual dates if present
    if (sortOrder === "latest") {
      return b.timestamp.localeCompare(a.timestamp)
    } else {
      return a.timestamp.localeCompare(b.timestamp)
    }
  })

  const teamLogsHref = role === "admin" ? "/admin/work-logs?tab=feed" : `/${role}/work-logs?tab=feed`

  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-sm space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border/55 pb-3">
        <h3 className="font-semibold text-base text-card-foreground">Team Feed - Today</h3>
        
        <div className="flex items-center gap-2">
          {/* Quick sorting filter */}
          <select
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value as "latest" | "oldest")}
            className="h-8 px-2 bg-muted/40 border border-border/60 rounded-lg text-xs outline-none focus-visible:border-primary cursor-pointer text-muted-foreground hover:text-foreground transition-colors"
          >
            <option value="latest">Latest</option>
            <option value="oldest">Oldest</option>
          </select>
        </div>
      </div>

      {/* Entry Rows */}
      <div className="divide-y divide-border/60">
        {sortedEntries.length === 0 ? (
          <div className="py-12 text-center text-sm text-muted-foreground select-none">
            No work logs submitted today for this category.
          </div>
        ) : (
          sortedEntries.map((entry) => {
            const tagInfo = getTypeTag(entry.workType)
            const TagIcon = tagInfo.icon
            
            return (
              <div key={entry.id} className="py-4 first:pt-0 last:pb-0 flex flex-col md:flex-row md:items-start gap-4 transition-colors hover:bg-muted/10 px-1 rounded-xl">
                {/* Left Side: Avatar, Name, Role, Timestamp */}
                <div className="flex gap-3 md:min-w-[180px] md:max-w-[200px] shrink-0 w-full md:w-auto items-center md:items-start">
                  <Avatar className="size-10 border border-border">
                    <AvatarImage src={entry.userAvatar || `https://i.pravatar.cc/150?u=${entry.id}`} alt={entry.userName} />
                    <AvatarFallback className="text-xs font-semibold">{entry.userName.substring(0, 2).toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <div className="space-y-0.5 min-w-0 flex-1 md:flex-none">
                    <h4 className="text-sm font-semibold text-foreground truncate">{entry.userName}</h4>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className={`inline-flex px-1.5 py-0.5 rounded-md text-[10px] font-semibold border ${getRoleBadge(entry.userRole)}`}>
                        {getRoleLabel(entry.userRole)}
                      </span>
                      {entry.userTeam && (
                        <span className="text-[10px] text-muted-foreground font-medium">
                          · {entry.userTeam}
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] text-muted-foreground font-semibold hidden md:block">{entry.timestamp}</p>
                  </div>
                  {/* Mobile only timestamp aligned to right */}
                  <p className="text-[10px] text-muted-foreground font-semibold md:hidden block ml-auto shrink-0 self-start pt-1">{entry.timestamp}</p>
                </div>

                {/* Middle: Work Type Badge, Description */}
                <div className="flex-1 min-w-0 space-y-1.5 pt-0.5">
                  <div className="flex items-center gap-2">
                    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${tagInfo.color}`}>
                      <TagIcon className="size-3" />
                      <span>{tagInfo.label}</span>
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed whitespace-normal break-words font-medium">
                    {entry.description}
                  </p>
                  
                  {/* Detailed summary for hover or sub-lines */}
                  <div className="text-[10px] text-muted-foreground/80 flex flex-wrap gap-x-4 gap-y-1">
                    <span className="break-all"><strong className="font-semibold text-foreground/80">Output:</strong> {entry.output}</span>
                    <span className="break-all"><strong className="font-semibold text-foreground/80">Benefit:</strong> {entry.companyBenefit}</span>
                  </div>

                  {/* Mobile only Link Attachment */}
                  {entry.attachmentUrl && (
                    <div className="md:hidden pt-1.5 flex">
                      {(() => {
                        const LkIcon = getLinkIcon(entry.attachmentUrl)
                        return (
                          <a
                            href={entry.attachmentUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 bg-muted/40 border border-border hover:border-primary/30 rounded-xl px-2.5 py-1 text-[10px] text-muted-foreground hover:text-primary transition-colors font-medium shadow-sm"
                          >
                            <LkIcon className="size-3 text-primary" />
                            <span>{getLinkName(entry.attachmentUrl)}</span>
                          </a>
                        )
                      })()}
                    </div>
                  )}
                </div>

                {/* Right: Link Attachment if present (Desktop only) */}
                {entry.attachmentUrl && (
                  <div className="hidden md:block shrink-0 self-start pt-0.5">
                    {(() => {
                      const LkIcon = getLinkIcon(entry.attachmentUrl)
                      return (
                        <a
                          href={entry.attachmentUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 bg-muted/40 border border-border hover:border-primary/30 rounded-xl px-2.5 py-1 text-[11px] text-muted-foreground hover:text-primary transition-colors font-medium shadow-sm"
                        >
                          <LkIcon className="size-3 text-primary" />
                          <span>{getLinkName(entry.attachmentUrl)}</span>
                        </a>
                      )
                    })()}
                  </div>
                )}
              </div>
            )
          })
        )}
      </div>

      {/* Footer view-all link */}
      <div className="border-t border-border/55 pt-3 flex justify-center">
        <Link
          href={teamLogsHref}
          className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground font-semibold py-1 transition-colors group"
        >
          <span>View all team logs</span>
          <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </div>
  )
}
