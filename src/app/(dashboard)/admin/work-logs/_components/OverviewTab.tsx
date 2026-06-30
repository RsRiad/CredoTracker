"use client";

import { Award, ClipboardList, CheckCircle2, AlertTriangle, Flame } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { StatCard } from "@/components/widgets/StatCard";
import type { OverviewStats } from "../_hooks/use-admin-work-logs";

interface OverviewTabProps {
  stats: OverviewStats;
}

export function OverviewTab({ stats }: OverviewTabProps) {
  const {
    totalLogsMonth,
    submissionRate,
    missingTodayCount,
    maxStreak,
    activeLogger,
    streakChampion,
    consistencyChampion,
  } = stats;

  return (
    <div className="space-y-6">
      {/* Main Stat Indicators */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Logs (Month)"
          value={String(totalLogsMonth)}
          change="Total submissions in system"
          icon={ClipboardList}
          iconColor="text-blue-600 dark:text-blue-400"
          iconBg="bg-blue-100/50 dark:bg-blue-900/20"
        />
        <StatCard
          title="Submission Rate"
          value={`${submissionRate}%`}
          change="Based on active members today"
          icon={CheckCircle2}
          iconColor="text-emerald-600 dark:text-emerald-400"
          iconBg="bg-emerald-100/50 dark:bg-emerald-900/20"
        />
        <StatCard
          title="Missing Today"
          value={String(missingTodayCount)}
          change="Pending end-of-day lock"
          icon={AlertTriangle}
          iconColor="text-rose-600 dark:text-rose-400"
          iconBg="bg-rose-100/50 dark:bg-rose-900/20"
        />
        <StatCard
          title="Active Stream Streak"
          value={`${maxStreak} Days`}
          change="Longest active organization run"
          icon={Flame}
          iconColor="text-amber-600 dark:text-amber-400"
          iconBg="bg-amber-100/50 dark:bg-amber-900/20"
        />
      </div>

      {/* Gamified Badges Card Container */}
      <div className="rounded-xl border border-border bg-card p-6 shadow-sm space-y-4">
        <div className="flex items-center gap-2 border-b border-border/55 pb-3">
          <Award className="size-5 text-primary" />
          <h2 className="font-semibold text-base">
            Weekly Achievement Champions
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Badge 1 — Most Active Logger */}
          <div className="border border-border/80 rounded-xl p-5 space-y-3 bg-gradient-to-br from-amber-500/5 to-transparent flex flex-col justify-between h-44 relative">
            <div className="flex items-center justify-between">
              <span className="text-[28px] select-none">🏆</span>
              <span className="text-[11px] bg-amber-50 text-amber-700 border border-amber-200 px-2.5 py-0.5 rounded-full font-medium">
                Activity King
              </span>
            </div>
            <div>
              <h3 className="font-medium text-sm text-foreground">
                Most Active Logger
              </h3>
              <p className="text-sm text-muted-foreground mt-0.5">
                Awarded to the developer logging the most details.
              </p>
            </div>
            <div className="flex items-center gap-2 border-t border-border/40 pt-2.5">
              <Avatar className="size-6">
                {activeLogger.avatar && (
                  <AvatarImage src={activeLogger.avatar} />
                )}
                <AvatarFallback className="text-xs font-semibold">
                  {activeLogger.initials}
                </AvatarFallback>
              </Avatar>
              <span className="text-sm font-medium text-foreground">
                {activeLogger.name} (
                {activeLogger.role === "employee"
                  ? "Developer"
                  : activeLogger.role}
                )
              </span>
            </div>
          </div>

          {/* Badge 2 — Longest Streak */}
          <div className="border border-border/80 rounded-xl p-5 space-y-3 bg-gradient-to-br from-rose-500/5 to-transparent flex flex-col justify-between h-44 relative">
            <div className="flex items-center justify-between">
              <span className="text-[28px] select-none">🔥</span>
              <span className="text-[11px] bg-rose-50 text-rose-700 border border-rose-200 px-2.5 py-0.5 rounded-full font-medium">
                Flame King
              </span>
            </div>
            <div>
              <h3 className="font-medium text-sm text-foreground">
                Longest Streak
              </h3>
              <p className="text-sm text-muted-foreground mt-0.5">
                Logged work logs consecutively for the longest period.
              </p>
            </div>
            <div className="flex items-center gap-2 border-t border-border/40 pt-2.5">
              <Avatar className="size-6">
                {streakChampion.avatar && (
                  <AvatarImage src={streakChampion.avatar} />
                )}
                <AvatarFallback className="text-xs font-semibold">
                  {streakChampion.initials}
                </AvatarFallback>
              </Avatar>
              <span className="text-sm font-medium text-foreground">
                {streakChampion.name} ({streakChampion.streakDays} Days)
              </span>
            </div>
          </div>

          {/* Badge 3 — Consistency Champion */}
          <div className="border border-border/80 rounded-xl p-5 space-y-3 bg-gradient-to-br from-emerald-500/5 to-transparent flex flex-col justify-between h-44 relative">
            <div className="flex items-center justify-between">
              <span className="text-[28px] select-none">⭐</span>
              <span className="text-[11px] bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-0.5 rounded-full font-medium">
                Logging Star
              </span>
            </div>
            <div>
              <h3 className="font-medium text-sm text-foreground">
                Consistency Champion
              </h3>
              <p className="text-sm text-muted-foreground mt-0.5">
                Maintained a consistency score of 98%+ this month.
              </p>
            </div>
            <div className="flex items-center gap-2 border-t border-border/40 pt-2.5">
              <Avatar className="size-6">
                {consistencyChampion.avatar && (
                  <AvatarImage src={consistencyChampion.avatar} />
                )}
                <AvatarFallback className="text-xs font-semibold">
                  {consistencyChampion.initials}
                </AvatarFallback>
              </Avatar>
              <span className="text-sm font-medium text-foreground">
                {consistencyChampion.name} (
                {consistencyChampion.role === "employee"
                  ? "Developer"
                  : consistencyChampion.role}
                )
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
