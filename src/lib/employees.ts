export type EmployeeStatus = "active" | "away" | "inactive"

export type Team = "Frontend" | "Backend" | "Full Stack" | "DevOps" | "Mobile"

export interface Employee {
  id: string
  name: string
  email: string
  role: string
  team: Team
  status: EmployeeStatus
  /** Quarterly performance / onboarding progress, 0–100 */
  progress: number
  /** ISO date string for the join date */
  joined: string
  avatar: string
  tasksCompleted: number
  activeProjects: number
  technologies: string[]
  phone: string
}


export const statusStyles: Record<
  EmployeeStatus,
  { label: string; dot: string; classes: string }
> = {
  active: {
    label: "Active",
    dot: "bg-emerald-500",
    classes:
      "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-900",
  },
  away: {
    label: "Away",
    dot: "bg-amber-500",
    classes:
      "bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-900",
  },
  inactive: {
    label: "Inactive",
    dot: "bg-zinc-400",
    classes:
      "bg-zinc-100 text-zinc-600 border-zinc-200 hover:bg-zinc-200 dark:bg-zinc-800/50 dark:text-zinc-400 dark:border-zinc-700",
  },
}

export const teams: Team[] = [
  "Frontend",
  "Backend",
  "Full Stack",
  "DevOps",
  "Mobile",
]

export const statuses: EmployeeStatus[] = ["active", "away", "inactive"]

/** Formats an ISO date as e.g. "Mar 2023". */
export function formatJoined(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  })
}
