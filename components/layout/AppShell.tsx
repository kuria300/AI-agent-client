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
    <div className="min-h-screen bg-gray-100">
      <Navbar />
      <Sidebar />
      <main
        className={`pt-20 transition-all duration-300 ${
          isOpen ? "ml-72" : "ml-20"
        } max-sm:ml-0`}
      >
        {children}
      </main>
    </div>
  )
}