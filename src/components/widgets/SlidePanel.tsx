"use client"

import { Button } from "@/components/ui/button"
import { X } from "lucide-react"

interface SlidePanelProps {
  open: boolean
  onClose: () => void
  title: string
  width?: string
  children: React.ReactNode
}

export function SlidePanel({ open, onClose, title, width = "sm:w-[360px]", children }: SlidePanelProps) {
  return (
    <>
      {open && (
        <div
          className="fixed inset-0 bg-black/40 dark:bg-black/60 z-50 transition-opacity duration-200"
          onClick={onClose}
        />
      )}

      <div
        className={`fixed top-0 right-0 h-full w-full ${width} bg-card text-card-foreground border-l border-border shadow-2xl z-[60] flex flex-col overflow-y-auto p-6 transition-transform duration-300 ease-in-out ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between mb-6">
          <span className="text-base font-bold text-foreground">{title}</span>
          <Button
            variant="ghost"
            size="icon"
            className="text-muted-foreground hover:text-foreground"
            onClick={onClose}
          >
            <X size={20} />
          </Button>
        </div>
        {children}
      </div>
    </>
  )
}
