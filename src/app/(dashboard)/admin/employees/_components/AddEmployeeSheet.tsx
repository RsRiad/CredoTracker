"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetTitle,
} from "@/components/ui/sheet"
import { Input } from "@/components/ui/input"
import { X, AlertCircle, User, AtSign, Building2, Smartphone, Code, Layers, BarChart3, CheckCheck } from "lucide-react"
import { AvatarUpload } from "@/components/widgets/AvatarUpload"
import { Employee, EmployeeStatus, teams } from "@/lib/employees"

interface AddEmployeeSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (emp: Employee) => void
  editEmp?: Employee | null
}

export function AddEmployeeSheet({ open, onOpenChange, onSave, editEmp }: AddEmployeeSheetProps) {
  const [name, setName] = React.useState("")
  const [email, setEmail] = React.useState("")
  const [role, setRole] = React.useState("")
  const [team, setTeam] = React.useState("Frontend")
  const [status, setStatus] = React.useState<EmployeeStatus>("active")
  const [phone, setPhone] = React.useState("")
  const [technologies, setTechnologies] = React.useState("")
  const [tasksCompleted, setTasksCompleted] = React.useState("0")
  const [activeProjects, setActiveProjects] = React.useState("0")
  const [progress, setProgress] = React.useState("0")
  const [joined, setJoined] = React.useState("")
  const [errors, setErrors] = React.useState<Record<string, string>>({})
  const [teamDropdownOpen, setTeamDropdownOpen] = React.useState(false)
  const [statusDropdownOpen, setStatusDropdownOpen] = React.useState(false)
  const [avatar, setAvatar] = React.useState<string | null>(null)

  const resetForm = () => {
    setName("")
    setEmail("")
    setRole("")
    setTeam("Frontend")
    setStatus("active")
    setPhone("")
    setTechnologies("")
    setTasksCompleted("0")
    setActiveProjects("0")
    setProgress("0")
    setJoined("")
    setAvatar(null)
  }

  React.useEffect(() => {
    let active = true
    Promise.resolve().then(() => {
      if (!active) return
      if (editEmp) {
        setName(editEmp.name)
        setEmail(editEmp.email)
        setRole(editEmp.role)
        setTeam(editEmp.team)
        setStatus(editEmp.status)
        setPhone(editEmp.phone)
        setTechnologies(editEmp.technologies.join(", "))
        setTasksCompleted(String(editEmp.tasksCompleted))
        setActiveProjects(String(editEmp.activeProjects))
        setProgress(String(editEmp.progress))
        setJoined(editEmp.joined)
        setAvatar(null)
      } else {
        resetForm()
      }
      setErrors({})
    })
    return () => {
      active = false
    }
  }, [editEmp, open])

  const validate = () => {
    const newErrors: Record<string, string> = {}
    if (!name.trim()) newErrors.name = "Name is required"
    if (!email.trim()) newErrors.email = "Email is required"
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) newErrors.email = "Invalid email format"
    if (!role.trim()) newErrors.role = "Role is required"
    if (!phone.trim()) newErrors.phone = "Phone is required"
    if (isNaN(Number(tasksCompleted)) || Number(tasksCompleted) < 0) newErrors.tasksCompleted = "Must be a valid number"
    if (isNaN(Number(activeProjects)) || Number(activeProjects) < 0) newErrors.activeProjects = "Must be a valid number"
    if (isNaN(Number(progress)) || Number(progress) < 0 || Number(progress) > 100) newErrors.progress = "Must be 0–100"
    if (!joined.trim()) newErrors.joined = "Join date is required"
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return

    const emp: Employee = {
      id: editEmp?.id || String(Date.now()),
      name: name.trim(),
      email: email.trim(),
      role: role.trim(),
      team: team as Employee["team"],
      status,
      progress: Math.min(100, Math.max(0, Number(progress))),
      joined,
      avatar: avatar || editEmp?.avatar || `https://i.pravatar.cc/150?img=${Math.floor(Math.random() * 70)}`,
      tasksCompleted: Number(tasksCompleted),
      activeProjects: Number(activeProjects),
      technologies: technologies.split(",").map((t) => t.trim()).filter(Boolean),
      phone: phone.trim(),
    }
    onSave(emp)
    onOpenChange(false)
  }

  const handleClose = () => {
    resetForm()
    onOpenChange(false)
  }

  const isEditing = !!editEmp

  return (
    <Sheet open={open} onOpenChange={handleClose}>
      <SheetContent showCloseButton={false} className="sm:max-w-[420px] p-0 flex flex-col">
        <div className="relative z-10 flex items-center justify-between px-6 py-4 border-b border-border bg-background">
          <div className="flex items-center gap-2">
            <div className="flex items-center justify-center size-8 rounded-lg bg-primary/10">
              <User className="size-4 text-primary" />
            </div>
            <SheetTitle className="text-lg font-semibold">{isEditing ? "Edit Employee" : "Add Employee"}</SheetTitle>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="flex items-center justify-center size-8 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          >
            <X className="size-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-5">
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="flex items-center gap-1.5 text-sm font-medium text-foreground">
                <User className="size-3.5 text-muted-foreground" />
                Full Name <span className="text-destructive">*</span>
              </label>
              <Input
                placeholder="John Doe"
                value={name}
                onChange={(e) => { setName(e.target.value); if (errors.name) setErrors((p) => ({ ...p, name: "" })) }}
                className={`h-11 ${errors.name ? "border-destructive focus-visible:ring-destructive" : ""}`}
              />
              {errors.name && <p className="flex items-center gap-1 text-xs text-destructive"><AlertCircle className="size-3" />{errors.name}</p>}
            </div>

            <div className="space-y-2">
              <label className="flex items-center gap-1.5 text-sm font-medium text-foreground">
                <AtSign className="size-3.5 text-muted-foreground" />
                Email <span className="text-destructive">*</span>
              </label>
              <Input
                type="email"
                placeholder="john.doe@credo.dev"
                value={email}
                onChange={(e) => { setEmail(e.target.value); if (errors.email) setErrors((p) => ({ ...p, email: "" })) }}
                className={`h-11 ${errors.email ? "border-destructive focus-visible:ring-destructive" : ""}`}
              />
              {errors.email && <p className="flex items-center gap-1 text-xs text-destructive"><AlertCircle className="size-3" />{errors.email}</p>}
            </div>

            <div className="space-y-2">
              <label className="flex items-center gap-1.5 text-sm font-medium text-foreground">
                <User className="size-3.5 text-muted-foreground" />
                Avatar
              </label>
              <div className="flex items-center gap-3">
                <AvatarUpload
                  currentAvatar={editEmp?.avatar ?? null}
                  name={name || editEmp?.name || ""}
                  onAvatarChange={setAvatar}
                />
                <p className="text-xs text-muted-foreground">JPEG, PNG, WebP, GIF. Max 1 MB.</p>
              </div>
            </div>

            <div className="space-y-2">
              <label className="flex items-center gap-1.5 text-sm font-medium text-foreground">
                <Building2 className="size-3.5 text-muted-foreground" />
                Job Role <span className="text-destructive">*</span>
              </label>
              <Input
                placeholder="Senior Frontend Developer"
                value={role}
                onChange={(e) => { setRole(e.target.value); if (errors.role) setErrors((p) => ({ ...p, role: "" })) }}
                className={`h-11 ${errors.role ? "border-destructive focus-visible:ring-destructive" : ""}`}
              />
              {errors.role && <p className="flex items-center gap-1 text-xs text-destructive"><AlertCircle className="size-3" />{errors.role}</p>}
            </div>

            <div className="space-y-2">
              <label className="flex items-center gap-1.5 text-sm font-medium text-foreground">
                <Layers className="size-3.5 text-muted-foreground" />
                Team
              </label>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => { setTeamDropdownOpen(!teamDropdownOpen); setStatusDropdownOpen(false) }}
                  className="flex h-11 w-full items-center justify-between rounded-lg border border-input bg-background px-3 py-2 text-sm hover:bg-accent/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:border-ring"
                >
                  <span className="font-medium text-foreground">{team}</span>
                  <svg className={`size-4 text-muted-foreground transition-transform ${teamDropdownOpen ? "rotate-180" : ""}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m6 9 6 6 6-6"/></svg>
                </button>
                {teamDropdownOpen && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setTeamDropdownOpen(false)} />
                    <div className="absolute z-50 mt-1.5 w-full rounded-lg border border-border bg-card shadow-lg overflow-hidden">
                      <div className="p-1">
                        {teams.map((t) => (
                          <button key={t} type="button" onClick={() => { setTeam(t); setTeamDropdownOpen(false) }}
                            className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left hover:bg-accent transition-colors ${team === t ? "bg-accent" : ""}`}>
                            <span className="text-sm font-medium text-foreground">{t}</span>
                            {team === t && <CheckCheck className="size-4 text-primary ml-auto" />}
                          </button>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <label className="flex items-center gap-1.5 text-sm font-medium text-foreground">
                <Smartphone className="size-3.5 text-muted-foreground" />
                Phone <span className="text-destructive">*</span>
              </label>
              <Input
                placeholder="+1 (555) 123-4567"
                value={phone}
                onChange={(e) => { setPhone(e.target.value); if (errors.phone) setErrors((p) => ({ ...p, phone: "" })) }}
                className={`h-11 ${errors.phone ? "border-destructive focus-visible:ring-destructive" : ""}`}
              />
              {errors.phone && <p className="flex items-center gap-1 text-xs text-destructive"><AlertCircle className="size-3" />{errors.phone}</p>}
            </div>

            <div className="space-y-2">
              <label className="flex items-center gap-1.5 text-sm font-medium text-foreground">
                <Code className="size-3.5 text-muted-foreground" />
                Technologies
              </label>
              <Input
                placeholder="React, TypeScript, Tailwind"
                value={technologies}
                onChange={(e) => setTechnologies(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">Comma-separated list</p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <label className="flex items-center gap-1.5 text-sm font-medium text-foreground">
                  <CheckCheck className="size-3.5 text-muted-foreground" />
                  Tasks Completed
                </label>
                <Input
                  type="number"
                  min="0"
                  value={tasksCompleted}
                  onChange={(e) => setTasksCompleted(e.target.value)}
                  className={`h-11 ${errors.tasksCompleted ? "border-destructive focus-visible:ring-destructive" : ""}`}
                />
                {errors.tasksCompleted && <p className="flex items-center gap-1 text-xs text-destructive"><AlertCircle className="size-3" />{errors.tasksCompleted}</p>}
              </div>
              <div className="space-y-2">
                <label className="flex items-center gap-1.5 text-sm font-medium text-foreground">
                  <BarChart3 className="size-3.5 text-muted-foreground" />
                  Active Projects
                </label>
                <Input
                  type="number"
                  min="0"
                  value={activeProjects}
                  onChange={(e) => setActiveProjects(e.target.value)}
                  className={`h-11 ${errors.activeProjects ? "border-destructive focus-visible:ring-destructive" : ""}`}
                />
                {errors.activeProjects && <p className="flex items-center gap-1 text-xs text-destructive"><AlertCircle className="size-3" />{errors.activeProjects}</p>}
              </div>
            </div>

            <div className="space-y-2">
              <label className="flex items-center gap-1.5 text-sm font-medium text-foreground">
                <BarChart3 className="size-3.5 text-muted-foreground" />
                Progress (%) <span className="text-destructive">*</span>
              </label>
              <Input
                type="number"
                min="0"
                max="100"
                value={progress}
                onChange={(e) => { setProgress(e.target.value); if (errors.progress) setErrors((p) => ({ ...p, progress: "" })) }}
                className={`h-11 ${errors.progress ? "border-destructive focus-visible:ring-destructive" : ""}`}
              />
              {errors.progress && <p className="flex items-center gap-1 text-xs text-destructive"><AlertCircle className="size-3" />{errors.progress}</p>}
            </div>

            <div className="space-y-2">
              <label className="flex items-center gap-1.5 text-sm font-medium text-foreground">
                Join Date <span className="text-destructive">*</span>
              </label>
              <Input
                type="date"
                value={joined}
                onChange={(e) => { setJoined(e.target.value); if (errors.joined) setErrors((p) => ({ ...p, joined: "" })) }}
                className={`h-11 ${errors.joined ? "border-destructive focus-visible:ring-destructive" : ""}`}
              />
              {errors.joined && <p className="flex items-center gap-1 text-xs text-destructive"><AlertCircle className="size-3" />{errors.joined}</p>}
            </div>
          </div>
        </form>

        <div className="px-6 py-4 border-t border-border bg-background/80 backdrop-blur-sm">
          <div className="flex gap-3">
            <Button type="button" variant="outline" className="flex-1 h-11" onClick={handleClose}>Cancel</Button>
            <Button type="submit" className="flex-1 h-11 bg-primary text-primary-foreground hover:bg-primary/90 font-medium" onClick={handleSubmit}>
              {isEditing ? "Save Changes" : "Add Employee"}
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
