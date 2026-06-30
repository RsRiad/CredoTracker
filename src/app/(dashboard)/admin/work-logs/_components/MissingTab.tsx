"use client";

import { MissingMember, getRoleBadge } from "../_types";

interface MissingTabProps {
  missingList: MissingMember[];
}

export function MissingTab({ missingList }: MissingTabProps) {
  return (
    <div className="rounded-xl border border-border bg-card p-5 shadow-sm space-y-4">
      <div className="flex items-center justify-between border-b border-border/55 pb-3">
        <h3 className="font-medium text-sm">Missing Work Logs Tracker</h3>
        <p className="text-xs text-rose-500 font-medium bg-rose-50 border border-rose-200 dark:bg-rose-950/20 dark:border-rose-900/30 px-2.5 py-1 rounded-xl">
          Automatic email warnings sent every night at midnight.
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm border-collapse">
          <thead>
            <tr className="border-b border-border text-muted-foreground font-medium select-none">
              <th className="pb-3 pr-2">Employee Name</th>
              <th className="pb-3 px-2">Role</th>
              <th className="pb-3 px-2">Department</th>
              <th className="pb-3 px-2">Missing Today</th>
              <th className="pb-3 px-2">Missed (Week)</th>
              <th className="pb-3 px-2">Missed (Month)</th>
              <th className="pb-3 pl-2">Consecutive Missed</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {missingList.map((row: MissingMember) => (
              <tr key={row.id} className="hover:bg-muted/10">
                <td className="py-3 pr-2 font-medium text-foreground">
                  {row.userName}
                </td>
                <td className="py-3 px-2">
                  <span
                    className={`inline-flex px-1.5 py-0.5 rounded-md text-xs font-medium border capitalize ${getRoleBadge(row.role)}`}
                  >
                    {row.role}
                  </span>
                </td>
                <td className="py-3 px-2 text-muted-foreground font-medium">
                  {row.team}
                </td>
                <td className="py-3 px-2">
                  {row.missedToday ? (
                    <span className="inline-flex px-1.5 py-0.5 rounded-md text-xs font-medium bg-rose-50 border border-rose-200 text-rose-600 dark:bg-rose-950/20 dark:border-rose-900/30">
                      Missing
                    </span>
                  ) : (
                    <span className="inline-flex px-1.5 py-0.5 rounded-md text-xs font-medium bg-emerald-50 border border-emerald-200 text-emerald-600 dark:bg-emerald-950/20 dark:border-emerald-900/30">
                      Submitted
                    </span>
                  )}
                </td>
                <td className="py-3 px-2 font-medium text-muted-foreground">
                  {row.missedThisWeek} days
                </td>
                <td className="py-3 px-2 font-medium text-muted-foreground">
                  {row.missedThisMonth} days
                </td>
                <td className="py-3 pl-2 font-medium text-rose-600 dark:text-rose-400">
                  {row.consecutiveMissed > 0
                    ? `${row.consecutiveMissed} days 🔥`
                    : "-"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
