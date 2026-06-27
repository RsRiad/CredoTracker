"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useAuth } from "@/components/providers/auth-provider"
import { AvatarUpload } from "@/components/widgets/AvatarUpload"
import { User, Pencil, Check, X } from "lucide-react"

export function ProfileSection() {
  const { profile, loading, refetchProfile } = useAuth()
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState("")
  const [avatar, setAvatar] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)

  const handleEdit = () => {
    setName(profile?.name ?? "")
    setAvatar(null)
    setEditing(true)
    setMessage(null)
  }

  const handleCancel = () => {
    setEditing(false)
    setAvatar(null)
    setMessage(null)
  }

  const handleSave = async () => {
    if (!name.trim()) return
    setSaving(true)
    setMessage(null)
    try {
      const body: Record<string, string> = { name: name.trim() }
      if (avatar) body.avatar = avatar

      const res = await fetch("/api/settings/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? "Failed to save")
      setMessage({ type: "success", text: "Profile updated" })
      setEditing(false)
      await refetchProfile()
    } catch (err) {
      setMessage({ type: "error", text: err instanceof Error ? err.message : "Failed to save" })
    } finally {
      setSaving(false)
    }
  }

  if (loading) return null

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <User className="size-4 text-muted-foreground" />
            <CardTitle className="text-base">Profile</CardTitle>
          </div>
          {!editing && (
            <Button variant="outline" size="sm" onClick={handleEdit}>
              <Pencil className="mr-1 size-3.5" />
              Edit
            </Button>
          )}
        </div>
        <CardDescription>Your personal information and avatar</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex items-center gap-4">
          {editing ? (
            <AvatarUpload
              currentAvatar={profile?.avatar ?? null}
              name={profile?.name ?? ""}
              onAvatarChange={setAvatar}
            />
          ) : (
            <AvatarUpload
              currentAvatar={profile?.avatar ?? null}
              name={profile?.name ?? ""}
              onAvatarChange={() => {}}
            />
          )}
          <div className="space-y-1">
            <p className="font-medium text-foreground">{profile?.name}</p>
            <Badge variant="secondary" className="capitalize">{profile?.role}</Badge>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Full Name</label>
            {editing ? (
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
            ) : (
              <p className="text-sm text-muted-foreground">{profile?.name}</p>
            )}
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Email</label>
            <p className="text-sm text-muted-foreground">{profile?.email}</p>
          </div>
        </div>

        {message && (
          <p className={`text-sm ${message.type === "success" ? "text-emerald-600" : "text-red-600"}`}>
            {message.text}
          </p>
        )}

        {editing && (
          <div className="flex justify-end gap-2">
            <Button variant="outline" size="sm" onClick={handleCancel} disabled={saving}>
              <X className="mr-1 size-3.5" /> Cancel
            </Button>
            <Button size="sm" onClick={handleSave} disabled={saving || !name.trim()}>
              {saving ? "Saving..." : <><Check className="mr-1 size-3.5" /> Save Changes</>}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
