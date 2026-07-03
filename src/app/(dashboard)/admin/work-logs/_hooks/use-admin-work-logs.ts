"use client";

import { useState, useEffect, useCallback } from "react";
import { toast } from "sonner";
import { WorkLogSubmitData } from "@/components/work-log/TodayLogForm";
import {
  AdminWorkLog,
  MissingMember,
  AdminTab,
  getTypeTag,
} from "../_types";

// ─── Badge / Champion Data ───────────────────────────────────────────

export interface BadgeChampion {
  name: string;
  initials: string;
  avatar: string;
  role: string;
}

export interface OverviewStats {
  totalLogsMonth: number;
  submissionRate: number;
  missingTodayCount: number;
  maxStreak: number;
  activeLogger: BadgeChampion & { logCount: number };
  streakChampion: BadgeChampion & { streakDays: number };
  consistencyChampion: BadgeChampion & { score: number };
}

// ─── Chart Data ──────────────────────────────────────────────────────

export interface ParticipationPoint {
  day: string;
  rate: number;
}

export interface CategoryPoint {
  name: string;
  count: number;
  color: string;
}

// ─── Hook Return Type ────────────────────────────────────────────────

export interface UseAdminWorkLogsReturn {
  // Loading / auth
  loadingData: boolean;

  // Tab
  activeTab: AdminTab;
  setActiveTab: (tab: AdminTab) => void;

  // Overview
  overview: OverviewStats;

  // Feed
  filteredLogs: AdminWorkLog[];
  searchQuery: string;
  setSearchQuery: (v: string) => void;
  selectedTeam: string;
  setSelectedTeam: (v: string) => void;
  selectedType: string;
  setSelectedType: (v: string) => void;

  // Missing
  missingList: MissingMember[];

  // Export
  exportScope: "employee" | "department" | "organization";
  setExportScope: (v: "employee" | "department" | "organization") => void;
  exportEmployeeId: string;
  setExportEmployeeId: (v: string) => void;
  exportDept: string;
  setExportDept: (v: string) => void;
  exportStartDate: string;
  setExportStartDate: (v: string) => void;
  exportEndDate: string;
  setExportEndDate: (v: string) => void;
  exportFormat: "xlsx" | "csv";
  setExportFormat: (v: "xlsx" | "csv") => void;
  handleExportSubmit: (e: React.FormEvent) => void;

  // Analytics
  teamParticipationData: ParticipationPoint[];
  categoryBreakdownData: CategoryPoint[];

  // Edit & Delete
  handleEditLog: (logId: string, data: WorkLogSubmitData) => Promise<void>;
  handleDeleteLog: (logId: string) => Promise<void>;
}

// ─── Hook Implementation ─────────────────────────────────────────────

export function useAdminWorkLogs(): UseAdminWorkLogsReturn {
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");

  // Database loaded states
  const [logsList, setLogsList] = useState<AdminWorkLog[]>([]);
  const [missingList, setMissingList] = useState<MissingMember[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  // Filter states
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTeam, setSelectedTeam] = useState("All");
  const [selectedType, setSelectedType] = useState("All");

  // Export states
  const [exportScope, setExportScope] = useState<
    "employee" | "department" | "organization"
  >("organization");
  const [exportEmployeeId, setExportEmployeeId] = useState("");
  const [exportDept, setExportDept] = useState("All");
  const [exportStartDate, setExportStartDate] = useState("2026-06-01");
  const [exportEndDate, setExportEndDate] = useState("2026-06-30");
  const [exportFormat, setExportFormat] = useState<"xlsx" | "csv">("xlsx");

  // ── Fetch admin logs and missing trackers on mount ─────────────────
  useEffect(() => {
    let active = true;
    const fetchAdminData = async () => {
      try {
        const [logsRes, missingRes] = await Promise.all([
          fetch("/api/work-logs"),
          fetch("/api/work-logs/missing"),
        ]);

        if (!active) return;

        if (logsRes.ok) {
          const logsData = await logsRes.json();
          setLogsList(logsData.data || []);
        }
        if (missingRes.ok) {
          const missingData = await missingRes.json();
          setMissingList(missingData.data || []);
        }
      } catch (err) {
        console.error("Admin data loading failed:", err);
      } finally {
        if (active) setLoadingData(false);
      }
    };

    fetchAdminData();
    return () => {
      active = false;
    };
  }, []);

  const refreshAdminData = useCallback(async () => {
    try {
      const [logsRes, missingRes] = await Promise.all([
        fetch("/api/work-logs"),
        fetch("/api/work-logs/missing"),
      ]);

      if (logsRes.ok) {
        const logsData = await logsRes.json();
        setLogsList(logsData.data || []);
      }
      if (missingRes.ok) {
        const missingData = await missingRes.json();
        setMissingList(missingData.data || []);
      }
    } catch (err) {
      console.error("Admin data loading failed:", err);
    }
  }, []);

  const handleEditLog = useCallback(async (logId: string, data: WorkLogSubmitData) => {
    try {
      const res = await fetch(`/api/work-logs/${logId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "Failed to update work log");
      }

      toast.success("Work log updated successfully!");
      await refreshAdminData();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to update log. Please try again.";
      toast.error(message);
      throw err;
    }
  }, [refreshAdminData]);

  const handleDeleteLog = useCallback(async (logId: string) => {
    try {
      const res = await fetch(`/api/work-logs/${logId}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "Failed to delete work log");
      }

      toast.success("Work log deleted successfully!");
      await refreshAdminData();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to delete log. Please try again.";
      toast.error(message);
      throw err;
    }
  }, [refreshAdminData]);

  // ── Derived: Overview stats ────────────────────────────────────────

  const totalLogsMonth = logsList.length;
  const missingTodayCount = missingList.filter((m) => m.missedToday).length;
  const totalMembers = missingList.length;
  const submittedTodayCount = Math.max(totalMembers - missingTodayCount, 0);
  const submissionRate =
    totalMembers > 0
      ? Math.round((submittedTodayCount / totalMembers) * 100)
      : 100;

  // 1. Most Active Logger
  const logCountsByUser = new Map<string, number>();
  logsList.forEach((log) => {
    logCountsByUser.set(log.userId, (logCountsByUser.get(log.userId) || 0) + 1);
  });

  let maxLogsCount = 0;
  let activeLoggerName = "No Logs Yet";
  let activeLoggerInitials = "N/A";
  let activeLoggerAvatar = "";
  let activeLoggerRole = "Employee";

  logCountsByUser.forEach((count, userId) => {
    if (count > maxLogsCount) {
      maxLogsCount = count;
      const log = logsList.find((l) => l.userId === userId);
      if (log) {
        activeLoggerName = log.userName;
        activeLoggerInitials = log.userName.substring(0, 2).toUpperCase();
        activeLoggerAvatar = log.userAvatar || "";
        activeLoggerRole = log.userRole;
      }
    }
  });

  // 2. Longest Streak
  const logsByUser = new Map<string, Set<string>>();
  logsList.forEach((log) => {
    if (!logsByUser.has(log.userId)) {
      logsByUser.set(log.userId, new Set());
    }
    logsByUser.get(log.userId)!.add(log.date);
  });

  let maxStreak = 0;
  let streakChampionName = "No Logs Yet";
  let streakChampionInitials = "N/A";
  let streakChampionAvatar = "";

  logsByUser.forEach((datesSet, userId) => {
    let streak = 0;
    const checkDate = new Date();
    const todayStr = checkDate.toISOString().split("T")[0];

    const hasLogToday = datesSet.has(todayStr);
    if (!hasLogToday) {
      checkDate.setDate(checkDate.getDate() - 1);
    }

    let isActive = true;
    while (isActive) {
      const dateStr = checkDate.toISOString().split("T")[0];
      const day = checkDate.getDay();
      const isWeekend = day === 0 || day === 6;

      if (datesSet.has(dateStr)) {
        streak++;
      } else if (!isWeekend) {
        isActive = false;
      }
      checkDate.setDate(checkDate.getDate() - 1);
      if (streak > 365) break;
    }

    if (streak > maxStreak) {
      maxStreak = streak;
      const log = logsList.find((l) => l.userId === userId);
      if (log) {
        streakChampionName = log.userName;
        streakChampionInitials = log.userName.substring(0, 2).toUpperCase();
        streakChampionAvatar = log.userAvatar || "";
      }
    }
  });

  // 3. Consistency Champion
  let highestConsistency = 0;
  let consistencyChampionName = "No Logs Yet";
  let consistencyChampionInitials = "N/A";
  let consistencyChampionAvatar = "";
  let consistencyChampionRole = "Employee";

  missingList.forEach((m) => {
    const submitted = logsList.filter((l) => l.userId === m.id).length;
    const totalWorkingDays = m.missedThisMonth + submitted;
    const score =
      totalWorkingDays > 0
        ? Math.round((submitted / totalWorkingDays) * 100)
        : 100;

    if (score >= highestConsistency) {
      highestConsistency = score;
      consistencyChampionName = m.userName;
      consistencyChampionInitials = m.userName.substring(0, 2).toUpperCase();
      consistencyChampionAvatar = m.avatar || "";
      consistencyChampionRole = m.role;
    }
  });

  const overview: OverviewStats = {
    totalLogsMonth,
    submissionRate,
    missingTodayCount,
    maxStreak,
    activeLogger: {
      name: activeLoggerName,
      initials: activeLoggerInitials,
      avatar: activeLoggerAvatar,
      role: activeLoggerRole,
      logCount: maxLogsCount,
    },
    streakChampion: {
      name: streakChampionName,
      initials: streakChampionInitials,
      avatar: streakChampionAvatar,
      role: "",
      streakDays: maxStreak,
    },
    consistencyChampion: {
      name: consistencyChampionName,
      initials: consistencyChampionInitials,
      avatar: consistencyChampionAvatar,
      role: consistencyChampionRole,
      score: highestConsistency,
    },
  };

  // ── Derived: Filtered logs for Feed tab ────────────────────────────

  const filteredLogs = logsList.filter((log) => {
    if (selectedTeam !== "All" && log.userTeam !== selectedTeam) return false;
    if (selectedType !== "All" && log.workType !== selectedType) return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const name = log.userName.toLowerCase();
      const desc = log.description.toLowerCase();
      if (!name.includes(q) && !desc.includes(q)) return false;
    }
    return true;
  });

  // ── Export handler ─────────────────────────────────────────────────

  const handleExportSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    let url = `/api/work-logs/export?scope=${exportScope}`;
    if (exportScope === "employee" && exportEmployeeId) {
      url += `&employeeId=${exportEmployeeId}`;
    } else if (exportScope === "department" && exportDept) {
      url += `&team=${exportDept}`;
    }

    if (exportStartDate) url += `&startDate=${exportStartDate}`;
    if (exportEndDate) url += `&endDate=${exportEndDate}`;

    toast.success("Generating report. Download will begin shortly.");
    window.open(url, "_blank");
  };

  // ── Derived: Analytics chart data ──────────────────────────────────

  // Team participation — last 5 working days
  const last5DaysList: string[] = [];
  const dayCheck = new Date();
  while (last5DaysList.length < 5) {
    const dayOfWeek = dayCheck.getDay();
    if (dayOfWeek !== 0 && dayOfWeek !== 6) {
      last5DaysList.push(dayCheck.toISOString().split("T")[0]);
    }
    dayCheck.setDate(dayCheck.getDate() - 1);
  }
  last5DaysList.reverse();

  const orgUsersCount = missingList.length || 4;
  const teamParticipationData: ParticipationPoint[] = last5DaysList.map(
    (dateStr) => {
      const subCount = logsList.filter((l) => l.date === dateStr).length;
      const rate =
        orgUsersCount > 0
          ? Math.min(Math.round((subCount / orgUsersCount) * 100), 100)
          : 100;
      const dObj = new Date(dateStr);
      return {
        day: dObj.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        }),
        rate,
      };
    },
  );

  // Category breakdown
  const categoryCountsMap = new Map<string, number>();
  logsList.forEach((log) => {
    const label = getTypeTag(log.workType).label;
    categoryCountsMap.set(label, (categoryCountsMap.get(label) || 0) + 1);
  });

  const categoryBreakdownData: CategoryPoint[] = Array.from(
    categoryCountsMap.entries(),
  ).map(([name, count]) => {
    let color = "#22c55e";
    if (name === "Bug Fix") color = "#ef4444";
    else if (name === "Feature Dev") color = "#3b82f6";
    else if (name === "Research") color = "#f59e0b";
    else if (name === "Design") color = "#ec4899";
    else if (name === "Code Review") color = "#a855f7";
    else if (name === "Testing") color = "#eab308";
    else if (name === "Documentation") color = "#14b8a6";

    return { name, count, color };
  });

  if (categoryBreakdownData.length === 0) {
    categoryBreakdownData.push({
      name: "No Data",
      count: 1,
      color: "var(--muted)",
    });
  }

  // ── Return ─────────────────────────────────────────────────────────

  return {
    loadingData,
    activeTab,
    setActiveTab,
    overview,
    filteredLogs,
    searchQuery,
    setSearchQuery,
    selectedTeam,
    setSelectedTeam,
    selectedType,
    setSelectedType,
    missingList,
    exportScope,
    setExportScope,
    exportEmployeeId,
    setExportEmployeeId,
    exportDept,
    setExportDept,
    exportStartDate,
    setExportStartDate,
    exportEndDate,
    setExportEndDate,
    exportFormat,
    setExportFormat,
    handleExportSubmit,
    teamParticipationData,
    categoryBreakdownData,
    handleEditLog,
    handleDeleteLog,
  };
}
