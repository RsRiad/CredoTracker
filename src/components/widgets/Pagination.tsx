"use client"

import { Button } from "@/components/ui/button"
import { ChevronLeft, ChevronRight } from "lucide-react"

interface PaginationProps {
  currentPage: number
  totalPages: number
  onPageChange: (page: number) => void
}

export function Pagination({ currentPage, totalPages, onPageChange }: PaginationProps) {
  const pages = Array.from({ length: Math.min(totalPages, 5) }, (_, i) => i + 1)

  return (
    <div className="flex items-center justify-center gap-2 p-4 border-t border-border-foreground">
      <Button
        variant="outline"
        size="icon"
        className="h-8 w-8"
        onClick={() => onPageChange(Math.max(1, currentPage - 1))}
        disabled={currentPage === 1}
      >
        <ChevronLeft className="h-4 w-4" />
      </Button>

      {pages.map((page) => (
        <Button
          key={page}
          variant={currentPage === page ? "default" : "outline"}
          size="icon"
          className={`h-8 w-8 ${currentPage === page ? "bg-primary text-primary-foreground hover:bg-primary/90" : ""}`}
          onClick={() => onPageChange(page)}
        >
          {page}
        </Button>
      ))}

      {totalPages > 5 && <span className="px-2 text-muted-foreground">...</span>}

      {totalPages > 5 && (
        <Button
          variant={currentPage === totalPages ? "default" : "outline"}
          size="icon"
          className={`h-8 w-8 ${currentPage === totalPages ? "bg-primary text-primary-foreground hover:bg-primary/90" : ""}`}
          onClick={() => onPageChange(totalPages)}
        >
          {totalPages}
        </Button>
      )}

      <Button
        variant="outline"
        size="icon"
        className="h-8 w-8"
        onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
        disabled={currentPage === totalPages}
      >
        <ChevronRight className="h-4 w-4" />
      </Button>
    </div>
  )
}
