"use client"

import { createContext, useState, useContext, useSyncExternalStore } from "react";
import { v4 as uuidv4 } from "uuid";

export type Mode = 'general' | 'coding' | 'research';

const SESSION_STORAGE_KEY = "kl_session_id"
const MODE_STORAGE_KEY = "kl_mode"
const SESSION_ID_PATTERN = /^[A-Za-z0-9_-]{1,64}$/
const MODES: Mode[] = ["general", "coding", "research"]

class LocalStorageValue<T extends string> {
    private readonly listeners = new Set<() => void>()

    constructor(
        private readonly key: string,
        private readonly serverValue: T,
        private readonly isValid: (value: string) => value is T,
        private readonly createDefault: () => T,
    ) {}

    subscribe = (listener: () => void) => {
        this.listeners.add(listener)
        return () => {
            this.listeners.delete(listener)
        }
    }

    getSnapshot = (): T => {
        const stored = window.localStorage.getItem(this.key)
        if (stored !== null && this.isValid(stored)) return stored
        const created = this.createDefault()
        window.localStorage.setItem(this.key, created)
        return created
    }

    getServerSnapshot = (): T => this.serverValue

    set = (value: T) => {
        window.localStorage.setItem(this.key, value)
        this.listeners.forEach((listener) => listener())
    }
}

const sessionIdStore = new LocalStorageValue<string>(
    SESSION_STORAGE_KEY,
    "",
    (value): value is string => SESSION_ID_PATTERN.test(value),
    () => uuidv4(),
)

const modeStore = new LocalStorageValue<Mode>(
    MODE_STORAGE_KEY,
    "general",
    (value): value is Mode => MODES.some((m) => m === value),
    () => "general",
)

interface AppLayout<T> {
    isOpen: T
    setIsOpen: (value: T) => void
    toggleStateSideBar: () => void
    mode: Mode
    setMode: (mode: Mode) => void;
    sessionId: string
    setSessionId: (id: string) => void
    sessionsVersion: number
    refreshSessions: () => void

}


declare const AppLayout: AppLayout<boolean>
const AppLayoutContext = createContext<AppLayout<boolean> | null>(null)

const Applayout =({children}:{children: React.ReactNode;})=>{

    const [isOpen, setIsOpen] = useState<boolean>(false)
    const mode = useSyncExternalStore(modeStore.subscribe, modeStore.getSnapshot, modeStore.getServerSnapshot)
    const sessionId = useSyncExternalStore(sessionIdStore.subscribe, sessionIdStore.getSnapshot, sessionIdStore.getServerSnapshot)
    const setMode = modeStore.set
    const setSessionId = sessionIdStore.set
    const [sessionsVersion, setSessionsVersion] = useState<number>(0)

    const refreshSessions = () => {
        setSessionsVersion(prev => prev + 1)
    }

    const toggleStateSideBar =()=>{
        setIsOpen(prev => !prev)
    }


    return(
        <AppLayoutContext.Provider value={{ isOpen, setIsOpen,  toggleStateSideBar, mode, setMode, sessionId, setSessionId, sessionsVersion, refreshSessions}}>
            {children}
        </AppLayoutContext.Provider>
    )

}

export default Applayout


export const useLayout =()=>{
    const contextData = useContext(AppLayoutContext)
    if(!contextData) throw new Error('No data found')

    return contextData
}