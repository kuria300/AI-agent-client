'use client'

import { fetchAIResponse, getAIHistory, uploadFile } from "@/services/AIagent"
import { SendHorizonal, Plus, X, FileText } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useLayout } from "@/context/Applayout";
import { AxiosError } from "axios";

interface Message {
  role: "user" | "ai",
  text: string,
  isError?: boolean
}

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

    elements.push(
      <div key={key++} className="bg-bg border border-border rounded-xl mt-3 mb-1 overflow-hidden">
        <div className="flex items-center justify-between px-4 py-2 border-b border-border">
          <span className="text-[10px] text-red-primary uppercase tracking-[0.08em] font-mono">
            {lang}
          </span>
          <button
            onClick={() => navigator.clipboard.writeText(code)}
            className="text-[10px] text-text-muted hover:text-text-primary font-mono cursor-pointer"
          >
            Copy
          </button>
        </div>
        <pre className="p-4 overflow-x-auto">
          <code className="font-mono text-[12px] text-[#E2E2E2] whitespace-pre">
            {code}
          </code>
        </pre>
      </div>
    )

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

export default function Home(){

const [messages, setMessages] = useState<Message[]>([]);
const [loading, setLoading] = useState<boolean>(false);
const [input, setInput]= useState<string>("")
const [uploading, setUploading] = useState<boolean>(false)
const textareaRef = useRef<HTMLTextAreaElement>(null)
const scrollRef = useRef<HTMLDivElement>(null);
const fileInputRef = useRef<HTMLInputElement>(null);
 const [selectedFile, setSelectedFile] = useState<File | null>(null)
const { mode, sessionId }= useLayout()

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
  if ((!trimmed && !selectedFile) || loading || uploading) return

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
    const responseText = await fetchAIResponse(questionText, mode, sessionId)
    setMessages((prev) => [...prev, { role: "ai", text: responseText }])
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

  return(
    <>
     <div className="bg-card min-h-screen flex-1 overflow-y-auto p-3 flex flex-col">

      <input
        ref={fileInputRef}
        type="file"
        className="hidden"
        onChange={handleFile}
      />

      {messages.length === 0 ?(
       <div className="flex-1 flex flex-col items-center justify-center gap-5 w-full">
         <h1 className="text-5xl font-sans font-semibold text-text-primary text-center">
           Hi, Darkness
         </h1>
         <div className="max-w-4xl mx-auto p-4 px-8 shrink-0 w-full">
         <div className="bg-card border border-border focus-within:border-red-primary rounded-lg p-3 flex flex-col gap-2 transition-colors duration-150">
          {selectedFile && (
            <div className="flex items-center gap-2 bg-bg border border-border rounded-lg px-3 py-2 w-fit max-w-full">
              <FileText size={14} className="text-red-primary shrink-0" />
              <span className="text-[12px] text-text-primary truncate max-w-[220px]">
                {selectedFile.name}
              </span>
              <button
                onClick={handleClearFile}
                title="Remove file"
                className="text-text-muted hover:text-red-primary transition-colors cursor-pointer shrink-0"
              >
                <X size={14} />
              </button>
            </div>
          )}
          <div className="flex items-end gap-3">
          <button
            onClick={handleUploadClick}
            disabled={uploading}
            title="Upload a file"
            className="w-8 h-8 bg-transparent hover:bg-white/10 rounded-lg disabled:cursor-not-allowed flex items-center justify-center transition-colors shrink-0 cursor-pointer text-text-muted hover:text-text-primary"
          >
            <Plus size={18} />
          </button>

          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value.slice(0, 4000))}
            onKeyDown={handleKeyDown}
            placeholder="Ask KingsLanding..."
            rows={1}
            className="bg-transparent text-[14px] text-text-primary placeholder:text-text-muted flex-1 outline-none resize-none leading-relaxed min-h-[26px]"
          />

          <button
          onClick={handleSend}
          disabled={(!input.trim() && !selectedFile) || loading || uploading}
          className="w-10 h-10 bg-red-primary hover:bg-[#AA0000] rounded-lg disabled:cursor-not-allowed disabled:bg-neutral-700 flex items-center justify-center transition-colors shrink-0 group cursor-pointer"
        >
          <SendHorizonal 
            size={18} 
            className=" text-white transform group-hover:scale-105 transition-transform" 
          />
        </button>
        </div>
         </div>
          <div className="flex justify-between mt-2 px-1">
            <span className="font-mono text-[11px] text-text-muted lowercase">
              mode: {mode} · enter to send
            </span>
            <span className="font-mono text-[11px] text-text-muted">
              {input.length} / 4000
            </span>
          </div>
          </div>
       </div>

      ):(
        <div className="max-w-4xl w-full mx-auto flex-col">
        {messages.map((m, i)=>(
          m.role === "user" ? (
            <div key={i} className="flex justify-end w-full mb-6">
              <div className="bg-red-primary rounded-3xl rounded-tr-none py-3 px-4 text-white text-[12px] leading-relaxed">
                {renderMessageContent(m.text)}
              </div>
              <div className="size-10 bg-red-primary rounded-xl flex items-center justify-center font-bold text-[9px] ml-2 shrink-0 text-white">
                YOU
              </div>
            </div>
          ) : (
            <div key={i} className="flex justify-start w-full mb-6">
              <div className="flex items-start max-w-[85%]">
                <div className="size-11 bg-card border border-border rounded-xl flex items-center justify-center font-bold text-[12px] mr-2 shrink-0 text-red-primary">
                  KL
                </div>
                <div className="flex-1">
                 <div className={`bg-card border rounded-[2px_8px_8px_8px] py-3 px-4 text-[13.5px] leading-[1.65] ${
                    m.isError ? "border-red-primary text-red-primary" : "border-border text-text-primary"
                  }`}>
                    {renderMessageContent(m.text)}
                  </div>
                </div>
              </div>
            </div>
          )
        ))}

        {(loading || uploading) && (
         <div className="flex justify-start w-full mb-6">
          <div className="flex items-start max-w-[85%]">
          <div className="size-11 bg-card border border-border rounded-xl flex items-center justify-center font-bold text-[12px] mr-2 shrink-0 text-red-primary">
            KL
          </div>
          <div className="flex-1">
            <div className="bg-card border border-border rounded-[2px_8px_8px_8px] p-[10px_16px] flex items-end gap-1 w-fit">
            <div className="size-1.25 bg-red-primary rounded-full animate-bounce"></div>
            <div className="size-1.25 bg-red-primary rounded-full animate-bounce [animation-delay:0.4s]"></div>
            <div className="size-1.25 bg-red-primary rounded-full animate-bounce [animation-delay:0.8s]"></div>
            
            <span className="text-text-muted text-[12px] leading-none ml-1">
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
       <div className="max-w-4xl mx-auto p-4 px-8 pb-5 shrink-0 w-full">
         <div className="bg-card border border-border focus-within:border-red-primary rounded-lg p-3 flex flex-col gap-2 transition-colors duration-150">
          {selectedFile && (
            <div className="flex items-center gap-2 bg-bg border border-border rounded-lg px-3 py-2 w-fit max-w-full">
              <FileText size={14} className="text-red-primary shrink-0" />
              <span className="text-[12px] text-text-primary truncate max-w-[220px]">
                {selectedFile.name}
              </span>
              <button
                onClick={handleClearFile}
                title="Remove file"
                className="text-text-muted hover:text-red-primary transition-colors cursor-pointer shrink-0"
              >
                <X size={14} />
              </button>
            </div>
          )}
          <div className="flex items-end gap-3">
          <button
            onClick={handleUploadClick}
            disabled={uploading}
            title="Upload a file"
            className="w-8 h-8 bg-transparent hover:bg-white/10 rounded-lg disabled:cursor-not-allowed flex items-center justify-center transition-colors shrink-0 cursor-pointer text-text-muted hover:text-text-primary"
          >
            <Plus size={18} />
          </button>

          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value.slice(0, 4000))}
            onKeyDown={handleKeyDown}
            placeholder="Ask KingsLanding..."
            rows={1}
            className="bg-transparent text-[14px] text-text-primary placeholder:text-text-muted flex-1 outline-none resize-none leading-relaxed min-h-[26px]"
          />

          <button
          onClick={handleSend}
          disabled={(!input.trim() && !selectedFile) || loading || uploading}
          className="w-10 h-10 bg-red-primary hover:bg-[#AA0000] rounded-lg disabled:cursor-not-allowed disabled:bg-neutral-700 flex items-center justify-center transition-colors shrink-0 group cursor-pointer"
        >
          <SendHorizonal 
            size={18} 
            className=" text-white transform group-hover:scale-105 transition-transform" 
          />
        </button>
        </div>
         </div>
          <div className="flex justify-between mt-2 px-1">
            <span className="font-mono text-[11px] text-text-muted lowercase">
              mode: {mode} · Enter to send
            </span>
            <span className="font-mono text-[11px] text-text-muted">
              {input.length} / 4000
            </span>
          </div>

       </div>
       )}

        
     </div> 
    </>
  )
}