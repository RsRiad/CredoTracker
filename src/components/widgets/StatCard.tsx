"use client"

import { cn } from "@/lib/utils"
import { type LucideIcon } from "lucide-react"

interface StatCardProps {
  title: string
  value: string
  change: string
  icon: LucideIcon
  iconColor: string
  iconBg: string
}

export function StatCard({
  title,
  value,
  change,
  icon: Icon,
  iconColor,
  iconBg,
}: StatCardProps) {
  return (
    <div className="rounded-xl bg-card p-5 ring-1 ring-foreground/5 transition-all hover:shadow-md">
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <p className="text-2xl font-bold tracking-tight text-foreground">{value}</p>
          <p className="text-sm text-muted-foreground">
            {change.startsWith("↑") ? (
              <span className="font-medium text-emerald-500 mr-1">{change.split(" ")[0]} {change.split(" ")[1]}</span>
            ) : change.startsWith("↓") ? (
              <span className="font-medium text-red-500 mr-1">{change.split(" ")[0]} {change.split(" ")[1]}</span>
            ) : null}
            {change.startsWith("↑") || change.startsWith("↓") ? (
              <span className="text-muted-foreground">{change.split(" ").slice(2).join(" ")}</span>
            ) : (
              change
            )}
          </p>
        </div>
        <div className={cn("flex size-11 items-center justify-center rounded-xl", iconBg)}>
          <Icon className={cn("size-5", iconColor)} />
        </div>
      </div>
    </div>
  )
}
