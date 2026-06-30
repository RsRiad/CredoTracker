"use client"

import { useState, useRef, useEffect } from "react"
import { useRouter, usePathname } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/components/providers/auth-provider"
import {
  Menu,
  Clock,
  Bell,
  ChevronDown,
  LogOut,
  CheckCheck,
} from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { SkeletonAvatar } from "@/components/widgets/Skeletons"
import type { AppNotification } from "@/lib/notifications"

interface NavbarProps {
  role: "admin" | "intern" | "employee"
  onMenuClick?: () => void
}

export function Navbar({ role, onMenuClick }: NavbarProps) {
  const { profile, signOut, loading } = useAuth()
  const router = useRouter()
  const pathname = usePathname()
  const [menuOpen, setMenuOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [notifications, setNotifications] = useState<AppNotification[]>([])
  const menuRef = useRef<HTMLDivElement>(null)
  const notifRef = useRef<HTMLDivElement>(null)

  const [time, setTime] = useState<string>("")

  useEffect(() => {
    const updateTime = () => {
      const now = new Date()
      setTime(
        now.toLocaleTimeString("en-US", {
          hour: "numeric",
          minute: "2-digit",
          second: "2-digit",
          hour12: true,
        })
      )
    }
    updateTime()
    const interval = setInterval(updateTime, 1000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false)
      }
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setNotifOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const res = await fetch("/api/notifications")
        if (res.ok) {
          const data = await res.json()
          setNotifications(data.notifications || [])
        }
      } catch {
        // silent
      }
    }
    if (!loading && profile) {
      fetchNotifications()
      const interval = setInterval(fetchNotifications, 30000)
      return () => clearInterval(interval)
    }
  }, [loading, profile])

  const unreadCount = notifications.filter((n) => !n.read).length

  const markAllRead = async () => {
    try {
      await fetch("/api/notifications/read", { method: "POST" })
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
    } catch {
      // silent
    }
  }

  const handleLogout = async () => {
    // Call server endpoint first to update status to 'away' and record logout activity
    try {
      await fetch("/api/auth/logout", { method: "POST" })
    } catch {
      // Continue with client-side sign out even if server call fails
    }
    await signOut()
    router.push("/login")
  }

  const getInitials = (name: string) => {
    return name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2)
  }

  return (
    <nav className="sticky top-0 z-40 flex justify-center px-4 pt-2 pb-0">
      <div className="mx-auto w-full max-w-7xl flex h-14 items-center justify-between rounded-2xl bg-card/80 backdrop-blur-xl border border-border/60 shadow-sm px-5">
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden -ml-1"
          onClick={onMenuClick}
        >
          <Menu className="size-4" />
        </Button>

        <div className="hidden md:flex items-center gap-6">
          <div className="flex items-center gap-2">
            <Image
              src="/CredoTrackerGreen.png"
              alt="CredoTracker Logo"
              width={30}
              height={30}
              className="rounded-full object-contain"
              style={{ height: "auto" }}
            />
            <span className="font-semibold text-sm text-foreground">CredoTracker</span>
          </div>

          {(role === "employee" || role === "intern") && (
            <div className="flex items-center gap-2">
              <Link
                href={role === "employee" ? "/employee" : "/intern"}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold tracking-tight transition-colors ${
                  pathname === (role === "employee" ? "/employee" : "/intern")
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                Dashboard
              </Link>
              <Link
                href={role === "employee" ? "/employee/work-logs" : "/intern/work-logs"}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold tracking-tight transition-colors ${
                  pathname?.includes("/work-logs")
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                Work Logs
              </Link>
            </div>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-muted/40 border border-border/40 text-muted-foreground text-xs font-mono select-none">
            <Clock className="size-3.5 text-primary animate-pulse" />
            <span>{time || "Loading..."}</span>
          </div>

          <div className="relative" ref={notifRef}>
            <Button
              variant="ghost"
              size="icon"
              className="relative size-9 text-muted-foreground hover:text-foreground rounded-xl"
              onClick={() => setNotifOpen(!notifOpen)}
            >
              <Bell className="size-4" />
              {unreadCount > 0 && (
                <span className="absolute right-1 top-1 flex min-w-[16px] h-4 items-center justify-center rounded-full bg-primary px-1 text-[9px] font-bold leading-none text-primary-foreground">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </Button>

            {notifOpen && (
              <div className="fixed left-1/2 -translate-x-1/2 top-[70px] w-[calc(100vw-2rem)] max-w-md md:absolute md:left-auto md:right-0 md:translate-x-0 md:top-full mt-2 md:w-80 rounded-xl border border-border bg-card shadow-xl z-50 animate-in fade-in-50 duration-200">
                <div className="flex items-center justify-between px-4 py-3 border-b border-border">
                  <p className="text-sm font-semibold text-foreground">Notifications</p>
                  {unreadCount > 0 && (
                    <button
                      onClick={markAllRead}
                      className="flex items-center gap-1 text-xs text-primary hover:underline"
                    >
                      <CheckCheck className="size-3" />
                      Mark all read
                    </button>
                  )}
                </div>
                <div className="max-h-72 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <p className="px-4 py-8 text-center text-sm text-muted-foreground">
                      No notifications yet
                    </p>
                  ) : (
                    notifications.slice(0, 10).map((n) => (
                      <div
                        key={n.id}
                        className={`flex items-start gap-3 px-4 py-3 border-b border-border last:border-0 transition-colors ${
                          !n.read ? "bg-primary/5" : ""
                        }`}
                      >
                        <div className={`mt-0.5 size-2 shrink-0 rounded-full ${!n.read ? "bg-primary" : "bg-transparent"}`} />
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-foreground whitespace-normal break-words">{n.title}</p>
                          <p className="text-xs text-muted-foreground whitespace-normal break-words mt-0.5">{n.description}</p>
                          <p className="mt-0.5 text-[10px] text-muted-foreground">
                            {new Date(n.created_at).toLocaleDateString("en-US", {
                              month: "short", day: "numeric", hour: "numeric", minute: "2-digit",
                            })}
                          </p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 pl-2 border-l border-border relative" ref={menuRef}>
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="flex items-center gap-2 hover:opacity-80 transition-opacity"
            >
              {loading ? (
                <SkeletonAvatar />
              ) : (
                <>
                  <Avatar className="size-8">
                    <AvatarImage src={profile?.avatar || "https://i.pravatar.cc/150?img=12"} alt={profile?.name || "User"} />
                    <AvatarFallback className="text-xs">{profile ? getInitials(profile.name) : "U"}</AvatarFallback>
                  </Avatar>
                  <div className="hidden lg:block text-left">
                    <p className="text-sm font-medium leading-tight">{profile?.name || "User"}</p>
                    <p className="text-[11px] text-muted-foreground capitalize">{profile?.role || role}</p>
                  </div>
                  <ChevronDown className={`size-3.5 text-muted-foreground hidden lg:block transition-transform ${menuOpen ? "rotate-180" : ""}`} />
                </>
              )}
            </button>

            {menuOpen && (
              <div className="absolute right-0 top-full mt-2 w-48 rounded-xl border border-border bg-card shadow-xl z-50">
                <div className="p-3 border-b border-border">
                  <p className="text-sm font-medium truncate">{profile?.name || "User"}</p>
                  <p className="text-xs text-muted-foreground truncate">{profile?.email || ""}</p>
                </div>
                <div className="p-1.5">
                  <button
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2 rounded-full px-3 py-2 text-sm text-destructive hover:bg-destructive/10 transition-colors"
                  >
                    <LogOut className="size-4" />
                    Sign out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}
