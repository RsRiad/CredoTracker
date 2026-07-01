"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useAuth } from "@/components/providers/auth-provider"
import { AvatarUpload } from "@/components/widgets/AvatarUpload"
import { toast } from "sonner"
import {
  User,
  Pencil,
  Check,
  X,
  Phone,
  Mail,
  Building2,
  Calendar,
  Code,
  Plus,
} from "lucide-react"
import type { ApiEmployee } from "@/lib/types"

interface EmployeeProfileProps {
  employee: ApiEmployee
  onUpdate: (updated: ApiEmployee) => void
}

export function EmployeeProfile({ employee, onUpdate }: EmployeeProfileProps) {
  const { refetchProfile } = useAuth()
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState("")
  const [phone, setPhone] = useState("")
  const [avatar, setAvatar] = useState<string | null>(null)
  const [technologies, setTechnologies] = useState<string[]>([])
  const [newTech, setNewTech] = useState("")
  const [saving, setSaving] = useState(false)

  const handleEdit = () => {
    setName(employee.name)
    setPhone(employee.phone || "")
    setTechnologies([...(employee.technologies || [])])
    setAvatar(null)
    setEditing(true)
  }

  const handleCancel = () => {
    setEditing(false)
    setAvatar(null)
    setNewTech("")
  }

  const handleAddTech = (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    const trimmed = newTech.trim()
    if (!trimmed) return
    if (technologies.includes(trimmed)) {
      toast.error(`${trimmed} is already in the list`)
      return
    }
    setTechnologies([...technologies, trimmed])
    setNewTech("")
  }

  const handleRemoveTech = (techToRemove: string) => {
    setTechnologies(technologies.filter((t) => t !== techToRemove))
  }

  const handleSave = async () => {
    if (!name.trim()) {
      toast.error("Name is required")
      return
    }
    setSaving(true)
    try {
      const body: {
        name: string
        phone: string
        technologies: string[]
        avatar?: string | null
      } = {
        name: name.trim(),
        phone: phone.trim(),
        technologies,
      }
      if (avatar) body.avatar = avatar

      const res = await fetch(`/api/employees/${employee.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? "Failed to save profile changes")
      
      toast.success("Profile updated successfully")
      setEditing(false)
      
      // Update local parent component state
      if (data.employee) {
        onUpdate(data.employee)
      } else {
        // Fallback update
        onUpdate({
          ...employee,
          name: name.trim(),
          phone: phone.trim(),
          technologies,
          avatar: avatar || employee.avatar,
        })
      }
      
      // Refetch the auth profile to sync the navbar
      await refetchProfile()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save profile")
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card className="border border-border bg-card/60 backdrop-blur-xl shadow-sm">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex items-center justify-center size-8 rounded-xl bg-primary/10 text-primary">
              <User className="size-4.5" />
            </div>
            <div>
              <CardTitle className="text-base font-semibold">My Profile</CardTitle>
            </div>
          </div>
          {!editing && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleEdit}
              className="h-8 rounded-xl text-xs font-semibold px-3 gap-1.5 transition-all hover:bg-accent cursor-pointer"
            >
              <Pencil className="size-3.5" />
              Edit Profile
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex flex-col sm:flex-row items-center gap-5 p-4 rounded-2xl bg-muted/30 border border-border/40">
          {editing ? (
            <AvatarUpload
              currentAvatar={employee.avatar || null}
              name={employee.name}
              onAvatarChange={setAvatar}
            />
          ) : (
            <AvatarUpload
              currentAvatar={employee.avatar || null}
              name={employee.name}
              onAvatarChange={() => {}}
            />
          )}
          <div className="text-center sm:text-left space-y-1.5">
            <h3 className="font-semibold text-lg leading-tight text-foreground">{employee.name}</h3>
            <div className="flex flex-wrap justify-center sm:justify-start gap-1.5">
              <Badge variant="secondary" className="capitalize text-xs font-semibold px-2.5 py-0.5 rounded-lg">
                {employee.role}
              </Badge>
              {employee.team && (
                <Badge variant="outline" className="text-xs font-semibold px-2.5 py-0.5 rounded-lg border-primary/20 text-primary bg-primary/5">
                  {employee.team}
                </Badge>
              )}
            </div>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          {/* Full Name */}
          <div className="space-y-2">
            <label className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              <User className="size-3.5 text-muted-foreground/80" />
              Full Name
            </label>
            {editing ? (
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name"
                className="h-10 rounded-xl"
              />
            ) : (
              <p className="text-sm font-medium text-foreground py-2 px-1">{employee.name}</p>
            )}
          </div>

          {/* Email (Read-Only) */}
          <div className="space-y-2">
            <label className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              <Mail className="size-3.5 text-muted-foreground/80" />
              Email Address
            </label>
            <p className="text-sm text-muted-foreground py-2 px-1 select-all">{employee.email}</p>
          </div>

          {/* Phone Number */}
          <div className="space-y-2">
            <label className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              <Phone className="size-3.5 text-muted-foreground/80" />
              Phone Number
            </label>
            {editing ? (
              <Input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Enter phone number"
                className="h-10 rounded-xl"
              />
            ) : (
              <p className="text-sm font-medium text-foreground py-2 px-1">
                {employee.phone || <span className="text-muted-foreground italic font-normal text-xs">Not added yet</span>}
              </p>
            )}
          </div>

          {/* Joined Date (Read-Only) */}
          <div className="space-y-2">
            <label className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              <Calendar className="size-3.5 text-muted-foreground/80" />
              Joined Date
            </label>
            <p className="text-sm font-medium text-foreground py-2 px-1">
              {new Date(employee.joined).toLocaleDateString("en-US", {
                month: "long",
                day: "numeric",
                year: "numeric",
              })}
            </p>
          </div>
        </div>

        {/* Technologies Section */}
        <div className="space-y-3 pt-2 border-t border-border/60">
          <label className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            <Code className="size-3.5 text-muted-foreground/80" />
            My Technologies & Stack
          </label>

          {editing ? (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-1.5 p-3 min-h-[50px] rounded-xl border border-input bg-background/50">
                {technologies.length === 0 ? (
                  <span className="text-xs text-muted-foreground self-center italic px-1">No technologies added yet. Type below to add.</span>
                ) : (
                  technologies.map((tech) => (
                    <Badge
                      key={tech}
                      variant="secondary"
                      className="gap-1 pl-2.5 pr-1.5 py-0.5 rounded-lg text-xs font-medium bg-muted border border-border/40 hover:bg-muted"
                    >
                      {tech}
                      <button
                        type="button"
                        onClick={() => handleRemoveTech(tech)}
                        className="rounded-full p-0.5 hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors cursor-pointer"
                      >
                        <X className="size-3" />
                      </button>
                    </Badge>
                  ))
                )}
              </div>
              <div className="flex gap-2">
                <Input
                  value={newTech}
                  onChange={(e) => setNewTech(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault()
                      handleAddTech()
                    }
                  }}
                  placeholder="Type a technology (e.g. Next.js) and press Enter"
                  className="h-10 rounded-xl"
                />
                <Button
                  type="button"
                  onClick={() => handleAddTech()}
                  variant="outline"
                  className="h-10 rounded-xl px-3 border-primary/20 text-primary hover:bg-primary/5 cursor-pointer"
                >
                  <Plus className="size-4" />
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap gap-1.5 px-1">
              {(employee.technologies || []).length === 0 ? (
                <span className="text-xs text-muted-foreground italic">No technologies listed</span>
              ) : (
                (employee.technologies || []).map((tech) => (
                  <Badge
                    key={tech}
                    variant="outline"
                    className="text-xs font-semibold px-2.5 py-0.5 rounded-lg border-border bg-muted/40 text-muted-foreground"
                  >
                    {tech}
                  </Badge>
                ))
              )}
            </div>
          )}
        </div>

        {/* Action Buttons */}
        {editing && (
          <div className="flex justify-end gap-2.5 pt-4 border-t border-border/60">
            <Button
              variant="outline"
              size="sm"
              onClick={handleCancel}
              disabled={saving}
              className="h-9 px-4 rounded-xl text-xs font-semibold gap-1.5 cursor-pointer"
            >
              <X className="size-3.5" />
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={handleSave}
              disabled={saving || !name.trim()}
              className="h-9 px-4 rounded-xl text-xs font-semibold gap-1.5 cursor-pointer"
            >
              {saving ? "Saving..." : (
                <>
                  <Check className="size-3.5" />
                  Save Changes
                </>
              )}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
