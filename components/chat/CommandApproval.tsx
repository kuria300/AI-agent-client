"use client"

import { Check, TerminalSquare, X } from "lucide-react"
import type { CommandDecision } from "@/services/AIagent"

interface CommandApprovalProps {
  command: string
  decision?: CommandDecision
  disabled: boolean
  onDecide: (decision: CommandDecision) => void
}

const CommandApproval = ({ command, decision, disabled, onDecide }: CommandApprovalProps) => {
  const decided = decision !== undefined

  return (
    <div
      role="group"
      aria-label="Command waiting for your approval"
      className="bg-bg border border-border-strong rounded-xl mt-3 mb-1 overflow-hidden text-left"
    >
      <div className="flex items-center gap-2 px-4 py-1.5 border-b border-border">
        <TerminalSquare size={14} aria-hidden="true" className="text-red-text" />
        <span className="text-2xs text-red-text uppercase tracking-wider font-mono">sandbox command</span>
      </div>
      <pre className="px-4 py-3 overflow-x-auto scrollbar-subtle">
        <code className="font-mono text-xs leading-relaxed text-text-primary whitespace-pre">
          <span aria-hidden="true" className="text-green-status">$ </span>
          {command}
        </code>
      </pre>
      <div className="flex items-center justify-end gap-2 px-3 py-2 border-t border-border">
        {decided ? (
          <span className="text-2xs font-mono text-text-muted" aria-live="polite">
            {decision === "approve" ? "Approved" : "Denied"}
          </span>
        ) : (
          <>
            <button
              type="button"
              onClick={() => onDecide("deny")}
              disabled={disabled}
              className="focus-ring flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs text-text-muted border border-border hover:bg-white/5 hover:text-text-primary cursor-pointer transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <X size={14} aria-hidden="true" />
              Deny
            </button>
            <button
              type="button"
              onClick={() => onDecide("approve")}
              disabled={disabled}
              className="focus-ring flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs text-white bg-red-primary hover:bg-red-darker cursor-pointer transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Check size={14} aria-hidden="true" />
              Approve
            </button>
          </>
        )}
      </div>
    </div>
  )
}

export default CommandApproval
