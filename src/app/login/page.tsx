"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/browser"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useTheme } from "@/components/providers/theme-provider"
import { useAuth } from "@/components/providers/auth-provider"
import { Switch } from "@/components/ui/switch"
import {
  Sun,
  Moon,
  Eye,
  EyeOff,
  ArrowRight,
  Check,
} from "lucide-react"



const features = [
  "Real-time task tracking and management",
  "Performance analytics and insights",
  "Role-based dashboards for everyone",
]

export default function LoginPage() {
  const { resolved, toggleTheme } = useTheme()
  const { refreshSession } = useAuth()
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [remember, setRemember] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState("")
  const [otpRequired, setOtpRequired] = useState(false)
  const [otp, setOtp] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitted(true)
    setError("")

    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    })

    if (!res.ok) {
      const data = await res.json()
      setError(data.error || "Login failed")
      setSubmitted(false)
      return
    }

    const data = await res.json()

    if (data.otpRequired) {
      setOtpRequired(true)
      setSubmitted(false)
      return
    }

    const { profile } = data
    // Synchronize client-side auth context session/profile with cookies
    await refreshSession()

    const paths: Record<string, string> = {
      admin: "/admin/dashboard",
      employee: "/employee",
      intern: "/intern",
    }
    router.push(paths[profile.role] || "/admin/dashboard")
  }

  const handleOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitted(true)
    setError("")

    const res = await fetch("/api/auth/login/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, otp }),
    })

    if (!res.ok) {
      const data = await res.json()
      setError(data.error || "Verification failed")
      setSubmitted(false)
      return
    }

    const data = await res.json()
    const { profile } = data

    // Synchronize client-side auth context session/profile with cookies
    await refreshSession()

    const paths: Record<string, string> = {
      admin: "/admin/dashboard",
      employee: "/employee",
      intern: "/intern",
    }
    router.push(paths[profile?.role] || "/admin/dashboard")
  }



  const handleGoogleSignIn = async () => {
    try {
      const supabase = createClient()
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/api/auth/callback`,
        },
      })
      if (error) throw error
    } catch (err) {
      setError(err instanceof Error ? err.message : "Google sign in failed")
    }
  }

  return (
    <div className="flex min-h-svh w-full">
      {/* Theme toggle */}
      <Button
        variant="ghost"
        size="icon"
        className="fixed top-4 right-4 z-50"
        onClick={() => toggleTheme(resolved === "dark" ? "light" : "dark")}
      >
        {resolved === "dark" ? <Sun className="size-4.5" /> : <Moon className="size-4.5" />}
      </Button>

      {/* Left — Brand Panel */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between bg-emerald-50 dark:bg-emerald-950 p-12 relative overflow-hidden">
        <div className="absolute -top-32 -right-32 size-80 rounded-full bg-emerald-200/40 dark:bg-emerald-800/40" />
        <div className="absolute -bottom-40 -left-20 size-96 rounded-full bg-emerald-200/30 dark:bg-emerald-800/30" />

        <div className="relative z-10">
          <div className="flex items-center gap-2.5">
            <Image
              src="/CredoTrackerGreen.png"
              alt="CredoTracker Logo"
              width={40}
              height={40}
              className="rounded-xl object-contain"
              style={{ height: "auto" }}
            />
            <span className="text-lg font-semibold text-foreground">CredoTracker</span>
          </div>

          <div className="mt-16 space-y-4">
            <h1 className="text-3xl font-bold leading-tight text-foreground">
              Track employee & intern performance
            </h1>
            <p className="text-base text-muted-foreground leading-relaxed max-w-md">
              Monitor tasks, analyze progress, and manage your development team all in one place.
            </p>
          </div>

          <div className="mt-12 space-y-5">
            {features.map((item, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="flex size-6 items-center justify-center rounded-full bg-primary/15">
                  <Check className="size-3.5 text-primary" />
                </div>
                <span className="text-sm text-foreground/80">{item}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="relative z-10 text-sm text-muted-foreground/60">
          © 2026 CredoTracker. All rights reserved.
        </p>
      </div>

      {/* Right — Form Panel */}
      <div className="flex w-full lg:w-1/2 items-center justify-center p-6 md:p-12">
        <div className="w-full max-w-sm space-y-8">
          {/* Mobile logo */}
          <div className="flex flex-col items-center gap-2 lg:hidden">
            <Image
              src="/CredoTrackerGreen.png"
              alt="CredoTracker Logo"
              width={40}
              height={40}
              className="rounded-xl object-contain"
              style={{ height: "auto" }}
            />
            <span className="text-xl font-semibold tracking-tight">CredoTracker</span>
          </div>

          <div className="space-y-2 text-center lg:text-left">
            <h2 className="text-2xl font-semibold tracking-tight">Welcome back</h2>
            <p className="text-sm text-muted-foreground">
              Sign in to your account to continue
            </p>
          </div>



          {otpRequired ? (
            <form onSubmit={handleOtpSubmit} className="space-y-4 animate-in fade-in-50 duration-300">
              <div className="space-y-2 text-center">
                <h3 className="text-lg font-semibold">Enter Security Code</h3>
                <p className="text-sm text-muted-foreground">
                  An email with a verification code has been sent to your email address or logged to your console.
                </p>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="otp" className="text-sm font-medium">Verification Code</label>
                <Input
                  id="otp"
                  type="text"
                  placeholder="Enter verification code"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 8))}
                  required
                  className="text-center tracking-[0.5em] text-lg font-bold"
                />
              </div>

              {error && (
                <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-3 text-sm text-destructive">
                  {error}
                </div>
              )}

              <Button type="submit" className="w-full" disabled={submitted || (otp.length !== 6 && otp.length !== 8)}>
                {submitted ? "Verifying..." : "Verify & Sign In"}
              </Button>

              <Button
                variant="ghost"
                type="button"
                className="w-full text-xs text-muted-foreground"
                onClick={() => {
                  setOtpRequired(false)
                  setOtp("")
                  setError("")
                  setSubmitted(false)
                }}
              >
                Back to credentials
              </Button>
            </form>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="email" className="text-sm font-medium">Email</label>
                <Input
                  id="email"
                  type="email"
                  placeholder="m@credosis.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              {(
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label htmlFor="password" className="text-sm font-medium">Password</label>
                    <a href="#" className="text-xs text-muted-foreground underline-offset-4 hover:underline">
                      Forgot password?
                    </a>
                  </div>
                  <div className="relative">
                    <input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      className="h-8 w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-1 pr-9 text-base transition-colors outline-none file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm dark:bg-input/30 dark:disabled:bg-input/80 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-1 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground flex items-center justify-center overflow-hidden"
                    >
                      <AnimatePresence mode="wait" initial={false}>
                        <motion.div
                          key={showPassword ? "eye-off" : "eye"}
                          initial={{ opacity: 0, scale: 0.7, rotate: showPassword ? -15 : 15 }}
                          animate={{ opacity: 1, scale: 1, rotate: 0 }}
                          exit={{ opacity: 0, scale: 0.7, rotate: showPassword ? 15 : -15 }}
                          transition={{ duration: 0.15, ease: "easeOut" }}
                          className="flex items-center justify-center"
                        >
                          {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                        </motion.div>
                      </AnimatePresence>
                    </Button>
                  </div>
                </div>
              )}

              <div className="flex items-center gap-2">
                <Switch checked={remember} onCheckedChange={setRemember} id="remember" />
                <label htmlFor="remember" className="text-sm text-muted-foreground cursor-pointer select-none">
                  Remember me
                </label>
              </div>

              {error && (
                <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-3 text-sm text-destructive">
                  {error}
                </div>
              )}

              <Button type="submit" className="w-full group" disabled={submitted}>
                {submitted ? (
                  <span className="flex items-center gap-2">
                    Signing in...
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    Sign in
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                  </span>
                )}
              </Button>

              <Button 
                variant="outline" 
                type="button" 
                className="w-full"
                onClick={handleGoogleSignIn}
              >
                <svg className="mr-2 size-4" viewBox="0 0 24 24">
                  <path
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
                    fill="#4285F4"
                  />
                  <path
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    fill="#34A853"
                  />
                  <path
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    fill="#FBBC05"
                  />
                  <path
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    fill="#EA4335"
                  />
                </svg>
                Continue with Google
              </Button>

              <p className="text-center text-sm text-muted-foreground">
                Don&apos;t have an account?{" "}
                <a href="#" className="font-medium text-foreground underline-offset-4 hover:underline">
                  Create one
                </a>
              </p>
            </form>
          )}

          <p className="hidden lg:block text-center text-xs text-muted-foreground">
            Protected by reCAPTCHA and subject to the{" "}
            <a href="#" className="underline-offset-4 hover:underline">Privacy Policy</a>
            {" "}and{" "}
            <a href="#" className="underline-offset-4 hover:underline">Terms of Service</a>.
          </p>
        </div>
      </div>
    </div>
  )
}
