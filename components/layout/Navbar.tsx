import React, { useState } from "react";
import { Menu, X} from "lucide-react";
import { useLayout , Mode } from "@/context/Applayout";


const modeAI: Mode[] =['general', 'coding', 'research']
const Navbar = () => {
  const { isOpen, mode, setMode } = useLayout();
  const [itsOpen, setIsOpen] = useState(false);



  const switchMode =(newMode: Mode)=>{
    if(newMode === mode) return; 
    setMode(newMode)

  }

  return (
    <header className={`
        fixed top-0 z-50 h-[58px] border-b border-border bg-surface backdrop-blur-md flex items-center transition-all duration-300 ${isOpen ? "left-80" : "left-20"}
        max-sm:left-0
        right-0
      `}>

        <span className="flex items-center gap-2 shrink-0 ms-12">
          <h1 className="font-semibold text-2xl text-white">
            kL AI
          </h1>
        </span>


      <div className="relative flex items-center justify-center w-full h-full">
        {/* Right Actions 
         <button className="bg-red-primary rounded-lg px-3 py-2 text-white font-sans text-xs font-semibold tracking-1">General</button>
            <button className="mode-btn">Coding</button>
            <button className="mode-btn">Research</button>
        */}
        <div className="flex flex-wrap items-center justify-center bg-bg gap-3 px-3 py-1 rounded-xl">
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

          {/* Mobile Menu */}
          <button
            className="sm:hidden p-2 outline-none"
            onClick={() => setIsOpen(!itsOpen)}
          >
            {itsOpen ? (
              <X size={28} className="text-gray-400"/>
            ) : (
              <Menu size={28} className="text-gray-400"/>
            )}

          </button>
  

        {/* Mobile Dropdown */}
        {itsOpen && (
          <nav className="md:hidden absolute top-16 left-0 right-0 bg-white border-2 border-outline-variant/40 p-6 z-50">
              {modeAI.map((m) => (
              <button
                key={m}
                onClick={() => {
                  setMode(m)
                  setIsOpen(false)
                }}
                className={`w-full py-2.5 rounded-lg text-sm font-medium capitalize text-left px-4 transition-colors
                  ${mode === m ? "bg-red-primary text-white" : "text-text-muted bg-bg/50 hover:bg-bg"}`}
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