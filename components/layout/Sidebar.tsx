"use client"

import { Menu, X, Plus, MessageSquare,Code2,BookOpen,Cpu, EllipsisVertical, Trash2} from "lucide-react"
import { useLayout, Mode } from "@/context/Applayout"
import { useEffect, useRef, useState } from "react"
import { startNewChat, getSessions, SessionSummary} from "@/services/AIagent"
import { toast } from "sonner"
import { AxiosError} from "axios"
import {v4 as uuidv4 } from "uuid"


interface SessionItemProps {
  label:string
  badge:BadgeType
  active?: boolean
  onClick: ()=> void
  onDelete: () => void
}

type BadgeType = "GEN" | "CODE" | "RSRCH"

const badgeIcons: Record<BadgeType, React.ReactNode>= {
  GEN:<MessageSquare size={16} />,
  CODE:<Code2 size={16} />,
  RSRCH:<BookOpen size={16} />,
}
const badgeStyles: Record<BadgeType, string>= {
  GEN:"bg-white/5 text-text-muted",
  CODE:"bg-red-glow text-red-text",
  RSRCH:"bg-research/15 text-research",
}

const iconStyles: Record<BadgeType, string> = {
  GEN:"text-text-muted",
  CODE:"text-red-text",
  RSRCH:"text-research",
}

const SessionItem = ({label, badge,active = false,isOpen,onClick, onDelete}: SessionItemProps & { isOpen: boolean }) => {
  const [showMenu, setShowMenu] = useState<boolean>(false)
  const itemRef = useRef<HTMLDivElement>(null)
  const menuItemRef = useRef<HTMLButtonElement>(null)
  const menuTriggerRef = useRef<HTMLButtonElement>(null)

  // menu a11y: move focus into it on open, close on Escape or click outside
  useEffect(() => {
    if (!showMenu) return
    menuItemRef.current?.focus()

    const handlePointerDown = (e: PointerEvent) => {
      if (!itemRef.current?.contains(e.target as Node)) setShowMenu(false)
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setShowMenu(false)
        menuTriggerRef.current?.focus()
      }
    }

    document.addEventListener("pointerdown", handlePointerDown)
    document.addEventListener("keydown", handleKeyDown)
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown)
      document.removeEventListener("keydown", handleKeyDown)
    }
  }, [showMenu])

  return (
    <div
      ref={itemRef}
      className={`relative flex items-center rounded-lg border transition-colors duration-150 group/item
        ${active
          ? "bg-card border-red-dim"
          : "bg-transparent border-transparent hover:bg-card hover:border-border"
        }
      `}
    >
      {isOpen ? (
        <>
          <button
            type="button"
            onClick={onClick}
            aria-current={active ? "true" : undefined}
            className="focus-ring flex items-center min-w-0 flex-1 gap-2 rounded-lg py-2 ps-3 pe-1 text-left cursor-pointer"
          >
            <span className="font-sans text-sm text-text-primary truncate">
              {label}
            </span>
            <span className={`font-mono text-2xs font-medium px-1.5 py-0.5 rounded-md shrink-0 ${badgeStyles[badge]}`}>
              {badge}
            </span>
          </button>

          <button
            ref={menuTriggerRef}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setShowMenu(!showMenu)
            }}
            aria-label={`More options for ${label}`}
            aria-haspopup="menu"
            aria-expanded={showMenu}
            className={`focus-ring me-1 size-7 hover:bg-white/10 rounded-md transition-[opacity,background-color] duration-150 cursor-pointer flex items-center justify-center shrink-0 text-text-muted hover:text-text-primary
            focus-visible:opacity-100 pointer-coarse:opacity-100
            ${showMenu ? "opacity-100 bg-white/5" : "opacity-0 group-hover/item:opacity-100"}`}
          >
            <EllipsisVertical size={16} />
          </button>

          {showMenu && (
          <div
            role="menu"
            aria-label={`Options for ${label}`}
            onClick={(e) => e.stopPropagation()}
            className="absolute right-1 top-full mt-1 w-36 bg-surface border border-border rounded-lg shadow-overlay p-1 z-50 origin-top-right animate-pop-in"
          >
            <button
              ref={menuItemRef}
              type="button"
              role="menuitem"
              onClick={() => {
                onDelete()
                setShowMenu(false)
              }}
              className="focus-ring w-full flex items-center gap-2 px-2 py-1.5 text-xs text-red-text font-medium hover:bg-red-glow rounded-md transition-colors cursor-pointer text-left"
            >
              <Trash2 size={14} />
              Clear Chat
            </button>
          </div>
        )}
        </>
      ) : (
        <button
          type="button"
          onClick={onClick}
          title={label}
          aria-label={label}
          aria-current={active ? "true" : undefined}
          className={`focus-ring flex w-full justify-center rounded-lg p-2.5 cursor-pointer ${iconStyles[badge]}`}
        >
          {badgeIcons[badge]}
        </button>
      )}
    </div>
  )
}

const Sidebar = () => {
  const { isOpen, toggleStateSideBar, mode, setMode, sessionId, setSessionId, sessionsVersion } = useLayout()

  const [sessions, setSession] = useState<SessionSummary[]>([])

  useEffect(()=>{
    const getSummary = async()=>{
    try{
      const summary = await getSessions()
      setSession(summary)

    }catch(err: unknown){
      if(err instanceof AxiosError){
      toast.error(err.response?.data.error || "server error ")
      }else if (err instanceof Error) {
        toast.error(err.message);
      } else {
        toast.error("An unknown error occurred");
      }
    }
   }
    getSummary()

  }, [sessionsVersion])

  const getBadgeFromMode = (currentMode: Mode): BadgeType => {
    if (currentMode === "coding") return "CODE"
    if (currentMode === "research") return "RSRCH"
    return "GEN"
  }

   const handleCreateNewChat = () => {
    const newSessionId = uuidv4()
    setSessionId(newSessionId)
    setMode(mode)
  }

  // switching session/mode here is what actually makes clicking a session
  // open its chat — Home.tsx watches sessionId+mode via context and
  // reloads history whenever either changes
  const handleOpenSession = (targetSessionId: string, targetMode: Mode) => {
    setSessionId(targetSessionId)
    setMode(targetMode)
  }

  const handleDelete = async (targetSessionId: string, sessionMode: Mode) => {
    try {
      await startNewChat(targetSessionId, sessionMode)
      const summary = await getSessions()
      setSession(summary)
    } catch (err: unknown) {
      if (err instanceof AxiosError) {
        toast.error(err.response?.data.error || "server error")
      } else if (err instanceof Error) {
        toast.error(err.message);
      } else {
        toast.error("An unknown error occurred");
      }
    }
  }

    const modeGroups: { mode: Mode; heading: string }[] = [
    { mode: "general", heading: "General" },
    { mode: "coding", heading: "Coding" },
    { mode: "research", heading: "Research" },
  ]

  const hasSessions = (sessions ?? []).length > 0

  return (
    <>
      {/* Mobile-only trigger — stays visible even when the drawer is closed,
          since the sidebar's own toggle button below moves off-screen with it.
          z-60 keeps it above the drawer, where it doubles as the close button */}
      <button
        type="button"
        onClick={toggleStateSideBar}
        aria-label={isOpen ? "Close sidebar" : "Open sidebar"}
        aria-expanded={isOpen}
        aria-controls="app-sidebar"
        className="focus-ring hidden max-sm:flex fixed top-2.5 left-3 z-60 size-10 items-center justify-center bg-surface border border-border text-text-primary rounded-lg shadow-overlay cursor-pointer hover:bg-card transition-colors"
      >
        {isOpen ? <X size={18} /> : <Menu size={18} />}
      </button>

      {/* Backdrop — tap outside the drawer to close it on mobile.
          Same z as the navbar but later in the DOM, so it covers it */}
      {isOpen && (
        <div
          onClick={toggleStateSideBar}
          aria-hidden="true"
          className="hidden max-sm:block fixed inset-0 bg-black/70 z-50"
        />
      )}

      <aside
        id="app-sidebar"
        aria-label="Chat history"
        className={`fixed left-0 top-0 z-40 max-sm:z-50 bg-surface h-dvh transition-[width,translate] duration-300 border-r border-border flex flex-col
          ${isOpen ? "w-sidebar" : "w-sidebar-collapsed"}
          max-sm:w-sidebar max-sm:shadow-overlay
          ${isOpen ? "max-sm:translate-x-0" : "max-sm:-translate-x-full"}
        `}
      >
        <button
          type="button"
          onClick={toggleStateSideBar}
          aria-label={isOpen ? "Collapse sidebar" : "Expand sidebar"}
          aria-expanded={isOpen}
          aria-controls="app-sidebar"
          className="focus-ring absolute -right-3.5 top-24 z-50 flex size-7 items-center justify-center rounded-full border border-border-strong bg-card text-text-muted shadow-overlay cursor-pointer hover:text-text-primary hover:border-text-muted transition-colors max-sm:hidden"
        >
          {isOpen ? <X size={14} /> : <Menu size={14} />}
        </button>

        <div className="p-4 border-b border-border max-sm:pt-16">
          {isOpen ? (
            <button
            type="button"
            onClick={()=> handleCreateNewChat()}
            className="
              focus-ring w-full bg-red-primary hover:bg-red-darker active:bg-red-dim transition-colors duration-150 rounded-lg py-2.5 text-white font-semibold text-xs tracking-wide cursor-pointer
              flex items-center justify-center gap-2
            ">
              <Plus size={16} />
              NEW CHAT
            </button>
          ) : (
            <button
            type="button"
            onClick={()=> handleCreateNewChat()}
              title="New Chat"
              aria-label="New Chat"
              className="
                focus-ring w-full bg-red-primary hover:bg-red-darker active:bg-red-dim transition-colors duration-150 rounded-lg p-2.5 text-white flex items-center justify-center cursor-pointer"
            >
              <Plus size={18} />
            </button>
          )}
        </div>
          <nav aria-label="Recent chats" className="flex-1 overflow-y-auto scrollbar-subtle p-2 flex flex-col gap-1">
          <h2 className={`${isOpen ? "px-2 pt-2 pb-1 text-sm font-semibold text-text-primary" : "sr-only"}`}>Recents</h2>

          {isOpen && !hasSessions && (
            <p className="px-2 py-1 text-sm text-text-muted">
              Your chats will appear here.
            </p>
          )}

          {modeGroups.map((group) => {
            const groupSessions = (sessions ?? []).filter((s) => s.mode === group.mode)
            if (groupSessions.length === 0) return null

            return (
              <div key={group.mode} className="flex flex-col gap-0.5">
                <span className={`${isOpen ? "text-2xs font-medium uppercase tracking-wide text-text-muted px-2 pt-3 pb-1" : "hidden"}`}>
                  {group.heading}
                </span>
                {groupSessions.map((s) => (
                  <SessionItem
                    key={`${s.session_id}-${s.mode}`}
                    label={s.label}
                    badge={getBadgeFromMode(s.mode)}
                    isOpen={isOpen}
                    active={sessionId === s.session_id && mode === s.mode}
                    onClick={() => handleOpenSession(s.session_id, s.mode)}
                    onDelete={() => handleDelete(s.session_id, s.mode)}
                  />
                ))}
              </div>
            )
          })}
        </nav>
        <div className="h-14 px-4 border-t border-border flex items-center justify-center">
          {isOpen ? (
            <span className="font-medium text-xs text-text-muted">
              KingsLanding v1.0.0
            </span>
          ) : (
            <span className="text-text-muted" title="KingsLanding v1.0.0">
              <Cpu size={18} aria-hidden="true" />
              <span className="sr-only">KingsLanding v1.0.0</span>
            </span>
          )}
        </div>

      </aside>
    </>
  )
}

export default Sidebar