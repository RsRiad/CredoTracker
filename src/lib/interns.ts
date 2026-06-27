export type InternStatus = "active" | "away" | "inactive"

export interface ActivityLog {
  time: string
  action: "Login" | "Logout"
  ip: string
}

export interface Intern {
  id: string
  name: string
  email: string
  role: string
  startDate: string
  endDate: string
  status: InternStatus
  activityScore: "High" | "Medium" | "Low"
  dailyActivity: boolean[] // 7 elements for 7 days
  technologies: string[]
  phone: string
  avatar: string
  weeklyActiveSeconds?: number
  activityLogs: ActivityLog[]
}

