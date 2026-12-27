"use client"

import { useEffect, useRef, useState } from "react"
import { Check, Copy } from "lucide-react"
import { toast } from "sonner"

interface CodeBlockProps {
  lang: string
  code: string
}

const COPIED_RESET_MS = 2000

// editor-styled code block with a copy button that confirms or reports failure
const CodeBlock = ({ lang, code }: CodeBlockProps) => {
  const [copied, setCopied] = useState<boolean>(false)
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (resetTimer.current) clearTimeout(resetTimer.current)
    }
  }, [])

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      if (resetTimer.current) clearTimeout(resetTimer.current)
      resetTimer.current = setTimeout(() => setCopied(false), COPIED_RESET_MS)
    } catch (err: unknown) {
      const reason = err instanceof Error ? err.message : "clipboard unavailable"
      toast.error(`Couldn't copy code: ${reason}`)
    }
  }

  return (
    <div className="bg-bg border border-border rounded-xl mt-3 mb-1 overflow-hidden text-left">
      <div className="flex items-center justify-between ps-4 pe-2 py-1.5 border-b border-border">
        <span className="text-2xs text-red-text uppercase tracking-wider font-mono">
          {lang}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          aria-label={copied ? "Code copied" : `Copy ${lang} code`}
          className="focus-ring flex items-center gap-1.5 rounded-md px-2 py-1 text-2xs text-text-muted hover:bg-white/5 hover:text-text-primary font-mono cursor-pointer transition-colors"
        >
          {copied ? <Check size={12} aria-hidden="true" /> : <Copy size={12} aria-hidden="true" />}
          <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
        </button>
      </div>
      <pre className="p-4 overflow-x-auto scrollbar-subtle">
        <code className="font-mono text-xs leading-relaxed text-text-primary whitespace-pre">
          {code}
        </code>
      </pre>
    </div>
  )
}

export default CodeBlock
