import { createAdminClient } from "@/lib/supabase/admin"

export type NotificationType =
  | "task_created"
  | "task_updated"
  | "task_completed"
  | "task_missed"
  | "profile_updated"

export interface AppNotification {
  id: string
  user_id: string
  type: NotificationType
  title: string
  description: string
  read: boolean
  created_at: string
}

export async function createNotification(params: {
  userId: string
  type: NotificationType
  title: string
  description?: string
}) {
  try {
    const supabase = createAdminClient()
    const { error } = await supabase.from("notifications").insert({
      user_id: params.userId,
      type: params.type,
      title: params.title,
      description: params.description || "",
    })
    if (error) {
      console.error("Failed to create notification in DB:", error.message)
    }
  } catch (err) {
    console.error("Failed to create notification:", err)
  }
}

