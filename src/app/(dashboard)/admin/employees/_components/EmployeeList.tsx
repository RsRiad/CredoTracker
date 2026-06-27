"use client"

import { useState } from "react"
import { useEmployees } from "./useEmployees"
import type { Employee } from "@/lib/employees"
import type { Task } from "@/lib/tasks"
import { EmployeeCard } from "./EmployeeCard"
import { EmployeeProfilePanel } from "./EmployeeProfilePanel"
import { SearchFilter } from "@/components/widgets/SearchFilter"
import { Pagination } from "@/components/widgets/Pagination"
import { SlidePanel } from "@/components/widgets/SlidePanel"
import { Button } from "@/components/ui/button"
import { SkeletonCard } from "@/components/widgets/Skeletons"
import { AddEmployeeSheet } from "./AddEmployeeSheet"
import { DeleteEmployeeDialog } from "./DeleteEmployeeDialog"
import { CreateTaskSheet } from "../../tasks/_components/CreateTaskSheet"
import { toast } from "sonner"
import { Plus } from "lucide-react"

export function EmployeeList() {
  const {
    employees,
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
    addEmployee,
    editEmployee,
    deleteEmployee,
  } = useEmployees()

  const [selectedEmp, setSelectedEmp] = useState<Employee | null>(null)
  const [addSheetOpen, setAddSheetOpen] = useState(false)
  const [editEmp, setEditEmp] = useState<Employee | null>(null)
  const [editSheetOpen, setEditSheetOpen] = useState(false)
  const [deleteEmp, setDeleteEmp] = useState<Employee | null>(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [assignTaskEmp, setAssignTaskEmp] = useState<Employee | null>(null)
  const [assignTaskOpen, setAssignTaskOpen] = useState(false)

  const handleAdd = async (emp: Employee) => {
    try {
      await addEmployee(emp)
      setAddSheetOpen(false)
      toast.success("Employee created")
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to create employee")
    }
  }

  const handleEdit = async (emp: Employee) => {
    try {
      const updated = await editEmployee(emp)
      setSelectedEmp(updated)
      setEditSheetOpen(false)
      toast.success("Employee updated")
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update employee")
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await deleteEmployee(id)
      setSelectedEmp(null)
      setDeleteDialogOpen(false)
      toast.success("Employee deleted")
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete employee")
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
      setAssignTaskEmp(null)
      toast.success("Task assigned")
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to create task")
    }
  }

  return (
    <>
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <h1 className="text-2xl font-semibold tracking-tight">Employees</h1>
          <Button
            onClick={() => setAddSheetOpen(true)}
            className="bg-primary text-primary-foreground hover:bg-primary/90"
          >
            <Plus className="mr-2 h-4 w-4" /> Add Employee
          </Button>
        </div>

        <SearchFilter
          placeholder="Search employees..."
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
            {employees.map((emp) => (
              <EmployeeCard
                key={emp.id}
                employee={emp}
                onView={(e) => setSelectedEmp(e)}
                onAssignTask={(e) => {
                  setAssignTaskEmp(e)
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
        open={!!selectedEmp}
        onClose={() => setSelectedEmp(null)}
        title="Employee Profile"
      >
        {selectedEmp && (
          <EmployeeProfilePanel
            employee={selectedEmp}
            onEdit={(emp) => {
              setEditEmp(emp)
              setEditSheetOpen(true)
            }}
            onDelete={(emp) => {
              setDeleteEmp(emp)
              setDeleteDialogOpen(true)
            }}
          />
        )}
      </SlidePanel>

      <AddEmployeeSheet
        open={addSheetOpen}
        onOpenChange={setAddSheetOpen}
        onSave={handleAdd}
      />

      <AddEmployeeSheet
        open={editSheetOpen}
        onOpenChange={setEditSheetOpen}
        onSave={handleEdit}
        editEmp={editEmp}
      />

      <DeleteEmployeeDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        employee={deleteEmp}
        onConfirm={(id) => handleDelete(id)}
      />

      <CreateTaskSheet
        open={assignTaskOpen}
        onOpenChange={(open) => { setAssignTaskOpen(open); if (!open) setAssignTaskEmp(null) }}
        onCreateTask={handleCreateTask}
        defaultAssignee={assignTaskEmp?.name}
      />
    </>
  )
}
