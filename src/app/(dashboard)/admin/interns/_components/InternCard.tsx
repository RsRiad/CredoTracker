"use client"

import type { Intern } from "@/lib/interns"
import { formatDateRange, getDotColor } from "@/lib/format-utils"
import { formatDuration } from "@/lib/activity"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Target, Eye, Edit, Copy, Calendar } from "lucide-react"

interface Props {
  intern: Intern
  onView: (intern: Intern) => void
  onAssignTask: (intern: Intern) => void
}

export function InternCard({ intern, onView, onAssignTask }: Props) {
  return (
    <div className="bg-card text-card-foreground border border-border rounded-2xl p-5 flex flex-col items-stretch relative cursor-pointer shadow-sm hover:shadow-md transition-shadow duration-200">
      <div className="flex justify-end items-center">
        <div>
          <div className="absolute top-4.5 right-12 text-sm font-semibold text-muted-foreground">
            {intern.status}
          </div>
          <div
            className={`absolute top-5.5 right-5.5 w-3 h-3 rounded-full ${getDotColor(intern.status)}`}
          />
        </div>
      </div>
      <div className="flex justify-center mb-3 mt-1">
        <Avatar className="h-[72px] w-[72px]">
          <AvatarImage src={intern.avatar} alt={intern.name} />
          <AvatarFallback>{intern.name.charAt(0)}</AvatarFallback>
        </Avatar>
      </div>

      <div className="text-center mb-4 flex flex-col items-center">
        <p className="text-lg font-bold text-foreground">{intern.name}</p>
        <p className="text-sm text-muted-foreground mt-0.5">{intern.role}</p>
        <div className="flex items-center gap-1.5 mt-2">
          <span className="text-xs text-muted-foreground truncate">{intern.email}</span>
          <button
            onClick={() => navigator.clipboard.writeText(intern.email)}
            className="shrink-0 text-muted-foreground/50 hover:text-muted-foreground transition-colors"
            title="Copy email"
          >
            <Copy size={12} />
          </button>
        </div>
        <div className="flex items-center gap-1 text-xs text-muted-foreground mt-2">
          <Calendar size={12} className="shrink-0" />
          <span>{formatDateRange(intern.startDate, intern.endDate)}</span>
        </div>
      </div>

      <div className="mt-auto mb-4">
        <div className="flex items-center gap-1.5 mb-2 text-xs">
          <Target className="size-3 text-muted-foreground" />
          <span className="font-semibold text-muted-foreground">Weekly Activity</span>
          <span className="ml-auto font-medium text-foreground">
            {formatDuration(intern.weeklyActiveSeconds ?? 0)} / 30h
          </span>
        </div>
        <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
          <div
            className={`h-full rounded-full transition-all ${
              (intern.weeklyActiveSeconds ?? 0) >= 30 * 3600 ? "bg-emerald-500" : "bg-amber-500"
            }`}
            style={{
              width: `${Math.min(100, Math.round(((intern.weeklyActiveSeconds ?? 0) / (30 * 3600)) * 100))}%`,
            }}
          />
        </div>
      </div>

      <div className="flex gap-2">
        <Button
          variant="outline"
          size="lg"
          className="flex-1 border-primary text-primary hover:bg-primary/10"
          onClick={() => onView(intern)}
        >
          <Eye size={14} />
          View Profile
        </Button>
        <Button
          size="lg"
          className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90"
          onClick={() => onAssignTask(intern)}
        >
          <Edit size={14} />
          Assign Task
        </Button>
      </div>
    </div>
  )
}
