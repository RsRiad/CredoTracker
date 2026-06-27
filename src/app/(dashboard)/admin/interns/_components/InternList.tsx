"use client"

import { useState } from "react"
import { useInterns } from "./useInterns"
import type { Intern } from "@/lib/interns"
import { InternCard } from "./InternCard"
import { InternProfilePanel } from "./InternProfilePanel"
import { SearchFilter } from "@/components/widgets/SearchFilter"
import { Pagination } from "@/components/widgets/Pagination"
import { SlidePanel } from "@/components/widgets/SlidePanel"
import { Button } from "@/components/ui/button"
import { SkeletonCard } from "@/components/widgets/Skeletons"
import { AddInternSheet } from "./AddInternSheet"
import { DeleteInternDialog } from "./DeleteInternDialog"
import { CreateTaskSheet } from "../../tasks/_components/CreateTaskSheet"
import type { Task } from "@/lib/tasks"
import { toast } from "sonner"
import { Plus } from "lucide-react"

export function InternList() {
  const {
    interns,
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
    addIntern,
    editIntern,
    deleteIntern,
    selectedIntern,
    setSelectedIntern,
    detailLoading,
  } = useInterns()

  const [addSheetOpen, setAddSheetOpen] = useState(false)
  const [editInternTarget, setEditInternTarget] = useState<Intern | null>(null)
  const [editSheetOpen, setEditSheetOpen] = useState(false)
  const [deleteInternTarget, setDeleteInternTarget] = useState<Intern | null>(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [assignTaskIntern, setAssignTaskIntern] = useState<Intern | null>(null)
  const [assignTaskOpen, setAssignTaskOpen] = useState(false)

  const handleAdd = async (intern: Intern) => {
    try {
      await addIntern(intern)
      setAddSheetOpen(false)
      toast.success("Intern created")
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to create intern")
    }
  }

  const handleEdit = async (intern: Intern) => {
    try {
      await editIntern(intern)
      setEditSheetOpen(false)
      toast.success("Intern updated")
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update intern")
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await deleteIntern(id)
      setDeleteDialogOpen(false)
      toast.success("Intern deleted")
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete intern")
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
      setAssignTaskOpen(false)
      setAssignTaskIntern(null)
      toast.success("Task assigned")
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to create task")
    }
  }

  return (
    <>
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <h1 className="text-2xl font-semibold tracking-tight">Interns</h1>
          <Button
            onClick={() => setAddSheetOpen(true)}
            className="bg-primary text-primary-foreground hover:bg-primary/90"
          >
            <Plus className="mr-2 h-4 w-4" /> Add Intern
          </Button>
        </div>

        <SearchFilter
          placeholder="Search interns..."
          query={query}
          onQueryChange={setQuery}
          statusFilter={statusFilter}
          onStatusChange={setStatusFilter}
        />

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array.from({ length: 6 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-12 gap-4">
            <p className="text-destructive">{error}</p>
            <Button onClick={() => refresh()}>Retry</Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {interns.map((intern) => (
              <InternCard
                key={intern.id}
                intern={intern}
                onView={(i) => {
                  if (selectedIntern?.id !== i.id) setSelectedIntern(i)
                }}
                onAssignTask={(i) => {
                  setAssignTaskIntern(i)
                  setAssignTaskOpen(true)
                }}
              />
            ))}
          </div>
        )}

        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
      </div>

      <SlidePanel
        open={!!selectedIntern}
        onClose={() => setSelectedIntern(null)}
        title="Intern Profile"
        width="sm:w-[420px]"
      >
        {selectedIntern && (
          <InternProfilePanel
            intern={selectedIntern}
            detailLoading={detailLoading}
            onEdit={(intern) => {
              setEditInternTarget(intern)
              setEditSheetOpen(true)
            }}
            onDelete={(intern) => {
              setDeleteInternTarget(intern)
              setDeleteDialogOpen(true)
            }}
          />
        )}
      </SlidePanel>

      <AddInternSheet
        open={addSheetOpen}
        onOpenChange={setAddSheetOpen}
        onSave={handleAdd}
      />

      <AddInternSheet
        open={editSheetOpen}
        onOpenChange={setEditSheetOpen}
        onSave={handleEdit}
        editIntern={editInternTarget ?? undefined}
      />

      <DeleteInternDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        intern={deleteInternTarget}
        onConfirm={(id) => handleDelete(id)}
      />

      <CreateTaskSheet
        open={assignTaskOpen}
        onOpenChange={(open) => { setAssignTaskOpen(open); if (!open) setAssignTaskIntern(null) }}
        onCreateTask={handleCreateTask}
        defaultAssignee={assignTaskIntern?.name}
      />
    </>
  )
}
