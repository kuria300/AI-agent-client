"use client"

import { createContext, useState, useContext } from "react";

export type Mode = 'general' | 'coding' | 'research';

interface AppLayout<T> {
    isOpen: T
    setIsOpen: (value: T) => void
    toggleStateSideBar: () => void
    mode: Mode
    setMode: (mode: Mode) => void;
    sessionId: string
    setSessionId: (id: string) => void

}


declare const AppLayout: AppLayout<boolean>
const AppLayoutContext = createContext<AppLayout<boolean> | null>(null)

const Applayout =({children}:{children: React.ReactNode;})=>{

    const [isOpen, setIsOpen] = useState<boolean>(false)
    const [mode, setMode]= useState<Mode>("general")
    const [sessionId, setSessionId]= useState<string>("")

    const toggleStateSideBar =()=>{
        setIsOpen(prev => !prev)
    }


    return(
        <AppLayoutContext.Provider value={{ isOpen, setIsOpen,  toggleStateSideBar, mode, setMode, sessionId, setSessionId}}>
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