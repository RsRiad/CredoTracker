"use client"

import { ProfileSection, SecuritySection, PreferencesSection } from "./_components"

export default function AdminSettings() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage your account, preferences, and security settings
          </p>
        </div>
      </div>

      <div className="grid gap-6">
        <ProfileSection />
        <SecuritySection />
        <PreferencesSection />
      </div>
    </div>
  )
}
