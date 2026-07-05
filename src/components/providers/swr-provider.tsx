"use client"

import { SWRConfig } from "swr"

/**
 * Global fetcher for SWR — handles JSON parsing and error throwing.
 */
async function fetcher<T>(url: string): Promise<T> {
  const res = await fetch(url)
  if (!res.ok) {
    const error = new Error("An error occurred while fetching data.")
    try {
      const data = await res.json()
      error.message = data.error || error.message
    } catch {}
    throw error
  }
  return res.json()
}

/**
 * SWR Provider with global configuration.
 * - 30s deduplication interval (prevents duplicate requests within 30s)
 * - Revalidate on focus (refresh data when user returns to tab)
 * - Keep previous data while revalidating (instant page navigation)
 */
export function SWRProvider({ children }: { children: React.ReactNode }) {
  return (
    <SWRConfig
      value={{
        fetcher,
        dedupingInterval: 30000,       // 30s — don't refetch same key within 30s
        revalidateOnFocus: true,        // Refresh when user returns to tab
        revalidateOnReconnect: true,    // Refresh on network reconnect
        keepPreviousData: true,         // Show stale data while revalidating
        errorRetryCount: 2,             // Retry failed requests 2 times
      }}
    >
      {children}
    </SWRConfig>
  )
}
