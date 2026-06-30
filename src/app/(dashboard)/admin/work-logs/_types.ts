import { WORK_TYPES, WorkTypeCategory } from "@/components/work-log/TodayLogForm";

// ─── Data Interfaces ─────────────────────────────────────────────────

export interface AdminWorkLog {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  userRole: string;
  userTeam: string;
  date: string;
  timestamp: string;
  workType: string;
  description: string;
  output: string;
  companyBenefit: string;
  attachmentUrl?: string;
  isEditable: boolean;
}

export interface MissingMember {
  id: string;
  userName: string;
  role: string;
  avatar: string;
  team: string;
  missedToday: boolean;
  missedThisWeek: number;
  missedThisMonth: number;
  consecutiveMissed: number;
}

// ─── Active Tab Union ────────────────────────────────────────────────

export type AdminTab = "overview" | "feed" | "missing" | "export" | "analytics";

// ─── Shared Helpers ──────────────────────────────────────────────────

/** Match a work-type value/label to its WORK_TYPES entry (falls back to "Other"). */
export const getTypeTag = (typeVal: string) => {
  const matched = WORK_TYPES.find(
    (w: WorkTypeCategory) => w.value === typeVal || w.label === typeVal,
  );
  return matched || WORK_TYPES[WORK_TYPES.length - 1];
};

/** Return Tailwind classes for a user-role badge. */
export const getRoleBadge = (userRole: string) => {
  if (userRole === "employee")
    return "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/20 dark:text-blue-400";
  if (userRole === "intern")
    return "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/20 dark:text-amber-400";
  return "bg-slate-50 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-200";
};
