"use client"

import type { Intern } from "@/lib/interns"
import { formatDateRange, scoreBadgeClass } from "@/lib/format-utils"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Mail, Phone, Calendar, Clock, ArrowUpRight, Edit, Trash2 } from "lucide-react"

interface Props {
  intern: Intern
  detailLoading: boolean
  onEdit: (intern: Intern) => void
  onDelete: (intern: Intern) => void
}

export function InternProfilePanel({ intern, detailLoading, onEdit, onDelete }: Props) {
  return (
    <div className="flex flex-col flex-1">
      <div className="flex flex-col items-center mb-5">
        <div className="relative mb-3">
          <Avatar className="h-[96px] w-[96px]">
            <AvatarImage src={intern.avatar} alt={intern.name} />
            <AvatarFallback>{intern.name.charAt(0)}</AvatarFallback>
          </Avatar>
          <div className="absolute bottom-1 right-1 w-4 h-4 rounded-full bg-emerald-500 border-[2.5px] border-card" />
        </div>
        <p className="text-lg font-bold text-foreground">{intern.name}</p>
        <p className="text-sm font-semibold text-primary mt-0.5">{intern.role}</p>
      </div>

      <div className="mb-5 space-y-1">
        <div className="flex items-center py-2 border-b border-border gap-3 text-sm">
          <Mail size={16} className="text-muted-foreground shrink-0" />
          <span className="text-muted-foreground w-24">Email</span>
          <span className="text-foreground font-medium ml-auto text-right break-all">{intern.email}</span>
        </div>
        <div className="flex items-center py-2 border-b border-border gap-3 text-sm">
          <Phone size={16} className="text-muted-foreground shrink-0" />
          <span className="text-muted-foreground w-24">Phone</span>
          <span className="text-foreground font-medium ml-auto text-right">{intern.phone}</span>
        </div>
        <div className="flex items-center py-2 border-b border-border gap-3 text-sm">
          <Calendar size={16} className="text-muted-foreground shrink-0" />
          <span className="text-muted-foreground w-24">Duration</span>
          <span className="text-foreground font-medium ml-auto text-right text-xs">
            {formatDateRange(intern.startDate, intern.endDate)}
          </span>
        </div>
        <div className="flex items-center py-2 border-b border-border gap-3 text-sm">
          <Clock size={16} className="text-muted-foreground shrink-0" />
          <span className="text-muted-foreground w-24">Activity</span>
          <Badge variant="outline" className={`ml-auto border-none text-xs ${scoreBadgeClass(intern.activityScore)}`}>
            {intern.activityScore}
          </Badge>
        </div>
      </div>

      <p className="text-sm font-bold text-foreground mb-2.5">Skills</p>
      <div className="flex flex-wrap gap-1.5 mb-5">
        {intern.technologies.map((sk) => (
          <span key={sk} className="px-2.5 py-1 bg-primary/10 text-primary rounded-full text-xs font-medium">
            {sk}
          </span>
        ))}
      </div>

      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-bold text-foreground">Recent Activity Log</span>
        <Button variant="link" size="sm" className="text-primary gap-0.5 p-0">
          View All <ArrowUpRight size={12} />
        </Button>
      </div>

      <div className="border border-border rounded-xl overflow-hidden mb-4 bg-card shrink-0">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-muted/50 text-[10px] uppercase text-muted-foreground font-semibold tracking-wider border-b border-border">
              <th className="py-2.5 px-3">Time</th>
              <th className="py-2.5 px-3">Action</th>
              <th className="py-2.5 px-3 text-right">IP</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {detailLoading ? (
              <tr>
                <td colSpan={3} className="py-4 text-center text-xs text-muted-foreground animate-pulse">
                  Loading activity logs...
                </td>
              </tr>
            ) : !intern.activityLogs || intern.activityLogs.length === 0 ? (
              <tr>
                <td colSpan={3} className="py-4 text-center text-xs text-muted-foreground">
                  No recent activity logs found.
                </td>
              </tr>
            ) : (
              intern.activityLogs.slice(0, 2).map((log, idx) => (
                <tr key={idx} className="text-xs text-foreground hover:bg-muted/30">
                  <td className="py-2 px-3 whitespace-nowrap">{log.time}</td>
                  <td className="py-2 px-3">
                    <span className={`font-semibold ${log.action === "Login" ? "text-emerald-600 dark:text-emerald-400" : "text-rose-500 dark:text-rose-400"}`}>
                      {log.action}
                    </span>
                  </td>
                  <td className="py-2 px-3 text-right font-mono text-[11px] text-muted-foreground">{log.ip}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-auto flex flex-col gap-2 pt-2 shrink-0">
        <Button
          variant="outline"
          className="flex items-center gap-2 w-full"
          onClick={() => onEdit(intern)}
        >
          <Edit size={14} />
          Edit Profile
        </Button>
        <Button
          variant="ghost"
          className="flex items-center gap-2 w-full text-destructive hover:text-destructive hover:bg-destructive/10"
          onClick={() => onDelete(intern)}
        >
          <Trash2 size={14} />
          Delete Intern
        </Button>
      </div>
    </div>
  )
}
