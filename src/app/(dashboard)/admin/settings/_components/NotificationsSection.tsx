"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Switch } from "@/components/ui/switch"
import { Bell } from "lucide-react"

interface NotificationItem {
  id: string
  title: string
  description: string
  enabled: boolean
}

export function NotificationsSection() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([
    {
      id: "task-assigned",
      title: "Task Assigned",
      description: "When a task is assigned to an employee or intern",
      enabled: true,
    },
    {
      id: "task-completed",
      title: "Task Completed",
      description: "When a task is marked as completed",
      enabled: true,
    },
    {
      id: "task-missed",
      title: "Task Missed Deadline",
      description: "When a task passes its deadline",
      enabled: true,
    },
    {
      id: "new-employee",
      title: "New Employee Registration",
      description: "When a new employee account is created",
      enabled: false,
    },
    {
      id: "new-intern",
      title: "New Intern Registration",
      description: "When a new intern account is created",
      enabled: false,
    },
    {
      id: "weekly-report",
      title: "Weekly Report",
      description: "Receive a weekly performance summary every Monday",
      enabled: true,
    },
    {
      id: "system-update",
      title: "System Updates",
      description: "Platform updates, maintenance notices, and announcements",
      enabled: true,
    },
  ])

  const toggleNotification = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, enabled: !n.enabled } : n))
    )
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Bell className="size-4 text-muted-foreground" />
          <CardTitle className="text-base">Notifications</CardTitle>
        </div>
        <CardDescription>
          Configure what notifications you receive and how they&apos;re delivered
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-1">
          {notifications.map((item, index) => (
            <div key={item.id}>
              <div className="flex items-center justify-between py-2.5">
                <div className="space-y-0.5">
                  <p className="text-sm font-medium text-foreground">{item.title}</p>
                  <p className="text-sm text-muted-foreground">{item.description}</p>
                </div>
                <Switch
                  checked={item.enabled}
                  onCheckedChange={() => toggleNotification(item.id)}
                />
              </div>
              {index < notifications.length - 1 && <Separator />}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
