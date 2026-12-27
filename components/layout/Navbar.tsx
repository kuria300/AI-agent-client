"use client"

import React, { useEffect, useRef, useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { useLayout, Mode } from "@/context/Applayout";


const modeAI: Mode[] = ['general', 'coding', 'research']

const Navbar = () => {
  const { isOpen, mode, setMode } = useLayout();
  const [itsOpen, setIsOpen] = useState(false);
  const mobileMenuRef = useRef<HTMLDivElement>(null);

  const switchMode = (newMode: Mode) => {
    if (newMode === mode) return;
    setMode(newMode)
  }

  // close the mobile mode menu on Escape or a click/tap outside it
  useEffect(() => {
    if (!itsOpen) return

    const handlePointerDown = (e: PointerEvent) => {
      if (!mobileMenuRef.current?.contains(e.target as Node)) setIsOpen(false)
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false)
    }

    document.addEventListener("pointerdown", handlePointerDown)
    document.addEventListener("keydown", handleKeyDown)
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown)
      document.removeEventListener("keydown", handleKeyDown)
    }
  }, [itsOpen])

  return (
    <header className={`
        fixed top-0 right-0 z-50 h-navbar border-b border-border bg-surface/90 backdrop-blur-md flex items-center justify-between gap-4 pe-4 transition-[left] duration-300
        ${isOpen ? "left-sidebar" : "left-sidebar-collapsed"}
        max-sm:left-0 max-sm:px-3
      `}>

        <span className="flex items-center shrink-0 ms-6 max-sm:ms-12">
          <span className="font-semibold text-xl tracking-tight text-text-primary">
            KingsLanding AI
          </span>
        </span>

      <div className="flex items-center justify-center flex-1 h-full min-w-0">
        {/* Desktop mode switcher */}
        <div
          role="group"
          aria-label="Assistant mode"
          className="flex items-center gap-1 rounded-xl border border-border bg-bg p-1 max-sm:hidden"
        >
         {modeAI.map((m)=>(
            <button
              key={m}
              type="button"
              onClick={()=> switchMode(m)}
              aria-pressed={mode === m}
              className="mode-btn"
            >
                {m === "general" ? "General" : m === "coding" ? "Coding" : "Research"}
              </button>
         ))}
        </div>
      </div>

      {/* Mobile Menu — pinned to the far right edge */}
      <div ref={mobileMenuRef} className="relative sm:hidden">
        <button
          type="button"
          className="focus-ring flex size-10 items-center justify-center rounded-lg shrink-0 cursor-pointer text-text-muted hover:bg-card hover:text-text-primary transition-colors"
          onClick={() => setIsOpen(!itsOpen)}
          aria-label={itsOpen ? "Close mode menu" : "Open mode menu"}
          aria-expanded={itsOpen}
          aria-controls="mobile-mode-menu"
        >
          {itsOpen ? (
            <X size={22} />
          ) : (
            // sliders, not a hamburger: the sidebar trigger already uses Menu on mobile
            <SlidersHorizontal size={20} />
          )}
        </button>

        {/* Mobile Dropdown */}
        {itsOpen && (
          <nav
            id="mobile-mode-menu"
            aria-label="Assistant mode"
            className="absolute top-full right-0 mt-2 w-56 bg-surface border border-border rounded-xl shadow-overlay p-1.5 z-50 flex flex-col gap-1 origin-top-right animate-pop-in"
          >
              {modeAI.map((m) => (
              <button
                key={m}
                type="button"
                aria-pressed={mode === m}
                onClick={() => {
                  setMode(m)
                  setIsOpen(false)
                }}
                className={`focus-ring w-full py-2.5 rounded-lg text-sm font-medium capitalize text-center px-4 transition-colors cursor-pointer
                  ${mode === m
                    ? "bg-red-primary text-white hover:bg-red-darker"
                    : "text-text-muted hover:bg-card hover:text-text-primary"}`}
              >
                {m}
              </button>
            ))}
          </nav>
            )}
      </div>

    </header>
  );
};


export default Navbar;
