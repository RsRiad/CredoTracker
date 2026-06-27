"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import type { Intern } from "@/lib/interns"
import { createClient } from "@/lib/supabase/browser"

export function useInterns() {
  const [interns, setInterns] = useState<Intern[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [itemsPerPage, setItemsPerPage] = useState(6)
  const [totalPages, setTotalPages] = useState(1)
  const [query, setQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [currentPage, setCurrentPage] = useState(1)
  const [selectedIntern, setSelectedIntern] = useState<Intern | null>(null)
  const [detailLoading, setDetailLoading] = useState(false)
  const loadedInternIdRef = useRef<string | null>(null)

  const refresh = useCallback(async (showLoading = true) => {
    try {
      if (showLoading) setLoading(true)
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: itemsPerPage.toString(),
      })
      if (query) params.append("search", query)
      if (statusFilter !== "all") params.append("status", statusFilter)

      const res = await fetch(`/api/interns?${params}`)
      if (!res.ok) throw new Error("Failed to fetch interns")
      const data = await res.json()
      setInterns(data.data || [])
      setTotalPages(data.totalPages || 1)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load interns")
    } finally {
      if (showLoading) setLoading(false)
    }
  }, [currentPage, query, statusFilter, itemsPerPage])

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

  useEffect(() => {
    let active = true
    Promise.resolve().then(() => {
      if (active) refresh(true)
    })
    return () => { active = false }
  }, [refresh])

  const refreshRef = useRef(refresh)
  useEffect(() => { refreshRef.current = refresh }, [refresh])

  useEffect(() => {
    const supabase = createClient()
    const channel = supabase
      .channel("interns-realtime-changes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "profiles" },
        () => refreshRef.current(false)
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "interns" },
        () => refreshRef.current(false)
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [])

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
    setInterns((prev) => [created, ...prev])
    return created
  }, [])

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
    setInterns((prev) => prev.map((i) => (i.id === updated.id ? updated : i)))
    setSelectedIntern((prev) =>
      prev && prev.id === updated.id
        ? { ...updated, activityLogs: prev.activityLogs }
        : prev
    )
    return updated
  }, [])

  const deleteIntern = useCallback(async (id: string) => {
    const res = await fetch(`/api/interns/${id}`, { method: "DELETE" })
    if (!res.ok) {
      const err = await res.json()
      throw new Error(err.error || "Failed to delete intern")
    }
    setInterns((prev) => prev.filter((i) => i.id !== id))
    setSelectedIntern(null)
  }, [])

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
