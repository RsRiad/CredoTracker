"use client"

import * as React from "react"
import { motion } from "framer-motion"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"

interface PaginationProps {
  currentPage: number
  totalPages: number
  onPageChange: (page: number) => void
}

export function Pagination({ currentPage, totalPages, onPageChange }: PaginationProps) {
  if (totalPages <= 1) return null

  // Show a maximum of 5 page numbers in the pill to keep it compact
  const maxVisiblePages = 5
  let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2))
  let endPage = startPage + maxVisiblePages - 1

  if (endPage > totalPages) {
    endPage = totalPages
    startPage = Math.max(1, endPage - maxVisiblePages + 1)
  }

  const pages = Array.from({ length: (endPage - startPage) + 1 }, (_, i) => startPage + i)

  return (
    <nav role="navigation" aria-label="pagination" className="mx-auto flex w-full justify-center p-4 border-t border-border/10">
      <div className="bg-background/80 border p-1 rounded-full transition-all flex flex-row items-center gap-1 shadow-sm">
        {/* Previous Button */}
        <button
          onClick={(e) => {
            e.preventDefault()
            onPageChange(Math.max(1, currentPage - 1))
          }}
          disabled={currentPage === 1}
          className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-muted transition-colors disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
          aria-label="Go to previous page"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        {/* Page Buttons container */}
        <div className="relative flex items-center mx-1 gap-1">
          {pages.map((page) => {
            const isActive = currentPage === page
            return (
              <div key={page} className="relative">
                <button
                  onClick={(e) => {
                    e.preventDefault()
                    onPageChange(page)
                  }}
                  className={cn(
                    "relative z-10 w-9 h-9 flex items-center justify-center rounded-full border-0 transition-colors uppercase text-xs font-bold tracking-tighter cursor-pointer",
                    isActive
                      ? "bg-transparent text-primary-foreground hover:bg-transparent hover:text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  )}
                  aria-current={isActive ? "page" : undefined}
                >
                  {page}
                </button>
                {isActive && (
                  <motion.div
                    layoutId="pill-active"
                    className="absolute inset-0 bg-primary rounded-full shadow-sm"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                  />
                )}
              </div>
            )
          })}
        </div>

        {/* Next Button */}
        <button
          onClick={(e) => {
            e.preventDefault()
            onPageChange(Math.min(totalPages, currentPage + 1))
          }}
          disabled={currentPage === totalPages}
          className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-muted transition-transform active:scale-95 disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
          aria-label="Go to next page"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </nav>
  )
}
