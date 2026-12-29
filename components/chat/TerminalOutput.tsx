"use client"

import type { CommandResult } from "@/services/AIagent"

interface TerminalOutputProps {
  result: CommandResult
}

const statusText = (result: CommandResult): string => {
  if (result.rejected) return "refused by sandbox"
  if (result.timed_out) return "stopped after 20s"
  return `exit ${result.exit_code}`
}

const TerminalOutput = ({ result }: TerminalOutputProps) => {
  const failed = result.rejected || result.timed_out || result.exit_code !== 0

  return (
    <div
      role="region"
      aria-label="Command output"
      className="bg-bg border border-border rounded-xl mt-3 mb-1 overflow-hidden text-left"
    >
      <div className="flex items-center justify-between px-4 py-1.5 border-b border-border">
        <span className="text-2xs text-red-text uppercase tracking-wider font-mono">terminal</span>
        <span className={`text-2xs font-mono ${failed ? "text-red-text" : "text-green-status"}`}>
          {statusText(result)}
        </span>
      </div>
      <pre className="p-4 overflow-x-auto scrollbar-subtle max-h-80">
        <code className="font-mono text-xs leading-relaxed text-text-primary whitespace-pre">
          {result.command && (
            <span className="text-text-muted">
              <span aria-hidden="true" className="text-green-status">$ </span>
              {result.command}
              {"\n"}
            </span>
          )}
          {result.output || "(no output)"}
          {result.truncated && <span className="text-text-muted">{"\n"}… output cut to the first 8 KB</span>}
        </code>
      </pre>
    </div>
  )
}

export default TerminalOutput
