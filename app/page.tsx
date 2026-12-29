'use client'

import { approveCommand, fetchAIResponse, getAIHistory, uploadFile } from "@/services/AIagent"
import type { ChatResponse, CommandDecision, CommandResult, PendingCommand } from "@/services/AIagent"
import { CircleAlert } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useLayout } from "@/context/Applayout";
import { AxiosError } from "axios";
import CodeBlock from "@/components/chat/CodeBlock";
import Composer from "@/components/chat/Composer";
import CommandApproval from "@/components/chat/CommandApproval";
import TerminalOutput from "@/components/chat/TerminalOutput";

interface Message {
  role: "user" | "ai",
  text: string,
  isError?: boolean
  pendingCommand?: PendingCommand
  commandDecision?: CommandDecision
  commandResult?: CommandResult
}

const messageFromResponse = (response: ChatResponse): Message => ({
  role: "ai",
  text: response.message,
  pendingCommand: response.pending_command ?? undefined,
  commandResult: response.command_result ?? undefined,
})

// splits AI text on ```lang\ncode\n``` blocks and renders code in an
// editor-styled block with a copy button, plain text everywhere else
const renderMessageContent = (text: string) => {
  const regex = /```(\w*)\n?([\s\S]*?)```/g // this checks for code part and puts its in editoe style
  const elements: React.ReactNode[] = []
  let lastIndex = 0
  let match
  let key = 0

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      elements.push(
        <span key={key++} className="whitespace-pre-wrap">
          {text.slice(lastIndex, match.index)}
        </span>
      )
    }

    const lang = match[1] || "text"
    const code = match[2].trim()

    elements.push(<CodeBlock key={key++} lang={lang} code={code} />)

    lastIndex = regex.lastIndex
  }

  if (lastIndex < text.length) {
    elements.push(
      <span key={key++} className="whitespace-pre-wrap">
        {text.slice(lastIndex)}
      </span>
    )
  }

  return elements.length > 0 ? elements : text
}

const MAX_INPUT_LENGTH = 4000

const AgentAvatar = () => (
  <div
    aria-hidden="true"
    className="size-9 bg-surface border border-border rounded-lg flex items-center justify-center font-bold text-xs tracking-wide me-3 shrink-0 text-red-text"
  >
    KL
  </div>
)

export default function Home(){

const [messages, setMessages] = useState<Message[]>([]);
const [loading, setLoading] = useState<boolean>(false);
const [input, setInput]= useState<string>("")
const [uploading, setUploading] = useState<boolean>(false)
const textareaRef = useRef<HTMLTextAreaElement>(null)
const scrollRef = useRef<HTMLDivElement>(null);
const fileInputRef = useRef<HTMLInputElement>(null);
 const [selectedFile, setSelectedFile] = useState<File | null>(null)
const { mode, sessionId, refreshSessions }= useLayout()

  // Automatically grow or shrink the text box based on row length
  useEffect(() => {
    const textarea = textareaRef.current
    if (!textarea) return

    textarea.style.height = "24px"
    const scrollHeight = textarea.scrollHeight
    textarea.style.height = `${Math.min(scrollHeight, 120)}px`
  }, [input])

  useEffect(()=>{
    scrollRef.current?.scrollIntoView({ behavior: "smooth"})
  }, [messages, loading])

  // whenever the sidebar picks a different session (or mode), load that
  // session's redis history so clicking a session actually opens its chat
  useEffect(() => {
    if (!sessionId) return

    const loadHistory = async () => {
      try {
        const history = await getAIHistory(sessionId, mode)
        setMessages(history)
      } catch (err) {
        setMessages([])
      }
    }
    loadHistory()
  }, [sessionId, mode])

// handle sending request — if a file is staged, upload it first, then send
// the question so the agent can read/answer using what was just uploaded
const handleSend = async () => {
  const trimmed = input.trim()
  if ((!trimmed && !selectedFile) || loading || uploading || !sessionId) return

  const fileToSend = selectedFile

  setMessages((prev) => [
    ...prev,
    {
      role: "user",
      text: fileToSend
        ? (trimmed ? `${trimmed}\n\n📎 ${fileToSend.name}` : `📎 ${fileToSend.name}`)
        : trimmed,
    },
  ])
  setInput("")
  setSelectedFile(null)

  try {
    if (fileToSend) {
      setUploading(true)
      await uploadFile(fileToSend, sessionId)
      setUploading(false)
    }

    setLoading(true)
    const questionText = trimmed || `Summarize what this document: (${fileToSend?.name}) talk about?`
    const response = await fetchAIResponse(questionText, mode, sessionId)
    setMessages((prev) => [...prev, messageFromResponse(response)])
    refreshSessions()
  } catch (err:unknown) {

    let errorText = "Something went wrong. Please try again."
    if (err instanceof Error) {
      errorText = err.message ||errorText
    }
    setMessages((prev) => [
      ...prev, { role: "ai", text: errorText, isError: true },
    ])
  } finally {
    setUploading(false)
    setLoading(false)
  }
}

  // the agent paused on a sandbox command: record the choice on that message,
  // send it to the backend, then show the agent's reply and any terminal output
  const handleCommandDecision = async (messageIndex: number, commandId: string, decision: CommandDecision) => {
    if (loading) return

    setMessages((prev) => prev.map((m, i) => (i === messageIndex ? { ...m, commandDecision: decision } : m)))
    setLoading(true)

    try {
      const response = await approveCommand(commandId, decision, mode, sessionId)
      setMessages((prev) => [...prev, messageFromResponse(response)])
      refreshSessions()
    } catch (err: unknown) {
      const errorText = err instanceof Error && err.message ? err.message : "Something went wrong. Please try again."
      setMessages((prev) => [...prev, { role: "ai", text: errorText, isError: true }])
    } finally {
      setLoading(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  // file selection only stages the file — nothing is uploaded yet, it just
  // shows as a removable chip in the input area until Send is pressed
  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setSelectedFile(file)
    }
    e.target.value = ""
  }

  const handleUploadClick = () => {
    fileInputRef.current?.click()
  }

  const handleClearFile = () => {
    setSelectedFile(null)
  }

  const busy = loading || uploading
  const sendDisabled = (!input.trim() && !selectedFile) || loading || uploading

  const composer = (
    <Composer
      input={input}
      maxLength={MAX_INPUT_LENGTH}
      mode={mode}
      selectedFile={selectedFile}
      busy={busy}
      uploading={uploading}
      sendDisabled={sendDisabled}
      textareaRef={textareaRef}
      onInputChange={(e) => setInput(e.target.value.slice(0, MAX_INPUT_LENGTH))}
      onKeyDown={handleKeyDown}
      onSend={handleSend}
      onUploadClick={handleUploadClick}
      onClearFile={handleClearFile}
    />
  )

  return(
    <>
     <div className="bg-bg flex-1 flex flex-col px-3 sm:px-6">

      <input
        ref={fileInputRef}
        type="file"
        className="hidden"
        onChange={handleFile}
      />

      {messages.length === 0 ?(
       <div className="flex-1 flex flex-col items-center justify-center gap-8 w-full py-10">
         <h1 className="text-4xl sm:text-5xl font-sans font-semibold tracking-tight text-text-primary text-center text-balance">
           Hi, Darkness
         </h1>
         <div className="max-w-3xl mx-auto shrink-0 w-full">
           {composer}
         </div>
       </div>

      ):(
        <div className="max-w-3xl w-full mx-auto flex flex-col gap-6 pt-6 pb-4 flex-1">
        {messages.map((m, i)=>(
          m.role === "user" ? (
            <div key={i} className="flex justify-end w-full">
              <div className="max-w-[85%] min-w-0 bg-red-primary rounded-2xl rounded-tr-sm py-2.5 px-4 text-white text-sm leading-relaxed break-words">
                <span className="sr-only">You said: </span>
                {renderMessageContent(m.text)}
              </div>
              <div
                aria-hidden="true"
                className="size-9 bg-red-primary rounded-lg flex items-center justify-center font-bold text-2xs tracking-wide ms-3 shrink-0 text-white"
              >
                YOU
              </div>
            </div>
          ) : (
            <div key={i} className="flex justify-start w-full">
              <div className="flex items-start max-w-[85%] min-w-0">
                <AgentAvatar />
                <div className="flex-1 min-w-0">
                 <div className={`border rounded-2xl rounded-tl-sm py-2.5 px-4 text-sm leading-relaxed break-words ${
                    m.isError
                      ? "bg-red-glow border-red-dim text-red-text flex items-start gap-2"
                      : "bg-card border-border text-text-primary"
                  }`}>
                    {m.isError && <CircleAlert size={16} className="mt-0.5 shrink-0" aria-hidden="true" />}
                    <div className="min-w-0">
                      <span className="sr-only">KingsLanding said: </span>
                      {renderMessageContent(m.text)}
                      {m.commandResult && <TerminalOutput result={m.commandResult} />}
                      {m.pendingCommand && (
                        <CommandApproval
                          command={m.pendingCommand.command}
                          decision={m.commandDecision}
                          disabled={busy}
                          onDecide={(decision) => handleCommandDecision(i, m.pendingCommand!.id, decision)}
                        />
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )
        ))}

        {busy && (
         <div className="flex justify-start w-full" role="status">
          <div className="flex items-start max-w-[85%]">
          <AgentAvatar />
          <div className="flex-1">
            <div className="bg-card border border-border rounded-2xl rounded-tl-sm py-3 px-4 flex items-center gap-1.5 w-fit">
            <span aria-hidden="true" className="size-1.5 bg-red-primary rounded-full animate-typing"></span>
            <span aria-hidden="true" className="size-1.5 bg-red-primary rounded-full animate-typing [animation-delay:0.2s]"></span>
            <span aria-hidden="true" className="size-1.5 bg-red-primary rounded-full animate-typing [animation-delay:0.4s]"></span>

            <span className="text-text-muted text-xs leading-none ms-1.5">
              {uploading ? "Uploading..." : "Thinking..."}
            </span>
          </div>
          </div>
          </div>
         </div>
        )}

        <div ref={scrollRef} />
       </div>
        )}

       {messages.length > 0 && (
       // sticky so the composer stays reachable in long chats
       <div className="sticky bottom-0 max-w-3xl mx-auto w-full shrink-0 pt-2 pb-4 sm:pb-5 bg-bg">
         {composer}
       </div>
       )}

     </div>
    </>
  )
}
