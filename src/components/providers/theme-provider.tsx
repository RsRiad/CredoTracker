"use client"

import { useEffect, useState, useCallback, createContext, useContext } from "react"
import { ThemeToggler, type ThemeSelection, type Resolved } from "@/components/ui/theme-toggler"

type ThemeContextValue = {
  theme: ThemeSelection
  resolved: Resolved
  toggleTheme: (theme: ThemeSelection, origin?: MouseEvent | React.MouseEvent | { x: number; y: number } | DOMRect | undefined) => void
}

const ThemeContext = createContext<ThemeContextValue | null>(null)

function getInitialTheme(): ThemeSelection {
  if (typeof window === "undefined") return "system"
  const stored = localStorage.getItem("theme") as ThemeSelection | null
  return stored ?? "system"
}

function applyTheme(resolved: Resolved) {
  document.documentElement.classList.toggle("dark", resolved === "dark")
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<ThemeSelection>("system")
  const [resolved, setResolved] = useState<Resolved>("light")
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    let active = true
    Promise.resolve().then(() => {
      if (!active) return
      const initial = getInitialTheme()
      setTheme(initial)
      const r = initial === "system" ? getSystemResolved() : initial
      setResolved(r)
      applyTheme(r)
      setMounted(true)
    })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (!mounted) return

    const media = window.matchMedia("(prefers-color-scheme: dark)")
    const handler = () => {
      if (theme === "system") {
        const r = media.matches ? "dark" : "light"
        setResolved(r)
        applyTheme(r)
      }
    }
    media.addEventListener("change", handler)
    return () => media.removeEventListener("change", handler)
  }, [theme, mounted])

  const syncTheme = useCallback(
    (newTheme: ThemeSelection) => {
      setTheme(newTheme)
      const r = newTheme === "system" ? getSystemResolved() : newTheme
      setResolved(r)
      applyTheme(r)
      localStorage.setItem("theme", newTheme)
    },
    []
  )

  return (
    <ThemeContext.Provider value={{ theme, resolved, toggleTheme: syncTheme }}>
      <ThemeToggler theme={theme} resolvedTheme={resolved} setTheme={syncTheme}>
        {children}
      </ThemeToggler>
    </ThemeContext.Provider>
  )
}

function getSystemResolved(): Resolved {
  if (typeof window === "undefined") return "light"
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"
}

export function useTheme() {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error("useTheme must be used within a ThemeProvider")
  return ctx
}
