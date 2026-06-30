"use client";

import React from "react";
import { motion } from "framer-motion";
import { Mail } from "lucide-react";
import type { EmailLog } from "./types";

interface HistoryTabProps {
  logs: EmailLog[];
  loading: boolean;
}

export function HistoryTab({ logs, loading }: HistoryTabProps) {
  if (loading) {
    return (
      <div className="space-y-3">
        {[...Array(5)].map((_, i) => (
          <div
            key={i}
            className="animate-pulse rounded-xl bg-card p-5 ring-1 ring-foreground/5"
          >
            <div className="space-y-2">
              <div className="h-4 w-48 rounded bg-muted" />
              <div className="h-3 w-32 rounded bg-muted" />
              <div className="h-3 w-64 rounded bg-muted" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (logs.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl bg-card p-12 ring-1 ring-foreground/5">
        <div className="flex size-16 items-center justify-center rounded-full bg-muted">
          <Mail className="size-7 text-muted-foreground" />
        </div>
        <h3 className="mt-4 text-sm font-semibold">No emails sent yet</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Compose and send your first email to see it here.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {logs.map((log) => (
        <motion.div
          key={log.id}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-xl bg-card p-5 ring-1 ring-foreground/5 transition-shadow hover:shadow-md"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h3 className="truncate text-base font-semibold text-foreground">
                  {log.subject}
                </h3>
                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${
                    log.status === "sent"
                      ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                      : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                  }`}
                >
                  {log.status}
                </span>
              </div>

              <p className="mt-1 text-sm text-muted-foreground">
                From:{" "}
                <span className="font-semibold text-foreground">
                  {log.from_email}
                </span>
              </p>

              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {log.to_emails.slice(0, 4).map((email, i) => (
                  <span
                    key={i}
                    className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground"
                  >
                    {email}
                  </span>
                ))}
                {log.to_emails.length > 4 && (
                  <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                    +{log.to_emails.length - 4} more
                  </span>
                )}
              </div>
            </div>

            <div className="shrink-0 text-right">
              <p className="text-sm font-medium text-muted-foreground">
                {new Date(log.created_at).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </p>
              <p className="text-xs text-muted-foreground">
                {new Date(log.created_at).toLocaleTimeString("en-US", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
              {log.template_name && (
                <span className="mt-1.5 inline-block rounded-full bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary">
                  {log.template_name}
                </span>
              )}
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
