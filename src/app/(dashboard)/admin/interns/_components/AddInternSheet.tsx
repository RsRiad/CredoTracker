"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetTitle,
} from "@/components/ui/sheet"
import { Input } from "@/components/ui/input"
import { X, AlertCircle, User, AtSign, Building2, Smartphone, Code, Calendar } from "lucide-react"
import { AvatarUpload } from "@/components/widgets/AvatarUpload"
import { Intern, InternStatus } from "@/lib/interns"

interface AddInternSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (intern: Intern) => void
  editIntern?: Intern | null
}


function generateActivityScore(): "High" | "Medium" | "Low" {
  const rand = Math.random()
  if (rand < 0.4) return "High"
  if (rand < 0.75) return "Medium"
  return "Low"
}

function generateDailyActivity(): boolean[] {
  return Array.from({ length: 7 }, () => Math.random() > 0.3)
}

export function AddInternSheet({ open, onOpenChange, onSave, editIntern }: AddInternSheetProps) {
  const [name, setName] = React.useState("")
  const [email, setEmail] = React.useState("")
  const [role, setRole] = React.useState("")
  const [status, setStatus] = React.useState<InternStatus>("active")
  const [phone, setPhone] = React.useState("")
  const [technologies, setTechnologies] = React.useState("")
  const [startDate, setStartDate] = React.useState("")
  const [endDate, setEndDate] = React.useState("")
  const [errors, setErrors] = React.useState<Record<string, string>>({})
  const [avatar, setAvatar] = React.useState<string | null>(null)

  const resetForm = () => {
    setName("")
    setEmail("")
    setRole("")
    setStatus("active")
    setPhone("")
    setTechnologies("")
    setStartDate("")
    setEndDate("")
    setAvatar(null)
  }

  React.useEffect(() => {
    let active = true
    Promise.resolve().then(() => {
      if (!active) return
      if (editIntern) {
        setName(editIntern.name)
        setEmail(editIntern.email)
        setRole(editIntern.role)
        setStatus(editIntern.status)
        setPhone(editIntern.phone)
        setTechnologies(editIntern.technologies.join(", "))
        setStartDate(editIntern.startDate)
        setEndDate(editIntern.endDate)
        setAvatar(null)
      } else {
        resetForm()
      }
      setErrors({})
    })
    return () => {
      active = false
    }
  }, [editIntern, open])

  const validate = () => {
    const newErrors: Record<string, string> = {}
    if (!name.trim()) newErrors.name = "Name is required"
    if (!email.trim()) newErrors.email = "Email is required"
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) newErrors.email = "Invalid email format"
    if (!role.trim()) newErrors.role = "Role is required"
    if (!phone.trim()) newErrors.phone = "Phone is required"
    if (!startDate.trim()) newErrors.startDate = "Start date is required"
    if (!endDate.trim()) newErrors.endDate = "End date is required"
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return

    const intern: Intern = {
      id: editIntern?.id || String(Date.now()),
      name: name.trim(),
      email: email.trim(),
      role: role.trim(),
      status,
      phone: phone.trim(),
      technologies: technologies.split(",").map((t) => t.trim()).filter(Boolean),
      startDate,
      endDate,
      avatar: avatar || editIntern?.avatar || `https://i.pravatar.cc/150?img=${Math.floor(Math.random() * 70)}`,
      activityScore: editIntern?.activityScore || generateActivityScore(),
      dailyActivity: editIntern?.dailyActivity || generateDailyActivity(),
      activityLogs: editIntern?.activityLogs || [],
    }
    onSave(intern)
    onOpenChange(false)
  }

  const handleClose = () => {
    resetForm()
    onOpenChange(false)
  }

  const isEditing = !!editIntern

  return (
    <Sheet open={open} onOpenChange={handleClose}>
      <SheetContent showCloseButton={false} className="sm:max-w-[420px] p-0 flex flex-col">
        <div className="relative z-10 flex items-center justify-between px-6 py-4 border-b border-border bg-background">
          <div className="flex items-center gap-2">
            <div className="flex items-center justify-center size-8 rounded-lg bg-primary/10">
              <User className="size-4 text-primary" />
            </div>
            <SheetTitle className="text-lg font-semibold">{isEditing ? "Edit Intern" : "Add Intern"}</SheetTitle>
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
                placeholder="Jane Doe"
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
                placeholder="jane.doe@example.com"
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
                  currentAvatar={editIntern?.avatar ?? null}
                  name={name || editIntern?.name || ""}
                  onAvatarChange={setAvatar}
                />
                <p className="text-xs text-muted-foreground">JPEG, PNG, WebP, GIF. Max 1 MB.</p>
              </div>
            </div>

            <div className="space-y-2">
              <label className="flex items-center gap-1.5 text-sm font-medium text-foreground">
                <Building2 className="size-3.5 text-muted-foreground" />
                Program Role <span className="text-destructive">*</span>
              </label>
              <Input
                placeholder="Software Engineering"
                value={role}
                onChange={(e) => { setRole(e.target.value); if (errors.role) setErrors((p) => ({ ...p, role: "" })) }}
                className={`h-11 ${errors.role ? "border-destructive focus-visible:ring-destructive" : ""}`}
              />
              {errors.role && <p className="flex items-center gap-1 text-xs text-destructive"><AlertCircle className="size-3" />{errors.role}</p>}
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
                placeholder="React, JavaScript, Git"
                value={technologies}
                onChange={(e) => setTechnologies(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">Comma-separated list</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-2">
                <label className="flex items-center gap-1.5 text-sm font-medium text-foreground">
                  <Calendar className="size-3.5 text-muted-foreground" />
                  Start Date <span className="text-destructive">*</span>
                </label>
                <Input
                  type="date"
                  value={startDate}
                  onChange={(e) => { setStartDate(e.target.value); if (errors.startDate) setErrors((p) => ({ ...p, startDate: "" })) }}
                  className={`h-11 ${errors.startDate ? "border-destructive focus-visible:ring-destructive" : ""}`}
                />
                {errors.startDate && <p className="flex items-center gap-1 text-xs text-destructive"><AlertCircle className="size-3" />{errors.startDate}</p>}
              </div>
              <div className="space-y-2">
                <label className="flex items-center gap-1.5 text-sm font-medium text-foreground">
                  <Calendar className="size-3.5 text-muted-foreground" />
                  End Date <span className="text-destructive">*</span>
                </label>
                <Input
                  type="date"
                  value={endDate}
                  onChange={(e) => { setEndDate(e.target.value); if (errors.endDate) setErrors((p) => ({ ...p, endDate: "" })) }}
                  className={`h-11 ${errors.endDate ? "border-destructive focus-visible:ring-destructive" : ""}`}
                />
                {errors.endDate && <p className="flex items-center gap-1 text-xs text-destructive"><AlertCircle className="size-3" />{errors.endDate}</p>}
              </div>
            </div>
          </div>
        </form>

        <div className="px-6 py-4 border-t border-border bg-background/80 backdrop-blur-sm">
          <div className="flex gap-3">
            <Button type="button" variant="outline" className="flex-1 h-11" onClick={handleClose}>Cancel</Button>
            <Button type="submit" className="flex-1 h-11 bg-primary text-primary-foreground hover:bg-primary/90 font-medium" onClick={handleSubmit}>
              {isEditing ? "Save Changes" : "Add Intern"}
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
