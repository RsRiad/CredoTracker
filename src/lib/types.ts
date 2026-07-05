export interface ApiIntern {
  id: string
  name: string
  email: string
  role: string
  startDate: string
  endDate: string
  status: "active" | "away" | "inactive"
  activityScore: "High" | "Medium" | "Low"
  dailyActivity: boolean[]
  technologies: string[]
  phone: string
  avatar: string
  weeklyActiveSeconds: number
  activityLogs: {
    time: string
    action: "Login" | "Logout"
    ip: string
  }[]
}

export interface ApiEmployee {
  id: string
  name: string
  email: string
  role: string
  team: "Frontend" | "Backend" | "Full Stack" | "DevOps" | "Mobile"
  status: "active" | "away" | "inactive"
  progress: number
  joined: string
  avatar: string
  tasksCompleted: number
  activeProjects: number
  technologies: string[]
  phone: string
}

export interface TaskFeedback {
  id: string
  taskId: string
  authorId: string
  authorName: string
  authorAvatar: string
  content: string
  createdAt: string
  attachmentUrl?: string
}

export interface ApiTask {
  id: string
  title: string
  description: string
  assignedTo: string
  assignedToId: string
  role: "Employee" | "Intern"
  avatar: string
  deadline: string
  status: "pending" | "in-progress" | "completed" | "missed" | "under-review"
  priority: "High" | "Medium" | "Low"
  notes?: string
  reportTo?: string
  reportToId?: string
  feedback?: TaskFeedback[]
}

export interface ApiMember {
  id: string
  name: string
  role: "Employee" | "Intern"
  avatar: string
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  totalPages: number
}

