"use client"

import type { ChangeEvent, KeyboardEvent, RefObject } from "react"
import { FileText, LoaderCircle, Plus, SendHorizonal, X } from "lucide-react"
import type { Mode } from "@/context/Applayout"

interface ComposerProps {
  input: string
  maxLength: number
  mode: Mode
  selectedFile: File | null
  busy: boolean
  uploading: boolean
  sendDisabled: boolean
  textareaRef: RefObject<HTMLTextAreaElement | null>
  onInputChange: (e: ChangeEvent<HTMLTextAreaElement>) => void
  onKeyDown: (e: KeyboardEvent<HTMLTextAreaElement>) => void
  onSend: () => void
  onUploadClick: () => void
  onClearFile: () => void
}

// presentational message box shared by the empty (hero) and active chat
// states; all state and handlers stay in the page
const Composer = ({
  input,
  maxLength,
  mode,
  selectedFile,
  busy,
  uploading,
  sendDisabled,
  textareaRef,
  onInputChange,
  onKeyDown,
  onSend,
  onUploadClick,
  onClearFile,
}: ComposerProps) => {
  return (
    <>
      <div className="bg-card border border-border focus-within:border-red-primary focus-within:ring-1 focus-within:ring-red-primary rounded-xl p-3 flex flex-col gap-2 transition-colors duration-150 shadow-overlay">
        {selectedFile && (
          <div className="flex items-center gap-2 bg-bg border border-border rounded-lg ps-3 pe-1 py-1 w-fit max-w-full">
            <FileText size={14} className="text-red-text shrink-0" aria-hidden="true" />
            <span className="text-xs text-text-primary truncate max-w-56">
              {selectedFile.name}
            </span>
            <button
              type="button"
              onClick={onClearFile}
              title="Remove file"
              aria-label={`Remove file ${selectedFile.name}`}
              className="focus-ring flex size-7 items-center justify-center rounded-md text-text-muted hover:bg-white/5 hover:text-red-text transition-colors cursor-pointer shrink-0"
            >
              <X size={14} />
            </button>
          </div>
        )}
        <div className="flex items-end gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onUploadClick}
            disabled={uploading}
            title="Upload a file"
            aria-label="Upload a file"
            className="focus-ring size-10 bg-transparent hover:bg-white/10 rounded-lg disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent flex items-center justify-center transition-colors shrink-0 cursor-pointer text-text-muted hover:text-text-primary"
          >
            <Plus size={18} />
          </button>

          <textarea
            ref={textareaRef}
            value={input}
            onChange={onInputChange}
            onKeyDown={onKeyDown}
            placeholder="Ask KingsLanding..."
            aria-label="Message KingsLanding"
            rows={1}
            className="bg-transparent text-sm text-text-primary placeholder:text-text-muted flex-1 min-w-0 outline-none resize-none leading-relaxed min-h-6.5 py-2"
          />

          <button
            type="button"
            onClick={onSend}
            disabled={sendDisabled}
            aria-label={uploading ? "Uploading file" : busy ? "Waiting for reply" : "Send message"}
            aria-busy={busy}
            className="focus-ring size-10 bg-red-primary hover:bg-red-darker active:bg-red-dim rounded-lg disabled:cursor-not-allowed disabled:bg-border disabled:text-text-muted disabled:hover:bg-border text-white flex items-center justify-center transition-colors shrink-0 group cursor-pointer"
          >
            {busy ? (
              <LoaderCircle size={18} className="motion-safe:animate-spin" aria-hidden="true" />
            ) : (
              <SendHorizonal
                size={18}
                className="transform group-hover:scale-105 transition-transform"
                aria-hidden="true"
              />
            )}
          </button>
        </div>
      </div>
      <div className="flex justify-between gap-4 mt-2 px-1">
        <span className="font-mono text-2xs text-text-muted lowercase">
          mode: {mode} · Enter to send
        </span>
        <span className="font-mono text-2xs text-text-muted tabular-nums">
          {input.length} / {maxLength}
        </span>
      </div>
    </>
  )
}

export default Composer
