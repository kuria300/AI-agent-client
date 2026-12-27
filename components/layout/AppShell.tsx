// components/layout/AppShell.tsx
"use client"

import Sidebar from "@/components/layout/Sidebar"
import Navbar from "@/components/layout/Navbar"
import { useLayout } from "@/context/Applayout"

export default function AppShell({
  children,
}: {
  children: React.ReactNode
}) {
  const { isOpen } = useLayout()
 
  return (
    <div className="min-h-dvh bg-bg">
      <Navbar />
      <Sidebar />
      {/* offsets use the same --spacing-sidebar* / --spacing-navbar tokens as Sidebar and Navbar */}
      <main
        className={`flex min-h-dvh flex-col pt-navbar transition-[margin] duration-300 ${
          isOpen ? "ml-sidebar" : "ml-sidebar-collapsed"
        } max-sm:ml-0`}
      >
        {children}
      </main>
    </div>
  )
}