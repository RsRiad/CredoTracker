"use client"

import { Navbar } from "@/components/layout/Navbar"

export default function EmployeeLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex h-screen flex-col overflow-hidden bg-background">
      <Navbar role="employee" />
      <main className="flex-1 overflow-y-auto overflow-x-hidden px-6 pb-6">
        <div className="mx-auto w-full max-w-7xl space-y-6 pt-4">
          {children}
        </div>
      </main>
    </div>
  )
}
