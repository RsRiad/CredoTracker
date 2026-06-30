"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mail, History, Send, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import {
  emailTemplates,
  type TemplateVariables,
  type EmailTemplate,
} from "./email-templates";
import { ComposeTab } from "./ComposeTab";
import { HistoryTab } from "./HistoryTab";
import type { Recipient, EmailLog } from "./types";

export function EmailComposer() {
  // Tab state
  const [activeTab, setActiveTab] = useState<"compose" | "history">("compose");

  // Recipients
  const [recipients, setRecipients] = useState<Recipient[]>([]);
  const [selectedRecipients, setSelectedRecipients] = useState<Recipient[]>([]);
  const [recipientSearch, setRecipientSearch] = useState("");
  const [showRecipientPicker, setShowRecipientPicker] = useState(false);
  const recipientPickerRef = useRef<HTMLDivElement>(null);

  // Email fields
  const [fromPrefix, setFromPrefix] = useState("noreply");
  const [subject, setSubject] = useState("");

  // Template
  const [selectedTemplate, setSelectedTemplate] = useState<EmailTemplate>(
    emailTemplates[0],
  );
  const [templateVars, setTemplateVars] = useState<TemplateVariables>(
    emailTemplates[0].defaultVars,
  );

  // UI state
  const [sending, setSending] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [loadingRecipients, setLoadingRecipients] = useState(true);

  // History
  const [emailHistory, setEmailHistory] = useState<EmailLog[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  // Preview
  const previewRef = useRef<HTMLIFrameElement>(null);

  // ── Fetch recipients ────────────────────────────────────────────────────

  useEffect(() => {
    const fetchRecipients = async () => {
      try {
        const res = await fetch("/api/email/recipients");
        if (!res.ok) throw new Error("Failed to fetch");
        const data = await res.json();
        setRecipients(data.recipients || []);
      } catch (err) {
        console.error("Error fetching recipients:", err);
        toast.error("Failed to load recipients");
      } finally {
        setLoadingRecipients(false);
      }
    };
    fetchRecipients();
  }, []);

  useEffect(() => {
    if (activeTab !== "history") return;

    let cancelled = false;
    const loadHistory = async () => {
      setLoadingHistory(true);
      try {
        const res = await fetch("/api/email/history?limit=50");
        if (!res.ok) throw new Error("Failed to fetch");
        const data = await res.json();
        if (!cancelled) setEmailHistory(data.logs || []);
      } catch (err) {
        console.error("Error fetching history:", err);
      } finally {
        if (!cancelled) setLoadingHistory(false);
      }
    };
    loadHistory();
    return () => {
      cancelled = true;
    };
  }, [activeTab]);

  // ── Close picker on outside click ───────────────────────────────────────

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        recipientPickerRef.current &&
        !recipientPickerRef.current.contains(e.target as Node)
      ) {
        setShowRecipientPicker(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // ── Update preview ──────────────────────────────────────────────────────

  useEffect(() => {
    if (previewRef.current) {
      const doc = previewRef.current.contentDocument;
      if (doc) {
        doc.open();
        doc.write(selectedTemplate.render(templateVars));
        doc.close();
      }
    }
  }, [selectedTemplate, templateVars]);

  // ── Template selection ──────────────────────────────────────────────────

  const handleTemplateSelect = (template: EmailTemplate) => {
    setSelectedTemplate(template);
    setTemplateVars({ ...template.defaultVars });
  };

  // ── Recipient helpers ───────────────────────────────────────────────────

  const filteredRecipients = recipients.filter(
    (r) =>
      !selectedRecipients.some((s) => s.id === r.id) &&
      (r.name.toLowerCase().includes(recipientSearch.toLowerCase()) ||
        r.email.toLowerCase().includes(recipientSearch.toLowerCase())),
  );

  const toggleRecipient = (recipient: Recipient) => {
    setSelectedRecipients((prev) =>
      prev.some((r) => r.id === recipient.id)
        ? prev.filter((r) => r.id !== recipient.id)
        : [...prev, recipient],
    );
  };

  const selectGroup = (type: "all" | "employees" | "interns") => {
    if (type === "all") {
      setSelectedRecipients([...recipients]);
    } else if (type === "employees") {
      const employees = recipients.filter((r) => r.type === "employee");
      setSelectedRecipients((prev) => {
        const existing = prev.filter((p) => p.type !== "employee");
        return [...existing, ...employees];
      });
    } else {
      const interns = recipients.filter((r) => r.type === "intern");
      setSelectedRecipients((prev) => {
        const existing = prev.filter((p) => p.type !== "intern");
        return [...existing, ...interns];
      });
    }
    setShowRecipientPicker(false);
  };

  // ── Send email ──────────────────────────────────────────────────────────

  const handleSend = async () => {
    setShowConfirmDialog(false);
    setSending(true);

    try {
      const htmlContent = selectedTemplate.render(templateVars);
      const to = selectedRecipients.map((r) => r.email);

      const res = await fetch("/api/email/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to,
          subject,
          htmlContent,
          fromPrefix,
          templateName: selectedTemplate.name,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to send email");
      }

      toast.success(`Email sent to ${to.length} recipient(s)!`, {
        description: "Check the History tab to see all sent emails.",
      });

      // Reset form
      setSelectedRecipients([]);
      setSubject("");
      setTemplateVars({ ...selectedTemplate.defaultVars });
    } catch (err) {
      console.error("Send error:", err);
      toast.error(err instanceof Error ? err.message : "Failed to send email");
    } finally {
      setSending(false);
    }
  };

  const canSend =
    selectedRecipients.length > 0 &&
    !!subject.trim() &&
    !!templateVars.heading.trim();

  // ── Render ──────────────────────────────────────────────────────────────

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-border/55 pb-2">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Email Console
          </h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Compose and send custom emails to your team
          </p>
        </div>

        {/* Tab switcher */}
        <div className="flex items-center gap-1.5 bg-card border border-border p-1 rounded-xl">
          <button
            onClick={() => setActiveTab("compose")}
            className={`flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium transition-all cursor-pointer ${
              activeTab === "compose"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Mail className="size-3.5" />
            Compose
          </button>
          <button
            onClick={() => setActiveTab("history")}
            className={`flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium transition-all cursor-pointer ${
              activeTab === "history"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <History className="size-3.5" />
            History
          </button>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {activeTab === "compose" ? (
          <motion.div
            key="compose"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
          >
            <ComposeTab
              selectedRecipients={selectedRecipients}
              recipientSearch={recipientSearch}
              setRecipientSearch={setRecipientSearch}
              showRecipientPicker={showRecipientPicker}
              setShowRecipientPicker={setShowRecipientPicker}
              recipientPickerRef={recipientPickerRef}
              filteredRecipients={filteredRecipients}
              toggleRecipient={toggleRecipient}
              selectGroup={selectGroup}
              loadingRecipients={loadingRecipients}
              fromPrefix={fromPrefix}
              setFromPrefix={setFromPrefix}
              subject={subject}
              setSubject={setSubject}
              selectedTemplate={selectedTemplate}
              handleTemplateSelect={handleTemplateSelect}
              templateVars={templateVars}
              setTemplateVars={setTemplateVars}
              previewRef={previewRef}
              sending={sending}
              canSend={canSend}
              setShowConfirmDialog={setShowConfirmDialog}
            />
          </motion.div>
        ) : (
          <motion.div
            key="history"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
          >
            <HistoryTab logs={emailHistory} loading={loadingHistory} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Confirmation Dialog */}
      <Dialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Send Email?</DialogTitle>
            <DialogDescription>
              This will send an email to{" "}
              <strong>{selectedRecipients.length} recipient(s)</strong> from{" "}
              <strong>{fromPrefix}@credosis.tech</strong>.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2 rounded-lg bg-muted/50 p-3">
            <div className="flex items-center gap-2 text-sm">
              <span className="text-muted-foreground">Subject:</span>
              <span className="font-medium">{subject}</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <span className="text-muted-foreground">Template:</span>
              <span className="font-medium">{selectedTemplate.name}</span>
            </div>
            <div className="flex flex-wrap gap-1.5 text-sm">
              <span className="text-muted-foreground">To:</span>
              {selectedRecipients.slice(0, 5).map((r) => (
                <span
                  key={r.id}
                  className="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-0.5 text-xs text-primary"
                >
                  {r.name}
                </span>
              ))}
              {selectedRecipients.length > 5 && (
                <span className="text-xs text-muted-foreground">
                  +{selectedRecipients.length - 5} more
                </span>
              )}
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              type="button"
              onClick={() => setShowConfirmDialog(false)}
            >
              Cancel
            </Button>
            <Button onClick={handleSend} disabled={sending} className="gap-1.5">
              {sending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Send className="size-4" />
              )}
              {sending ? "Sending..." : "Send Now"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
