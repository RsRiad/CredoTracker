"use client"

import { useState, useEffect } from "react"
import type { ApiMember } from "@/lib/types"

export function useTaskMembers(open: boolean) {
  const [members, setMembers] = useState<ApiMember[]>([])

  useEffect(() => {
    if (!open) return
    fetch("/api/tasks/members")
      .then((res) => res.json())
      .then((data) => setMembers(data.members || []))
      .catch((err) => console.error("Failed to load members:", err))
  }, [open])

  return members
}
