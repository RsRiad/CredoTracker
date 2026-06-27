"use client"

import { Toaster as SonnerToaster } from "sonner"
import { useTheme } from "@/components/providers/theme-provider"

export function Toaster() {
  const { theme } = useTheme()

  return (
    <SonnerToaster
      className="border rounded-full"
      theme={theme as "light" | "dark" | "system"}
      position="top-right"
      richColors
      closeButton
      toastOptions={{
        style: {
          fontFamily: "var(--font-sans)",
        },
      }}
    />
  )
}
