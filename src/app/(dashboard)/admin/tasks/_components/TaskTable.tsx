"use client"

import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Edit, Trash2 } from "lucide-react"
import { Task, statusStyles, priorityStyles, formatDeadline } from "@/lib/tasks"
import { RoleBadge } from "@/components/widgets/RoleBadge"

interface TaskTableProps {
  tasks: Task[]
  currentPage: number
  itemsPerPage: number
  onEdit: (task: Task) => void
  onDelete: (task: Task) => void
}

export function TaskTable({ tasks, currentPage, itemsPerPage, onEdit, onDelete }: TaskTableProps) {
  return (
    <div className="hidden md:block">
      <Table>
        <TableHeader>
          <TableRow className="border-b border-border">
            <TableHead className="w-12">#</TableHead>
            <TableHead>Task Title</TableHead>
            {/* <TableHead className="w-[180px]">Description</TableHead> */}
            <TableHead>Assigned To</TableHead>
            <TableHead>Report To</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Priority</TableHead>
            <TableHead>Deadline</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {tasks.map((task, index) => (
            <TableRow key={task.id} className="border-b border-border hover:bg-muted/50 transition-colors">
              <TableCell className="py-4 text-muted-foreground">
                {(currentPage - 1) * itemsPerPage + index + 1}
              </TableCell>
              <TableCell className="py-4 font-medium max-w-[200px] truncate">{task.title}</TableCell>
              {/* <TableCell className="py-4 max-w-[180px] text-sm text-muted-foreground truncate">
                {task.description}
              </TableCell> */}
              <TableCell className="py-4">
                <div className="flex items-center gap-3">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={task.avatar} alt={task.assignedTo} />
                    <AvatarFallback>{task.assignedTo.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <span className="font-medium">{task.assignedTo}</span>
                </div>
              </TableCell>
              <TableCell className="py-4">
                <span className="text-sm font-medium text-muted-foreground">{task.reportTo || "—"}</span>
              </TableCell>
              <TableCell className="py-4">
                <RoleBadge role={task.role} />
              </TableCell>
              <TableCell className="py-4">
                <Badge variant="outline" className={`border-none ${priorityStyles[task.priority].classes}`}>
                  {task.priority}
                </Badge>
              </TableCell>
              <TableCell className="py-4 text-muted-foreground">
                <div className="flex items-center gap-1">
                  {task.status === "missed" && <span className="text-red-500">⚠</span>}
                  {formatDeadline(task.deadline)}
                </div>
              </TableCell>
              <TableCell className="py-4">
                <Badge variant="outline" className={`border-none ${statusStyles[task.status].classes}`}>
                  {statusStyles[task.status].label}
                </Badge>
              </TableCell>
              <TableCell className="py-4 text-right">
                <div className="flex items-center justify-end gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-primary hover:bg-primary/10 hover:text-primary"
                    onClick={() => onEdit(task)}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
                    onClick={() => onDelete(task)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
