"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Mail,
  Users,
  Search,
  X,
  ChevronDown,
  Type,
  Sparkles,
  Palette,
  Link2,
  Eye,
  Loader2,
  AlertCircle,
  Send,
  Check,
  Plus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { fromPresets } from "./constants";
import {
  emailTemplates,
  type EmailTemplate,
  type TemplateVariables,
} from "./email-templates";
import type { Recipient } from "./types";

interface ComposeTabProps {
  selectedRecipients: Recipient[];
  recipientSearch: string;
  setRecipientSearch: (v: string) => void;
  showRecipientPicker: boolean;
  setShowRecipientPicker: (v: boolean) => void;
  recipientPickerRef: React.RefObject<HTMLDivElement | null>;
  filteredRecipients: Recipient[];
  toggleRecipient: (r: Recipient) => void;
  selectGroup: (type: "all" | "employees" | "interns") => void;
  loadingRecipients: boolean;
  fromPrefix: string;
  setFromPrefix: (v: string) => void;
  subject: string;
  setSubject: (v: string) => void;
  selectedTemplate: EmailTemplate;
  handleTemplateSelect: (t: EmailTemplate) => void;
  templateVars: TemplateVariables;
  setTemplateVars: (v: TemplateVariables) => void;
  previewRef: React.RefObject<HTMLIFrameElement | null>;
  sending: boolean;
  canSend: boolean;
  setShowConfirmDialog: (v: boolean) => void;
}

export function ComposeTab({
  selectedRecipients,
  recipientSearch,
  setRecipientSearch,
  showRecipientPicker,
  setShowRecipientPicker,
  recipientPickerRef,
  filteredRecipients,
  toggleRecipient,
  selectGroup,
  loadingRecipients,
  fromPrefix,
  setFromPrefix,
  subject,
  setSubject,
  selectedTemplate,
  handleTemplateSelect,
  templateVars,
  setTemplateVars,
  previewRef,
  sending,
  canSend,
  setShowConfirmDialog,
}: ComposeTabProps) {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Left Column — Form */}
      <div className="space-y-5">
        {/* From */}
        <div className="rounded-xl bg-card p-5 ring-1 ring-foreground/5">
          <label className="mb-2.5 flex items-center gap-2 text-sm font-semibold text-foreground">
            <Mail className="size-4 text-muted-foreground" />
            From
          </label>
          <div className="flex flex-wrap gap-2">
            {fromPresets.map((preset) => (
              <button
                key={preset.prefix}
                type="button"
                onClick={() => setFromPrefix(preset.prefix)}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                  fromPrefix === preset.prefix
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground"
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        {/* To — Recipient Picker */}
        <div className="rounded-xl bg-card p-5 ring-1 ring-foreground/5">
          <label className="mb-2.5 flex items-center gap-2 text-sm font-semibold text-foreground">
            <Users className="size-4 text-muted-foreground" />
            To
          </label>

          {/* Selected recipients */}
          <div className="mb-3.5 flex flex-wrap gap-1.5">
            {selectedRecipients.map((r) => (
              <motion.span
                key={r.id}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary"
              >
                {r.name}
                <button
                  type="button"
                  onClick={() => toggleRecipient(r)}
                  className="ml-0.5 rounded-full p-0.5 hover:bg-primary/20 transition-colors"
                >
                  <X className="size-3" />
                </button>
              </motion.span>
            ))}
            {selectedRecipients.length === 0 && (
              <span className="text-sm font-medium text-muted-foreground">
                No recipients selected
              </span>
            )}
          </div>

          {/* Quick group selectors */}
          <div className="mb-3.5 flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => selectGroup("all")}
              className="rounded-full border border-dashed border-border px-2.5 py-1 text-xs font-semibold text-muted-foreground transition-colors hover:border-primary hover:text-primary cursor-pointer"
            >
              Everyone
            </button>
            <button
              type="button"
              onClick={() => selectGroup("employees")}
              className="rounded-full border border-dashed border-border px-2.5 py-1 text-xs font-semibold text-muted-foreground transition-colors hover:border-primary hover:text-primary cursor-pointer"
            >
              All Employees
            </button>
            <button
              type="button"
              onClick={() => selectGroup("interns")}
              className="rounded-full border border-dashed border-border px-2.5 py-1 text-xs font-semibold text-muted-foreground transition-colors hover:border-primary hover:text-primary cursor-pointer"
            >
              All Interns
            </button>
          </div>

          {/* Picker dropdown */}
          <div className="relative" ref={recipientPickerRef}>
            <div
              onClick={() => setShowRecipientPicker(true)}
              className="flex cursor-pointer items-center gap-2 rounded-lg border border-border bg-background px-3 py-2 text-sm transition-colors hover:border-primary/50"
            >
              <Search className="size-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search or type custom email & press Enter..."
                value={recipientSearch}
                onChange={(e) => {
                  setRecipientSearch(e.target.value);
                  setShowRecipientPicker(true);
                }}
                onFocus={() => setShowRecipientPicker(true)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    const val = recipientSearch.trim();
                    if (val) {
                      if (
                        !selectedRecipients.some(
                          (r) => r.email.toLowerCase() === val.toLowerCase(),
                        )
                      ) {
                        const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
                        const newRecipient: Recipient = {
                          id: val,
                          name: isEmail ? val.split("@")[0] : val,
                          email: isEmail ? val : `${val}@credosis.tech`,
                          avatar: "",
                          role: "Custom Recipient",
                          type: "custom",
                        };
                        toggleRecipient(newRecipient);
                      }
                      setRecipientSearch("");
                    }
                  }
                }}
                className="flex-1 bg-transparent outline-none placeholder:text-muted-foreground font-medium"
              />
              <ChevronDown
                className={`size-4 text-muted-foreground transition-transform ${showRecipientPicker ? "rotate-180" : ""}`}
              />
            </div>

            <AnimatePresence>
              {showRecipientPicker && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  className="absolute z-20 mt-1 max-h-48 w-full overflow-y-auto rounded-lg border border-border bg-card shadow-lg"
                >
                  {loadingRecipients ? (
                    <div className="flex items-center justify-center p-4 text-sm font-semibold text-muted-foreground">
                      <Loader2 className="mr-2 size-4 animate-spin" />{" "}
                      Loading...
                    </div>
                  ) : (
                    <>
                      {recipientSearch.trim() && (
                        <button
                          type="button"
                          onClick={() => {
                            const val = recipientSearch.trim();
                            if (
                              !selectedRecipients.some(
                                (r) =>
                                  r.email.toLowerCase() === val.toLowerCase(),
                              )
                            ) {
                              const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
                                val,
                              );
                              const newRecipient: Recipient = {
                                id: val,
                                name: isEmail ? val.split("@")[0] : val,
                                email: isEmail ? val : `${val}@credosis.tech`,
                                avatar: "",
                                role: "Custom Recipient",
                                type: "custom",
                              };
                              toggleRecipient(newRecipient);
                            }
                            setRecipientSearch("");
                            setShowRecipientPicker(false);
                          }}
                          className="flex w-full items-center gap-3 px-3 py-2.5 text-left transition-colors hover:bg-muted/50 cursor-pointer border-b border-border bg-primary/5 text-primary text-xs font-semibold"
                        >
                          <Plus className="size-4 shrink-0 text-primary" />
                          <div className="min-w-0 flex-1">
                            Add &quot;{recipientSearch.trim()}&quot; as custom
                            recipient
                          </div>
                        </button>
                      )}

                      {filteredRecipients.length === 0
                        ? !recipientSearch.trim() && (
                            <div className="p-4 text-center text-sm font-semibold text-muted-foreground">
                              No recipients found
                            </div>
                          )
                        : filteredRecipients.map((r) => (
                            <button
                              key={r.id}
                              type="button"
                              onClick={() => {
                                toggleRecipient(r);
                                setRecipientSearch("");
                              }}
                              className="flex w-full items-center gap-3 px-3 py-2.5 text-left transition-colors hover:bg-muted/50 cursor-pointer"
                            >
                              <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                                {r.name.charAt(0).toUpperCase()}
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-semibold">
                                  {r.name}
                                </p>
                                <p className="truncate text-xs font-medium text-muted-foreground">
                                  {r.email}
                                </p>
                              </div>
                              <span
                                className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                                  r.type === "employee"
                                    ? "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
                                    : r.type === "intern"
                                      ? "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400"
                                      : "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300"
                                }`}
                              >
                                {r.type === "employee"
                                  ? "Employee"
                                  : r.type === "intern"
                                    ? "Intern"
                                    : "Custom"}
                              </span>
                            </button>
                          ))}
                    </>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Subject */}
        <div className="rounded-xl bg-card p-5 ring-1 ring-foreground/5">
          <label className="mb-2.5 flex items-center gap-2 text-sm font-semibold text-foreground">
            <Type className="size-4 text-muted-foreground" />
            Subject
          </label>
          <Input
            placeholder="Enter email subject..."
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="border-border font-medium text-sm h-10 px-3.5"
          />
        </div>

        {/* Template Selector */}
        <div className="rounded-xl bg-card p-5 ring-1 ring-foreground/5">
          <label className="mb-3 flex items-center gap-2 text-sm font-semibold text-foreground">
            <Sparkles className="size-4 text-muted-foreground" />
            Template
          </label>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {emailTemplates.map((template) => (
              <button
                key={template.id}
                type="button"
                onClick={() => handleTemplateSelect(template)}
                className={`group relative rounded-lg border p-3 text-left transition-all cursor-pointer ${
                  selectedTemplate.id === template.id
                    ? "border-primary bg-primary/5 ring-1 ring-primary/20"
                    : "border-border hover:border-primary/30 hover:bg-muted/30"
                }`}
              >
                {selectedTemplate.id === template.id && (
                  <div className="absolute right-2 top-2 rounded-full bg-primary p-0.5">
                    <Check className="size-2.5 text-primary-foreground" />
                  </div>
                )}
                <span className="text-xl">{template.icon}</span>
                <p className="mt-1 text-sm font-semibold">{template.name}</p>
                <p className="mt-0.5 text-xs text-muted-foreground leading-tight">
                  {template.description}
                </p>
              </button>
            ))}
          </div>
        </div>

        {/* Template Customization */}
        <div className="rounded-xl bg-card p-5 ring-1 ring-foreground/5">
          <label className="mb-3 flex items-center gap-2 text-sm font-semibold text-foreground">
            <Palette className="size-4 text-muted-foreground" />
            Customize Content
          </label>

          <div className="space-y-4">
            {/* Heading */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-foreground/90">
                Heading
              </label>
              <Input
                value={templateVars.heading}
                onChange={(e) =>
                  setTemplateVars({ ...templateVars, heading: e.target.value })
                }
                placeholder="Email heading..."
                className="font-medium text-sm h-10 px-3.5"
              />
            </div>

            {/* Body */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-foreground/90">
                Body
              </label>
              <textarea
                value={templateVars.body}
                onChange={(e) =>
                  setTemplateVars({ ...templateVars, body: e.target.value })
                }
                placeholder="Email body content..."
                rows={4}
                className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm font-medium placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none"
              />
            </div>

            {/* CTA Button */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1.5 flex items-center gap-1 text-xs font-semibold text-foreground/90">
                  <Link2 className="size-3" /> Button Text
                </label>
                <Input
                  value={templateVars.ctaText || ""}
                  onChange={(e) =>
                    setTemplateVars({
                      ...templateVars,
                      ctaText: e.target.value,
                    })
                  }
                  placeholder="e.g. View Details"
                  className="font-medium text-sm h-10 px-3.5"
                />
              </div>
              <div>
                <label className="mb-1.5 flex items-center gap-1 text-xs font-semibold text-foreground/90">
                  <Link2 className="size-3" /> Button URL
                </label>
                <Input
                  value={templateVars.ctaUrl || ""}
                  onChange={(e) =>
                    setTemplateVars({ ...templateVars, ctaUrl: e.target.value })
                  }
                  placeholder="https://..."
                  className="font-medium text-sm h-10 px-3.5"
                />
              </div>
            </div>

            {/* Footer */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-foreground/90">
                Footer Text
              </label>
              <Input
                value={templateVars.footerText || ""}
                onChange={(e) =>
                  setTemplateVars({
                    ...templateVars,
                    footerText: e.target.value,
                  })
                }
                placeholder="Sent via CredoTracker • Credosis Technologies"
                className="font-medium text-sm h-10 px-3.5"
              />
            </div>
          </div>
        </div>

        {/* Send Button */}
        <Button
          size="lg"
          type="button"
          className="w-full gap-2 text-sm font-semibold tracking-tight h-11 rounded-xl bg-primary hover:bg-primary/95 text-primary-foreground transition-colors cursor-pointer shadow-sm"
          disabled={!canSend || sending}
          onClick={() => setShowConfirmDialog(true)}
        >
          {sending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Send className="size-4" />
          )}
          {sending
            ? "Sending..."
            : canSend
              ? `Send to ${selectedRecipients.length} recipient(s)`
              : "Fill all required fields"}
        </Button>

        {!canSend && (
          <p className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
            <AlertCircle className="size-3" />
            Select recipients, enter subject, and customize your template to
            send.
          </p>
        )}
      </div>

      {/* Right Column — Live Preview */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <Eye className="size-4 text-muted-foreground" />
          Live Preview
        </div>
        <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
          {/* Fake browser chrome */}
          <div className="flex items-center gap-1.5 border-b border-border bg-muted/30 px-3 py-2">
            <div className="size-2.5 rounded-full bg-red-400/60" />
            <div className="size-2.5 rounded-full bg-yellow-400/60" />
            <div className="size-2.5 rounded-full bg-green-400/60" />
            <span className="ml-2 text-[10px] text-muted-foreground">
              {fromPrefix}@credosis.tech — {subject || "No subject"}
            </span>
          </div>
          <iframe
            ref={previewRef}
            title="Email Preview"
            className="h-[600px] w-full bg-white"
            sandbox="allow-same-origin"
          />
        </div>
      </div>
    </div>
  );
}
