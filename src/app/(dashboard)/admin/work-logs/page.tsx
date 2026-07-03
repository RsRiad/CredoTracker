"use client";

import { useAuth } from "@/components/providers/auth-provider";
import {
  Award,
  Users,
  AlertTriangle,
  Download,
  BarChart3,
} from "lucide-react";
import { SkeletonWorkLogsAdmin } from "@/components/widgets/Skeletons";
import { useAdminWorkLogs } from "./_hooks/use-admin-work-logs";
import type { AdminTab } from "./_types";
import { OverviewTab } from "./_components/OverviewTab";
import { FeedTab } from "./_components/FeedTab";
import { MissingTab } from "./_components/MissingTab";
import { ExportTab } from "./_components/ExportTab";
import { AnalyticsTab } from "./_components/AnalyticsTab";

// ─── Tab Config ──────────────────────────────────────────────────────

const TABS: { key: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { key: "overview", label: "Overview & Badges", icon: Award },
  { key: "feed", label: "All Logs Feed", icon: Users },
  { key: "missing", label: "Missing Submissions", icon: AlertTriangle },
  { key: "export", label: "Export Reports", icon: Download },
  { key: "analytics", label: "Team Analytics", icon: BarChart3 },
];

// ─── Page Component ──────────────────────────────────────────────────

export default function AdminWorkLogsPage() {
  const { profile, loading } = useAuth();
  const data = useAdminWorkLogs();

  if (loading || (profile?.role === "admin" && data.loadingData)) {
    return <SkeletonWorkLogsAdmin />;
  }

  if (!profile || profile.role !== "admin") {
    return (
      <div className="flex items-center justify-center py-20">
        <p className="text-destructive text-sm font-semibold">
          Access Denied. Administrator credentials required.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-border/55 pb-2">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Admin Work Logs Console
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Monitor daily Worklogs and generate reports
          </p>
        </div>

        {/* Tab switcher */}
        <div className="flex items-center gap-1.5 bg-card border border-border p-1 rounded-xl overflow-x-auto max-w-full scrollbar-hide">
          {TABS.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => data.setActiveTab(key)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium transition-all cursor-pointer whitespace-nowrap ${
                data.activeTab === key
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon className="size-4" />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      {data.activeTab === "overview" && (
        <OverviewTab stats={data.overview} />
      )}

      {data.activeTab === "feed" && (
        <FeedTab
          filteredLogs={data.filteredLogs}
          searchQuery={data.searchQuery}
          onSearchChange={data.setSearchQuery}
          selectedTeam={data.selectedTeam}
          onTeamChange={data.setSelectedTeam}
          selectedType={data.selectedType}
          onTypeChange={data.setSelectedType}
          onEditLog={data.handleEditLog}
          onDeleteLog={data.handleDeleteLog}
        />
      )}

      {data.activeTab === "missing" && (
        <MissingTab missingList={data.missingList} />
      )}

      {data.activeTab === "export" && (
        <ExportTab
          exportScope={data.exportScope}
          onScopeChange={data.setExportScope}
          exportEmployeeId={data.exportEmployeeId}
          onEmployeeIdChange={data.setExportEmployeeId}
          exportDept={data.exportDept}
          onDeptChange={data.setExportDept}
          exportStartDate={data.exportStartDate}
          onStartDateChange={data.setExportStartDate}
          exportEndDate={data.exportEndDate}
          onEndDateChange={data.setExportEndDate}
          exportFormat={data.exportFormat}
          onFormatChange={data.setExportFormat}
          onSubmit={data.handleExportSubmit}
        />
      )}

      {data.activeTab === "analytics" && (
        <AnalyticsTab
          teamParticipationData={data.teamParticipationData}
          categoryBreakdownData={data.categoryBreakdownData}
        />
      )}
    </div>
  );
}
