"use client";

import { Download } from "lucide-react";

interface ExportTabProps {
  exportScope: "employee" | "department" | "organization";
  onScopeChange: (v: "employee" | "department" | "organization") => void;
  exportEmployeeId: string;
  onEmployeeIdChange: (v: string) => void;
  exportDept: string;
  onDeptChange: (v: string) => void;
  exportStartDate: string;
  onStartDateChange: (v: string) => void;
  exportEndDate: string;
  onEndDateChange: (v: string) => void;
  exportFormat: "xlsx" | "csv";
  onFormatChange: (v: "xlsx" | "csv") => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function ExportTab({
  exportScope,
  onScopeChange,
  exportEmployeeId,
  onEmployeeIdChange,
  exportDept,
  onDeptChange,
  exportStartDate,
  onStartDateChange,
  exportEndDate,
  onEndDateChange,
  exportFormat,
  onFormatChange,
  onSubmit,
}: ExportTabProps) {
  return (
    <div className="rounded-xl border border-border bg-card p-6 shadow-sm space-y-6 max-w-xl mx-auto">
      <div className="border-b border-border/55 pb-3">
        <h2 className="font-medium text-base">Export Team Work Logs</h2>
        <p className="text-sm text-muted-foreground mt-0.5">
          Compile and generate report files matching the business organization
          metrics.
        </p>
      </div>

      <form onSubmit={onSubmit} className="space-y-4">
        {/* Scope Selection */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground block">
            Export Scope
          </label>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => onScopeChange("organization")}
              className={`h-9 px-3.5 rounded-xl border text-sm font-medium transition-colors cursor-pointer ${
                exportScope === "organization"
                  ? "bg-primary text-primary-foreground border-primary"
                  : "border-border bg-transparent hover:bg-muted text-muted-foreground"
              }`}
            >
              Full Org
            </button>
            <button
              type="button"
              onClick={() => onScopeChange("department")}
              className={`h-9 px-3.5 rounded-xl border text-sm font-medium transition-colors cursor-pointer ${
                exportScope === "department"
                  ? "bg-primary text-primary-foreground border-primary"
                  : "border-border bg-transparent hover:bg-muted text-muted-foreground"
              }`}
            >
              Department
            </button>
            <button
              type="button"
              onClick={() => onScopeChange("employee")}
              className={`h-9 px-3.5 rounded-xl border text-sm font-medium transition-colors cursor-pointer ${
                exportScope === "employee"
                  ? "bg-primary text-primary-foreground border-primary"
                  : "border-border bg-transparent hover:bg-muted text-muted-foreground"
              }`}
            >
              Individual
            </button>
          </div>
        </div>

        {/* Scope Specific Inputs */}
        {exportScope === "department" && (
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground block">
              Select Department
            </label>
            <select
              value={exportDept}
              onChange={(e) => onDeptChange(e.target.value)}
              className="w-full h-9 px-3 bg-background border border-input rounded-xl text-sm outline-none focus-visible:border-primary text-muted-foreground"
            >
              <option value="All">All Departments</option>
              <option value="Frontend">Frontend</option>
              <option value="Backend">Backend</option>
              <option value="DevOps">DevOps</option>
            </select>
          </div>
        )}

        {exportScope === "employee" && (
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground block">
              Search/Select Employee
            </label>
            <select
              value={exportEmployeeId}
              onChange={(e) => onEmployeeIdChange(e.target.value)}
              className="w-full h-9 px-3 bg-background border border-input rounded-xl text-sm outline-none focus-visible:border-primary text-muted-foreground"
            >
              <option value="">Choose Employee...</option>
              <option value="e-1">Rakibul Hasan</option>
              <option value="e-2">Nusrat Jahan</option>
              <option value="e-3">Hasibul Islam</option>
              <option value="e-4">Mim Akter</option>
            </select>
          </div>
        )}

        {/* Date Range Selection */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground block">
              Start Date
            </label>
            <input
              type="date"
              value={exportStartDate}
              onChange={(e) => onStartDateChange(e.target.value)}
              className="w-full h-9 px-3 bg-background border border-input rounded-xl text-sm outline-none focus-visible:border-primary text-muted-foreground"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground block">
              End Date
            </label>
            <input
              type="date"
              value={exportEndDate}
              onChange={(e) => onEndDateChange(e.target.value)}
              className="w-full h-9 px-3 bg-background border border-input rounded-xl text-sm outline-none focus-visible:border-primary text-muted-foreground"
            />
          </div>
        </div>

        {/* Format Selection */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground block">
            Download Format
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onFormatChange("xlsx")}
              className={`h-9 px-3.5 rounded-xl border text-sm font-medium transition-colors cursor-pointer ${
                exportFormat === "xlsx"
                  ? "bg-primary text-primary-foreground border-primary"
                  : "border-border bg-transparent hover:bg-muted text-muted-foreground"
              }`}
            >
              Excel Spreadsheet (.xlsx)
            </button>
            <button
              type="button"
              onClick={() => onFormatChange("csv")}
              className={`h-9 px-3.5 rounded-xl border text-sm font-medium transition-colors cursor-pointer ${
                exportFormat === "csv"
                  ? "bg-primary text-primary-foreground border-primary"
                  : "border-border bg-transparent hover:bg-muted text-muted-foreground"
              }`}
            >
              Comma Separated CSV (.csv)
            </button>
          </div>
        </div>

        {/* Submit Trigger */}
        <div className="pt-2">
          <button
            type="submit"
            className="w-full h-10 px-5 rounded-xl bg-primary hover:bg-primary/95 text-primary-foreground text-sm font-medium transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-sm"
          >
            <Download className="size-4" />
            <span>Generate &amp; Download</span>
          </button>
        </div>
      </form>
    </div>
  );
}
