import React, { useState } from "react";
import { Menu, X } from "lucide-react";
import { useLayout, Mode } from "@/context/Applayout";


const modeAI: Mode[] = ['general', 'coding', 'research']

const Navbar = () => {
  const { isOpen, mode, setMode } = useLayout();
  const [itsOpen, setIsOpen] = useState(false);

  const switchMode = (newMode: Mode) => {
    if (newMode === mode) return;
    setMode(newMode)
  }

  return (
    <header className={`
        fixed top-0 z-50 h-[59px] border-b border-border backdrop-blur-md bg-surface flex items-center justify-between transition-all duration-300 ${isOpen ? "left-80" : "left-20"}
        max-sm:left-0 max-sm:px-4
        right-0
      `}>

        <span className="flex items-center justify-center gap-2 shrink-0 ms-6 max-sm:ms-12">
          <h1 className="font-semibold text-2xl text-white">
            kingsLanding AI
          </h1>
        </span>

      <div className="relative flex items-center justify-center flex-1 h-full">
        {/* Desktop mode switcher */}
        <div className="flex flex-wrap items-center justify-center bg-bg gap-3 px-3 py-1 rounded-xl max-sm:hidden">
         {modeAI.map((m)=>(
           <div key={m} className="rounded-lg px-4 py-2 flex gap-1 transition-all duration-150">
            <button 
            onClick={()=> switchMode(m)}
            className={
              mode === m
              ? "bg-red-primary rounded-lg px-3 py-2 text-white font-sans text-xs font-semibold tracking-1"
              : "mode-btn"
            }>
                {m === "general" ? "General" : m === "coding" ? "Coding" : "Research"}
              </button>
          </div>
         ))}
        </div>

        {/* Mobile Dropdown */}
        {itsOpen && (
          <nav className="sm:hidden absolute top-[58px] -right-1 w-56 bg-surface border border-border rounded-xl shadow-2xl p-2 z-50 flex flex-col gap-1 animate-in fade-in slide-in-from-top-2 duration-150">
              {modeAI.map((m) => (
              <button
                key={m}
                onClick={() => {
                  setMode(m)
                  setIsOpen(false)
                }}
                className={`w-full py-2.5 rounded-lg text-sm font-medium capitalize text-center px-4 transition-colors cursor-pointer
                  ${mode === m
                    ? "bg-red-primary text-white"
                    : "text-text-muted hover:bg-card hover:text-text-primary"}`}
              >
                {m}
              </button>
            ))}
          </nav>
            )}
      </div>

      {/* Mobile Menu — pinned to the far right edge */}
      <button
        className="sm:hidden p-2 outline-none shrink-0 cursor-pointer text-text-muted hover:text-text-primary transition-colors"
        onClick={() => setIsOpen(!itsOpen)}
      >
        {itsOpen ? (
          <X size={24} />
        ) : (
          <Menu size={24} />
        )}
      </button>

    </header>
  );
};


export default Navbar;