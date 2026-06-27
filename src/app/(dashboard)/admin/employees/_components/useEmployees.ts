"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import type { Employee } from "@/lib/employees"
import { createClient } from "@/lib/supabase/browser"

export function useEmployees() {
  const [employees, setEmployees] = useState<Employee[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [itemsPerPage, setItemsPerPage] = useState(6)
  const [totalPages, setTotalPages] = useState(1)
  const [query, setQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [currentPage, setCurrentPage] = useState(1)

  const refresh = useCallback(async (showLoading = true) => {
    try {
      if (showLoading) setLoading(true)
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: itemsPerPage.toString(),
      })
      if (query) params.append("search", query)
      if (statusFilter !== "all") params.append("status", statusFilter)

      const res = await fetch(`/api/employees?${params}`)
      if (!res.ok) throw new Error("Failed to fetch employees")
      const data = await res.json()
      setEmployees(data.data || [])
      setTotalPages(data.totalPages || 1)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load employees")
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
      .channel("employees-realtime-changes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "profiles" },
        () => refreshRef.current(false)
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "employees" },
        () => refreshRef.current(false)
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [])

  const addEmployee = useCallback(async (emp: Employee) => {
    const res = await fetch("/api/employees", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(emp),
    })
    if (!res.ok) {
      const err = await res.json()
      throw new Error(err.error || "Failed to create employee")
    }
    await refresh(false)
  }, [refresh])

  const editEmployee = useCallback(async (emp: Employee) => {
    const res = await fetch(`/api/employees/${emp.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(emp),
    })
    if (!res.ok) {
      const err = await res.json()
      throw new Error(err.error || "Failed to update employee")
    }
    const { employee: updated } = await res.json()
    setEmployees((prev) => prev.map((e) => (e.id === updated.id ? updated : e)))
    return updated
  }, [])

  const deleteEmployee = useCallback(async (id: string) => {
    const res = await fetch(`/api/employees/${id}`, { method: "DELETE" })
    if (!res.ok) {
      const err = await res.json()
      throw new Error(err.error || "Failed to delete employee")
    }
    setEmployees((prev) => prev.filter((e) => e.id !== id))
  }, [])

  return {
    employees,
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
    addEmployee,
    editEmployee,
    deleteEmployee,
  }
}
