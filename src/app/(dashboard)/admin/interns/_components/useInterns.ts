"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import useSWR from "swr"
import type { Intern } from "@/lib/interns"
import { createClient } from "@/lib/supabase/browser"

interface InternsResponse {
  data: Intern[]
  totalPages: number
  total: number
  page: number
}

export function useInterns() {
  const [itemsPerPage, setItemsPerPage] = useState(6)
  const [query, setQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [currentPage, setCurrentPage] = useState(1)
  const [selectedIntern, setSelectedIntern] = useState<Intern | null>(null)
  const [detailLoading, setDetailLoading] = useState(false)
  const loadedInternIdRef = useRef<string | null>(null)

  // Build the SWR key from all filter/pagination state
  const params = new URLSearchParams({
    page: currentPage.toString(),
    limit: itemsPerPage.toString(),
  })
  if (query) params.append("search", query)
  if (statusFilter !== "all") params.append("status", statusFilter)

  const swrKey = `/api/interns?${params}`

  const { data: response, error: swrError, isLoading: loading, mutate } = useSWR<InternsResponse>(
    swrKey,
    { revalidateOnFocus: false }
  )

  const interns = response?.data || []
  const totalPages = response?.totalPages || 1
  const error = swrError?.message || ""

  // Load user preferences on mount
  useEffect(() => {
    fetch("/api/settings/preferences")
      .then((r) => r.json())
      .then((data) => {
        if (data.preferences?.items_per_page) {
          setItemsPerPage(Number(data.preferences.items_per_page))
        }
      })
      .catch((err) => console.error("Failed to load preferences:", err))
  }, [])

  // Realtime subscription — trigger SWR revalidation on DB changes
  const mutateRef = useRef(mutate)
  useEffect(() => { mutateRef.current = mutate }, [mutate])

  useEffect(() => {
    const supabase = createClient()
    const channel = supabase
      .channel("interns-realtime-changes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "profiles" },
        () => mutateRef.current()
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "interns" },
        () => mutateRef.current()
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [])

  // Fetch intern details when selected
  useEffect(() => {
    if (!selectedIntern?.id) {
      loadedInternIdRef.current = null
      return
    }
    if (loadedInternIdRef.current === selectedIntern.id) return

    let active = true
    setDetailLoading(true)
    fetch(`/api/interns/${selectedIntern.id}`)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch intern details")
        return res.json()
      })
      .then((data) => {
        if (active && data.intern) {
          loadedInternIdRef.current = data.intern.id
          setSelectedIntern(data.intern)
        }
      })
      .catch((err) => console.error("Error fetching intern details:", err))
      .finally(() => {
        if (active) setDetailLoading(false)
      })

    return () => { active = false }
  }, [selectedIntern?.id])

  const refresh = useCallback(async () => {
    await mutate()
  }, [mutate])

  const addIntern = useCallback(async (intern: Intern) => {
    const res = await fetch("/api/interns", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(intern),
    })
    if (!res.ok) {
      const err = await res.json()
      throw new Error(err.error || "Failed to create intern")
    }
    const { intern: created } = await res.json()
    await mutate()
    return created
  }, [mutate])

  const editIntern = useCallback(async (intern: Intern) => {
    const res = await fetch(`/api/interns/${intern.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(intern),
    })
    if (!res.ok) {
      const err = await res.json()
      throw new Error(err.error || "Failed to update intern")
    }
    const { intern: updated } = await res.json()
    await mutate()
    setSelectedIntern((prev) =>
      prev && prev.id === updated.id
        ? { ...updated, activityLogs: prev.activityLogs }
        : prev
    )
    return updated
  }, [mutate])

  const deleteIntern = useCallback(async (id: string) => {
    const res = await fetch(`/api/interns/${id}`, { method: "DELETE" })
    if (!res.ok) {
      const err = await res.json()
      throw new Error(err.error || "Failed to delete intern")
    }
    await mutate()
    setSelectedIntern(null)
  }, [mutate])

  return {
    interns,
    loading,
    error,
    query,
    setQuery,
    statusFilter,
    setStatusFilter,
    currentPage,
    setCurrentPage,
    totalPages,
    refresh,
    addIntern,
    editIntern,
    deleteIntern,
    selectedIntern,
    setSelectedIntern,
    detailLoading,
  }
}
