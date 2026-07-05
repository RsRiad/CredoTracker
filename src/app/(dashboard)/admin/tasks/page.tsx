"use client"

import * as React from "react"
import useSWR from "swr"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import { Task } from "@/lib/tasks"
import { TaskFilters, TaskTable, TaskCards, CreateTaskSheet, EditTaskSheet, DeleteConfirmDialog } from "./_components"
import { Pagination } from "@/components/widgets/Pagination"
import { SkeletonTable } from "@/components/widgets/Skeletons"
import { toast } from "sonner"

const ITEMS_PER_PAGE = 8

export default function AdminTasks() {
  const { data: tasksResponse, error: fetchError, isLoading: loading, mutate } = useSWR<{ data: Task[] }>(
    "/api/tasks",
    { revalidateOnFocus: false }
  )
  const tasks = tasksResponse?.data || []
  const error = fetchError?.message || ""
  const [sheetOpen, setSheetOpen] = React.useState(false)
  const [editSheetOpen, setEditSheetOpen] = React.useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = React.useState(false)
  const [selectedTask, setSelectedTask] = React.useState<Task | null>(null)
  const [activeTab, setActiveTab] = React.useState("all")
  const [currentPage, setCurrentPage] = React.useState(1)

  const filteredTasks = React.useMemo(() => {
    if (activeTab === "all") return tasks
    return tasks.filter((t) => t.status === activeTab)
  }, [activeTab, tasks])

  const totalPages = Math.ceil(filteredTasks.length / ITEMS_PER_PAGE)
  const paginatedTasks = filteredTasks.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  )

  const counts = React.useMemo(() => ({
    all: tasks.length,
    pending: tasks.filter((t) => t.status === "pending").length,
    "in-progress": tasks.filter((t) => t.status === "in-progress").length,
    completed: tasks.filter((t) => t.status === "completed").length,
    missed: tasks.filter((t) => t.status === "missed").length,
  }), [tasks])

  const handleEdit = (task: Task) => {
    setSelectedTask(task)
    setEditSheetOpen(true)
  }

  const handleDelete = (task: Task) => {
    setSelectedTask(task)
    setDeleteDialogOpen(true)
  }

  const handleConfirmDelete = async (taskId: string) => {
    try {
      const res = await fetch(`/api/tasks/${taskId}`, { method: "DELETE" })
      if (!res.ok) throw new Error("Failed to delete task")
      // Optimistically remove from cache
      mutate(
        (current) => current ? { data: current.data.filter((t) => t.id !== taskId) } : current,
        { revalidate: false }
      )
      setSelectedTask(null)
      toast.success("Task deleted")
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete task")
    }
  }

  const handleSaveEdit = async (updatedTask: Task) => {
    try {
      const res = await fetch(`/api/tasks/${updatedTask.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedTask),
      })
      if (!res.ok) throw new Error("Failed to update task")
      const { task } = await res.json()
      mutate(
        (current) => current ? { data: current.data.map((t) => (t.id === task.id ? task : t)) } : current,
        { revalidate: false }
      )
      setSelectedTask(null)
      toast.success("Task updated")
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update task")
    }
  }

  const handleCreateTask = async (newTask: Omit<Task, "id"> & { assignedToId?: string }) => {
    try {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newTask),
      })
      if (!res.ok) throw new Error("Failed to create task")
      const { task } = await res.json()
      mutate(
        (current) => current ? { data: [task, ...current.data] } : { data: [task] },
        { revalidate: false }
      )
      toast.success("Task created")
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to create task")
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-semibold tracking-tight">Tasks</h1>
        <Button
          onClick={() => setSheetOpen(true)}
          className="bg-primary text-primary-foreground hover:bg-primary/90"
        >
          <Plus className="mr-2 h-4 w-4" /> Create Task
        </Button>
      </div>

      <TaskFilters
        activeTab={activeTab}
        counts={counts}
        onTabChange={(tab) => {
          setActiveTab(tab)
          setCurrentPage(1)
        }}
      />

      {loading ? (
        <SkeletonTable />
      ) : error ? (
        <div className="flex flex-col items-center justify-center py-12 gap-4">
          <p className="text-destructive">{error}</p>
          <Button onClick={() => mutate()}>Retry</Button>
        </div>
      ) : (
        <div className="rounded-xl border bg-card shadow-sm">
          <TaskTable
            tasks={paginatedTasks}
            currentPage={currentPage}
            itemsPerPage={ITEMS_PER_PAGE}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
          <TaskCards
            tasks={paginatedTasks}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
          <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
        </div>
      )}

      <CreateTaskSheet open={sheetOpen} onOpenChange={setSheetOpen} onCreateTask={handleCreateTask} />
      <EditTaskSheet open={editSheetOpen} onOpenChange={setEditSheetOpen} task={selectedTask} onSave={handleSaveEdit} />
      <DeleteConfirmDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen} task={selectedTask} onConfirm={handleConfirmDelete} />
    </div>
  )
}
