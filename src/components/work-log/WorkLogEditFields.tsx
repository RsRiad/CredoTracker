"use client"

import React from "react"

interface WorkLogEditFieldsProps {
  description: string
  onChangeDescription: (value: string) => void
  output: string
  onChangeOutput: (value: string) => void
  companyBenefit: string
  onChangeCompanyBenefit: (value: string) => void
  attachmentUrl: string
  onChangeAttachmentUrl: (value: string) => void
}

export function WorkLogEditFields({
  description,
  onChangeDescription,
  output,
  onChangeOutput,
  companyBenefit,
  onChangeCompanyBenefit,
  attachmentUrl,
  onChangeAttachmentUrl,
}: WorkLogEditFieldsProps) {
  return (
    <div className="space-y-3">
      <div>
        <h4 className="text-xs font-semibold text-foreground uppercase tracking-wider mb-1">What I Did</h4>
        <textarea
          value={description}
          onChange={(e) => onChangeDescription(e.target.value)}
          rows={3}
          className="w-full px-3 py-2 bg-background border border-input rounded-xl text-xs outline-none focus-visible:border-primary placeholder:text-muted-foreground resize-y"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1.5">
        <div>
          <h4 className="text-xs font-semibold text-foreground uppercase tracking-wider mb-1">Deliverable / Output</h4>
          <input
            type="text"
            value={output}
            onChange={(e) => onChangeOutput(e.target.value)}
            className="w-full h-9 px-3 bg-background border border-input rounded-xl text-xs outline-none focus-visible:border-primary"
          />
        </div>
        <div>
          <h4 className="text-xs font-semibold text-foreground uppercase tracking-wider mb-1">Benefit to Company</h4>
          <input
            type="text"
            value={companyBenefit}
            onChange={(e) => onChangeCompanyBenefit(e.target.value)}
            className="w-full h-9 px-3 bg-background border border-input rounded-xl text-xs outline-none focus-visible:border-primary"
          />
        </div>
      </div>

      <div>
        <h4 className="text-xs font-semibold text-foreground uppercase tracking-wider mb-1">Attachment URL</h4>
        <input
          type="url"
          value={attachmentUrl}
          onChange={(e) => onChangeAttachmentUrl(e.target.value)}
          placeholder="Optional attachment URL"
          className="w-full h-9 px-3 bg-background border border-input rounded-xl text-xs outline-none focus-visible:border-primary"
        />
      </div>
    </div>
  )
}
