import { Badge } from "@/components/ui/badge"

type Role = "Employee" | "Intern" | string

const roleStyles: Record<string, string> = {
  Employee: "bg-purple-50 text-purple-700 dark:bg-purple-950 dark:text-purple-300",
  Intern: "bg-orange-50 text-orange-700 dark:bg-orange-950 dark:text-orange-300",
}

interface RoleBadgeProps {
  role: Role
  className?: string
}

export function RoleBadge({ role, className = "" }: RoleBadgeProps) {
  return (
    <Badge variant="outline" className={`border-none ${roleStyles[role] ?? "bg-muted text-muted-foreground"} ${className}`}>
      {role}
    </Badge>
  )
}
