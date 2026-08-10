"use client"

import { Menu, X, Plus, MessageSquare,Code2,BookOpen,Cpu, EllipsisVertical, Trash2} from "lucide-react"
import { useLayout, Mode } from "@/context/Applayout"
import { useEffect, useState } from "react"
import { startNewChat, getAIHistory, getSessions, SessionSummary} from "@/services/AIagent"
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
  GEN:"bg-white/10 text-text-muted",
  CODE:"bg-red-glow text-red-primary",
  RSRCH:"bg-orange-500/15 text-orange-400",
}

const iconStyles: Record<BadgeType, string> = {
  GEN:"text-text-muted",
  CODE:"text-red-primary",
  RSRCH:"text-orange-400",
}

const SessionItem = ({label, badge,active = false,isOpen,onClick, onDelete}: SessionItemProps & { isOpen: boolean }) => {
  const [showMenu, setShowMenu] = useState<boolean>(false)
  return (
    <div
    onClick={onClick}
      className={`rounded-2xl border cursor-pointer transition-all duration-150 group
        ${active
          ? "bg-card border-red-dim"
          : "bg-transparent border-transparent hover:bg-card hover:border-border"
        }
        ${isOpen ? "p-[4px_30px]" : "p-2 flex justify-center"}
      `}
    >
      {isOpen ? (
        <>
          <div className="flex items-center justify-between w-full gap-2 group/item">
          <div className="flex items-center min-w-0 flex-1 gap-2">
            <span className="font-sans text-[10px] text-text-primary truncate">
              {label}
            </span>
            <span className={`font-mono text-[10px] px-1 py-0.5 rounded-md shrink-0 ${badgeStyles[badge]}`}>
              {badge}
            </span>
          </div>

          <div className="opacity-0 group-hover/item:opacity-100 transition-opacity duration-150 shrink-0">
            <button 
              onClick={(e) => {
                e.stopPropagation();
                setShowMenu(!showMenu)
              }}

            className={`p-1 hover:bg-white/10 rounded-md transition-colors cursor-pointer flex items-center justify-center
            ${showMenu ? "opacity-100 bg-white/5" : "opacity-0 group-hover/item:opacity-100"}`}
            >
              <EllipsisVertical size={16} className="text-text-muted" />
            </button>

            {showMenu && (
          <div 
            onClick={(e) => e.stopPropagation()}
            className="absolute right-0 mt-1 w-36 bg-surface border border-border rounded-lg shadow-xl p-1 z-50 animate-in fade-in zoom-in-95 duration-100"
          >
            <button
              onClick={() => {
                onDelete()
                setShowMenu(false)
              }}
              className="w-full flex items-center gap-2 px-2 py-1.5 text-[11px] text-red-primary font-medium hover:bg-red-primary/10 rounded-md transition-colors cursor-pointer text-left"
            >
              <Trash2 size={12} />
              Clear Chat
            </button>
          </div>
        )}
          </div>
        </div>
        </>
      ) : (
        <span className={`${iconStyles[badge]}`} title={label} >
          {badgeIcons[badge]}
        </span>
      )}
    </div>
  )
}

const Sidebar = () => {
  const { isOpen, toggleStateSideBar, mode, setMode, sessionId, setSessionId } = useLayout()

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

  }, [])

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

  return (
    <>
      {/* Mobile-only trigger — stays visible even when the drawer is closed,
          since the sidebar's own toggle button below moves off-screen with it */}
      <button
        onClick={toggleStateSideBar}
        className="hidden max-sm:flex fixed top-3 left-3 z-50 bg-surface border border-border text-white rounded-lg p-2 shadow-md cursor-pointer"
      >
        <Menu size={18} />
      </button>

      {/* Backdrop — tap outside the drawer to close it on mobile */}
      {isOpen && (
        <div
          onClick={toggleStateSideBar}
          className="hidden max-sm:block fixed inset-0 bg-black/60 z-30"
        />
      )}

      <aside
        className={`fixed left-0 top-0 z-40 bg-surface h-screen transition-all duration-300 border-r border-border flex flex-col
          ${isOpen ? "w-80" : "w-20"}
          max-sm:w-72 max-sm:shadow-2xl
          ${isOpen ? "max-sm:translate-x-0" : "max-sm:-translate-x-full"}
        `}
      >
        <button onClick={toggleStateSideBar} className="absolute -right-6 cursor-pointer top-24 bg-white text-gray-900 rounded-full border border-gray-300 p-1 z-50 shadow-md max-sm:hidden">
          {isOpen ? <X size={16} /> : <Menu size={16} />}
        </button>

        <div className="p-4 border-b border-border">
          {isOpen ? (
            <button 
            onClick={()=> handleCreateNewChat()}
            className="
              w-full bg-red-primary hover:bg-red-primary/60 transition-colors duration-150 rounded-xl py-2 text-white font-semibold text-[12px] tracking-[0.06em]
              flex items-center justify-center gap-2
            ">
              <Plus size={14} />
              NEW CHAT
            </button>
          ) : (
            <button
            onClick={()=> handleCreateNewChat()}
              className="
                w-full bg-red-primary hover:bg-red-primary/60 transition-colors duration-150 rounded-xl p-2 text-white flex items-center justify-center" title="New Chat"
            >
              <Plus size={18} />
            </button>
          )}
        </div>
          <nav className="flex-1 overflow-y-auto scrollbar-hide p-2 flex flex-col gap-1">
          <h2 className={`${isOpen ? "text-left text-xl text-white p-2" : "hidden"}`}>Recents</h2>

          {modeGroups.map((group) => {
            const groupSessions = (sessions ?? []).filter((s) => s.mode === group.mode)
            if (groupSessions.length === 0) return null

            return (
              <div key={group.mode} className="flex flex-col gap-1">
                <span className={`${isOpen ? "text-[10px] uppercase tracking-wide text-text-muted px-2 pt-2" : "hidden"}`}>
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
        <div className="p-4 border-t border-border flex items-center justify-center">
          {isOpen ? (
            <span className="font-bold text-[12px] text-text-muted">
              KingsLanding v1.0.0
            </span>
          ) : (
            <span className="text-text-muted" title="KingsLanding v1.0.0">
              <Cpu size={18} />
            </span>
          )}
        </div>

      </aside>
    </>
  )
}

export default Sidebar