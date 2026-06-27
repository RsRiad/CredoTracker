"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Separator } from "@/components/ui/separator"
import { AvatarUpload } from "@/components/widgets/AvatarUpload"
import type { Intern } from "@/lib/interns"
import type { Task } from "@/lib/tasks"
import { formatDeadline } from "@/lib/tasks"
import type { ActivityStats } from "@/lib/activity"
import { formatDuration } from "@/lib/activity"
import { toast } from "sonner"
import { useAuth } from "@/components/providers/auth-provider"
import { User, Calendar, Phone, Clock, AlertTriangle, CheckCircle, Target, LogIn, LogOut, Pencil, X, Check } from "lucide-react"

interface InternProfileProps {
  intern: Intern
  tasks: Task[]
}

const statusColor: Record<string, string> = {
  active: "bg-emerald-500",
  away: "bg-amber-500",
  inactive: "bg-slate-300 dark:bg-slate-600",
}

export function InternProfile({ intern, tasks }: InternProfileProps) {
  const { profile } = useAuth()
  const [stats, setStats] = useState<ActivityStats | null>(null)
  const [editing, setEditing] = useState(false)
  const [editName, setEditName] = useState("")
  const [editPhone, setEditPhone] = useState("")
  const [editAvatar, setEditAvatar] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const isOwnProfile = profile?.id === intern.id

  useEffect(() => {
    fetch("/api/activity").then((r) => r.json()).then((d) => { if (d.stats) setStats(d.stats) }).catch(() => {})
  }, [])

  const completed = tasks.filter((t) => t.status === "completed").length
  const inProgress = tasks.filter((t) => t.status === "in-progress").length
  const pending = tasks.filter((t) => t.status === "pending").length
  const missed = tasks.filter((t) => t.status === "missed").length
  const total = tasks.length
  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0

  const upcoming = [...tasks]
    .filter((t) => t.status !== "completed" && t.status !== "missed")
    .sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime())
    .slice(0, 4)

  const startEdit = () => {
    setEditName(intern.name)
    setEditPhone(intern.phone)
    setEditAvatar(null)
    setEditing(true)
  }

  const cancelEdit = () => {
    setEditing(false)
    setEditName("")
    setEditPhone("")
    setEditAvatar(null)
  }

  const saveEdit = async () => {
    if (!editName.trim()) return
    setSaving(true)
    try {
      const body: Record<string, string> = { name: editName.trim(), phone: editPhone.trim() }
      if (editAvatar) body.avatar = editAvatar

      const res = await fetch(`/api/interns/${intern.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })
      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || "Failed to update profile")
      }
      toast.success("Profile updated")
      setEditing(false)
      // Refresh the page to reflect changes
      //window.location.reload()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update profile")
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_2fr]">
      {/* Compact Profile Sidebar */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center gap-3">
              <div className="relative">
                {editing ? (
                  <AvatarUpload currentAvatar={intern.avatar} name={intern.name} onAvatarChange={setEditAvatar} size="sm" />
                ) : (
                  <Avatar className="size-12">
                    <AvatarImage src={intern.avatar} alt={intern.name} />
                    <AvatarFallback className="text-sm">{intern.name.split(" ").map((n) => n[0]).join("")}</AvatarFallback>
                  </Avatar>
                )}
                <div className={`absolute -bottom-0.5 -right-0.5 size-3 rounded-full border-2 border-card ${statusColor[intern.status]}`} />
              </div>
              <div className="min-w-0">
                {editing ? (
                  <Input value={editName} onChange={(e) => setEditName(e.target.value)} className="h-7 text-sm px-2" placeholder="Your name" />
                ) : (
                  <p className="text-sm font-semibold text-foreground truncate">{intern.name}</p>
                )}
                <p className="text-xs text-muted-foreground truncate">{intern.role}</p>
              </div>
            </div>
            {isOwnProfile && !editing && (
              <Button variant="ghost" size="icon" className="size-7 shrink-0" onClick={startEdit}>
                <Pencil className="size-3.5" />
              </Button>
            )}
          </div>

          <div className="space-y-1.5 text-xs">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Calendar className="size-3 shrink-0" />
              <span>Joined {new Date(intern.startDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Calendar className="size-3 shrink-0 opacity-50" />
              <span>Ends {new Date(intern.endDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Phone className="size-3 shrink-0" />
              {editing ? (
                <Input value={editPhone} onChange={(e) => setEditPhone(e.target.value)} className="h-7 text-xs px-2 flex-1" placeholder="Phone number" />
              ) : (
                <span>{intern.phone}</span>
              )}
            </div>
          </div>

          {editing && (
            <div className="flex gap-2 mt-3">
              <Button size="sm" variant="outline" className="flex-1 h-7 text-xs" onClick={cancelEdit} disabled={saving}>
                <X className="size-3 mr-1" /> Cancel
              </Button>
              <Button size="sm" className="flex-1 h-7 text-xs" onClick={saveEdit} disabled={saving || !editName.trim()}>
                {saving ? "Saving..." : <><Check className="size-3 mr-1" /> Save</>}
              </Button>
            </div>
          )}

          <Separator className="my-3" />

          <div className="flex flex-wrap gap-1">
            {intern.technologies.slice(0, 4).map((tech) => (
              <span key={tech} className="px-1.5 py-0.5 bg-primary/10 text-primary rounded text-[10px] font-medium">{tech}</span>
            ))}
            {intern.technologies.length > 4 && (
              <span className="px-1.5 py-0.5 bg-muted text-muted-foreground rounded text-[10px]">+{intern.technologies.length - 4}</span>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Right side: two rows */}
      <div className="space-y-4">
        {/* Row 1: Task Performance + Weekly Activity side by side */}
        <div className="grid gap-4 sm:grid-cols-2">
          {/* Task Performance */}
          <Card>
            <CardHeader className="pb-2">
              <div className="flex items-center gap-1.5">
                <CheckCircle className="size-3.5 text-muted-foreground" />
                <CardTitle className="text-sm font-semibold">Tasks</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-muted-foreground">Completion</span>
                <span className="text-xs font-semibold">{completionRate}%</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden mb-2.5">
                <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${completionRate}%` }} />
              </div>
              <div className="grid grid-cols-4 gap-1 text-center">
                {[
                  { label: "In Prog", value: inProgress, color: "bg-blue-500" },
                  { label: "Pending", value: pending, color: "bg-yellow-500" },
                  { label: "Done", value: completed, color: "bg-emerald-500" },
                  { label: "Missed", value: missed, color: "bg-red-500" },
                ].map((s) => (
                  <div key={s.label}>
                    <p className="text-sm font-bold text-foreground">{s.value}</p>
                    <p className="text-[10px] text-muted-foreground">{s.label}</p>
                    <div className={`mt-0.5 h-0.5 w-full rounded-full ${s.color} opacity-60`} />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Weekly Activity */}
          <Card>
            <CardHeader className="pb-2">
              <div className="flex items-center gap-1.5">
                <Target className="size-3.5 text-muted-foreground" />
                <CardTitle className="text-sm font-semibold">Weekly Activity</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              {stats && (
                <div className="grid grid-cols-2 gap-2 mb-2.5">
                  <div className="rounded bg-muted/50 p-2 text-center">
                    <p className="text-[10px] text-muted-foreground">Today</p>
                    <p className="text-base font-bold">{formatDuration(stats.todaySeconds)}</p>
                  </div>
                  <div className="rounded bg-muted/50 p-2 text-center">
                    <p className="text-[10px] text-muted-foreground">Week</p>
                    <p className="text-base font-bold">{formatDuration(stats.weekSeconds)}</p>
                  </div>
                </div>
              )}
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-muted-foreground">30h target</span>
                <span className="text-xs font-semibold">{stats ? formatDuration(stats.weekSeconds) : "0h"} / 30h</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
                <div className={`h-full rounded-full transition-all ${stats && stats.weekProgressPercent >= 100 ? "bg-emerald-500" : "bg-primary"}`}
                  style={{ width: `${stats?.weekProgressPercent ?? 0}%` }} />
              </div>
              {stats && stats.dailyBreakdown.length > 0 && (
                <>
                  <Separator className="my-2" />
                  <div className="space-y-1">
                    {stats.dailyBreakdown.slice(-5).map((day) => (
                      <div key={day.date} className="flex items-center justify-between text-[11px]">
                        <span className="text-muted-foreground">{day.date}</span>
                        <span className="font-medium">{formatDuration(day.seconds)}</span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Row 2: Deadlines + Activity Log side by side */}
        <div className="grid gap-4 sm:grid-cols-2">
          {/* Upcoming Deadlines */}
          {upcoming.length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center gap-1.5">
                  <Clock className="size-3.5 text-muted-foreground" />
                  <CardTitle className="text-sm font-semibold">Upcoming</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="pt-0 space-y-1">
                {upcoming.map((task, i) => (
                  <div key={task.id}>
                    <div className="flex items-center justify-between py-1.5">
                      <div className="flex items-center gap-2 min-w-0">
                        <div className={`size-1.5 shrink-0 rounded-full ${task.status === "in-progress" ? "bg-blue-500" : "bg-yellow-500"}`} />
                        <p className="text-xs text-foreground truncate">{task.title}</p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0 ml-2">
                        <span className={`text-[10px] ${new Date(task.deadline) < new Date() ? "text-red-500 font-medium" : "text-muted-foreground"}`}>
                          {formatDeadline(task.deadline)}
                        </span>
                        {task.status === "missed" && <AlertTriangle className="size-2.5 text-red-500" />}
                      </div>
                    </div>
                    {i < upcoming.length - 1 && <Separator />}
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Activity Log */}
          {/* {stats && stats.logs.length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center gap-1.5">
                  <LogIn className="size-3.5 text-muted-foreground" />
                  <CardTitle className="text-sm font-semibold">Activity Log</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="space-y-0 max-h-[200px] overflow-y-auto">
                  {stats.logs.slice(-6).reverse().map((log, i) => (
                    <div key={i}>
                      <div className="flex items-center justify-between py-1.5">
                        <div className="flex items-center gap-2">
                          <div className={`flex size-5 items-center justify-center rounded-full ${log.action === "Login" ? "bg-emerald-50 dark:bg-emerald-950" : "bg-orange-50 dark:bg-orange-950"}`}>
                            {log.action === "Login" ? <LogIn className="size-2.5 text-emerald-500" /> : <LogOut className="size-2.5 text-orange-500" />}
                          </div>
                          <p className="text-xs font-medium text-foreground">{log.action}</p>
                        </div>
                        <span className="text-[10px] text-muted-foreground">{log.time}</span>
                      </div>
                      {i < Math.min(stats.logs.length - 1, 4) && <Separator />}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )} */}
        </div>
      </div>
    </div>
  )
}
