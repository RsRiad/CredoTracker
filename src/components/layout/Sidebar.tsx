"use client"

import { useEffect } from "react"
import Link from "next/link"
import Image from "next/image"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  LayoutDashboard,
  ClipboardList,
  Users,
  GraduationCap,
  BarChart3,
  Settings,
  X,
  ChevronRight,
  FileText,
  Mail,
} from "lucide-react"

interface SidebarProps {
  mobile?: boolean
  open?: boolean
  onClose?: () => void
}

const adminLinks = [
  { label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
  { label: "Tasks", href: "/admin/tasks", icon: ClipboardList },
  { label: "Employees", href: "/admin/employees", icon: Users },
  { label: "Interns", href: "/admin/interns", icon: GraduationCap },
  { label: "Work Logs", href: "/admin/work-logs", icon: FileText },
  { label: "Email", href: "/admin/email", icon: Mail },
  { label: "Settings", href: "/admin/settings", icon: Settings },
]

const internLinks = [
  { label: "Dashboard", href: "/intern", icon: LayoutDashboard },
  { label: "My Tasks", href: "/intern/tasks", icon: ClipboardList },
  { label: "Learning", href: "/intern/learning", icon: GraduationCap },
  { label: "Settings", href: "/intern/settings", icon: Settings },
]

export function Sidebar({ mobile, open, onClose }: SidebarProps) {
  const pathname = usePathname()
  const links = pathname.startsWith("/admin") ? adminLinks : internLinks

  useEffect(() => {
    if (mobile && open) {
      document.body.style.overflow = "hidden"
      return () => {
        document.body.style.overflow = ""
      }
    }
  }, [mobile, open])

  const content = (
    <div className="flex h-full w-64 flex-col border-r border-border bg-card">
      <div className="flex h-16 items-center justify-between px-4 border-b border-border">
        <div className="flex items-center gap-2">
          {/* <Image
            src="/CredoTrackerGreen.png"
            alt="CredoTracker Logo"
            width={32}
            height={32}
            className="rounded-full object-contain"
            style={{ height: "auto" }}
          /> */}
          <span className="font-semibold text-xl tracking-tight">
            <span className="text-primary">Credo</span>
            <span className="text-foreground">Tracker</span>
          </span>
        </div>
        {mobile && (
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="size-5" />
          </Button>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto p-3 space-y-1">
        {links.map((link) => {
          const isActive = pathname === link.href
          return (
            <Link
              key={link.href}
              href={link.href}
              onClick={mobile ? onClose : undefined}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <link.icon className="size-5 shrink-0" />
              {link.label}
              {isActive && <ChevronRight className="ml-auto size-4" />}
            </Link>
          )
        })}
      </nav>
    </div>
  )

  if (mobile) {
    return (
      <>
        {open && (
          <div
            className="fixed inset-0 z-40 bg-black/50 transition-opacity"
            onClick={onClose}
          />
        )}
        <div
          className={cn(
            "fixed inset-y-0 left-0 z-50 transition-transform duration-300",
            open ? "translate-x-0" : "-translate-x-full"
          )}
        >
          {content}
        </div>
      </>
    )
  }

  return <div className="h-full">{content}</div>
}
