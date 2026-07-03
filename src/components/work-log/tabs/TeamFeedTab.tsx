"use client"

import { Link as LinkIcon } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { WORK_TYPES } from "../TodayLogForm"
import { FeedEntry } from "../TeamFeedList"

interface TeamFeedTabProps {
  filteredTeamFeed: FeedEntry[]
  searchQuery: string
  onSearchChange: (value: string) => void
  filterType: string
  onFilterTypeChange: (value: string) => void
}

export function TeamFeedTab({
  filteredTeamFeed,
  searchQuery,
  onSearchChange,
  filterType,
  onFilterTypeChange,
}: TeamFeedTabProps) {
  return (
    <div className="space-y-4">
      {/* Feed Filter controls */}
      <div className="rounded-2xl border border-border bg-card p-4 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex-1 max-w-md relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search team feed by employee name or keyword..."
            className="w-full h-10 px-3.5 bg-background border border-input rounded-xl text-xs outline-none focus-visible:border-primary placeholder:text-muted-foreground"
          />
        </div>

        <div className="flex items-center gap-3">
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
          </select>
        </div>
      </div>

      {/* Full Activity Feed list */}
      <div className="space-y-4">
        {filteredTeamFeed.map((entry) => {
          const matchedTag = WORK_TYPES.find((w) => w.value === entry.workType) || WORK_TYPES[13]
          const TagIcon = matchedTag.icon

          return (
            <div key={entry.id} className="rounded-2xl border border-border bg-card p-5 shadow-sm space-y-4">
              {/* Author Row */}
              <div className="flex items-center justify-between border-b border-border/40 pb-3">
                <div className="flex items-center gap-3">
                  <Avatar className="size-9 border border-border">
                    <AvatarImage src={entry.userAvatar || `https://i.pravatar.cc/150?u=${entry.id}`} alt={entry.userName} />
                    <AvatarFallback className="text-xs">{entry.userName.substring(0, 2).toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <div>
                    <h4 className="text-xs font-bold text-foreground">{entry.userName}</h4>
                    <p className="text-[10px] text-muted-foreground capitalize font-semibold">
                      {entry.userRole} · {entry.userTeam || "Development"}
                    </p>
                  </div>
                </div>
                <span className="text-[10px] text-muted-foreground font-semibold">{entry.timestamp}</span>
              </div>

              {/* Body Content */}
              <div className="space-y-3 text-xs leading-relaxed">
                <div className="flex items-center gap-1.5">
                  <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${matchedTag.color}`}>
                    <TagIcon className="size-3" />
                    <span>{matchedTag.label}</span>
                  </span>
                </div>
                <p className="text-muted-foreground font-medium">{entry.description}</p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                  <div className="bg-muted/30 border border-border/40 rounded-xl p-3">
                    <strong className="text-[10px] text-foreground font-bold uppercase tracking-wider block mb-0.5">Deliverable</strong>
                    <span className="text-muted-foreground font-medium break-all">{entry.output}</span>
                  </div>
                  <div className="bg-muted/30 border border-border/40 rounded-xl p-3">
                    <strong className="text-[10px] text-foreground font-bold uppercase tracking-wider block mb-0.5">Impact</strong>
                    <span className="text-muted-foreground font-medium break-all">{entry.companyBenefit}</span>
                  </div>
                </div>
              </div>

              {/* Footer links */}
              {entry.attachmentUrl && (
                <div className="pt-2 flex">
                  <a
                    href={entry.attachmentUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 bg-muted/60 border border-border rounded-xl px-3 py-1.5 text-[10px] text-muted-foreground hover:text-primary transition-colors font-semibold"
                  >
                    <LinkIcon className="size-3 text-primary" />
                    <span>View Deliverable Link</span>
                  </a>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
