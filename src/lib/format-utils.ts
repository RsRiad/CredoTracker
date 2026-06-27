export function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

export function formatDateRange(startIso: string, endIso: string) {
  return `${formatDate(startIso)} — ${formatDate(endIso)}`
}

export function getDotColor(status: string) {
  if (status === "active") return "bg-emerald-500"
  if (status === "away") return "bg-amber-500"
  return "bg-slate-300 dark:bg-slate-600"
}

export function scoreBadgeClass(score: "High" | "Medium" | "Low") {
  if (score === "High") return "bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400"
  if (score === "Medium") return "bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400"
  return "bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400"
}
