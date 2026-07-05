'use client'

import { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react'
import { createClient } from '@/lib/supabase/browser'
import type { User } from '@supabase/supabase-js'
import { Eye, EyeOff, Key, LogOut } from 'lucide-react'

interface Profile {
  id: string
  email: string
  name: string
  role: 'admin' | 'employee' | 'intern'
  avatar: string | null
  phone: string | null
}

interface AuthContextType {
  user: User | null
  profile: Profile | null
  loading: boolean
  signOut: () => Promise<void>
  refetchProfile: () => Promise<void>
  refreshSession: () => Promise<Profile | null>
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  profile: null,
  loading: true,
  signOut: async () => {},
  refetchProfile: async () => {},
  refreshSession: async () => null,
})

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const [supabase] = useState(() => createClient())
  const profileRef = useRef<Profile | null>(null)

  // Keep profileRef in sync without accessing ref during render
  useEffect(() => {
    profileRef.current = profile
  }, [profile])

  const fetchProfile = useCallback(async (userId: string) => {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single()
    if (data) {
      setProfile(data as Profile)
      // Cache for instant display on reload
      localStorage.setItem(`profile_${userId}`, JSON.stringify(data))
    }
  }, [supabase])

  // ------------------------------------------------------------------
  // Tab-close auto-logout via navigator.sendBeacon
  // ------------------------------------------------------------------
  useEffect(() => {
    const handleBeforeUnload = () => {
      const p = profileRef.current
      if (p && (p.role === 'intern' || p.role === 'employee')) {
        const data = new URLSearchParams({ userId: p.id, role: p.role })
        navigator.sendBeacon('/api/auth/logout/beacon', data.toString())
      }
    }

    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => window.removeEventListener('beforeunload', handleBeforeUnload)
  }, []) // profileRef is a ref, no dependency needed

  // ------------------------------------------------------------------
  // Initial session bootstrap + heartbeat
  // ------------------------------------------------------------------
  useEffect(() => {
    let cancelled = false

    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (cancelled) return
      const u = session?.user ?? null
      setUser(u)
      if (u) {
        // Try cache first for instant display
        let hasCachedProfile = false
        const cached = localStorage.getItem(`profile_${u.id}`)
        if (cached) {
          try {
            const cachedProfile = JSON.parse(cached) as Profile
            setProfile(cachedProfile)
            hasCachedProfile = true
          } catch {}
        }

        if (!hasCachedProfile) {
          // No cache — must fetch before we can proceed
          await fetchProfile(u.id)
        }

        // Heartbeat: restore 'active' status (undoes beacon if this was just a refresh)
        const currentProfile = hasCachedProfile
          ? (JSON.parse(cached!) as Profile)
          : profileRef.current

        if (currentProfile && (currentProfile.role === 'intern' || currentProfile.role === 'employee')) {
          fetch('/api/auth/heartbeat', { method: 'POST' }).catch(() => {})
        }

        // Background refresh to pick up any server-side changes (non-blocking)
        if (hasCachedProfile) {
          fetchProfile(u.id)
        }
      }
      setLoading(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (cancelled) return
        const u = session?.user ?? null
        setUser(u)
        if (u) {
          fetchProfile(u.id)
        } else {
          setProfile(null)
          const keys = Object.keys(localStorage).filter(k => k.startsWith('profile_'))
          keys.forEach(k => localStorage.removeItem(k))
        }
        setLoading(false)
      }
    )

    return () => {
      cancelled = true
      subscription.unsubscribe()
    }
  }, [supabase, fetchProfile])

  const signOut = async () => {
    await supabase.auth.signOut()
    setUser(null)
    setProfile(null)
  }

  const refetchProfile = async () => {
    if (user) {
      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single()
      if (data) {
        setProfile(data as Profile)
        localStorage.setItem(`profile_${user.id}`, JSON.stringify(data))
      }
    }
  }

  const refreshSession = async () => {
    const { data: { session } } = await supabase.auth.getSession()
    const u = session?.user ?? null
    setUser(u)
    if (u) {
      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', u.id)
        .single()
      if (data) {
        setProfile(data as Profile)
        localStorage.setItem(`profile_${u.id}`, JSON.stringify(data))
        return data as Profile
      }
    } else {
      setProfile(null)
    }
    return null
  }

  const mustChange = !!user && user.user_metadata?.must_change_password === true

  return (
    <AuthContext.Provider value={{ user, profile, loading, signOut, refetchProfile, refreshSession }}>
      {mustChange ? <ForceChangePasswordModal /> : children}
    </AuthContext.Provider>
  )
}

function ForceChangePasswordModal() {
  const { signOut } = useAuth()
  const [currentPassword, setCurrentPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [showCurrent, setShowCurrent] = useState(false)
  const [showNew, setShowNew] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [supabase] = useState(() => createClient())

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault()
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match")
      return
    }
    if (newPassword.length < 6) {
      setError("New password must be at least 6 characters")
      return
    }
    setSaving(true)
    setError("")
    try {
      const res = await fetch("/api/settings/password", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? "Failed to update password")
      
      // Refresh the session client-side to update the user metadata state
      const { data: { user: updatedUser } } = await supabase.auth.getUser()
      if (updatedUser) {
        window.location.reload()
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update password")
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-md p-4 animate-in fade-in-0 duration-300">
      <div className="w-full max-w-sm bg-card border rounded-2xl shadow-2xl p-6 space-y-5">
        <div className="flex flex-col items-center text-center space-y-2">
          <div className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Key className="size-5" />
          </div>
          <h2 className="text-lg font-bold tracking-tight text-foreground font-sans">Change Password Required</h2>
          <p className="text-xs text-muted-foreground max-w-[280px]">
            To secure your account, you must change your temporary password before continuing.
          </p>
        </div>

        <form onSubmit={handlePasswordChange} className="space-y-3.5">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-foreground">Current Password</label>
            <div className="relative">
              <input
                type={showCurrent ? "text" : "password"}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter current temporary password"
                required
                className="h-8.5 w-full rounded-lg border border-input bg-transparent px-3 py-1 pr-9 text-xs outline-none placeholder:text-muted-foreground focus-visible:border-ring md:text-sm"
              />
              <button
                type="button"
                onClick={() => setShowCurrent(!showCurrent)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showCurrent ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
              </button>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-foreground">New Password</label>
            <div className="relative">
              <input
                type={showNew ? "text" : "password"}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter strong new password"
                required
                className="h-8.5 w-full rounded-lg border border-input bg-transparent px-3 py-1 pr-9 text-xs outline-none placeholder:text-muted-foreground focus-visible:border-ring md:text-sm"
              />
              <button
                type="button"
                onClick={() => setShowNew(!showNew)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showNew ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
              </button>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-foreground">Confirm New Password</label>
            <div className="relative">
              <input
                type={showConfirm ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm new password"
                required
                className="h-8.5 w-full rounded-lg border border-input bg-transparent px-3 py-1 pr-9 text-xs outline-none placeholder:text-muted-foreground focus-visible:border-ring md:text-sm"
              />
              <button
                type="button"
                onClick={() => setShowConfirm(!showConfirm)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showConfirm ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
              </button>
            </div>
          </div>

          {error && (
            <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-2.5 text-xs text-destructive">
              {error}
            </div>
          )}

          <div className="flex gap-2.5 pt-1.5">
            <button
              type="button"
              onClick={signOut}
              className="flex flex-1 items-center justify-center gap-1.5 h-8.5 rounded-lg border border-input hover:bg-muted text-xs font-medium transition-colors"
            >
              <LogOut className="size-3.5" />
              Sign Out
            </button>
            <button
              type="submit"
              disabled={saving || !currentPassword || !newPassword || !confirmPassword}
              className="flex flex-1 items-center justify-center h-8.5 rounded-lg bg-primary hover:bg-primary/95 text-primary-foreground text-xs font-medium transition-colors disabled:opacity-50"
            >
              {saving ? "Updating..." : "Change Password"}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export const useAuth = () => useContext(AuthContext)
