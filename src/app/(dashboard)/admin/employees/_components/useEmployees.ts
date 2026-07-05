"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import useSWR from "swr"
import type { Employee } from "@/lib/employees"
import { createClient } from "@/lib/supabase/browser"

interface EmployeesResponse {
  data: Employee[]
  totalPages: number
  total: number
  page: number
}

export function useEmployees() {
  const [itemsPerPage, setItemsPerPage] = useState(6)
  const [query, setQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [currentPage, setCurrentPage] = useState(1)

  // Build the SWR key from all filter/pagination state
  const params = new URLSearchParams({
    page: currentPage.toString(),
    limit: itemsPerPage.toString(),
  })
  if (query) params.append("search", query)
  if (statusFilter !== "all") params.append("status", statusFilter)

  const swrKey = `/api/employees?${params}`

  const { data: response, error: swrError, isLoading: loading, mutate } = useSWR<EmployeesResponse>(
    swrKey,
    { revalidateOnFocus: false }
  )

  const employees = response?.data || []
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
      .channel("employees-realtime-changes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "profiles" },
        () => mutateRef.current()
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "employees" },
        () => mutateRef.current()
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [])

  const refresh = useCallback(async () => {
    await mutate()
  }, [mutate])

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
    await mutate()
  }, [mutate])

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
    await mutate()
    return updated
  }, [mutate])

  const deleteEmployee = useCallback(async (id: string) => {
    const res = await fetch(`/api/employees/${id}`, { method: "DELETE" })
    if (!res.ok) {
      const err = await res.json()
      throw new Error(err.error || "Failed to delete employee")
    }
    await mutate()
  }, [mutate])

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
