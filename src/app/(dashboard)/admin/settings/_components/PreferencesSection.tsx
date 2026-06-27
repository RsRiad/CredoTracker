"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { useTheme } from "@/components/providers/theme-provider"
import { Palette, Sun, Moon, Monitor, Check } from "lucide-react"

const themeOptions = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
] as const

export function PreferencesSection() {
  const { theme, toggleTheme } = useTheme()
  const [itemsPerPage, setItemsPerPage] = useState("6")
  const [defaultView, setDefaultView] = useState("dashboard")
  const [loaded, setLoaded] = useState(false)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)

  useEffect(() => {
    fetch("/api/settings/preferences")
      .then((r) => r.json())
      .then((data) => {
        if (data.preferences) {
          setItemsPerPage(String(data.preferences.items_per_page ?? 6))
          setDefaultView(data.preferences.default_view ?? "dashboard")
        }
        setLoaded(true)
      })
      .catch((err) => {
        console.error("Failed to load preferences:", err)
        setLoaded(true)
      })
  }, [])

  const handleSave = async () => {
    setSaving(true)
    setMessage(null)
    try {
      const res = await fetch("/api/settings/preferences", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemsPerPage: Number(itemsPerPage), defaultView }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? "Failed to save")
      setMessage({ type: "success", text: "Preferences saved" })
      setTimeout(() => setMessage(null), 2500)
    } catch (err) {
      setMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to save preferences",
      })
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Palette className="size-4 text-muted-foreground" />
            <CardTitle className="text-base">Preferences</CardTitle>
          </div>
          {loaded && (
            <Button size="sm" onClick={handleSave} disabled={saving}>
              {saving ? "Saving..." : (
                <>
                  <Check className="mr-1 size-3.5" />
                  Save
                </>
              )}
            </Button>
          )}
        </div>
        <CardDescription>Customize your dashboard experience</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <p className="mb-3 text-sm font-medium text-foreground">Theme</p>
          <div className="flex gap-2">
            {themeOptions.map((option) => {
              const Icon = option.icon
              const isActive = theme === option.value
              return (
                <button
                   key={option.value}
                   onClick={() => toggleTheme(option.value)}
                   className={`flex flex-1 items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-medium transition-all ${
                     isActive
                       ? "border-primary bg-primary/10 text-primary"
                       : "border-border text-muted-foreground hover:bg-muted hover:text-foreground"
                   }`}
                >
                  <Icon className="size-4" />
                  {option.label}
                </button>
              )
            })}
          </div>
        </div>

        <Separator />

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">
              Items Per Page
            </label>
            <Select
              value={itemsPerPage}
              onValueChange={(v) => { if (v) setItemsPerPage(v) }}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="3">3</SelectItem>
                <SelectItem value="6">6</SelectItem>
                <SelectItem value="9">9</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">
              Default Page
            </label>
            <Select
              value={defaultView}
              onValueChange={(v) => { if (v) setDefaultView(v) }}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="dashboard">Dashboard</SelectItem>
                <SelectItem value="tasks">Tasks</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {message && (
          <p className={`text-sm ${message.type === "error" ? "text-red-600" : "text-emerald-600"}`}>
            {message.text}
          </p>
        )}
      </CardContent>
    </Card>
  )
}
