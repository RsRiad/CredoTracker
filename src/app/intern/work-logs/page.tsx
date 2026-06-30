"use client"

import { useAuth } from "@/components/providers/auth-provider"
import { WorkLogDashboard } from "@/components/work-log/WorkLogDashboard"

export default function InternWorkLogsPage() {
  const { profile, loading } = useAuth()

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <p className="text-muted-foreground animate-pulse text-sm">Loading your work logs…</p>
      </div>
    )
  }

  if (!profile || profile.role !== "intern") {
    return (
      <div className="flex items-center justify-center py-20">
        <p className="text-destructive text-sm font-semibold">Access Denied. Intern credentials required.</p>
      </div>
    )
  }

  return (
    <WorkLogDashboard
      role="intern"
      userId={profile.id}
      userName={profile.name}
      userAvatar={profile.avatar || undefined}
    />
  )
}
